# Queen N4 log: beneficial compounds, other essentials, and "the next protein"

Date: 2026-09-24. Queen N4 worked alone (no workers), per the king's brief.

## Outputs
- `src/atlas/data/nutrients-bioactives.json`: 21 entries (water, fiber, creatine, carnitine, coenzyme-q10, alpha-lipoic-acid, inositol, betaine, beta-carotene, lutein-zeaxanthin, lycopene, astaxanthin, flavanols, anthocyanins, curcuminoids, sulforaphane, ergothioneine, queuine, pqq, nitrate, polyamines).
- `src/atlas/data/frontier-n4.json`: 14 `nextProtein` candidates and 36 shared refs.
- `src/atlas/data/species-n4.json`: 15 species. Three ids (turmeric, spinach, button-mushroom) also exist in `species-core.json`. The loader merges them and keeps the richer record.
- Validation: all three files parse with `node`. A build script checked for empty fields, word limits (oneLiner 18, why 60, fields 90, deeper 150), banned words, bodySite vocabulary, species cross-references and that every ref id resolves. `npm run build` passes.

## Status calls (honest grading)
- Essential: water. Conditionally essential: carnitine (NIH ODS wording; premature infants, dialysis).
- Beneficial: fibre, creatine, beta-carotene (as a provitamin A source), flavanols (modest BP effect; COSMOS primary outcome null), nitrate (BP effect, known mechanism).
- Candidate: ergothioneine, queuine, lutein-zeaxanthin.
- Not essential: CoQ10, lipoic acid, inositol, betaine, lycopene, astaxanthin, anthocyanins, curcuminoids, sulforaphane, PQQ, polyamines.
- In the frontier file, graded without enthusiasm: fibre and potassium strong; magnesium, choline, omega-3 index, creatine and nitrate moderate; ergothioneine, K2, taurine, queuine, spermidine, urolithin A and nucleotides weak. Nucleotides are called "small enough to skip".

## How sources were checked
- PubMed records and abstracts came from NCBI E-utilities (esearch/esummary/efetch). PMC full text came through efetch `db=pmc` because WebFetch hit a reCAPTCHA on ncbi.nlm.nih.gov. Europe PMC returned 503.
- NIH ODS pages returned 403 to WebFetch, so they were fetched with curl and grepped: Carnitine (2023), Choline (2022), Potassium (2022), Magnesium (2026), Omega-3 (2025), Vitamin K (2021).
- Linus Pauling Institute pages (fiber, carotenoids, flavonoids, curcumin, isothiocyanates, CoQ10, lipoic acid) and NCCIH turmeric were read with WebFetch.
- The ICMR-NIN 2020 brief note, DGI 2024 and IFCT 2017 PDFs were downloaded and text-extracted.
- UniProt REST gave function text for AQP2, SLC22A4, QTRT1, CKM, GATM, CPT1A, DLD, ISYNA1, ITPR1, BHMT, KEAP1, BCO1 and ODC1.
- PubChem CIDs were verified with PUG REST: water 962, creatine 586, carnitine 10917, CoQ10 5281915, lipoic acid 864, myo-inositol 892, betaine 247, beta-carotene 5280489, lutein 5281243 (PubChem title "Lutein A"), lycopene 446925, astaxanthin 5281224, curcumin 969516, sulforaphane 5350, ergothioneine 5351619, queuine 135398670, PQQ 1024, nitrate 943, spermidine 1102. There is no single CID for fibre, flavanols or anthocyanins, so that key is omitted for them.
- Wikipedia titles for all 15 species were checked with the MediaWiki API. H. pluvialis is now titled "Haematococcus lacustris".
- do-not-cite.json was checked. None of its entries is cited.

## Rejected or dropped, and why
- **EFSA water opinion (10.2903/j.efsa.2010.1459):** the EFSA and Wiley pages returned 403. The EFSA values (2.0 L women, 2.5 L men) and the US values (2.7 L, 3.7 L) are cited through Armstrong & Johnson 2018, whose Table 1 was read from PMC XML, and through Popkin 2010, Table 5.
- **ICMR-NIN fibre figure "30 g/2,000 kcal" (also seen as "40 g/2,000 kcal"):** it appears only in secondary sites (test-prep pages, a paywalled journal). It is not in the 2020 brief note. Not used. The India requirement line says what DGI 2024 actually states: whole grains, millets and pulses, and "around 25 g/1000 Kcal" in the pregnancy chapter.
- **IFCT 2017 carotenoid table (Table 4):** column alignment in the PDF text extraction was ambiguous. Values could not be tied to the right food and carotenoid with confidence, so no IFCT carotenoid numbers were used. LPI (US) values and a mustard-cultivar study were used instead. Fibre values from IFCT Table 1 extracted cleanly (verified row by row in raw mode).
- **Hew-Butler 2015 EAH consensus (BJSM):** 403. The 2017 update (open abstract) is cited instead.
- **Amla:** no fetched source tied amla to any compound in this group (ellagitannin to urolithin, or flavanols), so it was not used. Its vitamin C belongs to queen N1.
- **Turmeric intake in Indian diets:** no primary estimate found in PubMed. Omitted.
- **Beetroot and leafy-green nitrate mg/kg values:** the Lidder & Webb full text did not extract, and Hord 2009 is not open, so the food line is qualitative ("richest dietary sources").
- Several institutional attributions in ref `expertise` lines were removed where the fetched record did not show them (e.g. funding claims for urolithin trials, Madeo commercial interests).
- The planned lycopene "singlet-oxygen quencher" reaction was dropped because no fetched source stated it. Lycopene has no `reactions` key.

## Serendipity
- **Lipoic acid, HLA and hypoglycaemia:** lipoic acid supplements can trigger insulin autoimmune syndrome (Hirata disease) in carriers of HLA-DRB1*04:06 (predominant in East Asian patients) or *04:03/*04:04. Added as an `ancestry` item.
- **Turmeric liver injury and HLA-B*35:01:** 7 of 10 DILIN cases carried the allele (frequency 0.45 vs 0.06–0.07 in controls). Added as an `ancestry` item.
- **PQQ, the vitamin that wasn't:** from Science 1989 (deprived mice), to Nature 2003 ("new vitamin"), to Nature 2005 (a database mislabel). A clean research-literacy story, placed in `deeper`.
- **Queuine in coconut water:** 87–530 ng/ml, the highest food value in the Fergus 2015 table. A South Asian anchor for a bacterial micronutrient.
- **Soil to plate:** no-till farming preserved more ergothioneine in crops than ploughing did (Beelman 2022).
- **Creatine memory meta-analysis:** it has a published double-counting critique (Eckert & Pascher 2023). Both are cited side by side.

## Open questions for the king
- `frontier-n4.json` uses nutrient ids that may not exist in other queens' files: `omega-3-index`, `vitamin-k2`, `urolithin-a`, `dietary-nucleotides`, `taurine`, `potassium`, `magnesium`, `choline`. `nutrientName()` humanises unknown ids. If N1–N3 use different ids (e.g. `vitamin-k`, `omega-3-dha`), these could be remapped.
- `species-n4.json` pomegranate lists `urolithin-a`, which is a frontier item, not a nutrient entry.
- Species lat/lon points are representative cultivation or origin points. They were not individually sourced.
- Consider asking queen G for a map layer: soil tillage vs ergothioneine, or nitrate in groundwater.
