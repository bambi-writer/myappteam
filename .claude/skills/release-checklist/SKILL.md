---
name: release-checklist
description: 'Final pre-release gate: build, tests, e2e, accessibility, security, code review, docs, and traceability all green before the human pushes to main. Use before declaring the app ready.'
---
# Release checklist

- [ ] `npm ci && npm run build` passes from a clean checkout
- [ ] `npm test` and `npm run test:e2e` pass
- [ ] `docs/traceability.md`: every Must requirement Implemented + Tested
- [ ] `docs/accessibility-review.md`: no FAIL on WCAG 2.1 AA items
- [ ] `docs/security-review.md`: no FAIL on A01 or secrets; others PASS or accepted with reason
- [ ] `docs/code-review.md`: no open blockers
- [ ] `netlify build --offline` packages all functions (if CLI available)
- [ ] `app/README.md` deploy steps reviewed
- [ ] No secrets/personal data in the diff (`git diff` scan)

Report: `RELEASE READY` or `NOT READY: <blocking items>`. The human pushes.
