# STATE: where Relish is right now (2026-12-17)
Older detail, word for word: `docs/state-archive-2026-12.md`.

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
