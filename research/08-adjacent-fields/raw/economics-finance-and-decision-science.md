---
title: What economics, personal finance and decision science teach a nutrition site — pre-commitment, index-fund diets, diversity, compounding, calibration, cost-per-nutrient
queen: 08-adjacent-fields
worker: econ-decision
date: 2026-09-23
topic_tags: [behavioral-economics, save-more-tomorrow, nudge-ethics, index-funds, diversification, compounding, calibration, forecasting, cost-per-nutrient]
meta_level: triple-meta
relish_relevance: high
confidence: high
sources_count: 14
---

## Summary (5 sentences max)
Personal finance solved "how do you get people to do the boring right thing for decades" earlier and more rigorously than nutrition did, and the two fields share the same enemy: clever-looking strategies that underperform a dull default. Save More Tomorrow shows pre-commitment to *future* changes with automatic escalation lifts savings rates from 3.5% to 13.6%; the same mechanism can schedule diet changes. SPIVA data (about 90% of active large-cap funds trail the index over 15 years) gives Relish a rigorous, non-moralising frame for "boring whole foods beat clever diets". Decision science supplies two tools Relish's evidence pips currently lack: a transparency test for nudges (Hansen & Jespersen) and calibration scoring (Tetlock/Brier) that would make "we're honest when evidence is mixed" measurable. Compounding is where nutrition sites most often lie — the 3,500-kcal rule overstates long-run weight loss roughly five-fold — so Relish should use the Hall model instead.

## Key findings (bulleted, each with an inline source [n])
- **Save More Tomorrow (Thaler & Benartzi 2004, JPE)**: employees commit *now* to raising contributions at each *future* pay rise; at the first company, savers went from 3.5% to 13.6% of income over four raises; the design works by exploiting inertia, avoiding present loss, and making the change automatic [1][2].
- **Temptation bundling (Milkman, Minson & Volpp 2014, Management Science)**: pairing a "want" (audiobook) with a "should" (gym) raised gym visits 51% over the control in a 9-week field study [3].
- **Commitment contracts (stickK)**: users who staked money were ~60 percentage points more likely to *report* success; note self-report and selection bias; monetary deposits are associated with better weight-loss outcomes in online contracts [4][5].
- **Hansen & Jespersen (2013)** classify nudges on two axes — automatic vs reflective thinking, transparent vs non-transparent — and argue non-transparent nudges that work outside awareness are manipulation and threaten autonomy [6]. This gives a one-question ethics filter.
- **SPIVA (year-end 2024)**: 89.5% of actively managed US large-cap funds underperformed the S&P 500 over 15 years; underperformance rises with horizon [7]. The mechanism is fees plus churn — "diet churn" (switching plans) plausibly has the same cost structure.
- **American Gut (McDonald et al. 2018, mSystems)**: people eating >30 plant types/week (n=41) had more diverse gut microbiomes than those eating ≤10 (n=44); 15,096 samples overall; cross-sectional, self-reported, citizen-science — a hypothesis, not a target with outcome evidence [8].
- **Hall et al. 2011 (Lancet)**: bodyweight responds to a permanent intake change with a half-time of about a year; the 3,500-kcal-per-pound rule predicts ~20 lb loss in 5 years from a 40 kcal/day cut where the validated model predicts ~4 lb; a panel recommended the rule no longer be used; rule of thumb: every permanent 10 kcal/day change → ~1 lb eventual change [9].
- **Superforecasting (Tetlock, Good Judgment Project)**: superforecasters' Brier scores averaged 0.166 vs 0.259 for regular forecasters; calibration training with feedback improved accuracy; calibration means "things you call 70% happen 70% of the time" [10].
- **Cost per nutrient (Drewnowski)**: nutrient-dense foods cost more per calorie; the top nutrient-density quintile rose 34.8% in price over 4 years vs 19.9% for the bottom; beans and potatoes give the most nutrients per penny among vegetables; NRF9.3 is the standard density index [11][12].
- **USDA Thrifty Food Plan (2021 re-evaluation)**: ~$683/month for a reference family of four (~$157/week) at the time of the re-evaluation, a 21% increase in SNAP benefits; monthly cost tables are published by age-sex group [13][14].

## What Relish should do with this (concrete: feature, article, data, policy, or process)
1. **"Eat Better Tomorrow" feature spec.** User picks one change (e.g. "add a serving of legumes at dinner"), a *start date next week*, and an *escalation schedule* (every 4 weeks, one more serving/day or one more meal/week, up to a cap they set). Confirmation email on the day before each escalation with one-tap "keep / hold / stop". No penalties, no money at stake. Type: feature. Effort M (needs auth + email). Needs from Amit: **email provider account**; decision on backend.
2. **Nudge ethics filter (policy)**: every nudge must be *transparent* on Hansen–Jespersen's axis — the user can see what it is and why; automatic-non-transparent nudges (hidden defaults, choice-architecture tricks) are prohibited. Publish the filter. Type: policy. Effort S. Needs from Amit: decision.
3. **"Index-fund eating" article + track philosophy.** Use SPIVA as the analogy: the default (whole foods, adequate protein, mostly plants, enough sleep) is the index; named diets are active funds; churn is the fee. Explicitly state the analogy's limits (food is not a market; some people have medical reasons to "go active"). Type: content. Effort S. Needs from Amit: nothing.
4. **Dietary diversity counter, honestly labelled.** A "plants this week" tally (optional, coaching tier) with the pip rating shown *on the feature itself*: "Evidence: 2/5 — one cross-sectional study; we think it's a cheap, low-risk bet." Type: feature. Effort S. Needs from Amit: nothing.
5. **Replace any 3,500-kcal arithmetic with the Hall model.** Embed the NIH Body Weight Planner logic (or link to it) and state the 10 kcal/day ≈ 1 lb eventual rule; add a "half-life is about a year" line to every weight article. Type: content + tool. Effort S. Needs from Amit: nothing (NIDDK planner is public).
6. **Calibrated evidence pips — a calibration ledger.** For each rated claim, record a probability ("we're 80% confident this holds up in 5 years") in a public ledger; at each annual review, mark claims resolved/revised; publish a Brier score for Relish. Start with the 5 diet ratings and the myth cards. Type: data + policy. Effort M. Needs from Amit: decision (this is a reputational commitment); persona Dr. Lin Wei "owns" it.
7. **Cost-per-nutrient table, South Asian pantry first.** Compute protein/fibre/iron per dollar for dal (toor, moong, masoor, chana), rice, atta, paneer, eggs, tinned fish, oats, peanuts, frozen vegetables using USDA FoodData Central and local prices; publish with a date and a price source; refresh quarterly. Type: data + content. Effort M. Needs from Amit: a decision on price source (manual Boston-area basket vs. an API such as a grocery price feed — **API key** if the latter).

## Adjacent-field connections (what other domain does this touch?)
- Game design: pre-commitment with self-set escalation is the ethical replacement for streaks.
- Law: calibrated pips are numeric standards of proof; "clear and convincing" ≈ ≥75%.
- Anthropology: fixed-calendar fasts are commitment devices with a social enforcement layer.
- Safety science: nudge caps are alert-fatigue policy.
- Agriculture/food-systems (not covered): price volatility of nutrient-dense foods — flagged to the king.

## Open questions / what we could not verify
- No RCT of a Save-More-Tomorrow-style escalating diet commitment was found; proposal 1 is a hypothesis with strong analogical support only.
- stickK effect sizes come from company-affiliated research and self-report; independent replication unclear.
- The "30 plants" finding has no outcome (disease) endpoint; treat as hypothesis-generating.
- Current-year Thrifty Food Plan figures change monthly; the $683/month figure is the 2021 re-evaluation anchor, not today's number.

## Sources
[1] Thaler & Benartzi — "Save More Tomorrow: Using Behavioral Economics to Increase Employee Saving", JPE 112(S1) — https://www.journals.uchicago.edu/doi/abs/10.1086/380085 — (2004, field study)
[2] CLEAR (US DOL) summary of Thaler & Benartzi 2004 — https://clear.dol.gov/study/save-more-tomorrow%E2%84%A2-using-behavioral-economics-increase-employee-saving-thaler-benartzi-2004 — (evidence review)
[3] Milkman, Minson & Volpp — "Holding the Hunger Games Hostage at the Gym: An Evaluation of Temptation Bundling", Management Science — https://pubsonline.informs.org/doi/10.1287/mnsc.2013.1784 — (2014, field experiment)
[4] stickK — About (Karlan & Ayres) — https://www.stickk.com/aboutus — (company page)
[5] "Association Between Monetary Deposits and Weight Loss in Online Commitment Contracts" — https://pmc.ncbi.nlm.nih.gov/articles/PMC5316505/ — (2017, observational)
[6] Hansen & Jespersen — "Nudge and the Manipulation of Choice", European Journal of Risk Regulation 4(1) — https://papers.ssrn.com/sol3/papers.cfm?abstract_id=2555337 — (2013, framework paper)
[7] S&P Dow Jones Indices — SPIVA U.S. Scorecard Year-End 2024 — https://www.spglobal.com/spdji/en/documents/spiva/spiva-us-year-end-2024.pdf — (2025, industry data)
[8] McDonald et al. — "American Gut: an Open Platform for Citizen Science Microbiome Research", mSystems 3(3) — UCSD summary https://today.ucsd.edu/story/whats-in-your-gut — (2018, cross-sectional)
[9] Hall et al. — "Quantification of the effect of energy imbalance on bodyweight", Lancet 378:826-37 — https://pubmed.ncbi.nlm.nih.gov/21872751/ — (2011, modelling)
[10] AI Impacts — "Evidence on good forecasting practices from the Good Judgment Project" (Brier scores, calibration training) — https://aiimpacts.org/evidence-on-good-forecasting-practices-from-the-good-judgment-project/ — (review of GJP results)
[11] Drewnowski — "The Nutrient Rich Foods Index helps to identify healthy, affordable foods", AJCN 91:1095S — https://www.researchgate.net/publication/41562113 — (2010, methods)
[12] Drewnowski & Rehm — "Vegetable Cost Metrics Show That Potatoes and Beans Provide Most Nutrients Per Penny", PLOS One — https://journals.plos.org/plosone/article?id=10.1371%2Fjournal.pone.0063277 — (2013, analysis)
[13] USDA FNS — Thrifty Food Plan, 2021 (FNS-916) — https://www.dpbh.nv.gov/siteassets/programs/ofs/gcfs-meetings/2022/Thrifty_Food_Plan_2021.pdf — (2021, government report)
[14] USDA FNS — USDA Food Plans: Cost of Food Reports — https://www.fns.usda.gov/cnpp/usda-food-plans-cost-food-reports — (monthly data)
