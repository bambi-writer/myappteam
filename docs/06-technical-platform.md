# 06 · Technical Platform

**Scope:** Where the app runs and how it stores data, sends email, and runs reminders. Chosen so a non-developer can deploy it with no server to manage.

## Facts
- **[Fact]** Netlify Functions (web-request format) export `default async (req: Request) => Response` and set a URL path in `config`. ([Netlify Functions API reference](https://docs.netlify.com/build/functions/api/), accessed 2026-11-29)
- **[Fact]** Netlify Blobs is key-value storage built into Netlify. `store.setJSON(key, value, { onlyIfNew })` supports conditional writes (`onlyIfNew`, `onlyIfMatch`), and `store.get(key, { consistency })` supports strong consistency. ([Netlify Blobs docs](https://docs.netlify.com/build/data-and-storage/netlify-blobs/), accessed 2026-11-29)
- **[Fact]** Scheduled functions run on a cron schedule set with `config.schedule`, for example `"@hourly"`. ([Netlify Scheduled Functions](https://docs.netlify.com/build/functions/scheduled-functions/), accessed 2026-11-29)
- **[Fact]** Streaming functions have a 60-second execution limit. ([Netlify Functions API reference](https://docs.netlify.com/build/functions/api/)) This app's requests are short.
- **[Fact]** Resend: see 03.

## Architecture [Rec]

```
Browser (React + Vite, static)                  Netlify Functions (server)                 Netlify Blobs
  /            booking page         ─────►  GET  /api/slots         (open slots only)    ◄──► store "podcast"
  /admin       admin page (password) ────►  POST /api/bookings      (claim slot + save)         slots/<id>
                                           GET  /api/admin/bookings (password)                  claims/<slotId>
                                           POST /api/admin/slots    (password)                  bookings/<id>
                                           POST /api/admin/bookings/<id>/... (password)
                                           GET  /api/bookings/<id>.ics
                          scheduled hourly: reminders  ─────► Resend API (if RESEND_API_KEY set)
```

**Data model:**
- `slots/<slotId>`: `{ id, start (UTC ISO), durationMinutes: 60, location: "studio" | "remote", note, createdAt }`
- `claims/<slotId>`: `{ bookingId }`, written with `onlyIfNew`. This atomic claim is what prevents double booking.
- `bookings/<bookingId>`: guest fields, `slotId`, `start`, `status`, `roomLink`, `questions`, and the timestamps `confirmationSentAt`, `detailsSentAt`, `reminderSentAt`, `createdAt`, `cancelledAt`.
- Cancelling a booking deletes its claim, so the slot opens again.
- `reminder-locks/<bookingId>`: `{ lockedAt }`, written with `onlyIfNew` by the hourly job so overlapping runs never send a second reminder (added 2026-11-29, ADR 0002).
- Booking `status`: `booked` → `details_sent` → `reminded`, or `cancelled`. Booking also stores `durationMinutes`, `location` and `updatedAt`. Full field list and limits: `docs/architecture.md` §4.

**Environment variables (set in Netlify):**

| Variable | Required | Purpose |
|---|---|---|
| `ADMIN_PASSWORD` | Yes | Protects the admin page and admin API |
| `RESEND_API_KEY` | No | Turns on email. Without it, the app shows confirmations on screen only. |
| `EMAIL_FROM` | With Resend | For example `Office Hours <podcast@yourdomain.edu>` (the domain must be verified in Resend) |
| `EMAIL_REPLY_TO` | No | The team's shared inbox |
| `PUBLIC_SITE_URL` | No | Used for links in emails. Netlify's `URL` is the fallback. |

**Quality bar:** TypeScript everywhere. Unit tests (Vitest) for validation, slot logic, the email templates and the `.ics` output. A browser smoke test (Playwright) of the booking flow with the API mocked. `npm run build` must pass.

## What an agent should do with this
- The back-end developer owns `netlify/` and the data model above. The front-end developer owns `src/`. DevOps owns `netlify.toml`, the build scripts and the deploy README.
- Any change to the data model must be written here first.
