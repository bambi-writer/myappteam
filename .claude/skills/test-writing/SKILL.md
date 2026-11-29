---
name: test-writing
description: 'How to write and run tests: Vitest unit tests for pure logic and functions, Playwright browser tests with mocked APIs and axe accessibility checks, and fake data only. Use when adding or changing behavior.'
---
# Test writing

## Layers
1. **Unit (Vitest):** `app/tests/unit/` — validation, time helpers, ics output, email templates (escaping, public-records footer), booking algorithm with the in-memory store (including the double-claim race), reminder selection window, admin auth (fail closed).
2. **Function tests (Vitest):** call function handlers with `new Request(...)` and the in-memory store; assert status codes and bodies; mock `fetch` for Resend.
3. **Browser (Playwright):** `app/e2e/` — guest flow G1–G3 with `page.route` mocks; admin login + list (A1); slot-taken message; 320px viewport; `@axe-core/playwright` scan with zero serious/critical violations.

## Rules
- Test names start with the requirement ID: `[G3] ...`.
- Fake data only (`example.com` emails).
- No network: mock `fetch`; never hit Resend or real Blobs.
- Run: `npm test` (unit + function), `npm run test:e2e` (browser). Both must pass before done.
- Pass `--trace off` to Playwright unless debugging.
