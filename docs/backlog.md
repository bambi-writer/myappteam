# Backlog (v2 and later)

_Owner: product-manager (Nora, T02) · Date: 2026-11-29._
_v1 = everything in `docs/requirements.md` (G1–G5, A1–A6, N1–N6) plus the Director's Resources page (R1 in `docs/user-stories.md`). Items here are **not** in v1. Each has its source._

| # | Item | Source | Priority |
|---|---|---|---|
| B1 | "Send thank-you" button after the episode (thanks, episode link, photos) | docs/07 "After" stage | Could (v2) |
| B2 | Guest self-service reschedule or cancel link (signed token in the confirmation email) | docs/02 statuses; reduces admin work | Could (v2) |
| B3 | Admin highlight: "details not sent" for bookings less than 7 days away, plus an optional prep email about 7 days before | docs/07 failure mode 2 | Should (v2) |
| B4 | Mark a booking `completed` after the session (status flow `reminded → completed`) | docs/02 statuses | Could (v2) |
| B5 | Per-person admin accounts (university SSO) instead of one shared password, with an audit log | docs/05 A01 | Should (v2) |
| B6 | Rate limiting per IP on `POST /api/bookings` (beyond the honeypot and per-email cap) | docs/05 abuse | Should (v2) |
| B7 | Retention: automatically purge or archive bookings past the university's retention schedule | docs/04 Chapter 119 | Should (v2), needs records officer |
| B8 | Edit a slot (time, location) instead of delete and re-add | A2 follow-up | Could (v2) |
| B9 | Second reminder (for example 1 hour before) | docs/03 (multiple notifications help) | Could (v2) |
| B10 | Strict Content-Security-Policy with nonces, after a v1 baseline CSP | docs/05 headers | Could (v2) |
| B11 | Multiple shows, SMS reminders, video-call creation, room booking in the other team's system, payments, guest accounts | docs/requirements.md "Out of scope (v1)" | Won't (v1) |

## Open questions for the Director / counsel
- Confirm the exact § 668.6076 notice wording with general counsel (docs/04 flags it [Unverified]).
- Confirm the team's shared reply-to inbox and the verified sending domain before turning on Resend.
