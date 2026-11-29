---
name: agent-and-skill-authoring
description: Rules and templates for creating or improving this team's Claude Code subagents (.claude/agents/*.md) and skills (.claude/skills/<name>/SKILL.md). Use when adding, changing, or auditing agents or skills.
---
# Agent and skill authoring

Based on https://code.claude.com/docs/en/sub-agents and https://code.claude.com/docs/en/skills (re-read before big changes).

## Subagent file `.claude/agents/<name>.md`
- YAML frontmatter on line 1. Required: `name` (lowercase-hyphen, no `:`), `description` (what + when; keep short — combined descriptions over ~15k tokens warn).
- Used here: `tools` (allowlist), `model` (opus | sonnet | haiku), `skills` (preloaded in full; max 32), `memory: project` (orchestrator, agent-architect only), `color`.
- **Tools policy:** builders (front-end, back-end, QA, DevOps) get `Read, Grep, Glob, Edit, Write, Bash`. Planners/reviewers get read tools plus `Write, Edit` for their own docs (and `Bash` only if they must run tests/audits). Only the orchestrator gets `Agent`. **No agent gets MCP tools.** `git push` and deploy commands are denied in `.claude/settings.json`.
- Every agent preloads `project-guardrails`, `requirements-traceability`, `task-handoff`, `definition-of-done`.
- Body sections: mission · personality (first name, voice, working style) · Step 1: read your knowledge folder · read first · what you own · what you do · what you don't do · skills · hand-off.
- Every agent gets `knowledge/<name>/README.md` listing what documents belong there.

## Skill `.claude/skills/<name>/SKILL.md`
- Frontmatter: `name` (= folder), `description` (key use first; ≤ 1,536 chars with when_to_use). Background-only guardrails: `user-invocable: false`. Don't set `disable-model-invocation` on preloaded skills.
- Body: purpose, steps, exact output format, rules, and the docs/ source.

## When changing the team
Update: the agent file(s), `CLAUDE.md` tables, `docs/software-team.md`, `team-routing`, knowledge README. Validate frontmatter parses and every listed skill exists. Don't commit or push — report changed files.
