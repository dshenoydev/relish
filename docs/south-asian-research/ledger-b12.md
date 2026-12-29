# Source ledger: vitamin B12 in vegetarian / lacto-vegetarian South Asian diets (topic b12)

Date: 2026-12-29. Cards: `cards-b12.json` (14).

## Ledger by kind of source

| Kind | Status | What happened |
|---|---|---|
| Papers (blood-marker studies, trials) | READ (mixed depth) | FULL: Pune milk trial (PMC6412291), Bangalore elderly (PMC3237239). ABSTRACT only: Pune men 2006 (17214273), Pune adults 2001 (11470726), young graduates (29446340), whey trial (31590426), UK GP reference intervals (36261053), Birmingham anaemia (23509453). No open full text found for the abstract-only ones in the time spent; not checked via OpenAlex. |
| National surveys | READ abstract | India CNNS 2016-18 (37447351, 35981490); Pakistan NNS 2011 (29275342) and 2018 (41978178). The survey reports themselves (CNNS report, NNS reports) NOT opened. |
| Food-composition tables | READ FULL | USDA FoodData Central SR Legacy April 2018 CSV (downloaded, parsed: milk, yogurt, egg, cheeses, lentils, chickpeas, miso, tempeh, buttermilk, soymilk, cereals). ICMR-NIN IFCT 2017 PDF (text-searched: B12 appears only in history of the 1971/1989 editions; not among the 2017 analytes). FDC live API: HTTP 429 (shared demo key exhausted), WALL, not retried. |
| Guideline bodies | READ | ICMR-NIN 2020 brief note (RDA table, FULL text); NHS vitamin B and B12-deficiency pages (raw HTML read). NIH Office of Dietary Supplements fact sheet and ods.od.nih.gov PDF: HTTP 403, WALL, not worked round. ICMR-NIN 2020 full report: not opened (found only via Scribd/other copies, which I did not use). |
| Reviews / meta-analyses | READ abstract | Pawlak 2013 (23356638), Sukumar 2016 (27076577), Yajnik 2019 workshop paper (31991435), Stabler & Allen 2004 (15189123, not used in cards), Behere 2021 (33912132). |
| Preprints | SEARCHED | bioRxiv/medRxiv tool offers only date/category search, no keyword search; not run. |
| Theses, conference abstracts, patents, trial registries | NOT SEARCHED | Out of time budget. |
| Trade / news | FOUND, NOT USED | News items claiming an ICMR-NIN survey (named "SAMPADA", 2023-25) found 66% of adolescents low in B12. I could not find the primary report or a paper (PubMed query "SAMPADA India biomarker survey B12": 0 results). UNVERIFIED; no figure used. |
| Other-language | SEARCHED | One Hindi query (vitamin B12 deficiency, vegetarian, Indian studies): returned English-language papers and news; nothing new beyond the SAMPADA claim above. |
| Blogs / commercial pages | FOUND, NOT USED | Indian health-blog values for paneer, curd, idli and "boiling destroys B12" appeared; no primary source behind them. Used only as leads and to note what is unverified. |

## Searches run (different vocabulary)
1. PubMed: B12 deficiency vegetarian India MMA homocysteine (15 hits).
2. PubMed: B12 deficiency Indians prevalence review (29).
3. PubMed: B12 South Asian UK (6); B12 Pakistan/Bangladesh (large, broad); National Nutrition Survey Pakistan B12 (6); CNNS India adolescents B12 (7).
4. PubMed milk boiling/pasteurisation B12 retention: 0 hits. Intrinsic-factor absorption query: 0 hits (query too specific).
5. Web: IFCT B12 milk/curd; Indian-food B12 idli/dosa/paneer; FSSAI fortification; NHS; Hindi query.
Empty: "B12 South Asian vegetarian UK Pakistan Bangladesh serum" (0, over-specific); PubMed searches for boiling and for intrinsic factor (0). Bangladesh, Nepal and Sri Lanka B12 data were not found or read.

## Forced-novelty pass
Looked where I would not normally: (a) the history sections of the Indian Food Composition Tables PDF, and (b) the downloadable USDA table instead of the website. Added: the finding that IFCT 2017 has no B12 values at all (only the 1971/1989 editions had 17 animal foods), and the fermentation comparison (miso/tempeh about 0.1 microgram per 100 g versus dairy about 0.4). Also (c) a Hindi query, which added only an unverifiable news claim.

## Summary (5 lines)
1. Amit's hypotheses H1 (leucine) and H2 (vitamin D) are not in this topic; B12 is a separate story. Within B12: low B12 is well documented in named Indian groups (Pune men 2006: 67% under 150 pmol/L; teenagers CNNS: 31%), and vegetarians were at higher risk in the Pune men study, but low B12 also appeared in non-vegetarians (Pune 2001; Pakistan 2011), so diet alone does not explain it.
2. B12 comes from animal foods; for lacto-vegetarians the measured routes are dairy (about 0.4 microgram/100 g), eggs (about 0.9), fortified foods; dal and fermented plant foods carry about none; a four-week Pune milk trial improved markers but did not normalise them.
3. Could not open: NIH ODS fact sheet (403 wall), FDC live API (429 wall), PMC web pages (bot check; read via the PubMed full-text tool instead), CNNS and NNS full reports, full ICMR-NIN 2020 book, full text of six abstract-only papers, any primary source for the claimed SAMPADA survey figures or for B12 loss on boiling.
4. Not found: B12 values for paneer, Indian curd, idli, dosa; any UK study with MMA in named vegetarian South Asian subgroups; any data from Bangladesh, Nepal, Sri Lanka.
5. A stranger should not conclude that all South Asians or all vegetarians are B12 deficient, that percentages from different cutoffs can be compared, that dairy alone is enough (or not enough) for any individual, or that cooking or fermenting changes B12 in a particular way. Talk to a clinician or pharmacist about tests or supplements.
