# Admin page

_Owner: ux-designer (Luis, T03) · Date: 2026-11-29_

Screen: Admin · Route: `/admin` · Requirements: A1–A6, N1, N2, N3, N4
Purpose: one page for every booking and all availability.

## Sign in (A1, N2)
```
<h1> Comms team sign-in
Password (required) [________] (type=password, autocomplete=current-password)
[Sign in]
error: role="alert" "That password didn't work." / "Admin isn't set up yet…" (503)
```
No booking data is requested until the password is submitted; nothing renders until a 200.

## Signed in
```
<h1> Bookings
[toolbar] [Copy invite link] [Export CSV] [Refresh] [Sign out]
[status region role="status" aria-live="polite"] e.g. "Invite link copied."
(if !emailEnabled) notice: "Email not configured. Guests see confirmations on screen only."

<h2> Upcoming (n)       soonest first
  <article> BookingCard (each has <h3> "Ada Example — Tuesday, March 3, 2:00 PM EST")
     dl: Connection · Topic · Introduction · Pronunciation · Needs · Phone · Email · Status
     Emails: Confirmation ✓ sent Mar 1, 9:02 AM EST | Details: not sent | Reminder: not sent  (text, not icons only)
     Room link [________]  (label)  Questions [textarea]  [Save]
     [Send details] (disabled with visible reason "Add a room link and save it first.")
       → after send: "Details sent Mar 2, 10:00 AM EST" and button becomes [Re-send details] (asks confirm())
     [Copy room request]  [Cancel booking] (confirm())
<h2> Past and cancelled (n)  inside <details><summary> (collapsed)

<h2> Availability
  form "Add slots": Dates (one or more; date input + [Add date] building a list, each removable) · Start time (ET) · Duration (minutes, default 60) · Location (radio Studio/Remote) · Note (optional) · [Add slots]
  table <caption>Open and booked slots</caption> th scope=col: Time (ET) · Duration · Location · Note · Status · Action
     row: [Delete] only when not booked; booked rows show "Booked"
```
States: loading · empty ("No bookings yet. Copy the invite link to invite a guest.") · error (alert) · 401 mid-session → back to sign-in with message "Please sign in again." · email not configured.
Accessibility: headings h1 → h2 → h3 in order; every button names its target in text or `aria-label` ("Delete slot Tuesday, March 3, 2:00 PM EST"); table captions and `th scope`; statuses in text.
Mobile: cards stack; the slots table scrolls inside its own wrapper only if needed (`overflow-x:auto` on the wrapper, page itself never scrolls sideways).
