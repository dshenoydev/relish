---
title: Claim audit — does what the site currently says hold up?
queen: 02-nutrition-science-data
worker: claim-audit
date: 2026-09-23
topic_tags: [fact-check, protein, fiber, keto, carnivore, eggs, microbiome, metabolism, breakfast, meal-frequency, diet-ratings]
meta_level: base
relish_relevance: high
confidence: high
sources_count: 27
---

## Summary (5 sentences max)
Thirteen load-bearing claims in `src/home-part1.jsx`, `src/config/lean.js`, `strength.js` and `longevity.js` were checked against primary literature. About half hold as written; the rest are directionally right but overstated in a consistent way: associations become "strongest predictor", plausible ranges become precise numbers, and hedged findings become "full stop." Two claims are simply unsupported (the "moderate deficit beats aggressive for regain" story; "low-carb leaves 15% of every session on the table"). The diet ranking (Mediterranean 5 → Carnivore 1) survives, but the 5/5 label "decades of strong evidence" is only defensible for Mediterranean-for-cardiovascular-events, not "Mediterranean" as a whole. The fix is not to soften the voice; it is to attach each number to a source and say what kind of evidence it is.

## Key findings (bulleted, each with an inline source [n])

**1. Protein 1.6–2.2 g/kg (Lean + Strength).** *Holds with caveat.* Morton 2018 (49 RCTs, n=1,863) found no further fat-free-mass gain above ~1.62 g/kg/d; the 95% CI of that breakpoint reaches ~2.2, which is the only basis for "2.2" [1]. "Anything less and you're losing lean tissue" (Lean) is overstated: the meta-regression is about *gains* in trained people, not loss. Deficit-specific evidence (Helms 2014, lean resistance-trained athletes) supports 2.3–3.1 g/kg *of fat-free mass* in hard cuts, a different denominator [20]. **Fix:** "Around 1.6 g/kg/day is where the muscle-building benefit flattens in trials; the upper end (2.2) is the uncertainty band, not a bonus. In a deficit, err higher." **Pips: 4.**

**2. "10–20% deficit; aggressive cuts fail for six months."** *Overstated; the adherence rationale is wrong.* Purcell 2014 (RCT, n=200) found rapid (12-wk VLCD) vs gradual (36-wk) loss produced the *same* regain at 3 years (~71% in both arms), and *more* people hit the target on the rapid arm (81% vs 50%) [2]. Garthe 2011 (athletes) supports slower loss for lean-mass retention [21], which is a body-composition argument, not an adherence one. The 10–20% number has no specific source; it is a reasonable coaching convention. **Fix:** "A 10–20% deficit is our default because it preserves muscle and is easier to live inside, not because slow loss regains less. The best trial on that question found no difference." **Pips: 3.**

**3. Fiber "30+ g" (Lean) vs "35+ g" (Longevity).** *Holds; internally inconsistent.* Reynolds 2019 (Lancet; 185 cohorts + 58 RCTs) found 25–29 g/d adequate, with dose-response suggesting further benefit above 30 g [3]. IOM AI is 14 g/1000 kcal (~25 g women, 38 g men); US mean intake ~16 g. Pick one number site-wide (suggest "25–30 g minimum; more is fine") and cite it. **Pips: 5 for the outcome association; 4 for the exact threshold.**

**4. Keto: "LDL can climb significantly."** *Holds.* Pooled RCTs show ketogenic diets raise LDL-C by ~8.5 mg/dL on average (2024 AJCN meta-analysis) [4]; the lean-mass hyper-responder phenotype (LDL ≥200 mg/dL with high HDL, low TG, mostly in lean people) is documented and inversely associated with BMI [5]. "Significantly" is fair as long as the article says the *average* rise is modest and the *tail* is what matters. **Pips: 4.**

**5. Carnivore: "No long-term studies, full stop."** *Holds (as of 2026).* The only sizeable dataset is Lennerz 2021, a self-selected survey of 2,029 adults with no biochemical measurements; the authors flag recall and selection bias [6], and a published letter spells out the limitations [27]. No RCTs on hard outcomes exist. "Full stop" is accurate but should be dated ("as of our last review"). **Pips: 1.**

**6. Eggs: "For roughly 1 in 3 people, yes — measurably."** *Holds on the narrow claim; the verdict label misleads.* The "~one-third hyper-responders" figure comes from Fernandez-lab feeding studies (e.g., Herron 2003, n=40 men; hyper-responder = >2.5 mg/dL plasma cholesterol rise per 100 mg dietary cholesterol) [7]. But the myth card's verdict "Mostly True" implies eggs raise *risk*: Drouin-Chartier 2020 (3 US cohorts, 215k people, plus meta-analysis of 1.7M) found up to one egg/day not associated with CVD [8]. Hyper-responders raise LDL *and* HDL, and the clinical significance is contested. **Fix:** verdict "Half True": "About a third of people see a measurable LDL bump from eggs; at up to an egg a day, large cohorts don't see more heart disease. If you have high LDL or a family history, test rather than guess." **Pips: 3.**

**7. "Thirty plants a week — single strongest predictor of gut microbiome diversity."** *Overstated.* McDonald 2018 (American Gut, ~10k samples) reported that people eating >30 plant types/week (n=41) had more diverse microbiomes than those eating ≤10 (n=44): cross-sectional, self-reported, small subgroups; the authors say plant diversity *and recent antibiotic use* both predicted diversity [9]. "Single strongest predictor" and "of half the things we now call longevity" have no source. **Fix:** "In the biggest citizen-science gut study, people eating 30+ kinds of plants a week had more diverse microbiomes than people eating 10 or fewer. It's a correlation from a survey, not a trial, but it's cheap, tasty, and there's no downside." **Pips: 2.**

**8. "The metabolism doesn't 'crash'."** *Overstated in the other direction.* Adaptive thermogenesis is real: Fothergill 2016 measured a persistent ~500 kcal/d RMR shortfall below predicted six years after "The Biggest Loser" [10]. Martins 2020 argues it is modest in ordinary dieting (~90 kcal/d during active loss, roughly halving after 4 weeks of weight stability) and "not a major barrier" [11]; the AJCN debate that followed is unresolved [23]. **Fix:** "Your metabolism slows a bit more than the weight loss alone predicts, usually tens to a couple hundred calories a day, more after extreme dieting. It doesn't 'break'. It nudges." **Pips: 4.**

**9. "Frequent eating doesn't stoke metabolism."** *Holds.* Schoenfeld 2015 meta-analysis: the apparent body-composition benefit of more meals vanished when one outlier study was removed [12]; Bellisle 1997 found no thermic advantage [22]. **Pips: 4.**

**10. Breakfast "optional if you're not hungry."** *Holds.* Sievert 2019 (BMJ, 13 RCTs) found adding breakfast did not aid weight loss and slightly raised total intake; evidence quality low [13]. "Important if you train early" is plausible but not trial-backed. **Pips: 4.**

**11. Strength-track extras.** (a) "30+ g in first and last meal": Schoenfeld & Aragon 2018 suggest ~0.4 g/kg/meal across ≥4 meals [14]; 30 g is a fair round number for a 75 kg adult. *Holds.* (b) "Real meal within 90 minutes post-session": Aragon & Schoenfeld 2013 found the anabolic window is hours wide and total daily protein dominates [15]. *Overstated*; make it "within a few hours." (c) "Low-carb leaves 15% of every session on the table": *unverifiable; no source found.* Remove the number. (d) Creatine for cognition over 50: Prokopidis 2023 (8 RCTs) found memory improvement in older adults but not the young [16]; a 2025 J Nutr perspective calls the cognition evidence promising but preliminary [24]. *Holds with caveat*; label "emerging." (e) "Magnesium glycinate if you sleep poorly": Mah & Pitre 2021, 3 small RCTs, n=151, low-to-very-low certainty, ~17 min faster sleep onset [17]. *Overstated*; say "weak evidence, cheap, low risk."

**12. Longevity numbers.** "6,000–10,000 steps": Paluch 2022 (15 cohorts, ~47k) found mortality benefit plateauing at 6–8k for ≥60 and 8–10k for <60 [18]. *Holds.* "Seven hours": consensus guidance. *Holds.* "15 minutes midday sun": no guideline-grade source; depends on latitude, skin, season; reword as "some midday sun; supplement D3 if you can't." The bloodwork paragraph is audited in `biomarkers-and-what-to-test.md`.

**13. Diet ranking.** Mediterranean 5/5: PREDIMED (RCT, republished 2018 after randomization problems) showed ~30% relative reduction in major CV events [19]; plus decades of cohorts. *Holds for CVD.* Plant-based 4/5: strong cohort data, few hard-outcome RCTs; fair. Paleo 3/5: a handful of small, short RCTs (weeks to 2 years) with metabolic-marker improvements; "mixed but promising" is fair. Keto 2/5: strong for epilepsy, moderate for short-term weight/HbA1c, no long-term hard-outcome RCTs [25]; fair. Carnivore 1/5: fair. The *labels* are the problem: "Decades of strong evidence" must be scoped to an outcome, and "Mostly vibes" attached to a named diet reads as editorializing (see `evidence-grading-systems.md`).

## What Relish should do with this
1. Apply the wording fixes above in `lean.js`, `strength.js`, `longevity.js`, `home-part1.jsx`; each numeric claim gets a footnote key into a citations registry (see `pubmed-literature-tooling.md`).
2. Harmonize fiber to one number site-wide. Remove the "15% of every session" figure. Change the egg verdict to "Half True." Rewrite the 30-plants step to disclose it is cross-sectional.
3. Re-label the pips: "5 = high-certainty evidence for this outcome," not "decades of strong evidence" for a whole diet.
4. Add a "Last fact-checked" date to each protocol step; this audit is the first entry.
5. Editorial rule: a number without a source is a draft, not a claim.

## Adjacent-field connections
- Content/editorial (04): the "patterns of overstatement" below are a style-guide item.
- Coaching (03): the deficit-rate finding changes what coaches say about rapid loss.
- Legal (10): "Mostly vibes" on a named diet, and health claims without sources, are reputational and possibly FTC-adjacent exposure.

## Patterns in how the site overstates
- Association → mechanism ("strongest predictor," "governs half your hunger signals").
- Precision theater: numbers without provenance (15%, 90 minutes, 15 minutes of sun).
- Absolutes ("full stop," "reliably wrecks") where the literature says "on average, modestly."
- Correct conclusion, wrong reason (moderate deficit is a good default, but not because slow loss regains less).
- Flattened certainty: creatine-for-strength (very high) and creatine-for-cognition (emerging) get the same confident tone.

## Open questions / what we could not verify
- Any source for "15% of every session" on low-carb; none found.
- Whether the "1 in 3 hyper-responders" figure replicates outside the Fernandez lab (small n across studies).
- Helms 2014, Garthe 2011, Bellisle 1997 are cited from field knowledge; DOI-resolve before publishing.

## Sources
[1] Morton RW et al. A systematic review, meta-analysis and meta-regression of the effect of protein supplementation on resistance training-induced gains in muscle mass and strength — https://pubmed.ncbi.nlm.nih.gov/28698222/ — (2018, meta-analysis, BJSM)
[2] Purcell K et al. The effect of rate of weight loss on long-term weight management: a randomised controlled trial — https://www.thelancet.com/journals/landia/article/PIIS2213-8587(14)70200-1/abstract — (2014, RCT, Lancet Diabetes Endocrinol)
[3] Reynolds A et al. Carbohydrate quality and human health: a series of systematic reviews and meta-analyses — https://www.thelancet.com/article/S0140-6736(18)31809-9/fulltext — (2019, meta-analysis, Lancet)
[4] Impact of the ketogenic diet as a dietary approach on cardiovascular disease risk factors: a meta-analysis of RCTs — https://ajcn.nutrition.org/article/S0002-9165(24)00445-3/fulltext — (2024, meta-analysis, AJCN)
[5] Norwitz NG et al. Elevated LDL-cholesterol levels among lean mass hyper-responders on low-carbohydrate ketogenic diets deserve urgent clinical attention — https://www.lipidjournal.com/article/S1933-2874(22)00295-1/fulltext — (2022, review, J Clin Lipidol)
[6] Lennerz BS et al. Behavioral characteristics and self-reported health status among 2029 adults consuming a "carnivore diet" — https://cdn.nutrition.org/article/S2475-2991(22)10608-6/fulltext — (2021, survey, Curr Dev Nutr)
[7] Herron KL et al. Men classified as hypo- or hyperresponders to dietary cholesterol feeding exhibit differences in lipoprotein metabolism — https://pubmed.ncbi.nlm.nih.gov/12672915/ — (2003, feeding study, J Nutr)
[8] Drouin-Chartier JP et al. Egg consumption and risk of cardiovascular disease: three large prospective US cohort studies, systematic review, and updated meta-analysis — https://pubmed.ncbi.nlm.nih.gov/32132002/ — (2020, cohort + meta-analysis, BMJ)
[9] McDonald D et al. American Gut: an open platform for citizen science microbiome research — https://journals.asm.org/doi/full/10.1128/msystems.00031-18 — (2018, cross-sectional, mSystems)
[10] Fothergill E et al. Persistent metabolic adaptation 6 years after "The Biggest Loser" competition — https://onlinelibrary.wiley.com/doi/full/10.1002/oby.21538 — (2016, cohort, Obesity)
[11] Martins C et al. Metabolic adaptation is not a major barrier to weight-loss maintenance — https://pmc.ncbi.nlm.nih.gov/articles/PMC7458773/ — (2020, secondary analysis, AJCN)
[12] Schoenfeld BJ, Aragon AA, Krieger JW. Effects of meal frequency on weight loss and body composition: a meta-analysis — https://academic.oup.com/nutritionreviews/article/73/2/69/1820875 — (2015, meta-analysis, Nutr Rev)
[13] Sievert K et al. Effect of breakfast on weight and energy intake: systematic review and meta-analysis of RCTs — https://pubmed.ncbi.nlm.nih.gov/30700403/ — (2019, meta-analysis, BMJ)
[14] Schoenfeld BJ, Aragon AA. How much protein can the body use in a single meal for muscle-building? — https://link.springer.com/article/10.1186/s12970-018-0215-1 — (2018, review, JISSN)
[15] Aragon AA, Schoenfeld BJ. Nutrient timing revisited: is there a post-exercise anabolic window? — https://www.ncbi.nlm.nih.gov/pmc/articles/PMC3577439/ — (2013, review, JISSN)
[16] Prokopidis K et al. Effects of creatine supplementation on memory in healthy individuals: a systematic review and meta-analysis of RCTs — https://pubmed.ncbi.nlm.nih.gov/35984306/ — (2023, meta-analysis, Nutr Rev)
[17] Mah J, Pitre T. Oral magnesium supplementation for insomnia in older adults: a systematic review & meta-analysis — https://link.springer.com/article/10.1186/s12906-021-03297-z — (2021, meta-analysis, BMC Complement Med Ther)
[18] Paluch AE et al. Daily steps and all-cause mortality: a meta-analysis of 15 international cohorts — https://www.thelancet.com/journals/lanpub/article/PIIS2468-2667(21)00302-9/fulltext — (2022, pooled cohorts, Lancet Public Health)
[19] Estruch R et al. Primary prevention of cardiovascular disease with a Mediterranean diet supplemented with extra-virgin olive oil or nuts (PREDIMED, republished) — https://www.nejm.org/doi/full/10.1056/NEJMoa1800389 — (2018, RCT, NEJM)
[20] Helms ER et al. A systematic review of dietary protein during caloric restriction in resistance trained lean athletes — https://pubmed.ncbi.nlm.nih.gov/24092765/ — (2014, systematic review, IJSNEM; cited from field knowledge, DOI-resolve before publishing)
[21] Garthe I et al. Effect of two different weight-loss rates on body composition and strength and power-related performance in elite athletes — https://pubmed.ncbi.nlm.nih.gov/21558571/ — (2011, RCT, IJSNEM; cited from field knowledge)
[22] Bellisle F et al. Meal frequency and energy balance — https://pubmed.ncbi.nlm.nih.gov/9155494/ — (1997, review, Br J Nutr; cited from field knowledge)
[23] AJCN commentary series on adaptive thermogenesis (Hall; Müller & Bosy-Westphal; Martins replies) — https://ajcn.nutrition.org/article/S0002-9165(22)00892-9/fulltext — (2020–22, commentary, AJCN)
[24] Creatine supplementation for cognition: a critical perspective on promise, proof, and public perception — https://jn.nutrition.org/article/S0022-3166(25)00468-7/abstract — (2025, perspective, J Nutr)
[25] Bueno NB et al. Very-low-carbohydrate ketogenic diet v. low-fat diet for long-term weight loss: a meta-analysis of RCTs — https://pubmed.ncbi.nlm.nih.gov/23651522/ — (2013, meta-analysis, Br J Nutr)
[26] Science Media Centre expert reaction to Reynolds 2019 — https://www.sciencemediacentre.org/expert-reaction-to-series-of-systematic-reviews-and-meta-analyses-about-dietary-fibre-and-the-risk-of-non-communicable-disease/ — (2019, expert commentary)
[27] Kirwan R et al. Limitations of self-reported health status and metabolic markers among adults consuming a "carnivore diet" (letter) — https://cdn.nutrition.org/article/S2475-2991(22)00066-X/fulltext — (2022, letter, Curr Dev Nutr)
