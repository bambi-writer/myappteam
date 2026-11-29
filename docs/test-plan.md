# Test plan (v1)

_Owner: qa-tester (Quinn, T08) · Date: 2026-11-29 · Requirements: G1–G5, A1–A6, N1–N6, R1_

## Layers
| Layer | Tool | Where | What | Run |
|---|---|---|---|---|
| Unit | Vitest | `app/tests/unit/` | Eastern time and DST, validation, `.ics` output (exact string), email templates (escaping, public-records footer), CSV (formula neutralizing), admin auth (fail closed), email sender (fetch mocked) | `npm test` |
| Function | Vitest | `app/tests/functions/` | Real handlers with an in-memory store, fixed clock and fake email: every endpoint, status codes and bodies, the double-booking race (2 and 10 concurrent requests), claim release on write failure, per-email cap, admin 401/503 on every endpoint, reminder window and "never twice" (including overlapping runs) | `npm test` |
| Browser | Playwright + @axe-core/playwright, Chromium (pre-installed at `/opt/pw-browsers/chromium`) | `app/e2e/` | Guest flow G1–G3 against the built app with every `/api/*` mocked; error summary and focus; slot-taken message; admin sign-in, list, send details, copy, export, cancel, availability; Resources page; axe (WCAG 2.0/2.1 A+AA, zero serious/critical); 320px no horizontal scroll; skip link; `lang` | `npm run test:e2e` |

## Rules
- Fake data only (`ada@example.com`, `grace@example.com`, `example.org`/`example.edu` domains). No network: Resend is never called; `fetch` is mocked; Blobs is replaced by `MemoryStore`.
- Test names start with requirement IDs.

## Not automated (manual checks before go-live)
| Check | Why | Who |
|---|---|---|
| Real Netlify Blobs `onlyIfNew` under a live deploy (book one slot from two browsers) | Unit tests use the in-memory store; the Blobs contract is verified against the package types only | Director on the deploy preview, see `app/README.md` step 8 |
| Screen reader walk-through (VoiceOver/NVDA) and 200% zoom | axe catches about a third of issues | accessibility-specialist / university accessibility office |
| Real email delivery and rendering (after the domain is verified in Resend) | Tests never send real email | Director, with own address only |
| Hourly reminder actually firing on Netlify | Scheduled functions don't run in deploy previews | Director, check the function log the day before a booking |

## Results (2026-11-29, run by the orchestrator)
- `npm test`: 8 files, 112 tests, all passed.
- `npm run test:e2e`: 18 tests, all passed (Chromium, axe clean).
