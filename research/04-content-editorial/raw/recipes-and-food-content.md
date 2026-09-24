---
title: Recipes as evidence vehicles — "recipe with reasons", South Asian whole foods, markup, testing and rights
queen: 04-content-editorial
worker: recipes-and-food-content
date: 2026-09-23
topic_tags: [recipes, recipe-with-reasons, schema-recipe, south-asian, millets, hibiscus, turmeric, IFCT, photography, recipe-testing, copyright, newsletter-recipe-slot]
meta_level: base
relish_relevance: high
confidence: medium
sources_count: 20
---

## Summary (5 sentences max)
A recipe is the only nutrition format readers execute the same day, and the culinary-medicine literature (Tulane's Goldring Center RCT improving HbA1c, BP and cholesterol in type-2 diabetes; a 1,381-subject multisite cohort) shows cooking instruction changes biomarkers, not just knowledge [1][2]. Google's Recipe rich result needs name, image and URL at minimum plus recommended fields (nutrition.calories with recipeYield, times, ratings) and a React SPA can emit that JSON-LD per route [3]. Long food-blog intros exist because ad RPM scales with page length — Relish, which runs no ads, can put the recipe first and the reasons beside it [4]. South Asian staples are a real differentiator with real data: IFCT 2017 gives lab values for 528 Indian foods (ragi 364 mg calcium/100 g vs wheat 27 mg; bajra 6.4 mg iron vs 4.6 mg) [5], hibiscus lowers BP by ~4–7 mmHg across 7–26 RCTs [6][7], and the turmeric-plus-piperine "2,000%" claim is a single unreplicated 1998 study [8]. US copyright protects the prose around a recipe, not the ingredient list, so annotation *is* the protectable asset [9].

## Key findings (bulleted, each with an inline source [n])
- **Culinary medicine works on biomarkers.** Tulane's medical-school teaching-kitchen RCT improved HbA1c, blood pressure and cholesterol in T2D; a 2022 propensity-adjusted cohort (n=1,381) across three sites found student-led 6-week classes improved diet quality [1][2].
- **Home cooking is protective.** Cooking dinner 6–7×/wk vs ≤1×/wk: ~140 fewer kcal/day and less sugar (NHANES) [10]. Food skills (planning, budgeting) predict diet quality better than cooking confidence [11].
- **Recipe schema.** Required: name, image, URL; recommended: author, datePublished, description, prepTime/cookTime/totalTime, recipeYield, recipeIngredient, recipeInstructions (HowToStep), nutrition (NutritionInformation; calories per serving must pair with recipeYield), keywords, recipeCategory/Cuisine, aggregateRating, video [3]. Google's 2025 doc update clarified image requirements for rich vs text results [12].
- **Why blogs are long.** Length signals quality to Google and adds ad slots; higher RPM for the blogger, worse for the reader [4][13]. "Jump to recipe" buttons are a symptom, not a feature.
- **South Asian data exists.** IFCT 2017 (NIN, Hyderabad): 528 foods sampled from six regions, 151 components including polyphenols, phytate and full amino-acid profiles; open via ifct2017.github.io and Kaggle [5][14]. Millets: ragi calcium 364 mg/100 g, bajra iron 6.4 mg/100 g per IFCT [5].
- **Hibiscus.** Meta-analysis of 7 RCTs (n=362): SBP −4.71, DBP −4.08 mmHg; a 2025 overview of reviews with 26 RCTs (n=1,797) found dose-dependent reductions; an older DARE review judged evidence insufficient for treating hypertension [6][7][15]. Honest grade: 3/5.
- **Turmeric/piperine.** Shoba 1998 (n=8 humans) is the sole source of "2,000%"; later analyses find unconjugated curcumin stays <2 nM even with piperine [8][16]. Honest grade for kitchen turmeric as a "therapy": 1/5; as a food, fine.
- **Recipe testing standards.** ATK tests each recipe 40–100 times over 2–4 weeks including "abuse tests" (substitutions, oven variance), plus 35,000 volunteer home testers; Bon Appétit requires a cross-test by someone other than the developer [17][18].
- **Copyright.** US Copyright Office Circular 33: a mere listing of ingredients is not protected; "substantial literary expression" (headnotes, explanations) is [9]. Adaptation etiquette: change ≥3 elements and credit "adapted from."
- **Newsletter recipe slots.** Food-media newsletters lead with one recipe and a reason to cook it *tonight*; Pinterest still holds 18B+ food pins and the highest social conversion rate for food bloggers (~2.3%), with Rich Pins pulling recipe schema automatically [19][20].

## What Relish should do with this (concrete: feature, article, data, policy, or process)
**1. The "recipe with reasons" template (recipe is the article; no intro essay):**
- Hed (dish, plainly) · dek (the one nutritional reason to make it) · evidence pips · time/serves/cost-per-serve
- **Recipe block first** (schema-backed; ingredients checkable; scale ×0.5/×2; g/cup toggle; cook-mode with wake-lock)
- **Reasons rail** beside each ingredient/step: "why lentils not rice here (satiety, fiber) [cite]"; "why tadka in ghee: fat-soluble carotenoids [cite]"; 4–8 annotations max
- **What this plate does**: per-serve macros + fiber + the 1–2 micronutrients that matter, computed from USDA FDC or IFCT
- **Swap table**: cheaper / faster / vegan / higher-protein variants
- Sources · "Tested by" line · changelog
**2. Data model per recipe:** id, title, dek, cuisine, dietTags[], timePrep, timeCook, yield, costPerServeUSD, ingredients[{qty, unit, item, fdcId|ifctId, reason?, cite?}], steps[{text, reason?, cite?}], nutritionPerServe{kcal, protein, carbs, fiber, fat, key micros[]}, evidencePips, pairedArticleIds[], testedBy[], testedDates[], imageCredit, imageIsAI:boolean, adaptedFrom?, changelog[].
**3. Fifteen launch recipes (evidence hook each):** masoor dal (fiber+protein per dollar) · khichdi (the recovery meal; digestibility) · ragi dosa (calcium; fermentation) · millet upma (bajra iron; GI vs semolina) · chana chaat (legume satiety) · tadka rajma (resistant starch after cooling) · egg bhurji with spinach (protein-at-breakfast timing) · paneer-pepper stir-fry (30 g protein vegetarian) · sheet-pan tandoori chicken (1.6 g/kg made easy) · overnight oats with dahi (beta-glucan + fermented dairy) · sabzi template (any vegetable, one method; the 30-plants rule) · hibiscus cooler (BP evidence, graded honestly) · haldi doodh, honestly (turmeric grade 1/5, still delicious) · kanji (fermented carrot; probiotic evidence is thin, say so) · dal-and-roti plate math (the roti-macros article as a recipe).
**4. Photography policy:** original photos on a phone with one consistent surface/light beat stock; if AI images are ever used, label them (the site already labels sponsorship — extend the norm). Prefer illustration for method diagrams. Unsplash/Pexels only as placeholders, never for a dish Relish claims to have cooked.
**5. Testing process (sized for a team of one):** developer cooks twice; one cross-test by a different persona or a reader-tester; one "abuse test" (no ghee, no pressure cooker); log in changelog. Recruit 20 reader-testers from the newsletter.
**6. Newsletter "new recipe to try" slot:** photo · one-line reason to cook it tonight · time/cost · link. Rotate to match the week's article. Track click → recipe → "I made this" reply.
**7. Rights:** every recipe carries "adapted from" or "Relish original"; reasons text is the copyrightable asset — write it fresh.

## Adjacent-field connections (what other domain does this touch?)
- 02-nutrition-science-data: IFCT vs USDA reconciliation; cooked-vs-raw yields for Indian dishes.
- 05-equity-culture-identity: cost-per-serve and pantry assumptions (pressure cooker, ghee, spices).
- 07-platform-analytics-tech: JSON-LD per route in a SPA; cook-mode wake lock; Rich Pins.
- 03-coaching: recipes as homework in the coaching program.

## Open questions / what we could not verify
- Whether Google still shows nutrition data in recipe rich results as of 2026. IFCT cooked-dish values (IFCT lists raw foods; cooked-dish nutrition must be computed with yield factors). Effect of "jump to recipe" on engagement (industry claims, no controlled data found). Pinterest referral share for a new site with no ad revenue to justify pin production.

## Sources
[1] Medical school-based teaching kitchen improves HbA1c, BP and cholesterol in T2D: RCT — https://www.sciencedirect.com/science/article/abs/pii/S0168822715002375 — (2015, RCT)
[2] Multisite medical student-led culinary medicine classes improve patients' diets (n=1,381) — https://pmc.ncbi.nlm.nih.gov/articles/PMC8971690/ — (2022, cohort)
[3] Recipe Schema Markup — Google Search Central — https://developers.google.com/search/docs/appearance/structured-data/recipe — (2025, docs)
[4] Food blogs and the intent behind lengthy stories — https://bootstrapped.ventures/why-do-recipe-blogs-have-stories/ — (2024, blog)
[5] Indian Food Composition Tables 2017 (FAO listing) — https://www.fao.org/food-composition/tables-and-databases/detail/(country--date)-title-9/en — (2017, database)
[6] Efficacy of sour tea (Hibiscus sabdariffa) on CVD risk factors: meta-analysis of RCTs — https://pubmed.ncbi.nlm.nih.gov/31943427/ — (2020, meta-analysis)
[7] Hibiscus sabdariffa in cardiometabolic health: overview of reviews and dose-response meta-analysis — https://www.sciencedirect.com/science/article/pii/S096522992500010X — (2025, meta-analysis)
[8] Shoba et al., Influence of piperine on the pharmacokinetics of curcumin — https://www.semanticscholar.org/paper/e47f5da58f0276bddd54b9575938e6cbad65a31d — (1998, crossover trial)
[9] US Copyright Office Circular 33: Works Not Protected by Copyright — https://www.copyright.gov/circs/circ33.pdf — (2021, docs)
[10] Wolfson & Bleich, cooking at home and diet quality — https://www.cambridge.org/core/journals/public-health-nutrition/article/is-cooking-at-home-associated-with-better-diet-quality-or-weightloss-intention/ — (2015, cross-sectional)
[11] Diet quality more strongly related to food skills than cooking confidence — https://pubmed.ncbi.nlm.nih.gov/31602753/ — (2019, survey)
[12] Google's update to recipe structured data confirms a ranking criterion — https://www.searchenginejournal.com/googles-update-to-recipe-structured-data-confirms-a-ranking-criteria/548559/ — (2025, journalism)
[13] Why are recipe blogs so long? — https://recipestripper.com/blog/why-are-recipe-blogs-so-long — (2024, blog)
[14] IFCT 2017 open data — https://ifct2017.github.io/ — (2017, dataset)
[15] Effectiveness of Hibiscus sabdariffa in hypertension: DARE assessment — https://www.ncbi.nlm.nih.gov/books/NBK79564/ — (2010, systematic review)
[16] Reassess piperine and curcumin: the evidence doesn't add up — https://nanocur.com/blogs/education/reassess-piperine-curcumin-evidence — (2024, industry blog; secondary)
[17] Jack Bishop of ATK on recipe testing — https://www.thekitchn.com/americas-test-kitchen-recipe-testing-interview-258065 — (2018, interview)
[18] How we develop recipes in the Bon Appétit Test Kitchen — https://fromthetestkitchen.substack.com/p/how-we-develop-recipes-in-the-test — (2024, newsletter)
[19] Pinterest referral traffic — Food Blogger Help — https://foodbloggerhelp.com/pinterest-referral-traffic/ — (2025, blog)
[20] Pinterest statistics for marketers — https://influencermarketinghub.com/pinterest-stats/ — (2024, industry stats)
