# Shelf: pages taken out of the menu and routes (22 Dec 2026)

Shelved for the happy-path direction (one short article, then Diya's page, then the plate choice). The code is kept in the repo.
Old links land on the home page (`<Navigate to="/" replace />` in `src/App.jsx`).

| Page | Code | Route | Where its links were removed | How to restore |
|---|---|---|---|---|
| Digestion simulator | `src/body/` (BodyPage.jsx, sim.js, rates.json, words.js, foods.json) | `/body` | TopBar "More" menu; `scripts/seo/prerender.mjs` untouched | In `src/App.jsx` replace the `/body` redirect with `<Route path="/body" element={L(<BodyPage />)} />`; add `["/body", "heart", "Digestion simulator"]` back to `MORE_LINKS` in `src/ui/TopBar.jsx`. |
| Future you | `src/you/` (YouPage.jsx, rates.json, plan.js) | `/you` | TopBar "More" menu; home strips (`src/home/diya/PixelBar.jsx`, `src/home/HomeNext.jsx`); Arcade "Future you" cabinet (`src/play/PlayPage.jsx`); prerender footer link | Restore the `/you` route the same way; add `["/you", "run", "Future you"]` to `MORE_LINKS`; re-add the cabinet block from git history (commit before 22 Dec 2026, file `src/play/PlayPage.jsx`). |

Notes
- Tour steps for both pages stay in `scripts/tabintro/build.mjs` and `src/tabintro/intros.json`; they are unreachable while shelved.
- The old `/you` and `/body` URLs also appear in research and devdash notes; those are records, not links.
