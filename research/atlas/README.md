# The Nutrient Atlas — research log

**Built:** 2026-09-24 · **Branch:** `feat/nutrient-atlas` · **Live preview:** https://relish-nutrient-atlas.vercel.app
**Page:** `/atlas` (`src/atlas/AtlasPage.jsx`) · **Data:** `src/atlas/data/*.json` · **Contract:** [PROTOCOL.md](PROTOCOL.md)

## What the atlas is
One long, navigable page in twelve plates: an index of every nutrient a human needs (and a few we
are glad of), opened by drop-downs within drop-downs; hidden hunger at planetary scale; a world map
of where nutrients concentrate and why (geology, climate, ocean, season), with country layers and an
India frame; living things across all kingdoms and why they carry what they carry; thought
experiments; civilizations shaped by diet; the body, with lifestyle archetypes; the psychology of
eating; labels and shelf losses; the candidates for "the next protein"; and method and sources.

## How it was researched
**King** (the orchestrating session) wrote the protocol and schema, built the page and the tooling,
steered the teams, and ran the second pass. **Eight queens** each owned one territory and one
output file. **Workers** were used where the machine and the 20-agent cap allowed; several queens
did their worker briefs themselves because other applications held the CPU above 90%.

| Queen | Territory | Output | Log |
|---|---|---|---|
| N1 | 13 vitamins, K1/K2 split, choline | `nutrients-vitamins.json`, `species-n1.json` | [n1-vitamins/LOG.md](n1-vitamins/LOG.md) |
| N2 | 21 minerals and trace elements | `nutrients-minerals.json`, `species-n2.json` | [n2-minerals/LOG.md](n2-minerals/LOG.md) |
| N3 | 5 fatty acids, 16 essential and conditional amino acids | `nutrients-fats-aminos.json`, `species-n3.json` | [n3-fats-aminos/LOG.md](n3-fats-aminos/LOG.md) |
| N4 | 21 beneficial compounds, water, fibre; "the next protein" | `nutrients-bioactives.json`, `frontier-n4.json`, `species-n4.json` | [n4-bioactives/LOG.md](n4-bioactives/LOG.md) |
| G | Zones, seasons, civilizations, ancestry, hidden hunger, India states | `geo-g.json` | [g-geography/LOG.md](g-geography/LOG.md) |
| S | 60 species across kingdoms, thought experiments | `species-core.json`, `experiments-s.json` | [s-species/LOG.md](s-species/LOG.md) |
| B | Body sites, archetypes, journey of a meal, labels, shelf loss | `body-b.json` | [b-body/LOG.md](b-body/LOG.md) |
| P | Psychology of eating (added at the owner's request for behavioral experts) | `behavior-p.json` | [p-psychology/LOG.md](p-psychology/LOG.md) |

**Round 2 (2026-09-24, owner's follow-up):** practical questions, deficiency cascades, a cell atlas,
the chemistry, and illness case studies, under [PROTOCOL-2.md](PROTOCOL-2.md).

| Queen | Territory | Output | Log |
|---|---|---|---|
| Q | 11 practical questions (takeout, minimum vegetables, ancestry without lab tests, unhappiness, rushing lunch, trusting your body, "feel fine" vs chronic disease, and more) plus a 4-week rotation | `questions.json` | [q-questions/LOG.md](q-questions/LOG.md) |
| C1–C3 | "When you run out": what fails first, stores, stages, how the body compensates, for all 78 nutrients | `cascades-*.json` | [c1-cascades](c1-cascades/LOG.md), [c2-cascades](c2-cascades/LOG.md), [c3-cascades](c3-cascades/LOG.md) |
| X | 25 pathways, step by step, with enzyme, nutrient cofactor, compartment, cells and flux | `pathways.json` | [x-chemistry/LOG.md](x-chemistry/LOG.md) |
| Cell | 21 cell types: organ → tissue → cell zoom, a drawn cell with compartments, counts, turnover, what each consumes and how it copes without | `cells.json` | [cell-atlas/LOG.md](cell-atlas/LOG.md) |
| D | 24 illness case studies (infection, inherited, autoimmune, chronic, treatment) | `cases.json` | [d-cases/LOG.md](d-cases/LOG.md) |

**Round 3 (2026-09-25): the plan builder** under [PROTOCOL-3.md](PROTOCOL-3.md).

| Queen | Territory | Output | Log |
|---|---|---|---|
| K | The science behind every knob: energy (Mifflin-St Jeor, PAL, Compendium METs), protein, carbohydrate, fat, fibre, water, sodium; US and ICMR reference intakes; diet-pattern and activity adjustments | `planner.json` | [k-planner/LOG.md](k-planner/LOG.md) |
| R1 | 44 South Asian batch-friendly recipes and add-ons | `recipes-south-asian.json` | [r1-recipes/LOG.md](r1-recipes/LOG.md) |
| R2 | 30 global batch-friendly recipes | `recipes-global.json` | [r2-recipes/LOG.md](r2-recipes/LOG.md) |

Recipe nutrients are not written by hand: `scripts/atlas/build-foods.mjs` compiles every
ingredient from USDA FoodData Central SR Legacy (CC0) and the Indian Food Composition Tables 2017
into `foods.json`, and the engine (`src/atlas/planner/engine.js`) sums them. R1 caught and fixed a
unit bug in that script (IFCT values are stored in grams). `scripts/atlas/test-planner.mjs` checks
four profiles for 24 unique dishes, diet and exclusion filters, and coverage.

**Rounds 4–6 (2026-09-27): practice, the kitchen plan, myths and hunger** under
[PROTOCOL-4.md](PROTOCOL-4.md), [PROTOCOL-5.md](PROTOCOL-5.md), [PROTOCOL-6.md](PROTOCOL-6.md).
Queens worked without workers (session agent cap); every file then had an independent verifier.

| Queen | Territory | Output | Log | Verification |
|---|---|---|---|---|
| Region | Typical foods, gaps and complement foods for 26 regions (US states, India zones, 6 countries) | `regions.json` | [region/LOG.md](region/LOG.md) | [regions.md](verification/regions.md) |
| Minimum | Three-meal templates for lifters; solved by LP in `scripts/atlas/solve-minimum.mjs` | `minimum.json` → `minimum-solved.json` | [minimum/LOG.md](minimum/LOG.md) | [minimum.md](verification/minimum.md) |
| Timing | Meal timing, snacking, Ayurveda (claims graded; doshas not validated) | `timing.json` | [timing/LOG.md](timing/LOG.md) | [timing.md](verification/timing.md) |
| Table | Digestion, fullness, water, tea/coffee, chewing, screens, eating out | `table.json` | [table/LOG.md](table/LOG.md) | [table.md](verification/table.md) |
| Treats | Treats, thinking traps (escape room), nostalgic snacks | `treats.json` | [treats/LOG.md](treats/LOG.md) | [treats.md](verification/treats.md) |
| Models | Your body vs other bodies, case studies, self-experiments | `models.json` | [models/LOG.md](models/LOG.md) | [models.md](verification/models.md) |
| Cost | Prices, stores, travel | `cost.json` | [cost/LOG.md](cost/LOG.md) | — |
| Shorts | 33 creator treats (official embeds, creator-written recipes) | `shorts.json` | [shorts/LOG.md](shorts/LOG.md) | [shorts.md](verification/shorts.md) |
| Substitute | When not to listen to a recipe; drop-first list; cook types | `triage.json` | [substitute/LOG.md](substitute/LOG.md) | [triage.md](verification/triage.md) |
| Kitchen | Equipment, containers, pantry, storage; allergen/equipment tags for every recipe | `kitchen.json`, `annotations.json` | [kitchen/LOG.md](kitchen/LOG.md) | [kitchen.md](verification/kitchen.md) |
| Groceries | Delivery vs in-store channels, coupons, 48 USDA prices | `groceries.json` | [groceries/LOG.md](groceries/LOG.md) | [groceries.md](verification/groceries.md) |
| Household | Energy by age (NASEM 2023), allergens in Indian kitchens, off-the-rails weeks | `household.json` | [household/LOG.md](household/LOG.md) | [household.md](verification/household.md) |
| Myths | 85 myths, ancient to social-media | `myths.json` | [myths/LOG.md](myths/LOG.md) | [myths.md](verification/myths.md) |
| Hunger | Fasting, hunger signals, skipped meals and compensation, 6 schedule personas | `hunger.json` | [hunger/LOG.md](hunger/LOG.md) | [hunger.md](verification/hunger.md) |

Premises the research corrected: Texas is not short of selenium (its gap is produce); AI recipes are
not shown to be "outdated" (they are vague on portions and low on sodium estimates); the spinach
decimal-point story is itself a myth. Creator treats built on protein powder are shown and labelled
but kept out of the plan builder (Relish is whole-food only).

External datasets ingested by script (`scripts/atlas/fetch-worldbank.mjs`):
- World Bank World Development Indicators (WHO/UNICEF source data): anaemia in women, children and
  pregnant women; vitamin A supplementation; iodised salt; stunting. Latest year per country.
- Passarelli et al. 2024, *Lancet Global Health*, doi:10.1016/S2214-109X(24)00276-6: modelled
  prevalence of inadequate intake for 15 micronutrients in 185 countries (authors' public CSV).

## The second pass
Every data file was re-checked by an independent verifier following
[verification/VERIFIER-BRIEF.md](verification/VERIFIER-BRIEF.md): open the cited source, find the
number, correct / soften / remove. Each verifier's claim-by-claim table is in
[verification/](verification/). The king then ran `scripts/atlas/validate.mjs --net`, which fails on
empty fields, placeholders, dangling ref ids, do-not-cite sources and dead links, and warns on any
source missing its `authors` or `expertise` line. Results: [verification/REPORT.md](verification/REPORT.md).

A browser audit of the deployed page opened all drop-downs (640 at the time) and found none empty
and no broken images. Table cells with no documented value say "not documented".

## Decisions and reframings
- "Intellectual versus barbaric civilizations" is not an evidence-based category. Plate VII tells
  specific civilizations' documented diet stories (nixtamalization and pellagra, polished rice and
  beriberi, iodine and cretinism, Inuit organ meats and vitamin C) instead.
- "Thinking hard raises nutrient needs" has no good evidence; the brain's energy use barely rises
  during tasks. The thinker archetype says so.
- Chromium is a candidate, not an established essential (EFSA 2014). PQQ's 2003 "new vitamin"
  claim was refuted in 2005. Taurine's longevity result (Singh 2023) is animal data, challenged in 2025.
- Retracted or banned sources (Wansink; Tian 2018; Storhaug 2017 lactose map) are not cited except
  as retraction notices. The list is `research/00-king/do-not-cite.json`.
- Where two teams described the same species, the verified core record wins the text; nutrient
  tags and sources merge.
- Map zone radii are display estimates, not measured areas. Species pins are representative points
  in native range; several are nominal and marked so in the logs.

## Known limits
- The official ICMR-NIN 2020 Short Report PDF could not be downloaded (locked Drive embed); several
  India values rest on a faithful college-hosted copy and match the official brief note where the two overlap.
- Iodine in India: the Short Report says 140 µg, the brief note's table prints 150; both are shown.
- The Passarelli layers are modelled estimates for 2018, not measurements.
- Images are Wikipedia lead images, linked to their pages; nine titles have none and show no image.

## Rebuilding
```
node scripts/atlas/fetch-worldbank.mjs   # country layers
node scripts/atlas/fetch-images.mjs      # Wikipedia snapshots
node scripts/atlas/validate.mjs --net    # must report 0 errors
npm run build
vercel deploy --prod --scope mittfaces-projects
```
