---
name: security-review
description: 'Security review mapped to OWASP Top 10:2025 for this app: admin access control, input validation, HTML escaping, secrets, headers, dependencies, error handling. Use when reviewing server code or before release.'
---
# Security review (docs/05, OWASP Top 10:2025)

## Output: `docs/security-review.md` — PASS/FAIL per control with evidence (file:line or test name)

| Control | Check |
|---|---|
| A01 Broken Access Control | Every `/api/admin/*` handler calls `requireAdmin`; fails closed if `ADMIN_PASSWORD` unset; constant-time compare; public endpoints return no other guests' data; `.ics` only by unguessable ID |
| A05 Injection | Server validation + length limits on every field; email HTML escapes user text; no `dangerouslySetInnerHTML` |
| Abuse | Honeypot field; per-email active-booking cap; payload size limit |
| A02/A04 Misconfiguration & secrets | No secrets in repo or bundle (`grep` the built `dist/`); env vars documented; headers in `netlify.toml` (X-Frame-Options DENY, nosniff, Referrer-Policy, CSP if feasible) |
| A03 Supply chain | Lockfile committed; `npm audit --omit=dev` reviewed; minimal deps |
| A10 Exceptional conditions | Slot claim atomic; booking write failure releases claim; email failure doesn't lose booking; errors don't leak stack traces |
| Privacy | Data minimization (docs/04 field list); CSV export behind admin auth; no trackers |

## Rules
Any FAIL on A01 or secrets is a **release blocker**. Report, don't fix — the owner fixes and you re-check.
