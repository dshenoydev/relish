# Relish v2: clean, skimmable, narrower (2026-11-02)

Amit's brief, restated:
1. **Trim text, add a few visuals.** Keep the original text reachable ("Full version"), but the default view is short.
   Pair a section with one or two illustrative images at most.
2. **Bite-sized articles instead of giant pages.** The atlas becomes one short article per nutrient that starts with
   the basics (what it does for you) and goes deeper only when asked. They are released gradually on a schedule,
   not all at once.
3. **Keep the interactive plate** (the atlas quick start: plate + nutrient bar + knobs). It gets its own page, `/plate`.
4. **Dial back motion.** No scroll-driven scenes, beat-by-beat reveals, branching trip flows (the finder's path cards
   such as "Going home to India for a month") or NYT-style circling scroll effects. Motion is limited to short
   (≤ 200 ms) fades and the native open/close of a fold.
5. **Credible, not cute.** Clean editorial design: no washi tape, pixel stickers, pixel font, hand lettering or route
   transition. The look builds trust first.
6. **Narrow scope.** Optimise the core path; the rest stays reachable, not promoted (see "Scope").
7. **Versions.** Every release is a git branch/tag and its own Cloudflare Pages branch alias; a small on-site switcher
   lets reviewers jump between versions on the same path. It is off unless `VITE_VERSION_SWITCH=1`.
8. **Easy to skim, easy to dive: at most 6 entities on screen by default.** Everything else appears when a reader
   opens a fold, a tab, a menu or "Show more".

## Two worlds: Grounded ↔ Approachable (Amit, 2026-11-02)
"Every single entity that appears at all should have a professional hyper-realistic version and a cutesy approachable
version." Toggling should feel like a new world: the cute world makes topics approachable; the grounded world makes
them feel real. Fonts, colours, designs, images, charts and words all change. Layout and entity count do not.

| | Grounded (`real`, default) | Approachable (`cozy`) |
|---|---|---|
| Type | Newsreader headings, Manrope body | Fredoka headings, Nunito body, Caveat captions |
| Colour | paper, white, forest `#1f3d2e`, terracotta accent | cream, peach, tomato `#d2553a`, honey, leaf |
| Shapes | 12 px radius, 1 px lines, flat | 20 px radius, 2 px lines, chunky drop shadow, slight tilt on hover |
| Images | photographic (real photos with credit, or photo-real renders), precise diagrams | illustrations, toon renders, pixel sprites |
| Charts | axes, gridlines, exact %, muted palette | rounded bars, tokens/emoji, friendly labels, bright palette |
| Words | plain, exact, third person ("Vitamin D supports calcium absorption.") | Diya's warm older-sister voice ("Vitamin D is calcium's bouncer.") |
| Icons | line icons (`Icon`) | pixel sprites (`PixelIcon`) |

**Same facts in both worlds.** The approachable words may be warmer, never less true: no number, source, safety line or
helpline differs between worlds.

**First visit asks** (`WorldAsk.jsx`): "Make the site cutesy for me!!" / "No thanks, leave it professional". The answer
is the device default. The toggle in the top bar switches; the **UV lens** (`Lens.jsx`) is a draggable circle that shows
the page in the other world underneath it, resizable up to the whole screen, with "Keep" to switch for good.

**How to build for both worlds (contract for every page):**
- A world is a CSS scope. `data-world="real|cozy"` on any element re-defines the `--rl-*` tokens inside it; nearest wins.
  The lens clones the page into the other world, so **both versions must be in the DOM and chosen by CSS**:
  - words: `<W real="…" cozy="…" />` or `w({ real, cozy })` (src/ui/world.jsx); `PageHead`/`Fold` accept pairs.
  - images: `<WorldImage real={{src,alt,credit}} cozy={{src,alt}} caption={{real,cozy}} />`.
  - icons: `<WorldIcon name="leaf" />`.
  - styles: page CSS reads tokens only (`var(--rl-accent)`, `var(--rl-serif)`, `var(--rl-radius)`…). Add a page token
    to both `[data-world]` blocks of your page CSS if you need a new difference (e.g. `--np-hero-bg`). **Never** write
    `[data-world=cozy] .thing {…}` (it would match the outer world inside the lens).
  - charts: draw both styles (two SVGs in `<W>`), or one SVG whose fills/strokes/fonts are tokens.
  - canvas/WebGL (games, 3D): read `useWorld()` and re-skin; the lens shows a still copy of canvases.
- `useWorld()` only for the toggle and things CSS can't reach; `useWords()` only for attributes (alt, title, aria).
- `node scripts/ui/check-worlds.mjs` (to be written by the imagery agent) lists images/components missing a twin.
- Screenshots: `phone-shots.mjs --world real|cozy`.

## Additions queued by Amit (2026-11-02)
- **Food anatomy**: Blender cross-sections of popular foods (both worlds: photo-real Cycles render + toon render), each
  part labelled with where the nutrients are (bran/germ/endosperm, yolk/white, peel/flesh…), numbers only from USDA
  FoodData Central entries for those parts. Pages `/foods`, `/foods/:id`; linked from nutrient articles and the plate.
- **More mini-games**, same rigor as round 1 (sourced facts, ungraded, no streaks), each skinned for both worlds.
- **More photo-real images** across the site (real photos with licence credit preferred over generated ones).
- **Digestion journey**: an apple from bite to exit, an interactive 3D body (rotate, zoom) showing where it goes, how
  energy is extracted and stored, the real inefficiencies (incomplete absorption, thermic effect, ATP efficiency, heat)
  and how the organs cooperate. Real endoscopy footage only where licensed. Correct the belief that "the kidney or liver
  clears extra energy": surplus energy is stored, not excreted; glucose appears in urine only above the renal threshold
  (e.g. uncontrolled diabetes). Every number cited.

## The 6-entity rule (measurable)
An *entity* is anything a reader can attend to or act on as a separate thing: a link or button, a fold summary, a
form control, a card, an image or video. On first load, at 390 × 844 and at 1280 × 800, **at most 6 entities are
visible in the viewport.** Counting:
- A group marked `data-group` (the nav bar, a tab row, a card's own links) counts as **one**.
- Headings and running text are not entities, but a page head is one heading plus at most one sentence of lede.
- Icons inside a control are part of that control.
- Scrolling down may reveal more, but each further screenful should also stay near 6.
`node scripts/ui/phone-shots.mjs ... ` prints `entities` (the count in the first viewport) per route; the build of a
page is not done until it is ≤ 6 at both widths.

Ways to stay under 6: tabs (show one panel), "Show more" after 3 cards, folds closed by default (their summary is one
entity), a menu button on phones, cards that are a single link (not a card with three buttons), secondary actions
inside a fold or a "⋯" menu.

## Look
- Palette (from the Relish brand in `styles.css`): paper `#fbfaf7`, surface `#ffffff`, ink `#16211b`, muted `#56625b`,
  line `#e4e2db`, accent forest `#1f3d2e`, a single warm highlight terracotta `#c25a38` used sparingly.
- Type: **Newsreader** (serif) for headings, **Manrope** for UI and body. Body 17–18 px, line-height 1.6, measure
  ≤ 68ch. No hand-lettered or pixel fonts.
- Cards: white, 1 px line, 12 px radius, no or very soft shadow. Plenty of white space; one column on phones.
- Images: real-looking editorial illustrations, captioned; never decorative clutter; never over text.
- Tokens and shared components: `src/ui/ui.css` (`--rl-*`), `TopBar`, `PageHead`, `Fold`, `MoreList`, `Icon`,
  `SiteFooter`, `VersionSwitch`.

## Scope
**Core path (promoted in the nav):** Read (articles), Nutrients (bite-sized atlas), Plate (interactive plate),
Diya (coaching). The home page offers exactly these plus one search box.
**Kept but not promoted (footer "More"):** Full atlas (original), Glossary, Audience pages, Arcade, Future You.
**Removed in v2:** the scroll story as the landing page (`/story` now goes to `/`), the finder's branching path cards,
beat-by-beat scroll reveals in articles, the route transition, stickers and 3D titles.

## Versions
| Version | Git | Preview |
|---|---|---|
| v1 scrapbook (2026-10-28) | tag `v1-scrapbook`, branch `release/v1` (adds only the switcher) | https://v1.relish-nutrient-atlas.pages.dev |
| v2 clean | branch `v2/clean` | https://v2.relish-nutrient-atlas.pages.dev |

Deploy a version: `SITE_VERSION=v2 npm run deploy:atlas` (deploys to the branch alias of that name). Add a version:
one row in `src/ui/versions.js` (the switcher also reads the newest list from the v2 alias's `/versions.json`, so old
versions learn about new ones without a redeploy). To go public, leave `VITE_VERSION_SWITCH` unset; the switcher
renders nothing and no extra code runs.

## Rollout of nutrient articles
`src/content/release.json` lists each nutrient article with a release date (start with a handful, then about two a
week). Unreleased articles are hidden from the index and the sitemap; preview builds with the version switch on show
them with a "Scheduled" label so they can be reviewed.
