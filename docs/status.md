# Team status board

_Owner: orchestrator (Sloane, T01) · Updated 2026-11-29_

## Current state: v1 built, reviewed, **RELEASE READY**, committed locally (not pushed)
Branch `claude/quirky-cray-jxi35s`. The human (or the main session) pushes to `main`, and Netlify deploys from there.

## Pipeline (2026-11-29)
| Phase | Agent(s) | Output | Result |
|---|---|---|---|
| 1 Plan | product-manager | `docs/user-stories.md`, `docs/backlog.md` | Done: G1–G5, A1–A6, N1–N6 + R1 (Resources), v2 in B1–B11 |
| 2 Design | software-architect | `docs/architecture.md`, `docs/adr/0001–0006`, data model in `docs/06`, `app/shared/` | Done |
| 3 Design | ux-designer ∥ content-designer | `docs/ux/*.md` ∥ `docs/content/*.md` | Done |
| 4a Scaffold | devops-engineer | `netlify.toml`, `app/package.json`, configs, `.env.example`, `.gitignore` | Done |
| 4b Build | backend-developer ∥ frontend-developer | `app/netlify/` ∥ `app/src/` | Done |
| 5 Test | qa-tester | `app/tests/`, `app/e2e/`, `docs/test-plan.md`, `docs/traceability.md` | 114 unit/function + 21 e2e, all pass |
| 6 Review | security ∥ accessibility ∥ code review | `docs/security-review.md`, `docs/accessibility-review.md`, `docs/code-review.md` | Round 1: 4 + 4 + 9 findings, 0 blockers |
| 7 Fix | backend, frontend, content, qa | S-1, S-2, AX-1–4, CR-1–6 fixed with regression tests | Round 2: all clear |
| 8 Release | devops-engineer | release checklist below | RELEASE READY |

**How it ran:** this session had no Agent tool, and the subagent spawn depth was capped, so the orchestrator carried out each role's brief itself, in pipeline order, under that role's skills and file ownership. "∥" phases were written as independent changes with no file overlap, but not as separate concurrent agents.

## Checks
| Check | Result |
|---|---|
| `npm ci && npm run build` (clean clone, type-check of client, server and tests) | PASS |
| `npm test` (Vitest) | PASS, 9 files, 114 tests |
| `npm run test:e2e` (Playwright, pre-installed Chromium, mocked API, axe) | PASS, 21 tests |
| Accessibility (WCAG 2.1 AA) | PASS; manual screen-reader pass recommended |
| Security (OWASP 2025) | PASS; A07 shared password accepted for v1 |
| Code review | PASS, no blockers |
| `netlify build --offline` | PASS, 7 functions packaged; `reminders` @hourly |
| `npm audit` | 0 vulnerabilities |

## Release checklist (devops-engineer)
- [x] `npm ci && npm run build` passes from a clean checkout
- [x] `npm test` and `npm run test:e2e` pass
- [x] `docs/traceability.md`: every Must requirement Implemented + Tested (N5 reviewed; the G5 live schedule is checked manually)
- [x] `docs/accessibility-review.md`: no FAIL on WCAG 2.1 AA items
- [x] `docs/security-review.md`: no FAIL on A01 or secrets; A07 accepted with reason
- [x] `docs/code-review.md`: no open blockers
- [x] `netlify build --offline` packages all functions
- [x] `app/README.md` deploy steps reviewed
- [x] No secrets/personal data in the diff (staged-diff scan: only example.com/.org/.edu addresses, one fictional 555-01xx test number, `.env.example` placeholders)

**RELEASE READY.** The human pushes.

## Open items for the Director
1. Confirm the § 668.6076 notice wording with general counsel (docs/04 [Unverified]).
2. Before turning on email: verify the sending domain in Resend and confirm the request shape against Resend's API reference (docs/03 [Unverified]).
3. Resources page links: the sandbox proxy blocked most documentation sites, so only the GitHub repository and nodejs.org were checked live. The rest are canonical official addresses (several already cited in `docs/sources.md`). Click through them once after deploying.
4. Manual checks after the first deploy (`docs/test-plan.md`): a two-browser double-booking test on real Blobs, a screen-reader walk-through, and the reminder firing about a day before a real booking.
5. Choose a long `ADMIN_PASSWORD` and rotate it when staff change (one shared password, ADR 0005).

## Proposals for other owners
- agent-architect: add `app/shared/ → software-architect (devs read-only)` to the `task-handoff` ownership map (ADR 0006), and a root `.gitignore` row under devops-engineer.
- product-manager: add R1 (Resources page) to `docs/requirements.md` so the requirements file matches `docs/user-stories.md`.
