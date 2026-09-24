# Queen G log: geography, climate causation, civilizations, ancestry, India

Date: 2026-09-24. Output: `src/atlas/data/geo-g.json`. It passes `node` validation: every ref id resolves, no ref is unused, no field is empty, all nutrient, kind, direction and verdict values come from the controlled lists, no text runs over its word limit, and no banned words appear.

Counts: 33 zones (9 flagged `india`), 10 seasons, 17 civilizations, 17 ancestry items, 13 hiddenHunger stats, and 10 indiaStates indicators (4 from NFHS-5 covering 36 states/UTs, 6 from CNNS covering 30 states). There are 103 refs.

## How the work was split
- **Queen (me): zones and seasons.** Draft in `partial-zones-seasons.json`.
- **Worker 1: civilizations and ancestry.** Draft in `partial-civ-ancestry.json`.
- **Worker 2: hiddenHunger, indiaStates and datasets.** Draft in `partial-india-hunger.json`.
- **Merge:** a node script in the scratchpad joined the three drafts and removed duplicate refs (`zimmermann-2008-history` became `zimmermann-2008`, and one `fediuk-2002` URL was kept). The drafts stay in this folder as the audit trail.

## Access notes
- **PubMed and PMC:** WebFetch hits a cookie wall on pubmed.ncbi.nlm.nih.gov, and NCBI Bookshelf returns a captcha. Every PubMed-cited paper was read as its record through NCBI E-utilities (`efetch`/`esummary`, same PMID). PMC full text was read through `efetch db=pmc`. The ref URLs point at the public PubMed or PMC page for that record.
- **Europe PMC:** the REST API returned 503 all session.
- **Blocked outright (403):** MDPI, ScienceDirect, Springer, the Cambridge book page and ods.od.nih.gov.
- **Substitutes for blocked pages:** Fediuk 2002 was read through the EPA HERO and FAO AGRIS records. Lovejoy 1986 was read through the Persée review. Zimmermann 2009 was read as a PDF, and its DOI was checked on Crossref.

## Zones: sources and decisions
- **Iodine belts: Himalaya, Assam, Alps, Ubangi.** The cause comes from Zimmermann 2009 ("leaching from glaciations, flooding, and erosion have depleted surface soils of iodide") and Hatch-McChesney 2022 (the iodine cycle is incomplete away from coasts; names the Alps, Andes, Atlas and Himalayas).
  - Swiss numbers come from Bürgi 1990.
  - Assam rice and water values come from Sharma 1999.
  - The cassava and thiocyanate link comes from Thilly 1993.
- **Selenium.**
  - Keshan belt: Yan 2021, Li 2024, and the Zhou 2018 meta-analysis (RR 0.14).
  - Finland: Alfthan 2015.
  - New Zealand: Thomson 1980.
  - Punjab: Dhillon 2009.
  - Enshi: Yang 1983 and Huang 2013.
  - Tibet: Moreno-Reyes 1998 found iodine, not selenium, predicted Kashin-Beck disease, and the zone says so.
- **Zinc.**
  - India: Cakmak 2009. About 50% of cultivated soils are low in zinc, and rice and wheat supply about 75% of rural calories.
  - Anatolia: a CIMMYT 2012 news feature (500 g of bread a day; 300,000 t of zinc fertiliser by 2005). The Cakmak 1996 Plant and Soil paper (the ">90% of Central Anatolian soils below 0.5 mg/kg DTPA-Zn" figure) could not be opened, so that number is NOT used.
- **Arsenic.** Arsenic is not a nutrient, so the Bengal zone is tagged `folate`, because folate drives arsenic methylation. Gamble 2006 is the RCT and Bae 2021 the Cochrane review, rated moderate certainty with no cancer outcomes.
- **Fluoride.** India: Mukherjee 2018 (66 million at risk). Ethiopia: Reimann 2003.
- **Marine omega-3 and iron.**
  - Upwelling mechanism: NOAA.
  - Anchoveta fishmeal and oil: Avadí 2014.
  - Krill and Calanus: Prado-Cabrero 2021.
  - Southern Ocean iron limitation (Martin 1990 hypothesis, five experiments): Smetacek 2008.
- **Vitamin D.**
  - The Webb 1988 abstract gives Boston no previtamin D from November to February and Edmonton none from October to March.
  - Lips 2010 says Nordic status beats the Mediterranean, likely because of cod liver oil.
  - Weiler 2023 covers Canada (19% inadequate; South Asian odds ratio 4.63).
  - Dalgård 2010: the Faroes show that even a marine diet falls short at 62° N.
  - India: Trilok Kumar 2015, with its caveat that data come from four states, and Agarwal 2002 on Delhi haze.
- **B12 in India.** Refsum 2001 (Pune, about 75% with metabolic deficiency) and Yajnik 2020.
- **Vitamin A.** Stevens 2015: 44% in south Asia and 48% in sub-Saharan Africa in 2013. The mango and fat trial is Drammeh 2002.
- **Calcium.** Nigeria: Thacher 2014 (about 170 mg a day; rickets from too little calcium, not too little vitamin D). Global map: Balk 2017.
- **Sodium.** Kaspari 2009 on inland Amazon sodium limitation. Yanomamo INTERSALT data from Mancilha-Carvalho 1989. The central Sudan salt trade from Lovejoy 1986, read through the Persée review, so claims stay qualitative.
- **Magnesium and hard water.** Pocock 1980 (British Regional Heart Study) and the Catling 2008 meta-analysis, which is observational only. The text says so.
- **Inuit.** Dyerberg 1975 on plasma EPA; Fediuk 2002 on vitamin C.

## Seasons
- Webb 1988 covers Boston and Edmonton.
- Webb 2018 covers the UK summer "store" (9 minutes at lunchtime, March to September).
- Farrar 2011: South Asians in the UK stayed insufficient on the same sun dose.
- Trilok Kumar 2015: better vitamin D status in the Indian summer.
- PIB 2025: the 61-day fishing ban runs 1 June to 31 July on the west coast.
- Dominguez-Salas 2014: in The Gambia's rainy (hungry) season, maternal folate and riboflavin were higher.
- Tanumihardjo 2015 and Drammeh 2002 cover mango season.
- Shatila 2021 covers dietary shifts during Ramadan in Lebanon.
- Fediuk 2002: Inuit vitamin C intake varies by season.

## Rejected or not verified: the king may want to drop or chase these
- **Monsoon vegetable availability in India.** I found no fetched source that gives a micronutrient effect by season. Durnin 1990 (Hyderabad lean season) covers energy only, so it was not used. This season item is missing.
- **Keshan disease seasonality** (winter in the north, summer in the south-west). This appeared only in a search snippet; the PMC review's full text was not open. It is not used.
- **Keshan victims being children and young women, and the Coxsackie co-factor.** These appeared in search snippets only and were removed from the text.
- **Anatolian soils "calcareous" and ">90% below 0.5 mg/kg".** Not read from source, so not used.
- **Fediuk 2002 mattak value.** The abstract prints it as "mg/10 g" and the HERO record as per 100 g. The number was removed from both the zone and the civilization. Only fish eggs (49.6 mg/100 g) and caribou and seal liver (23.8 mg/100 g) are quoted.
- **Claims about freezing and raw-eating preserving vitamin C.** These came from a search snippet, not the fetched abstract, and were removed.
- **Salt-trade details (Sokoto and Borno; links to cloth and grain markets).** From an unfetched Cambridge page; not used.
- **Great Lakes goitre belt, the Southern Hemisphere vitamin D winter, and Kerala coastal omega-3.** No source was found in time, so these were left out.
- **Worker 1's notes.**
  - Two refs are cited by title only: Campbell 1982 (a BMJ letter on Rastafarians) and Mann 1972 (Maasai atherosclerosis). Neither supports a number.
  - Sardinia, the Faroes (as a civilization), ALDH2 and AMY1 were dropped.
  - HFE GeneReviews, the AHA 2016 salt statement and Wilcken 2003 were replaced by readable sources.
  - No source measures salt sensitivity in South Asians, and the item says so.
- **Worker 2's notes.**
  - The WHO anaemia figure is 539 million (fact sheet updated February 2025), not the 571 million in the brief.
  - NFHS-5 state values come from the DHS-hosted India Report (FR375), because the rchiips.org links are dead.
  - CNNS covers 30 states only. Nagaland's vitamin A value is suppressed (N<50). CNNS Jammu and Kashmir includes Ladakh.
  - The India iodine inadequacy figure (85%) from Passarelli was left out: it ignores iodised salt, and 94.3% of households use it.

## Datasets the king can ingest (links checked by worker 2, 2026-09-24)
- **Passarelli et al. 2024, national inadequate intake:** 15 micronutrients × 185 countries, 2018, food only with no fortification. CSV, 220 KB. Columns: nutrient, continent, iso3, country, npeople, ndeficient, pdeficient (a 0–1 fraction).
  https://raw.githubusercontent.com/cfree14/global_intake_inadequacies/HEAD/output/2018_national_nutrient_intake_inadequacy_estimates.csv
- **Passarelli 2024, by country × 34 age–sex groups:** CSV, 19.7 MB.
  https://raw.githubusercontent.com/cfree14/global_intake_inadequacies/HEAD/output/2018_subnational_nutrient_intake_inadequacy_estimates_simple.csv
- **Passarelli repository:** global totals are in `tables/gdd_approach/TableS1_global_inadequacies.csv`.
  https://github.com/cfree14/global_intake_inadequacies
- **Our World in Data, anaemia in women 15–49:** by country, 2000–2023. CSV. The slug says "15-29", but the data column is women 15–49.
  https://ourworldindata.org/grapher/prevalence-of-anemia-in-women-of-reproductive-age-aged-15-29.csv
- **NFHS-5 India Report:** PDF. Tables 10.13, 10.16 and 10.24.
  https://dhsprogram.com/pubs/pdf/FR375/FR375.pdf
- **CNNS 2016–18 National Report:** PDF. State tables are in chapters 6–7.
  https://nhm.gov.in/WriteReadData/l892s/1405796031571201348.pdf
- **Global Dietary Database** (globaldietarydatabase.org) returned 403 to scripted requests. It is not verified.

## Open questions
- Should `zone.radiusKm` be treated as display-only? The values are my approximate footprints, not sourced measurements.
- The `stevens-2015-vad` ref is shared by a zone and a hiddenHunger stat; the merge keeps one copy.
