# Guest booking flow (3 steps on one route)

_Owner: ux-designer (Luis, T03) · Date: 2026-11-29 · Copy keys: `docs/content/microcopy.md`._

Screen: Pick a time → Your details → Confirmation · Route: `/` · Requirements: G1, G2, G3, N1, N4
Purpose: book a recording time and give details once, in under two minutes.

## Shared layout (every page, including /admin and /resources)
```
[Skip link "Skip to main content"]  (first focusable, visible on focus)
[Header]  "Office Hours with Dean Gropper"  (site name, links to /)
[Main id="main"]  one <h1> per screen
[Footer]  nav: Book a time · Resources · Admin   + one-line privacy note
```

## Step 1. Pick a time (G1)
```
<h1> Book your Office Hours recording
<p>  intro: about 1 hour, photos first, then recording. All times Eastern.
<fieldset> <legend> Choose a time (required)
  <h2> Tuesday, March 3, 2026          (one h2 per day)
    (o) 2:00 PM EST · 60 minutes · In the studio  [note if any]
    (o) 4:00 PM EST · 60 minutes · Remote
  <h2> Thursday, March 5, 2026
    (o) ...
[Continue]   primary button
```
Components: native radio inputs, one group (`name="slot"`), label text includes day, time, zone, duration, location so a screen reader reads the full slot.
States:
- loading: `role="status"` "Loading open times…"
- empty: "No times are open right now." + contact line
- error (network): alert text + "Try again" button
- slot just taken (returned from step 2): `role="alert"` banner at top "That time was just taken. Please pick another." List refreshed, selection cleared.
- Continue with nothing selected: inline error under the legend, focus moves to the first radio.

## Step 2. Your details (G2)
```
<h1> Your details
<p> Selected: Tuesday, March 3, 2:00 PM EST · 60 minutes · In the studio   [Change time] (button back to step 1)
[Error summary — only after a failed submit, role="alert", focus moves here, links to fields]
Full name (required)            [________]
Email (required)                [________]
  Public-records notice (small text, aria-describedby on the email input)
How should we introduce you? (optional)  hint: one line, no formal title needed
<fieldset> Connection to the College (required)
  (o) Alumnus  (o) Business leader  (o) Faculty  (o) Other
What would you like to talk about? (required)  [textarea]
Name pronunciation (optional)   [________]
Accessibility or other needs (optional) [textarea]
Phone (optional)  hint: only for day-of logistics   [________]
[x] I agree to be photographed at the start of the session (required)
(hidden honeypot "website" field: off-screen, aria-hidden, tabindex -1, autocomplete off)
Privacy line paragraph
[Book this time]  primary   (disabled + "Booking…" while submitting, prevents double submit)
```
Accessibility: each input has a visible `<label for>`; "(required)" is text; inline errors `id="<field>-error"` joined in `aria-describedby`; `aria-invalid` on fields with errors; `autocomplete` name/email/tel. Max lengths mirror the server (architecture §4).
States: submitting · validation error · slot taken (go back to step 1 with banner) · too many bookings for this email (alert) · server/network error (alert, keep data).

## Step 3. Confirmation (G3)
```
<h1> You're booked          (focus moves to h1 on arrival; role="status" message "Booking confirmed")
<p> Tuesday, March 3, 2026, 2:00–3:00 PM EST
<p> About 1 hour: photos first, then the recording. Please arrive 5 minutes early.
<h2> What happens next
<ul> details email with room link + questions · reminder a day before · dress for camera
<p> (if emailSent) "We've sent a confirmation to your email." / (if not) "Please save this page or add it to your calendar."
[Add to calendar (.ics)]  link with download attribute
[Book another time]  secondary
```

## Focus management
On every step change, focus moves to the new `<h1>` (`tabIndex=-1`). Document title changes per step ("Pick a time · Office Hours").

## Mobile (320px) and desktop
Single column, max-width 40rem, inputs 100% width, tap targets ≥ 44px, long text wraps (`overflow-wrap:anywhere`). Desktop is the same column centred.
