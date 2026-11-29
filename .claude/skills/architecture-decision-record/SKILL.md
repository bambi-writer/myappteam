---
name: architecture-decision-record
description: Records technical decisions as short ADRs (context, decision, alternatives, consequences) in docs/adr/. Use when choosing a library, data model, storage, or approach.
---
# Architecture decision record (ADR)

File: `docs/adr/NNNN-short-title.md`
```
# NNNN. <Decision>
Status: Proposed | Accepted | Superseded by NNNN
Date: YYYY-MM-DD · Requirements: <IDs>
## Context
## Decision
## Alternatives considered (and why not)
## Consequences (good, bad, follow-ups)
```

## Defaults already decided (from docs/06) — write ADRs 0001–0004 for them
1. Static React (Vite) + Netlify Functions (no separate server).
2. Netlify Blobs for storage; atomic slot claim with `onlyIfNew` to prevent double booking.
3. Resend for email, optional (app works without it).
4. Times stored in UTC, displayed in America/New_York with the zone named.
