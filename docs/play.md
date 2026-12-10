# The Relish Arcade (`/play`)

Small games that teach food facts people use at dinner. Three jobs, in order: be fun, be true, point to the article
(and to Diya) for the rest. Hub, frame, sticker book and prize: `src/play/PlayPage.jsx`. Registry: `src/play/registry.js`.

## The game contract
- One file per game in `src/play/games/<Name>.jsx` (plus optional `<Name>.css`, imported by the game, every selector
  under `.pk-g-<id>`). Default export `function Game({ onFinish, relaxed })`.
- Call `onFinish({ score?, shiny?, learned? })` exactly once when a run ends. `shiny` = the registry's `challenge` was
  met. `learned` = 2–4 short sentences, each built from numbers the player actually saw (template strings over data, never
  hand-typed numbers).
- `relaxed` (registry `relaxable: true`: Order Up!, Guard the Night, Knead the Dough): no clock / no beat. Clocks are allowed inside a run; nothing persists across days.
- Root element: `<section className="pk-game pk-g-<id>" aria-label="...">`. The frame supplies title, intro, sound
  toggle, finish screen, sticker and confetti. Don't duplicate those.

## The kit (`src/play/kit/`)
- `food.js`: `FOODS`, `FOOD[id]`, `value(food, n)`, `fmt(food, n)`, `UNITS`, `NUTRIENT_LABEL`, `NUTRIENT_COLOR`,
  `DECK_SOURCE`. 44 foods, per 100 g, from `src/articles/games/foods-lite.json` (USDA FDC SR Legacy + IFCT 2017).
  Nutrients: protein, fiber, iron, calcium, vitaminC, potassium. Dry dals and grains are weighed uncooked.
- `FoodSprite.jsx`: `<FoodSprite id size label decorative />`, a voxel sprite when ready, else a glossy emoji token.
- `fx.jsx`: `burst(x, y, opts)`, `burstAt(el)`, `confetti()`, `pop(x, y, text, color)`. `FxLayer` is already mounted.
- `sfx.js`: `sfx.pop(pitch) / tap() / good() / bad() / whoosh() / win()`, plus kitchen and garden sounds `sizzle(len) /
  bubble(pitch) / chop() / ding() / splash() / pour(len) / plant() / grow() / discovery()`. All synthesised. Silent unless
  the player turned sound on.
- Music: each game has its own theme, picked by route (`/play/<id>` in `src/content/music.json`, `docs/music.md`). The
  frame shows a music key next to the sound toggle. Games do nothing for it. A new game needs a theme and a route
  (`check-music.mjs` fails without one).
- `../../story/motion`: `useReducedMotion()`. Under reduced motion: no shaking, no particles, instant swaps; the game
  must still be fully playable.
- Mascots (voxel, transparent webp): `/story/char-dal.webp`, `char-mango`, `char-lemon`, `char-carrot`.

## Truth rules (same as the articles)
- Every number on screen comes from `food.js` or from a Relish article's `fact` (copy the claim and its source URL from
  `src/articles/content/<slug>.json`). Never type a nutrient value, a percentage or a time by hand.
- Each game shows a small source line (`DECK_SOURCE` or the article facts' URLs) and labels per-100 g values as such.
- No calories, no weight, no "good/bad food", no clean/cheat/detox/guilt-free, no supplements. Foods are never enemies:
  in Guard the Night the threats are *timing* (coffee late, screens late, a big meal late), not foods.
- Ungraded: no leaderboard, no accounts, no daily streak. A local "your best" score is fine.

## Two worlds (docs/v2-plan.md, 2026-11-02)
- The page (hub, intro, finish, sticker book) reads only the site's `--rl-*` tokens and uses `<W real cozy>` for words and
  pictures. The game **stage** (`.pk-stage`) is a dark "screen" in both worlds; its look comes from the `--pk-*` tokens in
  `play.css` (`:root, [data-world="real"]` and `[data-world="cozy"]` blocks). Inside `.story.pk` the story tokens the games
  were written against (`--display`, `--hand`, `--read`, `--mono`, `--g-mango`, `--g-lemon`…) point at the world.
- **Grounded (`real`)**: flat, muted, editorial type (Newsreader/Manrope, mono numbers), `--pk-gloss: 0`, `--pk-depth: .3`
  (3D tilts flatten), photos where the atlas has them, `--pk-canvas-filter` mutes canvases and dioramas.
  **Approachable (`cozy`)**: the original glossy candy look, Fredoka/Nunito/Caveat, full gloss and depth.
- A game that needs its own world difference adds a token to both blocks at the top of its CSS (e.g. `--tm-brass`, steel in
  Grounded, brass in Approachable) and reads it; never `[data-world=…] .thing`. Canvas code reads `useWorld()` (GutRun's
  type, GardenPlot's sky). Confetti only in the Approachable world.
- Food pictures: `kit/FoodSprite.jsx` renders both: a real photo (`kit/photos.js`, from the atlas images) or a flat muted
  token in Grounded; the voxel sprite or glossy emoji token in Approachable.
- Hub: head + genre tab row (`data-group`) + 3 cabinets + "Show more" = at most 6 entities at 390 and 1280 px. Each cabinet
  is one link (`data-entity`). The sticker book is the "Stickers" tab on the hub and a closed fold under each game.

## Data and checks
- Games never import `src/atlas/data/*.json` directly (vite puts all of it in the 636 KB-gzip `atlas-data` chunk). Use the
  extracts in `src/play/data/` (`atlas-images.json`, `atlas-kitchen.json`, `atlas-myths.json`), copied unchanged by
  `node scripts/play/build-play-data.mjs`. Facts that were not in the repo live in `src/play/data/sources.json` with URL,
  date read and the source's own words; a game shows only those quotes.
- Every game ends with a closed **"Where this comes from"** panel (`kit/Sources.jsx`) listing each source behind the facts
  on screen, and photo credits.
- `node scripts/play/check-play.mjs`: extracts current, registry entries complete (file, tab, photo, articles), quote keys
  exist, no lens-breaking CSS, no hand-typed nutrient numbers, no banned words.

## Round 2 games (2026-11-02)
| Game | Genre | Facts on screen → source |
|---|---|---|
| Knead the Dough | Rhythm | gluten from glutenin + gliadin with water and kneading; resting makes dough less elastic (IFST); atta per 100 g (IFCT 2017); dal-paratha tip (article kal-ka-khana-remix). Beat and spring-back are labelled illustrations. |
| Pantry Tetris | Packing puzzle | keeping times from `kitchen.json` (`pantry[].keeps`, `storage[].numbers`: USDA FSIS, FoodSafety.gov, UK FSA, Ohio State Extension, McCormick). Items go only where the data gives a time. |
| Spice Spell | Word game | clue = `kitchen.json pantry[].why` (answer blanked); card = `keeps`. |
| Myth Busters | Detective | `myths.json` claim, origin, era, evidence, verdict, truth, kernel, refs (everyday myths only; no dangerous / medical / pregnancy rows). |
| Thali Deck | Deck builder | Healthy Eating Plate proportions and lines (Harvard T.H. Chan; `sources.json hsph-plate`); per-100 g numbers from the deck. |
| Kitchen Garden | Seasons / management | cool- vs warm-season crops and when to sow (Penn State Extension; `sources.json psu-cool-warm`); per-100 g harvest numbers from the deck. Weeks are pacing. |

## Round 3: From Scratch (2026-11-03)
Amit asked for an alchemy-style game where whole foods are the elements: tools and heat, secrets (doneness by time, salt at
the right moment, the topping), healthy ice creams, growing food from soil, recreating where food comes from, time that
speeds up for long processes, macros and micros, and mystery meals that need the right nutrients in proportion. It is an
original combine-and-cook sim, not a copy of any existing game's elements or layout.
- Files: `games/FromScratch.jsx` + `.css`, engine `games/scratchEngine.js` (pure; recipes, outcomes, time warp, order
  scoring). Test: `node scripts/play/test-from-scratch.mjs` (doneness, salt timing, yogurt chain, growth, warp, every order
  solvable). Don't name a module `fromScratch.js` next to `FromScratch.jsx`: on Windows `import("./games/FromScratch")`
  resolves to the `.js` file first.
- **Nutrients** come from the plate builder's USDA SR Legacy table (`src/plate/build/foods.json`, read-only here), one
  portion = 100 g of the record. Raw items whose USDA record is the cooked form (potato, salmon, chicken…) have no numbers
  until cooked. No energy (kcal) is shown anywhere.
- **Facts** are quotes in `data/sources.json`, and the engine reads numbers out of them: FoodSafety.gov's minimum
  temperatures (`fsgov-temps`), NCHFP yogurt (`nchfp-yogurt`) and sauerkraut (`nchfp-kraut`), fermentation slides hosted by
  UC Davis (`ferment-slides`), BakeInfo on yeast (`bakeinfo-yeast`), Iowa State's days to maturity (`isu-harvest`), IFST
  gluten. Order targets use the NIH ODS reference intakes from the atlas planner (`data/atlas-rda.json`, copied by
  `build-play-data.mjs`). Everything else is a game rule and says "in this game": the thermometer curve, pan/pot times,
  hens laying daily, soil drying after three weeks, compost doubling a harvest.
- **Medium-rare:** the only meats in the table are a beef mince patty, salmon and chicken. The burger shows "pink in the
  middle (what many call medium-rare)" below FoodSafety.gov's 160 °F for ground meat and goes back to the pan; that is the
  lesson. A whole-cut steak (145 °F + 3-minute rest) would need a USDA steak record first.
- **Alcohol** appears only as the step between sugar + yeast and vinegar: it is labelled "not kept" and is never a food.
- **Time:** busy tools set the pace (game minutes per real second); otherwise the clock races toward the next thing that
  changes and slows as it arrives. Real-life times sit beside the game clock where a source gives them.
- **Mystery orders:** six people. Targets are game grams (protein, fibre) or shares of a day's reference intake; Sam's
  week is 7 × the reference with half the portions vegetables and fruit (Healthy Eating Plate). Dry grains and pulses must
  be cooked first. Hints name the best source of the short nutrient among foods the game can make.

## Image gaps (for the imagery pass)
- Grounded food photos exist for 12 of 44 deck foods (`kit/photos.js`). Missing (flat muted token today): moong dal, chana
  dal, rajma, soya beans, tofu, paneer, chicken breast, cod fillet, Greek yogurt, milk, cheddar, peanuts, til, walnuts, white
  rice, atta, spinach, drumstick leaves, amaranth, methi, kale, broccoli, cauliflower, green peas, okra, amla, orange, banana,
  apple, dates, potato, coconut. (The atlas images for chicken, cod, spinach, soybean, sesame and walnut show the live
  animal, plant or a botanical drawing, so they were not used.)
- Game-specific Grounded art still drawn in CSS: the dough ball (Knead), shelf/fridge/freezer plan (Pantry), steel thali
  (Thali Deck), raised beds (Kitchen Garden), the Guard the Night bedroom and the Long Way Down tube (muted by filter only).
- Cabinet photo for Guard the Night is tea leaves (`Camellia sinensis`); a coffee-cup or bedside photo would fit better.

## Look and feel (Approachable world; the Grounded world tones these down through the tokens above)
- Poppy and physical: springs (framer-motion), squash-and-stretch on landing, particle bursts on success, floating
  "+9 g protein" pops, a little screen-shake on a combo (not under reduced motion), CSS 3D (perspective, `rotateX` boards,
  `translateZ` layers) for depth. Board tiles look like glossy candy or voxel blocks, not flat buttons.
- Palette: the story tokens (`--g-mango`, `--g-tomato`, `--g-pea`, `--g-lemon`, `--teal`, `--indigo`, `--paper-3`, `--ink`),
  re-pointed per world inside the arcade. The page follows the world; the stage is the dark lit surface.
- Works at 360 px wide with touch (pointer events, tap targets ≥ 44 px), and with keyboard (arrow keys / Enter / Space).
- 60 fps: animate transform and opacity; one requestAnimationFrame loop at most; no layout thrash in loops.
- No new npm dependencies.
