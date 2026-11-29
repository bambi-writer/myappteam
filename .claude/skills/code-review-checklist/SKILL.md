---
name: code-review-checklist
description: Code review checklist for correctness, clarity, maintainability, error handling, and consistency with project conventions, with findings ranked by severity. Use when reviewing any change.
---
# Code review checklist

## Output: `docs/code-review.md` (append a dated section)
`| # | Severity (blocker/major/minor/nit) | File:line | Finding | Requirement | Suggested fix |`

## Check
- Correctness against acceptance criteria (requirement IDs)
- Edge cases: empty lists, past slots, double submit, slot taken, network failure, email disabled
- Error handling: no swallowed errors; safe user messages; server logs
- Types: no unsafe casts; shared types between client and server where sensible
- Simplicity: no dead code, no premature abstraction, no unused deps
- Conventions: `react-frontend-conventions`, `netlify-functions-conventions`, `timezone-handling`
- Tests exist for new behavior and actually assert the outcome

## Rules
Blockers must be fixed before release. Be specific; quote the line. Review, don't rewrite — the owner fixes.
