# Queen Kitchen — log (2026-09-27)

Outputs: `src/atlas/data/kitchen.json` (28 equipment, 5 container sections, 5 cleaning items,
49 pantry items + 2 pantry sections, 6 storage sections, 56 refs) and
`src/atlas/data/annotations.json` (107 recipes: 44 South Asian, 30 global, 33 shorts).
`node scripts/atlas/validate.mjs`: 0 errors, 0 warnings.
Generator for annotations (hand table + keyword cross-check) was kept in the session scratchpad,
not the repo; rerun by hand if recipes change.

## What was searched and fetched
- **USDA FSIS** (leftovers, freezing, Big Thaw, cutting boards) returns 403 to every non-browser
  fetch. Read via Internet Archive copies (`web.archive.org/web/2026id_/…`); the refs keep the
  canonical fsis.usda.gov URLs and the "last updated" dates printed on the pages (leftovers
  31 Jul 2020, freezing 9 Aug 2024, thaw 15 Jun 2013, cutting boards 27 Aug 2024).
- **FoodSafety.gov cold storage chart** also 403; read via the Archive (last reviewed 19 Sep 2023).
- **FDA BPA page** (current as of 20 Apr 2023: "safe at current levels"), **FDA food-contact
  chemistry guidance** (microwave-only containers: 130 °C oil / 100 °C aqueous, 15 min),
  **EFSA 2023 BPA news** (TDI 0.2 ng/kg bw/day), **EC notice** on Regulation (EU) 2024/3190,
  **Hussain et al. 2023** abstract via NCBI E-utilities (PubMed web blocks with a captcha).
- **UK FSA Home food fact checker** (21 Aug 2026): rice chilled within 1 h, eaten within 24 h,
  frozen within 1 h, reheated once.
- **USDA ARS 2007 sponge study** (microwave 99.99999%, dishwasher 99.9998%, bleach 37–87%).
- **Illinois Extension** cleaning page (sanitiser made fresh daily; hot-wash dishcloths).
- **OSU Extension HYG-5401** pantry chart (2010) and **McCormick** spice shelf life.
- **Prices:** Wirecutter (nytimes.com) is blocked for WebFetch and 403 for curl; Archive copies
  worked once then rate-limited. Walmart search returns a bot challenge. **Target.com search
  pages rendered**, so every equipment/cleaning price range is from a Target search listing read
  on 27 Sep 2026, cited one ref per search. Ranges exclude premium outliers (named in notes).
  Two Indian-grocer listings (Quicklly/Patel Brothers, Indian Spices & Groceries) gave cumin prices.

## Decisions
- Buy links are plain search URLs for Amazon, Walmart and Target; no affiliate tags, no products named
  in links. Brand names appear only as price evidence.
- Added equipment ids beyond PROTOCOL-5's shared list: `stockpot`, `cast-iron-skillet`,
  `stovetop-pressure-cooker`, `slow-cooker` (shared), `immersion-blender`, `dutch-oven`, `scale`,
  `thermometer`, `labels`. Annotations use only the shared ids.
- `kitchen.json` has an extra top-level `pantrySections` array (where spices are cheapest;
  shelf life is quality) and `asOf`/`priceNote` strings. The UI can ignore them.
- Pantry `typicalPrice` only where a dated listing was read (cumin); otherwise omitted rather
  than guessed.
- Rice: we follow the stricter UK one-day rule over the US 3-to-4-day leftover rule.
- Microwaving: we advise "store in plastic if you like, reheat in glass or ceramic". The evidence
  on human harm from micro/nanoplastics is marked weak; the FDA–EFSA disagreement on BPA is stated
  plainly.

## Allergen rules applied (annotations)
- ghee, paneer, dahi/curd, chaas, butter, cheese, whey/unspecified protein powder, white
  chocolate, whipped topping, mawa, milk powder → `milk`. Soy milk, oat milk, almond milk and
  coconut milk are not milk.
- atta, semolina/rava, dalia/bulgur, maida, self-rising flour, pasta, couscous, bread, soba,
  soy sauce → `wheat` + `gluten`. Rye bread → both (most rye breads contain wheat).
  Oats, oat flour, oat milk → `gluten` only (UK/EU rule unless certified).
- Groundnut oil → `peanuts`: Indian filtered or cold-pressed groundnut oil is not the highly refined
  oil that US labelling exempts, so we flag it. Peanut butter and powdered peanut butter →
  `peanuts`; almonds, walnuts, cashews, pistachios, pine nuts, almond flour/milk → `tree-nuts`.
- Coconut is **not** flagged as a tree nut. FDA dropped it from the labelled tree-nut list in
  January 2025 (Allergen Q&A Edition 5, reported by FARE and Allergic Living; the primary FDA page
  was not fetched, so this is not cited in data).
- Mustard seeds (temperings), mustard oil, panch phoron and mustard greens → `mustard` (EU rule).
  Celery → `celery`. Sesame oil, gingelly oil, sesame seeds, tahini → `sesame`.
- Asafoetida is often cut with wheat flour. The two recipes naming it already say "gluten-free kind
  if needed", so they are not flagged. Hing in unlisted tempering could still carry wheat.
- Bibimbap uses vegan kimchi per its recipe; most kimchi has fish sauce or shrimp, so check the jar.
- Chocolate chips and white chocolate often carry soy lecithin; not flagged, as it cannot be read
  from the ingredient text. Worth a label check.

## Annotation method
activeMinutes = our estimate of hands-on time, never above the recipe's `prepMinutes`.
handsOff = true when at least ~15 minutes of the recipe is unattended simmering, pressure-cooking,
steaming, baking, fermenting or chilling (soaking alone does not count). `freezes` copies the
recipe's `keeps.freezes`. Shorts have no `keeps`, so their `freezes` is our judgement: baked goods,
ladoo-free balls and frozen desserts yes; mousses, custard-soaked cakes and pancakes-with-paneer no.
A keyword scan cross-checked every allergen assignment; every mismatch it reported was a keyword gap
(e.g. makki atta is maize, "teff flatbread" is not wheat).

## Rejected / not used
- Wirecutter and Consumer Reports prices: could not be fetched, so not cited.
- FoodKeeper JSON (catalog.data.gov → fsis.usda.gov): 403; used OSU and McCormick instead.
- Slow-cooker kidney-bean lectin warning: true in the literature, but no fetched source this
  session, so rewritten as neutral advice.
- Claims about brown rice fibre, ragi calcium, masa niacin and iodised salt's role were cut from
  pantry blurbs because they had no ref in this file (the nutrient files cover them).

## Open questions
- If the owner wants Walmart/Amazon price ranges too, a browser-driven pass (Chrome MCP) could
  read them. The bot walls block plain fetches.
- Should annotations carry a `mayContain` list (hing, chocolate soy lecithin, kimchi)? The schema
  has no slot for it yet.

## Serendipity
- **Store-brand spices can beat the Indian grocer by the ounce.** Target's own-brand ground cumin
  was $0.60/oz (2 oz jar), cheaper than 14 oz bags of whole cumin at two Indian grocers
  ($0.69–0.79/oz), while an import-brand whole cumin at Target was $1.60/oz. The saving at Indian
  grocers is in whole spices, dals, flours and items nobody else stocks, not in every jar.
  Added as the `where-spices-are-cheapest` pantry section.
- **A full freezer holds about 2 days without power, a half-full one about 1 day** (FSIS). A useful
  argument for keeping the prep freezer full, added to `freezer-safe-packing`.
- **Bleach soaking is the weakest sponge treatment**: in the ARS test it killed only 37–87% of
  bacteria, no better than lemon juice or water, against 99.99999% for one minute in the microwave.
- **Ground-spice shelf life differs eightfold between reputable sources** (OSU 6 months,
  McCormick 2–4 years) because both measure flavour, not safety. Written up as
  `shelf-life-is-quality`.
