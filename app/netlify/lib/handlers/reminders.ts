// Hourly reminder job: one reminder 20–28 hours before, never twice (lock + reminderSentAt).
// Owner: backend-developer · Requirements: G5, N3
import type { Booking } from "../../../shared/types";
import type { Deps } from "../deps";
import { reminderEmail } from "../email-templates";
import { errorName } from "../log";
import { keys, loadAll } from "../store";

export const WINDOW_START_MS = 20 * 60 * 60 * 1000;
export const WINDOW_END_MS = 28 * 60 * 60 * 1000;

export function dueForReminder(b: Booking, nowMs: number): boolean {
  if (b.status === "cancelled" || b.reminderSentAt) return false;
  const until = new Date(b.start).getTime() - nowMs;
  return until >= WINDOW_START_MS && until <= WINDOW_END_MS;
}

export interface ReminderRunResult {
  due: number;
  sent: number;
  skipped: number;
  failed: number;
}

export async function runReminders(deps: Deps): Promise<ReminderRunResult> {
  const result: ReminderRunResult = { due: 0, sent: 0, skipped: 0, failed: 0 };
  if (!deps.email.enabled) {
    deps.log("reminders_skipped", { reason: "email_not_configured" });
    return result;
  }
  const now = deps.now();
  const bookings = await loadAll<Booking>(deps.store, "bookings/");
  for (const b of bookings.filter((x) => dueForReminder(x, now))) {
    result.due++;
    // Atomic lock so overlapping runs can't both send.
    const locked = await deps.store.setIfNew(keys.reminderLock(b.id), { lockedAt: new Date(now).toISOString() });
    if (!locked) {
      result.skipped++;
      continue;
    }
    try {
      const sent = await deps.email.send(reminderEmail(b), "reminder");
      if (!sent) {
        await deps.store.delete(keys.reminderLock(b.id));
        result.failed++;
        continue;
      }
      const fresh = (await deps.store.get<Booking>(keys.booking(b.id))) ?? b;
      const at = new Date(deps.now()).toISOString();
      fresh.reminderSentAt = at;
      fresh.updatedAt = at;
      if (fresh.status !== "cancelled") fresh.status = "reminded";
      await deps.store.set(keys.booking(b.id), fresh);
      result.sent++;
    } catch (err) {
      deps.log("reminder_failed", { bookingId: b.id, error: errorName(err) });
      result.failed++;
    }
  }
  deps.log("reminders_run", { ...result });
  return result;
}
