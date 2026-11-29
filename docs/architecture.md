# Architecture: Office Hours Guest Booking (v1)

_Owner: software-architect (Ravi, T05) · Date: 2026-11-29 · Requirements: G1–G5, A1–A6, N1–N6, R1._
_Decisions are recorded in `docs/adr/` (0001–0006). Data model also summarized in `docs/06-technical-platform.md`._

## 1. Stack (ADR 0001)
| Layer | Choice | Why |
|---|---|---|
| UI | React 19 + Vite + TypeScript (strict), plain CSS | Static files on Netlify's CDN; no server to manage (N5) |
| Server | Netlify Functions (web `Request`/`Response` format, `config.path` routing), TypeScript, bundled by esbuild | Same repo, same deploy (N5) |
| Storage | Netlify Blobs, store `podcast`, strong consistency (ADR 0002) | Built in, no database account; `onlyIfNew` gives the atomic slot claim (G3) |
| Email | Resend over `fetch`, optional (ADR 0003) | App works without it (N3) |
| Time | UTC stored; America/New_York shown with zone named; built-in `Intl`, no date library (ADR 0004) | Fewer dependencies (docs/05 A03) |
| Admin auth | One shared `ADMIN_PASSWORD`, sent as a Bearer header, constant-time compare, fail closed (ADR 0005) | Matches N2/N5; per-user SSO is backlog B5 |
| Tests | Vitest (unit + function handlers with an in-memory store), Playwright + axe-core (mocked API) | N6, N1 |

## 2. Layout
```
netlify.toml                 build/functions/headers/redirects (repo root, base = "app")
app/
  index.html, vite.config.ts, tsconfig*.json, package.json, playwright.config.ts
  shared/                    API contract shared by client and server (ADR 0006)
    types.ts                 request/response types
    validation.ts            field list, limits, validateBookingInput()
    time.ts                  easternToUtc(), formatEastern*(), isFuture()
  src/                       React UI (frontend-developer)
    main.tsx, App.tsx, router.ts, styles.css
    api/client.ts            typed fetch wrappers (no secrets)
    content.ts               UI strings keyed as docs/content/microcopy.md
    guest/ PickTime, Details, Confirmation, GuestFlow
    admin/ AdminPage, Login, BookingCard, Availability
    components/ Field, ErrorSummary, StatusMessage, Layout (header/footer)
    resources/ ResourcesPage
  netlify/                   server (backend-developer)
    functions/ slots.ts, bookings.ts, booking-ics.ts, admin-bookings.ts, admin-slots.ts, admin-export.ts, reminders.ts
    lib/ store.ts, auth.ts, http.ts, email.ts, email-templates.ts, ics.ts, csv.ts, handlers/*.ts
  tests/unit/, tests/functions/   Vitest (qa-tester; devs may add beside)
  e2e/                       Playwright (qa-tester)
```

## 3. Request flow
```
Browser ──GET  /api/slots──────────────► slots.ts ──► Blobs: slots/*, claims/*      (open + future only, no guest data)
        ──POST /api/bookings───────────► bookings.ts ─► validate ─► claim (onlyIfNew) ─► bookings/<id> ─► confirmation email (best effort)
        ──GET  /api/bookings/<id>.ics──► booking-ics.ts (unguessable UUID; event only, no guest name/email)
/admin  ──Authorization: Bearer <pw>──► admin-*.ts ─► requireAdmin() first, every handler
Hourly  ──────────────────────────────► reminders.ts ─► window 20–28 h ─► lock (onlyIfNew) ─► reminder email ─► reminderSentAt
```
Functions are thin: each reads env + `getStore()` and calls a pure handler in `netlify/lib/handlers/` with injected deps `{ store, email, now, env }`. Tests call the same handlers with an in-memory store and a mocked email sender.

## 4. Data model (Blobs store `podcast`, ADR 0002)
| Key | Value |
|---|---|
| `slots/<slotId>` | `{ id, start: UTC ISO, durationMinutes, location: "studio" \| "remote", note?, createdAt }` |
| `claims/<slotId>` | `{ bookingId, claimedAt }` written with `onlyIfNew: true` |
| `bookings/<bookingId>` | `{ id, slotId, start, durationMinutes, location, name, email, introduction?, connection, topic, pronunciation?, needs?, phone?, photoConsent: true, status, roomLink?, questions?, confirmationSentAt?, detailsSentAt?, reminderSentAt?, cancelledAt?, createdAt, updatedAt }` |
| `reminder-locks/<bookingId>` | `{ lockedAt }` written with `onlyIfNew: true` so two overlapping job runs can't both send (G5) |

`status`: `booked` → `details_sent` → `reminded`; or `cancelled`. (`completed` is backlog B4.)
`connection`: `alumnus` \| `business_leader` \| `faculty` \| `other`.

### Field limits (enforced on the server in `shared/validation.ts`; unknown fields rejected)
| Field | Required | Max |
|---|---|---|
| name | yes | 100 |
| email | yes | 254, simple RFC-ish pattern |
| introduction | no | 150 |
| connection | yes | enum |
| topic | yes | 1000 |
| pronunciation | no | 100 |
| needs | no | 500 |
| phone | no | 30, digits/space/+()-. only |
| photoConsent | yes | must be `true` |
| website | honeypot | must be empty |
| roomLink (admin) | for send | 500, `http:`/`https:` URL only |
| questions (admin) | no | 5000 |
Request bodies over 16 KB are rejected (413). Max 3 active future bookings per email address (409 `too_many`).

## 5. API contract (types in `app/shared/types.ts`)
Errors are always `{ error: string, code?: string, fields?: Record<string,string> }` with a safe message.

| Method + path | Auth | Request | Success | Errors |
|---|---|---|---|---|
| `GET /api/slots` | public | – | 200 `{ slots: PublicSlot[] }` (open, future, sorted) | 500 |
| `POST /api/bookings` | public | `BookingInput` | 201 `{ booking: GuestBooking, emailSent }` | 400 `fields`, 404 slot gone, 409 `slot_taken` / `too_many`, 413, 500 |
| `GET /api/bookings/<id>.ics` | public (UUID) | – | 200 `text/calendar` attachment | 404 |
| `GET /api/admin/bookings` | admin | – | 200 `{ bookings: AdminBooking[], emailEnabled, inviteUrl }` | 401, 503 |
| `PATCH /api/admin/bookings/<id>` | admin | `{ roomLink?, questions? }` | 200 `{ booking }` | 400, 404 |
| `POST /api/admin/bookings/<id>/send-details` | admin | `{ resend?: boolean }` | 200 `{ booking, emailSent }` | 400 no room link, 409 already sent (without `resend`), 404 |
| `POST /api/admin/bookings/<id>/cancel` | admin | – | 200 `{ booking, emailSent }` | 404, 409 already cancelled |
| `GET /api/admin/slots` | admin | – | 200 `{ slots: AdminSlot[] }` (with `booked`) | 401 |
| `POST /api/admin/slots` | admin | `{ dates: "YYYY-MM-DD"[], time: "HH:MM", durationMinutes, location, note? }` | 201 `{ slots }` | 400 (past, bad date, nonexistent DST time, > 31 dates) |
| `DELETE /api/admin/slots/<id>` | admin | – | 204 | 404, 409 `slot_booked` |
| `GET /api/admin/export.csv` | admin | – | 200 `text/csv` attachment | 401 |
| scheduled `reminders` | – (`@hourly`) | – | – | logs only |

`GuestBooking` = `{ id, start, durationMinutes, location, icsUrl }` (only the guest's own booking, no other data).
`emailSent` is `false` when email isn't configured or the send failed; the booking is never undone by an email failure.

## 6. Double-booking prevention (G3, ADR 0002)
1. Validate input; load `slots/<slotId>`; 404 if missing, 409 if past.
2. `bookingId = crypto.randomUUID()`.
3. `setJSON("claims/<slotId>", { bookingId, claimedAt }, { onlyIfNew: true })`; `modified === false` → 409 `slot_taken`.
4. Write `bookings/<bookingId>`; if that throws, delete the claim and return 500.
5. Send confirmation best effort; on 2xx set `confirmationSentAt`.
Cancel: set `cancelled` + `cancelledAt`, then delete `claims/<slotId>`. Slot deletion is refused while a claim exists.

## 7. Security (N2, docs/05)
- `requireAdmin` is the first line of every admin handler; returns 503 if `ADMIN_PASSWORD` unset, 401 if wrong. SHA-256 both sides then `crypto.timingSafeEqual`.
- Public endpoints never return other guests' data; `/api/slots` drops claimed slots entirely.
- All email HTML escapes user text; React escapes on screen; no `dangerouslySetInnerHTML`.
- CSV cells neutralize leading `= + - @ \t \r`.
- Headers in `netlify.toml`: CSP (`default-src 'self'`, no inline script), `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: same-origin`, `Permissions-Policy`, HSTS. `/api/*` responses also send `Cache-Control: no-store`.
- Logs carry booking IDs and error classes only, never names or emails.

## 8. Environment variables
`ADMIN_PASSWORD` (required), `RESEND_API_KEY` (optional), `EMAIL_FROM` (with Resend), `EMAIL_REPLY_TO` (optional), `PUBLIC_SITE_URL` (optional; falls back to Netlify `URL`). Server-only; nothing uses a `VITE_` prefix so nothing reaches the bundle.
