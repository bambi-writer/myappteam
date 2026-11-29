// Scheduled hourly (schedule set in netlify.toml: [functions."reminders"] schedule = "@hourly").
// Sends one reminder 20–28 hours before each recording; never twice. Requirements: G5, N3, N2 (A10)
import { defaultDeps } from "../lib/deps";
import { runReminders } from "../lib/handlers/reminders";
import { errorName, serverLog } from "../lib/log";

export default async () => {
  try {
    await runReminders(defaultDeps());
  } catch (err) {
    // Log the error class only (no guest data); the next hourly run retries.
    serverLog("reminders_failed", { error: errorName(err) });
  }
};
