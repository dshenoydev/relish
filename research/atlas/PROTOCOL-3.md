# Nutrient Atlas — protocol, part 3: the plan builder

`PROTOCOL.md` still binds (fetch before you cite; `authors` + `expertise` on every ref; omit empty
keys; voice; word limits; banned words; do-not-cite list). Refs live in a top-level `refs` array.

## What the owner asked for
"Prototypes that we can combine" (e.g. the weightlifting thinker), "knobs" to set commitment level
and activities, and a nutrition plan that changes with them, "assuming we work twice a week for 4
weeks (so that's 8 batches of 3 unique meals each)". Interpreted as: batch-cook twice a week for
4 weeks → 8 cooking sessions → each makes 3 dishes (morning, midday, evening) that are eaten for
3–4 days → 24 unique dishes over the month, no repeats. Twice a week matches the food-safety rule
that cooked leftovers keep 3–4 days in the fridge (USDA FSIS), so every dish must keep that long
(or freeze).

Relish policy: no calorie counters, no weight graphs, no streaks. The planner outputs portions and
nutrient coverage; energy arithmetic is available but never the headline.

## File P — `src/atlas/data/planner.json` (queen K)
```json
{
  "prototypes": [ {
    "id": "strength", "name": "The weightlifter", "wiki": "Weightlifting",
    "blurb": "≤30 words",
    "activity": { "metLight": 3.5, "metModerate": 5.0, "metVigorous": 6.0, "compendiumCodes": "02054, 02050 ...", "refs": [] },
    "defaultSessions": 3, "defaultMinutes": 60,
    "proteinGPerKg": { "light": 1.2, "moderate": 1.6, "vigorous": 2.0, "refs": [] },
    "carbGPerKgPerTrainingHour": null,
    "sweat": { "litresPerHour": 0.8, "refs": [] },
    "adjustments": [ { "nutrient": "creatine", "text": "≤35 words: what changes and why", "evidence": "strong|moderate|weak|none", "refs": [] } ],
    "whatChanges": "≤60 words: in plain language, how this life changes the plate",
    "refs": [] } ],
  "baseline": {
    "bmr": { "equation": "Mifflin-St Jeor", "male": "10w + 6.25h − 5a + 5", "female": "10w + 6.25h − 5a − 161", "refs": [] },
    "pal": { "sedentary": 1.4, "light": 1.55, "refs": [] },
    "proteinGPerKg": { "rda": 0.8, "india": 0.83, "olderAdult": 1.0, "refs": [] },
    "carbGPerKgByDailyTrainingMinutes": [ { "upTo": 0, "gPerKg": 3 }, { "upTo": 60, "gPerKg": 5 }, { "upTo": 180, "gPerKg": 7 }, { "upTo": 999, "gPerKg": 8 } ], "carbRefs": [],
    "fatMinPctEnergy": 20, "fatRefs": [],
    "fiberGPer1000kcal": 14, "fiberRefs": [],
    "waterBaseLitres": { "female": 2.0, "male": 2.5 }, "waterRefs": [],
    "sodiumMaxMg": 2000, "sodiumRefs": [],
    "goals": [ { "id": "maintain", "energyFactor": 1.0 }, { "id": "lean", "energyFactor": 0.85, "proteinFloorGPerKg": 1.6 }, { "id": "gain", "energyFactor": 1.1 } ], "goalRefs": [],
    "exclusions": "≤50 words: who should not use this and should see a clinician (pregnancy, under 18, eating-disorder history, kidney disease, diabetes on medication ...)"
  },
  "rda": { "female_19_50": { "calcium": 1000, "iron": 18, "...": 0 }, "male_19_50": {}, "female_51_plus": {}, "male_51_plus": {}, "refs": [] },
  "rdaIndia": { "female": {}, "male": {}, "refs": [] },
  "patterns": [ { "id": "vegan", "name": "Vegan", "adjustments": [ { "nutrient": "vitamin-b12", "text": "...", "evidence": "strong", "refs": [] } ] } ],
  "refs": []
}
```
Prototype ids: `strength`, `endurance`, `thinker`, `shift-worker`, `heat-labour` (hot climate or
physical labour, heavy sweat), `walker` (daily walking/active commute). Pattern ids: `omnivore`,
`pescatarian`, `eggetarian`, `vegetarian` (lacto), `vegan`. RDA nutrient keys (camelCase):
`calcium, iron, magnesium, potassium, zinc, vitaminA, vitaminC, folate, vitaminB12, vitaminD,
vitaminB6, choline, vitaminK` (units: mg, except vitaminA/folate/B12/D/K in µg).

## File R — `src/atlas/data/recipes-<queen>.json` (queens R1, R2)
```json
{ "recipes": [ {
  "id": "masoor-dal-palak", "name": "Masoor dal with spinach", "cuisine": "North Indian",
  "slot": "morning | midday | evening | addon",
  "diet": "vegan | vegetarian | eggetarian | pescatarian | omnivore",
  "contains": ["dairy", "egg", "fish", "poultry", "meat", "gluten", "nuts", "soy", "sesame"],
  "ingredients": [ { "food": "usda:174284", "grams": 60, "as": "red lentils, raw" } ],
  "steps": ["≤5 steps, ≤20 words each"],
  "prepMinutes": 35,
  "keeps": { "fridgeDays": 4, "freezes": true, "note": "≤20 words" },
  "why": "≤25 words: what this dish carries, nutritionally",
  "wiki": "Dal",
  "refs": [] } ],
  "refs": [] }
```
- `diet` = the strictest pattern it fits (a vegan dish fits everyone).
- `ingredients` are **grams per serving, raw/as-purchased weight**, and every `food` id must exist in
  `research/atlas/plan/food-index-usda.tsv` (`usda:<fdc_id>`) or `food-index-ifct.tsv`
  (`ifct:<code>`). Prefer IFCT for Indian staples (atta, millets, dals, paneer, Indian greens) and
  USDA for the rest and for B12/vitamin D/EPA/DHA sources (IFCT lacks B12). Include oil, salt
  (USDA "Salt, table" usda:173468 if present — check), and spices only if ≥2 g.
- A serving should be a realistic single-meal portion for an average adult (roughly 350–650 kcal for
  main slots); the planner scales portions up or down per person.
- `keeps.fridgeDays` ≤ 4 unless a source says longer; cite USDA FSIS "Leftovers and Food Safety"
  (and any dish-specific storage source). Rice dishes: note cooling promptly (Bacillus cereus).
- `steps` concise and doable; no brand names.
