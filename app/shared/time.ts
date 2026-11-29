// Time helpers: store UTC, show America/New_York with the zone named (ADR 0004).
// Owner: software-architect (ADR 0006) · Requirements: G1, G3, G5, A2, A4

export const TIME_ZONE = "America/New_York";

const partsFormatter = new Intl.DateTimeFormat("en-US", {
  timeZone: TIME_ZONE,
  hourCycle: "h23",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
});

/** Offset of America/New_York from UTC at the given instant, in minutes (e.g. -300 for EST). */
export function easternOffsetMinutes(epochMs: number): number {
  const p: Record<string, number> = {};
  for (const part of partsFormatter.formatToParts(new Date(epochMs))) {
    if (part.type !== "literal") p[part.type] = Number(part.value);
  }
  const asUtc = Date.UTC(p.year!, p.month! - 1, p.day!, p.hour! % 24, p.minute!, p.second!);
  return Math.round((asUtc - Math.floor(epochMs / 1000) * 1000) / 60000);
}

const DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;
const TIME_RE = /^([01]\d|2[0-3]):([0-5]\d)$/;

/**
 * Convert an Eastern wall-clock date ("2026-03-03") and time ("14:00") to a UTC ISO string.
 * Returns null for malformed input or a time that doesn't exist (spring-forward gap).
 */
export function easternToUtc(date: string, time: string): string | null {
  const d = DATE_RE.exec(date);
  const t = TIME_RE.exec(time);
  if (!d || !t) return null;
  const [y, mo, da] = [Number(d[1]), Number(d[2]), Number(d[3])];
  const [h, mi] = [Number(t[1]), Number(t[2])];
  const wall = Date.UTC(y, mo - 1, da, h, mi);
  const check = new Date(wall);
  if (check.getUTCFullYear() !== y || check.getUTCMonth() !== mo - 1 || check.getUTCDate() !== da) return null;
  let epoch = wall - easternOffsetMinutes(wall) * 60000;
  const second = wall - easternOffsetMinutes(epoch) * 60000;
  if (second !== epoch) epoch = second;
  // Round-trip check rejects nonexistent local times.
  if (epoch + easternOffsetMinutes(epoch) * 60000 !== wall) return null;
  return new Date(epoch).toISOString();
}

const dayFormatter = new Intl.DateTimeFormat("en-US", {
  timeZone: TIME_ZONE,
  weekday: "long",
  month: "long",
  day: "numeric",
  year: "numeric",
});
const timeFormatter = new Intl.DateTimeFormat("en-US", {
  timeZone: TIME_ZONE,
  hour: "numeric",
  minute: "2-digit",
  timeZoneName: "short",
});
const timeNoZoneFormatter = new Intl.DateTimeFormat("en-US", {
  timeZone: TIME_ZONE,
  hour: "numeric",
  minute: "2-digit",
});
const shortFormatter = new Intl.DateTimeFormat("en-US", {
  timeZone: TIME_ZONE,
  weekday: "short",
  month: "short",
  day: "numeric",
  hour: "numeric",
  minute: "2-digit",
  timeZoneName: "short",
});
const keyFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

/** "Tuesday, March 3, 2026" */
export function formatEasternDay(iso: string): string {
  return dayFormatter.format(new Date(iso));
}

/** "2:00 PM EST" */
export function formatEasternTime(iso: string): string {
  return timeFormatter.format(new Date(iso));
}

/** "Tuesday, March 3, 2026, 2:00–3:00 PM EST" */
export function formatEasternRange(iso: string, durationMinutes: number): string {
  const startDate = new Date(iso);
  const end = new Date(startDate.getTime() + durationMinutes * 60000).toISOString();
  const period = (d: Date) => timeNoZoneFormatter.formatToParts(d).find((p) => p.type === "dayPeriod")?.value;
  // "2:00–3:00 PM EST" when both ends share AM/PM; "11:30 AM–12:30 PM EST" otherwise.
  const startText =
    period(startDate) === period(new Date(end))
      ? timeNoZoneFormatter.formatToParts(startDate).filter((p) => p.type === "hour" || p.type === "minute" || (p.type === "literal" && p.value === ":")).map((p) => p.value).join("")
      : timeNoZoneFormatter.format(startDate);
  return `${formatEasternDay(iso)}, ${startText}–${formatEasternTime(end)}`;
}

/** "Tue, Mar 3, 2:00 PM EST" */
export function formatEasternShort(iso: string): string {
  return shortFormatter.format(new Date(iso));
}

/** Eastern calendar date "2026-03-03", for grouping slots by day. */
export function easternDateKey(iso: string): string {
  return keyFormatter.format(new Date(iso));
}

export function isFuture(iso: string, nowMs: number): boolean {
  return new Date(iso).getTime() > nowMs;
}
