---
name: user-story-writing
description: Writes and refines user stories with testable acceptance criteria, priorities, and a v1/v2 split, traced to the Director's materials and research. Use when defining or changing scope.
---
# User story writing

## Format
```
<ID>. <Title> (<source: materials step P1–P7 or docs file>)
As a <guest | comms team member>, I want <goal> so that <benefit>.
Acceptance criteria:
- Given <context>, when <action>, then <observable result>.
Priority: Must (v1) | Should (v1 if time) | Could (v2)
```

## Rules
- Every story traces to `materials/current-process.md` or a `docs/` file. No source → v2 backlog.
- Acceptance criteria are testable by QA without asking anyone.
- Keep v1 small enough to ship: the requirements in `docs/requirements.md` are the v1 line.
- Put v2 ideas in `docs/backlog.md` (e.g., thank-you email, multiple shows, SMS).
