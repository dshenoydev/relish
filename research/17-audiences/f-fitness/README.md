# 17-audiences / F — Fitness readers

Queen brief, 2026-10-28. The reader lifts, runs, plays cricket, trains for a team, or wants to. We answer their real
questions on whole foods only, South Asian kitchen first. The scope stays fixed: no supplements, no calorie counters,
no weight graphs.
Raw files: [`raw/sources-read.md`](raw/sources-read.md) (every source, how it was read, what it says),
[`raw/protein-quality-math.md`](raw/protein-quality-math.md) (amino-acid tables, dal+rice estimate),
[`raw/make-it-at-home-videos.md`](raw/make-it-at-home-videos.md) (video IDs checked through oEmbed).

## Summary

1. **Strength comes from training. Food is the support act.** Heavy loads (>80% 1RM), multiple sets, 2-3 sessions a week
   are the best-ranked recipe for strength across 178 trials [S38, S7]. More weekly sets give more strength and size, up
   to a point [S4, S5]. Train each muscle at least twice a week [S6].
2. **Protein's job has a ceiling.** Protein beyond about 1.6 g/kg/day added no more lean mass in the pooled trials [S1, S34].
   Lab methods in trained men put the break point nearer 2.0 [S36]. Relish copy says "about 1.6, more is fine, food
   first". Gram targets never appear for teens or for anyone flagged for ED risk.
3. **Spread protein across the day. The size of one meal matters little.** About 20 g every 3 h beat 10 g and 40 g
   patterns [S15]. A 100 g dose was still being used for over 12 h [S2]. The "30 g limit" and the "anabolic window" are
   both oversold [S8].
4. **Endurance runs on carbohydrate, matched to the session.** Take 30-60 g/h in long sessions, and about 90 g/h for ultra
   efforts [S10, S14]. "Fuel for the work required" means more carbohydrate on hard days [S11]. Under-fuelling causes REDs
   in women and men [S9]. Low iron is common in female athletes (about 15-35% of cohorts) [S32].
5. **Dal is not "missing leucine".** Per gram of protein, masoor dal has 7.6% leucine and egg 8.5% (USDA FDC) [S41].
   What dal lacks is digestibility (about 63-75% against about 89% for egg) [S26, S28] and density per katori. Dal's
   weak spot is methionine+cysteine and rice's is lysine, so dal-chawal fills both gaps. Our rough estimate puts the pair
   in FAO's "good" band [S24, S43].
6. **Myths, checked.** Egg yolks help, not hurt [S16]. Soy does not lower testosterone [S3]. Alcohol after training cuts
   muscle protein synthesis by about a quarter [S20]. One sleepless night cuts it by 18% [S19]. A "dirty bulk" overshoots:
   a 10-20% surplus with slow gain is the evidence-based version [S18].
7. **Teens:** puberty, training and normal meals do the work [S12, S39]. Relish skips powders and creatine. We say
   honestly that creatine has strong evidence in adults [S13, S40], but it is a supplement and outside our whole-food scope.
8. Gaps marked UNRESOLVED: cricket-specific nutrition, makhana protein, paneer DIAAS, measured adult DIAAS of cooked dal,
   and a leucine "threshold" in grams.

## Already covered

Fitness-tagged articles in `src/articles/content/` (29 of 146 touch fitness). We extend these and do not duplicate them:

| Slug | Title | Tags (abridged) |
|---|---|---|
| vegetarian-muscle | Muscle, no meat required | muscle, vegetarian, protein, strength, jain |
| recomp-for-real | Skinny-fat? Lift, eat dal | recomposition, thin-fat, lifting, south-asian |
| gain-weight-the-right-way | Gaining, gently and for real | weight-gain, appetite, protein, lifting, teens |
| get-lean-without-losing-it | Toned is just muscle, showing | lifting, protein, sleep, body-composition |
| gym-beginner-plate | Your first ninety gym days | gym, beginners, protein, strength, habits |
| women-who-lift | Lift heavy, skip the comments | strength, women, gym, body-image |
| marathon-monday | Fuel the long run | running, endurance, carbohydrate, reds, boston |
| teen-fuel | Growing like a weed | teens, iron, sport, school, no-numbers |
| snack-duty | Snack duty, minus the sugar | kids, sports, snacks, drinks |
| never-big-enough | Big enough is a feeling | muscle-dysmorphia, steroids, safety |
| rest-day-is-training | Rest days count too | rest, exercise-addiction, recovery |
| strong-at-65 | Strong at 65 | older-adults, protein, strength |
| lose-fat-keep-your-mind | Lose fat, keep your mind | fat-loss, lapse, no-tracking |
| belly-fat-truth, look-good-side-effect, menopause-bones, glp1-companion, find-the-protein, free-food-at-work, the-go-bag, stranded-at-the-gate, move-in-day, jain-at-the-work-dinner | (adjacent) | protein on the go, appearance, bones |

Other assets:
- **`src/config/strength.js`** (goal track 02) has a step called "The three supplements that earn their keep" (creatine, whey/pea
  protein, D3). **That step contradicts the no-supplements rule** and should be rewritten (flag for Amit/Diya). Its
  "1.6 to 2.2 g/kg" and "30+ g first and last meal" lines are uncited.
- **Personas** (`research/12-personas/README.md`): P-G2 vegetarian builder and P-G3 endurance runner/cyclist already
  exist. The new P-X set below adds age, sport and setting.
- **Recipes:** the highest-protein per-serving recipes in `src/atlas/data/recipes-*.json` are listed in Answers §5,
  computed from `foods.json`.

## Answers

Strength key: **A** = meta-analysis/consensus of RCTs; **B** = RCT or position stand; **C** = small mechanistic trial
or narrative review; **D** = our arithmetic from food tables.

### 1. How do I get stronger fastest?

| Claim | Evidence | Source | Strength |
|---|---|---|---|
| Any structured lifting beats none for strength and size | 178-study network meta-analysis; every prescription beat control | S38 | A |
| Heavy loads build max strength best | >80% 1RM ranked top for strength; >60% beat light loads for 1RM | S38, S7 | A |
| Size grows across a wide range of loads | Hypertrophy similar for light and heavy when sets go to failure | S7, S38 | A |
| More weekly sets means more strength, up to a point | Graded dose-response; low weekly sets did least | S5 | A |
| Train each muscle 2x/week or more | 2x beat 1x with volume matched; 3x vs 2x unknown | S6 | A |
| Best-ranked strength recipe: heavy, multi-set, 3x/week | Highest-ranked SMD 1.60 vs control | S38 | A |
| Protein is supportive: adds about 2.5 kg to 1RM over a programme | Protein supplementation trials pooled | S1 | A |
| The benefit is bigger in trained lifters and smaller with age | Meta-regression covariates | S1 | A |
| Sleep loss blunts the muscle-building signal | One night of no sleep: protein synthesis -18%, testosterone -24% | S19 | C |

### 2. Endurance

| Claim | Evidence | Source | Strength |
|---|---|---|---|
| Match carbohydrate to the session ("fuel for the work required") | Framework review; train-low raised cell signals, but performance improved in only 37% of 11 studies | S11 | C |
| Sessions >60-70 min: about 30-60 g carbohydrate/h | ISSN position | S10 | B |
| 2-3 h: up to about 60 g/h; ultra: about 90 g/h from mixed sugars | Review of oxidation studies | S14 | C |
| About 1 h: a small amount or a mouth rinse is enough | Same | S14 | C |
| Hard training blocks: 8-12 g/kg/day carbohydrate maximises glycogen | ISSN position | S10 | B |
| Low energy availability causes REDs in women AND men | IOC 2023 consensus | S9 | A (consensus) |
| Low carbohydrate availability is itself a REDs driver | IOC 2023 | S9 | A (consensus) |
| Iron deficiency: about 15-35% of female athlete cohorts, 5-11% of male | Narrative review | S32 | C |
| Exercise raises hepcidin, which lowers iron absorption for hours afterwards | Same | S32 | C |
| Food-first iron approaches help but the evidence is thin | Review of dietary methods | S33 | C |
| Endurance athletes may need more protein than the RDA (IAAO 1.65-2.10 g/kg) | Scoping review of tracer studies | S35 | B |
| Needs may be highest on the rest day after the run | IAAO, endurance men | S37 | C |
| Refer to a sports RD (CSSD) for a personal plan | Joint AND/DC/ACSM position | S31 | B |

Desi in-run carbohydrate (carbohydrate is "by difference", fibre included) [S41, S42]:
- 40 g deglet noor dates: about 30 g carbohydrate (75.0 g/100 g, FDC 171726).
- 1 banana of 120 g: about 27 g (22.8 g/100 g, FDC 173944).
- 20 g jaggery: about 17 g (84.9 g/100 g, IFCT I001).
Test any new food in training, never on race day.

### 3. Hypertrophy

| Claim | Evidence | Source | Strength |
|---|---|---|---|
| Lean-mass gains plateau at about 1.6 g protein/kg/day | Break-point analysis, 49 RCTs (abstract gives 1.62) | S1 | A |
| A newer meta-analysis agrees: effect at ≥1.6 g/kg in under-65s | 74 RCTs | S34 | A |
| Tracer methods in trained men put it nearer 2.0 g/kg | IAAO, n=7 | S36 | C |
| Spread it: 4 x 20 g every 3 h beat 8 x 10 g and 2 x 40 g | 12 h tracer study | S15 | C |
| 20-40 g (0.25-0.40 g/kg) every 3-4 h is the ISSN recommendation | Position stand | S10 | B |
| Total daily protein matters more than timing | Meta-regression | S8 | A |
| A small surplus works: about 10-20% above maintenance, gaining 0.25-0.5% of body weight a week | Narrative review | S18 | C |
| Carbohydrate of 3-5 g/kg/day or more supports lifting | Same | S18 | C |
| Sleep is part of the programme | Acute sleep-loss trial | S19 | C |

Only the abstract of S1 was read. Copy should say "about 1.6 g/kg/day" and quote no confidence interval until the full
text is read (CI: UNRESOLVED).

### 4. How much protein, and from where?

- **Adults lifting:** about 1.6 g/kg/day reaches the plateau [S1, S34]. Example: a 60 kg lifter needs about 96 g, spread over
  4 eating times of about 24 g. Never show this math to readers flagged for ED risk.
- **Teens:** AAP's consumer page gives about half a gram per pound a day for ages 11-14 [S39]. Tracer work suggests children
  need about 1.30 g/kg [S35]. The default Relish teen copy uses no numbers (see `teen-fuel`) and builds around "a protein
  at every meal".
- **Protein quality:** see the section below. Short version: mixing sources (dal + grain, dal + dahi) fixes the
  limiting amino acids [S24, S43]. Eating a bit more plant protein covers the digestibility gap [S22].

Real portions, protein per serving (raw or cooked state as stated; source per row):

| Food | Portion | Protein g | Source |
|---|---|---|---|
| Cooked lentils (dal, thick) | 150 g katori | 13.5 | FDC 172421 (9.02/100 g) |
| Cooked chickpeas (chole) | 150 g | 13.3 | FDC 173757 |
| Cooked rajma | 150 g | 13.0 | FDC 175194 |
| Paneer | 100 g | 18.9 | IFCT L003 |
| Eggs, whole | 2 large (100 g) | 12.6 | FDC 171287 |
| Dahi, whole milk | 150 g | 5.2 | FDC 171284 |
| Greek yogurt / hung curd, nonfat | 150 g | 15.3 | FDC 170894 |
| Firm tofu | 100 g | 17.3 | FDC 172475 |
| Chicken breast | 100 g raw | 22.5 | FDC 171077 |
| Tuna, canned in water | 85 g drained | 16.5 | FDC 173709 |
| Whole milk | 250 g (about 1 glass) | 7.9 | FDC 171265 |
| Roasted chana | 30 g | 5.6 | IFCT B002 (whole bengal gram used as proxy) |
| Peanuts | 30 g | 7.7 | FDC 172430 |
| Soymilk, unsweetened | 250 g | 7.2 | FDC 175215 |

### 5. Go-to high-protein recipes (from our atlas)

Protein per serving was computed from `recipes-*.json` ingredients × `foods.json` [S41, S42]:

| Recipe id | Diet | Protein g/serving |
|---|---|---|
| punjabi-chicken-curry-roti | omnivore | 33.0 |
| tuna-ambul-thiyal-rice | pescatarian | 31.3 |
| chicken-keema-matar-roti | omnivore | 27.2 |
| goan-mackerel-curry-rice | pescatarian | 25.2 |
| palak-paneer-roti | vegetarian | 24.1 |
| matar-paneer-roti | vegetarian | 23.6 |
| chole-roti-kachumber | vegan | 22.9 |
| kwati-rice | vegan | 22.5 |
| panchmel-dal-bajra-roti | vegan | 21.0 |
| pesarattu-coconut-chutney | vegan | 20.7 |
| egg-bhurji-roti | eggetarian | 20.5 |
| moong-khichdi-dahi | vegetarian | 19.4 |
| sattu-paratha-dahi | vegetarian | 19.2 |
| Global: tofu-bok-choy-stir-fry 37.7; miso-tofu-rice-breakfast 35.1; soba-edamame-tofu-salad 33.9; gado-gado-tempeh 31.8; spinach-ricotta-lasagne 31.3; mercimek-lentil-soup 27.9 | mixed | |

Five-minute protein snacks: see the Pantry & fridge list.

### 6. Party, wedding and team-dinner eating

| Claim | Evidence | Source | Strength |
|---|---|---|---|
| One big meal does not undo training; total intake over days matters | Timing is not critical, total intake is | S8 | A |
| A large protein meal is still used, not "wasted" | 100 g dose gave >12 h anabolic response | S2 | C |
| Heavy drinking after training blunts recovery | 1.5 g/kg alcohol: MPS -24% even with protein | S20 | C |
| Late nights cost recovery too | Sleep loss -18% MPS | S19 | C |
| Practical plate: protein first (tikka, dal, raita, chana), then carbohydrate on hard-training days | Inference from S10/S11 | S10, S11 | D |
| A lapse is not a relapse: the next ordinary meal is the plan | Relish standing script, see `lose-fat-keep-your-mind` | (existing article sources) | — |

### 7. High-school athletes

| Claim | Evidence | Source | Strength |
|---|---|---|---|
| Puberty, training and normal meals drive most teen gains | AAP clinical report | S12 | B |
| Legal "performance" supplements risk contamination and are linked to later steroid use | AAP clinical report | S12 | B |
| Protein, creatine and caffeine are the most-used adolescent ingredients | ODS citing AAP | S40 | B |
| Extra protein alone does not build muscle; exercise does | AAP consumer page | S39 | B (consumer guidance, 2011) |
| Creatine is well studied in adults and works for high-intensity training | ISSN position (industry-linked authors) | S13 | A/B |
| "Considered safe for short-term use by healthy adults" | NIH ODS | S40 | B |
| Why Relish still skips it: we are a whole-food library, AAP guidance for youth is cautious, and contamination is real. **Never call creatine "dangerous"**: we have no evidence for that | Scope decision | S12, S13, S40 | — |
| Teen athlete ED/REDs risk is real: watch skipped meals, lost periods, frequent injuries | IOC REDs | S9 | A (consensus) |

### 8. Gym-bro myths

| Myth | What the evidence says | Source | Strength |
|---|---|---|---|
| "Eat within 30 min or lose your gains" (anabolic window) | Timing had no effect once total protein was accounted for | S8 | A |
| "The body can only use 30 g at a time" | 100 g produced a larger, >12 h response than 25 g; oxidation negligible | S2 | C (n small, one lab) |
| But distribution still helps a little | 20 g every 3 h > other patterns over 12 h | S15 | C |
| "Throw away the yolks" | Whole eggs gave more post-lifting MPS than matched egg whites | S16, S17 | C |
| "Soy lowers testosterone / raises estrogen" | 41 studies: no effect on T, free T, E2, E1 or SHBG | S3 | A |
| "Dirty bulk to grow" | Small surplus (about 10-20%) and slow gain limits fat gain | S18 | C |
| "Dal has no leucine" | Masoor 7.6% leucine/protein vs egg 8.5% (FDC); digestibility is the real gap | S41, S26 | D/B |
| "Plant protein can't build muscle" | Lower per gram, but fixable by eating more and mixing sources | S22, S21 | C |
| "More protein = more muscle, forever" | Plateau about 1.6 g/kg/day | S1, S34 | A |
| "Light weights don't build size" | Similar hypertrophy across loads (to failure) | S7 | A |

## Protein quality for non-scientists

**Amino acids are the alphabet; proteins are the words.** Your body uses 20 letters. Nine of them it cannot write
itself, so they must come from food: the **essential amino acids** [S24]. If one essential letter runs short, the
sentence stops there. That letter is the **limiting amino acid**.
*Music analogy:* a band needs every chair filled. Ten guitarists and no drummer means no gig. The missing drummer is
the "limiting" player.

**Leucine is the "start" button.** Among the essentials, leucine is the one most tied to switching on the muscle-building
machinery (mTORC1). Studies of eggs and plant proteins track it for that reason [S17, S22]. *Business analogy:* leucine
is the signature on the purchase order. The order still needs every part in stock (all the essential amino acids) to be
filled.

**What limits what (verified on USDA amino-acid data):**
- **Pulses (dal, chana, rajma, moong) run short on methionine + cysteine** (the "sulphur" amino acids). Masoor carries
  22.5 mg per g protein against FAO's adult pattern of 23. Pulses are **rich in lysine** (about 73 mg/g against 48)
  [S41, S24, S43].
- **Cereals (rice, wheat, oats) and peanuts run short on lysine.** Rice has 36 mg/g against 48 [S41, S24].
- Put them together and each covers the other's gap. **Dal-chawal, rajma-chawal, idli-sambar and chole-roti are
  built-in teamwork** [S43, S24]. They do not even need to be in the same meal for this to help across the day
  (UNRESOLVED as a formal claim; say "across your meals" carefully).

**The "dal lacks leucine" belief, checked:**

| Per 100 g of protein | Leucine g | Source |
|---|---|---|
| Masoor (red lentil) | 7.6 | FDC 174284 |
| Lentil (generic) | 7.3 | FDC 172420 |
| Mung | 7.7 | FDC 174256 |
| Egg, whole | 8.6 | FDC 171287 |
| Milk, whole | 9.5 | FDC 171265 |
| Whey protein (isolate analysis) | 11.0 | Gorissen 2018 [S21] |
| Egg protein (same isolate analysis) | 7.0 | Gorissen 2018 [S21] |

So dal has about 85-90% of egg's leucine per gram of protein (FDC basis), and whey has more than either. Dal's real
handicaps are **digestibility** (legumes about 63-75% in Indian adults, dehulling adds about 8%; egg about 89%) [S26, S28]
and **density**: a 150 g katori gives about 13.5 g protein [S41]. A big katori of dal carries about as much leucine as
two eggs (about 1.0 g vs 1.1 g; [`raw/protein-quality-math.md`](raw/protein-quality-math.md), our arithmetic).
*Business analogy:* dal and egg have similar list prices for leucine, but dal ships with a 25-35% handling loss. You
order a bit more.

**DIAAS, the report card.** DIAAS asks: after digestion, how well does this protein fill the most-short essential amino
acid against human needs? A score of 100 or more is "excellent/high", 75-99 is "good", and below 75 earns no quality
claim (FAO proposal) [S24].

| Food | DIAAS (what we can honestly say) | Source |
|---|---|---|
| Milk (whole milk powder) | 143, adult pattern (FAO worked example) | S24 |
| Egg protein | average above 100 (child pattern, ingredient datasets) | S25 |
| Soy protein | average 75 or more ("high quality") | S25 |
| Whey | above 75; several products measured 78-88 | S25 |
| Rice protein, pea protein (isolates) | below 75 | S25 |
| Mung (infants) | about 50 | S29 |
| Dal alone (masoor) | **about 68, our estimate**, SAA-limited | protein-quality-math §3 |
| Rice alone | **about 59, our estimate**, lysine-limited | same |
| Dal + rice (1:2 dry) | **about 84, our estimate**: "good" | same; cross-check S43 (in vitro mix 0.98), S24 (wheat+pea+milk mix 82) |
| Paneer | UNRESOLVED (dairy proteins score high [S24, S25], but no paneer value was read) | — |

*Music analogy for DIAAS:* the score is the volume of your quietest instrument after the mixing desk (digestion). Two
quiet bands, dal and rice, playing together can fill a hall that neither fills alone.

Copy rules: always say "our estimate" for the dal, rice and dal+rice rows. Never print "DIAAS of dal-chawal = 84".

## New personas

| ID | Who | Goal | Age | Context |
|---|---|---|---|---|
| P-X1 | Teen athlete (school cricket/football/badminton), parents cook | Get faster and stronger, make the team | 14-17 | Tiffin + evening practice; asks about whey and creatine because the senior boys use them; no gram targets |
| P-X2 | Female endurance runner, vegetarian | First half or full marathon, avoid injury | 25-40 | Boston-type winter, early-morning runs, periods irregular after mileage jump (REDs/iron flags) |
| P-X3 | Vegetarian lifter (Gujarati/Jain-adjacent) | Hit a 1.5x bodyweight squat, add size | 20-30 | Gym 4x/week, home food, wants protein without eggs or powders |
| P-X4 | Dad 45+ lifting for longevity | Stay strong for kids and later life, protect back and knees | 45-55 | Desk job, BP watch, late dinners, sleep 6 h |
| P-X5 | Club or weekend cricket player | Last a 6-8 h match day in heat; quick bowler recovery | 18-40 | Tea-break samosas, long fielding in sun; evidence thin, so general sports-nutrition principles only |
| P-X6 | College athlete in a dorm | Fuel two-a-days on dining-hall food and a microwave | 18-22 | Meal plan, no stove, budget, team dinners and parties |
| P-X7 | Gym beginner from the "bro" internet | Untangle myths (window, 30 g, yolks, soy, bulking) | 18-28 | Reels/YouTube diet, overspending on supplements |
| P-X8 | Wedding-season trainee (any gender) | Keep training through sangeet/shaadi weeks without guilt spirals | 22-35 | Back-to-back functions, alcohol, late nights; ED-risk check before any "cutting" talk |

## Proposed articles

Each section is followed by its steps. Each step is a claim with its source. Titles are 7 words or fewer.

**1. `stronger-not-just-bigger` — "Stronger, not just bigger: the real recipe"** · P-X3, P-X4, P-X7
- *Train it:* any lifting beats none [S38] · heavy (>80% 1RM) builds max strength [S38, S7] · more weekly sets help up to a point [S5] · each muscle twice a week [S6] · top-ranked strength plan: heavy, multi-set, 3x/week [S38]
- *Feed it:* protein adds a little on top, about 2.5 kg to 1RM over a programme [S1] · about 1.6 g/kg/day is the plateau [S1, S34] · spread it over 4 meals [S15] · carbohydrate fuels heavy sessions [S18]
- *Recover it:* one bad night cuts protein synthesis 18% [S19] · rest days are training (link `rest-day-is-training`) · more volume needs more sleep and food, not powders [S12 scope]

**2. `fuel-for-the-work` — "Carbs by the session, not the day"** · P-X2, P-X6
- *The idea:* match carbohydrate to session demand [S11] · train-low rarely improves performance [S11] · low carbohydrate availability drives REDs [S9] · hard blocks: 8-12 g/kg/day [S10]
- *A week of plates:* easy day: dal-roti-sabzi · hard day: extra rice/poha [S10] · long-run eve: khichdi, curd rice (inference) · rest day: protein still matters [S37]
- *Warning lights:* missed periods, stress fractures, low mood → see a clinician [S9] · refer to a CSSD dietitian [S31] · lapse ≠ relapse

**3. `fuel-inside-the-long-run` — "What to eat mid-run, desi edition"** · P-X2, P-X5
- *How much:* about 1 h: a small amount or a rinse [S14] · 2-3 h: up to 60 g/h [S14] · beyond that, about 90 g/h from mixed sugars [S14] · 30-60 g/h for sessions >70 min [S10]
- *What:* 40 g dates is about 30 g carbohydrate [S41] · a 120 g banana is about 27 g [S41] · 20 g jaggery is about 17 g [S42] · practise in training (inference)
- *After:* carbohydrate + protein speeds glycogen refill when time is short [S10] · curd rice, chana chaat · rest-day protein [S37]

**4. `tired-runner-check-iron` — "Tired runner? Check your iron first"** · P-X2
- *Why runners:* 15-35% of female athlete cohorts are deficient [S32] · menstruation plus training losses [S33] · hepcidin rises after exercise [S32]
- *Food first:* dietary strategies can help [S33] · iron-rich desi foods + vitamin C (link `vegetarian-and-jain-gaps`) · tea and coffee away from iron meals (existing sources)
- *Test, don't guess:* ask for ferritin (link `hair-fall-and-food`) · iron supplements only on a clinician's advice; we do not recommend them [S33 notes side effects]

**5. `dal-chawal-full-set` — "Dal and rice: a complete set"** · P-X3, P-X7, all
- *Alphabet:* 9 essential amino acids [S24] · the limiting one stops the sentence [S24] · leucine is the start button [S17, S22]
- *The swap:* pulses are short on Met+Cys, cereals on lysine [S41, S43] · together they cover each other [S43, S24] · our estimate puts dal-chawal in the "good" band (raw math)
- *Leucine myth:* masoor 7.6% vs egg 8.5% leucine [S41] · the real gap is digestibility, about 63-75% [S26] · dehulled dal digests about 8% better [S26] · eat a bigger katori or add dahi [S22]

**6. `the-thirty-gram-myth` — "Your body can use more than 30 g"** · P-X7, P-X3
- *The claim:* origins in the "anabolic window" idea [S8] · 100 g gave a bigger, >12 h response [S2] · amino acids were not "wasted" [S2]
- *But spread still helps:* 20 g every 3 h beat other patterns [S15] · ISSN: 20-40 g every 3-4 h [S10] · the daily total wins [S8]
- *So eat:* thali-sized meals, protein at each · no powders needed (recipes in §5)

**7. `gym-myths-checked` — "Yolks, soy, windows: gym myths checked"** · P-X7
- *Eggs:* whole eggs beat whites for MPS [S16, S17] · eat the yolk
- *Soy:* 41 studies, no testosterone change [S3] · tofu and soy chunks are fine as protein (tofu FDC row)
- *Window, bulk, light weights:* timing isn't critical [S8] · small surplus beats a dirty bulk [S18] · light weights build size if pushed hard [S7]

**8. `bulk-without-the-junk` — "Bulking, minus the junk food"** · P-X3, P-X6
- *Size of surplus:* about 10-20% above maintenance [S18] · gain about 0.25-0.5% of body weight a week [S18] · no weighing-scale graphs; use strength and clothes fit (Relish rule)
- *What to add:* an extra roti or rice, a ghee spoon, chikki, banana-milk [S41] · protein about 1.6 g/kg [S1] · carbohydrate 3-5 g/kg or more [S18]
- *Watch-outs:* "never big enough" signs (link `never-big-enough`) · steroids and boosters can be contaminated [S12, S40]

**9. `shaadi-season-still-training` — "Wedding season, still training, no guilt"** · P-X8, P-X6
- *At the buffet:* protein first: tikka, dal, raita (atlas) · carbohydrate is welcome on training days [S11] · one big meal is still used, not "wasted" [S2]
- *The drinks:* alcohol after training cut MPS 24% [S20] · water between drinks; sleep is part of it [S19]
- *The morning after:* lapse ≠ relapse: next ordinary meal · no "making up for it" by skipping meals [S9] · train as planned, lighter if short on sleep

**10. `dorm-protein-no-stove` — "Dorm protein, no stove needed"** · P-X6
- *Fridge:* Greek yogurt 150 g = 15 g [S41] · eggs boiled at the dining hall · paneer cubes 100 g = 19 g [S42]
- *Shelf:* roasted chana, peanuts, tuna can 85 g = 16.5 g [S41] · microwave dal from the hall
- *Dining hall:* "find the protein, then a plant" (link `find-the-protein`) · 4 protein stops a day [S15] · team dinners: see #9

**11. `why-we-skip-powders` — "Why we skip powders (and creatine)"** · P-X1, parents
- *Teens grow anyway:* puberty + training + meals [S12] · extra protein alone doesn't build muscle [S39]
- *The honest bit:* creatine works in adults [S13] · "considered safe for short-term use by healthy adults" [S40] · we skip it because Relish is whole-food only, and youth guidance is cautious [S12]
- *The real risks:* contamination [S12, S40] · a pipeline toward steroids [S12] · ask the team doctor; never "dangerous" without evidence

**12. `cricket-day-fuel` — "Six hours on the field: fuel"** · P-X5
- *Before:* a carbohydrate-based breakfast (poha, idli) [S10 general] · fluids; heat illness signs (CDC page used in `marathon-monday`)
- *During:* 30-60 g/h carbohydrate across long play [S10, S14] · the tea break: banana, dates, chikki [S41, S42]
- *After:* protein + carbohydrate [S10] · cricket-specific trials are scarce: UNRESOLVED; general sports guidance only [S31]

**13. `lifting-at-forty-five` — "Lifting at 45: heavy, fed, rested"** · P-X4
- *Lift:* heavy, multi-set, 2-3x/week [S38] · any lifting beats none [S38]
- *Eat:* protein's extra benefit shrinks with age, so total intake matters more [S1] · about 1.6 g/kg [S34] · spread across meals [S15]
- *Recover:* 6-hour nights cost you; total sleep loss cut MPS 18% [S19] · alcohol blunts recovery [S20] · BP/cholesterol: link the P-G8 content

## Pantry & fridge list

The protein list is in Answers §4. Five-minute builds (protein per serving) [S41, S42]:

| Build | Protein g | Calc |
|---|---|---|
| 150 g hung curd + 20 g roasted chana | about 19.0 | 15.3 + 3.8 (B002 proxy) |
| 2 boiled eggs + 1 whole-wheat bread slice (30 g) | about 16.3 | 12.6 + 3.7 (FDC 172688) |
| 100 g paneer, pan-seared with chaat masala | 18.9 | IFCT L003 |
| 120 g boiled kala chana chaat + 60 g dahi + onion/tomato | about 13.3 | kabuli chickpea values as proxy (FDC 173757) |
| 250 g glass milk + 30 g peanuts | about 15.6 | 7.9 + 7.7 |
| 85 g tuna + 1 roti | about 19.7 | 16.5 + 3.2 (atta 30 g, IFCT A019) |
| 100 g tofu bhurji | 17.3 | FDC 172475 |
| Sprouts chaat (100 g moong sprouts + 15 g roasted chana) | about 6.4 | FDC 169957 + B002 |

Keep stocked: eggs, dahi/hung curd, paneer, tofu, cooked dal in the freezer, canned chickpeas/rajma, roasted chana,
peanuts, sattu, milk/soymilk, canned tuna/sardines, whole-wheat bread/atta, bananas, dates.

## Make it at home

What fitness readers buy outside, and the home version. The core ingredients and taste stay. The proportions shift
toward more protein and fibre. Protein and fibre were computed from `foods.json` (USDA FDC / IFCT 2017) for the
quantities shown. Videos were checked through oEmbed ([`raw/make-it-at-home-videos.md`](raw/make-it-at-home-videos.md)).
Classic-recipe videos show the base dish; the "Relish shift" column is our change.

| Outside | Home version (per serving) | Relish shift | Protein g | Fibre g | Video |
|---|---|---|---|---|---|
| Protein bar | Peanut-chana chikki bar: 20 g peanuts, 15 g roasted chana, 12 g jaggery | Whole foods, no isolates | 7.8 | 5.9 | UNRESOLVED |
| Samosa | 2 baked/air-fried samosas: 40 g atta, 80 g potato, 30 g peas, 30 g crumbled paneer | Bake, atta dough, add peas and paneer | 13.3 | 7.8 | https://www.youtube.com/watch?v=M5pVQGcwBXo (Kunal Kapur, classic) · https://www.youtube.com/watch?v=pPVl0qnu5xw (Hebbars, party) |
| Pakora | Besan-forward onion-spinach pakora on tawa/air fryer: 30 g besan, 60 g onion, 30 g spinach | More besan and greens, less oil | 8.3 | 5.4 | https://www.youtube.com/watch?v=EFefA3Jzh-4 (Kunal Kapur, classic fried) |
| Chaat | Kala chana chaat: 120 g boiled chana, 60 g dahi, onion, tomato | Chana base, dahi on top | 13.3 | 10.1 | https://www.youtube.com/watch?v=rCWCQsKkv1Q (Hebbars) |
| Sprouts chaat | 100 g moong sprouts + 15 g roasted chana + onion, tomato | Add chana for crunch and protein | 6.4 | 6.6 | https://www.youtube.com/watch?v=bFaroURuPV8 (Hebbars, salad) |
| Boba | Chilled masala milk tea (250 g milk) with soaked sabja instead of tapioca pearls | Milk base, seeds for texture, less syrup | 7.9 (milk only) | sabja not counted | UNRESOLVED |
| Smoothie bowl | 150 g Greek yogurt, 60 g banana, 20 g oats, 15 g peanut butter | Yogurt base, not juice | 21.9 | 4.3 | https://www.youtube.com/watch?v=wBI-PfvA2T8 (Hebbars) · https://www.youtube.com/watch?v=NhSO_SvPAmM (Kunal Kapur) |
| Burger | Paneer burger: 80 g paneer patty, 60 g whole-wheat bun, tomato, onion | Paneer or beetroot-chana patty, whole-wheat bun | 23.1 | 4.6 | https://www.youtube.com/watch?v=IaLZB6RF7Ok (Kunal Kapur) · patty alt https://www.youtube.com/watch?v=NHZ5ig-soK4 (Hebbars beetroot tikki) |
| Paneer tikka | 100 g paneer in 30 g hung-curd marinade, capsicum, onion, on tawa | Curd marinade, tawa not tandoor | 23.0 | 1.8 | https://www.youtube.com/watch?v=bicycxKliPs (Hebbars, tawa) · https://www.youtube.com/watch?v=ordrthopTvk (Kunal Kapur, no oven) |
| Energy balls | 2 balls: 20 g dates, 10 g almonds, 10 g peanuts, 10 g oats | Nuts and oats outweigh dates | 6.3 | 4.9 | https://www.youtube.com/watch?v=TfKHXc5-kqs (Hebbars) |
| Iced mocha | Cold coffee: 250 g milk, 5 g cocoa, coffee, a little jaggery | Milk-heavy, cocoa not syrup | 8.9 | 1.9 | https://www.youtube.com/watch?v=hRJWI4dOWeA (Kunal Kapur) |
| Pizza | Roti tawa pizza: 60 g atta rotis, 40 g part-skim mozzarella, 30 g paneer, capsicum, tomato | Roti base, paneer topping | 22.3 | 8.0 | https://www.youtube.com/watch?v=LHBgM-Zu4uo (Kunal Kapur) |
| Kulfi | Malai kulfi, a quarter of a batch from 500 g milk + 5 g pistachio, less sugar | Milk-reduced, nuts, smaller sugar | 5.0 | 0.5 | https://www.youtube.com/watch?v=o-RKtgZ0AUA (Kunal Kapur) · https://www.youtube.com/watch?v=g3_G4n_7XWg (Hebbars) |
| Chips | Roasted chana (30 g) or roasted makhana | Roasted, not fried | 5.6 (chana); makhana UNRESOLVED | 7.6 (chana) | https://www.youtube.com/watch?v=sbyPYvyEx_w (Kunal Kapur, makhana) |

Notes. Several Hebbars titles say "weight loss". Link the video, but never repeat that framing in our copy. The cold-coffee
title names a café brand, so leave the brand out of our text. Makhana (Euryale ferox) is NOT the lotus seed in FDC 170149.

**Reusable AI recipe prompt** (for Diya, or for the chat):

> Rewrite this recipe so it tastes the same and keeps the same core ingredients, with healthier proportions. Rules:
> whole foods only, no protein powders or supplements, no artificial sweeteners. Raise protein and fibre by changing
> amounts (more dal, chana, paneer, dahi, eggs or vegetables; less sugar and frying oil). Prefer baking, tawa or
> air-frying over deep-frying. Keep the spices and the texture. List exact gram weights. Do NOT invent nutrient
> numbers; leave them blank for me to compute from USDA FoodData Central or IFCT 2017. Avoid diet words like "guilt" or
> "cheat". Recipe: <paste>.

## Safety notes

- **REDs** affects men too [S9]. Any "cutting", "shredding" or "making weight" request triggers: low energy
  availability signs, the period check (missed or irregular), frequent injury, low mood → see a clinician or sports RD
  [S9, S31]. Link the REDs warning signs already verified in `marathon-monday`.
- **Over-restriction:** never pair gram targets with fat-loss copy for teens or ED-flagged readers. Use the "no-numbers"
  mode from `teen-fuel`. Carry the ANAD helpline line used in `lose-fat-keep-your-mind`.
- **Lapse ≠ relapse** goes in #9 (wedding season), #8 (bulking) and #2 (fuel). Use the next-ordinary-meal script. No
  "making up for it".
- **Muscle dysmorphia:** "never big enough" signs plus the steroid/booster contamination warning [S12, S40].
- **Supplements:** never recommend any. Never call creatine dangerous. Say "outside our whole-food scope" [S13, S40].
- **Iron:** suggest testing, not tablets; iron supplements only on medical advice [S33].
- **Alcohol:** no "earn your drinks" framing; state the recovery cost [S20].
- **Words:** none of the banned words appear in this brief (we checked); keep it that way in drafts.
- **Fix the goal track:** `src/config/strength.js` step 03 recommends creatine, whey/pea protein and D3. It conflicts
  with the hard rules. Rewrite it as "Food first, and what we don't sell you".

## Search lexicon

```json
{
  "strength-training": ["get stronger", "strength kaise badhaye", "increase bench", "squat PR", "deadlift PR", "1RM", "powerlifting diet", "how many sets", "progressive overload", "strong banna hai"],
  "hypertrophy": ["build muscle", "gain muscle", "muscle kaise banaye", "body banana hai", "gains", "mass", "aesthetic", "hypertrophy", "bulk up", "size badhana"],
  "protein-amount": ["how much protein", "protein kitna", "grams per kg", "protein per day", "1.6 g/kg", "protein target", "roz kitna protein"],
  "vegetarian-protein": ["veg protein", "dal mein protein", "paneer protein", "protein without eggs", "jain protein", "shakahari protein", "soya chunks", "is dal enough"],
  "protein-quality": ["complete protein", "incomplete protein", "DIAAS", "PDCAAS", "amino acids", "leucine", "BCAA", "dal chawal complete protein", "limiting amino acid"],
  "endurance-fuel": ["marathon fuel", "long run food", "carb loading", "gels alternative", "half marathon diet", "running nutrition", "cycling food", "what to eat during run"],
  "iron-runner": ["always tired runner", "low ferritin", "iron for runners", "khoon ki kami", "anaemia athlete"],
  "reds": ["missed period running", "lost period", "stress fracture", "under-fuelling", "RED-S", "REDs", "eating too little training"],
  "bulking": ["bulk", "dirty bulk", "lean bulk", "weight gain gym", "mass gainer", "patla hoon", "weight badhana hai", "hardgainer"],
  "cutting": ["cut", "shred", "cutting diet", "summer body", "abs diet", "fat loss gym", "pet kam karna"],
  "myths": ["anabolic window", "30 gram limit", "egg yolk bad", "soy testosterone", "soy estrogen", "protein damages kidney", "bro science", "gym myths"],
  "supplements-question": ["whey lena chahiye", "should I take creatine", "creatine for teens", "protein powder safe", "pre-workout", "supplement chahiye kya"],
  "teen-athlete": ["school sports diet", "teen athlete food", "cricket academy diet", "growing athlete", "u-16 diet", "bacche ka sports diet"],
  "cricket": ["cricket diet", "match day food", "fast bowler diet", "tea break snack", "cricket heat", "fielding all day"],
  "party-eating": ["wedding season diet", "shaadi khana gym", "party and gym", "team dinner", "drinks after match", "sangeet week", "eating out athlete"],
  "dorm-athlete": ["dorm protein", "college athlete food", "no kitchen protein", "dining hall protein", "hostel protein", "PG mein protein"],
  "older-lifter": ["lifting after 40", "strength at 45", "dad strength", "longevity training", "muscle after 50"],
  "sleep-recovery": ["recovery food", "sore muscles", "sleep and gains", "rest day food", "overtraining"],
  "make-at-home": ["healthy samosa", "baked samosa", "protein bar homemade", "high protein snacks indian", "healthy pizza", "protein chaat", "paneer tikka at home", "healthy kulfi", "homemade cold coffee"]
}
```

## Sources

The full table, with how each source was read, is in [`raw/sources-read.md`](raw/sources-read.md). Short list:
S1 Morton 2018 BJSM · S2 Trommelen 2023 Cell Rep Med · S3 Reed 2021 Reprod Toxicol · S4 Schoenfeld 2017 J Sports Sci ·
S5 Ralston 2017 Sports Med · S6 Schoenfeld 2016 Sports Med · S7 Schoenfeld 2017 JSCR · S8 Schoenfeld 2013 JISSN ·
S9 Mountjoy 2023 IOC REDs · S10 Kerksick 2017 ISSN timing · S11 Impey 2018 Sports Med · S12 LaBotz 2016 AAP Pediatrics ·
S13 Kreider 2017 ISSN creatine · S14 Jeukendrup 2014 Sports Med · S15 Areta 2013 J Physiol · S16 van Vliet 2017 AJCN ·
S17 Abou Sawan 2018 AJP Cell · S18 Iraki 2019 Sports · S19 Lamon 2021 Physiol Rep · S20 Parr 2014 PLoS One ·
S21 Gorissen 2018 Amino Acids · S22 van Vliet 2015 J Nutr · S23 Mathai 2017 BJN · S24 FAO 2013 FNP 92 ·
S25 Herreman 2020 Food Sci Nutr · S26 Kashyap 2019 AJCN · S27 Shivakumar 2019 AJCN · S28 Kashyap 2018 AJCN ·
S29 Hegde 2025 AJCN · S30 Shivakumar 2018 IJMR · S31 Thomas 2016 AND/DC/ACSM · S32 Sim 2019 EJAP ·
S33 Alaunyte 2015 JISSN · S34 Nunes 2022 JCSM · S35 Matsumoto 2023 J Nutr · S36 Mazzulla 2020 J Nutr ·
S37 Moore 2024 APNM · S38 Currier 2023 BJSM · S39 AAP HealthyChildren teen protein · S40 NIH ODS exercise fact sheet ·
S41 USDA FDC SR Legacy API · S42 IFCT 2017 via foods.json · S43 Boeck 2024 Food Funct · S44 Kashyap 2024 J Nutr ·
S45 Kato 2018 J Nutr.
None of the do-not-cite list (Wansink, Tian 2018, Storhaug 2017, Gawash 2023) is used.
