# STATE: welcome/worker (Relish first visit + Festivities)

## Done (commits on welcome/worker)
- dde0b32a: first visit is one path (question screen = the opening's last frame; Arrival note; turn queue).
- 25494505 / 5387bab5: Part A commit + docs/first-visit-path.md.
- 6c3d454c: Festivities link on the party card (replaces the bare eight-dish list).
- 7e172109: Festivities tab: /festivities index (next date first), pages for Diwali, Christmas, Lunar New Year, card "Why did food get bigger and richer?" at /festivities/why-bigger.

## Gate status
- page-gate: index PASS; diwali, christmas, lunar-new-year PASS; why-bigger FAIL (glossary terms, short forms PDF NCD USDA JAMA CPI ERS BMI CSV).

## Open
- Glossary: add cards for the why-food vocabulary (body mass index, energy density, ultra-processed food, consumer price index) before the card passes.
- Lighter versions for Christmas and Lunar New Year are not sourced; the pages say so.
- Remaining festivals (Eid, Holi, Navratri, Thanksgiving, Hanukkah, Nowruz, others) have calendar entries only; no pages.
- Recipe cards: D:/scratch/relish-recipes not found.
- Incredible India (Ministry of Tourism) page: held in the sources file; its robots file may block one path only (calendar agent). Verify before citing.
- Part A item 3: relish-guide sprite handshake not yet agreed by file.
- flow.mjs: two tour checks fail because the tour now waits its turn; not yet re-documented.

## Pick this up from nothing
1. cd D:/scratch/relish-welcome/wt; npm ci
2. VITE_SITE_VERSION=v2 VITE_VERSION_SWITCH=1 npm run build
3. node /c/Temp/tools/site-check/page-gate.mjs <preview url>/festivities ../shots/fz/index --routes=none
