# 17-audiences / m — Drugs and food: what the pill does, what the plate does

Queen file, 2026-10-28. Raw files in `raw/`. All numbers below come from abstracts or curated database
records fetched and read this session (PubMed E-utilities + ChEMBL REST). Anything not verified is marked
UNRESOLVED. No supplements are recommended. Plant sterols, whey and fish oil show up only as
mechanism evidence, and each is flagged where it appears.

## Summary
For conditions that diet can prevent or delay, the drug and the diet usually push on the same output
(glucose, LDL, blood pressure, urate, liver fat). They rarely act on the same molecule. Drugs hit one
named target: HMG-CoA reductase, NPC1L1, ACE, the NaCl cotransporter, SGLT2, the GLP-1 receptor,
xanthine oxidase, the proton pump, THR-beta, FPP synthase. Food works through weight, sodium/potassium
balance, fibre and sterols in the gut, and meal timing. Head-to-head trials show diet can match a drug
over the short term:
- Lifestyle beat metformin in DPP (58% vs 31%) and equalled it in the Indian IDPP.
- A controlled Portfolio diet matched lovastatin over one month (-28.6% vs -30.9% LDL).
- Low-sodium DASH dropped systolic pressure by 11.5 mmHg in people with hypertension.

Over the long term and in real life the effect shrinks:
- In the 15-year DPP follow-up, diabetes incidence converged (55% lifestyle, 56% metformin, 62% placebo).
- Advice-based Portfolio gave about 13% LDL lowering, not 29%.

Only the drugs have hard-outcome evidence in high-risk people (EMPA-REG, CTT, BPLTTC, FIT,
IMPROVE-IT), with one exception: the salt substitute in SSaSS, which cut stroke, cardiovascular events
and death. The Relish frame that follows from this: "food first where the evidence allows, food as well
where it does not, and your doctor wins."

## Already covered
Check these before writing anything new. Extend them; do not repeat them.
- `prediabetes-first-steps`: already cites DPP 2002 (58%/31%), IDPP-1 (Ramachandran 2006) and
  metformin. New ground here: the 15-year DPPOS convergence, DiRECT's dose-response, and the molecular
  contrast.
- `diabetes-family-kitchen`: DPP mention. `glp1-companion`: STEP-1 and eating on a GLP-1. Link to it;
  do not re-explain GLP-1.
- `heart-in-a-desi-kitchen`: DASH 1997, DASH-Sodium 2001, Portfolio (2018 review), statin mention.
  New ground: the Portfolio vs lovastatin head-to-head, real-world 2011 numbers, CTT per-mmol, MR
  timing, NPC1L1/ezetimibe, SSaSS outcomes.
- `fatty-liver`: Vilar-Gomez 2015 (5%/10% weight-loss bands). New ground: the resmetirom parallel.
- `menopause-bones`: calcium, vitamin D, strength, protein. New ground: FIT vs Bolland (drug fracture
  evidence vs no dietary-calcium fracture evidence) and LIFTMOR.
- `thyroid-myths`: medication timing. Not extended here.
- `after-the-bad-day`: cites SMILES. Check its wording against the Molendijk 2018 critique.
- Atlas `src/atlas/data/cases.json`: `metformin` (B12), `proton-pump-inhibitors`, `pernicious-anaemia`,
  `hookworm`, `h-pylori`, `coeliac-disease`, `chronic-kidney-disease`. Link these for the
  safety/"find the cause" lines rather than duplicating them.
- Not yet in the library: gout, reflux/GERD, iron deficiency treatment, depression and diet as its own
  piece, and a cross-condition "drug vs diet" article.

## Drug vs diet map

| Condition | Drug & molecular target | Diet lever & mechanism | Trial evidence (how recorded) | Where diet falls short | Sources |
|---|---|---|---|---|---|
| Prediabetes → T2D | Metformin: mitochondrial complex I / mGPD inhibitor (ChEMBL); full mechanism "still not fully understood" | ≥7% weight loss + 150 min/week activity: less liver fat, better insulin sensitivity | RCT DPP: -58% lifestyle vs -31% metformin (2.8 y). RCT IDPP (Asian Indian): -28.5% vs -26.4%, no gain combined. DPPOS 15 y: -27% vs -18%, incidence converges | Effects fade over 15 y; no overall microvascular difference | diabetes raw [1][2][3][7][10] |
| Established T2D | GLP-1 receptor agonist (semaglutide); SGLT2 inhibitor (empagliflozin) | Large weight loss (DiRECT); protein/fibre preloads raise GLP-1; less refined carbohydrate means less glucose in | Cluster RCT DiRECT: 46% remission vs 4% (formula diet). RCT STEP-1: -14.9% vs -2.4% weight. Crossover whey: GLP-1 up 298%, glucose -28% (n=15). RCT EMPA-REG: CV death 3.7% vs 5.9% | Food incretin effect is single-meal and small-n. No diet trial shows SGLT2-like heart-failure/kidney benefit. No low-carb vs SGLT2i head-to-head (UNRESOLVED) | diabetes raw [4][5][6][8][9][11] |
| High LDL | Statin: HMG-CoA reductase. Ezetimibe: NPC1L1 | Portfolio: sterols, viscous fibre, soy, almonds (less absorption/reabsorption, less saturated fat). Sterols 0.6–3.3 g/d (fortified, so mechanism only) | RCT 2003: Portfolio -28.6% vs lovastatin -30.9% (1 mo, n=46). RCT 2011: -13% real-world (6 mo). IPD meta CTT: RR 0.78 per mmol/L. MR: 54.5% lower CHD per mmol/L lifelong. RCT IMPROVE-IT: HR 0.936 | Real-world diet ≈13% vs statin ≈30%+; high-risk or familial cases need drugs | ldl-bp raw [1]–[7][11] |
| Hypertension | ACE inhibitor (lisinopril); thiazide: NaCl cotransporter (HCTZ) | DASH (fruit, veg, low-fat dairy); sodium cut; KCl salt substitute | RCT feeding DASH-Sodium: -11.5 mmHg (hypertensive). IPD meta BPLTTC: HR ~0.90 per 5 mmHg (drugs). Cluster RCT SSaSS: stroke RR 0.86, death 0.88 | DASH-Sodium was 30-day feeding with no outcomes. Salt substitute needs a kidney/potassium-drug check | ldl-bp raw [8]–[11] |
| Gout | Allopurinol: xanthine dehydrogenase/oxidase | DASH, less meat/seafood, more dairy, weight loss | RCT ancillary: DASH urate -0.35 mg/dL (-1.29 if ≥7). Cohort HPFS: meat RR 1.41, dairy 0.56, purine veg null. SR weight loss: low quality | Diet drop far below the <6 mg/dL target for tophaceous/frequent-flare gout; ACR: allopurinol first-line | gout-gerd-liver raw [1]–[5] |
| GERD | PPI: H+/K+ ATPase (omeprazole) | Weight loss; no late evening meals; raise the head of the bed | Review 2006: no evidence for dietary trigger avoidance. SR 2016: RCT acid exposure down with weight loss and early meals. Cohort HUNT: BMI drop >3.5 gives OR 3.95 symptom loss on meds | Red-flag symptoms and oesophagitis need a doctor. Diet triggers mostly unproven | gout-gerd-liver raw [1][6][7][8] |
| MASLD/MASH | Resmetirom: THR-beta-1 agonist | Weight loss ≥5–10% | RCT MAESTRO-NASH: resolution 26–30% vs 10%. Cohort Vilar-Gomez: 25% overall, 90% at ≥10% loss | Only 30% reached ≥5% loss. F2–F3 fibrosis may need the drug. Cohort vs RCT, so a parallel comparison, not head-to-head | gout-gerd-liver raw [1][9][10] |
| Osteoporosis | Alendronate: farnesyl diphosphate synthase | Calcium from food, protein, heavy supervised lifting | RCT FIT: vertebral fracture 8.0% vs 15.0%. SR Bolland: no trial evidence dietary calcium prevents fractures. RCT LIFTMOR: spine BMD +2.9% vs -1.2% | Only the drug has fracture-outcome data among these options. Protein evidence not fetched (UNRESOLVED) | bone-iron-mood raw [1]–[4] |
| Iron deficiency | Oral iron (a prescribed medicine); hepcidin limits absorption of daily doses | Haem iron, vitamin C with meals, tea away from meals | RCT Patterson: ferritin 9→25 (tablet) vs 9→11→15 (diet), Hb up only with tablets. Isotope RCT: alternate-day dosing absorbs better. Review: food absorption 14–18% mixed, 5–12% vegetarian | Anaemia, pregnancy, unknown cause → tablets and a work-up. Diet is slow | bone-iron-mood raw [5][6][9][10] |
| Depression | Antidepressants/psychotherapy (not compared head-to-head) | Diet-quality improvement (Mediterranean-style) | RCT SMILES (n=67, add-on): remission 32.3% vs 8.0%. Critique: expectancy/unblinding. RCT HELFIMED: benefit, confounded by fish oil | No diet-vs-drug trial exists; diet is an adjunct only. Crisis cards first | bone-iron-mood raw [7][8][11][12] |

## Safety lines
Use these verbatim or close to it. Each article ends with the Diya block and the relevant safety card.
1. **Universal:** "Never stop or change a medicine without talking to the doctor who prescribed it.
   Food and the drug often work best together."
2. **Diabetes:** "If you're on insulin or a sulfonylurea, eating less can drop your sugar too low.
   Plan diet changes with your doctor." Link the atlas `metformin` B12 case.
3. **Very-low-calorie or formula diets** (DiRECT-style) only under medical supervision. Relish does not
   prescribe them.
4. **Salt substitutes:** "If you have kidney disease, or take tablets that keep potassium in (some blood
   pressure and heart drugs), ask before switching to a potassium salt." (Our framing. SSaSS found no
   rise in hyperkalaemia in its population, but excluded no one for us.)
5. **Statins and LDL:** "Food can lower LDL. If you've had a heart attack or stroke, or have familial
   high cholesterol, food is an add-on, not a swap."
6. **Gout:** "During a flare, see your doctor. Food changes work over months. Allopurinol is the
   first-line long-term treatment when gout keeps coming back."
7. **Reflux red flags:** trouble swallowing, vomiting blood, black stools, weight loss without
   trying, new symptoms after 50 → see a doctor, not a food list. (Check against a GI guideline
   before publishing. List not verified this round.)
8. **Bones:** "If you've broken a bone from a small fall, ask about bone medicine. Lifting and food
   help, but only the medicine has been shown to prevent the next break." Heavy lifting only with
   supervision.
9. **Iron:** "Tiredness plus low iron needs a cause found, not just a diet change." Link atlas
   hookworm, coeliac and H. pylori. Iron tablets only on a clinician's advice. Iron overload risk:
   link `haemochromatosis`.
10. **Mood:** the crisis card from `src/content/safety.json` first. "Food can be part of getting
    better. It isn't instead of your treatment."

## Proposed articles
Each has three sections of 4–5 steps. Each step is a claim followed by its source (raw file + number).
Each article carries a "how the evidence was recorded" angle (RCT / cohort / MR / feeding study).

### 1. `metformin-or-the-walk` — "Metformin or the walk? Usually both"
- **A. Two trials, two countries**
  1. In the US DPP, lifestyle cut new diabetes 58% and metformin 31% (diabetes [1], RCT).
  2. In India's IDPP, the two were equal at about 28% each (diabetes [3], RCT).
  3. Combining them in IDPP added nothing (diabetes [3]).
  4. IDPP's volunteers were leaner but more insulin-resistant, so normal BMI is not a pass (diabetes [3]).
- **B. What each one touches**
  1. Metformin acts on liver mitochondria. Even experts call its mechanism incompletely understood
     (diabetes [7][10]).
  2. Weight loss and walking work on insulin resistance itself (diabetes [1]).
  3. After 15 years, the gaps narrowed: 55%, 56% and 62% had diabetes (diabetes [2], RCT follow-up).
  4. Staying diabetes-free meant 28% fewer eye, kidney and nerve complications (diabetes [2]).
- **C. How the evidence was recorded**
  1. Randomisation is why we trust 58% vs 31% (diabetes [1]).
  2. Long follow-up shows fading. The habit has to last, not the programme (diabetes [2]).
  3. DiRECT: remission rose with each band of kilos lost (diabetes [4], cluster RCT), done under medical
     care.
  4. Safety: never stop metformin yourself. Ask for a B12 check (atlas `metformin`).

### 2. `portfolio-vs-statin` — "The Portfolio diet versus a statin"
- **A. The head-to-head**
  1. For a month, a sterol-, fibre-, soy- and almond-rich diet lowered LDL 28.6%, against 30.9% for
     lovastatin (ldl-bp [1], RCT).
  2. That was with food handed to participants. Advice alone gave about 13% over six months (ldl-bp [2]).
  3. The people who stuck to it more lost more LDL (ldl-bp [2]).
  4. A statin blocks the liver's cholesterol factory, HMG-CoA reductase (ldl-bp [11]).
- **B. Why every mmol counts**
  1. Each 1 mmol/L drop on statins cut major vascular events about 22% (ldl-bp [3], IPD meta-analysis).
  2. Gene studies suggest lifelong lower LDL protects about three times more per unit (ldl-bp [4], MR).
  3. This is why early kitchen habits matter even if you need a pill later (ldl-bp [4]).
  4. How MR works: the genes you are born with act as a lifelong randomised trial (ldl-bp [4]).
- **C. The gut door**
  1. Ezetimibe blocks NPC1L1, the gut's cholesterol doorway (ldl-bp [5]).
  2. Adding it to a statin cut events modestly: 32.7% vs 34.7% over 7 years (ldl-bp [6], RCT).
  3. Plant sterols work at the same doorway, lowering LDL 6–12% (ldl-bp [7]), but the doses come from
     fortified products. Relish names whole foods only.
  4. Viscous fibre (dal, oats, okra) and nuts are the whole-food version. Sterol amounts per serving:
     UNRESOLVED.
  5. Safety: after a heart attack, food is an add-on, not a swap.

### 3. `pressure-pill-or-plate` — "Blood pressure: pill, plate, or both"
- **A. What the drugs do**
  1. ACE inhibitors block the enzyme that makes the vessel-squeezing angiotensin II. Thiazides make the
     kidney release sodium (ldl-bp [11]).
  2. Every 5 mmHg drop from drugs cuts major heart events about 10% (ldl-bp [9], IPD meta-analysis).
  3. That held even at "high-normal" pressures (ldl-bp [9]).
- **B. What the plate does**
  1. Low-sodium DASH lowered systolic pressure 11.5 mmHg in people with hypertension (ldl-bp [8],
     feeding RCT).
  2. Each step down in sodium helped, more on a typical diet than on DASH (ldl-bp [8]).
  3. Caveat: 30-day feeding periods, blood pressure only, no heart-attack outcomes (ldl-bp [8]).
  4. Link `heart-in-a-desi-kitchen` for the kitchen.
- **C. The one food trial with hard outcomes**
  1. A 75% sodium / 25% potassium salt cut stroke 14% and death 12% in 21,000 villagers (ldl-bp [10],
     cluster RCT).
  2. Serious high-potassium events were not more common (ldl-bp [10]).
  3. The volunteers were older, mostly stroke survivors, in rural China (ldl-bp [10]).
  4. Safety: kidney disease or potassium-sparing drugs → ask first.

### 4. `weight-does-the-work` — "Gout, reflux, liver: weight does the work"
- **A. Gout**
  1. Allopurinol blocks the enzyme that makes uric acid. It is first-line for recurrent gout
     (gout [1][2], guideline).
  2. DASH lowered urate by 0.35 mg/dL, and more if it started high (gout [3], RCT).
  3. Meat and seafood were linked to more gout and dairy to less. Purine-rich vegetables like dal were
     not linked (gout [4], cohort).
  4. Weight-loss evidence is promising but low quality (gout [5]).
- **B. Reflux**
  1. PPIs shut the stomach's acid pump (gout [1]).
  2. Avoiding "trigger foods" has little trial support (gout [6], evidence review).
  3. Weight loss, earlier dinners and a raised bed head lower acid exposure (gout [7], SR of RCTs).
  4. Losing weight made reflux tablets work better too (gout [8], cohort).
- **C. Fatty liver**
  1. Resmetirom resolved MASH in 26–30% vs 10% on placebo (gout [9], RCT).
  2. Losing ≥10% weight resolved it in 90%, but few got there (gout [10], cohort).
  3. Cohort vs RCT: why these numbers can't be compared directly.
  4. Link `fatty-liver` and the atlas `proton-pump-inhibitors` case.
  5. Safety: red flags list (reflux), flare plan (gout).

### 5. `bones-drug-or-dairy` — "Broken once? Food alone isn't enough"
- **A. The drug's receipt**
  1. Alendronate halved new spine fractures in women who already had one (bone [2], RCT).
  2. It works by blocking an enzyme bone-resorbing cells need (bone [1]).
  3. Hip fractures were also lower (bone [2]).
- **B. Calcium's receipt**
  1. Only two small trials tested food calcium on fractures (bone [3], SR).
  2. Most cohorts found no link between calcium, milk or dairy and fractures (bone [3]).
  3. That does not make dairy useless. It means "more milk instead of medicine" has no evidence.
- **C. Lifting's receipt**
  1. Supervised heavy lifting raised spine density 2.9% vs -1.2% over 8 months (bone [4], RCT).
  2. BMD is a surrogate. No fracture outcome yet (bone [4]).
  3. Link `menopause-bones`. Safety: supervised only. Ask about medicine after a fragility fracture.

### 6. `iron-food-or-tablet` — "Low iron: food, tablet, or both"
- **A. Head-to-head**
  1. In a 12-week trial, iron tablets lifted ferritin from 9 to 25 and a high-iron diet from 9 to 11
     (bone [5], RCT).
  2. Six months on, the diet group kept climbing, to 15 (bone [5]).
  3. Fatigue improved in both groups (bone [10]).
  4. Haemoglobin rose significantly only with tablets (bone [5]).
- **B. Why food iron is slow**
  1. We absorb 14–18% of iron from mixed diets and 5–12% from vegetarian ones (bone [6]).
  2. Tea polyphenols, phytate and calcium block absorption. Vitamin C and meat help (bone [6]).
  3. Iron status matters more than the plate (bone [6]).
  4. Big daily doses switch on hepcidin, which closes the gut door (bone [9], isotope RCT).
- **C. Find the cause**
  1. Low iron is a symptom. Bleeding, coeliac, hookworm and H. pylori are causes (atlas cases).
  2. Pregnancy and anaemia → clinician-led treatment.
  3. Too much iron harms too (atlas `haemochromatosis`).
  4. Safety: no self-dosing tablets on Relish's say-so.

### 7. `food-and-mood-careful` — "Can food treat depression? Carefully"
- **A. The trial**
  1. In SMILES, 32% vs 8% reached remission with dietitian support vs social support (bone [7], RCT).
  2. Most participants were already on medicine or therapy. Diet was an add-on (bone [7]).
  3. Only 67 people took part (bone [7]).
- **B. The pushback**
  1. Critics say expectancy and unblinding may have inflated the effect (bone [8]).
  2. The authors answer that diet change tracked mood change (bone [11]).
  3. HELFIMED found benefit, but it added fish oil, so food can't take all the credit (bone [12]).
  4. How recorded: you can't blind a diet. Why that matters.
- **C. Using it**
  1. No trial has pitted diet against antidepressants (UNRESOLVED / none found).
  2. Food is "and", never "instead".
  3. Crisis card first (`src/content/safety.json`).
  4. Fix `after-the-bad-day` wording if it overstates SMILES.

Article 2 fits as a sequel to `heart-in-a-desi-kitchen`, and articles 1 and 3 likewise extend existing
pieces. Articles 4, 6 and 7 are fully new. Article 5 could be a step inside `menopause-bones` instead.

## Sources
All of these were fetched and read (PubMed abstracts via E-utilities; ChEMBL REST mechanism records).
Full citations are in each raw file.
- Diabetes: PMID 11832527 (DPP), 26377054 (DPPOS), 16391903 (IDPP-1), 29221645 (DiRECT), 33567185
  (STEP-1), 26378978 (EMPA-REG), 19542012 (Ma whey), 25005331 (Jakubowicz whey), 37130947 (metformin
  review), 27941935 (SGLT2 review), 26106234 (Shukla, figures UNRESOLVED).
- LDL/BP: 12876093 (Portfolio 2003), 21862744 (Portfolio 2011), 21067804 (CTT), 23083789 (Ference MR),
  14976318 (NPC1L1), 26039521 (IMPROVE-IT), 24780090 (sterols meta), 11136953 (DASH-Sodium), 33933205
  (BPLTTC), 34459569 (SSaSS).
- Gout/GERD/liver: 32391934 (ACR 2020), 27523583 (DASH urate), 15014182 (Choi gout), 28866649 (weight
  loss gout SR), 16682569 (Kaltenbach), 25956834 (Ness-Jensen SR), 23358462 (HUNT), 38324483
  (MAESTRO-NASH), 25865049 (Vilar-Gomez).
- Bone/iron/mood: 8950879 (FIT), 26420387 (Bolland), 28975661 (LIFTMOR), 11684534 and 11506061
  (Patterson), 20200263 (Hurrell), 29032957 (Stoffel), 28137247 (SMILES), 30591065 (Molendijk
  critique), 30591059 (Jacka reply), 29215971 (HELFIMED).
- ChEMBL mechanism records: CHEMBL1703 metformin HCl, CHEMBL2108724 semaglutide, CHEMBL2107830
  empagliflozin, CHEMBL503/CHEMBL393220 statins, CHEMBL1138 ezetimibe, CHEMBL419213 lisinopril,
  CHEMBL435 HCTZ, CHEMBL1467 allopurinol, CHEMBL1503 omeprazole, CHEMBL3261331 resmetirom, CHEMBL675
  alendronate — https://www.ebi.ac.uk/chembl/api/data/mechanism.json
- UNRESOLVED this round: Shukla 2015 figures; low-carb vs SGLT2i head-to-head; sterol mg per whole-food
  serving; SSaSS-type evidence in India; ACR lifestyle recommendations text; reflux red-flag guideline;
  protein and fracture; AMMEND results; any diet-vs-antidepressant trial.
- Not used (rule): Wansink, Tian 2018, Storhaug 2017, Gawash 2023.
