# MyAppTeam: Software Team (CLAUDE.md)

This repository holds a **software team of 13 Claude Code agents** that build a real app: the **guest booking and intake app for *Office Hours with Dean Gropper***, a podcast at a Florida public university's college of business.

**The problem it solves** (from the Director's notes, `materials/current-process.md`): today every guest takes four or more manual emails. There's a scheduling thread, a separate room link, a separate questions email and a reminder. The app replaces them with one booking link, an intake form, automatic confirmation and reminder emails, and one admin page that shows every booking.

## Rules for everyone (agents and the main session)
1. **Agents never push to GitHub, deploy, or send real email.** A `PreToolUse` hook in every agent that can run commands (`.claude/hooks/block-push-deploy.sh`) blocks `git push`, deploys and email API calls, and `.claude/settings.json` blocks deploys and email API calls for every session. Only the human, or the main session after the release checklist passes, pushes to GitHub. Netlify deploys from there.
2. **Trace everything** to a requirement ID in `docs/requirements.md` (G1–G5 guest, A1–A6 admin, N1–N6 non-functional).
3. **Stay in your lane.** Each agent edits only the files it owns (the `task-handoff` skill has the map).
4. **No secrets and no real personal data** in the repo, tests or knowledge folders. Use fake data such as `ada@example.com`.
5. **Done means green:** builds, tests, accessibility (WCAG 2.1 AA) and security review all pass (the `definition-of-done` skill).

## How to use the team

**Ask the orchestrator (Sloane).** It picks the agents, runs them in the right order and returns one result:
```
Use the orchestrator to build the v1 app from docs/requirements.md.
```
```
Have the orchestrator fix this bug: guests in California see the wrong time.
```
Or run a whole session as the tech lead:
```bash
claude --agent orchestrator
```

**Ask one agent directly:**
```
Have the product-manager add a "thank-you email after the episode" story to the backlog.
```
```
Ask the security-reviewer to review the admin endpoints.
```
```
Have the ux-designer redesign the time picker for phones.
```

**Grow the team (Tess, the meta agent):**
```
Use the agent-architect to add a data-export specialist.
```

**Run a skill yourself:** for example `/release-checklist`, `/wcag-checklist`, `/security-review`. The guardrail skills `project-guardrails` and `requirements-traceability` are background-only.

## Where things live

| Path | What |
|---|---|
| `materials/` | The Director's own notes on today's manual process (step 3) |
| `docs/` | Research library, `requirements.md`, `software-team.md`, then the team's specs and reviews |
| `knowledge/<agent-name>/` | One folder per agent. Its README says what documents belong there, and the agent reads it first. |
| `.claude/agents/` | The 13 agent definitions |
| `.claude/skills/` | The 23 skills (`<skill-name>/SKILL.md`) |
| `.claude/settings.json` | Blocks deploys and direct email API calls for every session |
| `.claude/hooks/block-push-deploy.sh` | Agent-only hook that blocks `git push`, deploys and email API calls |
| `app/` | The app (created by the team in the build step) |

## The team (13 agents)

| ID | Name | Agent | Role | Model | What it does |
|---|---|---|---|---|---|
| T01 | **Sloane** | `orchestrator` | Orchestrator (Tech Lead) | opus | Tech lead that runs the software team: takes any request, decides which agents to bring in and in what order, checks their hand-offs, and returns one combined result. |
| T02 | **Nora** | `product-manager` | Product Manager | opus | Owns what gets built: turns the Director's materials and research into user stories with testable acceptance criteria, guards v1 scope, and keeps the backlog. |
| T03 | **Luis** | `ux-designer` | UX Designer | sonnet | Designs the guest booking flow (pick a time, details, confirmation) and the admin page: screen specs, flows, states, and text wireframes, accessible by default. |
| T04 | **Jules** | `content-designer` | Content Designer (UX Writer) | sonnet | Writes all user-facing words: interface microcopy and the confirmation, details, reminder, and cancellation emails, in a warm, plain, on-brand voice with the required Florida public-records notice. |
| T05 | **Ravi** | `software-architect` | Software Architect | opus | Owns the technical design: architecture, data model, API contracts, and decision records (ADRs), including the atomic slot claim that prevents double booking. |
| T06 | **Mia** | `frontend-developer` | Front-End Developer | sonnet | Builds the React + Vite + TypeScript user interface in app/src/: the guest booking flow and the admin page, accessible and mobile-first. |
| T07 | **Ben** | `backend-developer` | Back-End Developer | sonnet | Builds the server side in app/netlify/: Netlify Functions for slots, bookings, admin, .ics files, emails (Resend), and the hourly reminder job, with Blobs storage and no double booking. |
| T08 | **Quinn** | `qa-tester` | QA Tester | sonnet | Tests the app against every acceptance criterion: test plan, Vitest unit and function tests, Playwright browser tests with mocked APIs and accessibility scans, and the traceability matrix. |
| T09 | **Ali** | `accessibility-specialist` | Accessibility Specialist | sonnet | Reviews every screen and email against WCAG 2.1 AA (required for public universities under ADA Title II): keyboard, labels, errors, contrast, zoom, and screen-reader announcements. |
| T10 | **Sasha** | `security-reviewer` | Security Reviewer | opus | Reviews the app for security and privacy against OWASP Top 10:2025: admin access control, input validation, escaping, secrets, headers, dependencies, and public-records requirements. |
| T11 | **Kenji** | `code-reviewer` | Code Reviewer | sonnet | Reviews every change for correctness, edge cases, error handling, simplicity, and consistency with project conventions, ranking findings by severity. |
| T12 | **Devon** | `devops-engineer` | DevOps Engineer | sonnet | Owns build, configuration, and deployment readiness on Netlify: netlify.toml, package scripts, environment variables, local dev, the release checklist, and a step-by-step deploy README for a non-developer. |
| T13 | **Tess** | `agent-architect` | Agent Architect (Meta Agent) | opus | Creates new agents and skills for this software team and improves existing ones, following the official Claude Code formats and the project guardrails. |
Personalities, model reasons, the skills map and tool permissions are in **`docs/software-team.md`**.

## How the build runs
Plan (product manager → architect → UX and content) → Build (DevOps scaffold → back-end and front-end in parallel) → Test (QA) → Review (accessibility, security and code review) → Fix → Release checklist → the human pushes to `main` → Netlify deploys.

## Editing the team
Use the `agent-architect`, or follow the `agent-and-skill-authoring` skill. Update this file, `docs/software-team.md` and the `team-routing` skill whenever agents or skills change.
