// Owner: qa-tester · Requirements: G3, G4, G5, A5, N1, N2 (public-records notice, escaping)
import { describe, expect, it } from "vitest";
import { PUBLIC_RECORDS_NOTICE, cancellationEmail, confirmationEmail, detailsEmail, escapeHtml, reminderEmail } from "../../netlify/lib/email-templates";
import { booking } from "../helpers";

const all = () => [
  confirmationEmail(booking(), "https://officehours.example.org/api/bookings/booking-1.ics"),
  detailsEmail(booking({ roomLink: "https://zoom.example.com/j/1", questions: "1. Why?\n2. How?" })),
  reminderEmail(booking({ roomLink: "https://zoom.example.com/j/1" })),
  cancellationEmail(booking()),
];

describe("email templates", () => {
  it("[N2] escapes HTML special characters", () => {
    expect(escapeHtml(`<script>"x" & 'y'</script>`)).toBe("&lt;script&gt;&quot;x&quot; &amp; &#39;y&#39;&lt;/script&gt;");
  });
  it("[N2] never renders a guest's name or questions as HTML", () => {
    const evil = booking({ name: "<img src=x onerror=alert(1)> Ada", roomLink: "https://zoom.example.com/j/1", questions: "<b>bold</b>" });
    const m = detailsEmail(evil);
    expect(m.html).not.toContain("<img");
    expect(m.html).not.toContain("<b>bold</b>");
    expect(m.html).toContain("&lt;b&gt;bold&lt;/b&gt;");
  });
  it("[N1, N2] every email has the Florida public-records notice in HTML and text, plus a text part", () => {
    for (const m of all()) {
      expect(m.html).toContain(PUBLIC_RECORDS_NOTICE);
      expect(m.text).toContain(PUBLIC_RECORDS_NOTICE);
      expect(m.to).toBe("ada@example.com");
      expect(m.html).toContain('<html lang="en">');
    }
  });
  it("[G3] confirmation has the Eastern time with zone, photos first, and the calendar link", () => {
    const m = confirmationEmail(booking(), "https://officehours.example.org/api/bookings/booking-1.ics");
    expect(m.subject).toBe("You're booked: Office Hours with Dean Gropper, Tue, Mar 3, 2:00 PM EST");
    expect(m.text).toContain("Tuesday, March 3, 2026, 2:00–3:00 PM EST");
    expect(m.text).toContain("photos first, then the recording");
    expect(m.html).toContain('href="https://officehours.example.org/api/bookings/booking-1.ics"');
    expect(m.html).toContain(">Add this to your calendar</a>");
  });
  it("[G4] details email has the room link (descriptive text) and the questions with line breaks kept", () => {
    const m = detailsEmail(booking({ roomLink: "https://zoom.example.com/j/1", questions: "1. Why?\n2. How?" }));
    expect(m.html).toContain('<a href="https://zoom.example.com/j/1"');
    expect(m.html).toContain("Open the room or recording link");
    expect(m.text).toContain("1. Why?\n2. How?");
    expect(m.text).toContain("wear headphones");
  });
  it("[G5] reminder has the time and the room link", () => {
    const m = reminderEmail(booking({ roomLink: "https://zoom.example.com/j/1" }));
    expect(m.subject).toBe("Reminder: Office Hours recording Tue, Mar 3, 2:00 PM EST");
    expect(m.text).toContain("https://zoom.example.com/j/1");
    expect(m.text).toContain("arrive 5 minutes early");
  });
  it("[G5] reminder without a room link says it will follow", () => {
    expect(reminderEmail(booking()).text).toContain("We'll send the room link shortly.");
  });
  it("[A5] cancellation names the time", () => {
    expect(cancellationEmail(booking()).text).toContain("Tuesday, March 3, 2026, 2:00–3:00 PM EST has been cancelled");
  });
  it("[G3] greets by first name only", () => {
    expect(confirmationEmail(booking(), "x").text.startsWith("Hi Ada,")).toBe(true);
  });
});
