# Recipe card format (shared by the recipes work and the "Let's go" tools)

Proposed 2026-12-26 by the plan worker. One JSON object per recipe. It is the shape the site's 74 recipes already
have in `src/atlas/data/recipes-*.json`, plus three optional fields (`aka`, `serves`, `photo`). A reader's typed words
("yogurt bowl") are matched against `name`, `aka` and the ingredient names, so those three decide what gets found.

```json
{
  "id": "egg-bhurji-roti",
  "name": "Egg bhurji with rotis",
  "aka": ["anda bhurji", "scrambled eggs, Indian style", "masala scrambled eggs"],
  "cuisine": "North Indian",
  "slot": "morning",
  "diet": "vegetarian-with-egg",
  "contains": ["egg", "gluten"],
  "serves": 2,
  "prepMinutes": 15,
  "ingredients": [
    { "as": "eggs", "grams": 200, "food": "usda:171287" },
    { "as": "onion, chopped", "grams": 80, "food": "usda:170000" }
  ],
  "steps": ["Soften the onion and chilli in oil.", "Add tomato and turmeric; cook two minutes.", "Stir in beaten eggs until just set."],
  "keeps": { "fridgeDays": 1, "freezes": false, "note": "Best fresh." },
  "why": "One sentence on what the plate gives, sourced like every other claim on the site.",
  "refs": ["fsis-leftovers"],
  "photo": ""
}
```

## Rules the tools rely on
- **`id`**: lower case, hyphens, never reused. Notes saved on a reader's device point at it.
- **`name`**: what a person would call the dish. **`aka`**: other names people type, including transliterations
  (dahi / curd / yogurt, omelette / omelet). No brand names.
- **`contains`**: allergens, from this fixed list only: `dairy`, `egg`, `gluten`, `nuts` (tree nuts and peanuts; say
  which in `ingredients`), `soy`, `fish`, `shellfish`, `sesame`, `mustard`, `poultry`, `meat`. It must be complete for
  the ingredients listed: the tools print it at every match and say "none listed" when it is empty, so a missing
  entry is a safety bug. `poultry` and `meat` are diet flags kept in the same list for one place to look.
- **`ingredients[].as`**: the words that go on the shopping list. `grams` is for the whole recipe. `food` (a
  `usda:<fdc id>` or `ifct:<code>`) is optional for the tools and needed for the nutrient views.
- **`slot`**: `morning`, `midday`, `evening`, `snack` or `any`. **`diet`**: `vegan`, `vegetarian`,
  `vegetarian-with-egg`, `pescatarian` or `omnivore`.
- **`steps`**: short imperative sentences. **`prepMinutes`**: hands-on plus cooking time; it sets the length of the
  calendar block.
- No health claim in `name` or `aka`. Claims go in `why` with `refs`.

## Where the tools read it
`node scripts/articles/build-go-data.mjs` copies every recipe file matching `src/atlas/data/recipes-*.json` into the
small file the article tools load (`src/articles/go/data/recipes.json`): name, aka, slot, diet, contains, ingredient
words and grams, steps, minutes. A new file in that folder with this shape is picked up on the next build; nothing
else needs editing. If the recipes work prefers another folder, change the one glob in that script.
