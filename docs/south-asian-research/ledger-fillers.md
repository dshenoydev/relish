# Source ledger: fillers (foods and cuisines that supply what a dal-and-rice plate runs low in)

Date: 2026-12-29. Files: `cards-fillers.json` (10 cards), `fillers-dishes.json` (nutrient -> dish ids, with method and values under `_method` / `_values`).

## Summary (5 lines)
1. **H1 ("dal lacks leucine")**: not supported by the data. Cooked lentils carry 73 mg leucine per g protein vs 83 for cooked white rice; what lentils are short of is methionine + cystine (22 vs 44 mg per g protein), and they are rich in lysine (70 vs 36). Card fillers-9. **H2 (vitamin D)** is a status question for other topics; this topic only lists food sources (card fillers-2): few foods carry it (trout, salmon, UV-treated mushrooms, fortified milk or soy drink, egg).
2. Each card pairs per-serving values (USDA FoodData Central SR Legacy, with FDC ids) with an NIH Office of Dietary Supplements passage; 7 of 10 cards have a source quote that was string-matched against the fetched page text.
3. Could not open: USDA FDC web API (rate-limited, HTTP 429 on the shared DEMO_KEY; getting a key means creating an account, so we did not); India's own food-composition table (IFCT 2017) was not searched; iodine has no values in SR Legacy at all (0 rows for nutrient 1100), so iodine rests on the NIH table only.
4. Cuisine lists are general culinary knowledge, not cited; treat them as examples. Dish-bank values are one serving as written in dishes.js, computed by us; omega-3 and iodine are not in `foods.json`, so they were computed separately (iodine is a partial lower bound).
5. A stranger should not conclude that any person or group is deficient (these are composition tables, not intake or blood data), that a food is "good" or "bad", that table values are what the body absorbs (zinc, calcium and carotene absorption differ), or that US fortified products match foods elsewhere.

## Method for per-serving numbers
value per serving = (nutrient per 100 g in the FDC SR Legacy record) x serving grams / 100. Serving grams are ours (shown in each card's `foods`), in the usual household sizes (1 cup, 3 oz, 1 oz). Source files: SR Legacy CSV download `FoodData_Central_sr_legacy_food_csv_2018-04.zip` from fdc.nal.usda.gov (public bulk download, 6.07 MB), nutrient ids: protein 1003, calcium 1087, zinc 1095, vitamin A RAE 1106, B12 1178, D 1114, EPA 1278, DHA 1272, ALA 1404 (or total 18:3, id 1270, where only that exists: flaxseed, walnuts, and some fish, which we do not use for fish), amino acids 1213 to 1216.
Check done: for all 151 foods in `foods.json`, six nutrients vs the SR CSV by fdc id: 0 differences above 6%.

Per-dish method (also in `fillers-dishes.json._method`): sum over ingredients of per-100g x grams / 100. Worked example, `salmon-sweet-potato-broccoli` vitamin D: salmon (FDC 175168, 13.1 µg/100 g) x its grams/100 + sweet potato (0) + broccoli (0) + oil (0) = 15.72 µg per serving; the dish's B12 3.36 µg, EPA+DHA 2.58 g follow the same way. Iodine example: `baked-cod-potato-peas` = cod grams x (146 µg / 85 g, NIH ODS Table 2) + the other ingredients with a table value = 240 µg (lower bound; iodised salt and seaweed not counted).

## Ledger by kind of source
| Kind | Status | Detail |
|---|---|---|
| Food-composition tables | **read** | USDA FoodData Central SR Legacy (April 2018), bulk CSV, ~60 foods looked up by fdc id; every cited fdc id exists in the file. Walls: none. |
| Food-composition tables, web API | found, not opened | FDC API returned HTTP 429 `OVER_RATE_LIMIT` (shared DEMO_KEY, Retry-After 68221 s). A personal key needs an account: his yes. Not worked around. |
| Food-composition tables, India (IFCT 2017 / NIN) | not searched | Would be the best match for South Asian foods (drumstick leaves, ragi, paneer); gap for a later pass. |
| Guideline bodies | **read** | NIH Office of Dietary Supplements fact sheets (health professional versions): Vitamin B12 (2 Jul 2025), Vitamin D (27 Jun 2025), Zinc (6 Jan 2026), Calcium (22 Jun 2026), Vitamin A (10 Mar 2025), Omega-3 (22 Aug 2025), Iodine (5 Nov 2024). Page text retrieved in full by plain fetch; passages on food sources, absorption and at-risk groups read and quoted, other sections not read. |
| National surveys | not searched (other topics) | No intake data used here. |
| Papers / preprints / reviews | not searched | Out of scope for this topic (composition, not tendency); the other topic files carry them. |
| Trade/news, blogs, forums, other-language sources | not searched | Cuisine statements therefore have no source; flagged as culinary knowledge in caveats. |
| Our own briefs | not used | Dish values are recomputed from SR via foods.json, and foods.json was verified against SR directly. |

## Searches run (unlike vocabulary) and what came back
1. SR Legacy by food description (tofu, sardine, mackerel, herring, anchovy, oyster, seaweed, nori, drumstick, amaranth, soymilk, tahini, carrots...): found with fdc ids. **Searched and empty**: "Cheese, paneer" (0), "Millet, finger" / ragi (0), "Nutritional yeast" (0), "Fish, rohu" (0), "Bok choy" (0), "Beef, liver" (0). So no figure is given for paneer, ragi, nutritional yeast or rohu (UNVERIFIED).
2. SR nutrient rows for iodine (id 1100): **0 rows** across the whole file. Measure used: nutrient-id count in `food_nutrient.csv`. What it cannot represent: iodine in Foundation or Branded FDC datasets, which we did not open. Hence "not found in SR Legacy", not "no data exists".
3. NIH ODS fact-sheet text search for food-source and absorption sentences (B12, D, zinc, calcium, A, omega-3, iodine).
4. Direct FDC API call: blocked by rate limit (above).

## Forced-novelty pass (one place I would not normally look)
I cross-checked our own `foods.json` row by row against the raw SR file instead of trusting it. It matched (0 differences), but the pass exposed two real traps: (a) SR stores flaxseed and walnut omega-3 only as total 18:3, not as ALA, so a lookup of nutrient 1404 alone would have scored walnut and flax dishes as 0 ALA; (b) `foods.json` has no omega-3 or iodine at all. Both are handled and flagged in `_method`. It also showed that the mackerel SR record has no vitamin D value, so mackerel is not listed in that card.

## Dish-bank matches (details in fillers-dishes.json)
Top 6 per nutrient plus a `_vegetarian` list (no meat or fish; eggs and dairy allowed) and `omega3_ala` for plant omega-3. EPA+DHA has no vegetarian list: no dish without fish reaches 0.1 g.
- B12: sardine-tomato-toast, salmon-sweet-potato-broccoli, keema-matar-rice, salmon-sushi-bowl, beef-bean-chili-rice, beef-potato-skillet. Vegetarian: chia-mango-pudding and banana-oat-smoothie (via US-fortified soy milk), yogurt-berries-almonds, turmeric-milk, spinach-mushroom-omelette, shakshuka.
- Vitamin D: salmon-sweet-potato-broccoli (15.7 µg), salmon-sushi-bowl (13.1), sardine-tomato-toast (4.3), turmeric-milk (3.1), then egg dishes (2.2 to 2.3). Egg and milk dishes are low by comparison.
- EPA+DHA: salmon-sweet-potato-broccoli, salmon-sushi-bowl, sardine-tomato-toast, tuna-chickpea-salad, baked-cod-potato-peas, fish-curry-rice.
- Iodine (lower bound): baked-cod-potato-peas, fish-curry-rice, fish-tacos, yogurt-berries-almonds, turmeric-milk, spinach-mushroom-omelette.
- Zinc: beef-bean-chili-rice, beef-potato-skillet, keema-matar-rice, lamb-kofta-bulgur-bowl, oats-banana-walnut, kefir-oats-pear. Vegetarian: oats-banana-walnut, kefir-oats-pear, chana-masala-roti, greek-chickpea-salad, tofu-veg-stirfry-rice, hummus-veg-bowl.
- Calcium: tofu-sweet-potato-scramble, tofu-veg-stirfry-rice, tofu-coconut-greens-rice, miso-soup-soba, sardine-tomato-toast, chia-mango-pudding.
- Vitamin A: sweet-potato-black-bean, salmon-sweet-potato-broccoli, lentil-sweet-potato-curry, egg-sweet-potato-hash, sweet-potato-bean-hash, tofu-sweet-potato-scramble.
- Protein: chicken-burrito-bowl, chicken-tikka-salad, chicken-curry-rice, baked-cod-potato-peas, shrimp-fried-rice, beef-bean-chili-rice. Vegetarian: tofu-veg-stirfry-rice, tofu-sweet-potato-scramble, tofu-coconut-greens-rice, miso-soup-soba, lentil-veg-soup-bread, shakshuka.

## Caveats the site should carry
- The tofu dishes depend on the tofu being set with calcium salt (SR record 172475); nigari-set tofu differs. The calcium list also counts total calcium, not absorbed (NIH: about 30% from dairy and fortified foods).
- B12 and vitamin D in soy milk and milk dishes assume US-style fortification.
- Null cells in `foods.json` (roti, naan) count as 0 in dish totals.
- No dosing, targets or advice; the cards say to talk to a clinician or pharmacist about tests and supplements.
