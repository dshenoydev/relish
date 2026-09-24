---
title: CLAUDE.md and repo memory design for Relish
queen: 11-claude-meta-system
worker: w1-claude-md
date: 2026-09-23
topic_tags: [claude-md, memory, adr, prompts-archive, rules, context-hygiene]
meta_level: meta
relish_relevance: high
confidence: high
sources_count: 7
---

## Summary (5 sentences max)
Claude Code loads `CLAUDE.md` (project, user, local) plus `.claude/rules/*.md` and an auto-memory file at the start of every session, and the official guidance is blunt: keep it under ~200 lines, include only what Claude cannot infer from code, and prune anything Claude already does right [1][2]. The repo currently has no `CLAUDE.md`, no `.claude/` directory, and an untracked `.idea/`, so the first "sitting down" session should create the memory layer before touching features. Durable project knowledge should split into three artifacts with different decay rates: `CLAUDE.md` (standing rules, reviewed monthly), `docs/decisions/` ADRs (immutable, superseded rather than edited) [4], and `docs/prompts.md` (a living log of what was asked, what happened, and where it landed). Rot is prevented mechanically, not by good intentions: a `last-verified` date in every file, a CI/hook check that paths referenced in `CLAUDE.md` still exist, and `/doctor`'s prune suggestions [2]. Below is the exact `CLAUDE.md` proposed for Relish, plus an ADR and a prompts-log schema.

## Key findings (bulleted, each with an inline source [n])
- **Hierarchy and paths.** User instructions live at `~/.claude/CLAUDE.md`; project instructions at `./CLAUDE.md` or `./.claude/CLAUDE.md`; personal per-project notes at `./CLAUDE.local.md` (must be gitignored); organization-wide files are deployed via managed settings. Files above the cwd load at launch; files in subdirectories load on demand when Claude reads files there. All discovered files are concatenated, root-down, not overridden [1].
- **Size target is explicit: under 200 lines per file.** Longer files "consume more context and reduce adherence." Path-scoped rules in `.claude/rules/*.md` (frontmatter `paths:` globs) load only when Claude works on matching files, which is the sanctioned way to keep the main file small [1].
- **Imports.** `@path/to/file` expands at launch; relative paths resolve relative to the file containing the import; recursion is capped at four hops; paths inside backticks or fenced blocks are not imported. Imports that resolve outside the working directory (e.g. `@~/.claude/relish-private.md`) trigger a one-time approval dialog [1].
- **Include / exclude table (official).** Include: commands Claude can't guess, style rules that differ from defaults, testing instructions, repo etiquette, project-specific architectural decisions, env quirks, gotchas. Exclude: anything derivable from code, standard language conventions, API docs, frequently changing info, tutorials, file-by-file descriptions, "write clean code" platitudes [2].
- **Adherence heuristic.** "For each line, ask: would removing this cause Claude to make mistakes? If not, cut it." If Claude keeps ignoring one rule, the file is probably too long; add "IMPORTANT" to that one line only, or convert the rule into a hook because CLAUDE.md is advisory while hooks are deterministic [2][1].
- **Tooling.** `/init` generates a starter file (and suggests improvements if one exists); `/context` confirms what loaded; `/doctor` proposes cuts for content derivable from the codebase; `claudeMdExcludes` skips irrelevant ancestor files [1][2].
- **Auto memory** is a second, Claude-written layer: notes from your corrections, loaded every session (first 200 lines or 25 KB). Subagents can have their own persistent memory via `memory: user|project|local` in their frontmatter (`.claude/agent-memory/<name>/MEMORY.md` for project scope, version-controlled) [1][3].
- **AGENTS.md** is read as project instructions only when no `CLAUDE.md` exists in or above the cwd; a `CLAUDE.md` that imports `@AGENTS.md` lets one file serve other coding agents too [1].
- **`CLAUDE.local.md` across worktrees** only exists in the worktree where you created it; the docs recommend importing a home-directory file instead for personal instructions that should follow every worktree [1].
- **ADRs.** Nygard template = Title, Status, Context, Decision, Consequences; stored in `docs/decisions/` or `docs/adr/`, numbered sequentially, immutable (superseded, never edited); MADR is the common Markdown variant; adr-tools and log4brains exist but are unnecessary for a solo repo [4].
- **Skills vs CLAUDE.md.** Domain knowledge that is only sometimes relevant belongs in a skill (loaded on demand, description always in context), not in CLAUDE.md [2][5].

## What Relish should do with this (concrete: feature, article, data, policy, or process)
1. **Create `CLAUDE.md` at repo root** (proposal below, 62 lines). Commit it. Add `CLAUDE.local.md` and `.claude/settings.local.json` to `.gitignore` (Claude Code auto-adds the latter to git excludes only when it writes the file itself) [6].
2. **Create `.claude/rules/`** with two path-scoped files so the main file stays short: `content.md` (`paths: ["src/content/**", "src/config/**"]` — citation rules, voice, no-fabrication) and `design.md` (`paths: ["src/**/*.css", "src/tweaks-panel.jsx"]` — tokens, tweaks-panel conventions).
3. **Create `docs/decisions/`** with ADR-0001 (Vite+React SPA on Cloudflare Pages, no CMS yet), ADR-0002 (root-level legacy files are archived, `src/` is canonical), ADR-0003 (content lives in typed JS/MDX modules with a `citations[]` array, not in JSX strings). Each ADR ≤ 40 lines.
4. **Create `docs/prompts.md`** as the living archive (schema below). A `Stop` hook (see hooks file) appends a one-line entry per session automatically; Amit edits status/outcome by hand.
5. **Monthly rot ritual (15 min):** run `/doctor`, diff `CLAUDE.md` against reality, mark ADRs superseded, bump `last-verified` in rules. A CI step greps every backticked path in `CLAUDE.md` and fails if it does not exist.
6. **User-level file:** move the OneDrive/compute notes that are already in `~/.claude/CLAUDE.md` out of the project's way; nothing there is Relish-specific, so the project file should not repeat it.

## Adjacent-field connections (what other domain does this touch?)
- **04-content-editorial:** the `.claude/rules/content.md` file *is* the style guide; editorial policy and CLAUDE.md must be the same text or they will drift.
- **07-platform-analytics-tech:** ADR-0003 (content model) is the precondition for a CMS/MDX migration.
- **Library science / records management:** ADR immutability mirrors archival "append, never overwrite" practice; prompts.md is a lab notebook, which is why it needs dates and outcomes, not just prompts.

## Open questions / what we could not verify
- Whether `/init`'s multi-phase flow (`CLAUDE_CODE_NEW_INIT=1`) produces a better starter for a content-heavy repo than a hand-written file; untested here.
- Auto memory location on disk is described as project-scoped in the docs but the exact path was not quoted in the portion fetched; treat `~/.claude/projects/<project>/` as the likely home and confirm with `/memory`.
- Whether a `.claude/rules/` file with `paths:` fires when content lives in `.js` config modules (it should, globs are path-based) — verify after creating it.

## Proposed `CLAUDE.md` for Relish (exact text)
```markdown
# Relish — evidence-first nutrition library (Vite + React SPA on Cloudflare Pages)

## Commands
- `npm run dev` (Vite dev server) · `npm run build` (outputs `dist/`) · `npm run preview`
- After tooling lands: `npm run lint`, `npm test` (Vitest), `npm run e2e` (Playwright), `npm run check:citations`
- Production deploys automatically from `main` on Cloudflare Pages; every other branch gets a preview URL.

## Layout (canonical = `src/`)
- Routes in `src/App.jsx`: `/`, `/article`, `/creator`, `/lean`, `/strength`, `/longevity`.
- Goal-track pages are data-driven: `src/goal.jsx` renders `src/config/{lean,strength,longevity}.js`.
- Root-level `*.jsx` and `Relish - *.html` are legacy Claude Design exports. Do not edit them; see ADR-0002.
- `src/main.jsx` imports the root-level `*.css` files. They are live until ADR-0002's move into `src/styles/` is done.

## Non-negotiables (health content)
- Never invent a citation. Every health claim needs a PMID or DOI that resolved this session (run `/evidence-check`).
- Never ship placeholder facts ("438 articles", fake testimonials, invented credentials). A hook blocks commits containing them.
- Voice: "advice from your older sister, the one who reads." Warm, specific, no hype, no supplements sold.
- Every article carries `lastReviewed`, `reviewedBy`, and an evidence grade (1–5). Sponsored content is labeled.
- Do not give individualized medical advice in copy or chatbot answers; redirect to a clinician for pregnancy, eating disorders, diabetes/medication, minors.

## Workflow
- One task per session. Start with `git status`; read `docs/prompts.md` tail for last session's state.
- Use plan mode for anything touching more than two files or any content model change.
- Small conventional commits (`feat:`, `fix:`, `content:`, `chore:`). Branch per feature; PR to `main`; preview URL in PR body.
- Run the tests you touched, not the whole suite, while iterating; run everything before commit.
- Prefer editing an existing component over adding a new one. No new dependencies without an ADR line.
- When compacting, preserve: list of modified files, the current task, and any citation IDs verified this session.

## Memory
- Decisions: `docs/decisions/NNNN-*.md` (ADRs; supersede, never edit).
- Session log: `docs/prompts.md` (objective · date · status · outcome · links). Append; don't rewrite history.
- Path-scoped rules: `.claude/rules/content.md`, `.claude/rules/design.md`.

## Gotchas
- Windows host: PowerShell 5.1 is primary; hooks must use `powershell.exe -NoProfile -ExecutionPolicy Bypass -File` or Git Bash.
- `.idea/` is PyCharm noise — ignored, never committed.
- Fonts load from Google Fonts in `index.html`; do not inline them.
```

## Proposed ADR example — `docs/decisions/0002-archive-root-level-legacy-exports.md`
```markdown
# 0002 — Archive root-level legacy exports; `src/` is the only source tree
Status: Accepted · Date: 2026-09-23 · Supersedes: — · last-verified: 2026-09-23

## Context
The repo root contains `app.jsx`, `article.jsx`, `creator.jsx`, `goal.jsx`, `home-part1.jsx`, `home-part2.jsx`,
`logo.jsx`, `tweaks-panel.jsx` and six `Relish - *.html` files exported from Claude Design (Babel-standalone).
`src/` holds the Vite build's real modules. `src/main.jsx` still imports the root-level CSS files.

## Decision
Move `styles.css logo.css sections.css article.css creator.css goal.css` to `src/styles/` and update `src/main.jsx`.
Move the legacy `.jsx`/`.html`/`uploads/` into `legacy/` (or delete after tagging `v0-design-export`).
`src/` is canonical; nothing outside `src/`, `public/`, `index.html` is built.

## Consequences
+ One source of truth; lint/tests cover everything that ships.
+ Claude stops reading duplicate files (context savings every session).
− Claude Design re-exports must be diffed into `src/` by hand (or via `/design-tweak`).
```

## Proposed `docs/prompts.md` schema (living archive)
```markdown
# Relish prompt & session log
Newest first. One entry per session or per major prompt. Status ∈ {planned, in-progress, done, abandoned, superseded}.

| date | objective (1 line) | status | outcome / what shipped | links (commit · PR · ADR · file) | last-verified |
|------|--------------------|--------|-------------------------|----------------------------------|---------------|
| 2026-09-23 | Stand up .claude/ skeleton, CLAUDE.md, ADR-0001..3 | done | skeleton committed; hooks pending Prettier install | `abc1234` · ADR-0001 | 2026-09-23 |

## Reusable prompts (copy verbatim)
### new-article kickoff
"Scaffold an article on <topic> with /new-article. Claims must each carry a PMID; run /evidence-check before showing me prose."
```
Rot control: entries older than 90 days with status `planned` are auto-flagged by the index script (see queen README); a `Stop` hook appends the session line so the table never depends on memory.

## Sources
[1] How Claude remembers your project (CLAUDE.md, rules, imports, auto memory) — https://code.claude.com/docs/en/memory — (2026, docs)
[2] Best practices for Claude Code — https://code.claude.com/docs/en/best-practices — (2026, docs)
[3] Create custom subagents (memory field) — https://code.claude.com/docs/en/sub-agents — (2026, docs)
[4] Architectural Decision Records — https://adr.github.io/ — (ongoing, docs)
[5] Extend Claude with skills — https://code.claude.com/docs/en/skills — (2026, docs)
[6] Settings files and precedence — https://code.claude.com/docs/en/settings — (2026, docs)
[7] Run parallel sessions with worktrees (CLAUDE.local.md note) — https://code.claude.com/docs/en/worktrees — (2026, docs)
