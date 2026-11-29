# Requirements: Office Hours Guest Booking (v1)

_Step 3 output. Written from `materials/current-process.md` (the Director's notes) and the research in 01–06. The product-manager agent owns this file. Each requirement traces to the step in the current process it replaces (P1–P7, see 01) or to a research file._

## Users
- **Guest:** an alumnus, business leader, partner or faculty member invited onto the podcast. Arrives by a link from the comms team.
- **Comms team (admin):** the Director and staff who run the show.

## User stories and acceptance criteria

### Guest
**G1. Pick a time without emailing back and forth** (P2)
- I see only open, future slots, grouped by day, in Eastern Time with the zone named.
- Each slot shows the duration (60 minutes) and location type.
- Booked or past slots never appear.

**G2. Give my details once** (P1, docs/02)
- The form has exactly the fields in docs/02. Required: name, email, connection to the College, topic, photo consent.
- Errors are clear, sit next to the field, and are announced to screen readers (docs/04).
- The Florida public-records email notice appears next to the email field (docs/04).

**G3. Get a clear confirmation** (P2, P7)
- After booking I see a confirmation with the date, time, "about 1 hour, photos first, then recording", and what happens next.
- I can download an `.ics` calendar file.
- If email is configured, I get a confirmation email.
- If two people choose the same slot at the same moment, exactly one booking succeeds. The other person sees "That time was just taken. Please pick another" and the list refreshes.

**G4. Get the room link and questions in one email** (P3, P4, P5)
- When the team clicks "Send details", I get one email with the room or recording link and the questions.

**G5. Get a reminder** (P6)
- About 24 hours before (between 20 and 28 hours), I get one reminder with the time and the room link. Never twice.

### Comms team
**A1. See every booking on one page** (assignment brief; P1–P6)
- `/admin` asks for a password. With the right password it lists upcoming bookings (soonest first) and past ones separately.
- Each booking shows the guest, time, connection, topic, status, and which emails have gone out.

**A2. Publish availability** (P2)
- Add a slot (date, start time, duration defaulting to 60 minutes, location, optional note) and delete an unbooked slot.
- Add several slots at once: the same time on several dates.

**A3. Add the room link and questions, then send** (P3, P4, P5)
- Edit a booking's room link and questions, save, then click "Send details". The button is disabled until there's a room link. "Details sent" shows with its time, and it can be re-sent deliberately.

**A4. Get a room-request summary for the room team** (P3)
- A "Copy room request" button copies a short text: date, time, duration, "podcast recording plus photos", and the guest's name.

**A5. Cancel a booking**
- Cancelling frees the slot. If email is on, the guest gets a short cancellation email.

**A6. Copy the guest invite link and export**
- "Copy invite link" copies the public booking URL.
- "Export CSV" downloads all bookings, for records requests (docs/04).

## Non-functional requirements
- **N1 Accessibility:** WCAG 2.1 AA (docs/04).
- **N2 Security:** the controls in docs/05. The admin password is checked on the server.
- **N3 Works without email:** no crash if `RESEND_API_KEY` is missing (docs/03).
- **N4 Mobile:** usable at 320px wide, with no horizontal scrolling.
- **N5 Deployable by a non-developer:** connect the repo to Netlify and set two variables (docs/06).
- **N6 Quality:** `npm run build` and `npm test` pass. A browser smoke test covers G1–G3.

## Out of scope (v1)
Booking the room in the other team's system, payments, video calls, multiple shows, guest accounts, SMS reminders.

## What an agent should do with this
- Build, test and review against these IDs (G1–G5, A1–A6, N1–N6). Cite the ID in commits, test names and review notes.
- Changes go through the product-manager agent and must stay traceable to the materials or the research.
