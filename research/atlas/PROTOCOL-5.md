# Nutrient Atlas — protocol, part 5: the kitchen plan (from reading to doing)

`PROTOCOL.md` and `PROTOCOL-4.md` still bind (sourcing, credibility fields, voice, the core message,
eating-disorder safety, food ids from `research/atlas/plan/food-index-*.tsv`, recipe schema from
`PROTOCOL-3.md` File R). The owner's goal for this layer: a visitor instantly understands what the
site gives them, sets a few controls, and walks away with a month of meals, shopping and kitchen
checklists, a Notion export, and a prompt that sets up weekly automation in Claude. Most people do
not want to think about nutrition; they want it automated, and they want to know what to drop first
when life goes sideways.

## Shared ids
Cook types: `cook-lover` (enjoys cooking, shops often), `prepper-weekly` (one big prep a week),
`prepper-3day` (two smaller preps), `commuter` (long commute, little time), `necessity` (cooks
because they must: budget, family, dietary need).
Flavours: `spicy`, `savory`, `tangy`, `sweet`, `herby`, `smoky`, `umami`, `mild`, `creamy`, `crunchy`.
Allergens (US major 9 + common extras): `milk`, `egg`, `fish`, `shellfish`, `tree-nuts`, `peanuts`,
`wheat`, `soy`, `sesame`, plus `gluten`, `mustard`, `celery`.
Equipment ids: `pot`, `pan`, `sheet-pan`, `pressure-cooker`, `rice-cooker`, `air-fryer`, `oven`,
`blender`, `food-processor`, `tawa`, `muffin-tin`, `knife-board`, `measuring`, `containers`,
`freezer-bags`, `microwave`, `slow-cooker`, `grater`, `whisk`, `mixing-bowl`.

## Recipe annotations (queen Kitchen) — `src/atlas/data/annotations.json`
```json
{ "recipes": { "<recipe id>": { "equipment": ["pot", "pressure-cooker"], "flavors": ["spicy", "savory"],
    "allergens": ["milk"], "activeMinutes": 20, "handsOff": true, "freezes": true } } }
```
Cover every recipe in `src/atlas/data/recipes-*.json` and `src/atlas/data/shorts.json`.
`activeMinutes` = hands-on time, distinct from total `prepMinutes`.

## File K — `src/atlas/data/kitchen.json` (queen Kitchen)
```json
{ "equipment": [ { "id": "pressure-cooker", "name": "...", "why": "≤25 words", "forTypes": ["prepper-weekly"],
      "priority": "essential | useful | nice", "typicalPrice": { "low": 25, "high": 90, "currency": "USD", "asOf": "2026-09", "refs": [] },
      "buy": [ { "store": "Amazon", "url": "https://www.amazon.com/s?k=..." }, { "store": "Walmart", "url": "https://www.walmart.com/search?q=..." } ],
      "notes": "≤25 words" } ],
  "containers": [ /* shared section objects: airtight snap-lock vs glass vs deli containers, BPA and
     microwaving plastics, sizes for 3-day vs weekly prep, freezer-safe, cost per container */ ],
  "cleaning": [ { "id": "dish-soap", "name": "...", "why": "...", "typicalPrice": {}, "buy": [] } ],
  "pantry": [ { "id": "cumin", "name": "Cumin seeds", "kind": "spice | oil | staple | condiment | baking",
      "cuisines": ["south-asian", "mexican", "middle-eastern"], "why": "≤20 words", "keeps": "≤15 words",
      "typicalPrice": {}, "where": ["indian-grocery", "supermarket", "warehouse-club"] } ],
  "storage": [ /* shared section objects: fridge 3–4 days, freezer times by food (USDA FSIS),
     thawing safely, reheating, labelling */ ],
  "refs": [] }
```
Buy links must be plain search URLs (no affiliate tags, no specific product endorsements). Prices
are ranges seen on dated retailer pages or published reviews; say "as of".

## File S — `src/atlas/data/shorts.json` (queen Shorts)
```json
{ "shorts": [ { "id": "...", "title": "Protein banana muffins", "creator": "channel or handle", "platform": "youtube | tiktok",
      "url": "https://www.youtube.com/shorts/<id>", "embedId": "<video id>", "thumbnail": "https://i.ytimg.com/vi/<id>/hqdefault.jpg",
      "recipeSource": "URL of the creator's own written recipe (description or blog) the ingredients come from",
      "cuisine": "...", "slot": "addon | morning", "diet": "...", "contains": [],
      "ingredients": [ { "food": "usda:...", "grams": 40, "as": "rolled oats" } ], "servings": 6,
      "steps": ["in our own words, ≤5 steps"], "creatorClaim": "≤20 words: what the creator says (e.g. '15 g protein each')",
      "why": "≤25 words" } ],
  "sections": [ /* can a treat be healthy; protein-treat reality check; what fitness creators get
     right and wrong (studies of nutrition content on TikTok/Instagram/YouTube); "too good to be true" */ ],
  "refs": [] }
```
Rules: official embeds only (YouTube: verify via https://www.youtube.com/oembed?url=...&format=json;
TikTok: https://www.tiktok.com/oembed?url=...). Never download, scrape or copy transcripts; take
ingredients only from text the creator published (description, pinned comment, or their blog). Write
steps in your own words. Skip any video without a written recipe. Mix of cuisines (South Asian,
East Asian, Latin, Middle Eastern, Western bakes). The ingredients are recomputed by the king's
script; the creator's own nutrition claim is shown separately as a claim.

## File T — `src/atlas/data/triage.json` (queen Substitute)
```json
{ "sections": [ /* when not to listen to a recipe: AI-generated recipes; recipes that optimise taste;
     halving oil, salt and sugar (what each does in cooking and baking); which ingredients can be
     skipped with least loss; substitutions; nutrition vs taste vs cultural authenticity; quickest
     ingredients (frozen veg, canned pulses, rotisserie, eggs, curd); is meal prep worth your time */ ],
  "dropFirst": [ { "rank": 1, "item": "Garnishes and extra sauces", "keep": "Protein and vegetables", "why": "≤30 words", "refs": [] } ],
  "cookTypes": [ { "id": "commuter", "name": "The long-commute worker", "portrait": "≤30 words", "timePerWeek": "≤15 words",
      "strategy": "≤50 words", "pitfalls": "≤30 words", "refs": [] } ],
  "refs": [] }
```

## File G — `src/atlas/data/groceries.json` (queen Groceries)
```json
{ "channels": [ { "id": "instacart", "name": "Instacart", "kind": "delivery-marketplace | restaurant-delivery | retailer-delivery | in-store | warehouse | ethnic-grocery",
      "howPricesWork": "≤40 words (markups, service fees, delivery fees, tips, memberships)",
      "numbers": [ { "label": "...", "value": "...", "refs": [] } ], "bestFor": "≤25 words", "watch": "≤25 words", "refs": [] } ],
  "sections": [ /* cost-benefit by channel and location (urban, suburban, rural); the value of time;
     coupons and weekly ads (which days circulars change); Indian and other ethnic grocers; warehouse
     clubs; store brands */ ],
  "prices": [ { "food": "usda:...", "label": "...", "pricePer100g": 0.0, "currency": "USD", "year": 2025, "source": "ref id", "note": "..." } ],
  "refs": [] }
```
`prices`: fill sourced US prices for as many foods in `src/atlas/data/foods.json` as possible (BLS
Average Price Data, USDA ERS). Merge-friendly with `cost.json` (same shape).

## File H — `src/atlas/data/household.json` (queen Household)
```json
{ "energyByAge": [ { "ageFrom": 4, "ageTo": 8, "sex": "any", "kcal": 1400, "note": "moderately active, DRI EER", "refs": [] } ],
  "allergens": [ { "id": "sesame", "name": "Sesame", "labelled": "US since 2023 (FASTER Act)", "hides": "≤25 words", "swap": "≤25 words", "refs": [] } ],
  "sections": [ /* portions for a household with children (energy by age, why kids are not small
     adults, protein and iron needs); cooking for allergies and cross-contact; prep frequency and
     food safety; freezing strategy for bi-monthly preps; planning for "off the rails" weeks
     (implementation intentions, flexible vs rigid restraint, a default fallback meal); keeping a
     fridge inventory; coupons without detours */ ],
  "refs": [] }
```
energyByAge: DRI estimated energy requirement bands (2023 NASEM update if available) for ages 1–3,
4–8, 9–13, 14–18 by sex, and adults; used to scale portions per household member.
