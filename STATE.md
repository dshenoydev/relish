# STATE: where Relish is right now (2026-12-17)
Older detail, word for word: `docs/state-archive-2026-12.md`.

## HANDOFF 2026-12-17 ~05:30 UTC (account at its weekly limit). Nothing is running; preview servers stopped.
The four asks (words: newest entries in `prompts.md`, ~04:40 and ~05:00 UTC):
1. **First visit: DONE, live on both.** `src/first/`, checks `scripts/start/check-first.mjs`, `scripts/ui/regress/first.mjs`.
2. **"Get certified" tab: DONE, live on both** (v2 dda2a74, og 08390c2). `src/certified/`, 8 routes US/UK/India, 262 quotes.
   Checks: `node scripts/certified/check-certified.mjs --cache C:/Temp/relish/cert/txt` and
   `node scripts/ui/regress/certified.mjs BASE WIDTH WORLD OUTDIR` (passed on both live sites). Later: more countries.
3. **3D plate: HALF DONE, never run.** In v2 only: `src/plate/build/plate3d/` = `look.js` (food -> shape and size, pure),
   `foods.js` (three.js meshes), `scene.js` (`createPlate`: canvas, camera, shadows, drop-in, grow, turn, pick). Nothing
   imports them, so the live flat plate is unaffected. NEXT STEP, in `src/plate/build/Workbench.jsx` (same in both trees):
   - `Plate`: lazy-import `scene.js`, put a canvas under the existing food buttons, call `api.sync(items)` on each change;
     `place(spots, project)` sets each button's position and size. Keep every food a real `<button>` and keep `OnPlate`
     (portion and delete by touch and keyboard). Small icon + amount as the label. Project the `bp-side` labels too.
   - `onStartDrag`: use `api.toPlate(x, y)` for inside/position when 3D is on, `api.hold` while dragging; the flat maths otherwise.
   - Controls: turn left, turn right, "Flat view"/"3D view" (remembered). Flat when WebGL fails, context is lost, or the
     device is weak; `?plate3d=1` forces 3D for tests. Reduced motion and "Keep things still": `still: true`.
   - `.bp-plate.is-3d`: aspect-ratio about 1/.86, hide the flat rim/zones/well, `touch-action: pan-y`, fade labels in.
   - Remove the leftover unused exports (`BufferAttribute`, `CylinderGeometry`). The turn sign was just corrected: check that
     foods turn WITH the plate. Then write `scripts/plate/test-plate3d.mjs` (every food has a look; more grams is never
     smaller), a browser regress, `npm run test:builder`, copy to og, screenshots at 390 and 1280, deploy, changelog.
4. **78 nutrient deep cards: NOT STARTED.** The beta-carotene pilot HAS landed in `C:/Temp/relish-nutrient-cards/deliver`
   (`SCHEMA.md`, `COVERAGE.md`, `beta-carotene.json`, `structures/`; its second reader had not checked it yet).
   Brief: `C:/Temp/relish-nutrient-cards/BRIEF.md`. The master asked: do not park until all 78 are live or the missing list is handed over.
- **Owed:** an email to Amit (thread 1a2628a0e431f996) that the first visit and the certified tab are live; not sent.
  Dev dashboard, deck and ROOM.md not rebuilt since. Rows for `source-channels.md` (healthcareers.nhs.uk bars anthropic-ai;
  ncahp.abdm.gov.in 403; nbhwc.org bot check; idaindia, hcpc-uk, bda, AfN, theana.org, cdrnet.org read fine).
- **Asked Amit, unanswered:** keep or delete the held journals.lww.com copies in `C:/Temp/relish/reread/u27/held-lww`, `u30/held-lww`.
- **Deploy gotcha:** run the deploy scripts WITHOUT `MSYS_NO_PATHCONV=1` (with it, wrangler is not found); browser tests need it.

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
