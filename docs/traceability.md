# Traceability matrix (v1)

_Owner: qa-tester (Quinn, T08) · Date: 2026-11-29 · Source: `docs/requirements.md`, `docs/user-stories.md`_

| ID | Implemented in | Tested by | Status |
|---|---|---|---|
| G1 Pick a time | `netlify/lib/handlers/public.ts` (`openSlots`), `src/guest/PickTime.tsx`, `shared/time.ts` | `tests/functions/public.test.ts` "[G1] lists only open, future slots…", "[G1, N2] returns no guest data…", "[G1] shows the duration and location…"; `tests/unit/time.test.ts`; `e2e/guest.spec.ts` "[G1, G2, G3]…", "[G1] no open times…", "[G1, N1] Continue without a time…" | Implemented + Tested |
| G2 Give my details once | `shared/validation.ts`, `src/guest/Details.tsx`, `src/components/{Field,ErrorSummary}.tsx` | `tests/unit/validation.test.ts`; `tests/functions/public.test.ts` "[G2] 400 with field codes…"; `e2e/guest.spec.ts` "[G2, N1] errors: summary gets focus…", notice `aria-describedby` check | Implemented + Tested |
| G3 Clear confirmation, .ics, email, no double booking | `handlers/public.ts` (`handleCreateBooking`, `handleIcs`), `lib/ics.ts`, `email-templates.ts`, `src/guest/Confirmation.tsx` | `public.test.ts` "[G3] two people choose the same slot…", "[G3] 10 concurrent requests…", "[G3] books an open slot…", "[G3] returns a calendar attachment…"; `unit/ics.test.ts`; `e2e/guest.spec.ts` "[G3] slot just taken…" | Implemented + Tested |
| G4 Room link + questions in one email | `handlers/admin.ts` (`sendDetails`), `email-templates.ts` (`detailsEmail`) | `admin.test.ts` "[G4, A3] sends one details email…"; `unit/email-templates.test.ts` "[G4]…"; `e2e/admin.spec.ts` "[A3, G4]…" | Implemented + Tested |
| G5 Reminder 20–28 h, never twice | `handlers/reminders.ts`, `functions/reminders.ts`, `netlify.toml` schedule | `tests/functions/reminders.test.ts` (window, never twice, overlapping runs, retry, no email) | Implemented + Tested (live schedule: manual) |
| A1 Every booking on one page | `handlers/admin.ts` (`listBookings`), `src/admin/{AdminPage,BookingCard,Login}.tsx` | `admin.test.ts` "[A1] returns every booking…"; `e2e/admin.spec.ts` "[A1, N2] /admin asks for a password…", "[A1, N3] lists upcoming and past…" | Implemented + Tested |
| A2 Publish availability | `handlers/admin.ts` (slots), `shared/time.ts` (`easternToUtc`), `src/admin/Availability.tsx` | `admin.test.ts` "[A2] …" (5 tests incl. DST and multi-date); `unit/time.test.ts`; `e2e/admin.spec.ts` "[A2] availability…" | Implemented + Tested |
| A3 Room link + questions, then send | `handlers/admin.ts` (`updateBooking`, `sendDetails`), `src/admin/BookingCard.tsx` | `admin.test.ts` "[A3] …" (6 tests incl. disabled-until-link and deliberate re-send); `e2e/admin.spec.ts` "[A3, G4]…" | Implemented + Tested |
| A4 Copy room request | `src/admin/BookingCard.tsx` (`roomRequestText`) | `e2e/admin.spec.ts` "[A4, A6] copy room request and invite link…" (exact clipboard text) | Implemented + Tested |
| A5 Cancel | `handlers/admin.ts` (`cancelBooking`) | `admin.test.ts` "[A5] cancelling frees the slot…", "[A5] cancelling twice…", "[A5] does not delete a claim…"; `e2e/admin.spec.ts` "[A5]…" | Implemented + Tested |
| A6 Invite link + CSV export | `handlers/admin.ts` (`handleAdminExport`, `inviteUrl`), `lib/csv.ts`, `src/admin/AdminPage.tsx` | `admin.test.ts` "[A6] downloads all bookings as CSV"; `unit/csv-auth-email.test.ts` "[A6]…"; `e2e/admin.spec.ts` "[A4, A6]…", "[A6] Export CSV…" | Implemented + Tested |
| N1 WCAG 2.1 AA | all of `src/`, `styles.css`, email HTML | axe in every e2e screen; focus, error summary, skip link, `lang` tests; `docs/accessibility-review.md` | Implemented + Tested (manual SR pass recommended) |
| N2 Security | `lib/auth.ts`, `lib/http.ts`, `shared/validation.ts`, `netlify.toml` headers | `admin.test.ts` "[A1, N2] admin access control on every endpoint" (16 tests); validation, escaping, CSV, honeypot, size, log tests; `docs/security-review.md` | Implemented + Tested |
| N3 Works without email | `lib/email.ts` (disabled sender), all handlers | "[N3] …" tests in unit, public, admin, reminders; e2e "Email not configured" | Implemented + Tested |
| N4 320px, no horizontal scroll | `styles.css` | e2e "[N4] …" on guest, admin, resources | Implemented + Tested |
| N5 Deployable by a non-developer | `netlify.toml`, `app/README.md`, `app/.env.example` | Release checklist review (devops) | Implemented + Reviewed |
| N6 Quality | `package.json` scripts | `npm run build`, `npm test` (112), `npm run test:e2e` (18) | Implemented + Tested |
| R1 Resources page | `src/resources/{ResourcesPage.tsx,links.ts}`, `src/components/Layout.tsx` footer | `e2e/resources.spec.ts` (footer link on every page, required links, axe, 320px) | Implemented + Tested |
