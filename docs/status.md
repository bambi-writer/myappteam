# Team status board (owner: orchestrator, Sloane)

**Request (2026-11-29):** Build version 1 of the Office Hours guest booking and intake app described in `docs/`. The product manager writes the requirements, the architect picks a simple stack that deploys on Netlify, the developers build it, QA tests every feature, and the security reviewer checks that no API keys or private data are exposed. Add a **Resources page** listing every link the project relies on (the official docs for each library, the GitHub repository, the step-by-step guide), linked from the header or footer. Add `netlify.toml` and a README with deploy steps.

**New requirement from this request:** **A7 Resources page** (the product manager writes it into `docs/requirements.md`).

## Plan: run in parallel wherever the inputs are ready

| Wave | Agents (run at the same time) | Waits for | Status |
|---|---|---|---|
| 1 | product-manager · software-architect · ux-designer · content-designer · devops-engineer (scaffold) | nothing: `docs/requirements.md` v1 and the research already exist | running |
| 2 | backend-developer · frontend-developer · qa-tester (test plan and test scaffolding) | wave 1: architecture/API contract, UX specs, copy, scaffold | waiting |
| 3 | qa-tester (run and complete tests) | wave 2 code | waiting |
| 4 | security-reviewer · accessibility-specialist · code-reviewer (peer reviews, in parallel) | wave 3 | waiting |
| 5 | owners fix findings (backend · frontend, in parallel) | wave 4 | waiting |
| 6 | devops-engineer (release checklist and deploy README) → orchestrator verifies → push to `main` | wave 5 | waiting |

## Environment notes for the team
- Node 22, npm 10. Playwright **1.63.0** browsers are preinstalled. Pin `@playwright/test` to exactly `1.63.0`, and do **not** run `playwright install`.
- No real `RESEND_API_KEY` or `ADMIN_PASSWORD` in the repo. Tests mock email and use the in-memory store.
- Agents do not commit or push. The orchestrator commits after each wave.
