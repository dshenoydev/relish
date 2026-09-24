---
title: Personalized nutrition and nutrigenomics — what personalization the evidence actually earns
queen: 09-innovation-frontier
worker: personalized (queen-written; worker slot unavailable)
date: 2026-09-23
topic_tags: [personalized-nutrition, predict, zoe, cgm, nutrigenomics, dtc-testing, precision-health, ai-meal-plans, personalization-honesty]
meta_level: meta (how "personalization" is produced, sold and evidenced) with a base layer
relish_relevance: high
confidence: high
sources_count: 15
---

## Summary (5 sentences max)
The strongest personalized-nutrition science (PREDICT 1, the Israeli PNP work) shows people's glucose and triglyceride responses to identical meals differ a lot between people, and two RCTs (Ben-Yacov 2021; ZOE METHOD 2024) show algorithm-guided diets beat standard advice on some cardiometabolic markers [1][2][3]. But inside one person, glucose responses to the *same* meal a week apart are about as variable as responses to different meals, which undercuts the premise that a CGM can tell a healthy person which foods to avoid [4]. Genotype-based advice has never outperformed good phenotype-based advice in an RCT (Food4Me), and the profession's own position is that nutrigenetic testing is not ready for routine practice [5][6]. Over-the-counter CGMs (Stelo, Lingo, 2024) and AI meal planners now sell personalization far ahead of the evidence, with documented allergen and calorie errors in LLM-generated plans [7][8]. The personalization that is actually justified is mostly boring, cheap and clinical: allergy, lactase, celiac, iron and B12 status, vitamin D, life stage, kidney function, ethnicity-specific risk thresholds, and culture — which is exactly what a coaching intake can capture without a $300 kit.

## Key findings (bulleted, each with an inline source [n])
- **Between-person variability is real.** PREDICT 1 (n=1002 UK twins and adults): coefficient of variation across people for postprandial triglycerides 103%, glucose 68%, insulin 59% after identical meals; microbiome explained more variance in lipaemia (7.1%) than macronutrients (3.6%), the reverse for glycaemia (6.0% vs 15.4%) [1]. Meal composition still dominates glucose; the "your microbiome decides" story is strongest for fat, not sugar.
- **Two positive RCTs, both modest.** Ben-Yacov 2021 (n=225 prediabetes, 6 mo + 6 mo follow-up): personalized postprandial-targeting diet beat a Mediterranean diet on time >140 mg/dL and HbA1c, differences held at 12 months [2]. ZOE METHOD (n=347, 18 wk, Nature Medicine 2024): personalized programme beat USDA-guideline standard care on triglycerides, weight, waist, HbA1c; LDL not different; company-funded; critics note the control arm got a leaflet and videos, not matched coaching intensity [3][9].
- **Within-person reproducibility is the hole in the floor.** Hengist et al. 2024 (AJCN; 30 adults without diabetes, 1189 CGM responses to duplicate inpatient meals ~1 week apart): responses to identical meals were not reliably reproduced, and the variation was about as large as between different meals. The authors' framing — "imprecision nutrition" — is a fundamental challenge to consumer CGM food-scoring [4]. (A 2026 methodological rebuttal argues the analysis overstates imprecision; unresolved.)
- **CGMs for the non-diabetic: cleared, sold, unproven.** FDA cleared Dexcom Stelo (Mar 2024) and Abbott Lingo (Jun 2024) OTC for adults 18+ without a prescription [7]. Systematic reviews of CGM use in non-diabetic populations (2020–Aug 2025 searches) find effectiveness for glycaemic, weight or behavioural outcomes "remains unclear" and evidence "paucity" [10]. CGMs also overestimate glycaemia relative to blood with person- and meal-specific bias [11]. The "glucose spike" fear economy has no outcome data behind it in healthy people.
- **Genotype-based advice adds nothing measurable.** Food4Me (n=1607, 6 mo, 7 EU countries): personalized advice beat generic advice on diet quality, but adding phenotype or genotype (MTHFR, FTO, FADS1, TCF7L2, ApoE) on top of diet-based personalization added no further benefit; FTO-informed advice did not improve weight loss [5]. The Academy of Nutrition and Dietetics position: nutrigenetic testing "is not ready for routine dietetics practice"; DTC testing is loosely regulated and often unaccompanied by a clinician [6].
- **The few genes that matter are clinical, not "wellness."** Actionable: HLA-DQ2/DQ8 (celiac risk — but diagnosis is serology/biopsy), HFE C282Y (hemochromatosis — iron advice inverts), LCT −13910 (lactase persistence — a glass of milk is a cheaper test), G6PD (fava beans). Contested or weak: APOE4 and saturated fat (plausible, no RCT), CYP1A2 and caffeine (small effects), MTHFR C677T (folate advice unchanged for almost everyone), TAS2R38 (bitter taste; real but trivial). Relish should publish this as a table with the source for each (assembled from [5][6]; individual gene claims to be verified per-row before publishing).
- **NIH is running the definitive study; no answers until 2027.** Nutrition for Precision Health (Common Fund, All of Us): ~10,000 participants across 14 sites, enrolling since Jan 2023, primary completion Dec 2026, tiered data release expected 2027; goal is AI algorithms predicting individual response to foods [12]. Anything sold today is ahead of that.
- **AI meal plans fail on safety, not vibes.** Niszczota & Rybicka 2023 (Nutrition): of 56 ChatGPT diets for hypothetical food-allergic patients, 4 (7.1%) included the forbidden allergen; a requested 1000-kcal gluten-free plan miscalculated energy and gave no deficiency warnings [8]. Reviews find LLMs "generally accurate" but prone to portion/calorie errors [13]. For Relish this is a policy question (do we ever auto-generate plans?) and a content opportunity (how to sanity-check an AI meal plan).
- **What personalization the evidence justifies** (base layer, all standard-of-care): diagnosed allergy/intolerance; lactase non-persistence; celiac; iron status (ferritin) especially for menstruating women and vegetarians; B12 in vegetarians/vegans; vitamin D by level; pregnancy/lactation; CKD (protein, potassium, phosphorus); age and sex protein needs; South Asian diabetes risk at BMI ~23 (see GLP-1 file); religious and cultural pattern. These come from history, one blood panel, and a conversation.

## What Relish should do with this (concrete)
1. **Publish a "Personalization Honesty" framework** (article + reusable badge), four tiers:
   - *Proven*: allergy, celiac, lactase, iron/B12/D status, life stage, kidney disease, ethnicity-specific risk thresholds. Do it, cheaply.
   - *Conditional*: postprandial-response-guided diets in prediabetes/T2D under supervision [2][3]; CGM for people *with* diabetes.
   - *Unproven*: CGMs for healthy adults [4][10], microbiome-based food scores for the general public, most nutrigenomic panels [5][6].
   - *Theatre*: MTHFR "methylation diets," blood-type diets, metabolic-typing quizzes, AI "bio-individual" plans without a clinician.
   Needs from Amit: nothing (content). Effort M.
2. **Coaching intake form built from the Proven tier** — the existing Longevity bloodwork list (ApoB, fasting insulin, HbA1c, hs-CRP, D, B12, ferritin, TSH) is already 80% of it; add allergy/intolerance, celiac history, life stage, kidney function, cultural/religious pattern. Effort S.
3. **A "Should you wear a CGM?" explainer** aimed at the Boston tech/biohacker reader: honest about Stelo/Lingo, the within-person variability finding, and the overestimation bias [4][7][11]. High search interest, few honest pages.
4. **Policy**: Relish never auto-generates meal plans with an LLM without human RD review; if any AI tooling ships, allergen exclusion is hard-coded and tested [8]. Needs: decision from Amit.
5. **Gene table article** ("The five genes that change what you should eat, and the twenty that don't"), each row cited, reviewed by Dr. Lin Wei persona. Effort M.
6. **Date-stamp a "watch NPH 2027" note** so the site can revise when the NIH data land [12].

## Adjacent-field connections
- **Research literacy (Dr. Lin Wei / 02, 04)**: ZOE METHOD is a textbook case of "company-funded RCT with a weak control arm" — perfect teaching material.
- **GLP-1 file**: the same people buying CGMs are on or considering GLP-1s; personalization language overlaps.
- **Microbiome file**: microbiome food scores rest on the same reproducibility question.
- **Platform/tech (07)**: any "tool" on the site (tracker, calculator) should be built on the Proven tier only.
- **Legal (10)**: DTC test critique must be factual and cited; naming ZOE/23andMe/Viome requires care.
- **Equity (05)**: personalization products price out exactly the readers with the highest metabolic risk; the Proven tier is nearly free.

## Open questions / what we could not verify
- The 2026 rebuttal to Hengist ("Inappropriate analyses make CGM appear imprecise") — could not read the full argument; reproducibility remains contested [4].
- Per-gene claims in the actionable/contested list were not individually re-verified in this pass; each row needs its own primary source before publication.
- Long-term (>1 year) outcomes of ZOE-style programmes: none published.
- Whether 2025–26 OTC CGM RCTs in healthy adults exist beyond the reviews cited — none found in this search.

## Sources
[1] Berry et al., Human postprandial responses to food and potential for precision nutrition (PREDICT 1) — https://www.nature.com/articles/s41591-020-0934-0 — (2020, cohort/intervention)
[2] Ben-Yacov et al., Personalized Postprandial Glucose Response–Targeting Diet Versus Mediterranean Diet for Glycemic Control in Prediabetes — https://diabetesjournals.org/care/article/44/9/1980/138839/ — (2021, RCT)
[3] Bermingham et al., Effects of a personalized nutrition program on cardiometabolic health: a randomized controlled trial (ZOE METHOD) — https://www.nature.com/articles/s41591-024-02951-6 — (2024, RCT, company-funded)
[4] Hengist et al., Imprecision nutrition? Intraindividual variability of glucose responses to duplicate presented meals in adults without diabetes — https://pmc.ncbi.nlm.nih.gov/articles/PMC11747189/ — (2024/25, controlled feeding study)
[5] Celis-Morales et al., Effect of personalized nutrition on health-related behaviour change: Food4Me RCT — https://academic.oup.com/ije/article/46/2/578/2622850 — (2017, RCT); genetic-advice weight sub-analysis — https://pubmed.ncbi.nlm.nih.gov/28381478/
[6] Position of the Academy of Nutrition and Dietetics: Nutritional Genomics — https://pubmed.ncbi.nlm.nih.gov/24439821/ — (2014, position statement); DTC nutrigenetics overview — https://www.ncbi.nlm.nih.gov/pmc/articles/PMC7071525/ — (2020, review)
[7] Dexcom, Stelo first glucose biosensor cleared by FDA as over-the-counter — https://investors.dexcom.com/news/news-details/2024/Stelo-by-Dexcom-First-Glucose-Biosensor-to-be-Cleared-by-FDA-as-Over-the-Counter/default.aspx — (2024, regulatory/press); MedTech Dive on Abbott Lingo/Libre Rio — https://www.medtechdive.com/news/abbott-dexcom-over-the-counter-cgm-launch/719928/
[8] Niszczota & Rybicka, The credibility of dietary advice formulated by ChatGPT: Robo-diets for people with food allergies — https://pubmed.ncbi.nlm.nih.gov/37269717/ — (2023, evaluation study)
[9] NutraIngredients, Zoe hails personalized nutrition trial success, results come under scrutiny — https://www.nutraingredients.com/Article/2024/05/10/Zoe-hails-personalized-nutrition-trial-success-results-come-under-scrutiny/ — (2024, trade press critique)
[10] Use of CGM in Non-diabetic Individuals for Cardiovascular Prevention: Systematic Review — https://pmc.ncbi.nlm.nih.gov/articles/PMC12612783/ — (2025, systematic review); CGM in non-diabetic populations: systematic review and meta-analysis — https://link.springer.com/article/10.1186/s40001-026-03920-0 — (2026)
[11] CGM overestimates glycemia, with bias varying by test and individual: randomized crossover — https://ajcn.nutrition.org/article/S0002-9165(25)00092-9/fulltext — (2025, crossover trial)
[12] NIH Common Fund, Nutrition for Precision Health powered by All of Us — https://www.nih.gov/common-fund/common-fund-programs/nutrition-precision-health-powered-all-us-research-program — (program page); ClinicalTrials.gov NCT05701657 — https://clinicaltrials.gov/study/NCT05701657
[13] Investigation and Assessment of AI's Role in Nutrition (review of LLM diet accuracy) — https://pmc.ncbi.nlm.nih.gov/articles/PMC11723148/ — (2025, review)
[14] Key evidence for personalised nutrition: a review of randomised controlled trials — https://pubs.rsc.org/en/content/articlehtml/2026/fo/d5fo02969d — (2026, review)
[15] Zeevi et al., Personalized Nutrition by Prediction of Glycemic Responses — Cell 163:1079 (2015) — https://doi.org/10.1016/j.cell.2015.11.001 — (2015, cohort + small crossover)
