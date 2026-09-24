#!/usr/bin/env bash
# PreToolUse hook (matcher: Bash). If the command is a `git commit`, refuse when staged changes
# add known placeholder text. Exit 2 blocks the tool call and returns stderr to Claude.
INPUT=$(cat)
CMD=$(printf '%s' "$INPUT" | jq -r '.tool_input.command // empty' 2>/dev/null)
case "$CMD" in
  *"git commit"*) ;;
  *) exit 0 ;;
esac
cd "$(printf '%s' "$INPUT" | jq -r '.cwd // "."')" || exit 0
HITS=$(git diff --cached -- src public index.html content 2>/dev/null | grep -nE '^\+.*(438 articles|27 vetted contributors|lorem ipsum|TODO-COPY|\[citation needed\]|UNRESOLVED)' || true)
if [ -n "$HITS" ]; then
  echo "Blocked: placeholder or unresolved text is staged:" >&2
  echo "$HITS" >&2
  exit 2
fi
exit 0
