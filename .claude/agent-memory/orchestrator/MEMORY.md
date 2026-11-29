# Sloane (orchestrator) memory

## 2026-11-29 v1 build
- Director's preferences: maximum parallelism (launch every ready expert in the same turn); honest, real build and test results; a Resources page (/resources, footer link) listing official docs, the GitHub repo and the deploy guide; a non-developer deploy README; names-only env vars.
- Environment: this session may have no Agent tool (subagent depth capped). Don't get around it with nested `claude` CLI runs. Do the role briefs in order and report it openly.
- Playwright: use the pre-installed Chromium at /opt/pw-browsers/chromium (set in app/playwright.config.ts); never run `playwright install`.
- The sandbox proxy blocks most documentation sites, so link checks need a human click-through after deploy.
- Netlify CLI for `netlify build --offline`: install in scratch, not the project; remove the root `.netlify/` it creates (now gitignored).
- Recurring pitfalls: screen-reader-only `position:absolute` text inside an overflow box escapes it and causes horizontal scroll at 320px (fix: `position: relative` on the wrapper). Don't sign the admin out on a network error; only on 401/503.
- Stack decided: React 19 + Vite 8 + TS 5.9, Netlify Functions + Blobs (`onlyIfNew` claim), Resend via fetch (optional), Intl for Eastern Time (no date library), shared contract in app/shared (ADR 0006).
