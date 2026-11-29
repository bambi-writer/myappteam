// CSV export of all bookings for records requests (docs/04). Neutralizes spreadsheet formulas.
// Owner: backend-developer · Requirements: A6, N2
import type { Booking } from "../../shared/types";
import { formatEasternShort } from "../../shared/time";

export function csvCell(value: unknown): string {
  let s = value === undefined || value === null ? "" : String(value);
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  if (/[",\r\n]/.test(s)) s = `"${s.replace(/"/g, '""')}"`;
  return s;
}

const COLUMNS: [string, (b: Booking) => unknown][] = [
  ["booking_id", (b) => b.id],
  ["status", (b) => b.status],
  ["start_utc", (b) => b.start],
  ["start_eastern", (b) => formatEasternShort(b.start)],
  ["duration_minutes", (b) => b.durationMinutes],
  ["location", (b) => b.location],
  ["name", (b) => b.name],
  ["email", (b) => b.email],
  ["introduction", (b) => b.introduction],
  ["connection", (b) => b.connection],
  ["topic", (b) => b.topic],
  ["pronunciation", (b) => b.pronunciation],
  ["needs", (b) => b.needs],
  ["phone", (b) => b.phone],
  ["photo_consent", (b) => (b.photoConsent ? "yes" : "no")],
  ["room_link", (b) => b.roomLink],
  ["questions", (b) => b.questions],
  ["confirmation_sent_at", (b) => b.confirmationSentAt],
  ["details_sent_at", (b) => b.detailsSentAt],
  ["reminder_sent_at", (b) => b.reminderSentAt],
  ["cancelled_at", (b) => b.cancelledAt],
  ["created_at", (b) => b.createdAt],
];

export function bookingsToCsv(bookings: Booking[]): string {
  const header = COLUMNS.map(([name]) => name).join(",");
  const rows = [...bookings]
    .sort((a, b) => a.start.localeCompare(b.start))
    .map((b) => COLUMNS.map(([, get]) => csvCell(get(b))).join(","));
  return [header, ...rows].join("\r\n") + "\r\n";
}
