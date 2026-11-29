# 0001. Static React (Vite) front end plus Netlify Functions, no separate server
Status: Accepted
Date: 2026-11-29 · Requirements: N5, N6, G1–G5, A1–A6
## Context
A non-developer must be able to deploy and run the app (N5). Traffic is a handful of guests a month. docs/06 recommends Netlify.
## Decision
Build the UI with React + Vite + TypeScript as static files, and the server as Netlify Functions (web `Request`/`Response` format with `config.path`) in `app/netlify/functions`, all deployed from one repo by Netlify. `netlify.toml` sits at the repo root with `base = "app"`.
## Alternatives considered (and why not)
- Express/Node server on a VM or container: needs hosting, patching and secrets management a non-developer can't own.
- Next.js: more framework than a three-screen app needs; heavier build.
- Google Forms + Calendly: can't enforce the public-records notice, the export or the details workflow; third-party data sharing.
## Consequences
Good: one deploy, free tier, HTTPS and CDN by default. Bad: functions are stateless and short-lived (60 s limit), so storage must be Blobs (0002). Follow-up: functions keep logic in pure handlers so it is testable without Netlify.
