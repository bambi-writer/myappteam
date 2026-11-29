// Owner: qa-tester · Requirements: G5, N3
import { describe, expect, it } from "vitest";
import { dueForReminder, runReminders } from "../../netlify/lib/handlers/reminders";
import type { Booking } from "../../shared/types";
import { FakeEmail, NOW, booking, makeDeps } from "../helpers";

const H = 3600000;
const at = (hoursFromNow: number) => new Date(NOW + hoursFromNow * H).toISOString();

describe("[G5] reminder window", () => {
  it("[G5] due between 20 and 28 hours before, inclusive", () => {
    expect(dueForReminder(booking({ start: at(19.9) }), NOW)).toBe(false);
    expect(dueForReminder(booking({ start: at(20) }), NOW)).toBe(true);
    expect(dueForReminder(booking({ start: at(24) }), NOW)).toBe(true);
    expect(dueForReminder(booking({ start: at(28) }), NOW)).toBe(true);
    expect(dueForReminder(booking({ start: at(28.1) }), NOW)).toBe(false);
  });
  it("[G5] never for cancelled or already-reminded bookings", () => {
    expect(dueForReminder(booking({ start: at(24), status: "cancelled" }), NOW)).toBe(false);
    expect(dueForReminder(booking({ start: at(24), reminderSentAt: at(-1) }), NOW)).toBe(false);
  });
});

describe("[G5] runReminders", () => {
  it("[G5] sends one reminder with the time and room link, sets reminderSentAt and status reminded", async () => {
    const { deps, store, email } = makeDeps();
    await store.set("bookings/b1", booking({ id: "b1", start: at(24), roomLink: "https://zoom.example.com/j/1" }));
    await store.set("bookings/b2", booking({ id: "b2", start: at(48) }));
    await store.set("bookings/b3", booking({ id: "b3", start: at(22), status: "cancelled" }));
    const r = await runReminders(deps);
    expect(r).toEqual({ due: 1, sent: 1, skipped: 0, failed: 0 });
    expect(email.sent).toHaveLength(1);
    expect(email.sent[0]).toMatchObject({ tag: "reminder", to: "ada@example.com" });
    expect(email.sent[0]!.text).toContain("https://zoom.example.com/j/1");
    const b1 = await store.get<Booking>("bookings/b1");
    expect(b1?.reminderSentAt).toBeDefined();
    expect(b1?.status).toBe("reminded");
  });
  it("[G5] never twice: a second hourly run sends nothing", async () => {
    const { deps, store, email, setNow } = makeDeps();
    await store.set("bookings/b1", booking({ id: "b1", start: at(24) }));
    await runReminders(deps);
    setNow(NOW + H);
    await runReminders(deps);
    expect(email.sent).toHaveLength(1);
  });
  it("[G5] never twice even when two runs overlap", async () => {
    const { deps, store, email } = makeDeps();
    await store.set("bookings/b1", booking({ id: "b1", start: at(24) }));
    await Promise.all([runReminders(deps), runReminders(deps)]);
    expect(email.sent).toHaveLength(1);
  });
  it("[G5] a failed send is retried on the next run (lock released)", async () => {
    const failing = new FakeEmail(true, false);
    const { deps, store } = makeDeps({ email: failing });
    await store.set("bookings/b1", booking({ id: "b1", start: at(24) }));
    expect((await runReminders(deps)).failed).toBe(1);
    expect(await store.get("reminder-locks/b1")).toBeNull();
    failing.succeed = true;
    expect((await runReminders(deps)).sent).toBe(1);
  });
  it("[N3] exits cleanly without email configured and writes nothing", async () => {
    const { deps, store } = makeDeps({ email: new FakeEmail(false) });
    await store.set("bookings/b1", booking({ id: "b1", start: at(24) }));
    await expect(runReminders(deps)).resolves.toEqual({ due: 0, sent: 0, skipped: 0, failed: 0 });
    expect(await store.list("reminder-locks/")).toEqual([]);
  });
});
