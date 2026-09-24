# Verification log: `src/atlas/data/nutrients-minerals.json` (21 minerals)

Second-pass verifier, 2026-09-24. Every source was downloaded and text-searched (ODS and LPI pages via curl; PubMed abstracts via E-utilities; IFCT 2017 PDF from nin.res.in, Table 5 rows extracted by page coordinates; NAP chapters; WHO, PIB, NHM, iZiNCG pages).

## India requirement values (ICMR-NIN 2020): provenance

- **Official copy found and used:** `https://www.nin.res.in/rdabook/brief_note.pdf` (NIN "Brief Note", 6 pp.). Tables 3 and 4 give RDA 2020 and EAR 2020 for Ca, Mg, Fe, Zn, iodine and B12.
- **Short Report:** the official NIN page `nin.res.in/RDA_short_Report_2024.html` only embeds a Google Drive viewer with download disabled, and `nin.res.in/nutrition2020/RDA_short_report.pdf` is now a one-page "file moved" notice pointing at a 404. So the college mirror (drklbcollege.ac.in) is still the only downloadable full copy. Its figures agree with the official brief note everywhere they overlap, **except iodine**. In the Short Report text, iodine is "EAR 95 µg, RDA 133 rounded to 140". The brief note's comparison table prints RDA 2020 = 150, which may be a carry-over of the 2010 value. Both are now shown in the data, and the brief note is added as a ref.
- The Short Report is the only source for P, Na, K, Cu, Mn, Cr and Se (adult "recommended intake" table) and for TULs. The brief note does not carry these.

| Item | Claim as written | Source says | Action |
|---|---|---|---|
| Ca India | RDA 1,000, EAR 800 | Brief note T3/T4: 1000 / 800 (men and women) | kept |
| Mg India | 440 M / 370 W; EAR 370 / 310 | Brief note: 440/370; EAR 370/310 | kept |
| Fe India | 19 M / 29 W; EAR 11 / 15 | Brief note: 19/29; EAR 11/15 | kept |
| Zn India | 17 M / 13.2 W; EAR 14 / 11; brief note prints 13.0 | Short Report RDA table 17 / 13.2; brief note 13.0; EAR 14 / 11 | kept |
| Iodine India | 140 µg, EAR 95, 220 preg, 280 lact | Short Report text and RDA table: 140/95/220/280; brief note table: 150 | corrected (added the brief-note 150 caveat and the official ref) |
| Iodine TUL India | 1,100 µg | Short Report TUL table 1100 | kept |
| P India | 1,000 mg | Short Report: 1000 mg; 1:1 with Ca | kept |
| Na India | 2,000 mg, 5 g salt, 1:1 Na:K molar | Short Report text: same | kept |
| K India | 3,500 mg | Short Report: 3500 mg | kept |
| Cu India | 1.7 mg | Short Report: 1.7 mg | kept |
| Mn India | 4 mg | Short Report: 4 mg | kept |
| Cr India | 50 µg | Short Report: 50 µg | kept |
| Se India | 40 µg AI | Short Report: 40 µg/day adequate intake | kept |
| B12 India (cobalt) | 2.2 µg | Brief note and Short Report: 2.2 | kept |

## US DRIs and FDA Daily Values

| Item | Claim | Source says | Action |
|---|---|---|---|
| FDA DVs, all 14 listed (Ca 1300, P 1250, Mg 420, Na 2300, K 4700, Cl 2300, Fe 18, Zn 11, Cu 0.9 mg, Mn 2.3, I 150, Se 55, Mo 45, Cr 35) | as written | FDA DV table: identical | kept (14) |
| Ca RDA / UL | 1,000; UL 2,500 (19–50), 2,000 older | ODS tables | kept |
| P RDA / UL | 700; 4,000; 3,500 preg | ODS | kept |
| Mg RDA / UL | 400/310 then 420/320; 350 supplemental | ODS | kept |
| Na AI / CDRR / WHO | 1,500; 2,300; <2,000 mg | LPI table 2; WHO | kept |
| K AI | 3,400 / 2,600 | ODS | kept |
| Cl AI / UL | 2.3 g (65 mmol); 3.6 g | IOM 2005 ch. 6 | kept |
| Sulfate | no EAR/RDA/AI/UL | IOM 2005 ch. 7 | kept |
| Fe RDA / UL / veg 1.8x | 8/18/27; 45; 1.8 | ODS | kept |
| Zn RDA / UL | 11/8, 11/12 preg/lact; 40 | ODS | kept |
| Cu RDA / UL | 900/1,000/1,300 µg; 10,000 µg | ODS | kept |
| Mn AI / UL | 2.3/1.8/2.0/2.6; 11 mg | ODS | kept |
| I RDA / UL / WHO preg | 150/220/290; 1,100; 250 | ODS | kept |
| Se RDA / UL | 55/60/70; 400 (hair/nail basis) | ODS | kept |
| Mo RDA / UL | 45/50; 2,000 | ODS | kept |
| Cr AI | 35/25, 30/20 | ODS | kept |
| F AI / UL | 4 / 3; 10 mg | ODS | kept |
| B UL / WHO range | 20 mg; 1–13 mg | ODS | kept |
| Ni UL | 1.0 mg soluble salts | IOM 2001 ch. 13 | kept |
| V UL | 1.8 mg | IOM 2001 ch. 13 | kept |
| B12 RDA | 2.4 µg | LPI | kept |

## IFCT 2017 food values (Table 5, pp. 151–182 of PDF)

| Food / nutrient | Claim | IFCT 2017 | Action |
|---|---|---|---|
| Gingelly black: Ca / Mg / Zn | 1,664 / 390 / 8.6 | 1664±329 / 390±53.1 / 8.59±0.69 | kept (3) |
| Gingelly white Ca | 1,283 | 1283±149 | kept |
| Curry leaves Ca / Fe | 659 / 8.7 | 659±77.4 / 8.67 | kept (2) |
| Ragi Ca / Mg / Fe / Cu | 364 / 146 / 4.6 / 0.67 | 364 / 146 / 4.62 / 0.67 | kept (4) |
| Amaranth green Ca / Mg / Fe | 330 / 194 / 4.6 | 330 / 194 / 4.64 | kept (3) |
| Drumstick leaves Ca | 314 | 314±71.0 | kept |
| Chana whole Ca / Mg? / P / K / Fe / Zn / Cu | 150 / – / 267 / 935 / 6.8 / 3.4 / 0.85 | 150 / (Mg 160) / 267 / 935 / 6.78 / 3.37 / 0.85 | kept (6) |
| Urad whole Mg / P / K / Fe / Zn / Cu | 190 / 345 / 1,093 / 6.0 / 3.1 / 0.76 | 190 / 345 / 1093 / 5.97 / 3.05 / 0.76 | kept (6) |
| Rajmah red Mg / P / K / Zn | 173 / 409 / 1,324 / 2.7 | 173 / 409 / 1324 / 2.69 | kept (4) |
| Jaggery cane Fe | 4.6 | 4.63 | kept |

## US food values (ODS / LPI tables)

All of these were matched cell by cell and kept. Ca: yogurt 415/8 oz, tofu 434/½ cup. P: yogurt 245, salmon 214, lentils 178. Mg: pumpkin seeds 156, spinach 78. K: potato 926, apricots 755, lentils 731, banana 422. Fe: oysters 8, liver 5. Zn: oysters 32, sirloin 3.8, pumpkin seeds 2.2. Cu: liver 12,400, oysters 4,850, cashews 629, chickpeas 289. Mn: mussels 5.8, hazelnuts 1.6, brown rice 1.1, chickpeas 0.9, spinach 0.8, pineapple 0.8, black tea 0.18–0.77. I: cod 146, nori 116, oysters 93, Greek yogurt 87, milk 84 (38–160), iodized salt 78, egg 31. Se: Brazil nuts 544 (68–91/nut), tuna 92, sardines 45, shrimp 42, spaghetti 33, chicken 22, cottage cheese 20. Mo: black-eyed peas 288, liver 104, lima 104, yogurt 26, milk 22, potato 16, rice 13. Cr: grape juice 7.5, muffin 3.6, yeast 3.3, OJ 2.2, beef 2.0, apple 1.4, green beans 1.1. F: tea 0.07–1.5, coffee 0.22, crab 0.21/100 g (LPI), shrimp 0.17, raisins 0.08, potato 0.08, rice 0.04. B12: clams 84.1, mussels 20.4, mackerel 16.2, crab 9.8, nutritional yeast 8.8, beef 7.0. B: prune juice 1.43, avocado 1.07, raisins 0.95, peach 0.80, apple 0.66, peanuts 0.48. Ni: nuts 128, legumes 55 µg/100 g, chocolate >100 (IOM). **Count: 69, all kept.**

## Body stores, prevalence, other numbers

| Item | Claim | Source says | Action |
|---|---|---|---|
| Ca in bone | 98–99%; >99% as hydroxyapatite | ODS: 98% in bone; >99% as hydroxyapatite | kept |
| Menopause BMD loss | ~1%/yr | ODS | kept |
| Ca UL basis / later reviews | WHI kidney stones; 2 reviews found no link | ODS | kept |
| Ca GI effects | 0.6–2 g/day | LPI: 0.6–2 g/day for 2–5 y | kept |
| Ishii sesame | 1,210 / 636 / 23 mg | J-STAGE abstract identical | kept, but the causal gloss was softened (see below) |
| P body | 1–1.4% of fat-free mass, 85% bone | ODS | kept |
| P refeeding | 2–5 days | ODS | kept |
| P phytate ~half available | "about half" | LPI: "only about 50%" | kept |
| P additives | +67 mg/serving; "almost fully absorbed" | ODS 67 mg; LPI only says "more bioavailable" | softened |
| Mg body | 25 g, 50–60% bone, 120 mg/d urine | ODS | kept |
| Mg >300 enzymes | | ODS, LPI | kept |
| Mg PPI 25% | | ODS | kept |
| Mg >half US adults low | | LPI: 57% men, 52% women below EAR | kept |
| Mg exercise +10–20% | | Nielsen 2006 abstract | kept |
| Na pump 20–40% of REE | | LPI | kept |
| Na body 100 g / 4,200 mmol | | LPI | kept |
| Na 75% processed (US) | | LPI | kept |
| Hyponatremia 1.9% / 3.1% | | LPI (NHANES 1999–2004) | kept |
| EAH >4 h | | LPI | kept |
| Salt-sensitive ~half of hypertensives | | LPI: 51% | kept |
| Global Na 4,300 mg | | WHO: 4,278 mg (2021) | kept |
| 1.7 M deaths 2023 | | WHO | kept |
| NNMS India salt 8.0 / 8.9 / 7.1 g; n=3,000; <1/3 aware | | Mathur 2023 abstract | kept |
| K ~98% intracellular | | ODS/LPI say "most"; 98% not found | softened (why and turnover) |
| K 30x gradient, 90% absorbed | | ODS | kept |
| K 3x / 7x Na:K | | LPI | kept |
| Hypokalemia 21% hospitalized | | ODS | kept |
| Cl ~60% of salt | | IOM: 2.3 g Cl = 3.8 g NaCl | kept |
| Cl infant formula episode "1978–79, ~141 infants" | | IOM: CDC 1979, 1980 reports; no count given | corrected (count removed) |
| Sulfate 64 / 19 / 17% | "64% from protein breakdown" | IOM: 64% from organic sulfate (S amino acids, glycosaminoglycans) | corrected wording |
| EPA 250 mg/L sulfate | | IOM: taste/odour threshold | kept |
| Proteins 3–6% S amino acids | | Nimni 2007 | kept |
| Fe body 2.3/3.8 g, 2/3 in Hb | | LPI | kept |
| Fe donation 200–250 mg/500 mL | | LPI | kept |
| Fe athletes 15–35% F, 5–11% M | | Sim 2019 | kept |
| HFE 1 in 10, 4.4/1,000; 30s | | ODS | kept |
| NFHS-5 anaemia 57.0 / 67.1 / 52.2 / 25.0 | | PIB 4 Feb 2022 | kept |
| CNNS ID 31.9% (1–4 y), 30.4% adol girls; 41 v 29; 44 v 22; >33,000 | | Kulkarni 2021 (n=33,080) | kept |
| CNNS "infection and poverty keep iron from red cells" | | Abstract: "impaired iron utilization" in poorer quintiles; infection not named | softened |
| CNNS adol 40% anaemic, 31% ID | | PMC7259137 | kept |
| Zn body 1.5/2.5 g | | ODS | kept |
| Zn absorption 5–>50%; veg up to 50% more | | ODS, LPI | kept |
| Zn IBD "15–40% with active IBD" | | ODS: during active disease and in remission | corrected |
| Zn 17% of world deficient | | ODS | kept |
| Zn >3,000 proteins | | LPI | kept |
| CNNS zinc 17.4 / 15.8 / 31.1; 2.4 Mizoram, 38.8 HP | | iZiNCG blog | kept |
| Oysters "1–2% dry weight Zn and Cu" | | Wang 2011: up to 2.4% Zn, 1.4% Cu, polluted estuary | corrected |
| Oysters ~3x DV | | ODS: 291% | kept |
| Cu body 50–120 mg, ~1 mg/d fecal | | ODS | kept |
| Cu absorption 75% at 400 µg, 12% at 7.5 mg | | ODS | kept |
| Cu zinc ≥50 mg/d | | LPI | kept |
| ICC normal ceruloplasmin | | LPI: normal or elevated | kept |
| Mn body 10–20 mg, 25–40% bone, >90% bile | | ODS | kept |
| Mn TPN ~100x | | LPI: ~100-fold | kept |
| Mn water 28 mg/L; blood 4–15 µg/L UL basis | | ODS | kept |
| Mn TDS 1982–89 | | ODS | kept |
| Made tea Mn up to ~15,900 µg/g; most reaches cup | | Karak 2017: up to 15,866; 71–87% infused | kept |
| I body 15–20 mg, 70–80% thyroid, >90% urine; 80 µg/d | | ODS, LPI | kept |
| I 1.9 bn; 25 countries / 683 M; 88% households | | LPI; ODS | kept |
| I <10–20 µg/d hypothyroid | | ODS | kept |
| Seaweed 16–2,984 µg/g | | ODS | kept |
| India 13.5 IQ points; 92% iodized salt | | Yadav 2018 | kept |
| Se 28–46% muscle | | ODS | kept |
| Keshan 1935, ≤10 µg, ≥20 µg, 86% | | ODS | kept |
| 2008 poisoning, 201 people, 200x | | ODS | kept |
| Punjab 680 adults | | Chawla 2020 | kept |
| Brazil nuts 2.07 v 68.15 mg/kg; 11–288% | | Silva 2017 | kept |
| Mo intakes 76 / 109 µg | | ODS: FDA 1984 Total Diet Study | corrected (date added) |
| Mo Armenia 10–15 mg; 1981 TPN case | | ODS | kept |
| Cr absorbed 0.15 µg/d; 3 TPN cases | | ODS | kept |
| Cr 137-person, 1,000 µg, 24 wk trial; ADA 2015; FTC 1996 | | ODS; LPI | kept |
| EFSA 2014 no AR/PRI/AI | | EFSA abstract (Crossref) | kept |
| F body 2.6 g, ~95% bone/teeth, 50% retained | | LPI; ODS | kept |
| F Cochrane 35% / 26% | | ODS | kept |
| F crippling >10 mg/d ≥10 y | | LPI | kept |
| NPPCF 163 districts / 19 states / 1.0 mg/L | | NHM page | kept |
| NTP 2024 >1.5 mg/L; 2023 meta-analysis | | ODS | kept |
| B12 stores >2,500 µg; atrophic gastritis 10–30% >60 y | | LPI | kept |
| B absorption 85–90%; intakes 0.87–1.35; 0.25 mg/2,000 kcal; 18–9,713 mg | | ODS | kept |
| B OA 6 mg as fructoborate, 2 wk, inflammatory markers | | ODS (1.5–6 mg, 2 wk, 60 pts) | kept |
| B bodybuilding 1.5–20 mg | | IOM ch. 13 | kept |
| Si 40/19 mg; 55/14/8%; ≤50% urine; renal failure ~2x (46 v 21 µmol/L) | | IOM ch. 13 | kept |
| Ni 74–100 µg; <10% absorbed | | IOM ch. 13 | kept |
| V 6–18 µg; <5% absorbed; 60 mg vanadyl sulfate = 18.6 mg V (~10x UL); 100–125 mg in diabetes; "about 100 times usual intake" | | IOM ch. 13 says "about 100 times" in its own words (the arithmetic is really much larger) | kept, flagged |

## Non-numeric claims sampled (≥ half)

- Calcium: the claims on the seven vitamin K-dependent factors, PTH/calcitriol, dairy avoidance, PPIs and GI effects were confirmed (LPI/ODS). **Sesame concentrator and deeper:** "whole seeds read far higher than hulled ones" and "whole til carries far more calcium than hulled seed" are not in Ishii 2000, which reports oxalate-bound Ca only, not the total Ca in hulled seed. Both were **softened**.
- Phosphorus: 2,3-DPG and FGF23/α-Klotho were confirmed (LPI). "Some studies link…others find no link" was confirmed (ODS).
- Sodium: "Most salt now arrives inside food" was placed in the India paragraph but is supported only for the US (LPI 75%). It was **corrected** to name the US. Lev-Ran "thirsty genes" and hunter-gatherers on little salt were confirmed as the abstract's own hedged wording. Baker 2017 was cited as a "systematic review"; the abstract describes a methods/variability review, and the author works at the Gatorade Sports Science Institute. Expertise was **corrected** and the "fixed advice misleads" line was **softened**.
- Chloride: HCl, principal ECF anion, vomiting alkalosis, diuretics and cystic fibrosis were all confirmed (IOM).
- Iron: Hood 2012 nutritional immunity and Dupont 2006 (oxygenation, prokaryote vs eukaryote metallomes) are hedged as "suggest"; kept.
- Zinc: denture cream and copper deficiency were confirmed (LPI). Dupont's Zn-finger expansion in eukaryotes was confirmed.
- Manganese: the Mn-CDF genes in tea under acid soil were confirmed (Zhao 2024).
- Iodine: kelp iodide antioxidant and cloud particles were confirmed (Küpper 2008). The Himalaya and flood-valley soils were confirmed (ODS).
- Molybdenum: the four enzymes, cPMP for type A, and the carbon/nitrogen/sulfur cycles were confirmed (ODS/LPI).
- Chromium: the EFSA reasoning chain matches the abstract.
- Fluoride: the tea F/F-Al transport, cell wall and vacuole claims were confirmed (Peng 2021).
- Cobalt: Osman 2021 and Martens 2002 (two enzymes, prokaryote-only synthesis) were confirmed.
- Silicon: Lsi1 aquaporin, lodging and pests were confirmed (Ma 2006). Nickel: H. pylori nickel trafficking was confirmed (Ge 2013).

## Refs

- The LPI phosphorus year was 2025 in the data. The page says "Reviewed in February 2026", so it was **corrected** to 2026.
- The LPI manganese year was 2010 in the data. The page says "Reviewed in May 2021", so it was **corrected** to 2021.
- ODS update dates match the ref years: Ca 2026, P 2023, Mg 2026, K 2022, Fe 2025, Zn 2026, Cu 2022, Mn 2021, I 2024, Se 2025, Mo 2021, Cr 2022, F 2025, B 2022.
- No ref appears on `do-not-cite.json` (no Wansink, Tian 2018 or Storhaug 2017).
- `icmr-2020` in iodine/selenium/manganese/chromium/cobalt points at the college mirror. It is kept (no downloadable official Short Report exists), and iodine now also cites the official brief note.

## Summary

Checked 229 numeric claims (FDA DV 14, US DRI ~45, India 14, IFCT 34, US food-table values 69, other numbers ~53). Kept 219, corrected 8, softened 2, removed 0. The corrections are iodine India, Cl infant count, sulfate wording, Zn IBD, oyster metal %, Mo intake date, and the LPI-P and LPI-Mn ref years. The softenings are the P additive absorption and the K 98%. Also softened were 4 non-numeric claims: sesame hull (2 fields), the CNNS infection wording, and the Baker sweat line. Also corrected were 2 non-numeric items: US-only salt source and the Baker expertise field.

`node -e JSON.parse(...)` passes. `node scripts/atlas/validate.mjs` reports errors 0 and warnings 0.
