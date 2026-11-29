# Security review (OWASP Top 10:2025)

_Owner: security-reviewer (Sasha, T10) · Requirements: N2 (docs/05), A1–A6, G2, G3_

## Round 1 — 2026-11-29 (v1 build)

### Explicit confirmations requested by the Director
| Question | Answer | Evidence |
|---|---|---|
| Are any API keys or secrets in the repo? | **No.** | `grep` for `re_…`, `sk_live/sk_test`, `AKIA…`, private keys and hard-coded passwords across the repo (excluding `node_modules`): no matches. The only "passwords" are test-only strings (`test-only-passphrase`, `e2e-only-passphrase`) and the placeholder `change-me-to-a-long-passphrase` in `app/.env.example`. `app/.gitignore` ignores `.env` and `.env.*` (except `.env.example`). |
| Are secrets in the client bundle? | **No.** | `grep` of `app/dist/assets/*.js`: no `process.env`, no `api.resend.com`, no key values. The variable **names** `ADMIN_PASSWORD`/`RESEND_API_KEY` appear only as help text (Resources page, "Admin isn't set up yet" message), which is the same information as the public README. No `VITE_` variables exist. |
| Is private or personal data exposed in logs? | **No.** | `netlify/lib/log.ts` logs only event names, booking IDs, HTTP statuses and error class names. Tests: "[N2] logs contain no guest names or emails", "[N3] returns false (never throws)… and logs no guest data". No `console.log` anywhere in `src/`, `netlify/` or `shared/`. |
| Is personal data exposed in API responses? | **No.** | `GET /api/slots` returns only `id,start,durationMinutes,location,note` (test "[G1, N2] returns no guest data, only slot fields"). `POST /api/bookings` returns only the guest's own `id,start,durationMinutes,location,icsUrl` (test "[G3] books an open slot… guest gets only their own booking"). `.ics` contains no name or email (test "[G3] returns a calendar attachment"). |
| Are the admin endpoints protected? | **Yes.** | `requireAdmin` is the first statement of all three admin handlers (`handlers/admin.ts:40,151,240`), covering all 8 admin routes. 16 tests ("[A1, N2] admin access control on every endpoint") prove 401 without/with a wrong password, no data returned, and no state change; 503 (fail closed) when `ADMIN_PASSWORD` is unset. SHA-256 + `timingSafeEqual` (`lib/auth.ts`). |

### Controls
| Control | Result | Evidence |
|---|---|---|
| A01 Broken Access Control | **PASS** | See above. Password sent as `Authorization: Bearer`, never in a URL (e2e checks the URL has no query). Admin UI fetches nothing before sign-in (e2e "[A1, N2] /admin asks for a password and fetches no data…"). `.ics` only by unguessable UUID v4; cancelled bookings return 404. |
| A05 Injection | **PASS** | `shared/validation.ts`: types, enums, length limits, email/phone patterns, unknown fields rejected, slot IDs restricted to `[A-Za-z0-9-]`. Email HTML escapes every user value (`escapeHtml`, test "[N2] never renders a guest's name or questions as HTML"). Room links must be `http(s):` (test rejects `javascript:`). No `dangerouslySetInnerHTML`/`innerHTML`/`eval`. Subjects contain no user text (no header injection). CSV formula injection neutralized (`csv.ts`, tests). |
| Abuse | **PASS** | Honeypot `website` (400 + log), 16 KB body cap (413), max 3 active future bookings per email (409), max 31 dates per slot request. |
| A02 Security Misconfiguration / A04 Cryptographic Failures (secrets) | **PASS** | Secrets only in Netlify env vars; documented by name in `app/README.md` and `app/.env.example`. `netlify.toml` headers: CSP (`default-src 'self'`, no inline script, `frame-ancestors 'none'`), `X-Frame-Options: DENY`, `nosniff`, `Referrer-Policy: same-origin`, `Permissions-Policy`, HSTS. Built `index.html` has no inline script, so the CSP holds. API responses set `Cache-Control: no-store` and `nosniff` themselves (custom headers in `netlify.toml` may not apply to function responses). |
| A03 Software Supply Chain | **PASS** | 3 runtime deps (`react`, `react-dom`, `@netlify/blobs`); `package-lock.json` committed; `npm audit --omit=dev` and full `npm audit`: 0 vulnerabilities (2026-11-29). No email SDK (plain `fetch`). |
| A07 Authentication Failures | **ACCEPTED (v1)** | One shared password with no lockout or rate limit (ADR 0005). Mitigations: long passphrase guidance in README, constant-time compare, HTTPS only, sessionStorage only. Rate limiting is backlog B6, per-user SSO B5. Reason: no state store for throttling in v1 without a new service; risk is low with a long passphrase. |
| A10 Mishandling of Exceptional Conditions | **PASS with 1 finding** | Atomic claim (`onlyIfNew`); claim released if the booking write fails (test); email failure never loses a booking (test); generic error bodies, no stack traces (test). See S-2. |
| Privacy | **PASS** | Exactly the docs/02 field list; no title, DOB, ID or student data (unknown fields rejected, test). § 668.6076 notice next to the email field (e2e `aria-describedby` check) and in every email footer (unit test). CSV export only behind admin auth. No analytics or trackers (no third-party scripts; CSP `script-src 'self'`). |

### Findings
| # | Severity | File:line | Finding | Requirement | Suggested fix |
|---|---|---|---|---|---|
| S-1 | major | `netlify/lib/handlers/admin.ts` `updateBooking` | A cancelled booking can still be edited (room link/questions). Low impact but lets stale data look active. | A3, A5, N2 | Return 409 `cancelled` for cancelled bookings. |
| S-2 | minor | `netlify/functions/reminders.ts` | If loading bookings throws, the scheduled function rejects and Netlify logs the raw error. No guest data, but unstructured. | A10, G5 | Wrap in try/catch and log `reminders_failed` with the error class only. |
| S-3 | minor | `netlify/lib/env.ts` `siteUrl` | Falls back to the request's origin when `PUBLIC_SITE_URL` and `URL` are both unset (Host header). On Netlify `URL` is always set, so not exploitable there. | N2 | Accept; documented. |
| S-4 | minor | `handlers/public.ts` per-email cap | The 3-booking cap is read-then-write, so concurrent requests could exceed it. Abuse control only, not a correctness guarantee. | N2 | Accept for v1 (backlog B6 rate limiting). |

**Release gate:** no FAIL on A01 or secrets. S-1 and S-2 to be fixed by backend-developer; S-3, S-4 accepted.

## Round 2 — 2026-11-29 (re-check after fixes)
| # | Status | Evidence |
|---|---|---|
| S-1 | **Fixed** | `handlers/admin.ts:84` returns 409 `cancelled` before any edit. Test "[A3, A5] a cancelled booking can't be edited (409)". |
| S-2 | **Fixed** | `functions/reminders.ts` wraps the run and logs `reminders_failed` with the error class only. Test "[G5, N2] never throws when storage is unavailable…" (also asserts no call to the email API). |
| S-3, S-4 | Accepted (unchanged) | See round 1. |

Re-scans after the fixes: no secrets in the repo or `dist/`, `npm audit` reports 0 vulnerabilities, and `requireAdmin` is still first in all three admin handlers. `netlify build --offline` packages 7 functions; the only scheduled one is `reminders` (`@hourly`), and every `/api/admin/*` route maps to a handler that checks the password.

**Result: no FAIL. A01 PASS, secrets PASS, A07 accepted with reason. Cleared for release.**
