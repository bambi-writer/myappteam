# User stories: Office Hours Guest Booking (v1)

_Owner: product-manager (Nora, T02) · Date: 2026-11-29 · Source of truth for IDs: `docs/requirements.md`._
_Every story traces to the Director's notes (`materials/current-process.md`, steps P1–P7) or a research file in `docs/`. Acceptance criteria are written so QA can test them without asking anyone. v2 ideas live in `docs/backlog.md`._

## v1 line
**Must (v1):** G1–G5, A1–A6, N1–N6 below. **Should (v1 if time):** none outstanding; the "Resources" page (R1) was requested by the Director and is in v1. **Could (v2):** see `docs/backlog.md`.

---

## Guest stories

### G1. Pick a time without emailing back and forth (P2, docs/02)
As a **guest**, I want to see the open recording times and pick one so that I don't trade emails to find a time.
Acceptance criteria:
- Given open future slots exist, when I open `/`, then I see them grouped by day (one heading per day), each time shown in Eastern Time with the zone named ("ET" / "EST" / "EDT").
- Given a slot, when it is listed, then it shows the duration ("60 minutes") and the location type ("In the studio" or "Remote").
- Given a slot is booked or its start time is in the past, when I open `/`, then it is not listed (the server never returns it).
- Given there are no open slots, when I open `/`, then I see a message telling me no times are open and how to contact the team.
- Given I use only a keyboard, when I move through the list, then each slot is a native radio input with a visible label and focus outline.
Priority: Must (v1)

### G2. Give my details once (P1, docs/02, docs/04)
As a **guest**, I want to fill in one short form so that the team has everything it needs without more emails.
Acceptance criteria:
- Given I picked a time, when I continue, then I see exactly these fields: full name (required), email (required), how should we introduce you (optional), connection to the College (required: alumnus, business leader, faculty, other), what you'd like to talk about (required), name pronunciation (optional), accessibility or other needs (optional), phone (optional), photo consent checkbox (required). No title field.
- Given I submit with a required field empty or an invalid email, when the form is checked, then an error summary appears at the top with links to each field, each field shows its own error next to it, the field has `aria-invalid="true"`, and focus moves to the summary.
- Given the email field, when it is shown, then the Florida public-records notice (Fla. Stat. § 668.6076) is directly beneath it and tied to it with `aria-describedby`.
- Given the form, when it is shown, then a short privacy line says what is collected, why, who sees it, and that it may be a public record.
- Given I send text over the length limits or unknown fields, when the server validates, then it rejects the request with 400 and a safe message.
Priority: Must (v1)

### G3. Get a clear confirmation (P2, P7, docs/02, docs/03)
As a **guest**, I want an instant confirmation so that I know I'm booked and what happens next.
Acceptance criteria:
- Given I submit a valid form, when the booking succeeds, then I see a confirmation with the date, the time in ET, "About 1 hour: photos first, then the recording", and what happens next (a details email with the room link and questions will follow).
- Given the confirmation, when I click "Add to calendar (.ics)", then a valid RFC 5545 file downloads with the correct UTC start and end.
- Given email is configured (`RESEND_API_KEY` set), when I book, then a confirmation email is sent once and `confirmationSentAt` is recorded. Given email isn't configured, the booking still succeeds.
- Given two people submit the same slot at the same moment, when both requests reach the server, then exactly one booking succeeds (201) and the other gets 409; the second person sees "That time was just taken. Please pick another." and the slot list refreshes.
Priority: Must (v1)

### G4. Get the room link and questions in one email (P3, P4, P5)
As a **guest**, I want the room link and the questions in one email so that I can prepare.
Acceptance criteria:
- Given the team saved a room link and questions, when they click "Send details", then one email goes to me with the room or recording link, the questions, the photo/camera note and the remote tech tips, and `detailsSentAt` is recorded.
- Given no room link is saved, when the team tries to send, then the server rejects it (400) and the button is disabled.
Priority: Must (v1)

### G5. Get a reminder (P6, docs/03)
As a **guest**, I want one reminder about a day before so that I don't forget.
Acceptance criteria:
- Given a booking that isn't cancelled starts between 20 and 28 hours from now and has no `reminderSentAt`, when the hourly job runs, then one reminder is sent with the time and room link and `reminderSentAt` is set.
- Given the job runs again, when `reminderSentAt` is set, then no second reminder is sent.
- Given a booking outside the 20–28 hour window, or cancelled, when the job runs, then nothing is sent.
- Given email isn't configured, when the job runs, then it exits cleanly without errors.
Priority: Must (v1)

## Comms team stories

### A1. See every booking on one page (assignment brief; P1–P6)
As a **comms team member**, I want one password-protected page listing every booking so that I stop tracking guests across email threads.
Acceptance criteria:
- Given I open `/admin`, when I haven't signed in, then I see only a password field and no booking data; the browser has fetched no booking data.
- Given a wrong password, when I sign in, then the server returns 401 and I see "That password didn't work."
- Given the right password, when I sign in, then I see upcoming bookings (soonest first) and past bookings in a separate section.
- Given a booking, when it is listed, then it shows the guest's name, time (ET), connection, topic, status, and which emails have gone out (confirmation, details, reminder) with times, or "email not configured".
- Given `ADMIN_PASSWORD` isn't set on the server, when anyone calls an admin endpoint, then it fails closed (503) and nothing is returned.
Priority: Must (v1)

### A2. Publish availability (P2)
As a **comms team member**, I want to add and remove open slots so that guests only see times that work.
Acceptance criteria:
- Given the availability form, when I enter a date, start time (ET), duration (default 60), location (studio/remote) and optional note and click "Add slot", then the slot appears in the list and on `/`.
- Given I list several dates with the same time, when I click "Add slots", then one slot per date is created.
- Given an unbooked slot, when I delete it, then it disappears; given a booked slot, the server refuses (409) and the UI explains why.
- Given a date across a DST change (e.g. 2026-03-08, 2026-11-01), when I enter 2:00 PM ET, then the stored UTC time shows back as 2:00 PM ET.
Priority: Must (v1)

### A3. Add the room link and questions, then send (P3, P4, P5)
As a **comms team member**, I want to add the room link and questions to a booking and send them so that one email replaces two.
Acceptance criteria:
- Given a booking, when I edit the room link and questions and click "Save", then they are stored and shown.
- Given no room link, when I view the booking, then "Send details" is disabled with a text reason.
- Given a room link, when I click "Send details", then the details email is sent, status becomes `details sent`, and "Details sent" shows with its time.
- Given details were already sent, when I click "Re-send details" and confirm, then it sends again deliberately (the server needs `resend: true`).
- Given the room link isn't a valid http(s) URL, when I save, then the server rejects it with 400.
Priority: Must (v1)

### A4. Get a room-request summary for the room team (P3)
As a **comms team member**, I want to copy a short room-request text so that booking the room with the other team is quick.
Acceptance criteria:
- Given a booking, when I click "Copy room request", then the clipboard holds a text with the date, time (ET), duration, "podcast recording plus photos", and the guest's name, and a status message confirms the copy.
Priority: Must (v1)

### A5. Cancel a booking (docs/02)
As a **comms team member**, I want to cancel a booking so that the slot opens again.
Acceptance criteria:
- Given a booking, when I click "Cancel booking" and confirm, then its status becomes `cancelled`, `cancelledAt` is set, the slot's claim is removed and the slot is listed on `/` again (if still in the future).
- Given email is on, when I cancel, then the guest gets a short cancellation email.
Priority: Must (v1)

### A6. Copy the guest invite link and export (docs/04, docs/07)
As a **comms team member**, I want to copy the invite link and export bookings so that inviting guests and answering records requests are easy.
Acceptance criteria:
- Given the admin page, when I click "Copy invite link", then the public booking URL is on the clipboard.
- Given the admin page, when I click "Export CSV", then a CSV of all bookings downloads (from an admin-protected endpoint) with a header row; values that start with `=`, `+`, `-` or `@` are neutralized against spreadsheet formula injection.
Priority: Must (v1)

## Non-functional stories
- **N1 Accessibility (docs/04):** every screen meets WCAG 2.1 AA; the e2e axe scan finds zero serious or critical violations on `/`, the details step, the confirmation, `/admin` and `/resources`. Must (v1)
- **N2 Security (docs/05):** the admin password is checked on the server with a constant-time compare on every admin endpoint; public endpoints never return other guests' data; security headers set in `netlify.toml`. Must (v1)
- **N3 Works without email (docs/03):** with no `RESEND_API_KEY`, booking, admin actions and the reminder job work and nothing crashes; admins see "email not configured". Must (v1)
- **N4 Mobile:** at 320px wide no page scrolls horizontally (e2e checks `scrollWidth <= clientWidth`). Must (v1)
- **N5 Deployable by a non-developer (docs/06):** `app/README.md` gives numbered steps: connect the repo, set `ADMIN_PASSWORD` (and optionally `RESEND_API_KEY`), deploy, test a booking. Must (v1)
- **N6 Quality:** `npm run build` and `npm test` pass; a browser smoke test covers G1–G3. Must (v1)

## Director's request added for v1
### R1. Resources page (Director's request, 2026-11-29; supports N5)
As a **comms team member**, I want one page listing every link the project relies on so that whoever maintains the app can find the official documentation and the deploy guide.
Acceptance criteria:
- Given any page, when I look at the footer, then a "Resources" link goes to `/resources`.
- Given `/resources`, when it loads, then it lists the official documentation for each library and service used, WCAG 2.1, the GitHub repository (https://github.com/bambi-writer/myappteam) and the step-by-step deploy guide (`app/README.md` on GitHub), each with descriptive link text.
- Given `/resources`, when scanned with axe, then there are no serious or critical violations.
Priority: Must (v1). Traced to N5 (maintainability by a non-developer) and N1.
