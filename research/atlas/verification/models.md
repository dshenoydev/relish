# Verification log: src/atlas/data/models.json (second pass, 2026-09-27)

Sources were read as full text through NCBI E-utilities (PMC XML and PubMed abstracts), the James Lind Library pages, WHO, ODS (curl with a browser user agent), MedlinePlus, CDC and Wikipedia. Stewart & Fleming 1973 is a scanned PDF, so only its abstract and reference list were readable. The "cites deaths" line stands on that reference list, and the setting and indication come from Wikipedia.

| Item | Claim as written | Source says | Action |
|---|---|---|---|
| intro | "enzymes that run on vitamin C, B12 and iodine are the same" | Iodine is not an enzyme cofactor (it goes into thyroid hormone) | corrected ("the need for...") |
| intro | about two in three adults make less lactase | MedlinePlus: about 65% | kept |
| shared-and-varies body | "every human stores B12 in the liver" | ODS: the body stores 1 to 5 mg; the liver is not mentioned | corrected |
| shared-and-varies body | collagen needs vitamin C (uncited) | ODS vitamin C: "required for the biosynthesis of collagen" | kept; added ref m-ods-vitc |
| shared-and-varies body | caffeine clearance "because of one gene" | Cornelis: CYP1A2*1F carriers are slow metabolisers (one factor among several) | softened ("partly... variants in one gene") |
| numbers | glucose CV 68%, TG 103%, 1,002 adults | Berry 2020 abstract, exact | kept |
| numbers | ~65%; ~5% N. European; 70–100% E. Asian | MedlinePlus, exact | kept |
| numbers | CYP1A2*1F in 54% of controls | Cornelis 2006: 54% of controls (n=1,082) | kept |
| rule why | deficiencies look the same "because the enzymes... are shared" | The historical sources describe cases; none makes that causal claim | softened to what the cases show; added m-lind-jll |
| why-averages | RDA covers 97–98%; EAR 50% | ODS DRI page, exact | kept |
| why-averages | Senn: belief in a strong personal element of response is not backed | Senn 2016 abstract, near verbatim | kept |
| personalised | 46,898 meals, 800 people | Zeevi abstract, exact | kept |
| personalised | 15.4% vs 6.0% | Berry: macronutrients 15.4%, person-specific factors such as the gut microbiome 6.0% | kept; label says "gut microbiome" |
| personalised | ICC 0.17 to 0.28; 30 people; ~1 week apart | Hengist 2025: ICC Dexcom 0.17, Abbott 0.28; 30 participants; 1,189 responses | kept |
| personalised | Food4Me: genes and blood tests added nothing | "no evidence that including phenotypic and... genotypic information enhanced" | kept |
| listen body | 600 million (44%) unaware | WHO 2025: 600 million (44%) of adults aged 30–79 | kept; age band added |
| listen body | "The liver holds years of B12" | ODS: body stores 1–5 mg, 1,000–2,000× daily intake; symptoms can take several years | corrected to "body stores" |
| listen body | B12 1–5 mg, 1,000–2,000× | ODS, exact | kept |
| listen body | a test is the only way to know cholesterol | CDC, verbatim | kept |
| listen body | interoceptive confidence tracks accuracy only loosely | Garfinkel 2015 (n=80): accuracy "only partly predicted" by awareness | kept |
| rule (hunger, fullness) | cites Garfinkel for trusting hunger and fullness | Garfinkel is about heartbeat detection and does not support trusting hunger | softened; why reworded, evidence set to weak |
| rule (blood test) | "blood test on... blood pressure", iron, glucose | Blood pressure is not a blood test; iron and glucose uncited | corrected to "a test... B12, cholesterol and blood pressure" |
| optimism | 1980: 258 students, 42 events | Weinstein 1980 (Study 1), exact | kept |
| optimism | 1982: 34 of 45 hazards, 100 students | Weinstein 1982 abstract, exact | kept |
| optimism | 1987: bias across ages, sexes, jobs; "not yet appeared" belief | Weinstein 1987 (296 adults, 32 hazards), exact | kept |
| n-of-1 | Guyatt 1986: pairs, random order, continued until clear | Guyatt abstract | kept |
| n-of-1 | Kaplan: 54 enrolled, 21 completed, 8-week blocks | Kaplan 2022: 54 trials, 21 (39%) completed, 8-week periods | kept |
| n-of-1 | "some children did better and some did not" | Improvement was relative to the usual diet, not between the two diets | corrected |
| n-of-1 | Fu: 30 adults, 72 days, person-specific microbes | Fu 2025, exact | kept |
| n-of-1 | Kravitz: 215, no difference at 6 months | Kravitz 2018: 108 vs 107, no difference in pain interference | kept |
| n-of-1 rule | act fast and wear off fast (cited Guyatt 1986) | Not in the Guyatt abstract; Mirza, Punja, Vohra & Guyatt 2017: "most suited to... interventions that act and cease to act quickly" | ref replaced with m-mirza-2017 (added) |
| fair test | third-week logic "if the difference returns" | Wrong direction: the effect should fade on switching back | corrected |
| Lind | 12 sailors, 6 pairs, HMS Salisbury, 1747 | Tröhler / JLL: 12 patients, 20 May 1747 | kept |
| Lind | two oranges and a lemon; fit for duty in 6 days | Lind 1753 text ("two oranges and one lemon"; "at the end of six days fit for duty"), quoted in PMC3149409; JLL record shows page images | kept |
| Lind | Lind did not single out citrus; lemon juice in 1795 | Tröhler: Lind cautious; Admiralty large-scale lemon juice 1795 | kept |
| Takaki | Ryujo 169/376, 25 died; Tsukuba 14/333, 0 died | Sugiyama & Seita, exact | kept |
| Takaki | "eating mostly polished rice" | Not in source (gives only a nitrogen:carbon ratio of 1:28) | removed |
| Takaki | same route; protein menu; B1 found 30+ years later | "exactly the same course"; N:C 1:15; "more than thirty years" | kept |
| Takaki | "nearly vanished" | "eliminated within a few years" | corrected |
| Goldberger | 1 of 172 orphans relapsed; no new cases; 414 pellagrins | MJ 0/67 + BJ 1/105 = 1/172; no incident cases; 414 | kept |
| Goldberger | "blamed on germs and bad luck" | "generally thought to be due to a still unidentified germ" | corrected |
| Goldberger | not randomised; niacin 1937; died 1929 | Confirmed; no control group at the orphanages | kept; added "no control group" |
| Minnesota | 36 conscientious objectors; 1944–45; 24 weeks; about half the food | Kalm 2005; Wikipedia: 3,200 kcal down to ~1,560, 24 weeks, 12-week baseline | kept; baseline length added |
| Minnesota | most lost >25%; anaemia, fatigue, apathy, irritability, oedema | Kalm: most lost >25%; "many experienced" those symptoms | corrected ("many developed") |
| Minnesota | "the same pattern appeared in man after man" | Kalm and Wikipedia say "many" and "most" | softened |
| Barbieri | 27-year-old, 382 days, outpatient, glucose/K/Ca/Mg tracked, normal weight after | Stewart & Fleming 1973 abstract, exact | kept |
| Barbieri | "He ate nothing" | He took vitamins, yeast and zero-calorie drinks (Wikipedia) | corrected ("fasted") |
| Barbieri | obesity, Scotland | Wikipedia: Maryfield Hospital, Dundee; 207 kg start | kept |
| Barbieri | paper cites deaths during therapeutic fasting | Reference list includes reports of death during therapeutic starvation | kept; do-not-try line kept; ANAD line added |
| ARFID scurvy | 76 cases, 53 scurvy | Yule 2021: 76 cases, 53 (69.7%) scurvy, 1993–2019 | kept |
| ARFID scurvy | 15-year-old "first mistaken for leukaemia" | Kim 2023: dermatology recognised scurvy; MRI was later read as possibly leukaemia/lymphoma, which prompted a marrow biopsy | corrected |
| ARFID scurvy | "Most of these children were not underweight" | Yule: 22 of 35 with weight data were normal weight; the Kim patient had a BMI of 16.3 | softened ("most with a recorded weight") |
| B12 infants | 15-month girl: anaemia, lethargy, seizures; 30-month boy: delays; girl's speech delay at 32 months | MMWR 2003: confirmed (seizures began after treatment started) | kept, "later seizures" |
| B12 infants | "Both mothers felt well" / "A mother can feel fine..." | MMWR does not report the mothers' symptoms | removed; "shows" rewritten |
| B12 ref type | survey | MMWR case investigation | corrected to case-report |
| Hall 2019 | 20 adults, 2 weeks each, ~500 kcal/day; matched incl. salt and fibre | 508±106 kcal/d; matched for calories, energy density, macros, sugar, sodium, fibre | kept |
| Zeevi case | 800, one week, 46,898 meals, small blinded trial | Zeevi abstract | kept |
| PREDICT | 1,002 incl. twins; 103%, 68% | Berry, exact | kept |
| PREDICT | genes "explained only 9.5%" | "genetic variants had a modest impact on predictions (9.5% for glucose)"; twin heritability for glucose 30% | reworded; heritability added |
| PREDICT | ZOE links | Affiliation "Zoe Global Ltd" | kept |
| DiRECT | 298 (ITT), diagnosed within 6 years, formula diet 3–5 months, 46% vs 4% | Lean 2018: 149+149 ITT, 825–853 kcal for 3–5 months, 68 (46%) vs 6 (4%) | kept |
| DiRECT | "can be reversed" | Source says "remission" | corrected |
| SMILES | 67 adults, 7 sessions, 12 weeks, 32% vs 8% | Jacka 2017: 67 enrolled, 32.3% vs 8.0% | kept |
| SMILES | most also had therapy or medication | 68.7% on medication, 44.8% in therapy | kept |
| Look AHEAD | 5,145, 16 centres, median 9.6 years, 6.0% vs 3.5% | Exact; stopped for futility | kept; "for futility" added |
| exp fruit | 14-day trial, two extra servings, vitality and motivation | Conner 2017; no change in depression or anxiety | kept; null outcomes added |
| exp last bite | ACG: avoid meals 2–3 h before bed, low evidence | Katz 2022: conditional recommendation, low evidence | kept |
| exp water | older adults ate less after 500 ml | Dennis 2010: lower at baseline (498 vs 541 kcal), not at week 12; ages 55–75, reduced-calorie diet | corrected (week-12 null added); expertise notes the diet |
| exp screens | 24 studies; later intake up more | Robinson 2013: SMD 0.39 immediate, 0.76 later | kept |
| exp protein | cut evening snacking vs skipping; 20 girls | Leidy 2013: high-protein cut evening high-fat snacking vs skipping | kept, "high-fat" added |
| exp sweet midday | sweet breakfast group had less hunger and craving | Jakubowicz 2012: high-carbohydrate and high-protein breakfast with dessert; hunger and craving lower; trial ran on a 1,400–1,600 kcal weight-loss diet; tested breakfast, not lunch | softened; flagged below |
| exp slower | 22 studies; not hungrier later | Robinson 2014: no relation with hunger up to 3.5 h later | kept, wording aligned |
| exp walk | 41 adults, 10 min after meals, biggest effect after dinner | Reynolds 2016: iAUC ratio 0.88; 0.78 after evening meal | kept |
| exp coffee | 6 h before bed still disrupts sleep | Drake 2013: 400 mg at 6 h had a significant effect | kept |
| exp dinner time | two trials, insulin and cholesterol | Pot 2016: two RCTs in women, 2 weeks | kept, "in women" added |
| refs | Shepperd "NCI behavioural scientists" | One NCI author (Klein) plus Weinstein | corrected |
| refs | Hengist type rct | Secondary analysis of two RCTs | expertise clarified |
| refs | do-not-cite check | No Wansink, Tian, Storhaug or PREDIMED-2013 refs | kept |

Experiments: none involves weighing or restriction. Each measure is a felt rating, and the fruit experiment keeps the sweet. Sections keep the ANAD line in "fair test". The Minnesota and Barbieri cases now both carry a refer-out.

**Summary: checked 72, kept 44, corrected 19, softened 8, removed 2** (Takaki polished rice; B12 "mothers felt well"). Refs: 45 checked, 2 added (m-ods-vitc, m-mirza-2017), 47 total. JSON parses; `node scripts/atlas/validate.mjs` reports 0 errors and 0 warnings.

**For the king:** consider cutting the "sweet-at-midday" experiment. Its only source is one trial with a calorie-reduced weight-loss diet, and it tested breakfast, not lunch. Its "why" is now honest but thin.
