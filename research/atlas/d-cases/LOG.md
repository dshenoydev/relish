# Queen D — case studies: when illness changes the arithmetic

Owner's question (Diya): "What if I contract a particular disease, pathogenic or genetic, how does that
alter the minerals or resources I need?" Output: `src/atlas/data/cases.json` (File E schema,
PROTOCOL-2.md). Date: 2026-09-24. No agents spawned; no git.

## What was written
24 cases (brief asked for 18–22 but also listed 24 mandatory conditions; covering every mandatory
condition won). Kinds: infection 7, genetic 8, autoimmune 4, chronic 2, treatment 3. 65 refs, all with
`authors` and `expertise`, all prefixed `d-` so they cannot collide with other part-2 ref ids in the
shared `part2Refs` index. All `changes[].nutrient` values are ids from `nutrients-*.json`.
`node scripts/atlas/validate.mjs`: 0 errors, 0 warnings.

| Kind | Cases |
|---|---|
| infection | tuberculosis, malaria-iron, hookworm, h-pylori, hiv, child-diarrhoea, covid-19 |
| genetic | haemochromatosis, thalassaemia (trait vs major), sickle-cell, g6pd-deficiency, phenylketonuria, wilson-disease, lactase-non-persistence, mthfr-variant |
| autoimmune | coeliac-disease, pernicious-anaemia, inflammatory-bowel-disease, hypothyroidism |
| chronic | metformin (type 2 diabetes), chronic-kidney-disease |
| treatment | bariatric-surgery, proton-pump-inhibitors, warfarin |

## Schema decision the king must see: `direction: "no-change"`
File E lists five directions (needs-more, needs-less, absorbs-less, loses-more, toxic-risk). Five
honest entries fit none of them, because the finding is that the need does not change:
- TB vitamin D (IPD meta-analysis null for culture conversion; Mongolian prevention trial null)
- COVID-19 vitamin D (CORONAVIT and Murai 2021 null)
- Lactase non-persistence calcium (need unchanged; intake is the risk)
- MTHFR folate (CDC: standard folic acid advice unchanged)
- Warfarin vitamin K1 (keep intake steady, not lower)

I used `"no-change"` rather than force a misleading label. `Part2.jsx` `DIRS` has no entry for it, so
the UI currently prints the raw string `no-change` with class `d-no-change`. One-line fix for whoever
owns `Part2.jsx`: add `"no-change": "No change"` to `DIRS` (and optionally a CSS colour for
`.d-no-change`). I did not edit the UI (outside my brief; the file has concurrent edits).

## Protein and energy
There is no `protein` or `energy` nutrient id, so TB (RATIONS: 1,200 kcal + 52 g protein/day), HIV
(WHO: +10% energy, +20–30% when symptomatic, no extra protein), CKD and IBD protein advice live in
`skim`/`practical`, not in `changes`.

## Searches and sources (all fetched and read before citing)
- PubMed E-utilities (esearch/esummary/efetch abstracts) for every trial, review and guideline with a
  PMID. Abstract text read for: RATIONS x2, Ganmaa 2020, Jolliffe 2019, Cochrane iron-malaria 2026,
  Visser 2017, Lazzerini 2016, CORONAVIT, Murai 2021, Dixit 2018, Babu 2010, Ramakrishna 2016,
  Wang 2018, Aroda 2016, SEEK 2013, ICMR-INDIAB, Unnikrishnan 2013, Singh 2000, Campbell 1992,
  Lam 2013, Sconce 2007, Atkinson 2015, Mukherjee 2015, Dhillon 2007, Bindal 2026, van der Watt 2011.
- Full text via PMC / Europe PMC: EASL haemochromatosis guideline review (PMC10333946), Mohanty 2013,
  Juneja 2022, Beretta 2023 (favism), van Wegberg 2017 PKU guideline, Członkowska 2018 Wilson primer,
  ATA 2014 hypothyroidism guideline, BOMSS 2020 bariatric guideline, John 2018 (H. pylori), NPY review.
- Guideline PDFs: WHO TB nutrition guideline 2013 (IRIS), WHO HIV nutrient requirements 2003 (IRIS),
  WHO/UNICEF diarrhoea joint statement 2004, ESPEN IBD guideline 2023 (full-text mirror of the
  Clin Nutr article; cited by PubMed URL), NHM National Deworming Day FAQ.
- NIH ODS fact sheets via curl with a browser UA: B12, iron, zinc, magnesium, vitamin K, iodine,
  vitamin D, calcium, folate, potassium, phosphorus, thiamin.
- WebFetch: WHO STH fact sheet, WHO Global TB Report 2024 incidence page (India 26%), CDC MTHFR page,
  NIDDK lactose and CKD pages, NHS thalassaemia carriers/treatment and B12 treatment pages.
- Wikipedia REST summary checked for every `wiki` title; all 24 return 200 with a lead image
  (note "Hereditary haemochromatosis" is the canonical title; "HFE hereditary haemochromatosis"
  redirects to it).

## Rejected or not cited
- Maastricht VI/Florence H. pylori consensus (Gut 2022): full text blocked (BMJ bot wall), abstract has
  no recommendation text. Not cited directly; the "test for H. pylori in unexplained iron-deficiency
  anaemia" point is cited via John 2018, which quotes the Maastricht IV position.
- Hotez 2004 NEJM hookworm review: no abstract, paywalled; WHO fact sheet used instead.
- NICE NG20 (coeliac), NICE NG239 (B12), AASLD 2022 Wilson guidance, EASL-ERN 2025 Wilson, KDOQI
  full text, ACG coeliac full text: 403 or paywalled. KDOQI and ACG cited only for what their
  abstracts state (guideline scope; lifelong gluten-free diet).
- ACMG MTHFR addendum: no abstract; cited only for the claim in its title (lack of evidence for
  MTHFR testing).
- Kumar et al. 2016 India G6PD meta-analysis (8.5%): seen only in a search snippet; replaced by the
  ICMR Mukherjee 2015 review (tribal groups 2.3–27%, average 7.7%), which I read.
- Luzzatto 2020 Blood G6PD review and Luzzatto & Arese 2018 NEJM favism: no free text; Beretta 2023
  used for the pentose-phosphate/NADPH/glutathione and vicine/convicine mechanism.
- Hooi 2017 global H. pylori prevalence: India figure not in the abstract; no India prevalence given.
- India numbers for HIV, IBD, malaria, PKU and bariatric volume: nothing fetched that I trusted, so
  those `prevalence` keys are omitted (malaria, H. pylori, HIV, PKU, IBD, PPI, warfarin, COVID) or
  kept non-numeric (bariatric).
- Nothing on the do-not-cite list was used. Storhaug 2017 (lactose map) deliberately avoided;
  lactose prevalence comes from Babu 2010 instead.

## Honesty grading notes
- Folic acid in sickle cell: routine practice, but the Cochrane review found one 1983 trial; said so.
- Zinc for diarrhoea: effect is about half a day in children over 6 months, none shown under 6 months.
- Malaria-iron: effect depends on whether malaria prevention and treatment services exist.
- HIV micronutrients: Cochrane says little or no effect on mortality or CD4; stated plainly.
- Oral vs injected B12: Cochrane evidence is low quality (3 trials, 153 people); worded as "small trials".
- Levothyroxine 4-hour gap: ATA calls it "traditional, but untested"; worded that way.

## Serendipity
- **Haemochromatosis is not an Indian iron story.** A PGIMER Chandigarh study found no C282Y (the
  classic European mutation) in patients or controls; primary iron overload in Indians looked
  non-HFE. Added to the haemochromatosis `prevalence` line. Worth a future geo-ancestry entry
  (direction: `absorbs-differently`), if another queen confirms with a second study.
- **Coeliac disease follows the wheat, not the genes.** Adult coeliac prevalence was 8.5/1,000 in the
  north vs 0.1/1,000 in the south, while HLA-DQ2/DQ8 carriage was similar (38% vs 36%); daily wheat
  intake was 455 g vs 25 g. A clean natural experiment for the geo layer.
- **Lactase gradient inside India.** Breath-test malabsorption 79% south vs 57% north (Babu 2010);
  a better-sourced India datapoint than the retracted Storhaug map.
- **RATIONS as a food-is-medicine landmark.** Family food baskets cut TB in household contacts by
  39–48%; about 30 households fed per case prevented. Candidate for a standalone atlas story.
- **Aspartame is half phenylalanine by weight**, which is why diet colas carry a PKU warning.

## Open questions for the king
1. Accept `no-change` and add it to `DIRS` in `Part2.jsx`, or drop those five entries?
2. The count is 24, over the 18–22 target, because all 24 listed conditions were mandatory.
3. An evidence-auditor pass over the `d-` refs is advisable before merge (standard practice).
