// Public endpoints: open slots, create booking (atomic claim), .ics download.
// Owner: backend-developer · Requirements: G1, G2, G3, N2, N3
import type { Booking, CreateBookingResponse, GuestBooking, PublicSlot, Slot, SlotsResponse } from "../../../shared/types";
import { MAX_ACTIVE_BOOKINGS_PER_EMAIL, isSafeId, validateBookingInput } from "../../../shared/validation";
import type { Deps } from "../deps";
import { siteUrl } from "../env";
import { confirmationEmail } from "../email-templates";
import { BodyError, apiError, json, methodNotAllowed, readJson } from "../http";
import { buildIcs } from "../ics";
import { errorName } from "../log";
import { keys, loadAll } from "../store";

export function icsPath(bookingId: string): string {
  return `/api/bookings/${bookingId}.ics`;
}

function toPublicSlot(s: Slot): PublicSlot {
  const p: PublicSlot = { id: s.id, start: s.start, durationMinutes: s.durationMinutes, location: s.location };
  if (s.note) p.note = s.note;
  return p;
}

/** Open, future slots only, soonest first. Never includes guest data. [G1, N2] */
export async function openSlots(deps: Deps): Promise<PublicSlot[]> {
  const [slots, claimKeys] = await Promise.all([loadAll<Slot>(deps.store, "slots/"), deps.store.list("claims/")]);
  const claimed = new Set(claimKeys.map((k) => k.slice("claims/".length)));
  const now = deps.now();
  return slots
    .filter((s) => !claimed.has(s.id) && new Date(s.start).getTime() > now)
    .sort((a, b) => a.start.localeCompare(b.start))
    .map(toPublicSlot);
}

export async function handleListSlots(req: Request, deps: Deps): Promise<Response> {
  if (req.method !== "GET") return methodNotAllowed(["GET"]);
  try {
    const body: SlotsResponse = { slots: await openSlots(deps) };
    return json(body);
  } catch (err) {
    deps.log("list_slots_failed", { error: errorName(err) });
    return apiError(500, "We couldn't load the open times. Please try again.");
  }
}

/** Create a booking. Exactly one request can claim a slot (onlyIfNew). [G2, G3] */
export async function handleCreateBooking(req: Request, deps: Deps): Promise<Response> {
  if (req.method !== "POST") return methodNotAllowed(["POST"]);
  let raw: unknown;
  try {
    raw = await readJson(req);
  } catch (err) {
    if (err instanceof BodyError) return apiError(err.status, err.message);
    return apiError(400, "The request wasn't valid.");
  }
  const result = validateBookingInput(raw);
  if (!result.ok) {
    if (result.spam) {
      deps.log("booking_honeypot");
      return apiError(400, "We couldn't accept that booking.", { code: "rejected" });
    }
    if (result.unknownFields) return apiError(400, "The request had unexpected fields.", { code: "unknown_fields" });
    return apiError(400, "Some details need fixing.", { code: "validation", fields: result.errors });
  }
  const input = result.value;

  try {
    const slot = await deps.store.get<Slot>(keys.slot(input.slotId));
    if (!slot) return apiError(404, "That time is no longer available. Please pick another.", { code: "slot_gone" });
    const now = deps.now();
    if (new Date(slot.start).getTime() <= now) {
      return apiError(409, "That time has already passed. Please pick another.", { code: "slot_past" });
    }

    // Abuse cap: active future bookings per email address. [N2]
    const emailLower = input.email.toLowerCase();
    const existing = await loadAll<Booking>(deps.store, "bookings/");
    const active = existing.filter(
      (b) => b.email.toLowerCase() === emailLower && b.status !== "cancelled" && new Date(b.start).getTime() > now,
    );
    if (active.length >= MAX_ACTIVE_BOOKINGS_PER_EMAIL) {
      return apiError(409, "You already have 3 upcoming bookings with this email. Please contact the team to change one.", { code: "too_many" });
    }

    const bookingId = deps.newId();
    const claimedAt = new Date(now).toISOString();
    const claimed = await deps.store.setIfNew(keys.claim(slot.id), { bookingId, claimedAt });
    if (!claimed) {
      return apiError(409, "That time was just taken. Please pick another.", { code: "slot_taken" });
    }

    const booking: Booking = {
      id: bookingId,
      slotId: slot.id,
      start: slot.start,
      durationMinutes: slot.durationMinutes,
      location: slot.location,
      name: input.name,
      email: input.email,
      connection: input.connection,
      topic: input.topic,
      photoConsent: true,
      status: "booked",
      createdAt: claimedAt,
      updatedAt: claimedAt,
      ...(input.introduction ? { introduction: input.introduction } : {}),
      ...(input.pronunciation ? { pronunciation: input.pronunciation } : {}),
      ...(input.needs ? { needs: input.needs } : {}),
      ...(input.phone ? { phone: input.phone } : {}),
    };
    try {
      await deps.store.set(keys.booking(bookingId), booking);
    } catch (err) {
      // A10: never leave a claim without a booking.
      await deps.store.delete(keys.claim(slot.id)).catch(() => undefined);
      deps.log("booking_write_failed", { bookingId, error: errorName(err) });
      return apiError(500, "We couldn't save your booking. Please try again.");
    }

    // Confirmation email: best effort, never undoes the booking. [G3, N3]
    let emailSent = false;
    if (deps.email.enabled) {
      const icsUrl = `${siteUrl(deps.env, req)}${icsPath(bookingId)}`;
      emailSent = await deps.email.send(confirmationEmail(booking, icsUrl), "confirmation");
      if (emailSent) {
        const sentAt = new Date(deps.now()).toISOString();
        booking.confirmationSentAt = sentAt;
        booking.updatedAt = sentAt;
        await deps.store.set(keys.booking(bookingId), booking).catch((err) =>
          deps.log("booking_update_failed", { bookingId, error: errorName(err) }),
        );
      }
    }
    deps.log("booking_created", { bookingId, emailSent });

    const guest: GuestBooking = {
      id: booking.id,
      start: booking.start,
      durationMinutes: booking.durationMinutes,
      location: booking.location,
      icsUrl: icsPath(booking.id),
    };
    const body: CreateBookingResponse = { booking: guest, emailSent };
    return json(body, 201);
  } catch (err) {
    deps.log("create_booking_failed", { error: errorName(err) });
    return apiError(500, "We couldn't save your booking. Please try again.");
  }
}

/** GET /api/bookings/<uuid>.ics: the event only, no guest name or email. [G3, N2] */
export async function handleIcs(req: Request, deps: Deps): Promise<Response> {
  if (req.method !== "GET") return methodNotAllowed(["GET"]);
  const match = /\/api\/bookings\/([^/]+)\.ics$/.exec(new URL(req.url).pathname);
  const id = match?.[1];
  if (!id || !isSafeId(id)) return apiError(404, "Not found.");
  try {
    const booking = await deps.store.get<Booking>(keys.booking(id));
    if (!booking || booking.status === "cancelled") return apiError(404, "Not found.");
    return new Response(buildIcs(booking, deps.now()), {
      status: 200,
      headers: {
        "Content-Type": "text/calendar; charset=utf-8",
        "Content-Disposition": 'attachment; filename="office-hours-recording.ics"',
        "Cache-Control": "no-store",
      },
    });
  } catch (err) {
    deps.log("ics_failed", { error: errorName(err) });
    return apiError(500, "We couldn't create the calendar file.");
  }
}
