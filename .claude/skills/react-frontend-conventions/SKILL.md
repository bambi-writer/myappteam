---
name: react-frontend-conventions
description: 'Conventions for the React + Vite + TypeScript front end: structure, state, API calls, forms, styling, and what not to do. Use when writing or reviewing anything in app/src/.'
---
# React front-end conventions

## Structure
```
app/src/
  main.tsx, App.tsx (routes: "/" guest flow, "/admin")
  api/        typed fetch wrappers for /api/* (no secrets, ever)
  guest/      PickTime, Details, Confirmation
  admin/      Login, Bookings, BookingCard, Availability
  components/ shared (Field, ErrorSummary, StatusMessage, Button)
  lib/        time formatting (America/New_York), validation shared types
  styles.css  CSS variables; light/dark via prefers-color-scheme
```

## Rules
- TypeScript strict. No `any` without a comment.
- Minimal dependencies; no UI framework needed. Routing can be a tiny hash/path switch.
- Forms: controlled inputs, client validation mirrors server validation (server is authoritative).
- Never `dangerouslySetInnerHTML`. React escapes text.
- Admin password: send in a header to admin APIs; keep in `sessionStorage` (wrap in try/catch), never in the URL.
- All user-facing strings from `docs/content/microcopy.md` keys.
- Accessibility per `wcag-checklist`; mobile-first CSS.
- Show times with `lib/time.ts` (Intl.DateTimeFormat, timeZone "America/New_York", zone label).
