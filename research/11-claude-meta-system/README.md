# The meta-system: developing Relish with Claude
**Queen:** 11-claude-meta-system · **Workers:** 6 (briefs executed by the queen — subagent pool was saturated, see Gaps) · **Raw files:** 6

## Why this domain matters for Relish (3 sentences)
Relish is being built by one person and one coding agent, so the *process* is the team: what Claude remembers, what it is forbidden to do, what it can run to check itself, and what runs while Amit sleeps. The repo today has no `CLAUDE.md`, no `.claude/`, no lint, no tests, no CI, and a root directory that mixes live CSS with dead design exports — every session currently starts from zero and ends with no record. A health site whose whole promise is "everything cited" cannot rely on an LLM's memory of citations; it needs the citation check to be a script the agent must run, which is a meta-system problem before it is a content problem.

## The map (a tree: base → meta → double-meta → triple-meta topics, with file links)
```
base      — the repo as it is: Vite+React SPA, Cloudflare Pages, hardcoded JSX, legacy root files
├─ meta   — how Claude is told things and held to them
│   ├─ raw/claude-md-and-repo-memory-design.md      CLAUDE.md hierarchy, rules/, imports, ADRs, prompts.md, rot control
│   ├─ raw/skills-to-author-for-relish.md           SKILL.md format; 8-skill catalog; drafts for /evidence-check, /new-article, /deploy-check
│   ├─ raw/hooks-agents-workflows-and-automation.md hooks as interlocks; 3 subagents; routines; MCP map
│   └─ raw/dev-loop-and-quality-gates.md            the sitting-down ritual; worktrees; Vitest/Playwright/axe/lychee; CI; cleanup
├─ double-meta — the incentives and risks around AI-written health content
│   └─ raw/content-ops-with-claude.md               fabrication rates; verification loop; review states; Art.50/FTC/WHO/Google; evals; cost
└─ triple-meta — what other fields teach the loop, including this research system
    └─ raw/multi-agent-research-system-itself.md    orchestrator–worker evidence; novelty search/MAP-Elites; index script; /research-sweep
```

## Top 10 takeaways (each one line, each linked to a raw file)
1. CLAUDE.md is advisory and should stay under ~200 lines; anything that must happen every time belongs in a hook, not a sentence — [claude-md](raw/claude-md-and-repo-memory-design.md), [hooks](raw/hooks-agents-workflows-and-automation.md).
2. Three memory artifacts with different decay rates: `CLAUDE.md` (rules), `docs/decisions/` ADRs (immutable), `docs/prompts.md` (session log appended by a Stop hook) — [claude-md](raw/claude-md-and-repo-memory-design.md).
3. `/evidence-check` is the keystone skill: PubMed E-utilities and Crossref both resolve IDs deterministically (verified live today), so "no URL without fetch" can be enforced, not requested — [skills](raw/skills-to-author-for-relish.md).
4. Fabricated references are the default LLM failure (18–55% in 2023 studies); the fix is procedural (resolve → read → quote span → grade → independent audit → human), never trust — [content-ops](raw/content-ops-with-claude.md).
5. Irreversible actions (git push, newsletter send) get PreToolUse interlocks: placeholder-text grep, build stamp, dated approval file — [hooks](raw/hooks-agents-workflows-and-automation.md).
6. A fresh-context reviewer subagent (`article-reviewer`, `evidence-auditor`, `design-critic`) is Anthropic's own recommended "adversarial review step" — [hooks](raw/hooks-agents-workflows-and-automation.md).
7. Cloudflare Pages already gives `<branch>.<project>.pages.dev` previews, so trunk-based short branches + PR-even-when-solo + one GitHub Actions workflow is the whole release process — [dev-loop](raw/dev-loop-and-quality-gates.md).
8. The legacy cleanup is one PR: move six root CSS files into `src/styles/`, fix six imports in `src/main.jsx`, tag `v0-design-export`, remove the rest — [dev-loop](raw/dev-loop-and-quality-gates.md).
9. EU AI Act Art. 50 (from 2 Aug 2026), Google's "How was this made?" and the FTC's expert-endorsement rules all point to one `/how-we-write` disclosure page and `reviewedBy: null` until a real credentialed reviewer exists — [content-ops](raw/content-ops-with-claude.md).
10. This research system converges on the obvious; borrow quality-diversity (wildcard workers, novelty score, empty-cell quotas, devil's-advocate files) and sequence queens in waves because the subagent cap is 20 — [meta-research](raw/multi-agent-research-system-itself.md).

## (a) "Sitting down to develop Relish" — the one-page ritual
**Before (mise en place, 5 min).** `git pull --ff-only`; `npm ci` if the lockfile moved; read the last three rows of `docs/prompts.md`; choose *one* objective and write it as a sentence with a verifiable end ("`/lean` renders the new step 04 and the Playwright smoke passes"). Open Claude Code in the repo; the `SessionStart` hook prints git status, open ADRs, and last sessions.
**Decide the mode (1 min).** Diff describable in one sentence → do it directly. Touches > 2 files, a content model, or unfamiliar code → `Shift+Tab` into plan mode, ask for a plan, `Ctrl+G` to edit it, approve. Large feature → "interview me with AskUserQuestion, write SPEC.md", then a fresh session to build.
**Branch (30 s).** `git switch -c feat/<slug>` or, for a parallel second task, `claude --worktree <slug>`.
**Build with a check named first.** "Add the failing test / the screenshot comparison, then make it pass." Prefer editing existing components. Keep context clean: `/clear` between objectives, `/compact` with instructions when it fills, `/btw` for side questions, subagents for anything that reads many files.
**Content work is claim-first.** `/new-article` (or `/myth`) → claims → `/evidence-check` → prose → `article-reviewer` + `evidence-auditor` → `status: draft`. Humans alone set `expert-reviewed` and `published`.
**Gate (3 min).** `/deploy-check` runs lint, unit, build, Playwright + axe, links, citations, placeholder grep. Only then commit (conventional message) and push; the hook refuses a push without a fresh build stamp.
**Ship.** PR to `main` with the preview URL; CI repeats the gate; squash-merge; Pages deploys production.
**After (closing checklist, 2 min).** The `Stop` hook appends the session row to `docs/prompts.md`; fill in objective/outcome; if a decision was made, add an ADR; `/clear`.
**Weekly (15 min):** review routine PRs (newsletter draft, citation re-resolve, dependency bumps). **Monthly (30 min):** `/doctor` on CLAUDE.md, prune rules, `/research-sweep --dry-run`, rotate the red-team set.

## (b) Proposed `.claude/` and repo skeleton
```
CLAUDE.md                                   # 62 lines, text in raw/claude-md-and-repo-memory-design.md
CLAUDE.local.md                             # gitignored personal notes
.claude/
  settings.json                             # permissions allow/deny + 5 hooks (text in raw/hooks-...)
  settings.local.json                       # gitignored
  rules/
    content.md                              # paths: src/content/**, src/config/**  — voice, citations, safety
    design.md                               # paths: src/**/*.css, src/tweaks-panel.jsx — tokens, tweaks conventions
  hooks/
    session-start.sh  block-placeholders.sh  require-build.sh  require-approval.sh  append-session-log.sh
    (PowerShell twins *.ps1 if Git Bash is unavailable)
  skills/
    evidence-check/   SKILL.md  scripts/resolve.mjs  references/grading.md  references/citation-schema.json
    new-article/      SKILL.md  assets/article.template.js  references/voice-examples.md
    deploy-check/     SKILL.md
    relish-style/     SKILL.md (user-invocable: false)  references/checklist.md
    myth/  recipe/  newsletter-send/  design-tweak/  research-queen/  research-sweep/   (phase 2)
  agents/
    article-reviewer.md  evidence-auditor.md  design-critic.md
  agent-memory/evidence-auditor/MEMORY.md   # memory: project
  workflows/                                # saved dynamic workflows (e.g. monthly sweep), phase 2
  approvals/                                # newsletter-<date>.approved (gitignored except .gitkeep)
  state/                                    # last-good-build, citations cache (gitignored)
  loop.md                                   # default /loop prompt: tend the current PR
docs/
  decisions/0001-vite-react-pages.md  0002-archive-root-level-legacy-exports.md  0003-content-modules-with-citations.md
  prompts.md
  how-we-write.md                           # source for the /how-we-write disclosure page
scripts/
  check-citations.mjs  research-index.mjs
tests/
  setup.js  unit/routes.test.jsx  e2e/smoke.spec.js
evals/
  golden.yaml  redteam.yaml                 # promptfoo
.github/workflows/ci.yml   .github/dependabot.yml
eslint.config.js  .prettierrc  .editorconfig  playwright.config.js  .lycheeignore  .node-version  .worktreeinclude
research/INDEX.md  research/CHANGELOG.md  research/wildcards.txt   (generated / maintained by /research-sweep)
```

## (c) Feature / content / data proposals (table: proposal · type · effort S/M/L · needs-from-Amit · raw source)
| # | Proposal | Type | Effort | Needs from Amit | Raw source |
|---|---|---|---|---|---|
| 1 | Commit `CLAUDE.md` + `.claude/rules/` + `.gitignore` update | process | S | decision: accept the 62-line draft | claude-md |
| 2 | ADR-0001..0003 + `docs/prompts.md` with Stop-hook auto-append | process | S | nothing | claude-md, hooks |
| 3 | Legacy cleanup PR (CSS → `src/styles/`, tag `v0-design-export`, remove root exports) | code | S | decision: delete vs `legacy/` | dev-loop |
| 4 | Tooling PR: ESLint 9 + Prettier + Vitest + Playwright/axe + lychee + `check-citations.mjs` + CI | code | M | GitHub Actions secrets `NCBI_API_KEY` (optional), `RELISH_CONTACT_EMAIL` | dev-loop |
| 5 | `.claude/settings.json` with 5 hooks + permission allowlist | process | S | confirm Git Bash on PATH (else PowerShell twins) | hooks |
| 6 | `/evidence-check` skill + `resolve.mjs` | code | M | nothing (NCBI key optional) | skills |
| 7 | `/new-article` skill + content-module template (depends on ADR-0003) | code | M | decision on content model (JS modules now, MDX later) | skills, claude-md |
| 8 | `/deploy-check` skill | code | S | nothing | skills |
| 9 | Subagents `article-reviewer`, `evidence-auditor`, `design-critic` | process | S | nothing | hooks |
| 10 | `relish-style` background skill (style guide as code) | content | S | sign-off on voice checklist | content-ops |
| 11 | `/how-we-write` disclosure page + per-article AI line; `reviewedBy: null` until real reviewer | content/policy | S | decision; a real credentialed reviewer eventually | content-ops |
| 12 | Editorial states + Notion board sync (`/editorial-sync`) | process | M | Notion workspace already connected; decide if Notion or repo is source of truth | hooks, content-ops |
| 13 | Red-team set + promptfoo golden evals in CI | code | M | Anthropic Console API key with $100/mo cap as Actions secret | content-ops |
| 14 | Cost/routing policy: Haiku 4.5 judge, Sonnet 5 chatbot, Opus 5 drafting, caching, batch | policy | S | API key; accept or override the routing | content-ops |
| 15 | Cloud routines: weekly newsletter draft PR, weekly citation re-resolve, monthly `/research-sweep`, weekly dep bumps | automation | M | claude.ai Pro/Max login; install Claude GitHub App on `dshenoydev/relish`; prune connectors per routine | hooks |
| 16 | `/newsletter-send` with dry-run → approval file → send | code | M | email provider account + API key (or Gmail via connector) | skills, hooks |
| 17 | `research-index.mjs` + frontmatter v2 + `/research-sweep` skill | process | M | nothing | meta-research |
| 18 | Wildcard/devil's-advocate workers and wave-sequenced queens in PROTOCOL v2 | process | S | decision (king edits PROTOCOL.md) | meta-research |
| 19 | Cloudflare Access on preview URLs once real emails are collected | infra | S | Cloudflare dashboard toggle | dev-loop |
| 20 | Disable irrelevant connectors per project (`deniedMcpServers`: Vercel, HF, ChEMBL, Open Targets, bioRxiv, BioRender) | process | S | nothing | hooks |

## What craftsmanship, film pipelines and kitchen brigades teach an AI-assisted dev loop (meta)
- **Software craftsmanship** says the test is the spec and the commit is the unit of thought. Translated: the first prompt of every task names its check; the Stop hook makes "done" mean "the check passed"; ADRs replace the memory of why. The danger with an agent is not sloppiness but *fluency* — plausible code and plausible citations at speed — so craft here means slowing the irreversible steps (push, publish, send) with interlocks while leaving the reversible ones fast.
- **Film production** separates pre-production (script, shot list, schedule), production (shooting to the plan), and post (edit, colour, sound, picture lock). Relish's equivalents: plan mode + SPEC.md are pre-pro; the implementation session is a shooting day with a call sheet (`docs/prompts.md` row) and dailies (preview URL); `/deploy-check`, the reviewer subagents and the ADR are post; `main` is picture lock. The rule that matters is "no re-shoots after lock without a change order" — i.e., no content edits after `published` without re-running evidence-check and re-review.
- **The kitchen brigade** runs on *mise en place* (everything prepped before service) and an *expediter* who checks every plate against the ticket before it leaves the pass. The `SessionStart` hook is the prep list; skills are station recipes written down so any cook (any session, any model) produces the same plate; the `PreToolUse` guards and `/deploy-check` are the expediter. Stations do not improvise the menu — Claude does not invent a citation or a testimonial to fill a plate; if the ingredient is missing, the dish is 86'd (`UNRESOLVED`).

## Serendipity log (unexpected connections found; what the king should send someone to chase)
- **MAP-Elites as a content calendar.** Treat (goal-track × life-stage × cuisine) as a grid and commission empty cells; the same index script that scores research novelty can score content coverage. Chase: Queen 04 or 05.
- **Routines carry Amit's identity.** Anything a routine does through GitHub/Gmail "appears as you"; that is a governance question (who signed the newsletter?) worth a line in Queen 10's legal file.
- **The subagent cap (20) is a research-design constraint, not a footnote.** The king should sequence queens; a cheap improvement to PROTOCOL.md.
- **Art. 50's editorial-control exemption** makes the *human review state machine* a legal artifact, not just an editorial nicety — Queen 10 should look.
- **`/deep-research` already implements adversarial claim voting.** The research tree could use it as its verification tier instead of writing one.
- **Prompt caching economics favour one model per route** — which conflicts with the "cheap model for the judge" instinct in Queen 07's chatbot plans; someone should cost both.

## Gaps (what we did not get to)
- All six briefs were executed by the queen after every `Agent` spawn failed on the 20-subagent cap ("do not retry"); breadth is therefore narrower than six independent workers would have produced, and the self-critique in raw/multi-agent-research-system-itself.md notes this.
- NCBI's E-utilities documentation and one Nature article were blocked (CAPTCHA / cookie redirect); endpoints were verified by live calls instead, and fabrication percentages come from search summaries — confidence marked `medium` where relevant.
- No hook or skill was actually installed or exercised in the repo (protocol forbids writing outside this folder); the Windows shell behaviour of `"shell": "bash"` is untested.
- Not covered: `/myth`, `/recipe`, `/design-tweak` SKILL.md drafts; Playwright screenshot baselines on Windows; a concrete promptfoo config; Claude Agent SDK vs `claude -p` for a future server-side chatbot.
