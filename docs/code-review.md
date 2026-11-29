# Code review

_Owner: code-reviewer (Kenji, T11)_

## 2026-11-29 — v1 build (round 1)

Scope: `app/shared/`, `app/netlify/`, `app/src/`, `app/tests/`, `app/e2e/`, `netlify.toml`, `app/package.json`. Checked against `react-frontend-conventions`, `netlify-functions-conventions`, `timezone-handling`, the acceptance criteria, and the edge cases: empty lists, past slots, double submit, slot taken, network failure, email disabled.

Overall: clean, small and well-traced. Pure handlers with injected deps make the server logic testable, and the tests assert outcomes, not just status codes. The double-booking path is correct: claim first, roll back on a failed write, and email is best effort. There are no blockers, but one major issue affects admins day to day.

| # | Severity | File:line | Finding | Requirement | Suggested fix |
|---|---|---|---|---|---|
| CR-1 | major | `src/admin/AdminPage.tsx` `load()` catch | Any failure, including a network blip, calls `signOut(...)`. Clicking **Refresh** while offline signs the admin out and throws away the page. | A1 | Sign out only on 401/503. If already signed in, announce the error and keep the data. |
| CR-2 | major | `netlify/lib/handlers/admin.ts` `updateBooking` | Cancelled bookings can be edited (same as security S-1). | A3, A5 | 409 `cancelled`. |
| CR-3 | minor | `src/guest/Details.tsx` `api.createBooking(payload() as Parameters<…>[0])` | Unsafe cast: the draft has `connection: ""` and `photoConsent: boolean`, which aren't `BookingInput`. It works because the server validates, but the type lies. | G2 | Send `check.value` (typed) when the client check passes; otherwise send the draft through a type that admits it. |
| CR-4 | minor | `src/admin/BookingCard.tsx` | Hard-coded strings outside `content.ts`: "Enter a full link starting with https://" and "(email not configured)". | N1 (conventions) | Add microcopy keys (content-designer) and use them. |
| CR-5 | minor | `src/admin/Availability.tsx` | `"{n} slots added."` reads "1 slots added." | A2 | Add a singular key. |
| CR-6 | minor | `netlify/functions/reminders.ts` | No try/catch around `runReminders` (same as security S-2). | G5 | Wrap and log. |
| CR-7 | nit | `netlify/lib/store.ts` | `MemoryStore.failNextSetFor` is a test hook in a production module. It's tree-shaken out of functions that don't import it, so harmless. | N6 | Accept, or move `MemoryStore` under `tests/` later. |
| CR-8 | nit | `src/admin/AdminPage.tsx` | `past = bookings.filter(b => !upcoming.includes(b))` is O(n²). Fine at podcast volume. | A1 | Accept. |
| CR-9 | nit | `src/guest/PickTime.tsx` | Uses `document.querySelector` to focus the first radio instead of a ref. | N1 | Accept. |

Verified non-issues:
- The `.ics` route uses `path: "/api/bookings/:file"`, and the handler requires the `.ics` suffix with a strict regex. It doesn't overlap `POST /api/bookings`.
- The Blobs `list({ prefix })` without `paginate` collects every page (checked in `@netlify/blobs` 11.1.12 source), so `loadAll` doesn't truncate.
- Times: every comparison uses epoch ms, every display goes through `shared/time.ts`, and the DST tests cover 2026-03-08 and 2026-11-01.
- Double submit: the submit button is disabled while the request is in flight, and the server guarantees one booking per slot anyway.

**Blockers:** none. CR-1 and CR-2 must be fixed before release (major). CR-3 to CR-6 should be.

## 2026-11-29 — round 2 (re-check after fixes)
| # | Status | Evidence |
|---|---|---|
| CR-1 | **Fixed** | `AdminPage.tsx`: sign-out only on 401 (with "Please sign in again.") or 503. A network error after sign-in announces it and keeps the data. e2e "[A1] a network error on Refresh keeps the admin signed in (CR-1)". |
| CR-2 | **Fixed** | Same as security S-1, with a test. |
| CR-3 | **Fixed** | `Details.tsx` sends the typed `check.value` when the client check passes; `api.createBooking` accepts `BookingInput` or an explicit unvalidated draft. No cast. |
| CR-4 | **Fixed** | Strings moved to `content.ts`, keys added to `docs/content/microcopy.md` by the content-designer. |
| CR-5 | **Fixed** | `admin.slots.added.one`; e2e asserts "1 slot added." |
| CR-6 | **Fixed** | Same as security S-2, with a test. |
| CR-7–CR-9 | Accepted (nits) | Unchanged. |

Also checked: tests now type-check as part of `npm run build` (`tsconfig.server.json` includes `tests` and `e2e`), and three test typing errors found that way were fixed by the qa-tester.

**Open blockers: none.**
