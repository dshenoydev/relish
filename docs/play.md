# The Relish Arcade (`/play`)

Small games that teach food facts people use at dinner. Three jobs, in order: be fun, be true, point to the article
(and to Diya) for the rest. Hub, frame, sticker book and prize: `src/play/PlayPage.jsx`. Registry: `src/play/registry.js`.

## The game contract
- One file per game in `src/play/games/<Name>.jsx` (plus optional `<Name>.css`, imported by the game, every selector
  under `.pk-g-<id>`). Default export `function Game({ onFinish, relaxed })`.
- Call `onFinish({ score?, shiny?, learned? })` exactly once when a run ends. `shiny` = the registry's `challenge` was
  met. `learned` = 2–4 short sentences, each built from numbers the player actually saw (template strings over data, never
  hand-typed numbers).
- `relaxed` (Order Up!, Guard the Night): no clock. Clocks are allowed inside a run; nothing persists across days.
- Root element: `<section className="pk-game pk-g-<id>" aria-label="...">`. The frame supplies title, intro, sound
  toggle, finish screen, sticker and confetti. Don't duplicate those.

## The kit (`src/play/kit/`)
- `food.js`: `FOODS`, `FOOD[id]`, `value(food, n)`, `fmt(food, n)`, `UNITS`, `NUTRIENT_LABEL`, `NUTRIENT_COLOR`,
  `DECK_SOURCE`. 44 foods, per 100 g, from `src/articles/games/foods-lite.json` (USDA FDC SR Legacy + IFCT 2017).
  Nutrients: protein, fiber, iron, calcium, vitaminC, potassium. Dry dals and grains are weighed uncooked.
- `FoodSprite.jsx`: `<FoodSprite id size label decorative />`, a voxel sprite when ready, else a glossy emoji token.
- `fx.jsx`: `burst(x, y, opts)`, `burstAt(el)`, `confetti()`, `pop(x, y, text, color)`. `FxLayer` is already mounted.
- `sfx.js`: `sfx.pop(pitch) / tap() / good() / bad() / whoosh() / win()`. Silent unless the player turned sound on.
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

## Look and feel
- Poppy and physical: springs (framer-motion), squash-and-stretch on landing, particle bursts on success, floating
  "+9 g protein" pops, a little screen-shake on a combo (not under reduced motion), CSS 3D (perspective, `rotateX` boards,
  `translateZ` layers) for depth. Board tiles look like glossy candy or voxel blocks, not flat buttons.
- Palette: the story tokens (`--g-mango`, `--g-tomato`, `--g-pea`, `--g-lemon`, `--teal`, `--indigo`, `--paper-3`, `--ink`).
  The arcade background is dark ink; the game board can be its own lit surface.
- Works at 360 px wide with touch (pointer events, tap targets ≥ 44 px), and with keyboard (arrow keys / Enter / Space).
- 60 fps: animate transform and opacity; one requestAnimationFrame loop at most; no layout thrash in loops.
- No new npm dependencies.
