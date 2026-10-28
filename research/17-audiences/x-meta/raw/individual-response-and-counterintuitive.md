# Raw: average vs individual response; counterintuitive findings (x-meta, worker notes)

Fetched 2026-10-28 (PubMed efetch abstracts; OpenAlex for Howard 2020 and VanEpps). Abstract-level only.
Berry 2020 and Mendes-Soares 2019 carry PubMed "ErratumIn" links (corrections, not retractions). Check the
erratum before quoting exact numbers in copy.

## Average treatment effect vs "responders"
- **Senn 2004**, BMJ 329:966. PMID 15499115. https://pubmed.ncbi.nlm.nih.gov/15499115/
  Most trials assume patients respond consistently, but this is rarely tested. If response varies at random,
  the search for "non-responder genes" is futile. Short abstract; full argument not read.
- **Atkinson & Batterham 2015**, Exp Physiol. PMID 25823596. https://pubmed.ncbi.nlm.nih.gov/25823596/
  Within-person random variation and regression to the mean can create the look of responders and
  non-responders even when everyone's true response is the same. True individual differences are shown only
  by comparing the SD of change in the intervention arm with the SD of change in the control arm.
- **Davidson et al. 2014**, Soc Personal Psychol Compass. PMID 25267928. https://pubmed.ncbi.nlm.nih.gov/25267928/
  N-of-1 (single-person, multiple crossover) trials suit behavioural treatments with mixed responses. They
  need a reversible treatment, a person who can act as their own control, and an outcome measured many
  times.
- **Shaffer et al. 2018**, Ann Behav Med. PMID 30124759. https://pubmed.ncbi.nlm.nih.gov/30124759/
  54 N-of-1 publications (1,193 participants) in health psychology. Only 36% reported enough to calculate
  how much people really differed. Promising, poorly done so far.

## Glucose personalisation (PREDICT / Weizmann) and its limits
- **Zeevi et al. 2015**, Cell. PMID 26590418. https://pubmed.ncbi.nlm.nih.gov/26590418/
  800 people, 46,898 meals on CGM. Responses to identical meals varied a lot. An algorithm using blood,
  diet, anthropometrics, activity and microbiome predicted responses, validated in 100 more. A blinded RCT
  of algorithm diets lowered post-meal glucose.
- **Mendes-Soares et al. 2019**, Am J Clin Nutr. PMID 31095300. https://pubmed.ncbi.nlm.nih.gov/31095300/
  The Israeli model predicted responses in 327 Midwestern US adults (R = 0.596) better than carbohydrate
  (0.395) or calories (0.336). Has an erratum.
- **Berry et al. 2020**, Nat Med (PREDICT 1). PMID 32528151. https://pubmed.ncbi.nlm.nih.gov/32528151/
  1,002 UK twins and adults. Between-person variation after identical meals: triglyceride CV 103%, glucose
  68%, insulin 59%. Genetics explained little (9.5% of glucose, 0.8% of triglyceride). For glucose, the meal
  itself mattered more (15.4%) than the gut microbiome (6.0%). Model r = 0.77 for glucose, 0.47 for
  triglyceride. Has an erratum.
- **Bermingham et al. 2024**, Nat Med (ZOE METHOD RCT). PMID 38714898. https://pubmed.ncbi.nlm.nih.gov/38714898/
  347 US adults, 18 weeks, personalised app vs standard USDA advice. Triglycerides fell slightly more
  (-0.13 mmol/L). LDL (co-primary) did not differ. Weight, waist, HbA1c and diet quality improved;
  glucose, insulin, BP and apoB did not. Note: industry-run (ZOE); conflicts not in abstract.
- **Kharmats et al. 2023**, Am J Clin Nutr (Personal Diet Study). PMID 37236549. https://pubmed.ncbi.nlm.nih.gov/37236549/
  156 adults with prediabetes or T2D. Personalised (glucose-algorithm) diet vs standard low-fat diet: no
  difference in glycaemic variability (P = 0.92) or HbA1c.
- **Howard et al. 2020**, Am J Clin Nutr. https://doi.org/10.1093/ajcn/nqaa198
  16 adults wore two CGMs at once (Dexcom, Abbott) for 760 meals. The two devices ranked the same person's
  meals differently (Kendall tau 0.43).
- **Hengist et al. 2025** (online 2024), Am J Clin Nutr. PMID 39755436. https://pubmed.ncbi.nlm.nih.gov/39755436/
  30 inpatients, 1,189 duplicate meals about a week apart. Same person, same meal, same CGM: r ~0.45,
  ICC 0.28 (Abbott) and 0.17 (Dexcom). Variability for the SAME meal matched variability between DIFFERENT
  meals.
  Takeaway for "test it on yourself": one CGM reading of one meal tells you little. Repeat it, or don't
  trust it.

## Exercise trainability (HERITAGE)
- **Bouchard et al. 1999**, J Appl Physiol. PMID 10484570. https://pubmed.ncbi.nlm.nih.gov/10484570/
  481 sedentary white adults from 98 families, 20 weeks of the same training. VO2max rose about 400 mL/min
  on average, ranging from little or none to >1 L/min. 2.5x more variance between families than within.
  Maximal heritability of the response was 47%.
- **Bouchard & Rankinen 2001**, Med Sci Sports Exerc. PMID 11427769. https://pubmed.ncbi.nlm.nih.gov/11427769/
  VO2max responses range from almost none to a 100% increase. Age, sex and race explained little. Baseline
  level matters for some traits (BP, submax heart rate).
  Caveat (Atkinson & Batterham): some apparent "non-response" is measurement noise. HERITAGE tested VO2max
  twice before and twice after, which reduces but does not remove this. Low responders on one measure
  can still improve on another (general point; HERITAGE-specific cross-trait data UNRESOLVED here).

## Short sleepers
- **He et al. 2009**, Science. PMID 19679812. https://pubmed.ncbi.nlm.nih.gov/19679812/
  DEC2 P385R mutation in a human short-sleep family; mice carrying it slept less.
- **Shi et al. 2019**, Neuron. PMID 31473062. https://pubmed.ncbi.nlm.nih.gov/31473062/
  A rare ADRB1 mutation in humans who need less sleep; mice carrying it slept less.
  Both are rare family mutations. How many people carry them is UNRESOLVED (not in abstracts). Most people
  who "do fine on 5 hours" are not carriers. Do not let readers self-diagnose.

## Counterintuitive findings (sources read)
- **Pontzer et al. 2016**, Curr Biol. PMID 26832439. https://pubmed.ncbi.nlm.nih.gov/26832439/
  332 adults in 5 populations (doubly labelled water). Total energy expenditure rises with activity at low
  levels, then plateaus. Exercise does not add calories burned in a straight line.
- **Sievert et al. 2019**, BMJ. PMID 30700403. https://pubmed.ncbi.nlm.nih.gov/30700403/
  13 RCTs. Eating breakfast did not help weight loss. Breakfast eaters ate about 260 kcal/day more and
  weighed 0.44 kg more. Short, low-quality trials.
- **Depner et al. 2019**, Curr Biol. PMID 30827911. https://pubmed.ncbi.nlm.nih.gov/30827911/
  Weekend catch-up sleep did not prevent loss of insulin sensitivity (9-27% lower) or after-dinner
  snacking when short sleep resumed. n = 36 young adults.
- **Vujović et al. 2022**, Cell Metab. PMID 36198293. https://pubmed.ncbi.nlm.nih.gov/36198293/
  Same food eaten later (randomised crossover, tightly controlled) raised hunger and the ghrelin:leptin
  ratio, and lowered waking energy expenditure.
- **Schoenfeld et al. 2014**, JISSN. PMID 25429252. https://pubmed.ncbi.nlm.nih.gov/25429252/
  20 women in a calorie deficit. Fasted vs fed cardio: no difference in fat loss.
- **Paluch et al. 2022**, Lancet Public Health. PMID 35247352. https://pubmed.ncbi.nlm.nih.gov/35247352/
  15 cohorts, 47,471 adults. Mortality HR 0.60 for the 2nd quartile (median 5,801 steps) vs the lowest
  (3,553). In adults 60+ the benefit levelled off at 6,000-8,000 steps. The under-60 plateau figure was
  cut off in the abstract we read: UNRESOLVED here.
- **Drake et al. 2013**, J Clin Sleep Med. PMID 24235903. https://pubmed.ncbi.nlm.nih.gov/24235903/
  400 mg caffeine even 6 h before bed disrupted sleep. 400 mg is a large dose (about 3-4 strong coffees,
  not stated in the abstract).
- **Hollands et al. 2015**, Cochrane. PMID 26368271. https://pubmed.ncbi.nlm.nih.gov/26368271/
  72 studies. Larger portions, packages and tableware increase intake (SMD 0.38; adults 0.46). Removing
  larger sizes across the whole diet could cut 144-228 kcal/day (UK estimate). Mostly US and high-risk-of-bias
  studies. (c-coping does not cover this.)
- **Robinson et al. 2014**, Am J Clin Nutr. PMID 24847856. https://pubmed.ncbi.nlm.nih.gov/24847856/
  22 studies. Eating slower lowered intake (SMD 0.45) but did NOT change hunger afterwards.
- **VanEpps, Downs & Loewenstein** (OpenAlex year 2015), J Marketing Res. https://doi.org/10.1509/jmr.14.0234
  Lunch ordered well ahead had about 100 fewer calories (about 10%) than lunch ordered at mealtime. Three
  field studies.
- **Imai et al. 2014**, J Clin Biochem Nutr. PMID 24426184. https://pubmed.ncbi.nlm.nih.gov/24426184/
  Vegetables before carbohydrates lowered post-meal glucose and insulin in Japanese adults with T2D, with
  better control over 2.5 years (the long-term part is not a randomised comparison).
- **Shukla et al. 2023**, Nutrients. PMID 37892527. https://pubmed.ncbi.nlm.nih.gov/37892527/
  45 adults with prediabetes over 16 weeks. "Carbohydrate last" counselling: within-group weight loss,
  but no between-group differences in weight, HbA1c or glucose tolerance. Acute effect is real; real-life
  long-term effect unproven.
