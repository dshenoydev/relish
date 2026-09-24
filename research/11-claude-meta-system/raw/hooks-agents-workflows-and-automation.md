---
title: Hooks, subagents, workflows, routines and MCP connectors for Relish
queen: 11-claude-meta-system
worker: w3-hooks
date: 2026-09-23
topic_tags: [hooks, guardrails, subagents, workflows, routines, cron, mcp, connectors, windows]
meta_level: meta
relish_relevance: high
confidence: high
sources_count: 8
---

## Summary (5 sentences max)
CLAUDE.md is advisory; hooks are deterministic, and the official docs say to reach for a hook "for actions that must happen every time with zero exceptions" [1][2]. Claude Code exposes 30+ hook events; for Relish only five matter: `PostToolUse` (format on edit), `PreToolUse` (block placeholder commits and unapproved sends), `SessionStart` (print state), `Stop` (append session log) and `SubagentStop` [1]. Custom subagents in `.claude/agents/*.md` give Relish a fresh-context reviewer that is not biased toward code it just wrote, which the best-practices doc explicitly recommends as an "adversarial review step" [2][3]. Unattended work has three homes with different guarantees: cloud routines (min interval 1 h, run without your laptop, all connectors included by default so prune them), desktop scheduled tasks, and in-session `/loop` (7-day expiry) [4][5]. The attached MCP connectors map cleanly onto Relish tasks, but every connector is a prompt-injection surface and routines can use them "including writes, without asking," so least-privilege selection per routine is the rule [4][6].

## Key findings (bulleted, each with an inline source [n])
- **Event list (documented).** `SessionStart`, `Setup`, `UserPromptSubmit`, `UserPromptExpansion`, `PreToolUse`, `PermissionRequest`, `PermissionDenied`, `PostToolUse`, `PostToolUseFailure`, `PostToolBatch`, `Notification`, `MessageDisplay`, `SubagentStart`, `SubagentStop`, `TaskCreated`, `TaskCompleted`, `Stop`, `StopFailure`, `TeammateIdle`, `InstructionsLoaded`, `ConfigChange`, `CwdChanged`, `DirectoryAdded`, `FileChanged`, `WorktreeCreate`, `WorktreeRemove`, `PreCompact`, `PostCompact`, `PreModelSwitch`, `PostModelSwitch`, `Elicitation`, `ElicitationResult`, `SessionEnd` [1].
- **Blocking semantics.** Exit code 2 always blocks (PreToolUse, UserPromptSubmit, Stop, WorktreeCreate); exit 0 with JSON `{"hookSpecificOutput":{"hookEventName":"PreToolUse","permissionDecision":"deny|allow|ask","permissionDecisionReason":"...","updatedInput":{...}}}` gives structured control; `PostToolUse` cannot block (tool already ran) but can feed `additionalContext`. Multiple PreToolUse hooks combine most-restrictively (`deny` > `defer` > `ask` > `allow`) [1][2].
- **Matchers.** Plain names or `A|B` lists match `tool_name` exactly; anything with other characters is an unanchored JS regex; `SessionStart` matchers are `startup|resume|clear|compact|fork`; MCP tools match as `mcp__<server>__<tool>` [1]. An `if: "Bash(git commit *)"` filter narrows a tool hook using permission-rule syntax and is evaluated per subcommand, inside `$()`, and after leading env assignments [1].
- **Hook types.** `command` (shell or exec form with `args`), `http`, `mcp_tool`, `prompt` (single-turn model judgment, default 30 s), `agent` (multi-turn with tools, default 60 s, up to 50 turns) [1][2].
- **Windows.** Shell form runs via `sh -c` on macOS/Linux; on Windows use exec form: `"command": "powershell.exe", "args": ["-NoProfile","-ExecutionPolicy","Bypass","-File","${CLAUDE_PROJECT_DIR}/.claude/hooks/x.ps1"]`, or `"shell": "bash"` with Git Bash. `.cmd`/`.bat` shims need shell form [1]. `${CLAUDE_PROJECT_DIR}` stays at the launch root even inside a worktree; the hook's stdin `cwd` follows the worktree [7].
- **Placement.** `~/.claude/settings.json` (all projects), `.claude/settings.json` (committed), `.claude/settings.local.json` (personal, auto-added to git excludes when Claude writes it), skill/subagent frontmatter (lifetime of the skill/agent) [1][6].
- **Subagent frontmatter (camelCase).** Required `name`, `description`; optional `tools`, `disallowedTools`, `model` (`sonnet|opus|haiku|fable|inherit|<id>`), `permissionMode`, `maxTurns`, `skills` (preload), `mcpServers`, `hooks`, `memory: user|project|local`, `background`, `omitClaudeMd`, `effort`, `isolation: worktree`, `color`. Explore/Plan built-ins skip CLAUDE.md; custom agents get CLAUDE.md, git status and preloaded skills but never the parent's conversation [3]. Default concurrency cap is 20 (`CLAUDE_CODE_MAX_CONCURRENT_SUBAGENTS`) and spawn depth 3 — this research run hit the 20 cap [3].
- **Routines (cloud).** Pro/Max/Team/Enterprise; created at claude.ai/code/routines or via `/schedule`; triggers: schedule (min 1 h, presets or cron via `/schedule update`), API (`POST .../routines/<id>/fire` with bearer token; payload wrapped as untrusted `<routine-fire-payload>`), GitHub events (PR/release with filters). Repos cloned fresh; Claude pushes `claude/`-prefixed branches; connectors included by default and can write without asking; daily run cap per account [4].
- **In-session scheduling.** `/loop 5m <prompt>` or self-paced; `CronCreate/CronList/CronDelete`; 50 tasks/session; recurring tasks expire after 7 days; `.claude/loop.md` customizes the bare `/loop` maintenance prompt [5].
- **Workflows.** `.claude/workflows/*.js` scripts with `agent()`, `pipeline()`, `parallel()`, `phase()`; up to 16 concurrent agents by default, 1,000 per run; `/deep-research` is bundled and cross-checks claims adversarially; opt in with the `ultracode` keyword or `/effort ultracode` [8].
- **MCP.** `claude mcp add --transport http <name> <url>`; scopes local/project (`.mcp.json`)/user; permission rules `mcp__<server>__<tool>`; output over 25,000 tokens is spilled to a file; claude.ai connectors appear automatically when logged in and can be disabled with `disableClaudeAiConnectors` or `deniedMcpServers`. Docs warn that servers fetching external content expose you to prompt injection [6].

## What Relish should do with this (concrete: feature, article, data, policy, or process)
**A. `.claude/settings.json` (committed) — five hooks.**
```json
{
  "permissions": {
    "allow": ["Bash(npm run lint*)", "Bash(npm test*)", "Bash(npm run build)", "Bash(git status*)", "Bash(git diff*)", "Bash(git log*)"],
    "deny": ["Read(./.env)", "Read(./.env.*)", "Bash(git push --force*)"]
  },
  "hooks": {
    "SessionStart": [{ "matcher": "startup|resume", "hooks": [
      { "type": "command", "shell": "bash", "command": "bash \"$CLAUDE_PROJECT_DIR/.claude/hooks/session-start.sh\"" } ] }],
    "PostToolUse": [{ "matcher": "Edit|Write", "hooks": [
      { "type": "command", "shell": "bash", "command": "jq -r '.tool_input.file_path' | grep -E '\\.(jsx?|css|json|md)$' | xargs -r npx prettier --write --log-level warn" } ] }],
    "PreToolUse": [
      { "matcher": "Bash", "if": "Bash(git commit *)", "hooks": [
        { "type": "command", "shell": "bash", "command": "bash \"$CLAUDE_PROJECT_DIR/.claude/hooks/block-placeholders.sh\"" } ] },
      { "matcher": "Bash", "if": "Bash(git push *)", "hooks": [
        { "type": "command", "shell": "bash", "command": "bash \"$CLAUDE_PROJECT_DIR/.claude/hooks/require-build.sh\"" } ] },
      { "matcher": "mcp__claude_ai_Gmail__send_message|mcp__claude_ai_Gmail__reply|mcp__claude_ai_Gmail__forward", "hooks": [
        { "type": "command", "shell": "bash", "command": "bash \"$CLAUDE_PROJECT_DIR/.claude/hooks/require-approval.sh\"" } ] }
    ],
    "Stop": [{ "hooks": [
      { "type": "command", "shell": "bash", "async": true, "command": "bash \"$CLAUDE_PROJECT_DIR/.claude/hooks/append-session-log.sh\"" } ] }]
  }
}
```
Windows note: the `"shell": "bash"` field selects Git Bash; if it is not on PATH, switch each entry to the exec form with `powershell.exe -NoProfile -ExecutionPolicy Bypass -File <script>.ps1` [1].

**B. Hook scripts (`.claude/hooks/`).**
```bash
# block-placeholders.sh — exit 2 blocks the commit; stderr goes back to Claude
INPUT=$(cat); cd "$(echo "$INPUT" | jq -r .cwd)"
HITS=$(git diff --cached -- src public index.html | grep -nE '^\+.*(438 articles|lorem ipsum|TODO-COPY|XXX|\[citation needed\])' || true)
if [ -n "$HITS" ]; then echo "Blocked: placeholder text staged:"; echo "$HITS"; exit 2; fi >&2
exit 0
```
```bash
# require-build.sh — refuse push unless a build stamp is newer than the newest src change
STAMP=".claude/state/last-good-build"; [ -f "$STAMP" ] || { echo "Run /deploy-check first" >&2; exit 2; }
NEWEST=$(find src public index.html -type f -newer "$STAMP" | head -1)
[ -z "$NEWEST" ] || { echo "src changed since last /deploy-check ($NEWEST)" >&2; exit 2; }
```
```bash
# require-approval.sh — any Gmail send needs a dated approval file created by the human
TODAY=$(date +%F); F=".claude/approvals/newsletter-$TODAY.approved"
[ -f "$F" ] || { echo "No $F — human must approve the dry-run first" >&2; exit 2; }
```
```bash
# session-start.sh — prints state as additionalContext
INPUT=$(cat); cd "$(echo "$INPUT" | jq -r .cwd)"
{ echo "## Session start"; git status --short | head -20; echo; echo "## Last 3 sessions"; tail -n 4 docs/prompts.md 2>/dev/null; echo; echo "## Open ADRs"; grep -l "Status: Proposed" docs/decisions/*.md 2>/dev/null; } | jq -Rs '{hookSpecificOutput:{hookEventName:"SessionStart",additionalContext:.}}'
```
```bash
# append-session-log.sh — one line per session in docs/prompts.md
INPUT=$(cat); cd "$(echo "$INPUT" | jq -r .cwd)"
SID=$(echo "$INPUT" | jq -r .session_id | cut -c1-8)
echo "| $(date +%F) | session $SID ended — fill objective/outcome | in-progress | — | $(git rev-parse --short HEAD) | $(date +%F) |" >> docs/prompts.md
```
The `Stop` hook is `async` so it never delays the turn; the human edits the row later.

**C. Subagents (`.claude/agents/`).**
```markdown
---
name: article-reviewer
description: Fresh-context editorial review of a Relish article for voice, structure, reading level, and safety notes. Use proactively after any article draft or edit.
tools: Read, Grep, Glob
model: inherit
skills: [relish-style]
memory: project
---
You are Relish's managing editor. Read only the file(s) named in the task plus `.claude/rules/content.md`.
Report gaps, not preferences: (1) sentences with a factual claim but no `[n]`; (2) voice violations (hype, moralizing, "detox", absolute promises); (3) missing safetyNotes for pregnancy/minors/ED/medication topics; (4) reading level above grade 9 (estimate); (5) structure: no "what to actually do" box.
Output: numbered findings with line numbers, then a one-line verdict: PUBLISHABLE / NEEDS-EDIT / BLOCK.
```
```markdown
---
name: evidence-auditor
description: Independent audit that every citation in a content file really supports its claim. Runs the resolver itself; never trusts the draft's citations. Use before status moves to evidence-checked.
tools: Read, Grep, Bash(node .claude/skills/evidence-check/scripts/resolve.mjs *)
model: inherit
maxTurns: 40
---
For each `[n]` in the target file: re-resolve the ID with the script, read the abstract, quote the supporting span, and mark supports/partial/contradicts/unrelated. Flag any ID that fails to resolve or whose abstract does not mention the claimed outcome. Do not edit files. Final line: `AUDIT n supports · p partial · c contradict · u unresolved`.
```
```markdown
---
name: design-critic
description: Visual and accessibility critique of a route using Playwright screenshots and axe. Use after CSS or layout changes.
tools: Read, Bash(npx playwright *), Bash(npm run e2e*), Glob
model: sonnet
---
Take screenshots of the named route at 390px and 1280px, run axe at wcag2aa, compare against `.claude/rules/design.md` tokens (type scale, accent colors per track, spacing). Report: contrast failures, token drift (hex values not in tokens), tap targets < 44px, overflow at 390px. No opinions on taste beyond the rules file.
```

**D. Routines (cloud, needs claude.ai Pro/Max login + GitHub app on `dshenoydev/relish`).**
1. *Weekly newsletter draft* (Mon 07:00): read `src/content/**` changed in the last 7 days, draft issue to `newsletters/<date>.md`, open a `claude/newsletter-<date>` PR. No send.
2. *Weekly citation re-resolve* (Sun 03:00): run `npm run check:citations`, open a PR only if something broke or `lastReviewed` > 180 days.
3. *Monthly research sweep* (1st, 04:00): run `/research-sweep` (see Queen 11 README), PR with `research/INDEX.md` diff.
4. *Dependency bump* (Sat): `npm outdated`, minor/patch bumps, build + tests, PR. Connectors for all four: GitHub only; remove Gmail/Notion/Instacart from each routine.

**E. MCP connector map.**
| Connector (attached) | Relish task | Risk / control |
|---|---|---|
| Paperclip (literature) | `/evidence-check` candidate discovery, monthly "new meta-analyses on X" sweep | read-only; still verify IDs via E-utilities |
| Notion | editorial board (draft → evidence-checked → expert-reviewed → published), content calendar, ADR mirror | writes; allow only in the human-run `/editorial-sync` skill |
| Gmail | newsletter dry-run to Amit; reader replies triage | PreToolUse approval-file hook above |
| Google Calendar | coaching booking checks, reviewer deadlines | read mostly |
| Google Drive / Docs | expert reviewers' comments on drafts | read; export to repo, never link Drive from the site |
| Cloudflare Developer Platform | list Pages deployments, preview URLs, purge cache in `/deploy-check` | scoped API token, read + deploy only |
| Gamma | one-pager / investor deck from `research/ONE-PAGER.md` | fine |
| Instacart | prototype of the "grocery list generator" resource in `src/config/lean.js` | cart writes — never in routines |
| Vercel | not needed (Pages is the host); keep disabled to reduce tool-list tokens | `deniedMcpServers` |
| Hugging Face / ChEMBL / Open Targets / bioRxiv / BioRender | not relevant to a consumer nutrition site; disable per project | `deniedMcpServers` |

## Adjacent-field connections (what other domain does this touch?)
- **10-business-strategy-legal:** the approval-file pattern is an audit trail (who approved which send, when) — cheap compliance evidence.
- **Safety engineering (interlocks):** a PreToolUse hook is a hardware interlock, not a warning label; put irreversible actions (send, push, delete) behind interlocks, and reversible ones behind advice.
- **Kitchen brigade:** `SessionStart` = mise en place printed on the pass; `Stop` = the closing checklist the sous-chef signs.

## Open questions / what we could not verify
- Whether the `if:` filter accepts `Bash(git commit *)` when Claude runs `git -c user.name=... commit`; the docs show leading env assignments are stripped, `-c` flags were not tested.
- Whether `"shell": "bash"` resolves Git Bash on this Windows Server host without extra PATH setup; if not, the PowerShell exec form is the fallback.
- The exact matcher string for claude.ai connector tools (`mcp__claude_ai_Gmail__send_message` is the name observed in this session's tool list; confirm with `/mcp`).

## Sources
[1] Hooks reference — https://code.claude.com/docs/en/hooks — (2026, docs)
[2] Automate actions with hooks (guide) — https://code.claude.com/docs/en/hooks-guide — (2026, docs)
[3] Create custom subagents — https://code.claude.com/docs/en/sub-agents — (2026, docs)
[4] Automate work with routines — https://code.claude.com/docs/en/routines — (2026, docs, research preview)
[5] Run prompts on a schedule (/loop, cron tools) — https://code.claude.com/docs/en/scheduled-tasks — (2026, docs)
[6] Connect Claude Code to tools via MCP — https://code.claude.com/docs/en/mcp — (2026, docs)
[7] Run parallel sessions with worktrees (hook path note) — https://code.claude.com/docs/en/worktrees — (2026, docs)
[8] Orchestrate subagents at scale with dynamic workflows — https://code.claude.com/docs/en/workflows — (2026, docs)
