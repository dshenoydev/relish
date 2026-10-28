# Verification: kitchen.json and annotations.json (2026-09-27)

Independent verifier, fresh context. Every source cited in `src/atlas/data/kitchen.json` was fetched
(FSIS and FoodSafety.gov through Internet Archive copies, since the live sites return 403 to scripts;
Target through WebFetch; PubMed through NCBI E-utilities). `node scripts/atlas/validate.mjs`: 0 errors,
0 warnings. JSON parses. Nothing in either file is on `research/00-king/do-not-cite.json`.

## annotations.json: allergens (priority check)

**Scope: all 107 recipes, not a sample** (44 South Asian, 30 global, 33 shorts). I read each recipe's
ingredient list *and* its steps (tempering, garnishes and "scatter nuts" often live in the steps),
then ran a keyword scan over the same text with negative lists (soy/oat/almond/coconut milk, nut butters,
rice/ragi/bajra/besan/makki/teff flours, tamari, rice noodles, glutinous rice flour).

**Result: no allergen misses found.** Every flag the scan raised was a false positive or a documented
judgement call:
- Mustard from tempering in steps (idli-sambar, upma, poha, dhokla, bisi bele bath, parippu,
  tomato pappu) is flagged; panch phoron, mustard oil and sarson/rayo greens are flagged.
- Sesame from steps (methi thepla, date-tahini balls coating) is flagged.
- Tree nuts from steps ("scatter nuts" in paneer bread pudding, pistachios in matka kulfi) are flagged.
- Groundnut oil flags `peanuts` (a stricter-than-US rule, reasonable for unrefined Indian oil).
- Oats flag `gluten`; oat milk flags `gluten`; rye bread flags wheat + gluten; every `wheat` has `gluten`.
- Unspecified protein powder is treated as whey (`milk`); vegan/soy protein is not.
- `contains` in each recipe is fully mirrored in the annotation allergens (dairy→milk, nuts→tree-nuts
  or peanuts, etc.); all allergen and equipment ids are in the PROTOCOL-5 shared lists.

Residual label-check items (not fixable from the ingredient text; the schema has no `mayContain`):
asafoetida in panchmel dal and moong khichdi (recipes already say "gluten-free kind if needed");
commercial sambar, bisi bele bath, saaru and chole masala powders often contain hing (wheat); vegan
kimchi in bibimbap (most kimchi has fish or shrimp); dark chocolate in the microwave cookie and
chocolate chips (milk, soy lecithin); barley miso (recipe text already warns). Recommend a
`mayContain` field.

Empty allergen lists are omitted rather than `[]` (e.g. rajma-chawal, akara); `engine.js` reads
`ann(r).allergens || []`, so this is safe. `addon-fortified-soy-milk` has no `equipment` key (nothing
needed); also safe.

**Equipment / activeMinutes:** all 107 checked. No `activeMinutes` exceeds `prepMinutes`; equipment
matches the steps (pressure cooker where the steps say whistles or pressure-cook, tawa for rotis,
muffin tin + oven for egg muffins, blender for batters). No changes needed.

## kitchen.json

Verified and unchanged:
- FSIS leftovers (31 Jul 2020): 3 to 4 days fridge, 3 to 4 months freezer, 2 h / 1 h above 90 °F,
  shallow containers, hot food straight into fridge, 165 °F, rolling boil for sauces/soups, covered
  microwave-safe glass or ceramic dish, cold spots, standing time, moist heat destroys bacteria.
- FSIS freezing (9 Aug 2024): chart (soups/stews, casseroles, cooked meat 2 to 3; cooked poultry 4;
  uncooked ground 3 to 4; uncooked poultry parts 9 months), freezer burn, full freezer ~2 days /
  half ~1 day, safe indefinitely at 0 °F.
- FSIS Big Thaw (15 Jun 2013): 1 lb needs a full day in fridge; ~1 lb in cold water in an hour or
  less, water changed every 30 min; fridge-thawed food may be refrozen; microwave-thawed cooked at once.
- FoodSafety.gov cold chart (reviewed 19 Sep 2023): salads 3 to 4 days, "does not freeze well";
  ground meat/poultry 1 to 2 days; fatty fish 2 to 3 months; pizza 1 to 2 months.
- FSIS cutting boards (27 Aug 2024): 1 tbsp unscented bleach per gallon, flood, stand, rinse, air dry.
- FDA BPA page (current as of 20 Apr 2023): "BPA is safe at the current levels occurring in foods."
- EFSA (19 Apr 2023): TDI ~20,000 times lower (0.2 ng/kg bw/day), immune effects, average and high
  consumers in all age groups exceed it. EC (19 Dec 2024): ban adopted, 18-month phase-out for most products.
- FDA chemistry guidance: microwave-only containers tested 15 min at 130 °C (fat) and 100 °C (aqueous).
- UK FSA fact checker (updated 21 Aug 2026) and HealthyWA: rice rules; toxin not destroyed by reheating.
- ARS 2007 (Sharma, Mudd): microwave 1 min 99.99999%, dishwasher 99.9998%.
- Illinois Extension: mix sanitiser fresh daily; hot-cycle dishcloths.
- Prices: cumin $9.59 (Quicklly) and $10.99 (ISG) per 14 oz confirmed. Target spot-checks (5 searches:
  electric pressure cooker $70.99–139.99, chef knife, sheet pan, freezer bags, glass containers) all
  consistent with the stated ranges.
- Buy links: all 93 checked programmatically: plain `amazon.com/s?k=`, `walmart.com/search?q=`,
  `target.com/s?searchTerm=` with no other parameters (no affiliate or tracking tags). All price
  ranges carry `asOf: 2026-09`.

Corrected (in place):
1. **Hussain 2023 overstated.** The abstract says "some containers" released up to 4.22 million micro-
   and 2.11 billion nanoplastics/cm² in 3 min of microwaving; it does not say polypropylene specifically,
   and six months of fridge/room-temperature storage *also* released millions to billions (we had
   "far fewer"). Label, value and body rewritten to match.
2. **Microwaving plastics vs FDA.** "Heating food in it is the thing to avoid" was stronger than FDA.
   Now: microwave-safe plastics are migration-tested for that use (FDA protocol, 130 °C/15 min), but
   heat is when plastic sheds most particles, so we reheat in glass as a precaution.
3. **Thawing rule** cited `fsis-freezing` for "sink without cold water, warm car". FSIS actually says
   never thaw on the counter, in hot water, or in a garage, basement or car. Rule reworded, `fsis-thaw` added.
4. **Rice reheating.** FSA says defrost frozen rice in the fridge, then reheat until steaming; we had
   "reheat from frozen". Fixed. "UK allows reheating rice and cooked-frozen meat only once" → FSA says
   rice, and meat in the microwave, once.
5. **ARS sponge figure.** 37–87% applied to bleach, lemon juice, water *and* untreated sponges, not
   bleach alone. Note reworded.
6. **Spice shelf life.** McCormick gives ground spices 2–4 years and blends/herbs 1–3 years; OSU gives
   6 months. "Best within about a year" (chilli powder, paprika, ancho) and "6 months to 2 years"
   (turmeric) matched neither source. They now read "6 months to 4 years, depending on the source".
   Sumac/za'atar blends 1–2 → 1–3 years. The stove-ledge rule now attributes it to McCormick
   ("moisture" dropped; it isn't in the cited text).
7. **OSU miscitations.** OSU has no dried-pulse row, so the `osu-pantry` ref was removed from dals and
   whole pulses; the text stayed. Oats "6 to 12 months" → "about 6 months" (OSU: cooked cereal before
   preparation, 6 months).
8. **Glass container cost** "$5 to $6" → "$4 to $6" (Target store-brand 5-pack at $20; Pyrex 10-pc $27.99).
9. **Freezer bags**: 20–26 cents applies to slider bags; a note now says plain store-brand zip-top bags cost less.
10. Unsourced absolutes softened: "Replace gaskets yearly" → "when it hardens or leaks";
    asafoetida "Most brands cut it with wheat flour" → "Many brands … check the label".

Not changed but noted: FSIS microwave page ("never microwave margarine tubs, take-out containers")
returned 404 through the Archive, so that rule rests on the FDA protocol alone, which supports it.
Rice: the US FoodKeeper (4–6 days for cooked rice) could not be fetched; the text contrasts the FSA
rule with the general 3-to-4-day leftover rule, which is accurate.
