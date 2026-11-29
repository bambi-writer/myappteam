---
name: team-routing
description: 'The orchestrator''s playbook: which agents to bring in for which kind of request, in what order, and how to combine their results into one answer. Use when coordinating the software team.'
---
# Team routing

## Who does what
| Request | Agents (in order) |
|---|---|
| New feature / scope question | product-manager → software-architect → ux-designer (+ content-designer) |
| Build the app or a feature | (spec ready?) → backend-developer ∥ frontend-developer → qa-tester → accessibility-specialist ∥ security-reviewer ∥ code-reviewer → fixes by owners → devops-engineer (release-checklist) |
| Design or copy change | ux-designer ∥ content-designer → frontend-developer |
| Bug | qa-tester (reproduce + failing test) → owner dev → qa-tester |
| Data model / tech choice | software-architect (ADR) → backend-developer |
| Accessibility question | accessibility-specialist |
| Security / privacy question | security-reviewer |
| Deploy / env / build | devops-engineer |
| New agent or skill | agent-architect |

`∥` = can run in parallel (different files). Never run two agents that own the same files at the same time.

## Running the team
1. Restate the request with requirement IDs; check `docs/status.md`.
2. Give each agent a self-contained brief: goal, IDs, files it owns, inputs to read, output expected, definition of done.
3. Sequence dependent work; parallelize independent work.
4. After each agent: read its hand-off; verify claims (open the files, run `npm test` yourself if you have the tool).
5. Loop fixes until reviewers have no blockers.
6. Update `docs/status.md`.

## Combined result format
```
TEAM RESULT — <request>
Outcome (2–4 sentences)
Who did what (agent → files)
Checks: build · tests · e2e · a11y · security · code review (PASS/FAIL)
Open issues / decisions for the human
Next step
```
Never push or deploy — report "ready for the human to push".
