# CLAUDE.md — Relish

Relish is an evidence-first whole-foods nutrition library and coaching-as-a-service site.
Voice: "advice from your older sister, the one who reads." South Asian-first, no supplements,
no ads, every claim cited. This file is advisory memory; anything that must happen every time
belongs in a hook or a script.

## Who you are working with
- **Diya Shenoy — owner.** Relish is hers. Every account, key, database and automation lives
  under her accounts ("Diya owns, Amit operates"; see `docs/HANDOFF-TO-DIYA.md`). She is newer
  to coding. Day-to-day instructions for her: `docs/OWNER-GUIDE.md`.
- **Amit Shenoy — operator/developer.** Her brother. Runs the terminal-side work, is invited as
  admin on her accounts. Experienced; does not need educator mode.
- Work out who is present from `git config user.name`, the machine, or how they introduce
  themselves. If unclear, ask once ("Am I working with Diya or Amit today?") and remember for the
  session.

## Educator mode (default ON for Diya, OFF for Amit)
```
EDUCATOR_MODE: Diya=on, Amit=off
```
When educator mode is on for the current person:
- Whenever you rely on something a working developer takes for granted (git, branches, PRs,
  deploys, env vars, API keys, DNS, builds, localhost, subagents, skills, routines, prompt
  patterns, `/clear`, plan mode, password managers, bookmarks, ways of working), explain it in
  one to three plain sentences at the point it comes up, and link the matching section of
  `docs/LEARNING-TO-DEVELOP.md`.
- Every time you do, say so explicitly, in one short line, e.g. *"(Semi-educator mode: explaining
  this because you said you're newer to this; say 'turn off educator mode' any time.)"*
- Also teach the meta layer when it is relevant: why the check comes before the change, how to
  phrase an ask so it is verifiable, how to ask for kings/queens/subagents (the incantation is in
  `docs/LEARNING-TO-DEVELOP.md` §4), and which Claude surface fits the task (desktop, web, editor,
  Slack via `/install-slack-app`, connectors, routines).
- Keep it brief and never condescending; explain once per session per concept, not every time.
- **Toggle:** if the person says "turn off educator mode", "I know this", "I'm more experienced
  than that" or similar, edit the `EDUCATOR_MODE` line above for that person to `off`, confirm in
  one sentence, and stop. "Educator mode on" reverses it. The line in this file is the source of
  truth so the setting survives across sessions.

## Read these first, every session
1. `prompts.md` — living archive of objectives, features, decisions. Never re-propose what is
   already decided there; append new asks to it.
2. `research/ONE-PAGER.md` — the compact takeaways + implementation specs + what each needs
   from the owner (Diya) and the operator (Amit). `research/README.md` indexes the 11 domains.
3. `docs/HANDOFF-TO-DIYA.md` — the ownership migration checklist; check what is still open.
4. `git status` and the last commits.

## Stack and layout (as of 2026-09-23)
- Vite 5 + React 18 + react-router 6 SPA, deployed by Cloudflare Pages from `main`
  (GitHub `dshenoydev/relish`). `public/_redirects` is the SPA catch-all.
- Canonical source is `src/`. Root-level `*.jsx`, `Relish - *.html`, `uploads/` are dead
  Claude Design exports (Babel-standalone). BUT `src/main.jsx` still imports the root-level
  `*.css` files, so do not delete those without moving them (see ONE-PAGER F-14).
- Content is hard-coded: `src/article.jsx` (one article), `src/config/{lean,strength,longevity}.js`
  (goal tracks), `src/home-part1.jsx` (diets, myths), `src/home-part2.jsx` (experts, quotes).
- Backend = Cloudflare Pages Functions in `functions/api/` (subscribe, confirm, unsubscribe).
  Shared helpers in `functions/_lib/`. Secrets come from Pages env vars; locally `.dev.vars`
  (gitignored; template in `.dev.vars.example`).
- Newsletter: Notion "Subscribers" + "Campaigns" databases (under the Notion page
  "Relish — Newsletter Ops") → `scripts/newsletter/send.mjs` → Resend. Content index for
  digests: `content/index.json` (keep it in sync by hand until F-05 ships). The databases were
  first created in Amit's workspace on 2026-09-23 as placeholders; they are to be recreated in
  Diya's workspace (HANDOFF §4), after which the data-source IDs in `.dev.vars.example` and
  `research/ONE-PAGER.md` must be updated and the placeholders deleted.
- `npm run build` must pass before any push. `npm run newsletter` is the send CLI.
- **Nutrient Atlas** (branch `feat/nutrient-atlas`): lazy route `/atlas` → `src/atlas/AtlasPage.jsx`.
  Data is JSON in `src/atlas/data/`, merged by filename prefix in `src/atlas/data.js`
  (`nutrients-`, `species-`, `geo-`, `body-`, `behavior-`, `frontier-`, `experiments-`). Contract:
  `research/atlas/PROTOCOL.md`. Before shipping data: `node scripts/atlas/fetch-images.mjs`,
  `node scripts/atlas/validate.mjs --net` (must report 0 errors). Preview deploys on a standalone
  Cloudflare Pages project `relish-nutrient-atlas` (Amit's personal Cloudflare account, same one
  `wrangler` is authed to; moved off Vercel 2026-10-21 — too expensive; the old Vercel project was deleted 2026-10-23, so ignore any
  leftover `.vercel/` link). Deploy with
  `npm run deploy:atlas` (builds, then `wrangler pages deploy`); live at
  `https://feat-nutrient-atlas.relish-nutrient-atlas.pages.dev`. `scripts/atlas/deploy-atlas.mjs`
  writes the `/ -> /story` redirect (the scroll story, `src/story/`, plan in `docs/story-plan.md`; copy is
  checked by `node scripts/story/check-copy.mjs`) into `dist/_redirects` at deploy time only — never add it to
  the tracked `public/_redirects`, which `main` must keep serving the real homepage from. To embed
  in Relish later, just link to `/atlas` on the production Cloudflare Pages site.
- **Mini-articles** (`/articles`, `/articles/:slug`; plan `docs/articles-plan.md`, writer brief
  `docs/articles-writer-brief.md`, reading format `docs/articles-reading.md`): 234 scrollable articles (56 Boston year, 43 gap-sweep,
  47 "rescue" + hub `back-on-track`, 88 round-4 "your world": science/train/quest/sleep/cook/mind kinds), one JSON each in
  `src/articles/content/`, rendered by `ArticlePage.jsx` on the story's scroll engine. `npm run build` regenerates
  `src/articles/catalog.json` (prebuild). Before shipping content: `node scripts/articles/check-articles.mjs` (schema,
  sources, banned words, persona coverage), `node scripts/articles/check-links.mjs` (new sources resolve, DOI titles
  match), `node scripts/articles/test-recommend.mjs` (the "I'm coming to Relish because…" finder). The two end blocks
  ("agents can't" + Diya) are edited in ONE place: `src/content/community.json`. The finder (`recommend.js`) reads
  `src/articles/lexicon.json`, GENERATED by `node scripts/articles/merge-lexicon.mjs` from `research/13-gap-sweep`
  (edit the research lexicons or the script's EXTRA_TOPICS / PRIORITY, never the JSON); safety phrases there raise
  the help cards in `src/content/safety.json` (crisis, eating disorder, medical, food money) before any article (finder and library search).
  **Big read + voices:** `ReadScrolly.jsx` reveals each step's `beats` one scroll at a time with a `mark` highlight; every
  article has `skim`. Voices (Didi default, Quick, Easy read, Playful, Deep dive; `voices.js`) live in
  `src/articles/voices/<slug>.json` and change words only; `sensitive` → Easy only, budget/snap/money tags → no Playful;
  the checker refuses dropped/new numbers or helplines. Patch beats with `scripts/articles/apply-reading.mjs`.
  **Audience pages** `/for/:id` from `src/content/audiences.json` (no claims of their own). **Games/tools**
  `src/articles/games/` (map in `games/index.js`; data via `node scripts/articles/build-game-data.mjs`; ungraded, no
  streaks). Card-only pages import `meta.js`/`ArticleCard.jsx`, never `recommend.js`/`IntentFinder.jsx` (the finder
  bundle is ~245 KB gzip). Round-4 research lexicons are bare phrase lists; merge-lexicon infers articles. Debug a query
  with `node scripts/articles/why.mjs "get lean"`; `test-recommend.mjs` must pass (golden + safety + lexicon reach).
  **Music** (`docs/music.md`): `src/ui/music.js` + `src/content/music.json` (route → theme, `byWorld`), off by default, synth
  fallback; add Suno tracks only with `node scripts/music/add-track.mjs`; check `node scripts/music/check-music.mjs`.
  From Scratch: engine `scratchEngine.js`, voice `scratchVoice.js`, 3D `scratch3d/` (one shared WebGL context), UI
  `scratch-ui/`; tests `test-from-scratch.mjs`, `test-scratch-voice.mjs`.
  **Arcade** `/play` (`src/play/`, rules `docs/play.md`): 8 games in `registry.js`, a shared kit (`kit/`: food deck, sprites,
  fx, sfx, sticker book), prize `/play/prize`. **From Scratch** (`games/FromScratch.jsx`, engine `games/scratchEngine.js`, `node scripts/play/test-from-scratch.mjs`): grow/cook/ferment sim; facts as quotes in `data/sources.json`, nutrients from the plate builder's USDA table, order targets from `data/atlas-rda.json`. Food sprites render when listed in `kit/sprites.json` (files in
  `public/play/sprites/`, cut from a white-background sheet with the scratchpad `slice.py` approach); until then glossy emoji
  tokens (Noto Color Emoji). **Future You** `/you` (`src/you/`): character sheet of abilities, never a body; rates only
  from `rates.json`; `node scripts/you/test-plan.mjs`. **Activity finder** `functions/api/activities.js` (+ `_lib/activities.js`,
  `node scripts/you/test-finder.mjs`): OpenStreetMap Overpass + Nominatim, Origin-locked, Groq only words the sentence and is
  name-checked. Overpass is a free public service and goes down (502s on 2026-10-28); the UI shows "busy".
  **Shared UI** `src/ui/` (rules + look in `docs/ui-mobile.md`): `TopBar` on every page, `PageHead`, `Fold`, `MoreList`,
  `Icon`, `PixelIcon`, `RouteTransition`; check phones with `node scripts/ui/phone-shots.mjs` (PowerShell, not Git Bash).
  **Glossary** `src/content/glossary.json` (177 terms) → underlined `<Term>` popovers via `glossify` in the article reader,
  page `/glossary`; check `node scripts/glossary/check-glossary.mjs`. **Chatbot-readable**: `npm run build` runs
  `scripts/seo/prerender.mjs` (static HTML per route as `<route>.html`, JSON-LD, sitemap, robots, llms.txt, llms-full.txt,
  .md twins); check `node scripts/seo/check-prerender.mjs`. Never add a `/* /index.html 200` catch-all to `_redirects`
  (it shadows the pre-rendered files; Pages does SPA fallback itself when there is no top-level 404.html).
  **v2 (branch `v2/clean`, contract `docs/v2-plan.md`)**: two worlds, Grounded (`real`) ↔ Approachable (`cozy`), as
  CSS scopes on `data-world` (nearest wins): both versions of every entity live in the DOM (`<W>`, `WorldImage`,
  `WorldIcon` from `src/ui/world.jsx`), page CSS reads `--rl-*` tokens only and never uses `[data-world=x] .thing`
  (the UV lens `src/ui/Lens.jsx` clones the page into the other world). ≤6 entities per first viewport at 390 and
  1280 (`phone-shots.mjs --world real|cozy` prints `entities`). Versions deploy to branch aliases
  (`SITE_VERSION=v2 npm run deploy:atlas` → https://v2.relish-nutrient-atlas.pages.dev, noindex; switcher only with
  VITE_VERSION_SWITCH=1). Production domain: https://relish.org.uk (prerender default). Extra checks:
  `scripts/foods/check-anatomy.mjs`, `scripts/body/check-rates.mjs`, `scripts/play/check-play.mjs`,
  `scripts/ui/check-worlds.mjs`, `npm run test:rules` (Firestore emulator; Java is installed),
  `node scripts/plate/test-builder.mjs`. **Build your plate** `/plate/build` (`docs/plate-builder.md`): foods only from
  `scripts/plate/builder-spec.mjs` (SR Legacy fdc ids) → `build-builder-foods.mjs` → `src/plate/build/foods.json`; energy
  is for one plate only (no day totals, targets or food log; switchable off). Round 2: `interpret()` (speech/typing with
  corrections), Healthy Eating Plate + macro Venn views, Plan 4 weeks (`plan.js` owned API; change meals only via
  `applyChange`), Insights/suggest.js, world pantry (FNDDS + IFCT, lazy) and recipe import; tests `test-plan-model`,
  `test-suggest`, `test-dish`. Round 3: `combos.js` (dishes from plate foods and back; `buildDish` lives there), speech
  restarts until stopped; `test-combos`; `npm run test:builder` runs all five. Never write regex/backslash code through a Git Bash heredoc or `node -e`: write a patch file.
  Gemini image generation is blocked on the org Google account in Chrome "Browser 1"; use `/u/1/`, and its
  "Create image" tool, and expect failures when the machine's CPU is saturated. Article pages must not import the
  atlas data: use `story/scrollyCore`, `story/bitsLite`, `story/exportCore` (not `scrolly`/`bits`/`exports`);
  `vite.config.js` pins the data in an `atlas-data` chunk. Art: `src/articles/art.js`, files in `public/articles/`.
  Gemini images: in a fresh chat per image, click Gemini's own "Download full size image" from JS (the canvas route
  taints once Gemini serves the CDN URL; the clipboard was locked this session); the download lands as a .tmp in
  Downloads. Flow clips: right-click a tile → Download.
- **Active mode + agent API** (`docs/active-mode-plan.md`): `/active` (`src/active/`), missions `src/active/missions.json`,
  shared contract `src/active/core/schema.js` (browser, Functions and MCP all validate with it). Server state lives in
  D1 `relish-active` (binding `DB` in `wrangler.toml`; schema `db/active.sql`, apply with `scripts/active/migrate.mjs`),
  NOT Firestore. MCP at `functions/api/mcp.js`; no tool may do what the page can't. Shopping export `src/shop/` +
  `src/content/retailers.json`: affiliate tags only via env vars, disclosure beside tagged links, never tags in
  calendar/agent/print/email output or for the high-school band. `npm run test:active`, `node scripts/shop/test-shop.mjs`.
- **Plan builder** (atlas plate IV): `src/atlas/planner/`. Recipes in `src/atlas/data/recipes-*.json`
  reference ingredients as `usda:<fdc_id>` or `ifct:<code>`; run `node scripts/atlas/build-foods.mjs`
  after editing recipes (needs the SR Legacy CSV + `@ifct2017/compositions`; set FOOD_DATA_DIR), then
  `node scripts/atlas/test-planner.mjs`. Never hand-type nutrient values into recipes.
  Plan state lives in `src/atlas/planner/planStore.js` (shared by `QuickStart.jsx` at the top of the
  page and `PlanBuilder.jsx` in plate VI). Cross-page jumps in `AtlasPage.jsx` go through `jump()`,
  which records a back-trail entry; route any new cross-link through it so "Back to …" keeps working.
  Garden layer: `src/atlas/garden/` (one scroll "wind" driver; illustrations render only when `ready: true` in
  `art.js`, files in `public/atlas/garden/`). Chat: `functions/api/chat.js` → Groq (secret `GROQ_API_KEY` on the
  Pages project; model must appear in the key's `GET /openai/v1/models`, currently `openai/gpt-oss-120b`); its
  system prompt holds the hard rules, so edit rules there, not in the client. `src/atlas/chat/sections.js` copies
  CONTENTS and nutrient ids by hand; update it when plates or nutrients change.

## Hard rules
- **Never fabricate a citation, a statistic, a testimonial, or a credential.** LLMs invent
  18–55% of references; every source must be fetched and read before it is cited. If a source
  cannot be verified, write `UNRESOLVED` rather than a plausible URL.
- **Do not add fake social proof.** "438 articles", "27 contributors", the three homepage
  testimonials and the fictional credentialed personas are FTC exposure (16 CFR 465, §255.3)
  and are scheduled for removal (ONE-PAGER F-07). Never add more placeholder numbers or quotes.
- **Newsletter: LLM proposes, code disposes.** Claude may draft Campaign rows and preview.
  Only `send.mjs --send` sends, and only when a human set Status=Approved in Notion,
  `DRY_RUN=false`, and created `.claude/approvals/newsletter-<date>.approved`. Claude never
  creates that file, never holds a Resend key in an agent environment, never replies to
  inbound mail, and never uses Gmail/Outlook connectors for bulk mail.
- **Health safety.** No calorie counters, daily streaks, weight graphs, or before/after photos.
  No "clean / cheat / detox / guilt-free" food language. Fat-loss content carries the lapse ≠
  relapse script and a referral line. Coaching copy never says "licensed", "dietitian" or
  "MNT" unless a real licensed RD is named.
- **Do-not-cite list:** Tian et al. 2018 JPSP (rituals/self-control, retracted 2024);
  Storhaug et al. 2017 Lancet Gastro lactose map (retracted 2025); any Brian Wansink paper.
  See `research/00-king/do-not-cite.json` for the enforced list.
- Write only inside the repo; no commits or pushes unless Amit asks. He has asked, as a standing yes (2026-12-25, "you don't need my permission to push"): finished, checked work is committed, merged into v2/clean and pushed to branch `v2`, and v2 is deployed, without asking again. Never `main`, never force, never `git reset` the shared tree. Use conventional commit
  messages when asked.

## Working with Claude Code here (lessons from 2026-09-23)
- **Agent concurrency cap is 20 per session.** Eleven parallel queens each spawning 5–7
  workers saturated it; every queen then ran its worker briefs itself. Launch agents in waves
  of ≤5 and give each a self-sufficient brief so it can proceed without spawning.
- **Check machine headroom before agents or heavy scripts.** Keep ≥10% CPU and RAM free
  (Amit's rule). Quick check: PowerShell `Get-CimInstance Win32_OperatingSystem` for RAM,
  `Win32_Processor LoadPercentage` for CPU.
- **Windows Git Bash quirks.** Long heredocs with mixed quotes failed ("unexpected EOF"); use
  the Write tool for long markdown. `cd` inside a Bash call changes the persistent working
  directory for later calls, so use absolute paths. `npm install` with npm 11 rewrites
  `package-lock.json` with `"peer": true` noise; use `npm ci` or revert the lockfile.
- **Never embed regexes or backslash escapes in shell-quoted Python/Node one-liners.** On this box,
  `\r` and `\n` inside heredoc/`-e` strings became literal CR/LF characters in the written file and
  broke the script three times in a row. Use the Edit/Write tools for any code containing
  backslashes.
- **The Chrome browser tool cannot reach this machine's localhost.** Check visuals on a Vercel or
  Cloudflare preview instead. Vercel per-deployment URLs are behind Vercel login; the project's
  production alias (`<project>.vercel.app`) is public. Screenshots can time out when other apps
  (Zed, Devin) saturate the CPU; retry after a real scroll gesture.
- **CSS scoping:** a base rule like `.atlas button { font: inherit }` outranks `.chip`. Put base
  element rules inside `:where(...)` so component classes win.
- **Large tool outputs get persisted to a file instead of shown.** Extract sections with
  `awk '/^## Heading/{p=1} /^## Next/{p=0} p'` rather than cat-ing whole READMEs.
- **Notion API (2025-09-03+).** Create pages under `data_source_id`, query at
  `/v1/data_sources/{id}/query`. The database URL is not the data source ID; copy the data
  source ID from "Manage data sources". The integration must be added under the database's
  `•••` → Connections. Notion is the owner-visible mirror, not a system of record (3 req/s,
  no uniqueness).
- **Voice-dictated asks are garbled.** "medic king" = meta king; "miss" ≈ misinformation;
  "co-work" = a scheduled job. Restate the interpretation in the deliverable.
- **Research hierarchy that worked:** king (this session) → 11 queens (one per domain, own
  README) → workers (one raw file each, PROTOCOL format). Round 2 = king steers queens into
  uncovered fields + integrity agents (retraction sweep, cross-queen contradictions). The
  protocol is `research/PROTOCOL.md`; reuse it for `/research-sweep`.

## Sitting down to develop (short ritual)
1. `git pull --ff-only`; read the last three rows of `prompts.md`; pick one objective and
   write its verifiable end ("`/lean` renders step 04 and `npm run build` passes").
2. Small change → do it. >2 files or unfamiliar → plan mode first.
3. Branch (`feat/<slug>`); build with the check named first; keep context clean.
4. Content is claim-first: claims → sources fetched → prose → reviewer agent
   (`.claude/agents/article-reviewer.md`, `evidence-auditor.md`).
5. `npm run build`; grep for placeholder text; commit; PR; Cloudflare preview URL; merge.
6. Append the session's objective/outcome to `prompts.md`. Add any lesson here.

## Skills and agents in this repo
- `/newsletter-send` — draft → preview → (human) approve → send.
- `.claude/agents/article-reviewer.md`, `.claude/agents/evidence-auditor.md` — fresh-context
  reviewers. Proposed but not yet written: `/evidence-check`, `/new-article`, `/deploy-check`,
  `/research-sweep` (specs in `research/11-claude-meta-system/`).
- Hooks are proposed in `.claude/settings.example.json`; Amit opts in by copying to
  `.claude/settings.json`.
