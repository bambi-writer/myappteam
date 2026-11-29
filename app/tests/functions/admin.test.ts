// Owner: qa-tester · Requirements: A1, A2, A3, A4, A5, A6, G4, N2, N3
import { describe, expect, it } from "vitest";
import { handleAdminBookings, handleAdminExport, handleAdminSlots } from "../../netlify/lib/handlers/admin";
import { handleCreateBooking, handleListSlots } from "../../netlify/lib/handlers/public";
import type { AdminBooking, Booking } from "../../shared/types";
import { FakeEmail, addSlot, auth, booking, input, makeDeps, req, slot } from "../helpers";

const adminCalls: [string, string, ((r: Request, d: ReturnType<typeof makeDeps>["deps"]) => Promise<Response>), unknown?][] = [
  ["GET", "/api/admin/bookings", handleAdminBookings],
  ["PATCH", "/api/admin/bookings/booking-1", handleAdminBookings, { roomLink: "https://zoom.example.com/j/1" }],
  ["POST", "/api/admin/bookings/booking-1/send-details", handleAdminBookings, {}],
  ["POST", "/api/admin/bookings/booking-1/cancel", handleAdminBookings],
  ["GET", "/api/admin/slots", handleAdminSlots],
  ["POST", "/api/admin/slots", handleAdminSlots, { dates: ["2026-03-10"], time: "14:00", location: "studio" }],
  ["DELETE", "/api/admin/slots/slot-1", handleAdminSlots],
  ["GET", "/api/admin/export.csv", handleAdminExport],
];

describe("[A1, N2] admin access control on every endpoint", () => {
  for (const [method, path, handler, body] of adminCalls) {
    it(`[N2] ${method} ${path}: 401 without/with wrong password, nothing changed or returned`, async () => {
      const { deps, store } = makeDeps();
      await addSlot(store, slot());
      await store.set("bookings/booking-1", booking());
      const before = JSON.stringify([...store.data.entries()]);
      for (const headers of [{}, { Authorization: "Bearer wrong" }] as Record<string, string>[]) {
        const res = await handler(req(method, path, body, headers), deps);
        expect(res.status).toBe(401);
        const text = await res.text();
        expect(text).not.toContain("Ada");
      }
      expect(JSON.stringify([...store.data.entries()])).toBe(before);
    });
    it(`[N2] ${method} ${path}: fails closed (503) when ADMIN_PASSWORD is unset`, async () => {
      const { deps } = makeDeps({ env: {} });
      const res = await handler(req(method, path, body, { Authorization: "Bearer " }), deps);
      expect(res.status).toBe(503);
    });
  }
});

describe("[A1] list bookings", () => {
  it("[A1] returns every booking with guest, time, connection, topic, status and email timestamps", async () => {
    const { deps, store } = makeDeps();
    await store.set("bookings/b2", booking({ id: "b2", start: "2026-03-05T19:00:00.000Z" }));
    await store.set("bookings/b1", booking({ id: "b1", confirmationSentAt: "2026-02-25T12:00:01.000Z" }));
    const res = await handleAdminBookings(req("GET", "/api/admin/bookings", undefined, auth), deps);
    expect(res.status).toBe(200);
    const body = (await res.json()) as { bookings: AdminBooking[]; emailEnabled: boolean; inviteUrl: string };
    expect(body.bookings.map((b) => b.id)).toEqual(["b1", "b2"]);
    expect(body.bookings[0]).toMatchObject({ name: "Ada Example", connection: "alumnus", status: "booked", confirmationSentAt: "2026-02-25T12:00:01.000Z" });
    expect(body.emailEnabled).toBe(true);
    expect(body.inviteUrl).toBe("https://officehours.example.org/");
  });
  it("[N3] reports emailEnabled false when email isn't configured", async () => {
    const { deps } = makeDeps({ email: new FakeEmail(false) });
    const body = (await (await handleAdminBookings(req("GET", "/api/admin/bookings", undefined, auth), deps)).json()) as { emailEnabled: boolean };
    expect(body.emailEnabled).toBe(false);
  });
});

describe("[A2] availability", () => {
  it("[A2] adds one slot with default 60 minutes, converting Eastern to UTC", async () => {
    const { deps, store } = makeDeps();
    const res = await handleAdminSlots(req("POST", "/api/admin/slots", { dates: ["2026-03-10"], time: "14:00", location: "remote", note: "Zoom" }, auth), deps);
    expect(res.status).toBe(201);
    const { slots } = (await res.json()) as { slots: { start: string; durationMinutes: number }[] };
    expect(slots).toHaveLength(1);
    expect(slots[0]).toMatchObject({ start: "2026-03-10T18:00:00.000Z", durationMinutes: 60, location: "remote", note: "Zoom", booked: false });
    expect(await store.list("slots/")).toHaveLength(1);
  });
  it("[A2] adds the same time on several dates at once, across the DST change", async () => {
    const { deps } = makeDeps();
    const res = await handleAdminSlots(req("POST", "/api/admin/slots", { dates: ["2026-03-06", "2026-03-09", "2026-03-13"], time: "14:00", durationMinutes: 45, location: "studio" }, auth), deps);
    const { slots } = (await res.json()) as { slots: { start: string; durationMinutes: number }[] };
    expect(slots.map((s) => s.start)).toEqual(["2026-03-06T19:00:00.000Z", "2026-03-09T18:00:00.000Z", "2026-03-13T18:00:00.000Z"]);
    expect(slots.every((s) => s.durationMinutes === 45)).toBe(true);
  });
  it("[A2] rejects past dates and nonexistent DST times without creating anything", async () => {
    const { deps, store } = makeDeps();
    expect((await handleAdminSlots(req("POST", "/api/admin/slots", { dates: ["2026-02-01"], time: "14:00", location: "studio" }, auth), deps)).status).toBe(400);
    expect((await handleAdminSlots(req("POST", "/api/admin/slots", { dates: ["2027-03-14"], time: "02:30", location: "studio" }, auth), deps)).status).toBe(400);
    expect(await store.list("slots/")).toEqual([]);
  });
  it("[A2] lists future slots with a booked flag", async () => {
    const { deps, store } = makeDeps();
    await addSlot(store, slot({ id: "a" }));
    await addSlot(store, slot({ id: "b", start: "2026-03-04T19:00:00.000Z" }));
    await addSlot(store, slot({ id: "old", start: "2026-02-01T19:00:00.000Z" }));
    await store.setIfNew("claims/b", { bookingId: "x" });
    const { slots } = (await (await handleAdminSlots(req("GET", "/api/admin/slots", undefined, auth), deps)).json()) as { slots: { id: string; booked: boolean }[] };
    expect(slots).toEqual([expect.objectContaining({ id: "a", booked: false }), expect.objectContaining({ id: "b", booked: true })]);
  });
  it("[A2] deletes an unbooked slot (204) and refuses a booked one (409)", async () => {
    const { deps, store } = makeDeps();
    await addSlot(store, slot({ id: "free" }));
    await addSlot(store, slot({ id: "taken" }));
    await store.setIfNew("claims/taken", { bookingId: "x" });
    expect((await handleAdminSlots(req("DELETE", "/api/admin/slots/free", undefined, auth), deps)).status).toBe(204);
    const r = await handleAdminSlots(req("DELETE", "/api/admin/slots/taken", undefined, auth), deps);
    expect(r.status).toBe(409);
    expect(await r.json()).toMatchObject({ code: "slot_booked" });
    expect(await store.get("slots/taken")).not.toBeNull();
  });
});

describe("[A3, G4] room link, questions and send details", () => {
  it("[A3] saves room link and questions", async () => {
    const { deps, store } = makeDeps();
    await store.set("bookings/booking-1", booking());
    const res = await handleAdminBookings(req("PATCH", "/api/admin/bookings/booking-1", { roomLink: "https://zoom.example.com/j/1", questions: "1. Why?" }, auth), deps);
    expect(res.status).toBe(200);
    expect(await store.get<Booking>("bookings/booking-1")).toMatchObject({ roomLink: "https://zoom.example.com/j/1", questions: "1. Why?" });
  });
  it("[A3, N2] rejects a non-http room link", async () => {
    const { deps, store } = makeDeps();
    await store.set("bookings/booking-1", booking());
    expect((await handleAdminBookings(req("PATCH", "/api/admin/bookings/booking-1", { roomLink: "javascript:alert(1)" }, auth), deps)).status).toBe(400);
  });
  it("[A3] send details is refused (400) until there is a room link", async () => {
    const { deps, store, email } = makeDeps();
    await store.set("bookings/booking-1", booking());
    const res = await handleAdminBookings(req("POST", "/api/admin/bookings/booking-1/send-details", {}, auth), deps);
    expect(res.status).toBe(400);
    expect(await res.json()).toMatchObject({ code: "no_room_link" });
    expect(email.sent).toHaveLength(0);
  });
  it("[G4, A3] sends one details email, records detailsSentAt and sets status details_sent", async () => {
    const { deps, store, email } = makeDeps();
    await store.set("bookings/booking-1", booking({ roomLink: "https://zoom.example.com/j/1", questions: "1. Why?" }));
    const res = await handleAdminBookings(req("POST", "/api/admin/bookings/booking-1/send-details", {}, auth), deps);
    expect(res.status).toBe(200);
    const body = (await res.json()) as { booking: Booking; emailSent: boolean };
    expect(body.emailSent).toBe(true);
    expect(body.booking.status).toBe("details_sent");
    expect(body.booking.detailsSentAt).toBeDefined();
    expect(email.sent).toHaveLength(1);
    expect(email.sent[0]!.tag).toBe("details");
    expect(email.sent[0]!.html).toContain("https://zoom.example.com/j/1");
  });
  it("[A3] a second send is refused (409) unless re-sent deliberately", async () => {
    const { deps, store, email } = makeDeps();
    await store.set("bookings/booking-1", booking({ roomLink: "https://zoom.example.com/j/1", detailsSentAt: "2026-02-28T12:00:00.000Z", status: "details_sent" }));
    const again = await handleAdminBookings(req("POST", "/api/admin/bookings/booking-1/send-details", {}, auth), deps);
    expect(again.status).toBe(409);
    expect(email.sent).toHaveLength(0);
    const resend = await handleAdminBookings(req("POST", "/api/admin/bookings/booking-1/send-details", { resend: true }, auth), deps);
    expect(resend.status).toBe(200);
    expect(email.sent).toHaveLength(1);
  });
  it("[N3] send details without email configured: 200, emailSent false, no timestamp", async () => {
    const { deps, store } = makeDeps({ email: new FakeEmail(false) });
    await store.set("bookings/booking-1", booking({ roomLink: "https://zoom.example.com/j/1" }));
    const body = (await (await handleAdminBookings(req("POST", "/api/admin/bookings/booking-1/send-details", {}, auth), deps)).json()) as { booking: Booking; emailSent: boolean };
    expect(body.emailSent).toBe(false);
    expect(body.booking.detailsSentAt).toBeUndefined();
  });
  it("[A3, A5] a cancelled booking can't be edited (409) — security S-1 / code review CR-2", async () => {
    const { deps, store } = makeDeps();
    await store.set("bookings/booking-1", booking({ status: "cancelled" }));
    const res = await handleAdminBookings(req("PATCH", "/api/admin/bookings/booking-1", { roomLink: "https://zoom.example.com/j/1" }, auth), deps);
    expect(res.status).toBe(409);
    expect((await store.get<Booking>("bookings/booking-1"))?.roomLink).toBeUndefined();
  });
  it("[A3] 404 for an unknown booking", async () => {
    const { deps } = makeDeps();
    expect((await handleAdminBookings(req("POST", "/api/admin/bookings/nope/send-details", {}, auth), deps)).status).toBe(404);
  });
});

describe("[A5] cancel", () => {
  it("[A5] cancelling frees the slot (it shows on / again) and emails the guest", async () => {
    const { deps, store, email } = makeDeps();
    await addSlot(store, slot());
    const created = (await (await handleCreateBooking(req("POST", "/api/bookings", input()), deps)).json()) as { booking: { id: string } };
    const res = await handleAdminBookings(req("POST", `/api/admin/bookings/${created.booking.id}/cancel`, undefined, auth), deps);
    expect(res.status).toBe(200);
    const body = (await res.json()) as { booking: Booking; emailSent: boolean };
    expect(body.booking.status).toBe("cancelled");
    expect(body.booking.cancelledAt).toBeDefined();
    expect(body.emailSent).toBe(true);
    expect(email.sent.map((m) => m.tag)).toEqual(["confirmation", "cancellation"]);
    expect(await store.get("claims/slot-1")).toBeNull();
    const open = (await (await handleListSlots(req("GET", "/api/slots"), deps)).json()) as { slots: { id: string }[] };
    expect(open.slots.map((s) => s.id)).toEqual(["slot-1"]);
    // And the slot can be booked again.
    expect((await handleCreateBooking(req("POST", "/api/bookings", input({ email: "grace@example.com" })), deps)).status).toBe(201);
  });
  it("[A5] cancelling twice is refused (409)", async () => {
    const { deps, store } = makeDeps();
    await store.set("bookings/booking-1", booking({ status: "cancelled" }));
    expect((await handleAdminBookings(req("POST", "/api/admin/bookings/booking-1/cancel", undefined, auth), deps)).status).toBe(409);
  });
  it("[A5] does not delete a claim that belongs to a different booking", async () => {
    const { deps, store } = makeDeps();
    await store.set("bookings/booking-1", booking());
    await store.setIfNew("claims/slot-1", { bookingId: "someone-else" });
    await handleAdminBookings(req("POST", "/api/admin/bookings/booking-1/cancel", undefined, auth), deps);
    expect(await store.get("claims/slot-1")).toEqual({ bookingId: "someone-else" });
  });
  it("[N3] cancel without email: works, emailSent false", async () => {
    const { deps, store } = makeDeps({ email: new FakeEmail(false) });
    await store.set("bookings/booking-1", booking());
    const body = (await (await handleAdminBookings(req("POST", "/api/admin/bookings/booking-1/cancel", undefined, auth), deps)).json()) as { emailSent: boolean };
    expect(body.emailSent).toBe(false);
  });
});

describe("[A6] export", () => {
  it("[A6] downloads all bookings as CSV", async () => {
    const { deps, store } = makeDeps();
    await store.set("bookings/b1", booking({ id: "b1" }));
    await store.set("bookings/b2", booking({ id: "b2", status: "cancelled" }));
    const res = await handleAdminExport(req("GET", "/api/admin/export.csv", undefined, auth), deps);
    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toBe("text/csv; charset=utf-8");
    expect(res.headers.get("content-disposition")).toMatch(/attachment; filename="office-hours-bookings-2026-03-01\.csv"/);
    const lines = (await res.text()).trim().split("\r\n");
    expect(lines).toHaveLength(3);
  });
});

describe("[N2] admin routing", () => {
  it("[N2] unknown actions and paths return 404; wrong methods 405", async () => {
    const { deps, store } = makeDeps();
    await store.set("bookings/booking-1", booking());
    expect((await handleAdminBookings(req("POST", "/api/admin/bookings/booking-1/delete", undefined, auth), deps)).status).toBe(404);
    expect((await handleAdminBookings(req("DELETE", "/api/admin/bookings", undefined, auth), deps)).status).toBe(405);
    expect((await handleAdminSlots(req("PUT", "/api/admin/slots", {}, auth), deps)).status).toBe(405);
  });
});
