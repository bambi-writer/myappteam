---
name: definition-of-done
description: 'The checklist a change must pass before it counts as done: builds, tests pass, accessible, secure, traced, documented. Use before declaring any task complete.'
---
# Definition of done

A task is done only when all apply (mark N/A with a reason):

- [ ] Traced to requirement IDs (`requirements-traceability`)
- [ ] `npm run build` passes (type-check included)
- [ ] `npm test` passes; new behavior has tests (`test-writing`)
- [ ] No new accessibility issues (`wcag-checklist`) — for UI changes
- [ ] No new security issues (`security-review`) — for server or data changes
- [ ] Works without `RESEND_API_KEY` (N3)
- [ ] Works at 320px wide (N4) — for UI changes
- [ ] No secrets, no real personal data, no `console.log` of guest data
- [ ] Docs updated if behavior, env vars, or data model changed
- [ ] Hand-off note written (`task-handoff`)

Report it as a filled checklist in your hand-off.
