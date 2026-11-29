---
name: task-handoff
description: Standard hand-off note and file-ownership map so agents can pass work to each other without stepping on each other's files. Use at the end of every task and when deciding which files you may edit.
---
# Task hand-off and file ownership

## File ownership (edit only what you own)
| Area | Owner | Others |
|---|---|---|
| `docs/requirements.md`, `docs/backlog.md` | product-manager | propose changes |
| `docs/ux/` (flows, wireframes, states) | ux-designer | read |
| `docs/content/` (microcopy, email copy) | content-designer | read |
| `docs/architecture.md`, `docs/adr/`, data-model section of `docs/06-technical-platform.md` | software-architect | propose |
| `app/src/` (React UI) | frontend-developer | read |
| `app/netlify/` (functions, lib, email, scheduled jobs) | backend-developer | read |
| `app/tests/`, `app/e2e/`, `docs/test-plan.md`, `docs/traceability.md` | qa-tester | devs may add unit tests beside their code |
| `docs/accessibility-review.md` | accessibility-specialist | read |
| `docs/security-review.md` | security-reviewer | read |
| `docs/code-review.md` | code-reviewer | read |
| `netlify.toml`, `app/package.json` scripts, `.github/`, `app/README.md` (deploy) | devops-engineer | propose |
| `.claude/` | agent-architect | propose |
| `docs/status.md` | orchestrator | read |

## Hand-off note (end every task with this)
```
HAND-OFF — <agent> — <date>
Task: <one line> · Requirements: <IDs>
Done: <bullets, with file paths>
Definition of done: <filled checklist or link>
Open issues / risks: <bullets>
Needs from others: <agent → what>
Next suggested step: <one line>
```
