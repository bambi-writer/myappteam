---
name: email-sending
description: How the app sends confirmation, details, reminder, and cancellation emails via Resend, idempotently, safely, and optionally. Use when writing, testing, or reviewing email code.
---
# Email sending (docs/03)

## Sender
- `RESEND_API_KEY` unset → `email.enabled = false`; functions skip sending, return `emailSent: false`; UI shows "email not configured" to admins only.
- Send with `fetch("https://api.resend.com/emails", { method: "POST", headers: { Authorization: \`Bearer ${key}\`, "Content-Type": "application/json" }, body: JSON.stringify({ from, to, subject, html, text, reply_to }) })`. Verify the payload against Resend's API reference before going live (docs/03 flags it UNVERIFIED).
- `from` = `EMAIL_FROM` (verified domain); `reply_to` = `EMAIL_REPLY_TO`.

## Rules
- **Idempotent:** check the booking's `*SentAt` timestamp before sending; set it after a 2xx. Reminder job never sends twice.
- **Escape** all user text in HTML (name, topic). Provide a plain-text part too.
- Every email footer has the public-records notice (`microcopy-and-email-content`).
- Times formatted in America/New_York with "ET".
- Handle 429/5xx: log, leave `*SentAt` unset so the next run (reminders) or a manual resend can retry.
- **Tests mock `fetch`** — never call Resend in tests.

## Reminder job
Scheduled hourly; select bookings with status not cancelled, `reminderSentAt` unset, start between now+20h and now+28h (G5).
