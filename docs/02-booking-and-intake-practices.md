# 02 · Booking and Intake: What Good Looks Like

**Scope:** Self-scheduling, intake forms, and the admin view for a small podcast guest program.

## Facts

- **[Fact]** Accessible forms need visible labels tied to each field, clear instructions, grouped related fields, and error messages that say what went wrong and how to fix it. ([W3C WAI Forms Tutorial](https://www.w3.org/WAI/tutorials/forms/), accessed 2026-11-29)
- **[Fact]** Calendar invitations are exchanged as iCalendar (`.ics`) files, defined by IETF RFC 5545. ([RFC 5545, 2009-09](https://datatracker.ietf.org/doc/html/rfc5545))
- **[Fact]** 72.8% of small-business respondents schedule mainly by email, and 57.1% by phone. ([Small Business Trends, 2026](https://smallbiztrends.com/?p=1613433)) **[Unverified]**: vendor survey.

## Recommended design (all [Rec])

**Booking flow for guests (3 screens):**
1. **Pick a time:** show only open, future slots in the team's time zone (Eastern), grouped by day, with the duration (about 1 hour) and the format (in person or remote).
2. **Tell us about you:** a short intake form (below).
3. **Confirmation:** a summary, an "Add to calendar" `.ics` download, what to expect (photos first), and a note that a details email with the room link and questions will follow.

**Intake form: short on purpose.** The Director's notes say titles aren't collected, so ask only what the team uses:

| Field | Required | Why |
|---|---|---|
| Full name | Yes | Booking and introductions |
| Email | Yes | Confirmation, details, reminder |
| How should we introduce you? (one line) | No | Replaces asking for a formal title |
| Organization or connection to the College (alumnus, business leader, faculty, other) | Yes | The Dean's donor and relationship strategy |
| What would you like to talk about? | Yes | Seeds the questions |
| Name pronunciation | No | On-air quality |
| Accessibility or other needs | No | ADA Title II, see 04 |
| Photo consent | Yes (checkbox) | Sessions start with photos |
| Phone | No | Day-of logistics only |

**Admin page (one page, password-protected):**
- Upcoming bookings first, each with the guest, time, status, and buttons to **add the room link**, **add questions**, **send the details email**, **copy the room-request summary**, and **cancel**.
- Availability: add or remove open slots (date, start time, 60 minutes by default, location).
- Past bookings below, collapsed.
- A "Copy invite link" button for the public booking page.

**Statuses:** `booked` → `details sent` → `reminded` → `completed` or `cancelled`.

## Failure modes, ranked
1. **Double booking** when two guests pick the same slot at once (high likelihood × high impact). Claim each slot with an atomic write, see 06.
2. **Time zone confusion** for remote guests (medium × high). Store times in UTC, show Eastern with the zone named, and put the zone in the `.ics`.
3. **Long forms that guests abandon** (medium × medium). Keep to the fields above.
4. **Inaccessible form** (medium × high). Follow 04.
5. **Stale availability** (medium × medium). Never show past slots, and hide booked ones.

## What an agent should do with this
- The UX designer and front-end developer build exactly these three guest screens and the one admin page.
- Changing a required field needs the product manager's sign-off and a line in `docs/requirements.md`.
