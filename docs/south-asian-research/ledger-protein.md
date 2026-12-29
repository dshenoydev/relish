# Ledger: protein intake and protein QUALITY (topic id: protein)

Date: 2026-12-29. 13 cards in `cards-protein.json`. Scope: South Asian diets (India, Pakistan, Bangladesh, Sri Lanka, Nepal, diaspora in UK/US/Canada).

## 5-line summary
1. **H1 ("dal tends to not have the leucine protein") is not supported by composition data.** Leucine is 1.10-1.30 x the FAO reference in IFCT dals (lentil dal 1.16, mung dal 1.30, toor 1.10, chana 1.13) and 1.19 in USDA raw lentil. The amino acid dal is short of is **methionine + cysteine** (0.47-0.67 of reference in IFCT dals; 0.90-0.94 in USDA lentil/mung), with lysine fine (1.4-1.5). Small grain of truth: in 4 toddlers only ~68% of mung leucine was absorbed, so *digestible* leucine in mung falls to ~0.86 x reference (still not the first limit). Wheat atta (leucine 1.00 x reference) is the nearer-borderline food.
2. Cereal protein is short of **lysine** (rice 0.75-0.77, atta 0.50-0.57 x reference); rice + dal or roti + dal cover each other's gap on paper (chemical score ~1.0-1.2 for rice+dal; roti needs more dal). Real digestibility, measured in Indian volunteers (n=4-6 per food), is lower than tables assume (mung 63%, chickpea 75%, lysine ~60%).
3. Cereals give ~60% of protein in Indian surveys; ICMR-NIN 2020 lowered the adult RDA to 0.83 g/kg/day but footnotes 1 g/kg for low-quality cereal diets. Rural Bangladesh 2010-11: protein 9.9% of energy, 25% in WHO range. UK South Asian children: protein *higher* than white European peers.
4. **Could not open:** the WHO TRS 935 (2007) original Table 23 and the FAO 2013 protein-quality report (both HTTP 403 = wall, not worked round); USDA FoodData Central API (shared DEMO_KEY rate-limited; I did not register a key); the IMRB protein-survey abstract (host did not resolve); the full ICMR-NIN 2020 book (only 6-page brief note read); any Pakistan, Sri Lanka, Nepal or US/Canada adult-diaspora protein survey (searched, nothing usable found).
5. **A stranger should not conclude:** "dal is bad / incomplete protein" (it is the combination and the digestibility that matter; the chemical scores here are paper numbers), "South Asians eat too little protein" (mixed by place and measure; UK children ate more), or that any number here is a personal target. Scores are for foods, from small digestibility studies, and the two composition databases disagree on dal's sulphur amino acids by about 2x.

## Source ledger by kind
| Kind | Status | What / why |
|---|---|---|
| Food-composition tables | **read** | IFCT 2017 (ICMR-NIN) Table 8 amino acid profile, pages 259-263 of the PDF (extracted text; methods paragraph p. xxii also read). Rest of the 585-page book not read. USDA FoodData Central SR Legacy (April 2018) CSV bulk download, 8 foods, amino acids + protein (CC0 public data). |
| National surveys | read via reviews / found-not-opened | NNMB and NSSO reports are cited by Swaminathan 2012 and Shivakumar 2018 (both read); the primary NNMB technical reports were **not opened** (not found online in this pass). Bangladesh BCCAS 2010-11 read through Ali 2021 (full text). NFHS-4 read only via Shivakumar 2019. |
| Guideline bodies | **read (partial)** | ICMR-NIN 2020 brief note (6 p., FULL). Full RDA 2020 book: found as scribd copy via search, not opened (Scribd = not a primary source; not fetched). WHO/FAO/UNU 2007 TRS 935 and FAO 2013 report: **wall (HTTP 403)**, patterns taken from Hertzler 2020 review, which reproduces them in table footnotes. |
| Papers (primary) | **read** | Kashyap 2019 AJCN (FULL); Shivakumar 2019 AJCN (FULL); Nosworthy 2017 Food Sci Nutr (FULL); Ali 2021 Nutrients (FULL); Donin 2010 Br J Nutr CHASE (ABSTRACT only; PMC full text exists, not read). |
| Reviews / meta-analyses | **read** | Shivakumar, Minocha, Kurpad 2018 IJMR (FULL); Hertzler 2020 Nutrients (FULL, tables); Swaminathan 2012 Br J Nutr (ABSTRACT confirmed; full text seen only through a page-fetch digest - figures from it are not used). |
| Preprints | searched-and-empty (weak) | bioRxiv/medRxiv tool has no keyword search (date/category only); not meaningfully searchable here. Europe PMC queries returned only 2025-26 papers on plant-protein products, none on South Asian dal quality. |
| Trade / news / commercial surveys | **found-not-opened** | A WebSearch digest says IMRB-linked commercial surveys (2015, 2017; protein "deficiency" claimed in 73-90% of urban Indians; 1,260 and 1,800 respondents; also a 2020 Nielsen online survey by an industry initiative). Primary abstract hosted on imsear.searo.who.int: host did not resolve. **No figure used.** Treated as unverified lead only. |
| Other-language sources | not searched | No Hindi/Bengali/Urdu/Sinhala/Nepali queries run in this pass. |
| Theses, patents, trial registries, grant databases, forums | not searched | Out of scope for the composition question; protein-quality trials (CTRI registrations) are cited in the two Kurpad-group papers but were not looked up. |
| Pakistan / Sri Lanka / Nepal | **searched-and-empty** | PubMed queries: "Pakistan dietary protein intake adults cereals legumes" (1 irrelevant hit, a retracted cowpea-pest paper), "Pakistan national nutrition survey 2018 diet protein women" (1 hit, not read), "Sri Lanka OR Nepal dietary protein sources pulses adults survey" (22,197 noisy hits, none inspected after the first screen: the OR operator drew in unrelated hits). Absence here is "not found by these PubMed queries", not "no data exists". Pakistan's National Nutrition Survey 2018 and Sri Lanka/Nepal national surveys exist as reports; not opened. |
| Diaspora (UK/US/Canada adults) | **searched-and-empty for adults** | 4 PubMed queries; found CHASE (UK children) only. No US/Canada South Asian protein-intake paper surfaced. |

Searches run (at least 3 unlike, different vocabulary): (a) "DIAAS pulses lentil chickpea"; (b) "protein quality Indian diets DIAAS"; (c) "protein intake India pulses cereals National Nutrition Monitoring Bureau" (0 hits, too many terms), then web search "Indian Food Composition Tables 2017 ... amino acid"; (d) "ICMR-NIN 2020 Nutrient Requirements ... protein RDA"; (e) "Bangladesh national dietary survey protein intake cereals pulses"; (f) "South Asian dietary intake compared white Europeans protein"; (g) Europe PMC open-access title searches for rice/wheat amino-acid composition and pulse processing; (h) forced-novelty (below).

**Forced-novelty pass** (place I would not normally look): commercial "protein deficiency" surveys in Indian press and the Indian Medical Gazette. It added: the existence of widely quoted 73-90% "protein deficient" figures that measure intake against a rule the digest did not describe (unverified), a reminder that the guideline footnote (1 g/kg for cereal diets) and the quality literature are the primary basis, and that the claim must not be repeated until its method is read. It did not add a card.
Second novelty step: instead of papers, I downloaded the **USDA bulk CSV** and the **IFCT PDF** and computed from the raw rows, which exposed a 2x disagreement between the two databases on lentil sulphur amino acids that no review states.

Capture-recapture (not computed): two unlike searches (PubMed DIAAS-vs-India, Europe PMC food-composition) found almost no overlapping papers beyond the Kurpad group; coverage is not claimed.

## Reference pattern used (and its provenance)
FAO 2013 recommended amino acid scoring patterns, mg per g protein, as printed in the footnotes of Hertzler 2020 Table 2 (read FULL, PMC7760812):
| | His | Ile | Leu | Lys | SAA (Met+Cys) | AAA (Phe+Tyr) | Thr | Trp | Val |
|---|---|---|---|---|---|---|---|---|---|
| 0.5-3 y | 20 | 32 | 66 | 57 | 27 | 52 | 31 | 8.5 | 43 |
| older child, adolescent, adult | 16 | 30 | 61 | 48 | 23 | 41 | 25 | 6.6 | 40 |

**Honest flag:** you asked for the "FAO/WHO 2007" pattern. These are the FAO 2013 patterns, which carry the 2007 WHO/FAO/UNU requirement estimates forward (IJMR 2018 review: the 2007 report "recommended a generally increased pattern (2 to 3 times) of IAA requirements"). I could not open the original 2007 Table 23 (HTTP 403) and did not type its numbers from memory, so I cannot say how close they are; they may differ by a few percent per amino acid. Conclusions below (which amino acid is first-limiting) are robust to that: the ratios are 0.5-0.9 for the limiting acid and >1.1 for leucine.

## Arithmetic (all reproducible)
Method: ratio = (mg amino acid per g protein) / pattern value. Chemical score = lowest ratio. mg/g protein = g per 100 g protein x 10 (IFCT) or = amino acid g per 100 g food / protein g per 100 g food x 1000 (USDA). SAA = Met + Cys. AAA = Phe + Tyr. Scripts: `D:\scratch\tmp\claude\s\929228931128\scratchpad\{score,mix,diaas,ifct_scores}.py` (inputs: `srl\x\...csv`, `ifct\ifct.pdf`).

### A. Worked example (IFCT lentil dal, B013, adult/older-child pattern)
- Leucine: 7.10 g/100 g protein = 71.0 mg/g; 71.0 / 61 = **1.16**.
- Lysine: 6.12 -> 61.2 / 48 = 1.28.
- SAA: Met 0.54 + Cys 0.55 = 1.09 -> 10.9 / 23 = **0.47** (first limiting).
- Trp: 0.81 -> 8.1 / 6.6 = 1.23. Chemical score 0.47.

### B. Single foods (chemical score, mg/g protein, adult/older-child pattern; limiting acid)
| Food (source) | Leu mg/g | Leu / 61 | Lys / 48 | SAA / 23 | Trp / 6.6 | Score (limiting) |
|---|---|---|---|---|---|---|
| Lentil dal (IFCT B013) | 71.0 | 1.16 | 1.28 | 0.47 | 1.23 | 0.47 (SAA) |
| Lentil whole brown (IFCT B014) | 73.6 | 1.21 | 1.41 | 0.88 | 1.15 | 0.88 (SAA) |
| Lentil, raw (USDA 172420; 24.63 g protein) | 72.5 | 1.19 | 1.45 | 0.94 | 1.36 | 0.94 (SAA) |
| Chickpea / Bengal gram dal (IFCT B001) | 69.1 | 1.13 | 1.26 | 0.85 | 1.65 | 0.85 (SAA) |
| Chickpea, raw (USDA 173756; 20.47 g protein) | 71.6 | 1.17 | 1.40 | 1.17 | 1.48 | 1.06 (Val 42.3/40) |
| Mung dal (IFCT B010) | 79.0 | 1.30 | 1.27 | 0.64 | 1.88 | 0.64 (SAA) |
| Mung whole (IFCT B011) | 74.5 | 1.22 | 1.38 | 0.85 | 1.55 | 0.85 (SAA) |
| Mung, raw (USDA 174256; 23.86 g protein) | 77.4 | 1.27 | 1.45 | 0.90 | 1.65 | 0.90 (SAA) |
| Toor dal (IFCT B021) | 67.3 | 1.10 | 1.28 | 0.67 | 1.08 | 0.67 (SAA) |
| Rice, milled (IFCT A015) | 80.9 | 1.33 | 0.77 | 1.93 | 1.92 | 0.77 (Lys) |
| Rice, white raw (USDA 168877; 7.13 g protein) | 82.6 | 1.35 | 0.75 | 1.91 | 1.76 | 0.75 (Lys) |
| Wheat atta (IFCT A019) | 61.3 | 1.00 | 0.50 | 1.74 | 1.50 | 0.50 (Lys) |
| Wheat whole-grain flour (USDA 168893; 13.21 g protein) | 68.0 | 1.11 | 0.57 | 1.66 | 2.00 | 0.57 (Lys) |

Against the 0.5-3 y pattern (Leu 66, Lys 57, SAA 27, Trp 8.5): USDA lentil 0.80 (SAA), mung 0.77 (SAA), rice 0.63 (Lys), wheat 0.48 (Lys); leucine still >= 1.02 everywhere (lowest: toor dal 1.02, USDA wheat 1.03, IFCT whole wheat 1.03) except IFCT atta (0.93).

**H1 verdict, stated with its measure:** "Leucine ratio 1.10-1.30 in 4 of 4 IFCT dals and 3 of 3 USDA pulses; 0 of 7 pulses limiting in leucine" (pattern = FAO 2013 adult/older-child; composition only). Digestibility not in this line. Second measure that could find a gap the first cannot: digestibility-corrected leucine (section D) found ratio 0.86 for mung and 0.93 for chickpea, so a gap exists after correction but is not the first limit.

### C. Mixes (chemical score; protein-weighted; USDA raw weights unless stated)
Mix profile = (sum of amino acid g across foods) / (sum of protein g).
| Mix | Protein g | Lys / 48 | SAA / 23 | Leu / 61 | Score (limiting) |
|---|---|---|---|---|---|
| Rice 200 g : brown lentil 100 g raw | 38.89 | 1.20 | 1.30 | 1.25 | **1.20** (Lys) |
| Rice 250 g : mung 100 g raw (khichdi 2.5:1, Shivakumar 2019) | 41.69 | 1.15 | 1.34 | 1.31 | **1.15** (Lys) |
| Rice 200 : toor 100 | 35.96 | 1.18 | 1.36 | 1.24 | 1.18 (Lys) |
| Rice 100 : lentil 100 | 31.76 | 1.30 | 1.16 | 1.23 | 1.16 (SAA) |
| Whole wheat 200 : brown lentil 100 | 51.05 | 0.99 | 1.31 | 1.15 | 0.99 (Lys) |
| Whole wheat 200 : chickpea 100 | 46.89 | 0.93 | 1.44 | 1.14 | 0.93 (Lys) |
| Plate: 70 g rice + 40 g lentil raw | 14.84 | 1.22 | 1.27 | 1.24 | 1.22 (Lys) |
| Plate: 60 g flour (2 rotis) + 40 g lentil raw | 17.78 | 1.06 | 1.26 | 1.16 | 1.06 (Lys) |

Worked check (rice 200 g + lentil 100 g): lysine g = 200 x 0.258/100 + 100 x 1.72/100 = 0.516 + 1.72 = 2.236 g; protein g = 14.26 + 24.63 = 38.89; 2.236 / 38.89 x 1000 = 57.5 mg/g; 57.5 / 48 = **1.20**.

IFCT protein-share mixes (adult pattern): rice + lentil dal 50:50 by protein: Lys 0.5 x 37.0 + 0.5 x 61.2 = 49.1 -> 1.02 (Lys), SAA 1.20. Best: dal 59% of protein -> 1.07 (Lys). Rice + mung dal 50:50 1.02; rice + toor 1.03; rice + chana dal 1.02. Atta + lentil dal 50:50: Lys (24.2 + 61.2)/2 = 42.7 -> **0.89**; best 0.97 at dal 61% (SAA then limits, since IFCT dal SAA is 10.9). Dal share of protein needed for lysine = 1.0: rice 36-47%, atta 55-65% (formula (48 - cereal Lys)/(dal Lys - cereal Lys)). Against the 0.5-3 y pattern IFCT rice + lentil dal 50:50 scores 0.86 (Lys).

### D. Digestibility-corrected ("DIAAS-like"; our calculation, not a published DIAAS)
Digestible ratio = (mg/g x ileal digestibility) / pattern. Digestibility: rice and mung from Shivakumar 2019 children (Table 4); chickpea from Kashyap 2019 adults (Table 4). Assumptions flagged on the card: Cys = Met, Tyr = Phe, His and Trp = mean of the seven measured.
| Food / mix | Adult pattern: score (limiting) | Leu | Lys | SAA | 0.5-3 y pattern: score (limiting) |
|---|---|---|---|---|---|
| Rice (children) | 0.59 (Lys) | 1.07 | 0.59 | 1.53 | 0.50 (Lys) |
| Mung (children) | 0.49 (SAA) | **0.86** | 0.94 | 0.49 | 0.42 (SAA) |
| Chickpea (adults) | 0.80 (Val) | **0.93** | 0.84 | 0.84 | 0.71 (Lys/SAA) |
| Rice 2.5 : mung 1 | 0.79 (Lys) | 0.95 | 0.79 | 0.93 | 0.67 (Lys) |
| Rice 2 : mung 1 | 0.81 (Lys) | 0.94 | 0.81 | 0.88 | 0.68 (Lys) |
| Rice 2 : chickpea 1 (mixed digestibility sources) | 0.74 (Lys) | 0.99 | 0.74 | 1.12 | 0.62 (Lys) |
Worked: mung leucine 77.4 mg/g x 0.680 = 52.6; 52.6 / 61 = 0.86. Mung SAA 20.8 x 0.540 (Met digestibility) = 11.2; 11.2 / 23 = 0.49.
Cross-check against the paper: Shivakumar 2019's own DIAAS for a mixed child diet (Table 5) was 93% (lysine limiting) and 80% pooled across NNMB states, i.e. in the same range as our rice+mung 0.79-0.81 adult-pattern figure; their mix contains milk, ours does not, so no stronger match is claimed.

### E. Cross-database check and sanity checks
- Shivakumar 2019 Table 5, built from IFCT 2017, gives cereals Lys 36 / SAA 44 mg/g and legumes Lys 66 / SAA 20 mg/g. My IFCT readings: rice Lys 37.0 / SAA 44.4; dals Lys 61-68 / SAA 11-20. Consistent, so the PDF column extraction is not misaligned.
- USDA vs IFCT differ most for **lentil sulphur amino acids**: USDA raw 21.6 mg/g vs IFCT dal 10.9 and IFCT whole lentil 20.2. IFCT's lentil dal SD for Met is +/-0.19 on 0.54 (35%); likely partly a husked-dal vs whole-seed difference and a measurement difficulty. I report both and do not pick one.
- Nosworthy 2017 (cooked Canadian pulses, 1991 pattern) agrees on the shape: M+C is the first limit in lentils (0.59-0.71 ratio), leucine ratios 1.23-1.28.

## Amit's hypotheses
- **H1 (dal lacks leucine):** **not supported** on content (cards protein-1, -4); **partly supported** only in this narrow sense: digestible leucine in mung is ~0.86 x reference in a 4-child digestibility study (card protein-7). What dal is short of is sulphur amino acids (card protein-2). If H1 came from "plant protein has less leucine than whey/milk protein" it is a different claim and was not tested here.
- H2 (vitamin D) is outside this topic.

## What I could not open / walls
- WHO TRS 935 PDF (iris.who.int) and FAO 2013 report (openknowledge.fao.org): HTTP 403. Not retried with other headers; no mirror sought. Patterns taken from the Hertzler review's table footnotes (which I read in full).
- USDA FoodData Central API: shared DEMO_KEY returned 429 (rate limit). I did not register a key (account creation is Amit's yes). Used the public bulk CSV instead.
- imsear.searo.who.int (IMRB abstract): host did not resolve. No figure used.
- Full ICMR-NIN 2020 RDA book; NNMB and NSSO primary technical reports; Pakistan/Sri Lanka/Nepal national nutrition surveys; Hindi/Bengali/Urdu sources.
- PDFs were fetched and read by script (IFCT; ICMR brief note), downloaded files kept in their own folders and read with `python -P`.
- One page-fetch result for Swaminathan 2012 was a model digest, not the page; only its quoted abstract sentence is used (tagged ABSTRACT). Claims from the digest (66%/56% NSSO split, 32% at risk) are **UNVERIFIED** and not used as figures.

## Rule checks
- No calorie or weight targets: the ICMR-NIN RDA is reported as what the guideline states, population-level, with "talk to a clinician or dietitian" (card protein-10).
- "Not supported" appears for H1 and for UK children shortfall; "mixed" for roti+dal, digestible leucine, stunting link.
- Cards flagged for fact-checker: protein-4/-5/-7 are our own calculations from primary tables (check by re-running the scripts); protein-9 rests on an abstract plus a full-text review sentence; protein-13 is abstract-only.
- Ignored instructions in fetched content: none found in the pages read.
