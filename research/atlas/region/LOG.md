# Queen Region — log (2026-09-27)

Output: `src/atlas/data/regions.json`: 26 regions, 128 complement foods, 54 refs. Built by a
scratchpad script that checks every food id against `research/atlas/plan/food-index-*.tsv`, every
nutrient id against the 78-nutrient index, the word limits, and that every gap has a complement.
Result: `node scripts/atlas/validate.mjs` gives 0 errors and 0 warnings.

## What the owner asked, and what is actually true

*"If people in Texas tend not to eat enough selenium, what should they eat?"* The example was made up,
and the evidence does not support it:
- No study measures selenium intake or status in Texans specifically.
- NHANES III (Kafai & Ganji 2003, 14,619 people): serum selenium was significantly higher in the
  Midwest and West than in the South and Northeast. Texas is in the South census region. The same
  paper says clinically low serum selenium is not common anywhere in the USA.
- IOM 2000 DRI report, selenium chapter: "extensive transport of food throughout Canada and the
  United States prevents low-selenium geographic areas from having low dietary selenium intakes."
  Selenium intake varies by place, but no US or Canadian average falls below the RDA.
- NIH ODS: US average intake is 108 µg/day from food (NHANES 2017–March 2020), against a 55 µg RDA.
  Passarelli 2024 models US selenium inadequacy at about 1%.
- The gap Texas *does* have is the national one: 11.9% of adults met the vegetable target and 13.8%
  the fruit target in 2019 (CDC MMWR 2022). Texas is in fact better than most states.
- So the Texas entry says this plainly. It lists selenium under strengths ("no Texas measurement
  exists") and still gives a selenium complement list, marked "not needed on the evidence", so the
  UI can answer the owner's question as she asked it.

Where selenium really is a regional story: a patch of Punjab (India) with seleniferous soil, where
the concern is excess (Dhillon 2009, already in geo-g), and Brazil, where a food-only model
estimates 75% inadequacy in the Brazil nut's home country (flagged `evidence: weak`, model only).

## Sources used (all fetched this session or already verified in geo-g.json)
- CDC MMWR 2022 (Lee et al.): state percentages meeting fruit and vegetable targets, BRFSS 2019.
  Used for every US state and for within-region ranges. NJ is absent from that table. Note: plain
  curl gets a 403 from cdc.gov, but WebFetch read the page. The `--net` link check may flag it.
- Kafai & Ganji 2003 (selenium by census region); IOM 2000 selenium chapter (food transport).
- Shikany 2015 REGARDS (Circulation; PMC full text read): Southern pattern = added fats, fried
  food, eggs, organ and processed meats, sweet drinks; lower fibre, fruit and vegetables; heavy
  consumers more likely to live in the stroke belt (NC, SC, GA, TN, AL, MS, AR, LA).
- Park 2015 (soda by census region, NHIS 2010): South highest for regular soda.
- Mahaffey 2009 (blood mercury by region, NHANES 1999–2004): Northeast > South and West > Midwest,
  tracking fish eating. I used it as a *weak* proxy for DHA intake. It is a marker, not an intake.
- Looker 2002 (NHANES III winter lower-latitude sample, median 32° N): 25–57% below 62.5 nmol/L.
- Webb 1988 (Boston 42° N: no previtamin D Nov–Feb). Used for the Northeast, Midwest, New York,
  and the northern tier of the West. For the Midwest and West it is a latitude inference, marked
  `moderate`.
- Alaska: Bersamin 2007 (Yup'ik traditional food: more vitamins A, D, E, iron, n-3; less vitamin C,
  calcium, fibre); O'Brien 2017 (marine food and vitamin D both fell from the 1960s).
- Hawaii: Binkley 2007 (93 Honolulu adults, 51% under 30 ng/mL despite about 29 h of sun a week).
  Convenience sample and a strict cut-off, so marked `weak`.
- NIH ODS fact sheets (potassium, vitamin D, magnesium, calcium, iodine, selenium): national
  intakes. The iodine sheet's national-only data are stated as such.
- India: ICMR-INDIAB 2025 (Anjana et al., Nature Medicine; PMC full text read) for regional
  cereals and protein: white rice is primary for 99% (Northeast), 87% (South), 78% (East); whole
  wheat for 90% (North). Karnataka 47.6% and Bihar 53% prefer rice less. The Northeast has the
  highest protein (13.6%E), and Haryana, Rajasthan and Gujarat the highest fermented dairy protein.
  State biomarkers come from the NFHS-5 and CNNS values already in `geo-g.json` (same refs).
  State rankings were computed from those values, e.g. Punjab had the highest adolescent vitamin D
  deficiency and Gujarat the highest B12 and zinc deficiency.
- Countries: Canada, Ahmed 2021 (CCHS 2015) plus Weiler 2023 and Webb 1988 via geo-g. Mexico,
  Sánchez-Pimienta 2016 (ENSANUT 2012) plus Suri 2016. Brazil, Verly 2021 and Antunes 2021 (the
  national dietary surveys). Nigeria, the GAIN brief of the 2021 NFCMS (PDF read). Japan, Zava 2011
  plus Passarelli 2024 and Balk 2017. South Asian Britain, Boucher 2022, Donin 2025 and Farrar 2011
  via geo-g.
- Wikipedia cuisine pages are cited only as pointers for "typical foods" lists, never for a number.

## Honest limits
- US states and regions have almost no measured *nutrient* data. The regional US gaps are produce
  intake (BRFSS), selenium status (NHANES III, 1988–94), fish via mercury, and vitamin D via
  latitude. Potassium is the nutrient I attach to fruit and vegetable shortfalls. The link comes
  from ODS (produce is the main source; national intakes are below the AI). It is not a
  state-level potassium measurement.
- Iodine: national data only for the US; no regional breakdown found.
- Typical foods for Texas, California, New York, Hawaii, Louisiana, Mississippi and the Northeast,
  Midwest and West describe the cuisines, not measured intake. REGARDS (South) and INDIAB (India)
  are measured.
- CNNS red-cell folate varies wildly by state (West Bengal 0.0%, Nagaland 88.9%). The South India
  entry tells readers to treat single numbers with caution.
- Passarelli 2024 country layers are food-only, with no fortification. I **rejected** several of
  its country numbers as misleading on their own:
  - Japan: iodine 85% inadequate, which contradicts seaweed intake of 1–3 mg/day (Zava 2011).
  - USA: iodine 81%, because the model ignores iodized salt and dairy iodine.
  - Mexico: zinc 85%, which contradicts ENSANUT's ≤21.6%.
  - UK: iron 91%.
  I used Passarelli only for Japan calcium (weak), Brazil selenium (weak), and the US selenium 1%.
- UK South Asian: no fetched source describes diaspora diet composition, so that entry has no
  `typical` list.
- Nigeria typical foods come from the survey's consumption shares (flours, oil, sugar, bouillon),
  not from dish names, because no fetched source lists dishes.

## Rejected / not used
- NRC "Selenium in Nutrition" (1983) regional crop map: the NCBI Bookshelf returns a CAPTCHA, the
  NAP reader shows page images only, and the USDA-ARS eprint server timed out. Not cited. Claims
  about Pacific Northwest or Northeast low-selenium soils were therefore left out of the data.
- USGS soil geochemistry (SIR 2017-5118) exists, but I could not read its selenium interpretation
  text, so it is not cited.
- Harika 2017 (pooled across four African countries, Unilever-funded) was replaced by
  Nigeria-specific NFCMS data.

## Serendipity
- **Selenium runs the opposite way to the owner's guess.** The US regions people imagine as
  "healthier" (the Northeast) have slightly *lower* serum selenium than the Midwest and West. It
  doesn't matter, because trucks move wheat across state lines. A good teaching line: the national
  food supply is a giant mixing bowl for soil minerals.
- **Brazil nuts vs Brazilians.** A food-only model estimates most Brazilians short of selenium,
  even though the Brazil nut is the world's richest selenium food (one nut ≈ 68–91 µg, per ODS).
- **Punjab, the inverse Texas.** The state with the highest adolescent vitamin D deficiency (68%)
  also has fields where selenium reaches toxic levels in crops.
- **Hawaii's sun paradox.** Half of heavily sun-exposed young Honolulu adults were under 30 ng/mL.
  Sun is necessary, not sufficient.
- **Alaska's trade-off.** Traditional Yup'ik food was richer in vitamin D, A, E, iron and omega-3
  but poorer in vitamin C, calcium and fibre, so the "complement" runs both ways: berries and dairy
  alongside salmon.

## Open questions for the king
- Should `regions.json` refs be merged with `geo-g.json` refs at build time? I copied the geo-g ref
  objects verbatim (same ids), so a merge will de-duplicate cleanly.
- 28 of the 128 complement foods are not used by any region's `complements`. They are there for
  the planner and future regions.
