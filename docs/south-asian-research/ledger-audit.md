# Ledger: audit (independent second reader), 2026-12-29

## Summary
1. **H1 (dal lacks leucine): not supported.** IFCT 2017 Table 8 (g/100 g protein x 10 = mg/g): lentil 71.0, toor 67.3, chana 69.1, urad 79.3, moong 79.0 vs WHO adult pattern 59 (114-134%). What dal is short of is sulfur amino acids (methionine+cystine 10.9-19.6 vs 22 mg/g, 50-89%). One review table gives lentil leucine 52-77 mg/g, so the low end dips below 59 (card 4, digest-read only).
2. **H2 (low vitamin D, indoor work): partly supported.** Pooled 68% below 20 ng/mL in 65 studies (I-squared 98%, 35 hospital-based); but the figure is cutoff-dependent (same 42 Kolkata indoor staff: 81% <20 ng/mL, 33% <12). Indoor < outdoor is supported in Delhi and Kolkata. "Desk work" is only indirectly tested (bank staff n=72, hospital staff n=42); "suburban living" was not found tested.
3. **Third claim, "turmeric needs pepper": mixed.** Rests on Shoba 1998 (2 g curcumin +/- 20 mg piperine; +2000% from a near-zero baseline); no study read tests culinary amounts.
4. **Could not open:** IFCT/WHO read in full from PDFs; PMC pages through the browser-check wall (PMC4486593 table, PMC5664031) returned a reCAPTCHA page, so stopped (wall). Delhi 2019, Goswami 2000, Shoba, Volak, Darling were ABSTRACT only. USDA FoodData Central API returned rate-limit error (DEMO_KEY); not retried.
5. **A stranger should not conclude** that dal is "incomplete protein" or that South Asians "have" vitamin D deficiency as a trait, that office workers are proven deficient, or that pepper is required for turmeric.

## Source ledger by kind

| Kind | Status | Detail |
|---|---|---|
| Papers (primary) | read | Badhan 2021 (FULL via PMC); Goswami 2022 Cureus (FULL via PMC); Dharmshaktu 2019, Goswami 2000, Darling 2018, Shoba 1998, Volak 2013 (ABSTRACT only) |
| Preprints | searched-and-empty | bioRxiv/medRxiv not queried by keyword (their API has no keyword search); not searched effectively |
| National surveys | partly read | Search "vitamin D India national survey ICMR NFHS CNNS 25(OH)D" returned 2 PMIDs (35879737, 34362329), not opened. UK Health Survey/NDNS query returned 0 PubMed hits (syntax too narrow) - not found by that query |
| Food-composition tables | read | IFCT 2017 Table 8 (amino acids, p.261 of printed book) and proximate table (protein): FULL, downloaded from nin.res.in. USDA FoodData Central: found-not-opened (API rate limit) |
| Guideline bodies | read (one) | WHO/FAO/UNU 2007 TRS 935 Table 49: FULL. Indian Academy of Pediatrics 2021 vitamin D guideline (PMID 34969941) and Endocrine Society/IOM cutoffs: found-not-opened (IOM/ES cutoffs seen only as stated inside Badhan 2021 and Cureus) |
| Reviews / meta-analyses | read / partial | Badhan 2021 FULL; lentil review PMC9016278 via digest tool (SUMMARY) up to char 100,000 of 160,802; Ritu & Gupta 2014 Nutrients (PMC3942730) found-not-opened; Aparna 2018 (PMC6060930) found-not-opened; curcumin-RCT meta-research (PMC9416704, MDPI 15/8/939) found-not-opened |
| Trade / news | not searched | |
| Other-language sources | not searched | |
| Web sources | partly read | Feedipedia lentil page: snippet only, NOT READ; UNU archive (1953 Indian pulses, pigeon pea chemical score 58) seen in snippet only, NOT READ |

Searches run (distinct vocabulary): "lentil amino acid composition leucine lysine methionine cysteine" (1 hit, unopened); "pulses protein quality amino acid scoring leucine" (1 hit, unopened); "IFCT 2017 amino acid profile pulses"; "vitamin D deficiency India prevalence review"; "vitamin D outdoor workers indoor workers 25-hydroxyvitamin D India"; "Goswami 25-hydroxyvitamin D healthy subjects Delhi sun exposure"; "vitamin D Bangladeshi Pakistani Indian UK adults"; "piperine curcumin bioavailability humans Shoba"; "piperine curcumin plasma concentration randomized crossover"; "piperine curcumin bioavailability systematic review human trials".

**Forced-novelty pass:** instead of nutrient literature, I read the national food-composition table itself (IFCT 2017, 585-page PDF, text extracted) and the WHO requirement table, and searched vitamin D by *occupation* (outdoor vs indoor workers) rather than by country prevalence. It added the two decisive facts: leucine numbers per dal, and the cutoff-sensitivity demonstration with the occupation studies.

## Negative-claim audit
| Claim | Measure | What the measure misses | Second measure | Status |
|---|---|---|---|---|
| "No study on suburban living" | 3 PubMed queries + reading of Badhan 2021 | PubMed AND-syntax zeros; grey literature; UK ethnic-minority surveys | not done | held as "not found by these searches" |
| "No culinary-dose pepper study" | PubMed + one web search | trials in Ayurveda or food-science journals; full text of Hewlings review (wall) | not done | held as "not found by these searches" |

## Verifications and discrepancies to know
- Unit check: 30.6 nmol/L / 2.5 = 12.2 ng/mL; 44.8 / 2.5 = 17.9 ng/mL, matching the 17.92 that the Cureus paper quotes for Dharmshaktu.
- Dharmshaktu abstract says indoor lower "by 12.7 nmol/L"; subtracting its two means gives 14.2. Reported as stated, flagged.
- Cureus Table 3 lists values like 169.8 for an older South India study, apparently in nmol/L mislabelled ng/mL; not used.
- The Frontiers lentil review contradicts itself ("all essential amino acids except Lys are deficient" vs its own Table 2); IFCT preferred.
- Shoba abstract gives rat dose "2 g/kg", probably a typo; human sample size not in abstract (UNVERIFIED).
- Quote in card audit-1 shows IFCT's plus-minus sign as "+-" and the header columns in brackets (the PDF puts headers above the table). Units line from IFCT: "(All values are expressed in g per 100g protein)".
- Fetched pages contained no instructions aimed at an AI.
- Tag SUMMARY (used in cards 2 and 4 for the lentil review) is outside the brief's three tags; it means a model digest of the page, not verbatim reading.
