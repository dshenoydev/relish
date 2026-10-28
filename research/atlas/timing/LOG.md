# Queen Timing: LOG

Queen Timing wrote `src/atlas/data/timing.json` (PROTOCOL-4, File 3) on 2026-09-27. The file has
13 sections, an `ayurvedaIntro`, 14 Ayurveda claims and 67 refs. Every ref carries `authors` and
`expertise`. `node scripts/atlas/validate.mjs` reports 0 errors and 0 warnings, and the JSON parses.
A build script checked word limits (title 10, skim 35, body 130, rule 20, why 35, tryThis 40,
claim 25, science 50, intro 80) and linted for banned words and moral food words.

## Method
- PubMed through NCBI E-utilities: esearch, then esummary, then efetch of the abstract text.
  Every PubMed-indexed ref links to its PubMed page. Every number in the file was read in an
  abstract or in PMC full text.
- Full text via WebFetch was used for three things:
  - ACG GERD guideline (PMC8754510). Recommendation 2 is "avoid meals within 2-3 hr of bedtime",
    a conditional recommendation on low-level evidence.
  - Shukla 2015 food-order letter (PMC4876745): 11 people, a 628 kcal meal, -28.6% glucose at
    30 min and -36.7% at 60 min, insulin -49.6% at 60 min.
  - PREDICT snack paper (PMC10799113), to settle which way the late-snack result points (below).
- Web pages fetched:
  - The Berbesque 2016 abstract on the UNLV repository. The Elsevier page is paywalled.
  - NIDDK gastroparesis diet, NCCIH Ayurveda, ANAD helpline, and The Conversation (Richardson &
    Ma 2025).
  - Ayurveda practitioner pages: Charak Samhita online (Jamnagar), California College of Ayurveda
    (Halpern), Maharishi Ayurveda, Banyan Botanicals (Riordan), Easy Ayurveda (Dr J V Hebbar,
    MD Ayu), Wikipedia "Shatapawali".
- Built on the verified chrononutrition raw file (`research/09-innovation-frontier/raw/`).
  Morris 2015, Garaulet 2022, Sievert 2019 and Gupta 2017 were re-fetched from PubMed rather than
  copied.
- Do-not-cite list checked: no Wansink, no Tian 2018, no Storhaug. Several Wansink meal and
  portion papers would have fit "snacking"; none was used.

## Findings by section
1. **what-is-a-snack** (moderate):
   - Hess 2016 found no agreed definition of a snack.
   - PREDICT (n=854): 95% snacked, 2.28 snacks a day, 24% of energy. Snack frequency was not
     associated with blood markers. Snack quality was, weakly, and the association lost
     significance after multiple-testing correction.
   - Tan & Mattes 2013: 43 g almonds a day as a snack cut hunger, and intake elsewhere
     compensated.
2. **designed-to-snack** (weak):
   - Berbesque 2016: 2,405 kcal eaten per foray, about 90% of daily energy expenditure, 85% of it
     honey.
   - Marlowe 2014: honey is the Hadza favourite food.
   - Smits 2017: the gut microbiome cycles with the seasons.
   - Pontzer 2012: Hadza daily energy expenditure is about the same as Westerners'.
   - Graded weak on purpose. The evolutionary argument is untestable as advice.
3. **meal-frequency-metabolism** (strong for "no metabolic advantage"):
   - Ohkawara 2013: in a calorimeter, 3 vs 6 meals gave the same energy use and fat oxidation;
     6 meals raised hunger.
   - Cameron 2010: no difference in weight loss.
   - Schoenfeld 2015: the apparent benefit depends on a single study.
4. **two-meals-or-six** (moderate):
   - Kahleova 2014 (T2D, 2 vs 6 meals): -3.7 vs -2.3 kg.
   - Kahleova 2017 (AHS-2 cohort): observational.
   - NIDDK advises 5-6 small meals for gastroparesis.
   - Leidy 2011 found no hunger difference between 3 and 6 meals; Ohkawara found more hunger on 6.
   - Carries the ANAD refer-out line.
5. **protein-spread** (moderate):
   - Mamerow 2014: even spread gave +25% muscle protein synthesis (n=8).
   - Areta 2013: 4 x 20 g beat both 8 x 10 g and 2 x 40 g.
   - Kim 2015 (older adults): the total mattered, the pattern did not.
   - Trommelen 2023: 100 g protein gives an anabolic response lasting >12 h, so there is no
     30 g ceiling.
   - ISSN 2017: 0.25 g/kg or 20-40 g per meal, every 3-4 h.
6. **biggest-breakfast** (moderate):
   - Jakubowicz 2013 found a benefit; Ruddick-Collins 2022 (Big Breakfast Study) found only
     lower hunger.
   - Sievert 2019 (BMJ): assigned breakfast added 260 kcal a day and 0.44 kg.
7. **spacing-lunch-dinner** (weak):
   - Abell 2008: normal emptying leaves <10% of the meal retained at 4 h.
   - Leidy 2011: eating every 5 h vs every 2 h made no difference.
   - The 5-6 h figure from the Kahleova 2017 authors is their inference and is labelled as such.
   - Gupta 2017 gives the Indian pattern: >30% of calories in the evening and late night.
8. **late-eating** (moderate):
   - Vujović 2022: late eating raised hunger and the ghrelin:leptin ratio and lowered waking
     energy expenditure.
   - Morris 2015: glucose after a meal is 17% higher at 8 pm than at 8 am.
   - McHill 2017: timing relative to melatonin tracked body fat; clock time did not.
9. **last-bite-before-bed** (moderate):
   - ACG 2022: conditional recommendation, low evidence.
   - Fujiwara 2005: OR 7.45 for a dinner-to-bed gap under 3 h.
   - Garaulet 2022: 8.3% higher glucose.
   - Chung 2020: OR 1.61 for night waking; sleep-onset latency not significant.
10. **sugar-timing-next-day** (moderate):
    - Mantantzis 2019: no "sugar rush". Fatigue rose and alertness fell in the first hour.
    - Wolever 1988: second-meal effect.
    - Diaz-Rizzolo 2025: glucose after the last meal tracked the next day's fasting glucose in
      dysglycaemia.
    - St-Onge 2016: sugar associated with arousals during sleep.
    - "Next-day crash" is framed as unproven.
11. **first-food-of-the-day** (moderate):
    - Morris 2015 on the morning advantage.
    - Shukla 2015 on food order.
    - Jakubowicz 2012 is flagged: its effects are unusually large and unreplicated.
12. **ice-cream-before-bed** (weak): no direct study exists. Built from Kinsey & Ormsbee 2015
    (~150 kcal bedtime snacks), PREDICT late snacking, ACG and St-Onge.
13. **your-own-rhythm**: carries the core message and a one-change, two-week self-test.

## Ayurveda investigation
- **Framing.** The doshas and prakriti are stated plainly to be unvalidated constructs. The claims
  are tested one by one, and the tone stays respectful.
- **Verdicts:** 3 supported (warm or cooked food, chewing, walking after meals), 6 partly,
  4 untested, 1 unsupported (prakriti as a reliable predictor).
- **Prakriti evidence.** Reliability varies widely:
  - Rotti 2014: physician vs software kappa 0.77, n=3,416 screened.
  - Kessler 2019: four experts reached kappa 0-0.4 on prakriti and agni.
  - Bhargav 2021: ICC 0.44-0.62.
  - Govindaraj 2015 (52 SNPs, PGM1), Prasher 2008 (expression and biochemistry) and Chauhan 2018
    (microbiome) report associations, all from Indian consortia linked to the same programmes.
    None is an independent replication or a prospective test of dietary outcomes.
  - No study assigned meal frequency by prakriti. Govindaraj 2015 and Rotti 2014 were checked
    specifically, as the brief asked.
- **The claims come from two kinds of source.** Classical-text claims (warm food, fat, after
  digestion, calm place, pace) cite the Charak Samhita online translation, Vimana Sthana 1/25.
  Popular-practice claims (noon main meal, iced water, fruit alone, dosha meal counts, ginger with
  salt) cite practitioner or company pages, typed `news` or `book` so the UI shows them as
  background, not evidence.
- **Finding: the fruit-alone rule is modern.** Dr Hebbar (MD Ayu) notes that Charaka lists fruits
  among meal foods. The verdict is "untested" rather than "unsupported" because no study of the
  claim was found either way.
- **The NCCIH page (updated 2019) does not mention doshas.** It says few well-designed trials
  support Ayurvedic approaches and warns about heavy metals in some preparations. It is used as
  background on the prakriti claim. Heavy metals are out of scope for this file, so they are not
  added.

## Rejected or not used
- Jakubowicz 2012 "cake for breakfast": the popular story that the breakfast included dessert is
  not in the abstract, so it was not claimed.
- Ice cream's glycaemic index and "fat slows its sugar": no fetched source, so both were dropped.
- "Fermentation happens in the colon, not the stomach": true in general, but no fetched source,
  so it was dropped.
- Hypoglycaemia risk from skipping meals on insulin or sulfonylureas: kept only as a
  "talk to your clinician" rule, with no numbers.
- Fairburn 2003 (CBT-E): the abstract does not mention "regular eating", so it was not cited.
- ACG gastroparesis guideline full text would not load, so the NIDDK patient page was used.
- ISSN full text is behind a captcha, so the PubMed abstract was used. It carries all the numbers
  cited.
- Heated honey (viruddha) and "eat to three-quarters full": no scientific source was fetched, so
  both were left out.

## Open questions
- Should Jakubowicz 2013 and 2012 be down-weighted further? Both come from one group and report
  effect sizes larger than later controlled trials.
- MTNR1B G-allele frequency in South Asians was not verified, so no percentage was given.
- No RCT of meal timing in Indian adults was found. The Gupta 2017 pattern data is the only
  India-specific source.

## Serendipity
- **"Eat first, share later."** Hadza men eat most of a day's energy, mostly honey, before they
  get back to camp. Snacking on the go may be the oldest human eating pattern of all, and the
  snack is honey. It is in `designed-to-snack`.
- **Ice-cold water cut the next meal by 19%** (Fujihira 2020). Ayurveda's "iced water dampens
  agni" matches the measured slowing of the stomach, but the consequence is less eating, not
  harm. It is in `no-iced-water`.
- **Shatapavali.** The Marathi custom of 100 steps after a meal lines up with Reynolds 2016: a
  10-minute walk after each meal beat one daily 30-minute walk for glucose, with the biggest gain
  after dinner. It is the cleanest "tradition meets RCT" match in the file.
