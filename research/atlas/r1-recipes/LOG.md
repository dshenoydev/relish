# Queen R1 — South Asian recipe library (LOG)

Output: `src/atlas/data/recipes-south-asian.json` (File R schema, PROTOCOL-3). 44 items:
12 morning, 12 midday, 12 evening, 8 add-ons.

## Coverage
| Slot | Vegan | Vegetarian (dairy) | Egg / fish / chicken |
|---|---|---|---|
| Morning | 6 | 4 | 2 (egg bhurji; chicken keema matar) |
| Midday | 6 | 4 | 2 (dimer dalna; Goan mackerel curry) |
| Evening | 6 | 4 | 2 (tuna ambul thiyal; Punjabi chicken curry) |

Regions: Tamil Nadu, Andhra/Telangana, Karnataka (x3 incl. ragi mudde, ragi porridge, bisi bele bath),
Kerala (x2), Maharashtra, Gujarat (x3), Rajasthan (x2), Punjab/Jammu/Delhi (x6), Uttar Pradesh (x2),
Bihar, Bengal, Odisha, Goa, Sri Lanka (x2), Pakistan, Bangladesh, Nepal (x2).
Add-ons: dahi, boiled eggs, roasted chana, moong sprouts chaat, masala chaas, peanut chikki, amla,
fortified soy milk.

## Nutrition check (per serving, from foods.json after the unit fix below)
All 36 main dishes land at 406–595 kcal and 11–33 g protein. Highlights: sarson saag + chaas
668 mg calcium; ragi mudde + amaranth saaru 618 mg; palak paneer 490 mg; ragi-milk porridge
482 mg. Goan mackerel: 0.9 g EPA + 1.4 g DHA, 16 µg vitamin D, 8.7 µg B12. Every `why` number
was checked against these totals and corrected where it drifted (idli 16 g, rajma 19 g, etc.).
Sodium is 600–1,140 mg per dish, mostly from the 1.5–2 g salt listed.

## Bug found and fixed in `scripts/atlas/build-foods.mjs`
The `@ifct2017/compositions` CSV stores every nutrient in **grams per 100 g** (ragi `ca` = 0.364,
spinach `cartb` = 0.002605, egg `f22d6n3` = 0.0757). The script passed those through as mg/µg,
so every IFCT food showed ~0 calcium, iron, vitamin C, folate, vitamin A (ragi calcium 0.364 mg
instead of 364 mg), and it divided fatty acids by 1,000 when they were already grams. Fixed:
g→mg for minerals, vitamin C and B6; g→µg for folate, retinol, beta-carotene, vitamins D and K;
fatty acids left as g. This affects every recipe file, including R2's IFCT ingredients.
Also: IFCT lists ergocalciferol in many plant foods (ragi 41 µg/100 g, groundnut 7 µg) that is
not credible dietary vitamin D; the script now counts IFCT vitamin D only for animal foods and
mushrooms. The `local` name now takes the Hindi name (was the single letter "A").
Known oddity left alone: IFCT mackerel (P034) `vitb6c` = 0.1 g (100 mg), clearly a source typo;
no recipe uses it (we use USDA mackerel).

## Keeping and food safety (refs)
- `fsis-leftovers` (USDA FSIS, read via the 2026-09-23 archived copy because fsis.usda.gov
  blocks non-browser clients): leftovers 3–4 days chilled, 3–4 months frozen, refrigerate within
  2 hours in shallow containers, reheat to 165 °F. So `fridgeDays` never exceeds 4.
- `fsa-rice` (UK Food Standards Agency, Home food fact checker, 21 Aug 2026, fetched):
  *"Keep rice in the fridge for no more than one day until reheating"*; freeze within an hour;
  reheat once; Bacillus cereus spores survive cooking. `wa-rice` (HealthyWA, fetched): cool fast in
  shallow containers under 10 cm.
- Consequence: one-pot rice dishes (idli, poha, bisi bele bath, moong khichdi) carry
  `fridgeDays: 1, freezes: true` with a "freeze within an hour" note. Curry + rice dishes carry the
  curry's 3–4 days and a note to cook rice fresh or freeze it. Puttu, ragi mudde and makki roti are
  flagged "make fresh".
- Poha is marked a weak keeper (1 day, not frozen), as the brief anticipated.
- `ods-iron` (NIH ODS iron fact sheet, archived copy 2026-09-21; the live page returns 403 to
  scripts): ascorbic acid, meat, poultry and seafood enhance nonheme iron. Used where a `why`
  mentions lemon/amla with dal, or haem iron.

## Ingredient id choices
- IFCT for rice, millets (ragi A010, bajra A003, jowar), atta A019, semolina, rice flakes, bulgur
  (dalia proxy), all dals and whole pulses, Indian greens (amaranth, mustard, bathua, methi,
  spinach), paneer L003, jaggery, coconut, tamarind, amla.
- USDA for eggs, dahi (whole-milk yogurt 171284), milk, chaas (cultured buttermilk 170874), ghee
  (butter oil 173412), chicken thigh 173627, mackerel 175119, skipjack tuna 175156, kabuli chana
  173756, besan 174288, moong sprouts 169957, coconut milk 170173, fortified soy milk 175215, oils,
  salt 173468, sugar.
- Proxies stated in `as`: sattu and roasted chana use raw whole bengal gram B002; puttu flour uses
  raw milled rice; goraka uses tamarind; Indian mackerel uses Atlantic mackerel values.
- `build-foods.mjs` reported 0 missing ids (172 foods compiled across R1 + R2).

## Wikipedia titles
All verified via the REST summary API to exist with an image, using canonical titles
(e.g. `Bisi Bele Bhat`, `Sarson ka saag`, `Kwati (soup)`). Dishes without an imaged page fall back to
the cuisine or the key ingredient: Kadala curry → `Puttu`; dal bhat → `Nepalese cuisine`;
dalma → `Cuisine of Odisha`; tomato pappu → `Andhra cuisine`; panchmel dal → `Rajasthani cuisine`;
dimer dalna → `Bengali cuisine`; chicken curry (no image) → `Punjabi cuisine`; Goan fish curry →
`Indian mackerel`; ambul thiyal → `Skipjack tuna`; sattu paratha → `Paratha`.

## Rejected
- Kiribath and string hoppers (Sri Lanka): rice-based and poor keepers; parippu and ambul thiyal
  represent Sri Lanka instead.
- Halwa puri, misal pav: heavy, fried, not batch-friendly.
- Rohu/hilsa via IFCT: IFCT has no B12 and the brief asks for USDA fish; used USDA mackerel and tuna.
- "Complete protein" wording for bajra khichdi: dropped as overstated.

## Open questions for the king
- `fridgeDays` is a single number per dish; for curry + fresh rice it reflects the curry. If the
  planner needs a separate rice flag, a `rice: true` key would make the rule explicit.
- The soy milk USDA row (175215) carries 1.1 µg B12/100 g even though its name lists only calcium,
  A and D; the `why` tells readers to check their label.

## Serendipity
- Ragi is the calcium-richest cereal in IFCT 2017 (364 mg/100 g; next is quinoa at 198). A ragi
  mudde with an amaranth-leaf saaru reaches ~620 mg calcium with no dairy at all — a strong
  answer for vegan South Asian calcium.
- Kwati, the Newar mixed sprouted-bean soup, is the most protein-dense vegan plate in
  the set (23 g) and is built on sprouting, which the family can do between cook days.
- The FSA's one-day rule for cooked rice sits awkwardly with a "cook twice a week" plan; the
  South Asian answer is already in the kitchen: batch the dal, cook rice fresh (15 minutes), or
  freeze rice portions within the hour.
