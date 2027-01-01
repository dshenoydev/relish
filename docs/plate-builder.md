# Build your plate (`/plate/build`)

Asked for by Amit on 2026-11-03: "a 'build your plate' page that allows users to estimate calories easily with visual
representation … type the name of the food and the icon will pop up and they can drag it on the plate … tablespoons and
cups (1 cup rice, 2 tbsp beans) … estimate total cals with pretty animations … save and share their plates which shows
the nutritional info, recipe, and shopping list", then: "they should just be able to speak to the site and it will
automatically show the animations populating with cited sources".

## What it does
- **Add food three ways:** type a sentence ("1 cup rice, 2 tbsp black beans and a banana") and press Enter; say it (mic
  button, browser speech recognition); or type a name and drag a result onto the plate (a tap adds it too).
- Each food **flies in** from where it came from (the box, the mic, the result) and lands with a pop; the kcal number
  counts up; a **ticker** shows the line just added with its **USDA FoodData Central record** linked.
- **Tap a food** on the plate to change the amount (cups, tbsp, tsp, g, oz, and the pieces USDA weighed: "1 medium",
  "1 slice"…); **drag it off** the plate to remove it (Undo for 5 s).
- **Tally:** kcal (and kJ), a ring splitting energy into carbs/protein/fat, grams of each and fibre. **Folds:** every
  nutrient, where the energy comes from, a recipe (scales with "Makes N plates"), a shopping list by aisle, saved plates,
  and where the numbers come from.
- **Save** keeps plates in `localStorage["relish-plates-v1"]` (and the account, via `src/account/sync.js`, doc `plate`,
  field `built`). **Share:** copy link, the system share sheet, a 1080×1350 card image (`card.js`), or the shopping list.

## Health rules (CLAUDE.md "No calorie counters")
This page shows energy for **one plate the reader built**, not intake. It never adds plates into a day, never shows a
target, budget, "left today", streak or history of eating; saved plates are recipes (name, foods, amounts), not a log
with dates. Energy can be switched off ("Show energy", remembered). The "Where the numbers come from" fold says it is an
estimate and links Recovery first for anyone for whom counting feels heavy. **Diya should sign off on this reading of
the rule before it goes live.**

## Data and provenance
- `scripts/plate/builder-spec.mjs` lists the foods: key, **SR Legacy fdc_id**, short name, emoji (Approachable icon),
  group, search words, and for cooked foods the dry form you buy. No numbers are typed there.
- `scripts/plate/build-builder-foods.mjs` (needs the SR Legacy CSVs, see its header; `FOOD_DATA_DIR`, default
  `C:/Temp/relish-food-data`) writes `src/plate/build/foods.json`: nutrients per 100 g and the **household measures USDA
  weighed** (density from the plainest cup/tbsp/tsp row; named pieces). Commit the JSON; the site never needs the CSVs.
- Cups and spoons are **US measures** (USDA weighs with them): 1 cup = 236.588 ml, 1 tbsp = 14.787 ml, 1 tsp = 4.929 ml.
- **Shopping list dry weights** (rice, dal, pasta, grains, beans): dry g = cooked g × (cooked kcal/100 g ÷ dry kcal/100 g),
  both USDA. Cooking adds or loses water, not energy, so this is close, not exact; the list says "about".
- **Energy ring:** general Atwater factors 4/4/9 kcal per g (FAO 2003, Food and Nutrition Paper 77, ch. 3,
  https://www.fao.org/4/y5022e/y5022e04.htm). The kcal total itself is USDA's figure for each food.
- **Recipe steps** only say what the data supports (USDA's form: boiled, roasted, raw…); no invented times or temperatures.
- **Grounded icons:** photos from Wikimedia Commons in `public/plate/foods/<key>.webp`, credits in
  `src/plate/build/photos.json`; a food without one shows a muted emoji token.

## Privacy
- Speech: the browser's speech service (Google in Chrome, Apple in Safari) turns sound into words; Relish only gets the
  words. The mic button is hidden where the browser has no speech recognition (Firefox).
- Share links carry the plate in the URL **hash** (`#s=…`, base64 of food keys and amounts), which browsers never send to
  a server. No personal data is in it.

## Files
`src/plate/build/{BuildPage.jsx, Workbench.jsx, Folds.jsx, Views.jsx, lib.js, hooks.js, card.js, build.css, foods.json,
photos.json, plan.js, Rotation.jsx, rotation.css, Insights.jsx, suggest.js, insights.css, world.js, world-foods.json, dish.js,
RecipeImport.jsx, recipe-import.css}`, `functions/api/dish.js`; route in `src/App.jsx`;
entry card on `/plate`; "Build your plate" in the More menu; prerendered by `scripts/seo/prerender.mjs`.

## Checks
- `node scripts/plate/test-builder.mjs`, `test-plan-model.mjs`, `test-suggest.mjs`, `test-dish.mjs`.
- `node scripts/plate/test-builder.mjs` — parser cases, USDA grams/energy, dry-weight conversion, share round trip,
  every food has a default amount.
- `node scripts/ui/phone-shots.mjs --world real|cozy /plate/build` — ≤ 6 entities (3 on a phone, 5 on desktop).

## Gaps
- IFCT 2017 foods (paneer, poha…) have no cup or piece weights: enter grams. Dish nutrients use raw ingredient weights
  (water lost or gained in cooking is not modelled).
- Omega-3 has a reference amount but the builder's table carries no ALA/EPA/DHA yet. Sodium gets sources, not swaps.
- 21 newer foods (soups, dry forms, extra proteins) show a muted emoji in Grounded instead of a photo.
- Volume measures are US; a UK reader's metric cup (250 ml) is about 6% more.

## Round 2 (2026-11-03): voice, Healthy Eating Plate, macro map, 4-week plan, insights, world foods, recipes
Amit asked for: the Harvard Healthy Eating Plate proportions; speech that populates the plate as you talk, with
corrections ("oh no sorry, not tomato soup, I meant…") and spoken edits; a visual of how each food splits across macro
categories; a monthly rotation (day → breakfast/lunch/dinner side by side → a rotatable finished day → batches of three
with eating-out days); a 4-week view of macros and micronutrients with tap-for-foods and smart swaps placed in a
specific meal and week; world foods, complex dishes and pasted recipes.

### Speaking and typing (lib.js `phrases`, `interpret`)
- The whole utterance is re-read on every speech update from the plate as it was when the mic opened. Phrases close at
  commas/joiners, at a correction opener, or when a **new amount starts after a named food** ("one cup rice one bowl of
  tomato soup"). Closed phrases become food; the open one shows as words (`#bp-live`) and turns into food when the next
  phrase starts or the speaker pauses. Item ids are `session-n-key`, stable as the transcript grows, so only real
  changes animate.
- Understood: add; `not X [but Y]`; `no / sorry / oops / actually / I meant / … instead` (replace the last item, or fill
  the gap a "not X" left, keeping its amount when the units fit); `scratch that / undo / never mind`; `remove / take off X`;
  `make / change X (to) <amount>`, `X should be <amount>`, `actually two cups`, `make that 2`; `double / halve the X`;
  `clear the plate`. Typed lines go through the same path. Tests: `test-builder.mjs` "live speech" block.
- Vague containers (bowl, glass, katori, plate, serving) use the food's usual amount × the count. A bare count means
  pieces ("2 tomatoes" = 2 medium whole).
- Misses are looked up in the world pantry and the words are read again.

### Healthy Eating Plate view (lib.js `hepPlate`, Views.jsx `HepView`)
Source: Harvard T.H. Chan School of Public Health, The Nutrition Source, "Healthy Eating Plate" (last reviewed Jan
2023): ½ vegetables and fruits, ¼ whole grains, ¼ healthy protein; potatoes and French fries don't count; limit refined
grains, red meat and cheese; avoid processed meat; healthy oils, 1–2 dairy servings, water/tea/coffee beside the plate;
"does not define a certain number of calories or servings". Its evidence is cohort studies of diets scored against it —
McCullough 2002 (doi 10.1093/ajcn/76.6.1261), Akbaraly 2011 (10.3945/ajcn.111.013128), Belin 2011
(10.3945/ajcn.110.011221), each checked on PubMed — not a trial of the plate. Each food carries `hep` (builder-spec.mjs
HEP map; our reading: sweet potato with potatoes, cheese with red meat as Harvard pairs them, soups by main ingredient).
Shares are **by volume** (USDA cup weight; foods weighed only by the piece use the median density of their group,
flagged). MyPlate's "beans count as vegetables too" could not be fetched (DNS), so beans follow Harvard (protein).

### Macro map (Views.jsx `MacroMap`)
A three-circle Venn (carbs / protein / fat); each food sits at its own energy split (USDA macros × 4/4/9, FAO 2003), size
= its share of this plate's energy; tap for its split bar.

### Plan 4 weeks (Rotation.jsx, plan.js, rotation.css)
Prep days of breakfast/lunch/dinner (+ snacks/drinks/dessert) side by side; "Finish this day" folds them into a 3D
turntable; 4-week calendar from `autoSchedule` (cook N days at a time, M eating-out days a week); per-batch recipes and
shopping list; month list. Energy shows per plate only, never summed. `test-plan-model.mjs`.

### 4-week insights (Insights.jsx, suggest.js, insights.css)
Macros by week (grams, no energy); Micros: the week's plate breaks into nutrient jars stacked by the foods that filled
them, lowest first, against the atlas planner's sourced reference amounts × home-cooked days. Tap a nutrient: your
sources, foods that usually carry it (USDA ids), and swaps/adds placed in a meal ("Day A · Breakfast, 3× a week") that
apply from a chosen week via `applyChange` (copy-on-write, earlier weeks untouched; undo). Scoring is in suggest.js's
header. Plant foods are never suggested for B12 unless their USDA record shows it (fortified soy milk).
`test-suggest.mjs`.

### World foods, dishes and recipes (world.js, dish.js, RecipeImport.jsx, functions/api/dish.js)
- `world-foods.json` (lazy, ~306 KB gzip): USDA FNDDS 2021–2023 (5,263 survey foods with USDA portion weights: dal,
  idli, dosa, biryani, pho, pad thai, sushi, injera, sambar…) + IFCT 2017 (542 foods, local names; grams only).
  Generator: `scripts/plate/build-world-foods.mjs`.
- Paste or upload a recipe (.txt/.md): each line is matched (core → world), "Serves 4" divides it, method text is
  ignored, "to taste" is skipped, ranges take the middle. **Grains and pulses are read dry** unless the line says cooked
  (`<key>-dry` records; toor/arhar dal = pigeon peas). The dish becomes one plate item (`dish:<hash>`) whose nutrients
  are the sum of its sourced ingredients; it travels inside share links.
- A dish name the tables don't know → "Estimate the recipe" → `/api/dish` (Groq) proposes an ingredient list only; every
  number still comes from USDA/IFCT; labelled "Estimated recipe — check it". Needs `GROQ_API_KEY` on the Pages project.
  `test-dish.mjs`.

## Round 3 (2026-11-03): combining foods into dishes, dish names that split, a mic that keeps listening
Amit asked for: foods that can combine to sparkle; holding/dragging one makes its partners glow in that dish's colour;
dropping it on a partner merges them into the dish; the reverse (say a dish name, it splits into usual amounts you can
edit); all of it by voice; and the mic must not stop early ("one glass of milk, one cup of oatmeal" cut off after the
milk) — keep going until stopped, ask "Are you still there?" after a while, "no" stops.

### Combos (combos.js)
- `COMBOS`: 33 everyday dishes across cuisines (dal chawal, khichdi, rajma chawal, chana masala, curd rice, fried rice,
  rice and beans, burrito, salmon bowl, tofu stir-fry, miso soup, pasta al pomodoro, bolognese, mac and cheese,
  omelette, shakshuka, toasts, porridge, parfait, smoothie, mango lassi, fruit/greek/kachumber/green salad…). Each has
  `need` groups (alternatives with `|`), `also` foods that join in, and a `split` list: an ordinary home portion, a
  starting point to edit, not a claim about anyone's recipe.
- `combosOn(items)`: dishes the plate can make now (each need group takes a different item; a dish wholly inside a
  bigger one gives way; at most 4, colours `--bp-combo-0..3` per world). `combine()` makes a `dish:` food with
  `buildDish` (moved here from dish.js; recipes use it too) from **the plate's own amounts**, so totals don't change.
  `splitDish()` puts the ingredients back, scaled to how much of the dish is on the plate.
- Dish items count as their ingredients in the Healthy plate view and the shopping list (`expandDishes` in lib.js).
- World dishes with no ingredient list (FNDDS sambar…): "Show its ingredients" asks `/api/dish` for a list, scaled to
  the same energy as the table entry, labelled as AI-suggested.

### UI (Workbench.jsx, build.css)
Sparkles on foods that make a dish; long-press (280 ms) or drag lights partners in the dish colour; the ghost says
"Make <dish>" over a partner; dropping slides the foods together and pops the dish. A chip per dish ("Porridge — Whole
milk + Rolled oats · Combine") works by tap/keyboard. The amount editor has "Split into ingredients".

### Voice (lib.js interpret, hooks.js useSpeech)
- A dish name lands as its ingredients ("dal chawal", "two plates of shakshuka" = ×2); exact food names and aliases
  win over dish names (dish names were removed from food aliases: omelette, porridge, salad, burrito). Joiners inside a
  dish name don't split it ("rice and beans", "mac and cheese"). Correcting or scratching a spoken dish removes all of
  its foods (`grp`).
- "combine them / mix it all / make it a dish / turn them into shakshuka", "split it / break down the burrito".
- Listening restarts itself when the browser ends a session (silence, ~1 min limits, Android) and appends the new
  words; it stops only on the button, "stop listening / that's all / I'm done", the tab being hidden, or "Still
  there?" (after 45 s of silence; "yes" or just talking continues, "no" or 20 s of nothing stops). A fixed pill shows
  "Listening until you stop" with a Stop button, so it is visible while scrolling.
- Tests: `scripts/plate/test-combos.mjs` (table integrity, matching, totals unchanged, split, voice). `npm run
  test:builder` now runs all five plate tests.

### Round 3b (2026-11-03): Healthy Eating Plate layout, big mic, speech robustness
- **Plate drawn as the Healthy Eating Plate graphic** (`PLATE_ZONES`/`PLATE_SIDES`, `spotFor` in lib.js; `PlateZones` in
  Workbench.jsx): whole grains top right ¼, healthy protein bottom right ¼, vegetables (larger) + fruits (smaller) the
  left ½, healthy oils / water / dairy / extras beside the plate; colours follow the graphic (green, red, brown, orange)
  as tokens per world. The guide's text gives only "½ of your plate" for vegetables and fruits together, so the 3:1
  split is the drawing's, not a rule. Sections show before anything is added; a new food pops into its own section
  (or beside the plate), as far from the others as it can; dragging still places it anywhere.
- **Big mic** under the macros (`.bp-bigmic`, gently pulsing; static with reduced motion); it drives the same listener as
  the small one. The bottom "Listening" pill now shows the words being heard and what was understood.
- **Speech fixes** (Amit: run-together numbers like 1923; items landing all at once when he stopped; one misheard
  phrase swallowing the next): `implausible()` (> 3 kg, > 40 cups/pieces/spoons) falls back to the usual amount and the
  hint says what was heard; a pause in speech is marked `|` (hooks.js) and ends a phrase unless only an amount came
  before it; words nobody could place before "<amount> <food>" are skipped; and when the words stop changing for 1.1 s
  the open phrase is committed (Composer `stall`), so foods land as you speak. Tests: "speech robustness" block in
  `test-builder.mjs`.

## Round 4 (2026-12-16): delete, portions, and a pantry of 11,751 foods
- Every food on the plate has a delete button and portion controls; no need to add a food twice.
- `Pantry.jsx` + `pantry.css`: search with cuisine and diet filters. Data `more-foods.json`, built by
  `node scripts/plate/build-more-foods.mjs` from USDA SR Legacy plus 111 dishes summed from weighed ingredients
  (`dishes-spec.mjs`); cuisines in `cuisines.mjs`. Loaded only when needed.
- Vegan and vegetarian marks are given only where the ingredients can be checked; no mark means "not checked".
- Coverage: `scripts/plate/pantry-coverage.json`, shown on the dev dashboard. Checks: `test-pantry.mjs`, `test-dish.mjs`,
  `scripts/ui/regress/pantry.mjs`.

## Changelog

- 2027-01-01: "Eat a little more, to build muscle" is not offered to anyone who says they are under 18. They see the clinician note instead. To offer it again: set OFFER_MORE_UNDER_18 to true in src/plate/build/portion.js (one line).
- 2027-01-01: every link and printed address on the live site now uses one constant, src/config/site.js (SITE, SITE_HOST). relish.org.uk did not resolve; to switch back when the domain is live, change that one file. Internal calendar ids are unchanged.
