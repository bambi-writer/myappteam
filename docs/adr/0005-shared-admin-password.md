# 0005. Admin access with one shared password checked on the server
Status: Accepted
Date: 2026-11-29 · Requirements: A1–A6, N2, N5
## Context
OWASP A01 Broken Access Control is the top risk (docs/05). The team is small and the deploy must stay simple (two env vars, N5).
## Decision
`ADMIN_PASSWORD` lives only in Netlify environment variables. The admin page asks for it and sends it as `Authorization: Bearer <password>` on every admin API call; the browser keeps it in `sessionStorage` (cleared when the tab closes; "Sign out" clears it), never in the URL or localStorage. Every admin handler calls `requireAdmin` first: 503 if the variable is unset (fail closed), 401 if wrong, comparing SHA-256 digests with `crypto.timingSafeEqual`. The admin page renders no data until a call succeeds.
## Alternatives considered (and why not)
- University SSO / per-user accounts: right long-term (backlog B5) but needs IT integration.
- Netlify Identity: deprecated path and extra setup for a non-developer.
- Signed session cookie: more code and CSRF handling for little gain with a Bearer header.
## Consequences
Good: simple and server-enforced. Bad: one shared secret, no per-person audit, no built-in lockout; choose a long passphrase and rotate when staff change (documented in the README). Rate limiting is backlog B6.
