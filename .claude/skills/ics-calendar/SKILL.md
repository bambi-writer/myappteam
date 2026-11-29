---
name: ics-calendar
description: Generates valid iCalendar (.ics, RFC 5545) files for bookings with UTC times, a stable UID, and proper escaping. Use when building or testing calendar downloads.
---
# iCalendar (.ics) generation (RFC 5545)

```
BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//Office Hours with Dean Gropper//Guest Booking//EN
METHOD:PUBLISH
BEGIN:VEVENT
UID:<bookingId>@officehours
DTSTAMP:<now UTC, YYYYMMDDTHHMMSSZ>
DTSTART:<start UTC>
DTEND:<start + duration UTC>
SUMMARY:Office Hours with Dean Gropper — podcast recording
DESCRIPTION:About 1 hour: photos first, then the recording.
LOCATION:<studio or "Remote (link in details email)">
END:VEVENT
END:VCALENDAR
```

## Rules
- Lines end with CRLF (`\r\n`); fold lines > 75 octets.
- Escape `\`, `;`, `,`, and newlines (`\n`) in text values.
- Use UTC (`Z`) times — avoids time-zone definition blocks.
- Endpoint: `GET /api/bookings/<id>.ics` returns `text/calendar; charset=utf-8` with `Content-Disposition: attachment`. Booking IDs are unguessable UUIDs; return only that booking's event.
- Unit-test the output string exactly.
