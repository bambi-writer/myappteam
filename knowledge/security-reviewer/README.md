# Sasha's knowledge folder (security-reviewer)

**Agent:** Security Reviewer (T10) · **Model:** opus

This agent reads every file in this folder before starting any task. Put documents here that only this agent needs. Shared context lives in `docs/` and `materials/`.

## What belongs here
- University information security policies
- Approved vendor lists (for example, whether Resend is approved)
- Past security findings

## Rules
- Use Markdown, text, PDF or images. Date each document at the top.
- **Never** add secrets (API keys, passwords) or real guests' personal details. This folder is in GitHub and may be a public record under Florida Chapter 119.
- The agent only reads this folder. You add and remove documents.
