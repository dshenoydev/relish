# STATE: where Relish is right now (2026-12-17)
Older detail, word for word: `docs/state-archive-2026-12.md`.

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
  a real iPhone test. Previews NOT yet redeployed with the 2026-12-19 source fixes (v2 1fe15ec, og b836b60).
- **Second reading of the tops: DONE 2026-12-19** (`research/arc-second-reading-2026-12-19.md`, rerun with
  `scripts/sources/make-arc-units.py` + `research/arc-second-reading-brief.md`). 70 fixes in both trees. Owed from it:
  225 who-was-studied corrections (listed there); 4 articles still cite MedlinePlus `/ency/` pages, whose licensor
  bars AI use (the-morning-after, dry-month-plate, drinks-first, pressure-not-a-race-gene); a held copy of one such
  page is in C:\Temp\relish\arc-check\u13\held-medlineplus\ (delete is Amit's call).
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
