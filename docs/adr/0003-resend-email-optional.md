# 0003. Resend for email, optional
Status: Accepted
Date: 2026-11-29 · Requirements: G3, G4, G5, A3, A5, N3
## Context
The app sends confirmation, details, reminder and cancellation emails (docs/03), but must work without email configured (N3).
## Decision
Send through Resend's HTTP API with `fetch` (no SDK dependency) when `RESEND_API_KEY` and `EMAIL_FROM` are set. Otherwise `email.enabled = false`, sends are skipped and reported as `emailSent: false`, and the admin page shows "email not configured". Each email is tracked with a `*SentAt` timestamp and sent at most once unless the team deliberately re-sends details. Email failures (429/5xx/network) are logged without guest data and never undo a booking.
## Alternatives considered (and why not)
- SMTP via the university: needs credentials and network access functions may not have.
- Resend SDK: an extra dependency for one POST.
## Consequences
Good: zero-config start; easy to turn on later. Bad: the request shape is flagged [Unverified] in docs/03, so it must be confirmed against Resend's API reference before going live; the sending domain must be verified. Tests always mock `fetch`.
