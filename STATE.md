# STATE: "Let's go" plan tools (branch plan/worker)

Last updated: 2026-12-26 (UTC). Worktree: D:\scratch\relish-plan\wt, branch plan/worker, from v2/clean (8bce8b5).
Nothing pushed. No v2 deploy. No preview deploy yet (see Decisions for Diya).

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
- Sweep 390 px: 906 of 906 steps open their tool cleanly after the choose fix (18 choose steps had no option list and rendered empty; now show the typed box).
- Walk 1280 px: 18 shots, no fails. Walk 360 px: passes on rerun (first run failed once on a fixed 350 ms wait for the lazy sheet; timing flake, not layout).
- Walk 390 px: passed earlier.
- Page gate on /articles/back-on-track: FAIL on existing article copy (headings over 18 words, one paragraph of 82 words). Not caused by the new tools; not edited (copy is Diya's).
- Not done: independent read of step types by a second reader (its agent hit the 5-hour limit; output not produced); screenshots reviewed by someone who did not build this.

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
