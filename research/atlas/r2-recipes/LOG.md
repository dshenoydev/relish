# Queen R2 — global batch-cook recipe library (LOG)

Output: `src/atlas/data/recipes-global.json` — 30 recipes, 10 per slot, File R schema (PROTOCOL-3).
Date: 2026-09-25. No South Asian dishes (queen R1 owns those).

## Slot and diet mix
| Slot | Vegan | Vegetarian | Fish / egg / chicken |
|---|---|---|---|
| morning | chia pudding (Mesoamerican), ful medames (Egyptian), miso-tofu-rice (Japanese), buckwheat kasha (E. European), akara (Nigerian) | Bircher muesli (Swiss), arepas with beans and queso (Venezuelan) | shakshuka base (egg), Spanish tortilla (egg), salmon-dill egg muffins (salmon + egg) |
| midday | mercimek lentil soup (Turkish), tabbouleh with chickpeas (Lebanese), soba salad (Japanese), burrito bowl (Mexican), red red (Ghanaian) | mujaddara + yogurt (Levantine), minestrone + parmesan (Italian) | salade niçoise (tuna, anchovy, egg), bibimbap (egg), salmon-quinoa bowl (salmon) |
| evening | misir wot + teff + collards (Ethiopian), black bean chilli (Mexican), jollof with black-eyed peas (W. African), tofu-bok choy stir-fry (Chinese), gado-gado with tempeh (Indonesian) | spinach-ricotta lasagne (Italian), gigantes plaki + feta (Greek) | chicken-chickpea tagine (Moroccan), pasta con le sarde (sardines), miso mackerel (Atlantic mackerel) |

Oily fish for EPA/DHA: salmon x2, sardines, mackerel, anchovy. Eggs in 5 dishes.

## Per-serving check (computed from foods.json, USDA SR Legacy)
All 30 servings land 416–642 kcal (lowest akara 416, ful medames 418; highest pasta con le sarde 642
after trimming pasta 80 → 70 g). Protein 17–38 g. Notable: mackerel dish 18 µg vitamin D, 9.6 µg B12,
2.5 g EPA+DHA; salmon bowl 12 µg vitamin D; tofu stir-fry ~1,240 mg calcium (calcium-sulfate tofu);
misir wot ~10 mg iron. Vegan dishes carry no B12 except those using fortified soy milk (chia 2.1 µg,
kasha 1.7 µg) — the planner's vegan pattern should still flag B12.
Sodium outliers: ful medames ~1,190 mg (canned fava; added salt removed, step says rinse),
soba salad ~1,190 mg and minestrone ~1,000 mg (soy sauce, canned tomato, parmesan).

## Ingredient ids
Every id grepped from `research/atlas/plan/food-index-usda.tsv`; all USDA (no IFCT needed for these
cuisines). `node scripts/atlas/build-foods.mjs` → 105 foods compiled, 0 missing. Choices worth noting:
fortified soy milk = usda:172456 (0.85 µg B12, 1.1 µg D per 100 g); calcium-set tofu = usda:172475;
sardines canned in oil with bones = usda:175139; Atlantic mackerel raw = usda:175119. Proxies: arepa
flour = degermed enriched white cornmeal (168922); gigantes = large lima beans (174252); berbere =
paprika + chilli powder; teff grain stands in for injera.

## Sources
- USDA FSIS "Leftovers and Food Safety" — the live page returned 403 to both WebFetch and curl;
  read via the Wayback snapshot of 2026-09-23 (gzip body decoded locally). Confirmed text: "Leftovers
  can be kept in the refrigerator for 3 to 4 days or frozen for 3 to 4 months"; refrigerate within
  2 hours; divide into shallow containers. Page "Last Updated: Jul 31, 2020". Cited on every recipe.
- HealthyWA "Safe cooling of cooked rice" (fetched): B. cereus spores survive cooking, cool rice fast in
  shallow containers, reheating does not destroy toxin. Cited on the 8 rice dishes.
- Linus Pauling Institute "Iron" (fetched): "Vitamin C strongly enhances the absorption of nonheme
  iron". Cited where a `why` pairs vitamin C with plant iron (ful medames, akara, mercimek).
- Rejected: NHS rice page (now redirects to gov.uk, not fetched); NZ MPI rice page (empty fetch);
  ODS iron fact sheet (403).
- fridgeDays: 4 for bean/lentil/grain dishes and poultry (FSIS "up to 4 days"); 3 for fish, egg, fresh
  herb and dressed-salad dishes as a margin inside FSIS's 3–4 days.

## Wikipedia titles
Verified via the MediaWiki query API (pageimages, original) in one batch because the REST summary
endpoint returned 429 after ~15 calls; REST summary confirmed for the first 12 and Black-eyed pea.
Substitutions: "Misir wot" missing → "Wat (food)"; "Red red" exists but has no lead image →
"Black-eyed pea"; "Chia pudding" redirects to "Chia seed"; "Saba misoni" missing → "Mackerel as food";
salmon egg muffins → "Frittata"; burrito bowl → "Burrito"; black bean chilli → "Chili con carne".

## Edits after first draft
- `why` lines softened where they asserted more than ingredient data shows: removed "shiitake vitamin D"
  (raw shiitake is ~0.4 µg/100 g), "absorbable calcium" for bok choy, "complete protein" for arepas,
  "among the richest sources" for mackerel (replaced with the computed per-serving figure).

## Open questions
- Bibimbap, jollof and tofu stir-fry use rice; the planner may want a "rice reheated once" flag.
- Peanut is filed under `contains: nuts` (no `peanut` value in the vocabulary); gado-gado needs a
  peanut allergen note if the UI shows allergens.
- Teff holds its iron claim from USDA data (7.6 mg/100 g raw); some of this is thought to be soil
  contamination in older analyses — not verified here, so the claim is kept comparative and modest.

## Serendipity
- Pasta con le sarde is a single dish that covers calcium, vitamin D, B12 and EPA/DHA because the
  sardine bones are eaten — a good teaching example for "whole foods, whole animal" in the atlas.
- Calcium-sulfate tofu is one of the few plant foods that reaches dairy-level calcium per serving;
  the tofu stir-fry exceeds 1,000 mg. Worth a nutrient-page `foods[]` note (not added: needs a
  bioavailability ref beyond composition data).
