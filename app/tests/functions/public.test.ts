// Owner: qa-tester · Requirements: G1, G2, G3, N2, N3
import { describe, expect, it } from "vitest";
import { handleCreateBooking, handleIcs, handleListSlots } from "../../netlify/lib/handlers/public";
import type { Booking } from "../../shared/types";
import { FakeEmail, NOW, addSlot, input, makeDeps, req, slot } from "../helpers";

describe("GET /api/slots", () => {
  it("[G1] lists only open, future slots, soonest first", async () => {
    const { deps, store } = makeDeps();
    await addSlot(store, slot({ id: "later", start: "2026-03-05T19:00:00.000Z" }));
    await addSlot(store, slot({ id: "soon", start: "2026-03-03T19:00:00.000Z" }));
    await addSlot(store, slot({ id: "past", start: "2026-02-27T19:00:00.000Z" }));
    await addSlot(store, slot({ id: "taken", start: "2026-03-04T19:00:00.000Z" }));
    await store.setIfNew("claims/taken", { bookingId: "b" });
    const res = await handleListSlots(req("GET", "/api/slots"), deps);
    expect(res.status).toBe(200);
    const body = (await res.json()) as { slots: { id: string }[] };
    expect(body.slots.map((s) => s.id)).toEqual(["soon", "later"]);
  });
  it("[G1, N2] returns no guest data, only slot fields", async () => {
    const { deps, store } = makeDeps();
    await addSlot(store, slot({ note: "Studio B" }));
    const body = (await (await handleListSlots(req("GET", "/api/slots"), deps)).json()) as { slots: Record<string, unknown>[] };
    expect(Object.keys(body.slots[0]!).sort()).toEqual(["durationMinutes", "id", "location", "note", "start"]);
  });
  it("[G1] shows the duration and location type for each slot", async () => {
    const { deps, store } = makeDeps();
    await addSlot(store, slot({ location: "remote" }));
    const body = (await (await handleListSlots(req("GET", "/api/slots"), deps)).json()) as { slots: Record<string, unknown>[] };
    expect(body.slots[0]).toMatchObject({ durationMinutes: 60, location: "remote" });
  });
  it("[N2] sends Cache-Control: no-store and rejects other methods", async () => {
    const { deps } = makeDeps();
    expect((await handleListSlots(req("GET", "/api/slots"), deps)).headers.get("cache-control")).toBe("no-store");
    expect((await handleListSlots(req("POST", "/api/slots", {}), deps)).status).toBe(405);
  });
});

describe("POST /api/bookings", () => {
  it("[G3] books an open slot: 201, claim written, booking stored, guest gets only their own booking", async () => {
    const { deps, store, email } = makeDeps();
    await addSlot(store, slot());
    const res = await handleCreateBooking(req("POST", "/api/bookings", input({ introduction: "Founder of Example Co." })), deps);
    expect(res.status).toBe(201);
    const body = (await res.json()) as { booking: Record<string, unknown>; emailSent: boolean };
    expect(Object.keys(body.booking).sort()).toEqual(["durationMinutes", "icsUrl", "id", "location", "start"]);
    expect(body.booking.icsUrl).toBe(`/api/bookings/${body.booking.id}.ics`);
    expect(body.emailSent).toBe(true);
    const stored = await store.get<Booking>(`bookings/${body.booking.id}`);
    expect(stored).toMatchObject({ name: "Ada Example", status: "booked", introduction: "Founder of Example Co." });
    expect(stored?.confirmationSentAt).toBeDefined();
    expect(await store.get("claims/slot-1")).toMatchObject({ bookingId: body.booking.id });
    expect(email.sent).toHaveLength(1);
    expect(email.sent[0]).toMatchObject({ tag: "confirmation", to: "ada@example.com" });
    expect(email.sent[0]!.html).toContain("https://officehours.example.org/api/bookings/");
  });
  it("[G3] two people choose the same slot at the same moment: exactly one succeeds, the other gets 409 slot_taken", async () => {
    const { deps, store } = makeDeps();
    await addSlot(store, slot());
    const [a, b] = await Promise.all([
      handleCreateBooking(req("POST", "/api/bookings", input()), deps),
      handleCreateBooking(req("POST", "/api/bookings", input({ name: "Grace Example", email: "grace@example.com" })), deps),
    ]);
    const statuses = [a.status, b.status].sort();
    expect(statuses).toEqual([201, 409]);
    const loser = a.status === 409 ? a : b;
    expect(await loser.json()).toEqual({ error: "That time was just taken. Please pick another.", code: "slot_taken" });
    expect((await store.list("bookings/")).length).toBe(1);
  });
  it("[G3] 10 concurrent requests for one slot produce exactly one booking", async () => {
    const { deps, store } = makeDeps();
    await addSlot(store, slot());
    const results = await Promise.all(
      Array.from({ length: 10 }, (_, i) => handleCreateBooking(req("POST", "/api/bookings", input({ email: `guest${i}@example.com` })), deps)),
    );
    expect(results.filter((r) => r.status === 201)).toHaveLength(1);
    expect(results.filter((r) => r.status === 409)).toHaveLength(9);
  });
  it("[G1, G3] a booked slot disappears from the public list", async () => {
    const { deps, store } = makeDeps();
    await addSlot(store, slot());
    await handleCreateBooking(req("POST", "/api/bookings", input()), deps);
    const body = (await (await handleListSlots(req("GET", "/api/slots"), deps)).json()) as { slots: unknown[] };
    expect(body.slots).toEqual([]);
  });
  it("[N3] works without email configured: 201 and emailSent false", async () => {
    const { deps, store } = makeDeps({ email: new FakeEmail(false) });
    await addSlot(store, slot());
    const res = await handleCreateBooking(req("POST", "/api/bookings", input()), deps);
    expect(res.status).toBe(201);
    expect(((await res.json()) as { emailSent: boolean }).emailSent).toBe(false);
  });
  it("[G3, N2] an email failure does not lose the booking", async () => {
    const { deps, store } = makeDeps({ email: new FakeEmail(true, false) });
    await addSlot(store, slot());
    const res = await handleCreateBooking(req("POST", "/api/bookings", input()), deps);
    expect(res.status).toBe(201);
    const id = ((await res.json()) as { booking: { id: string } }).booking.id;
    expect((await store.get<Booking>(`bookings/${id}`))?.confirmationSentAt).toBeUndefined();
  });
  it("[N2] releases the claim if the booking write fails (A10)", async () => {
    const { deps, store } = makeDeps();
    await addSlot(store, slot());
    store.failNextSetFor = "bookings/";
    const res = await handleCreateBooking(req("POST", "/api/bookings", input()), deps);
    expect(res.status).toBe(500);
    expect(await store.get("claims/slot-1")).toBeNull();
    expect(JSON.stringify(await res.json())).not.toMatch(/simulated|stack/i);
  });
  it("[G2] 400 with field codes for missing required fields", async () => {
    const { deps, store } = makeDeps();
    await addSlot(store, slot());
    const res = await handleCreateBooking(req("POST", "/api/bookings", { slotId: "slot-1" }), deps);
    expect(res.status).toBe(400);
    expect(await res.json()).toMatchObject({ code: "validation", fields: { name: "required", email: "required", topic: "required" } });
  });
  it("[N2] rejects unknown fields, a filled honeypot, invalid JSON and oversized bodies", async () => {
    const { deps, store } = makeDeps();
    await addSlot(store, slot());
    expect((await handleCreateBooking(req("POST", "/api/bookings", input({ admin: true })), deps)).status).toBe(400);
    expect((await handleCreateBooking(req("POST", "/api/bookings", input({ website: "x" })), deps)).status).toBe(400);
    expect((await handleCreateBooking(req("POST", "/api/bookings", "{not json"), deps)).status).toBe(400);
    expect((await handleCreateBooking(req("POST", "/api/bookings", input({ topic: "x".repeat(20000) })), deps)).status).toBe(413);
    expect(await store.list("bookings/")).toEqual([]);
  });
  it("[G1] 404 for an unknown slot and 409 for a past slot", async () => {
    const { deps, store } = makeDeps();
    await addSlot(store, slot({ id: "old", start: new Date(NOW - 3600000).toISOString() }));
    expect((await handleCreateBooking(req("POST", "/api/bookings", input({ slotId: "nope" })), deps)).status).toBe(404);
    const past = await handleCreateBooking(req("POST", "/api/bookings", input({ slotId: "old" })), deps);
    expect(past.status).toBe(409);
    expect(await past.json()).toMatchObject({ code: "slot_past" });
  });
  it("[N2] caps active future bookings per email at 3", async () => {
    const { deps, store } = makeDeps();
    for (let i = 1; i <= 4; i++) await addSlot(store, slot({ id: `s${i}`, start: `2026-03-0${i + 2}T19:00:00.000Z` }));
    for (let i = 1; i <= 3; i++) expect((await handleCreateBooking(req("POST", "/api/bookings", input({ slotId: `s${i}`, email: "ADA@example.com" })), deps)).status).toBe(201);
    const fourth = await handleCreateBooking(req("POST", "/api/bookings", input({ slotId: "s4" })), deps);
    expect(fourth.status).toBe(409);
    expect(await fourth.json()).toMatchObject({ code: "too_many" });
  });
  it("[N2] logs contain no guest names or emails", async () => {
    const { deps, store, logs } = makeDeps();
    await addSlot(store, slot());
    await handleCreateBooking(req("POST", "/api/bookings", input()), deps);
    expect(JSON.stringify(logs)).not.toMatch(/Ada|ada@example\.com/);
  });
});

describe("GET /api/bookings/<id>.ics", () => {
  it("[G3] returns a calendar attachment for the booking", async () => {
    const { deps, store } = makeDeps();
    await addSlot(store, slot());
    const created = (await (await handleCreateBooking(req("POST", "/api/bookings", input()), deps)).json()) as { booking: { id: string; icsUrl: string } };
    const res = await handleIcs(req("GET", created.booking.icsUrl), deps);
    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toBe("text/calendar; charset=utf-8");
    expect(res.headers.get("content-disposition")).toContain("attachment");
    const text = await res.text();
    expect(text).toContain("DTSTART:20260303T190000Z");
    expect(text).not.toContain("Ada");
    expect(text).not.toContain("ada@example.com");
  });
  it("[N2] 404 for unknown, malformed or cancelled bookings", async () => {
    const { deps, store } = makeDeps();
    await store.set("bookings/gone", { id: "gone", status: "cancelled" });
    expect((await handleIcs(req("GET", "/api/bookings/unknown.ics"), deps)).status).toBe(404);
    expect((await handleIcs(req("GET", "/api/bookings/gone.ics"), deps)).status).toBe(404);
    expect((await handleIcs(req("GET", "/api/bookings/x"), deps)).status).toBe(404);
  });
});
