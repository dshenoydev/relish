---
title: Open food-composition data and APIs for a nutrient lookup / recipe tool
queen: 02-nutrition-science-data
worker: open-data-apis
date: 2026-09-23
topic_tags: [USDA-FDC, Open-Food-Facts, DSLD, CNF, IFCT, INDB, Edamam, Nutritionix, licensing, Cloudflare, Indian-foods]
meta_level: base
relish_relevance: high
confidence: high
sources_count: 16
---

## Summary (5 sentences max)
Every calculator Relish promises (protein target, grocery list, 7-day plan, 30-plant tracker) needs one thing it does not have: a food-composition table it is allowed to ship. USDA FoodData Central is public domain (CC0), keyed but free, and covers US foods well; Open Food Facts is share-alike (ODbL), which is fine for a lookup tool but forces any *derived database* Relish publishes to be re-shared under ODbL. Indian foods are the gap: IFCT 2017 (528–542 foods, ICMR-NIN) is a PDF with community-digitised GitHub copies, and the 2024 Indian Nutrient Databank (INDB, ~1,095 foods + 1,014 recipes) is open-access on GitHub. Commercial APIs (Edamam, Nutritionix) buy convenience (natural-language parsing, branded coverage) at $50–$2,000/month and with attribution requirements. Recommendation: pre-bake a curated ~2,000-food JSON from FDC Foundation/SR Legacy + INDB into Cloudflare KV, proxy live FDC search through a Worker that hides the key, and treat Open Food Facts as an optional barcode lookup.

## Key findings (bulleted, each with an inline source [n])
- **USDA FoodData Central API.** Requires a free data.gov API key; default 1,000 requests/hour/IP, with a one-hour block if exceeded; `DEMO_KEY` for exploration. Endpoints: `/food/{fdcId}`, `/foods`, `/foods/list`, `/foods/search`. Data types: Foundation Foods (analytically measured, with variability), SR Legacy (the classic 7,000-food table, frozen 2018), Branded (label-derived, ~400k+ items, uneven quality), FNDDS/Survey (as-eaten foods used in NHANES). License CC0 1.0; attribution requested ("U.S. Department of Agriculture, Agricultural Research Service. FoodData Central, 2019."). Full bulk CSV/JSON downloads are available [1].
- **Open Food Facts.** API v3 current (v2 deprecated). Reads need only a descriptive `User-Agent: AppName/Version (email)`; writes need an account. Rate limits are strict: ~15 product reads/min/IP and ~10 search queries/min/IP, with IP bans for abuse; bulk use must go through the CSV/JSONL exports. Licences: database under ODbL, contents under DbCL, images CC BY-SA. Fields include `nova_group`, `nutriscore_grade`, allergens and ingredient analysis when data are complete. Crowdsourced, so quality varies by product; OFF asks integrators to fill an API-usage form [2]. ODbL's share-alike clause means a Relish-published derived table that mixes OFF data must itself be ODbL.
- **NIH DSLD (supplements).** Public API at `https://api.ods.od.nih.gov/dsld/v9/`, documented at dsld.od.nih.gov/api-guide; paginated label search by product name, brand, ingredient; version 9.2 (Nov 2023). US label data, current and historical; no key documented. Useful for a "what's actually in this supplement" lookup even though Relish sells none [3].
- **Canadian Nutrient File.** Health Canada API at `https://food-nutrition.canada.ca/api/canadian-nutrient-file/` returns JSON/XML in English and French; ~5,690 foods, up to 152 nutrients; endpoints for food, nutrient name, nutrient group, nutrient source; Open Government Licence – Canada (attribution) [4].
- **EFSA / EuroFIR.** EFSA publishes the Food Composition Database (FoodEx2 coding) as downloadable files rather than a general API; EuroFIR's FoodEXplorer aggregates 30+ national tables but is membership-gated. Low priority for a US/India-facing site.
- **Indian Food Composition Tables (IFCT 2017).** ICMR-NIN's "key foods" table: 528 foods (some sources say 542) analysed across six regions, published as a PDF/book, not as an API [5]. Community digitisations exist: `github.com/ifct2017/ifct2017` (npm package with per-food nutrient JSON, MIT-licensed code; underlying data ownership remains NIN's) and a static site at ifct2017.github.io [6]. Licensing of the data itself is not clearly stated by NIN; treat as "attribute, do not claim ownership, verify before commercial redistribution."
- **Indian Nutrient Databank (INDB, 2024).** Built by Anuvaad Solutions with Lindsay Jaacks (Edinburgh): stage 1 = 1,095 individual foods (IFCT 2017 primary, gaps filled from IFCT 2004, UK and US tables); stage 2 = 1,014 commonly consumed Indian *recipes* with nutrient values. Open-access paper in Curr Dev Nutr; code and data on GitHub (`lindsayjaacks/Indian-Nutrient-Databank-INDB-`) [7][8]. This is the single most useful asset for Relish's South Asian audience because it is recipe-level (dal, sabzi, idli), not ingredient-level.
- **USDA MyPlate.** There is no general-purpose MyPlate nutrient API. MyPlate Kitchen is a recipe website; the older "MyPlate API" references online refer to a defunct SuperTracker-era service. Do not plan around it.
- **USDA Nutrient Retention Factors (Release 6, 2007).** Retention factors for 16 vitamins and 8 minerals across ~290 food/cooking-method combinations, plus cooking-yield data; public PDF and data.gov dataset. Required for any recipe calculator that converts raw ingredients to cooked dishes [9].
- **Edamam.** Nutrition Analysis API (free tier, then ~$49/mo; custom for unlimited) and Food & Grocery Database API (free tier scaling to ~$799–999/mo); ~900k foods, 680k UPCs, NLP ingredient parsing; attribution required on free plans [10].
- **Nutritionix.** `POST /v2/natural/nutrients` parses free text ("1 cup dal, 2 rotis"); free developer tier ~200 calls/day with attribution; hobby ~$50/mo; production $500–2,000+/mo; App ID + key from developer.nutritionix.com [11]. Best-in-class NLP but proprietary and priced for apps, not editorial sites.
- **Population intake reference.** NHANES / What We Eat in America provides the "average American eats ~16 g fiber" style figures; public CSV/SAS files, no API [12].

### Comparison
| Source | Coverage | Auth | Rate limit | License | Commercial OK | Indian foods |
|---|---|---|---|---|---|---|
| USDA FDC | ~400k (mostly Branded); ~7k reference foods | free data.gov key | 1,000/hr/IP | CC0 (attribution requested) | Yes | Sparse (a few SR Legacy entries) |
| Open Food Facts | ~3M+ packaged products | none for reads (User-Agent) | ~15 reads/min, ~10 searches/min | ODbL / DbCL / CC BY-SA | Yes, share-alike | Some Indian packaged goods |
| NIH DSLD | US supplement labels | none documented | unstated | US Gov public | Yes | n/a |
| Canadian Nutrient File | ~5,690 foods, 152 nutrients | none | unstated | Open Gov Licence Canada | Yes, attribute | Few |
| IFCT 2017 | 528–542 foods | PDF / community GitHub | n/a | Unclear (NIN) | Verify | Yes (ingredients) |
| INDB 2024 | 1,095 foods + 1,014 recipes | GitHub CSV | n/a | Open-access paper; check repo licence | Likely, attribute | Yes (recipes) |
| Edamam | 900k foods, 2.3M recipes | key | plan-based | Proprietary, attribution | Paid tiers | Moderate |
| Nutritionix | large branded + NLP | key | 200/day free | Proprietary, attribution | Paid tiers | Moderate |

## What Relish should do with this
1. **Data model.** `foods.json`: `{id, name, aliases[], source, per100g:{energy_kcal, protein_g, fat_g, sat_fat_g, carb_g, fiber_g, sugar_g, sodium_mg, ...micros}, portions:[{label, grams}], plant_count_eligible:bool, region_tags[]}`. Recipes: `{ingredients:[{food_id, grams}], method, yield_factor, retention_profile}` summed per serving with Release-6 retention factors. Effort: M.
2. **Curated subset, pre-baked.** Pull ~1,500 FDC Foundation/SR Legacy whole foods + ~500 INDB items/recipes into one JSON (~2 MB), stored in Cloudflare KV or shipped as a static asset; fuzzy search client-side (Fuse.js). No runtime dependency on any external API for the core calculators. Effort: M. Needs from Amit: a data.gov API key (free, one form) for the initial pull; decision to include INDB and IFCT-derived data with attribution.
3. **Live search fallback.** A Pages Function `/api/food-search?q=` proxies FDC `/foods/search` with the key in an environment secret, caches responses in KV for 30 days, rate-limits per client. Effort: S. Needs: the same key, Cloudflare env var set by Amit.
4. **Barcode lookup (optional).** OFF `GET /api/v3/product/{barcode}` from the Worker with a proper User-Agent; cache 7 days; display NOVA group with a note about crowdsourced quality. Effort: S. Needs: decision on ODbL share-alike exposure (fine for lookups; do not merge OFF rows into the published curated JSON).
5. **Indian foods gap plan.** Start from INDB recipes; add household measures (katori, roti, cup) which INDB partly has; ask Dr. Anjali Mehra's persona to review 100 most-common items; publish the curated South Asian subset back to GitHub under an open licence as a contribution. Effort: M.
6. **Attribution footer** on every tool: USDA FDC line above; "Indian food values from ICMR-NIN IFCT 2017 via the Indian Nutrient Databank (Jaacks et al., 2024)."
7. **Skip** Edamam/Nutritionix for now; revisit only if a natural-language food-logging feature is planned (then Nutritionix hobby tier, ~$50/mo, needs Amit's card).

## Adjacent-field connections
- Platform/tech (07): Cloudflare KV/D1 sizing and the Pages Function pattern.
- Equity/culture (05): INDB is the bridge to South Asian portion norms; also relevant for other cuisines later (e.g., West African tables).
- Legal (10): ODbL share-alike and NIN data ownership.
- Coaching (03): coaches need the same table for meal plans; one source of truth.

## Open questions / what we could not verify
- The exact licence text on the INDB GitHub repo and whether NIN permits commercial redistribution of IFCT-derived values.
- Whether the ifct2017 npm package's numbers were transcribed with QA (spot-check 50 rows against the PDF before use).
- Current OFF rate limits are documented as guidance; actual enforcement thresholds may differ.
- EFSA/EuroFIR access terms for non-members.

## Sources
[1] USDA FoodData Central API Guide — https://fdc.nal.usda.gov/api-guide/ — (current, official docs)
[2] Open Food Facts API documentation (v3) — https://openfoodfacts.github.io/openfoodfacts-server/api/ — (current, official docs)
[3] NIH ODS Dietary Supplement Label Database API Guide — https://dsld.od.nih.gov/api-guide ; https://api.ods.od.nih.gov/dsld/v9/ — (2023, official docs)
[4] Health Canada, Canadian Nutrient File API Guide — https://produits-sante.canada.ca/api/documentation/cnf-documentation-en.html — (current, official docs)
[5] ICMR-NIN Indian Food Composition Tables 2017 (described in the INDB paper) — https://www.ncbi.nlm.nih.gov/pmc/articles/PMC11277795/ — (2017/2024, reference table)
[6] ifct2017 community digitisation on GitHub — https://github.com/ifct2017/ifct2017 ; https://ifct2017.github.io/ — (community, code/data)
[7] Development of an Indian Food Composition Database (INDB) — https://www.sciencedirect.com/science/article/pii/S2475299124017244 — (2024, methods paper, Curr Dev Nutr)
[8] Indian Nutrient Databank code and data — https://github.com/lindsayjaacks/Indian-Nutrient-Databank-INDB- ; https://www.anuvaad.org.in/indian-nutrient-databank/ — (2024, repo)
[9] USDA Table of Nutrient Retention Factors, Release 6 — https://www.ars.usda.gov/ARSUserFiles/80400525/Data/retn/retn06.pdf ; https://catalog.data.gov/dataset/usda-table-of-nutrient-retention-factors-release-6-2007 — (2007, dataset)
[10] Edamam developer portal: Nutrition Analysis API and Food Database API — https://developer.edamam.com/edamam-nutrition-api ; https://developer.edamam.com/food-database-api — (current, vendor docs/pricing)
[11] Nutritionix API and natural-language nutrients endpoint — https://www.nutritionix.com/api ; https://docx.riversand.com/developers/docs/natural-language-for-nutrients — (current, vendor docs)
[12] USDA ARS, What We Eat in America / NHANES dietary data — https://www.ars.usda.gov/northeast-area/beltsville-md-bhnrc/beltsville-human-nutrition-research-center/food-surveys-research-group/docs/wweia-data-tables/ — (current, dataset)
[13] Open Government Portal, Canadian Nutrient File 2026 dataset — https://open.canada.ca/data/en/dataset/1b6139bd-ed7e-4043-bc28-ff00e10f3109 — (2026, dataset)
[14] News-Medical summary of INDB release — https://www.news-medical.net/news/20240616/New-open-access-resource-reveals-nutrient-content-of-Indian-foods.aspx — (2024, news)
[15] Open Data Commons ODbL 1.0 — https://opendatacommons.org/licenses/odbl/1-0/ — (licence text)
[16] Creative Commons CC0 1.0 — https://creativecommons.org/publicdomain/zero/1.0/ — (licence text)
