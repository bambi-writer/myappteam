# 0006. Shared contract module (`app/shared/`) for types, validation and time
Status: Accepted
Date: 2026-11-29 · Requirements: G2, G1, A2, N6
## Context
The client must mirror server validation (react-frontend-conventions), and both sides format Eastern times. Duplicating these drifts.
## Decision
`app/shared/` holds `types.ts` (API request/response types), `validation.ts` (field list, limits, `validateBookingInput`) and `time.ts` (Eastern helpers). It is owned by the software-architect as the API contract; front-end and back-end import it read-only and propose changes. It has no dependencies and runs in both the browser and functions (esbuild bundles it).
## Alternatives considered (and why not)
- Separate copies in `src/lib` and `netlify/lib`: drift risk.
- An npm workspace package: overhead for three files.
## Consequences
Good: one source of truth, tested once. Bad: a new ownership area outside the task-handoff map; agent-architect should add `app/shared/ → software-architect` to the map (proposed in the hand-off).
