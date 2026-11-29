// Owner: qa-tester · Requirements: G3 (ics-calendar)
import { describe, expect, it } from "vitest";
import { buildIcs, escapeIcsText, foldLine } from "../../netlify/lib/ics";

describe("[G3] .ics output", () => {
  it("[G3] produces the exact RFC 5545 event with UTC times and CRLF", () => {
    const ics = buildIcs({ id: "abc-123", start: "2026-03-03T19:00:00.000Z", durationMinutes: 60, location: "studio" }, Date.parse("2026-03-01T15:00:00Z"));
    expect(ics).toBe(
      [
        "BEGIN:VCALENDAR",
        "VERSION:2.0",
        "PRODID:-//Office Hours with Dean Gropper//Guest Booking//EN",
        "CALSCALE:GREGORIAN",
        "METHOD:PUBLISH",
        "BEGIN:VEVENT",
        "UID:abc-123@officehours",
        "DTSTAMP:20260301T150000Z",
        "DTSTART:20260303T190000Z",
        "DTEND:20260303T200000Z",
        "SUMMARY:Office Hours with Dean Gropper — podcast recording",
        "DESCRIPTION:About 1 hour: photos first\\, then the recording. Please arrive ",
        " 5 minutes early.",
        "LOCATION:Podcast studio (details email has the room)",
        "END:VEVENT",
        "END:VCALENDAR",
        "",
      ].join("\r\n"),
    );
  });
  it("[G3] escapes backslash, semicolon, comma and newline", () => {
    expect(escapeIcsText("a\\b;c,d\ne")).toBe("a\\\\b\;c\\,d\\ne");
  });
  it("[G3] folds lines over 75 octets without splitting multi-byte characters", () => {
    const folded = foldLine("SUMMARY:" + "é".repeat(60));
    for (const line of folded.split("\r\n")) expect(new TextEncoder().encode(line).length).toBeLessThanOrEqual(75);
    expect(folded.replace(/\r\n /g, "")).toBe("SUMMARY:" + "é".repeat(60));
  });
  it("[G3] remote location text says the link comes in the details email", () => {
    expect(buildIcs({ id: "x", start: "2026-03-03T19:00:00.000Z", durationMinutes: 60, location: "remote" }, 0)).toContain("LOCATION:Remote (link in details email)");
  });
});
