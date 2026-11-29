#!/usr/bin/env bash
# PreToolUse hook for the software team's agents (wired in each agent's frontmatter).
# Blocks git push, deploys, and direct calls to the email API from inside an agent.
# Exit code 2 blocks the tool call and shows the message to the agent.
input="$(cat)"
cmd="$(printf '%s' "$input" | python3 -c 'import sys,json; print(json.load(sys.stdin).get("tool_input",{}).get("command",""))' 2>/dev/null)"
if printf '%s' "$cmd" | grep -Eiq '(^|[;&|[:space:]])git([[:space:]]+-[^[:space:]]+([[:space:]]+[^-[:space:]][^[:space:]]*)?)*[[:space:]]+push([[:space:]]|$)|netlify(-cli)?[[:space:]]+deploy|api\.resend\.com'; then
  echo "Blocked by MyAppTeam guardrails: agents may not push to GitHub, deploy, or call the email API. Finish your hand-off; the human (or main session) pushes after the release checklist passes." >&2
  exit 2
fi
exit 0
