## UPDATE 2026-12-19 night: search lines, article next step, workers
- LIVE v2: src/content/searchLines.json typed in FinderBox (test: scripts/articles/test-search-lines.mjs); src/articles/NextStep.jsx (localStorage relish.start.firstRead), below the care line.
- Workers relish-atlas (Atlas + competitors) and relish-intros (per-tab intros + tour): docs/worker-notes.md; I merge their commits and own the live v2 home.

## 2026-12-20 resume (after storage upgrade and zed-to-vscode move)
- Nothing of ours was running. Resumed and finished: three nutrient entries brought into line with full-text reviews (phosphorus "cannot cut" phytate; arachidonic acid milk level "debated" with the 2020 review cited; ergothioneine: red cells -> white cells and young red-cell precursors, arthritis link "did not replicate", Crohn's signal traced to IRF1). Live on v2 and og, checked at 390 px, 0 errors.
- Still open: a11y baseline fails on v2 (16 small targets on /nutrients/beta-carotene, 12 on /plate, 4 small inputs on /atlas, 1 contrast on /play; keyboard issues on /play and /plate/build); relish-atlas wave (anatomy + digestion snapshots, people cards in private devdash); Diya's illustration samples; success-stories candidate list.

## 2026-12-19 late: worker merges live on v2 (integrator)
- Live: 27 tap-to-deepen reference cards /deep/<id> (all load at 390, check.py 0 problems), tab intros + first-visit tour, /fields, calm-panel focus fix, /home-diya and /home-next (docs/home-parity.md). Montage only at /plate?intro=1.
- Held: /fields snapshot (abstract-only sources; shows with ?draft); atlas devdash competitor commit 258992b (internal critiques; take into the private dashboard only, repo is public if pushed); a11y /design pages (not merged, not asked).
- Open on cards: phosphorus, arachidonic-acid, ergothioneine site pages disagree with full text (C:\Temp\relish-cardwave\STATE.md). None of today's merges is on og.

## UPDATE 2026-12-19 late: intro, calm button, /home-next
- LIVE v2: src/intro (first open, ?intro=1, ?at=ms freezes a frame; pieces from scripts/intro/cut-fruit.py), /home-next preview (StoryPage with nest), src/calm (button, levels, contrast; uses ui/still.js), 'Key idea' label (v2+og). og has NOT got intro/calm/home-next/niacin-later changes beyond ladder + label.
- A11y baseline: scripts/a11y/scan.mjs (own 5 checks): 0/695 low contrast, 17/487 small targets. No manual pass.
- Queue: rename done; iron + B12 reference cards (carousel + tap-to-deepen), then ask master for 2 workers; per-tab intros; accessibility research + audit prompt + /design page; fix 16 small targets on nutrient page; Diya's colourful illustrations (samples first, licence + credit); menu + quiz; Atlas; competitors. Asks verbatim in prompts.md.

## UPDATE 2026-12-19: first term ladder LIVE (/deep/niacin, v2 and og)
- src/deepterms/ (niacin.json, LadderPage, Chain); "Go deeper" map is DEEP in src/glossary/Term.jsx. Check: python scripts/deepterms/check.py src/deepterms/niacin.json C:/Temp/relish/ladder/cache (28 quotes, 0 problems).
- Mail queued (outbox 2026-12-19-relish-niacin-ladder.md). Europe PMC fullTextXML returned 500 that day; NCBI efetch worked (sleep between calls).
- Next: more ladders (same JSON shape), menu + quiz design, Atlas worked example, tab intros, competitor section.

## SAVE POINT 2026-12-19 ~15:05 UTC (storage upgrade; box may restart)
- Nothing running: no servers, loops or downloads of ours. No heavy work until master says upgrade done.
- Live and done: 3D landing, moving thumbnails, 49/78 nutrient cards (22 Dec; was 43 on 18 Dec), SG + Dubai cert routes.
- New asks (verbatim in prompts.md, 2026-12-19): deep clickable term ladders + word origins, My menu + quiz, Atlas page, app-like tab intros, competitor section in dev dashboard. NONE built.
- Next: niacin -> NAD -> electron transport ladder (check his examples against primary sources), then email Amit. Defaults: no LinkedIn/X scraping; named-people cards dev dashboard only; quiz items built at build time; max 3 agents.
- Still owed: cards 44-78 (vitamins A, D, E await independent check), more cert routes. Git push held.
- Repos on C:\Temp\relish\work-v2 and work-og (D: copies behind). Deploy: bash C:/Temp/relish/deploy-c-v2.sh / deploy-c-og.sh

# STATE: where Relish is right now (2026-12-17)
Older detail, word for word: `docs/state-archive-2026-12.md`.

## UPDATE 2026-12-18 ~10:00 UTC: 3D landing and moving thumbnails LIVE on v2 and og (read first)
- Home: four 3D stacks of real pages (`src/home/Peek.jsx`, `peek.css`; data `node scripts/home/build-peek.mjs` -> `peek.json`,
  re-run when the picked articles or cards change). v2 `Home.jsx`, og `OgHome.jsx`.
- Thumbnails move while on screen: `src/ui/Motion.jsx` + `motion.css` (add new thumbnail classes to THUMBS).
- Reduced motion holds still. This box's headless Chrome reports "reduce" by default: emulate `no-preference` to test motion.
- Not verified: frame rate on a real phone; thumbnails outside Read and Nutrients; arcade and plate tiles are not covered.
- The importer now drops a structure view with no 3D coordinates (beta-carotene "ideal").

## UPDATE 2026-12-18: DEPLOYED to v2 and og (read first)
- **49 of 78 deep cards live (22 Dec; 43 on 18 Dec).** Imported 22 Dec under the evidence standard: alpha-lipoic-acid, choline, anthocyanins, folate, vitamin-c, thiamin, arachidonic-acid, arginine. Vitamins A, D, E still refused (no independent check); 29 not yet live.
- **Certified: Singapore and Dubai routes live.** Checked live: both routes render, 8 new cards 0 failed.
- Menu tab "Get certified" is client-rendered: `a.rl-key[href="/certified"]` on desktop, inside the menu on phones.
- og's first upload failed with a Cloudflare internal error; re-uploading dist worked.
- Next: cards as they land; New Zealand (board site 503 on 2026-12-18); EU. Canada held.

## UPDATE 2026-12-17 evening: word pop-ups, read ticks, 31 cards (read first)
- Pop-ups: `src/glossary/{Term,PageTerms,figures}.jsx`; new cards in `scripts/glossary/science/*.txt` -> `node scripts/glossary/build-science.mjs`;
  `node scripts/glossary/find-unmarked.mjs` must say 0 / 0 / 0 (run after `vite build` + prerender). Live test `scripts/ui/regress/terms.mjs`.
- Read ticks: `src/read/`; tests `scripts/ui/regress/read.mjs`, `read-cert.mjs`.
- Trap: after a deploy, `git checkout -- src/articles` also reverts real edits to article pages. Commit first, or restore only `src/articles/catalog*.json`.
- Set `WRANGLER_LOG_PATH` to C: before deploys (D: nearly full). Cloudflare gave one "Unknown internal error"; a retry worked.
- Next: cards 32-78 as they land; certification routes (NZ, Gulf, Singapore, EU; Canada held); dev dashboard, deck, ROOM.md.

## UPDATE 2026-12-17 later: WHERE THE REPO LIVES NOW (read first)
- **D: was under 2 GB, so the resource guard barred writing to it.** Newer commits are in the clones `C:\Temp\relish\work-v2`
  (v2/clean) and `C:\Temp\relish\work-og` (feat/og-cutesy), NOT in the D: folders. When D: has room: in each D: repo,
  `git pull --ff-only C:/Temp/relish/work-v2` (or work-og). Deploy from C: with `bash C:/Temp/relish/deploy-c-v2.sh` / `deploy-c-og.sh`.
- **Deep cards: 26 of 78 live** (2 refused, no independent check: leucine, omega-3-epa). New checks: `node scripts/nutrients/test-cards.mjs`,
  `node scripts/ui/regress/cards-live.mjs BASE W id...`.
- **Get Certified expansion LIVE:** `/certified` = four tracks, `/certified/track/:id` = people, fun, taste, quiz, videos, exam, plan,
  checklists (`src/certified/{LandingPage,TrackPage}.jsx`, `tracks.js`); two non-degree routes (dietary manager, technician), 12 in all.
  Term cards open at the word and nest (`Words.jsx`, `terms.js`). Checks: `node scripts/certified/check-tracks.mjs --cache C:/Temp/relish/cert/txt`,
  `node scripts/ui/regress/certified-tracks.mjs BASE W WORLD outprefix`.
- **Open, in order:** (1) site-wide term pop-ups at the word and nestable + unmarked-term detector + teaching cards (prompts.md 10:15);
  (2) read marks on articles (prompts.md 10:25); student profiling stays DECLINED (10:05).

## UPDATE 2026-12-17 (new account took over; v2 and og both live, nothing running, git push held)
- **3D plate: DONE on both.** `Plate` in `src/plate/build/Workbench.jsx` lazy-loads `plate3d/scene.js` under the real food buttons;
  turn left/right and Flat/3D view (remembered in `relish.plate3d`); flat when WebGL fails, context lost, weak device, or `?plate3d=0` via the toggle;
  `?plate3d=1` forces 3D. Checks: `node scripts/plate/test-plate3d.mjs`, `node scripts/ui/regress/plate3d.mjs BASE W WORLD out.png`.
- **Plate categories (Amit's ask, 2026-12-17): LIVE on both.** Tap a section (or a button under the plate) -> the 3D wedge lifts out and a
  drawer (`src/plate/build/Category.jsx`) shows every food, eating order, time of day, know-how, links to deep cards. Content
  `scripts/plate/groups.src.json`; `node scripts/plate/build-groups.mjs --cache C:/Temp/relish/order` compares every quote with the saved
  full text and writes `groups.json` (only FULL reads). Check: `node scripts/ui/regress/plate-cat.mjs BASE W WORLD outprefix`. Blender not used.
  Abstract-only, so left out: the 2026 vegetables-first meta-analysis (PMID 42748597), two time-of-day meta-analyses, tea-and-iron timing,
  avocado-and-carotenoid trial.
- **Deep nutrient cards: 10 of 78 live** (beta-carotene, calcium, phosphorus, magnesium, sodium, potassium, chloride, iron, sulfur, zinc).
  Import: `node scripts/nutrients/import-deep.mjs [id...]` (from `C:/Temp/relish-nutrient-cards/deliver`; refuses a card with no independent
  check or citing a non-live source). Viewer reads SDF, mmCIF and PDB site cut-outs (`molecule.js`, `test-molecule.mjs`).
  Page: `src/nutrients/deep/DeepCard.jsx`. Check: `node scripts/ui/regress/deepcard.mjs BASE W WORLD out.png [id]`.
  **To add a batch:** run the importer, copy `src/nutrients/deep` and `public/nutrients/structures` to og, then from THIS folder
  `bash kit/deploy-v2.sh` and `bash kit/deploy-og.sh`. Preview: `bash kit/deploy-p3d.sh [tree]`.
- **Certified: 10 routes** (added Australia, Ireland: `src/certified/routes-world.js`). Canada HELD: collegeofdietitians.org and pdep.ca name
  ClaudeBot/anthropic-ai in robots and carry ai-train=no. Check: `node scripts/certified/check-certified.mjs --cache C:/Temp/relish/cert/txt`.
  Still not built: New Zealand, Gulf, Singapore, EU, US state licensure detail (sources in `inbox/nutrition-cert/u1-routes-*`).
- Questionnaire (`src/first`) and Get certified tab confirmed live on v2 and og (regress `first.mjs`, `certified.mjs` PASS 2026-12-17).
- **Owed:** deck, dev dashboard and ROOM.md not rebuilt. Email: queued in `C:/Temp/claude-mailbox/outbox` (thread 1a2628a0e431f996).

## Amit's fix list of 16 Dec (words: `prompts.md`, newest entry): all built
- **Live:** v2 https://v2.relish-nutrient-atlas.pages.dev (branch `v2/clean`, this folder) and og
  https://og.relish-nutrient-atlas.pages.dev (branch `feat/og-cutesy`, worktree `..\relish-og`).
  Deploy from this folder: `bash kit/deploy-v2.sh`, `bash kit/deploy-og.sh`. Every fix goes to BOTH trees.
- **Article tops** (point, proof, why, plan, and a women's line): written in `research/25-arc/<slug>.json`, merged with
  `node scripts/articles/merge-arc.mjs --write --also ../relish-og`, drawn by `src/articles/Arc.jsx`. Writer brief
  `docs/article-arc-brief.md`; source folder per article `python -P scripts/research/dossier.py <slug>`.
  Checks: `node scripts/articles/check-articles.mjs`, `python -P scripts/research/check-arc-refs.py C:/Temp/relish/sex`
  (every new source's title against PubMed), `node scripts/ui/regress/arc.mjs BASE WIDTH WORLD out.png slug`.
- **Who was studied:** `scripts/research/sex-split.py` -> `research/sex-split.json` -> dashboard section.
- **Plate pantry:** 11,751 foods, `docs/plate-builder.md` round 4. **Pictures:** `public/articles/scene/`, from Blender clay
  objects; retired photos in `src/articles/art-retired.json`. **Glossary:** 282 terms.
- **Machine:** `node_modules` is a junction to `C:\Temp\relish\node_modules`, `dist` to `C:\Temp\relish\dist-v2|dist-og`
  (D: has about 2 GB). If C:\Temp is cleared: delete the links, `npm ci`.

## Lessons that cost something
- Before copying files between the two trees, check WHICH side is newer (`git log` per file). On 2026-12-17 eight
  corrected files were overwritten by older text and went live briefly; restored by `git merge-file`.
- Sources get superseded: search for a newer review by the same group (training twice a week, 2016 against 2019).

## Open
- Dashboard, deck and both previews redeployed 2026-12-17 with all 302 article tops; v2 72c2f84, og f592c9b.
- **Owed:** women's line for sources that only state "not stated" in the abstract would need full papers;
  an independent second reading of the new tops; a real iPhone test.
- **Held for Amit's yes:** any git push (the GitHub repo is PUBLIC); launch and domain (relish.org.uk does not resolve);
  Diya's name or photo anywhere new; Diya's booking link (`src/content/community.json` diya.cta.href); measurement.
- **Diya:** original logo file; Firebase, Amazon Associates, Instacart; her review (`docs/HANDOFF-TO-DIYA.md`).
- Never print the two dashboard sign-in addresses.

## Pages
- Dev dashboard (sign-in): https://relish-devdash.pages.dev. Rebuild: `node devdash/collect.mjs --repo ../relish-og &&
  node devdash/build.mjs && bash devdash/deploy-protected.sh`. Decisions log: `devdash/curated/changelog.md`.
- Deck, one-slider, pitch: https://kit.relish-nutrient-atlas.pages.dev (/deck /present /pitch), `bash kit/deploy.sh`.
- Emails: thread 1a2628a0e431f996; ids in `TO-OWNER.md` (gitignored).

## Pick this up from nothing
`git clone`, `npm ci`, `npm run build`, `node scripts/articles/check-articles.mjs` (expect "ok: 302 article(s)").
Private data and originals: see `docs/state-archive-2026-12.md` (full-paper texts on O:\rclone-offload\relish\).
