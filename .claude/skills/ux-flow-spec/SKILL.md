---
name: ux-flow-spec
description: Specifies screens, user flows, states (empty, loading, error, success), and wireframes in text for the guest booking flow and the admin page. Use when designing or changing any screen.
---
# UX flow spec

## Deliverable: `docs/ux/<screen>.md`
```
Screen: <name> · Route: </path> · Requirements: <IDs>
Purpose (1 line)
Layout (text wireframe, mobile first):
  [Header] ...
  [Main] ...
Components: <list with behavior>
States: empty · loading · error · success · (slot just taken) · (email not configured)
Copy: refer to docs/content/ keys (content-designer owns words)
Accessibility notes: focus order, labels, announcements
Mobile (320px) and desktop notes
```

## Screens for v1 (docs/02)
1. `/` Pick a time → 2. Your details (intake) → 3. Confirmation
4. `/admin` login → bookings (upcoming, past) → booking detail actions → availability manager

## Rules
- Mobile first; one primary action per screen.
- Never rely on color alone; every state has text.
- Hand the content keys to the content-designer; hand the spec to the frontend-developer.
