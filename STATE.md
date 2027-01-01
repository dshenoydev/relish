# STATE: "Let's go" plan tools (branch plan/worker)

Last updated: 2026-12-26 (UTC). Worktree: D:\scratch\relish-plan\wt, branch plan/worker.
Nothing pushed by this branch. No preview deploy from this branch (see Decisions for Diya).

## Latest round (2026-12-26, later)
- Merged v2/clean into plan/worker (`e66a13fb`). Conflicts in STATE.md and NOW.md were resolved by keeping this
  branch's own files; v2's STATE.md is not carried over.
- Checked-card match (`5ddbb3f8`): `scripts/articles/build-cards-bank.mjs <cardsDir>` builds a git-ignored bank
  (`src/articles/go/data/cards.json`) from the recipes session's five checked cards (boiled eggs, masala omelette,
  peanut-butter banana toast, biryani, rasam). Cards are labelled "read as digests" with their unverified count
  (2+2+3+4+2 = 13). A card wins only a tie with an equally good repository recipe. Tests in `test-go.mjs`.
- **Do NOT deploy a build made while `cards.json` exists**: the cards are unpublished and the repo is public.
  Delete the file (or rebuild without it) before any deploy, unless Diya approves publishing the cards.
- Re-sweep at 390 px: all 302 articles, 0 errors, after the preview server was restarted (it died mid-run once).
- Production build passes; the walk's talk-end shot only appears on preview builds (VITE_VERSION_SWITCH=1), as designed.

## What exists
- Plan steps: `scripts/articles/go-steps/*.jsonl` (typed by readers, 906 steps over all 302 articles). Built into
  `src/articles/go/data/steps.json` by `scripts/articles/build-go-data.mjs` (also in prebuild).
- Recipes: `src/atlas/data/recipes-*.json` (74) and foods (151) copied to `src/articles/go/data/` by the same script.
- UI: `src/articles/go/` (GoSheet, tools, Remind, Recipe, Sketch, StoreFinder, Talk, match, when, store, steps).
  Hooked into `src/articles/Arc.jsx` (plan list with "Let's go" button) and `src/articles/ArticlePage.jsx` (TalkEnd).
- Design: `docs/lets-go.md` (type table with step counts). Calendar: `docs/CALENDAR.md`. Recipe format: `docs/recipe-card-format.md`.

## How to run, verify
- Build data: `node scripts/articles/build-go-data.mjs` (`--table` prints counts). Must print 0 untyped.
- Unit tests: `npm run test:go` (prints "go: all passed").
- Preview server (port 4317, started by this session; stop by PID): `VITE_VERSION_SWITCH=1 npx vite build`, then `npx vite preview --port 4317`.
- Walks (headless Chrome): `node scripts/articles/go-walk.mjs --base http://localhost:4317 --width 360|390|1280`.
- Sweep of all 906 steps: `node scripts/articles/go-sweep.mjs --base http://localhost:4317 --width 390 --resume <file>`.
- Page gate: `node C:/Temp/tools/site-check/page-gate.mjs <url> <shots dir>`.

## Verification status
- test-go: passes. build-go-data: 906 typed, 0 untyped.
- Independent check (blind re-typing of every 4th step, 227 steps): agreed on 203 (89.4%). Seven corrections applied in
  `scripts/articles/go-steps/zz-fixes.jsonl` (commit 707b7dac). Two low-confidence items left as typed for a human read:
  farmers-market-season (step 1, SNAP/HIP line) and the-amylase-mirage (step 1). The other 679 steps were only scanned
  for six risks, not re-typed. Report: `work/typed/CHECK-REPORT.md` (outside the repo).
- Sweep 390 px after the corrections: 906 of 906 steps open their tool cleanly (run restarted after the preview server
  went down mid-run; 32 articles re-run; 302 of 302 articles with 0 errors in the final resume file).
- Walk 1280 px and 360 px: pass. Walk 390 px: pass (rerun after the preview restart).
- `npm run build` passes (prerender 368 pages). `node scripts/articles/check-articles.mjs`: 302 of 302 ok.
- Page gate on /articles/back-on-track: FAIL on existing article copy (headings over 18 words, one paragraph of 82 words). Not caused by the new tools; not edited (copy is Diya's).
- Not done: screenshots reviewed by someone who did not build this; the two low-confidence step types.

## Pick this up from nothing
1. `cd D:\scratch\relish-plan\wt` (on plan/worker). `npm ci` if node_modules is missing.
2. `node scripts/articles/build-go-data.mjs` then `npm run test:go`.
3. Open an article such as `/articles/back-on-track`; press "Let's go" on a plan step.

## Open decisions for Diya (owner)
- Talk with Diya: booking link is empty (`src/content/community.json`, `diya.booking`); preview shows a placeholder.
- Google Calendar sign-in: deferred. Needs Diya's Google Cloud project and Google review. Today: .ics and documented
  add-to-calendar links only. See docs/CALENDAR.md section 3.
- Store finder: map-search links only (OSM coverage is thin for South Asian grocers). Confirm that is acceptable.
- Instacart export: waits for a production retailer key (retailers.json).
- Recipe format: draft in docs/recipe-card-format.md; relish-recipes session not yet agreed.
- Preview link: not deployed. Needs Amit's yes for a noindex Cloudflare preview.

## Known gaps
- Handwriting recognition is not built; the typed line is what is matched.
- Choose steps with no option list show only the typed box (no cards).
- Safety steps have no tool, on purpose.

## In-place recipes (branch inplace/recipes, speed-up slice)
- Commit f3d12164: recipe names in articles open as a window on the article (ui/Windows.jsx), address ?open=<recipe id>;
  Back and Escape close it; deep links work; the allergen, safety, source and not-kitchen-tested lines are unchanged.
- The recipe bank (src/recipes/bank) is private and git-ignored, so a build without it shows no recipe links at all.
  Links list: C:/Temp/relish-inplace/article-recipe-links.tsv (109 links, 83 articles).
- Checked at 390 and 1280 px with a fixture recipe (removed afterwards): 14 of 14 window checks pass; page gate 10 of 10.
