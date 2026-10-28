# Raw notes — 16-go-live / b-landscape-and-levers

Queen pass, 2026-10-28. One worker (this queen), ~35 fetches. Every row below was fetched and read
in this pass unless marked "via repo" (taken from an earlier verified Relish research file, not
re-fetched) or UNRESOLVED (not verified; do not cite).

Fetch method notes: pubmed.ncbi.nlm.nih.gov, pnas.org, onlinelibrary.wiley.com and pubsonline.informs.org
returned 403 or bot walls. Abstracts were read through the Europe PMC REST API
(`ebi.ac.uk/europepmc/webservices/rest/search?query=DOI:...&resultType=core`) and the Semantic Scholar
Graph API. The FTC press-release URL guessed for Noom returned 404, which led to the correction below.

---

## Q1. Prior attempts

### Noom
- Correction to the brief: the $62M was a **private class action** (Mahood v. Noom, SDNY), not an FTC
  action. Euronews, 14 Feb 2022: $56M cash + $6M subscription credits; "risk-free" trials turning into
  automatic renewals that were hard to cancel, up to eight months of non-refundable payments; Noom denied
  wrongdoing. https://www.euronews.com/2022/02/14/noom-settlement
- Hasan Merali, NBC News Think, 6 Jun 2022: the "Stop dieting" slogan sits on a daily calorie goal plus
  traffic-light colour coding, and he concludes "Noom is indeed a diet". Of 36 studies on Noom's site only
  two go past one year; one excluded people who stopped using the app; many were Noom-funded; 495 coaches
  laid off spring 2022 (citing Business Insider); $60/mo without an annual plan; coaches need not be RDs.
  https://www.nbcnews.com/think/opinion/weight-loss-app-noom-diet-pandemic-glow-fading-rcna31837
- Chin et al. 2016 Sci Rep (35,921 users, 77.9% reported weight decrease): seen only in search snippets;
  the primary paper was NOT fetched. UNRESOLVED; do not cite the 77.9% figure.

### WW / WeightWatchers
- ABC7 / AP, May 2025: Chapter 11 filed 6 May 2025; about $1.5B debt; "failed to keep pace with more
  convenient weight loss options" incl. GLP-1s; reliance on points/calorie counting cited as a weakness;
  3.3M subscribers end-2024; members down 12% in February earnings; telehealth acquisition (prescribing
  GLP-1s) did not rescue it. https://abc7.com/post/weightwatchers-files-bankruptcy/16342430/
- Search snippets (Subscription Insider etc.) give $1.15B debt cut; not fetched, so use the ABC "about
  $1.5B debt" wording.

### MyFitnessPal / calorie trackers
- Levinson, Fewell, Brosof 2017, Eating Behaviors 27:14-16, doi 10.1016/j.eatbeh.2017.08.003 (Europe PMC
  abstract): N=105 people with an eating disorder; about 75% had used MyFitnessPal; 73% of users said it
  contributed to their eating disorder; perception correlated with ED symptoms. Clinical sample, so this
  is about harm in vulnerable users, not prevalence in the general user base.
- Moody et al. 2025 Eur Eat Disord Rev doi 10.1002/erv.70006: systematic review, 27 studies on diet/fitness
  tracking and disordered eating (abstract numbers beyond n studies not captured).
- Lose It: no source fetched. UNRESOLVED.

### Zoe
- FoodNavigator, 16 Apr 2024: CEO Jonathan Wolf, "we over-expanded our team"; ~20% cost cut. Analyst
  Mariette Abrahams links it to churn: value at the start "does come at a high price point"; a lapsed
  customer said all they used it for was "recipes and logging my food". Model: ~£300 test kit + monthly app
  subscription. https://foodnavigator.com/Article/2024/04/16/zoe-staff-cuts-reflect-industry-wide-customer-churn-challenge
- Via repo (research/09-innovation-frontier/raw/personalized-nutrition-and-nutrigenomics.md): Hengist et al.
  2024 AJCN found CGM responses to identical meals were not reliably reproduced within a person.

### Lumen
- Harriet Hall, Science-Based Medicine, 27 Jul 2021: a $300 single-breath CO2 device; its "flex score" has
  "no scientific analog"; the SFSU validation supports tracking relative within-person change, not
  replacing lab RER; gives "the illusion of control over their metabolism"; no controlled weight or energy
  outcome studies planned. https://sciencebasedmedicine.org/lumens-information-is-not-so-illuminating/
- Search snippet (Today's Dietitian): all three peer-reviewed studies funded by Metaflow. Not fetched; UNRESOLVED.

### HealthifyMe / Healthify (India)
- Inc42, 23 May 2025 (Bismah Malik): HealthifyRx GLP-1 "companion programme" using Mounjaro via Tata 1mg;
  INR 48,000 for 3 months, 80,000 for 6, 1,00,000 for 12; claims "off-ramp protocols"; eligibility mainly
  on BMI and basal metabolic rate. https://inc42.com/features/ozempic-mounjaro-india-healthify-weight-loss-shift
- Via repo (research/10-business-strategy-legal/raw/market-landscape-and-positioning.md): profitable FY24
  on ₹170 crore revenue; Novo Nordisk partnership; raised $145M. Search snippets (not fetched) mention a
  Dec 2025 Novo Nordisk AI support programme and a merger with US-based Berry Street; UNRESOLVED.

### Fittr, Cult.fit
- Via repo (same market-landscape file, citing Storyboard18 2025): Cult.fit raised $666M, Fittr $20M; both
  app-plus-coach, neither an evidence-graded publisher, neither targets the diaspora. Nothing fetched this
  pass on their retention or harms. UNRESOLVED beyond funding.

### Precision Nutrition
- Via repo (research/03 coaching-business-models.md and research/10 market file): PN Coaching ~$997/12 months
  in fixed cohorts; ProCoach software $99-199/mo per coach; revenue mainly from certifying coaches
  (B2B funnel), content used as lead magnet.

### Examine.com
- Via repo (research/04 competitive-content-audit.md, research/10 market file): 100% membership revenue,
  no ads, supplement sales or sponsors, staff contractually COI-free, A-F evidence grades, "over 15,000
  paying subscribers"; Examine+ cut from $29 to $19/mo betting lower price would cut churn. Weakness: cold
  and supplement-centred.

### Headspace / Calm (behaviour-change content)
- Behavioral Health Business, 20 Nov 2024: Headspace cut 13% of staff, moved staff therapists to a contract
  "flex network" from 15 Mar 2025; CEO Tom Pickett: costs and revenue out of alignment. No subscriber or
  retention figures. https://bhbusiness.com/2024/11/20/headspace-axes-13-of-workforce-transition-therapist-network-to-part-time-and-contract-roles/
- Search snippets: a 2023 round cut 15% (181 people). Not fetched; UNRESOLVED. Calm: nothing fetched; UNRESOLVED.

### Meal planners (Mealime, Eat This Much, Plan to Eat), recipe sites (BBC Good Food, Budget Bytes),
### NutritionFacts.org, intuitive-eating apps
- Nothing fetched this pass. No business, retention or harm claims made about them. UNRESOLVED.
  (Relevant evidence for the meal-planning category itself: Ducrot 2017 below.)

### App attrition (cross-cutting)
- Meyerowitz-Katz et al. 2020, JMIR 22(9):e20283, PMC7556375 (fetched): 17 studies; pooled dropout 43%
  (95% CI 29-57), I² >99%; RCTs 40%, observational 49% (CIs overlap). Engagement higher with access to
  health professionals and self-management skill building. Note: an earlier preprint said 47%; cite 43%.

---

## Q2. Blockers to starting

- IFIC 2024 Food & Health Survey (3,000 US adults 18-80, fielded March 2024; ific.org page fetched for
  method only). NutritionInsight write-up (fetched): taste 85%, price 76%, health 62% as drivers; nine in
  ten noticed higher prices; lower-income people more likely to report less healthy intake; trust in
  social-media nutrition content 59% Boomers to 76% Gen Z.
  https://ific.org/research/2024-food-health-survey/ ;
  https://www.nutritioninsight.com/news/Taste-and-prices-drive-consumer-choices-as-confidence-in-US-food-safety-dips-reveals-survey.html
  Convenience 61% → 57% appeared only in a search snippet; UNRESOLVED.
- Instacart / SurveyMonkey, 1,011 US adults, fielded 11 Sep 2025 (commercial, unweighted): biggest barriers
  to cooking at home are lack of time 20%, after-work exhaustion 19%, lack of skill 7%; ages 30-44 cite
  picky eaters in the household 15%. https://company.instacart.com/ideas/cooking-at-home-survey
- Lucas, Murray, Kinra 2013, J Obes 2013:827674, PMC3588185 (fetched): 10 qualitative studies, 377 UK
  South Asian adults. Themes: hospitality as obligation (refusing food risks offence); women carry cooking
  and receive elders' unsolicited advice; men rely on women to cook; Western food seen as "bland" and
  "unpalatable"; larger body read as health/status; fatalism; elder and peer advice outweighing clinicians;
  "diet" misunderstood. Suggestion in the review: adapt traditional recipes rather than abandon them.
- Jabs & Devine 2006, Appetite 47(2):196-204, doi 10.1016/j.appet.2006.02.014 (abstract): time scarcity linked
  to less home food preparation, more fast/convenience food, fewer family meals.
- Hanson & Connor 2014, AJCN 100(2):684-692, doi 10.3945/ajcn.114.084525 (abstract): food-insecure adults
  ate fewer vegetables, fruit and dairy; 50/170 adult associations adverse.
- Hill et al. 2022, Health Psychol Rev 16(2):280-304, doi 10.1080/17437199.2021.1923406 (abstract): 54 studies,
  N=119,820; stress raised unhealthy intake (g=0.116), lowered healthy intake (g=-0.111).
- Decision fatigue / "no plan for tonight": no survey stat found. UNRESOLVED (Instacart page has none).
- Shame: no quantitative source fetched this pass. UNRESOLVED; Relish's rescue shelf is built on
  research/14-off-the-rails, which should be the citation source.

---

## Q3. Levers

- Hollands et al. 2015 Cochrane CD011045.pub2, PMC4579823 (abstract via Europe PMC): 72 studies; larger
  portion/package/tableware raises consumption SMD 0.38 (0.29-0.46), moderate quality; adults SMD 0.46;
  projected 144-228 kcal/day reduction if larger-portion exposure removed across the diet (a projection).
  "people consistently consume more food and drink when offered larger-sized portions".
  FLAG: published 2015, before the Wansink retractions; its included studies have not been checked against
  the do-not-cite list in this pass. Check the included-studies list before citing; prefer a post-2018
  re-analysis if one exists (UNRESOLVED).
- Mertens et al. 2022 PNAS 119(1):e2107346118 (abstract via Europe PMC): >200 studies, >450 effect sizes,
  ~2.15M people; d=0.45 overall; structural ("decision structure") nudges beat description and
  reinforcement nudges; food choices respond most (up to 2.5x other domains); moderate publication bias.
- Maier et al. 2022 PNAS 119(31):e2200300119, PMC9351501 (fetched): after bias correction, overall 0.04
  [0.00, 0.14]; food domain unadjusted 0.66 → corrected 0.02 [-0.09, 0.32] (BF01=5.16, favours null) or 0.27
  [0.00, 0.64] on most precise estimates ("indecisive"). Heterogeneity means some nudges may still work.
- Cadario & Chandon 2020 (online 2018) Marketing Science, doi 10.1287/mksc.2018.1128 (Semantic Scholar
  record): effectiveness rises as nudges move from cognition to affect to behaviour. Numbers not captured
  (publisher blocks abstract). Effect sizes UNRESOLVED.
- Al Khatib et al. 2017 EJCN 71(5):614-624, doi 10.1038/ejcn.2016.201 (abstract via Europe PMC): 11 studies
  (n=172) meta-analysed; partial sleep deprivation raised intake +385 kcal/day (252-517); no change in
  energy expenditure.
- Tasali et al. 2022 JAMA Intern Med 182(4):365-374, doi 10.1001/jamainternmed.2021.8098: RCT n=80 adults
  with overweight sleeping <6.5 h; sleep +~1.2 h/night; energy intake -270 kcal/day (-393 to -147), in
  free-living settings.
- Lally et al. 2010 Eur J Soc Psychol, doi 10.1002/ejsp.674 (primary blocked; BPS Research Digest fetched):
  96 recruited, 82 completed 84 days; average 66 days to maximum automaticity, range 18 to a predicted 254;
  one missed day had little effect, many missed repeats lowered the plateau.
  https://bps.org.uk/research-digest/how-form-habit
- Gardner, Lally, Wardle 2012 BJGP 62(605):664-666, PMC3505409 (fetched): habit = cue-triggered automatic
  action; context-dependent repetition; habits persist when motivation fades; "10 top tips" leaflet trial
  2 kg vs 0.4 kg at 8 weeks; tell patients to expect about 10 weeks; the 21-day claim is anecdotal.
- More et al. 2025 Appl Psychol Health Well-Being 17(1):e12649, doi 10.1111/aphw.12649 (abstract via Europe
  PMC): RCT n=198; simple planning intervention built stronger vegetable-shopping habits at 6 months,
  especially in people with weak baseline habits.
- Ducrot et al. 2017 IJBNPA 14:12, doi 10.1186/s12966-017-0461-7 (abstract): n=40,554 French adults; 57% plan
  meals at least sometimes; planners had higher diet quality (OR 1.13) and variety (OR 1.25), lower obesity
  odds (women OR 0.79, men 0.81). Cross-sectional.
- Hasan et al. 2019 BMC Nutr 5:29, PMC7050805 (abstract): 30 studies (6 RCTs), 7,381 people; cooking classes
  improved attitudes, self-efficacy and dietary intake but not BMI, BP or LDL.
- Stahacz et al. 2024 Public Health Nutr doi 10.1017/s1368980024001769: 9 studies on food aid for families;
  numbers beyond inclusion count not captured.
- Social support: only a 2025 protocol found (Mangkalard et al., JMIR Res Protoc e81735, doi 10.2196/81735);
  no pooled effect yet. Quantitative effect UNRESOLVED; qualitative evidence from Lucas 2013.
- Schüz et al. 2021 Front Public Health doi 10.3389/fpubh.2021.668998: 19 nudge field studies, 46 equity
  comparisons; cognitive (information) nudges more often favoured the less disadvantaged (12/38);
  behavioural nudges favoured the more disadvantaged in 2/4. Relevant to who a Relish nudge helps.

## Article coverage scan (Grep over src/articles/content/*.json, 146 files)
- sleep mentioned in 42 files; tagged-led piece: after-a-bad-night (tags sleep, cravings, caffeine, rescue).
- stress: after-the-bad-day, crunch-week-three-night-pot, finals-season.
- habit / missed day: dont-wait-for-monday, one-missed-day, back-on-track, three-months-later, the-walk-after.
- planning / batch: sunday-pot (cites Ducrot 2017), crunch-week-three-night-pot, kal-ka-khana-remix,
  one-pot-three-plates, plan-died-monday.
- shopping / stocking: cart-not-aisle, budget-desi-week, farmers-market-season, snowed-in-pantry,
  nothing-in-the-fridge, fridge-clock.
- food insecurity: last-week-of-the-month, budget-desi-week, low-spoon-kitchen, move-in-day, new-country-plate.
- cooking skill: first-time-cook, microwave-only-week, too-hot-to-cook (no file uses the phrase "cooking skill").
- household / family: his-plate-too, in-laws-kitchen, aunty-comments, no-aunty-im-full, mehmaan-aa-gaye,
  diabetes-family-kitchen, feed-the-feeder, toddler-table.
- portion / plate: mentioned in 33 files, but no article is about portion/plate/bowl size as a lever.
- environment design (what is visible, on the counter, default): scattered mentions; no dedicated article.
