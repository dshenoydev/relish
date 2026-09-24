---
title: Claude Code skills to author for Relish
queen: 11-claude-meta-system
worker: w2-skills
date: 2026-09-23
topic_tags: [skills, SKILL.md, slash-commands, evidence-check, pubmed, crossref, content-scaffold, deploy]
meta_level: meta
relish_relevance: high
confidence: high
sources_count: 8
---

## Summary (5 sentences max)
Skills are directories under `.claude/skills/<name>/SKILL.md` whose YAML frontmatter controls who may invoke them (`disable-model-invocation`, `user-invocable`), which tools are pre-approved (`allowed-tools`), whether they run in a forked subagent (`context: fork`, `agent`), and which shell runs their `` !`cmd` `` preamble (`shell: bash|powershell`) [1]. They have replaced `.claude/commands/` for new work because they support bundled files, dynamic context injection, and hooks [1]. For Relish the highest-value skills are the ones that encode *policy as procedure*: `/evidence-check` (turn a claim list into resolved PMIDs/DOIs via NCBI E-utilities and Crossref, both verified live during this research [4][5]), `/new-article` (scaffold with citation metadata and refuse to emit prose until the claims resolve), and `/deploy-check` (build, smoke, link and citation gates before pushing). The other five (`/myth`, `/recipe`, `/newsletter-send`, `/design-tweak`, `/research-queen`) are cheaper to add once the first three exist. Full SKILL.md drafts for the top three are below; each is under the spec's 500-line/5,000-token guidance [2].

## Key findings (bulleted, each with an inline source [n])
- **Locations and scope.** Personal `~/.claude/skills/`, project `.claude/skills/`, nested `<subdir>/.claude/skills/`, plugin `<plugin>/skills/`, plus `--add-dir` for one session. Directory name is the command name; `name` is only a display label [1].
- **Frontmatter that matters (exact field names):** `name`, `description` (+ `when_to_use`, combined truncation at 1,536 chars in listings), `argument-hint`, `arguments: [a, b]` (named `$a` substitution), `disable-model-invocation: true` (only the human can run it; also keeps it out of subagents and scheduled tasks), `user-invocable: false` (background knowledge Claude applies automatically), `allowed-tools` (turn-scoped pre-approval, e.g. `Bash(git add *)`), `disallowed-tools`, `model`, `effort`, `context: fork` + `agent`, `background`, `hooks`, `paths` (activate only for matching files), `shell`, `metadata` [1].
- **Behavior matrix.** Default = both human and Claude can invoke; `disable-model-invocation` = human-only and not in context until invoked; `user-invocable: false` = Claude-only, description always in context [1].
- **Dynamic context.** `` !`git diff HEAD` `` inline or a ```` ```! ```` multiline block runs before Claude sees the skill; 2-minute timeout; non-zero exit aborts the skill (grep/diff exit 1 is tolerated); disabled for skills synced from claude.ai [1].
- **Env vars usable inside skills:** `${CLAUDE_SKILL_DIR}`, `${CLAUDE_PROJECT_DIR}`, `${CLAUDE_SESSION_ID}`, `${CLAUDE_EFFORT}` — so a skill can call `${CLAUDE_SKILL_DIR}/scripts/resolve.mjs` and pre-approve exactly that path [1].
- **Spec constraints (Agent Skills, cross-vendor):** `name` ≤ 64 chars, lowercase/digits/hyphens, must match the directory; `description` ≤ 1,024 chars and should say *what* and *when*; recommended dirs `scripts/`, `references/`, `assets/`; progressive disclosure: metadata (~100 tokens) → body (< 5,000 tokens) → resources on demand; keep references one level deep [2].
- **Official best practices:** write standing instructions, not narration; put the key use case first in `description`; task skills with side effects get `disable-model-invocation: true`; grant tools per-skill rather than globally; test by running realistic prompts with the skill enabled vs disabled [1][3].
- **Relationship to subagents/workflows.** A skill with `context: fork` runs in an isolated subagent (choose `agent: Explore|Plan|general-purpose|<custom>`), which is the right shape for `/research-queen`; dynamic workflows (`.claude/workflows/*.js`) are the right shape when dozens of agents must be orchestrated by a script, e.g. a monthly research sweep [1][6].
- **Evidence APIs verified live (2026-09-23):** `GET https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi?db=pubmed&id=29497353&retmode=json` returned the Schoenfeld & Aragon 2018 record; `esearch.fcgi?db=pubmed&term=...&retmode=json` returned an `idlist`. NCBI's documentation page was behind a CAPTCHA during fetch, so parameter names below are from the live responses, not the doc text [4]. Crossref `GET https://api.crossref.org/works/{doi}?mailto=...` returned HTTP 200 with headers `x-rate-limit-limit: 10` / `x-rate-limit-interval: 1s`; `mailto` (or a `User-Agent` with an email) routes to the "polite pool"; `query.bibliographic` is the field for fuzzy citation lookup [5].

## What Relish should do with this (concrete: feature, article, data, policy, or process)
Prioritized catalog (effort S/M/L; needs-from-Amit):

| Skill | Trigger | Inputs | Steps | Outputs | Guardrails | Effort | Needs from Amit |
|---|---|---|---|---|---|---|---|
| `/evidence-check` | human or Claude, any time claims exist | file path or pasted claim list | extract claims → find/resolve PMID/DOI → fetch abstract → judge support → grade | `citations[]` JSON + report | no URL without fetch; unresolved = blocked | M | nothing (NCBI api_key optional, free) |
| `/new-article` | human only | slug, topic, reviewer | scaffold module → outline → claims → `/evidence-check` → prose → review state `draft` | `src/content/articles/<slug>.js` | refuses prose until all claims resolve | M | decision on content model (ADR-0003) |
| `/deploy-check` | human only | none | lint → test → build → preview → link check → citation check → axe | pass/fail summary | exit non-zero blocks push | S | GitHub Actions secrets only if run in CI |
| `/myth` | human | claim text | search → verdict (true/false/it-depends) → 2 citations → 90-word card | myth-card object | same as evidence-check | S | nothing |
| `/recipe` | human | dish, dietary flags | ingredients, macros (USDA FDC), steps, cultural note | recipe object | macros from USDA only | M | USDA FoodData Central key (free) |
| `/newsletter-send` | human only | issue markdown | render → dry-run to Amit's inbox → wait for approval file → send | send log | PreToolUse hook requires `.claude/approvals/<date>.approved` | M | email provider account + API key |
| `/design-tweak` | human | component, tweak | read tweaks-panel conventions → apply → screenshot | diff + screenshot | no new colors outside tokens | S | nothing |
| `/research-queen` | human | domain slug | spawn workers per PROTOCOL.md → write README | `research/<NN-slug>/` | writes only inside its folder | S | nothing |

Ordering rationale: `/evidence-check` is a dependency of three others and directly enforces the site's core promise; `/new-article` converts the hardcoded-JSX problem into a data-model habit; `/deploy-check` is the cheapest way to make "verify before ship" deterministic.

## Adjacent-field connections (what other domain does this touch?)
- **02-nutrition-science-data:** the evidence-grade rubric inside `/evidence-check` must match whatever grading Queen 02 proposes (GRADE-style vs Relish 1–5).
- **06-growth-email-community:** `/newsletter-send` is the first skill with an irreversible side effect; its approval-file pattern is reusable for any future "send/publish" action.
- **Aviation checklists:** `/deploy-check` is a read-do checklist; the value is that every item is run every time, not that any item is clever.

## Open questions / what we could not verify
- NCBI's official rate-limit statement (3 req/s without key, 10 with) could not be read because the docs page served a CAPTCHA; the numbers are widely published but should be confirmed at https://www.ncbi.nlm.nih.gov/books/NBK25497/ when reachable.
- Whether `allowed-tools` supports `WebFetch(domain:eutils.ncbi.nlm.nih.gov)` style entries inside a skill exactly as in settings permission rules; the docs show `Bash(...)` and bare tool names, so the drafts below use a script under `${CLAUDE_SKILL_DIR}` instead of relying on WebFetch.
- The skill `hooks` field's exact YAML shape for `Stop`-scoped hooks inside a skill was not exercised.

## Draft 1 — `.claude/skills/evidence-check/SKILL.md`
```markdown
---
name: evidence-check
description: Resolve every health claim to a real PMID or DOI, fetch the abstract, judge whether it supports the claim, and grade it. Use before any article, myth card, protocol step, or chatbot answer is shown to a human or committed.
argument-hint: [path-or-"paste"]
allowed-tools: Read, Grep, Bash(node ${CLAUDE_SKILL_DIR}/scripts/resolve.mjs *), Bash(git diff *)
shell: bash
---
# Evidence check

Target: $ARGUMENTS (a file path under `src/content/` or `src/config/`, or the word `paste` for claims in the conversation).

## Rules (non-negotiable)
- A citation exists only if `scripts/resolve.mjs` returned a record for it THIS run. Never write a PMID, DOI, author, year or title from memory.
- No URL may appear in output unless it was fetched and returned 200 in this run.
- If a claim cannot be resolved, output `UNRESOLVED` for it and stop the calling skill from emitting prose.

## Procedure
1. Extract claims: one line each, verbatim, with the sentence they came from. Skip opinions and voice.
2. For each claim without an ID, search: `node ${CLAUDE_SKILL_DIR}/scripts/resolve.mjs search "<3–6 key terms> meta-analysis OR randomized"` (PubMed esearch, retmax 5). Prefer meta-analyses, guidelines, then RCTs.
3. Resolve each candidate: `node ${CLAUDE_SKILL_DIR}/scripts/resolve.mjs pmid <id>` or `... doi <doi>` (esummary / Crossref `works/{doi}`). Read title, journal, year, abstract.
4. Judge support: quote the exact abstract span that supports the claim. Label `supports | partially | contradicts | unrelated`.
5. Grade (Relish 1–5): 5 = multiple meta-analyses/guidelines agree; 4 = one meta-analysis or several RCTs; 3 = single RCT or consistent cohorts; 2 = mechanistic/animal/small; 1 = expert opinion. Downgrade one level for inconsistency, indirect population, or imprecision (GRADE domains, see references/grading.md).
6. Emit a `citations` block in the file's schema (references/citation-schema.json) and a short report table: claim · id · verdict · grade · quoted span.

## Output contract
- Write nothing to disk except the `citations[]` array in the target file (ask before writing if the file has uncommitted changes: check `git diff --stat`).
- End with: `RESOLVED n/m · UNRESOLVED k · lowest grade g`.
```
Bundled files: `scripts/resolve.mjs` (Node 18+, `fetch`; `search|pmid|doi` subcommands; adds `&tool=relish&email=<env RELISH_CONTACT_EMAIL>` and optional `&api_key=$NCBI_API_KEY`; throttles to 3 req/s), `references/grading.md`, `references/citation-schema.json`.

## Draft 2 — `.claude/skills/new-article/SKILL.md`
```markdown
---
name: new-article
description: Scaffold a new Relish article as a content module with evidence metadata, then draft it claim-first. Human-invoked only.
disable-model-invocation: true
arguments: [slug, topic, reviewer]
allowed-tools: Read, Write, Edit, Glob, Skill, Bash(git status *), Bash(npm run check:citations *)
---
# New article: $topic → `src/content/articles/$slug.js`

## Context
!`git status --short`
!`ls src/content/articles 2>/dev/null || echo "(no articles dir yet — create it)"`

## Steps
1. Refuse if `$slug` exists or is not kebab-case. Refuse if `$reviewer` is not one of the contributors in `src/content/contributors.js`.
2. Copy `${CLAUDE_SKILL_DIR}/assets/article.template.js` to the target. Fill: `slug`, `title` (working), `dek`, `track` (lean|strength|longevity|foundations), `reviewedBy: "$reviewer"`, `lastReviewed: null`, `evidenceGrade: null`, `status: "draft"`, `aiAssisted: true`, `citations: []`.
3. Outline: 4–7 H2s. Under each, list the factual claims the section will make (no prose yet).
4. Invoke `/evidence-check $slug` on the claim list. If any claim is UNRESOLVED, rewrite or drop it and re-run. Do not write body prose before this passes.
5. Draft the body in the Relish voice (see `.claude/rules/content.md`): older-sister-who-reads, specific numbers with units, one myth addressed, one "what to actually do" box. Every factual sentence ends with `[n]` mapping to `citations[n]`.
6. Add `readMinutes` (words/220), a `keyTakeaways` array (3 items), and a `safetyNotes` array if the topic touches pregnancy, minors, eating disorders, diabetes, or medication interactions.
7. Run `npm run check:citations -- src/content/articles/$slug.js`. Show the diff. Do not commit; the human decides.

## Done when
`status: "draft"`, all `[n]` resolve, check passes, and the file renders on `/articles/$slug` in `npm run dev`.
```
Bundled: `assets/article.template.js`; `references/voice-examples.md` (3 good / 3 bad paragraphs).

## Draft 3 — `.claude/skills/deploy-check/SKILL.md`
```markdown
---
name: deploy-check
description: Pre-push gate for Relish — lint, unit tests, production build, Playwright smoke + axe, link check on dist/, citation check. Human-invoked; run before every push to main.
disable-model-invocation: true
allowed-tools: Bash(npm run *), Bash(npx playwright *), Bash(npx lychee *), Bash(git *), Read
---
# Deploy check

## State
!`git status --short && git log --oneline -3`

## Run in order; stop at the first failure and report the exact error
1. `npm run lint`
2. `npm test -- --run`
3. `npm run build` (must produce `dist/index.html`)
4. `npm run e2e` (Playwright: each route in `src/App.jsx` loads, no console errors, `AxeBuilder` reports zero violations at `wcag2a,wcag2aa`)
5. `npx lychee --no-progress --accept 200,206,429 'dist/**/*.html'` (external links) — 429s are tolerated, 404s are not
6. `npm run check:citations` (every PMID/DOI in `src/content/**` resolves; `lastReviewed` older than 180 days is a warning)
7. Grep the diff for placeholder text: `git diff origin/main -- src | grep -nE "438 articles|lorem|TODO-COPY|XXX"` — any hit fails the check.

## Report
A 7-row table (step · pass/fail · seconds · note). If all pass: "SAFE TO PUSH — preview will appear at `<branch>.relish.pages.dev`". Never push; the human pushes.
```

## Sources
[1] Extend Claude with skills (Claude Code skills reference) — https://code.claude.com/docs/en/skills — (2026, docs)
[2] Agent Skills specification — https://agentskills.io/specification — (2026, spec)
[3] Best practices for Claude Code — https://code.claude.com/docs/en/best-practices — (2026, docs)
[4] NCBI E-utilities, live calls to `esummary.fcgi` and `esearch.fcgi` on 2026-09-23 — https://eutils.ncbi.nlm.nih.gov/entrez/eutils/ — (2026, API; docs page https://www.ncbi.nlm.nih.gov/books/NBK25497/ was CAPTCHA-blocked during fetch)
[5] Crossref REST API documentation — https://github.com/CrossRef/rest-api-doc — (docs) and live call to https://api.crossref.org/works/10.1136/bjsports-2017-097608 on 2026-09-23 (HTTP 200, rate-limit headers observed)
[6] Orchestrate subagents at scale with dynamic workflows — https://code.claude.com/docs/en/workflows — (2026, docs)
[7] Create custom subagents — https://code.claude.com/docs/en/sub-agents — (2026, docs)
[8] GRADE handbook (certainty levels and domains) — https://gdt.gradepro.org/app/handbook/handbook.html — (guideline methodology)
