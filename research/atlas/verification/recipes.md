# Verification: recipes (second pass), 2026-09-25

Files: `src/atlas/data/recipes-south-asian.json` (44 recipes), `src/atlas/data/recipes-global.json` (30 recipes).

Method: `node scripts/atlas/build-foods.mjs` (172 of 172 referenced foods compiled, 0 missing; 171 of 171 after edits).
Per-serving nutrients came from a scratch script: sum of grams/100 × `per100g` from `src/atlas/data/foods.json`.
Percentages use adult-woman RDAs (iron 18 mg, calcium 1000 mg, protein 46 g, vitamin D 15 µg, B12 2.4 µg).
I checked every number and nutrient claim in all 74 `why` fields against the computed values. I checked every
`keeps` against USDA FSIS "Leftovers and Food Safety" (3 to 4 days) and the UK FSA "Home food fact checker"
(cooked rice at most one day in the fridge; freeze within an hour). I checked every `diet` and `contains` field
against the ingredients and the steps.

## Numeric claims checked (all 74 `why` fields)

| Item | Claim as written | Computed | Action |
|---|---|---|---|
| idli-sambar | about 16 g protein | 16 g | kept |
| pesarattu | about 20 g protein | 21 g | kept |
| khaman-dhokla | about 19 g plant protein | 19 g | kept |
| ragi-milk-porridge | nearly 500 mg calcium | 482 mg | kept |
| sattu-paratha | filling adds about 8 g protein | 7 g (40 g Bengal gram) | kept |
| namkeen-dalia | about 19 g protein | 19 g | kept |
| chicken-keema | chicken gives about 16 g protein | 15.8 g | kept |
| rajma-chawal | about 19 g protein, 15 g fibre | 19 g, 15 g | kept |
| chole | about 23 g protein | 23 g | kept |
| palak-paneer | paneer about 13 g protein | 13.2 g | kept |
| parippu | about 20 g protein | 20 g | kept |
| lau-moong | about 16 g protein | 16 g | kept |
| dimer-dalna | two eggs about 14 g protein | 12.6 g once egg weight is corrected to 100 g | corrected to "about 13 g" |
| goan-mackerel | EPA/DHA, vitamin D, B12, about 25 g protein | 25 g; D 16 µg; B12 8.7 µg; EPA+DHA 2.3 g | kept |
| panchmel | about 21 g protein, gluten-free | 21 g | kept; asafoetida step qualified (see below) |
| odia-dalma | about 16 g protein | 16 g | kept |
| kwati | about 23 g protein | 23 g | kept |
| matar-paneer | about 24 g protein | 24 g | kept |
| moong-khichdi | about 19 g protein | 19 g | kept |
| tuna-ambul-thiyal | about 24 g protein | 24.2 g | kept |
| punjabi-chicken | about 24 g protein | 23.6 g | kept |
| addon-dahi | about 180 mg calcium, 5 g protein | 182 mg, 5 g | kept |
| addon-boiled-eggs | about 13 g protein | 12.6 g | kept |
| addon-roasted-chana | 6 g protein, 8 g fibre | 5.8 g, 7.5 g | kept |
| addon-masala-chaas | about 290 mg calcium, 8 g protein | 290 mg, 8 g | kept |
| addon-peanut-chikki | about 5 g protein | 5 g | kept |
| addon-amla | well over a day's vitamin C | 126 mg (168% of 75 mg; 140% of 90 mg) | kept |
| addon-fortified-soy-milk | about 7 g protein | 7 g | kept |
| mackerel-miso-ginger-rice | more than a day of vitamin D and B12 | D 18 µg (118%); B12 9.6 µg | kept |
| misir-wot | teff has more iron and calcium than rice or wheat | teff 7.6 mg Fe, 180 mg Ca per 100 g against whole wheat about 3.6 / 34 | kept |
| tofu-bok-choy | high-calcium plate | 1240 mg | kept |
| salade-nicoise | anchovy adds EPA and DHA | 8 g anchovy gives about 0.15 g; tuna gives a similar amount | softened to "tuna and anchovy add some EPA and DHA" |
| all other `why` fields (nutrient-name claims only) | e.g. "folate and fibre", "vitamin K" | each nutrient named is present at ≥10% RDA, or is a known property (selenium, niacin, iodine, riboflavin, vitamin E are not in foods.json) | kept |

Note: the `ala` values in foods.json are 0 or missing for several USDA nut and seed rows (walnut, flax). The ALA
claims in buckwheat-kasha and chia-pudding are still true. The planner's ALA totals will undercount until
build-foods maps that nutrient for these rows.

## Ingredient mappings spot-checked (27 checked against the index TSVs)

Correct food and state: ifct:A014 parboiled milled rice (idli rice); B003 black gram dal; B021 red gram dal (toor);
A022 wheat semolina; A011 rice flakes (H. Poha); A019 wheat flour, atta; A021 wheat, bulgur (H. Dalia);
B002 Bengal gram, whole (H. Kala chana); A010 ragi; D046 drumstick (the pods, from the vegetable group, not the
leaves); E021 "Goosberry", which the index lists as amla / Indian gooseberry, and 252 mg vitamin C per 100 g
confirms it is not Cape gooseberry; L003 paneer; C008 bathua; B024 soya bean; usda:174288 chickpea flour (besan);
174284 red lentils, raw; 173412 butter oil, anhydrous (ghee); 171287 egg, whole, raw; 175119 Atlantic mackerel,
raw; 175156 skipjack, raw; 173627 chicken thigh meat, raw; 169736 pasta, dry; 174252 large lima beans, raw;
169747 teff, uncooked; 168906 soba, dry; 170392 kimchi; 172442 miso. Masarepa maps to 168922 (degermed white
cornmeal, enriched). That is acceptable, because masarepa is precooked degermed corn and not nixtamalized masa.

| Item | Mapping as written | Problem | Action |
|---|---|---|---|
| chia-pudding-mango, buckwheat-kasha-apple | usda:172456 soymilk "original and vanilla" (sweetened) | recipe wants plain fortified soy milk | changed to usda:175215 (unsweetened, with added Ca, A, D), matching addon-fortified-soy-milk |
| egg-bhurji-roti, dimer-dalna-bhaat | 110 g for "2 large eggs" | a USDA large egg is 50 g edible | changed to 100 g |

## Portions
Every main-slot serving computes to 406–642 kcal. Add-ons range from 12 to 157 kcal. Oil is 5–15 g per serving
and salt is 1–2 g. No gram amount is implausible. No changes.

## Storage (`keeps`)

| Item | As written | Guidance | Action |
|---|---|---|---|
| mujaddara-yogurt | fridgeDays 4 | rice cooked into the dish; FSA says at most 1 day | fridgeDays 1, note says freeze within an hour; +fsa-rice ref |
| bibimbap-egg-tofu | fridgeDays 3 | rice-based bowl | fridgeDays 1, note updated; +fsa-rice |
| jollof-black-eyed-peas | fridgeDays 4 | rice dish | fridgeDays 1, note updated; +fsa-rice |
| miso-tofu-rice, black-bean-burrito-bowl, tofu-bok-choy, mackerel-miso-ginger-rice | rice served on the side; note silent on the 1-day limit | FSA | note now states cooked rice keeps one day; +fsa-rice |
| kadhi-chawal, dimer-dalna-bhaat, goan-mackerel-curry-rice (SA) | note silent on rice | FSA | note now states cooked rice keeps one day; +fsa-rice |
| global refs | fsa-rice not in the file's `refs` | | added (copied verbatim from the SA file) |
| all others | 1–4 days; fish 3–4 days | FSIS 3–4 days | kept (the SA rice dishes already said one day) |

## Diet / allergen tags

| Item | As written | Problem | Action |
|---|---|---|---|
| idli-sambar | no `contains` | gingelly (sesame) oil | added "sesame" |
| methi-thepla-dahi | dairy, gluten | step 1 adds sesame seeds | added "sesame" |
| chia-pudding-mango, bircher-muesli | no gluten tag | oats are a gluten cereal under UK/EU allergen rules unless certified gluten-free | added "gluten" |
| bibimbap-egg-tofu (eggetarian) | kimchi | most kimchi contains fish sauce or salted shrimp | ingredient label now says vegan kimchi, with a warning |
| miso-tofu-rice-breakfast (no gluten tag) | miso paste | barley miso contains gluten | ingredient label now says rice or soy miso |
| panchmel-dal (why says gluten-free), moong-khichdi | asafoetida in steps | compounded hing usually contains wheat flour | step now says "gluten-free kind if needed" |
| rest | | ghee/paneer/dahi/curd are tagged dairy; eggs are tagged egg; fish and anchovy are tagged fish; atta, semolina, bulgur, soba, soy sauce, pasta, bread and couscous are tagged gluten; peanuts are tagged nuts; tofu, tempeh and edamame are tagged soy; `diet` is the strictest pattern in every case | kept |

## Summary
Checked: 74 `why` fields (32 numeric claims plus nutrient-name claims), 27 mappings, 74 portions, 74 `keeps`, 74 tag sets.
Kept 32 numeric claims. Corrected 1 number (dimer-dalna protein). Softened 1 claim (niçoise EPA/DHA). Removed 0.
Other changes: 4 mapping or gram fixes, 10 storage fixes, 7 tag or label fixes.
Validation: both JSON files parse; `node scripts/atlas/validate.mjs` reports 0 errors and 0 warnings. That
validator does not cover recipe files, so the checks above were done with the scratch script.
