# Verification log: body-b.json and behavior-p.json

Second-pass verifier, 2026-09-24. Sources were downloaded and searched as text: 25 NIH ODS fact sheets, 16 LPI pages, the FDA DV page (content current 03/05/2024), 21 CFR 101.9 (Cornell LII), the FDA 1998 database guide, the ICMR-NIN 2020 brief note PDF, the FSSAI 2020 labelling compendium PDF, both Rickman 2007 reviews (UC ANR PDFs), PMC full texts (Baker, Raichle, Stellingwerff, Venkatesh, Sowah, Jumpertz, Maier), 40 PubMed abstracts (E-utilities), two StatPearls chapters, and the Surrey, Natrajan, Li and Shobana landing pages. JAMA (LeBlanc) was read through WebFetch.

## The two points the king asked me to resolve

1. **Portal vein and lacteal steps (Wikipedia-only).** I replaced `wiki-portal` and `wiki-lacteal` with two NCBI Bookshelf StatPearls chapters: Basile et al., *Physiology, Nutrient Absorption* (NBK597379, updated Dec 2025), and Rahmany & Jialal, *Biochemistry, Chylomicron* (NBK545157, updated Jul 2023). NBK597379 says nutrients "enter the venous portal system. Blood from the villous capillaries transports these molecules... to the liver". It also says lipids in lacteals reach the thoracic duct, which "drains into the internal jugular vein, subclavian vein, or the junction between these 2" (about 95% of cases). The step stays number-free. I changed "near the collarbone, skipping the liver on the first pass" to "into the great veins at the base of the neck, reaching the blood without passing through the liver first". That wording follows directly from the anatomy the chapter describes. The liver body site and journey step 3 now cite StatPearls too. Neither Wikipedia ref is used any more.
2. **Atrophic gastritis, ODS vs LPI.** ODS says it affects "2% of the general population but 8% to 9% of adults age 65 and older". LPI says it "is thought to affect 10%-30% of people over 60". Journey step 1 used LPI and the older-adult archetype used ODS. Both now give the same range with both sources named: "8–9% of adults over 65 (NIH ODS) to 10–30% of people over 60 (Linus Pauling Institute), depending on definition". I also cited `lpi-b12` on the archetype. Step 1 used to say gastritis "weakens every one of these steps". That was wrong for iodide, so it now says "weakens the acid and intrinsic-factor steps".

## body-b.json: numbers

| Item | Claim as written | Source says | Action |
|---|---|---|---|
| labels vitamin A | RDA 900/700 µg RAE; DV 900; ICMR 1,000/840 | ODS 900/700; FDA 900 mcg RAE; ICMR 1000/840 | kept |
| labels vitamin A note | women ≈78% DV | 700/900 = 77.8% | kept |
| labels vitamin D | RDA 15 µg ages 19–70, 20 µg over 70; DV 20 µg; ICMR 600 IU | ODS 15/20 mcg; FDA 20 mcg; ICMR 600 IU both sexes | kept |
| labels vitamin D note | RDA assumes minimal sun; under-70 needs 75% DV | ODS: "assumption that people receive minimal sun exposure"; 15/20 = 75% | kept |
| labels vitamin E | 15 mg; DV 15 mg | ODS 15 mg 14+; FDA 15 mg | kept |
| labels vitamin K | AI 120/90 µg; DV 120; women at 75% DV | ODS AI 120/90; FDA 120 | kept |
| labels vitamin C | 90/75 mg, +35 mg for smokers; DV 90; ICMR 80/65; women ≈83% DV; India 10 mg lower | all match (ODS, FDA, ICMR) | kept |
| labels thiamin | 1.2/1.1 mg; DV 1.2 | match | kept |
| labels thiamin note | "ICMR ties B1 to activity level; sedentary figure could not be confirmed" | ICMR brief note Tables 3–4 give 1.8 mg men and 1.7 mg women | corrected (added `india` and ICMR ref, rewrote note) |
| labels riboflavin | 1.3/1.1 mg; DV 1.3; women ≈85% | match | kept; added ICMR 2.5/2.4 mg |
| labels niacin | 16/14 mg NE; DV 16; 60 mg Trp = 1 mg NE | match | kept; added ICMR 18/14 mg |
| labels B6 | 1.3 mg (19–50); 1.7/1.5 mg (51+); DV 1.7; ≈76% | match | kept; added ICMR 2.4/1.9 mg |
| labels folate | 400 µg DFE; 600 in pregnancy; DV 400; ICMR 300/220 | match | kept |
| labels B12 | 2.4 µg; DV 2.4; ICMR 2.2 | match | kept |
| labels choline | AI 550/425; DV 550; ≈77% | match | kept |
| labels calcium | 1,000 (19–50, men to 70); 1,200 (women 51+, all >70); DV 1,300; ICMR 1,000; 1,000 = 77% DV | match | kept |
| labels phosphorus | 700 mg; DV 1,250; 1,250 = RDA 9–18; 56% | match | kept |
| labels magnesium | 400/310 (19–30), 420/320 (31+); DV 420; ICMR 440/370; 74–76% | match | kept |
| labels sodium DV | "Less than 2,300 mg" | FDA DV table: 2300 mg (the "less than" is not on the DV page) | corrected to "2,300 mg"; note already calls it a ceiling |
| labels sodium rda | AI 1,500; CDRR 2,300 (NASEM 2019) | LPI: AI 1.5 g, CDRR 2.3 g (2019) | kept |
| labels sodium note | Americans ≈3,400 mg/day; FSSAI reference 2,000 mg (5 g salt) | FDA "about 3,400 mg"; FSSAI: "2000 mg of sodium (5 g salt)" | kept |
| labels potassium | AI 3,400/2,600 (2019); DV 4,700; 72%/55% | ODS AI 3,400/2,600; FDA 4700 mg (page dated 2024) | kept |
| labels iron | 8/18/8 mg; vegetarians ×1.8; DV 18; ICMR 19/29; 8 mg = 44% | match | kept |
| labels zinc | 11/8; DV 11; ICMR 17/13; 73% | match | kept |
| labels iodine | 150 µg; 220 in pregnancy; DV 150; ICMR 150 | match | kept |
| labels selenium | 55 µg; DV 55 | match | kept |
| accuracy 1 | Class I ≥100%, Class II ≥80% of declared | 101.9(g)(4)(i) "at least equal to"; (ii) "at least equal to 80 percent" | kept |
| accuracy 2 | calories, sugars, fats, sodium misbranded if >20% over; reasonable excesses of vitamins acceptable | (g)(5) and (g)(6) match; added sugars only "when the only source of sugars... is added sugars" | corrected the sugars wording |
| accuracy 3 | FDA 1998: mean values "do not have a high probability of meeting FDA compliance requirements"; one-sided 95% PI; 72–116 samples at 5% error | quote verbatim; worked examples 77, 72, 116 | kept |
| accuracy 4 | Jumpertz: +6.8 kcal / 4.3%; carbohydrate +7.7%; 40% and 55% | abstract matches; the 7.7% comes from "a small convenience sample" | softened ("In a subsample") |
| accuracy 5 | Urban 2010: 29 foods +18%; 10 frozen +8%; up to 200%; sides 245% | abstract matches | kept |
| accuracy 6 | LeBlanc: OTC 52–135% "from five makers"; compounded 23–146%; just over half met USP 90–120%; USP-verified 101.7% | JAMA: OTC 52–135%; compounded 1,000 IU 23–146%; USP 90–120%; 101.7%. The pills came from 12 manufacturers bought at 5 stores, not "five makers" | corrected ("bought in Portland, Oregon"; "pharmacy-compounded") |
| accuracy 7 | FSSAI: per 100 g/ml; %RDA on 2,000 kcal; −10% tolerance; single-ingredient unprocessed exempt | compendium matches all four | kept; "The only tolerance" became "Its tolerance rule" |
| accuracy 8 | Johnson 2017: 5,686 foods; 43% vs 34%; 32% listed sodium; sauces 2,217 mg/100 g | abstract matches | kept |
| accuracy 9 | Shobana 2024: 432 foods; 80.5%; porridge 57.1%; idli 68.8%; no lab | article matches | kept |
| shelf spinach C | 100 / 75 / 30% (20 °C 7 d / 4 °C 7 d / −20 °C 12 mo, DW); all lost in <4 days | Rickman Pt 1 Table 6 and text match | kept |
| shelf green beans C | 55 / 77 / 20% | Table 6 | kept |
| shelf peas C | 51.5% WW in 24–48 h; 60 / 15%; below frozen after 10 days | text and Table 6 | kept |
| shelf spinach thiamin | 13% (1 wk), 46% (3 wk) DW; riboflavin 39% (3 wk) | Rickman Pt 1 text matches | kept |
| shelf spinach thiamin conditions | "Room-temperature storage caused even greater thiamin losses" | Rickman says room temperature gave greater *riboflavin* losses | corrected |
| shelf folate | spinach 49% (191.8 → 94.4 µg/100 g); broccoli 44% (177.1 → 77.0); steaming 4.5 / 15 min no loss | abstract gives 49%, 44%, the broccoli µg values and the steaming times; the spinach µg values are not in the abstract | softened (spinach µg removed) |
| shelf rice washing | 22–59% thiamin lost to washing; "30–50% more" lost cooking in excess water | FAO Kennedy: 22–59% (Juliano 1993); 30–50% (Saunders 1979), a separate estimate, not additive | corrected ("30–50% lost when...") |
| shelf Srinagar | 27 patients, all ate polished rice washed 2–3 times | Nisar 2022 abstract | kept |
| shelf rice milling | 65% bran, 13% polish, 22% milled | FAO 1993: 65 / 13 / 22 | kept |
| shelf carrots/beans carotene | carrots +10% (14 d), beans −10% (16 d); spinach −10% WW / 23% DW over 3 wk | Rickman Pt 2 text | kept |
| shelf cooked spinach | +48% fresh, +69% frozen | Rickman Pt 2 Table 11 (Simonetti) | kept; the explanation became "likely reflects", since the review gives extraction and wet-weight basis as possible causes |
| shelf frozen vs fresh | 5 of 8 no difference, frozen higher in 3; Li: frozen beat fridge-stored more often | Bouzari and Li abstracts | kept |
| shelf Agte | C 34.6, B1 30, B2 52.2, β-carotene 45.9, folate 32.2%; 263 foods + 260 meals | abstract matches | kept |
| shelf amla | 79.51–84.89% retained; 55 °C for 8 h; "1% salt" | abstract has the retention and drying figures; "1%" is not in the abstract | softened ("salt-pretreated") |
| site brain | 2% of weight; about a fifth of energy | Raichle: 2% of body weight, 20% of oxygen and calories | kept |
| site eyes | lutein/zeaxanthin absorb up to 90% of blue light | LPI carotenoids verbatim | kept |
| site thyroid | 70–80% of 15–20 mg iodine | ODS iodine verbatim | kept |
| site lungs | smokers +35 mg C; vitamin C trial for pregnant smokers | ODS; LPI (500 mg/day pilot, better newborn lung function) | kept |
| site liver | half of 15–30 mg folate | ODS folate | kept |
| site kidneys | ≥195 mg (5 mmol) K; Mg ≈120 mg/day; 95% carnitine reabsorbed | ODS K, ODS Mg, LPI carnitine | kept |
| site bones | Ca >99%; P 85%; Mg 50–60% of ≈25 g; Mn 25–40% of 10–20 mg; fluoride nearly all | ODS verbatim for each | kept |
| site blood | 3–4 g iron mostly in haemoglobin; ceruloplasmin >95% of copper | ODS iron; ODS copper | kept |
| site nerves | Wernicke–Korsakoff 8–10× in chronic alcoholism | ODS thiamin | kept |
| site immune | "White blood cells hold the highest vitamin C concentrations of any cells" | ODS: highest in leukocytes, eyes, adrenals, pituitary and brain (as a group) | softened |
| endurance iron | 30–70% more iron (US); 15–35% of female athlete cohorts deficient; hepcidin cuts absorption "for hours afterward" | ODS exercise: 30–70%; Sim 2019: ~15–35%; neither fetched source gives a duration | softened (duration removed) |
| endurance sodium | local 10–90, whole-body 10–70 mmol/L | Baker 2017 verbatim | kept |
| endurance water | 0.5–2.0 L/h; ≈2% exceed 3 L/h | Baker 2017 verbatim | kept |
| strength leucine | 49 trials, 1,863 adults; plateau ≈1.6 g/kg; 1.2–2.0 g/kg | Morton 2018 (1.62 g/kg); ODS exercise | kept |
| thinker thiamin | brain ≈20%; "have not found a change"; local ≤5%; RDA 1.2/1.1 | Raichle: "remarkably constant despite widely varying mental and motoric activity"; changes "often 5% or less" | softened to the source's wording |
| pregnancy folate | 400 → 600 / 500 µg DFE; 400 µg folic acid advice | ODS | kept |
| pregnancy iron | 18 → 27 mg; 9–10 mg in lactation; India 61% in pregnancy, 270 studies | ODS; Venkatesh 2021 | kept |
| pregnancy iodine | 150 → 220 / 290 µg; UIC 150–249 µg/L | ODS | kept |
| pregnancy choline | AI 450 / 550 vs 425; 90–95% "in the US" below AI | ODS gives 90–95% without saying US | softened ("in the US" removed) |
| pregnancy DHA | EFSA +100–200 mg on top of 250 mg; fastest in third trimester | ODS omega-3 table and text | kept |
| older B12 | 3–43% deficient; gastritis prevalence | ODS; see point 2 above | corrected (range from both sources) |
| older protein | PROT-AGE 1.0–1.2; ≥1.2 active; 1.2–1.5 ill; kidney exception | Bauer 2013 abstract | kept |
| older vit D | 15 → 20 µg after 70 | ODS | kept |
| older calcium | about 1% of BMD a year; 1,200 mg women 51+, men 71+ | ODS calcium | kept |
| vegetarian B12 | Pune 47% <150 pmol/L of 204; about 75% metabolic signs; ICMR 2.2 µg | Refsum 2001; ICMR | kept |
| vegetarian iron | 5–12% vs 14–18%; ×1.8; ICMR 29 mg women | ODS; ICMR | kept |
| vegetarian zinc | absorption 5% to >50%; ICMR 17/13 | ODS; ICMR | kept |
| vegetarian DHA | conversion <15% | ODS omega-3 | kept |
| vegetarian iodine | ICMR 150 µg | ICMR | kept |
| drinker thiamin | up to 80%; 8–10× | ODS thiamin | kept |
| drinker zinc | 30–50% | ODS zinc | kept |
| altitude iron | ~1,600–2,400 m; ~100–200 mg elemental iron daily | Stellingwerff 2019 verbatim | kept |
| heat potassium | sweat K ≈2–8 mmol/L | Baker 2017 | kept |
| office vit D | 40.6 vs 66.7 nmol/L; shift workers 33.8; <50: 80% / 78% / 48%; 71 studies | Sowah 2017 | kept |
| office vit D India | about 61% pooled, high heterogeneity | Venkatesh 2021 reports 61% with CI "0.07, 0.26", which cannot be right for a 61% estimate. The text already says "high heterogeneity" | kept; flagged as a weak figure |
| office calcium | US 1,000; ICMR 1,000 | match | kept |
| office fibre | +264 kJ/day in rotating shift workers | Clark 2023 WMD 264 kJ | kept |
| teen iron / Ca / Zn | 15 vs 11 mg; 1,300 mg; 11 / 9 vs 8 mg | ODS tables | kept |
| PPI Mg | usually >1 year; supplements failed in 25% of FDA cases | ODS magnesium | kept |
| PPI iron | up to 10 years of use, no depletion in people with normal stores | ODS iron | kept |
| journey colon | fermentation up to 10% of daily energy | LPI fiber | kept |
| journey kidneys | 95% carnitine | LPI | kept |

## behavior-p.json: numbers

| Item | Claim as written | Source says | Action |
|---|---|---|---|
| repeated-exposure | 14 days daily taste (Wardle, 156 families); 8–10 tries | Wardle abstract; Nekitsing "minimum 8-10 exposures" | kept |
| nekitsing ref | 30 articles, 44 arms | abstract | kept (n = 4,017 not in the abstract, left in expertise line) |
| neophobia | 5,390 pairs, age 8–11, 78% heritable, 22% non-shared, none shared | Cooke 2007: 0.78 (0.76–0.79), 22%, no shared | kept |
| neophobia mechanism | "likely protected foraging infants from toxins" | not in the source | softened (labelled an untested hypothesis) |
| bitter-genes | non-tasters ate more of every vegetable; "More taste buds amplified the effect" | Duffy 2010: effect held across vegetable types; the finding concerns *fungiform papillae* among non-tasters | corrected |
| sensory-specific satiety | 39 studies | Raynor 2001: 39 variety studies, plus 19 SSS studies | kept |
| taste-framing | 137,842 decisions; 5 universities; +29% vs health labels | Turnwald 2019 | kept |
| habit | median 66 days; 18–254; 96 volunteers | Lally 2010; Surrey interview (Jan 2026) | kept |
| implementation intentions | 23 studies; d = 0.51 and 0.29 | Adriaanse 2011 | kept |
| nudges Mertens | >200 studies; d = 0.45 | Mertens 2022: d = 0.45 [0.39, 0.52]; food up to 2.5× other domains | kept |
| nudges Maier | overall d = 0.04; food "about 0.27" | Maier 2022 Table 1: overall 0.04 [0.00, 0.14]; food RoBMA 0.02 [−0.09, 0.32], BF01 = 5.16; precise-only 0.27 [0.00, 0.64] | corrected ("0.02 to 0.27 depending on the model") |
| social modelling | 69 experiments; >5,800 people; 64 significant | Cruwys 2015 | kept |
| Indian vegetarian | Pune 47%, ≈75% metabolic | Refsum 2001 | kept; ref type changed cohort → survey (cross-sectional) |
| fasting | "40-day periods"; more fibre and folate, less calcium; iron held up | Sarri 2004: fasts of 40, 48 and 15 days; fibre↑ folate↑ Ca↓. Sarri 2005: no adverse iron effect | corrected period length |
| stress | g ≈ 0.11 (54 studies); sleep +385 kcal; more fat, less protein | Hill 2022: 0.116 / −0.111, 54 studies, N = 119,820; Al Khatib 2017: +385 kcal, 11 studies | kept |
| food insecurity | fewer vegetables, fruit, dairy; lower A, Ca, Mg, Zn; children shielded; reporting bias | Hanson 2014 (also lists B6) | kept |
| scarcity | payday null; 20-study audit mixed | Carvalho 2016 (no before/after difference in cognitive function); O'Donnell 2021 | kept |
| menu labels | 47 kcal, about 8%, low quality; single-food labels no clear effect | Crockett 2018: −46.72 kcal; 7.8% *assuming a 600 kcal meal*; single-option SMD 0.05 | corrected (the 600 kcal assumption now stated) |
| menu labels mechanism | "Most trials tested calorie numbers, mostly in US universities" | energy labels were the most common type (12/28), not most; 21/28 US; 19 in university settings | corrected |
| supplements | "rarely on a clinician's advice" | Bailey 2013: 45% improve / 33% maintain; only 23% of products were recommended by a provider | corrected to the figure |
| willpower | 23 labs; 2,141 people; d = 0.04; Tian retracted 2024 | Hagger 2016: d = 0.04 [−0.07, 0.15]; do-not-cite list: retraction 2024-02-01, notice DOI 10.1037/pspa0000374 | kept (only the retraction notice is cited, as the list allows) |

## Non-numeric claims sampled (more than half)

These were checked against the source and kept: B12 path from haptocorrin to intrinsic factor to the ileum; pancreatic enzymes freeing B12; calcium carbonate absorbing better with a meal when stomach acid is low; calcium active transport switched on by vitamin D; transthyretin carrying the retinol–RBP complex; vitamin D-binding protein; holo-transcobalamin as "active B12"; iron exit only through urine, faeces, sweat and skin; hepcidin; retinoic acid in the heart, lung and dendritic cells; zinc stored with insulin in β-cell vesicles; chromium "essentiality questioned"; manganese as the glycosyltransferase cofactor; pantothenic-acid-deficient rats with adrenal damage; calcitonin; iron-deficiency anaemia and thyroid peroxidase; aldosterone raising sodium reabsorption and potassium excretion; hypokalaemia causing arrhythmia and paralysis; vitamin E deficiency causing neuropathy and ataxia with fat malabsorption such as cystic fibrosis; zinc lowering pneumonia in low-income countries without helping treatment; zinc deficiency causing diarrhoea and delayed growth; iodine deficiency causing miscarriage and stillbirth; metformin and PPIs as causes of B12 deficiency; vegans at risk of low iodine; DHA high in retina, brain and sperm; the Gould 2018 finding that label knowledge blocked flavour–nutrient learning; the Yeomans "elusive" review; Galloway's pressure findings; Chiou's placebo pills and walking less (one lab); Natrajan and Jacob's finding that vegetarianism is less common than assumed; Carvalho's payday null; Turnwald's taste-expectation mediation and larger effects with tastier recipes. The three causal claims I softened are listed in the tables above (neophobia evolution, hepcidin duration, whole-brain metabolism).

Evidence grades were spot-checked against the sources, and none needed changing. They include neophobia "strong" (one large twin study), nudges "weak", willpower "none", menu labels "weak" (Cochrane: low quality), tyrosine "weak", and the archetype grades.

## Refs

- Removed: `wiki-portal` and `wiki-lacteal`. Added: `statpearls-absorption` and `statpearls-chylomicron`, both fetched with authors and dates confirmed.
- `refsum-2001` in behavior-p: type changed from cohort to survey, and the expertise line now says cross-sectional and ages 27–55.
- No ref appears on `do-not-cite.json`. `tian-retraction` cites the notice itself, which the list permits.
- JSON parses and `node scripts/atlas/validate.mjs` passes with 0 errors and 0 warnings.

## Summary

Checked 147 items: 112 numeric rows in the tables above, which hold roughly 300 individual figures, plus 35 sampled non-numeric claims. Kept 126 (91 numeric rows, 35 non-numeric), corrected 13, softened 8, removed 0 whole claims. Two Wikipedia refs were replaced by NCBI Bookshelf sources. The ICMR-NIN RDAs for riboflavin, niacin and B6 were added to the labels table after checking them against the brief note.
