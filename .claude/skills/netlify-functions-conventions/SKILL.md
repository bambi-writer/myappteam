---
name: netlify-functions-conventions
description: Conventions for Netlify Functions (TypeScript, web Request/Response format, config.path routing, validation, errors, auth) in app/netlify/. Use when writing or reviewing server code.
---
# Netlify Functions conventions (docs/06)

## Shape
```ts
import type { Config } from "@netlify/functions";
export default async (req: Request) => { ... return Response.json(data) };
export const config: Config = { path: "/api/slots" };
```
Scheduled: `export const config: Config = { schedule: "@hourly" };`

## Layout
```
app/netlify/functions/   one file per endpoint (slots, bookings, booking-ics, admin-*, reminders)
app/netlify/lib/         store.ts (Blobs), validate.ts, auth.ts, email.ts, ics.ts, time.ts, http.ts
```

## Rules
- Validate every input on the server (types, lengths, enums, email format); reject unknown fields.
- Admin endpoints call `requireAdmin(req)` first — constant-time compare with `ADMIN_PASSWORD`; if the env var is unset, admin is **disabled** (fail closed).
- Errors: return `{ error: "<safe message>" }` with the right status; log details server-side only.
- Never return other guests' data from public endpoints.
- Keep business logic in `lib/` as pure functions so it can be unit-tested without Netlify.
- Read env vars via `process.env` only on the server.
