// iCalendar (RFC 5545) output with UTC times, CRLF line endings, folding and escaping.
// Owner: backend-developer · Requirements: G3
import type { Booking } from "../../shared/types";

export function icsDate(iso: string | number): string {
  return new Date(iso).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
}

export function escapeIcsText(value: string): string {
  return value.replace(/\\/g, "\\\\").replace(/;/g, "\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
}

/** Fold lines longer than 75 octets (RFC 5545 §3.1) without splitting a UTF-8 character. */
export function foldLine(line: string): string {
  const enc = new TextEncoder();
  if (enc.encode(line).length <= 75) return line;
  const parts: string[] = [];
  let current = "";
  let limit = 75;
  for (const ch of line) {
    if (enc.encode(current + ch).length > limit) {
      parts.push(current);
      current = ch;
      limit = 74; // continuation lines start with a space
    } else current += ch;
  }
  parts.push(current);
  return parts.join("\r\n ");
}

export function buildIcs(b: Pick<Booking, "id" | "start" | "durationMinutes" | "location">, nowMs: number): string {
  const end = new Date(b.start).getTime() + b.durationMinutes * 60000;
  const location = b.location === "studio" ? "Podcast studio (details email has the room)" : "Remote (link in details email)";
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Office Hours with Dean Gropper//Guest Booking//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${b.id}@officehours`,
    `DTSTAMP:${icsDate(nowMs)}`,
    `DTSTART:${icsDate(b.start)}`,
    `DTEND:${icsDate(end)}`,
    `SUMMARY:${escapeIcsText("Office Hours with Dean Gropper — podcast recording")}`,
    `DESCRIPTION:${escapeIcsText("About 1 hour: photos first, then the recording. Please arrive 5 minutes early.")}`,
    `LOCATION:${escapeIcsText(location)}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ];
  return lines.map(foldLine).join("\r\n") + "\r\n";
}
