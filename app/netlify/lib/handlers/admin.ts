// Admin endpoints. EVERY handler calls requireAdmin first (OWASP A01).
// Owner: backend-developer · Requirements: A1, A2, A3, A4 (data), A5, A6, G4, N2, N3
import type {
  AdminBookingActionResponse,
  AdminBookingsResponse,
  AdminSlot,
  AdminSlotsResponse,
  Booking,
  Slot,
} from "../../../shared/types";
import { easternToUtc } from "../../../shared/time";
import { isSafeId, validateCreateSlots, validateUpdateBooking } from "../../../shared/validation";
import { requireAdmin } from "../auth";
import { bookingsToCsv } from "../csv";
import type { Deps } from "../deps";
import { cancellationEmail, detailsEmail } from "../email-templates";
import { siteUrl } from "../env";
import { BodyError, apiError, json, methodNotAllowed, noContent, pathAfter, readJson } from "../http";
import { errorName } from "../log";
import { keys, loadAll } from "../store";

async function body(req: Request): Promise<{ ok: true; value: unknown } | { ok: false; res: Response }> {
  try {
    return { ok: true, value: await readJson(req) };
  } catch (err) {
    if (err instanceof BodyError) return { ok: false, res: apiError(err.status, err.message) };
    return { ok: false, res: apiError(400, "The request wasn't valid.") };
  }
}

function serverError(deps: Deps, event: string, err: unknown): Response {
  deps.log(event, { error: errorName(err) });
  return apiError(500, "Something went wrong. Please try again.");
}

// ---------- bookings ----------

/** Routes /api/admin/bookings[/<id>[/send-details|/cancel]]. */
export async function handleAdminBookings(req: Request, deps: Deps): Promise<Response> {
  const denied = requireAdmin(req, deps.env);
  if (denied) return denied;
  const [id, action, ...rest] = pathAfter(req, "/api/admin/bookings");
  if (rest.length) return apiError(404, "Not found.");
  try {
    if (!id) {
      if (req.method !== "GET") return methodNotAllowed(["GET"]);
      return await listBookings(req, deps);
    }
    if (!isSafeId(id)) return apiError(404, "Not found.");
    if (!action) {
      if (req.method !== "PATCH") return methodNotAllowed(["PATCH"]);
      return await updateBooking(req, deps, id);
    }
    if (req.method !== "POST") return methodNotAllowed(["POST"]);
    if (action === "send-details") return await sendDetails(req, deps, id);
    if (action === "cancel") return await cancelBooking(deps, id);
    return apiError(404, "Not found.");
  } catch (err) {
    return serverError(deps, "admin_bookings_failed", err);
  }
}

async function listBookings(req: Request, deps: Deps): Promise<Response> {
  const bookings = await loadAll<Booking>(deps.store, "bookings/");
  bookings.sort((a, b) => a.start.localeCompare(b.start));
  const res: AdminBookingsResponse = {
    bookings,
    emailEnabled: deps.email.enabled,
    inviteUrl: `${siteUrl(deps.env, req)}/`,
  };
  return json(res);
}

async function updateBooking(req: Request, deps: Deps, id: string): Promise<Response> {
  const parsed = await body(req);
  if (!parsed.ok) return parsed.res;
  const result = validateUpdateBooking(parsed.value);
  if (!result.ok) {
    if (result.unknownFields) return apiError(400, "The request had unexpected fields.", { code: "unknown_fields" });
    return apiError(400, "Some details need fixing.", { code: "validation", fields: result.errors });
  }
  const booking = await deps.store.get<Booking>(keys.booking(id));
  if (!booking) return apiError(404, "Booking not found.");
  if (booking.status === "cancelled") return apiError(409, "That booking is cancelled.", { code: "cancelled" });
  if (result.value.roomLink !== undefined) {
    if (result.value.roomLink) booking.roomLink = result.value.roomLink;
    else delete booking.roomLink;
  }
  if (result.value.questions !== undefined) {
    if (result.value.questions) booking.questions = result.value.questions;
    else delete booking.questions;
  }
  booking.updatedAt = new Date(deps.now()).toISOString();
  await deps.store.set(keys.booking(id), booking);
  return json({ booking });
}

/** Send the details email (room link + questions). Re-sending must be deliberate. [A3, G4] */
async function sendDetails(req: Request, deps: Deps, id: string): Promise<Response> {
  const parsed = await body(req);
  if (!parsed.ok) return parsed.res;
  const raw = parsed.value as Record<string, unknown>;
  const resend = raw?.resend === true;
  const booking = await deps.store.get<Booking>(keys.booking(id));
  if (!booking) return apiError(404, "Booking not found.");
  if (booking.status === "cancelled") return apiError(409, "That booking is cancelled.", { code: "cancelled" });
  if (!booking.roomLink) return apiError(400, "Add a room link and save it first.", { code: "no_room_link" });
  if (booking.detailsSentAt && !resend) {
    return apiError(409, "Details were already sent.", { code: "already_sent" });
  }
  if (!deps.email.enabled) {
    const res: AdminBookingActionResponse = { booking, emailSent: false };
    return json(res);
  }
  const sent = await deps.email.send(detailsEmail(booking), "details");
  if (sent) {
    const at = new Date(deps.now()).toISOString();
    booking.detailsSentAt = at;
    booking.updatedAt = at;
    if (booking.status === "booked") booking.status = "details_sent";
    await deps.store.set(keys.booking(id), booking);
  }
  const res: AdminBookingActionResponse = { booking, emailSent: sent };
  return json(res);
}

/** Cancel: mark cancelled, free the slot, email the guest if email is on. [A5] */
async function cancelBooking(deps: Deps, id: string): Promise<Response> {
  const booking = await deps.store.get<Booking>(keys.booking(id));
  if (!booking) return apiError(404, "Booking not found.");
  if (booking.status === "cancelled") return apiError(409, "That booking is already cancelled.", { code: "cancelled" });
  const at = new Date(deps.now()).toISOString();
  booking.status = "cancelled";
  booking.cancelledAt = at;
  booking.updatedAt = at;
  await deps.store.set(keys.booking(id), booking);
  const claim = await deps.store.get<{ bookingId: string }>(keys.claim(booking.slotId));
  if (claim?.bookingId === booking.id) await deps.store.delete(keys.claim(booking.slotId));
  let emailSent = false;
  if (deps.email.enabled && new Date(booking.start).getTime() > deps.now()) {
    emailSent = await deps.email.send(cancellationEmail(booking), "cancellation");
  }
  deps.log("booking_cancelled", { bookingId: id, emailSent });
  const res: AdminBookingActionResponse = { booking, emailSent };
  return json(res);
}

// ---------- slots ----------

/** Routes /api/admin/slots[/<id>]. [A2] */
export async function handleAdminSlots(req: Request, deps: Deps): Promise<Response> {
  const denied = requireAdmin(req, deps.env);
  if (denied) return denied;
  const [id, ...rest] = pathAfter(req, "/api/admin/slots");
  if (rest.length) return apiError(404, "Not found.");
  try {
    if (!id) {
      if (req.method === "GET") return await listAdminSlots(deps);
      if (req.method === "POST") return await createSlots(req, deps);
      return methodNotAllowed(["GET", "POST"]);
    }
    if (!isSafeId(id)) return apiError(404, "Not found.");
    if (req.method !== "DELETE") return methodNotAllowed(["DELETE"]);
    return await deleteSlot(deps, id);
  } catch (err) {
    return serverError(deps, "admin_slots_failed", err);
  }
}

async function listAdminSlots(deps: Deps): Promise<Response> {
  const [slots, claimKeys] = await Promise.all([loadAll<Slot>(deps.store, "slots/"), deps.store.list("claims/")]);
  const claimed = new Set(claimKeys.map((k) => k.slice("claims/".length)));
  const now = deps.now();
  const out: AdminSlot[] = slots
    .filter((s) => new Date(s.start).getTime() > now)
    .sort((a, b) => a.start.localeCompare(b.start))
    .map((s) => ({
      id: s.id,
      start: s.start,
      durationMinutes: s.durationMinutes,
      location: s.location,
      ...(s.note ? { note: s.note } : {}),
      booked: claimed.has(s.id),
    }));
  const res: AdminSlotsResponse = { slots: out };
  return json(res);
}

async function createSlots(req: Request, deps: Deps): Promise<Response> {
  const parsed = await body(req);
  if (!parsed.ok) return parsed.res;
  const result = validateCreateSlots(parsed.value);
  if (!result.ok) {
    if (result.unknownFields) return apiError(400, "The request had unexpected fields.", { code: "unknown_fields" });
    return apiError(400, "Some details need fixing.", { code: "validation", fields: result.errors });
  }
  const { dates, time, durationMinutes, location, note } = result.value;
  const now = deps.now();
  const starts: string[] = [];
  for (const date of dates) {
    const start = easternToUtc(date, time);
    if (!start) {
      return apiError(400, `${date} at ${time} isn't a valid Eastern time.`, { code: "validation", fields: { dates: "invalid" } });
    }
    if (new Date(start).getTime() <= now) {
      return apiError(400, `${date} at ${time} is in the past.`, { code: "validation", fields: { dates: "invalid" } });
    }
    starts.push(start);
  }
  const createdAt = new Date(now).toISOString();
  const created: Slot[] = [];
  for (const start of starts) {
    const slot: Slot = { id: deps.newId(), start, durationMinutes, location, createdAt, ...(note ? { note } : {}) };
    await deps.store.set(keys.slot(slot.id), slot);
    created.push(slot);
  }
  const slots: AdminSlot[] = created.map((s) => ({
    id: s.id,
    start: s.start,
    durationMinutes: s.durationMinutes,
    location: s.location,
    ...(s.note ? { note: s.note } : {}),
    booked: false,
  }));
  return json({ slots }, 201);
}

async function deleteSlot(deps: Deps, id: string): Promise<Response> {
  const slot = await deps.store.get<Slot>(keys.slot(id));
  if (!slot) return apiError(404, "Slot not found.");
  const claim = await deps.store.get(keys.claim(id));
  if (claim) return apiError(409, "That slot is booked. Cancel the booking first.", { code: "slot_booked" });
  await deps.store.delete(keys.slot(id));
  return noContent();
}

// ---------- export ----------

/** GET /api/admin/export.csv: every booking, for records requests. [A6] */
export async function handleAdminExport(req: Request, deps: Deps): Promise<Response> {
  const denied = requireAdmin(req, deps.env);
  if (denied) return denied;
  if (req.method !== "GET") return methodNotAllowed(["GET"]);
  try {
    const bookings = await loadAll<Booking>(deps.store, "bookings/");
    const date = new Date(deps.now()).toISOString().slice(0, 10);
    return new Response(bookingsToCsv(bookings), {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="office-hours-bookings-${date}.csv"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (err) {
    return serverError(deps, "admin_export_failed", err);
  }
}
