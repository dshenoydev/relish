# 17s — Sleep × exercise × nutrition, the unsolved list, and who funds the science

Queen file, 2026-10-28. Raw worker files: `raw/a-triangle.md`, `raw/b-unsolved.md`, `raw/c-funding.md`.
Method: about 40 fetches. PubMed abstracts came through NCBI E-utilities, because the PubMed web pages showed a
captcha. I read every abstract in full. Web pages came through curl or WebFetch. Anything I could not read is
marked UNRESOLVED or "title-level". Wansink, Tian 2018, Storhaug 2017 and Gawash 2023 are not used.

## Summary
- **Sleep feeds muscle.** One sleepless night cut muscle protein synthesis (MPS) by 18%. In the same study
  cortisol rose 21% and testosterone fell 24% (Lamon 2021, n=13). Five nights of 4 h lowered glucose
  tolerance, mitochondrial function and protein synthesis. Interval training during those nights blunted
  all three (Saner 2021). Slow-wave sleep and growth hormone fall together from the mid-30s (Van Cauter 2000).
- **Sleep steers appetite.** Short sleep raised ghrelin and lowered leptin, both in the lab (Spiegel 2004) and
  in a cohort of 1,024 adults (Taheri 2004). In a real-life RCT, 1.2 h more sleep a night cut intake by
  about 270 kcal/day (Tasali 2022). Candidate mechanisms are reward-circuit changes and the endocannabinoid
  2-AG (Greer 2013; Hanlon 2016).
- **Exercise helps sleep**, with small-to-moderate effects (Kredlow 2015, 66 studies). Caffeine reliably
  harms sleep (Clark & Landolt 2017). Adenosine as the sleep-pressure signal comes from cat microdialysis
  (Porkka-Heiskanen 1997).
- **Protein before bed.** The evidence is casein *drinks* in young men, mostly from one Maastricht lab. No
  dahi, paneer or milk study measured MPS. The one whole-food test (cottage cheese) measured metabolism only.
  Relish should say exactly that.
- **Unsolved list (13 items).** Why sleep loss favours high-energy food; responder variance (muscle gain
  ranged from −2% to +59%); anabolic resistance; DEC2/ADRB1 short sleepers; microbiome causality (95% of
  rodent-transfer studies "transfer" disease); durability of sleep extension; DRIs beyond deficiency.
- **Funding.** Sugar Research Foundation documents (Kearns 2016/2017). Coca-Cola's Global Energy Balance
  Network, which disbanded in Dec 2015 (NYT, AP, Serodio 2020). OR 7.61 for sponsor-favourable conclusions in
  beverage trials (Lesser 2007). RR 5.0 in SSB reviews (Bes-Rastrollo 2013). 95% of the 2020 DGAC had COIs
  (Mialon 2022), which Kraak 2023 rebuts. **Fairness anchor:** the pooled meta-analysis shows a non-significant
  RR of 1.31 and no quality difference (Chartres 2016). Funding is a reason to check, not a verdict.
- **Reference values.** US EAR, RDA, AI and UL (ODS), and FDA Daily Values. ICMR-NIN 2020 added EARs, recommends
  them over the RDA for planning, cut energy needs and set protein at EAR 0.66 / RDA 0.83 g/kg/day.
- 9 articles are proposed, including "Unsolved: questions nutrition can't answer yet" and "Who paid for that
  study?".

## Already covered (extend, don't duplicate)
- `after-a-bad-night` (Slept four hours. Now what?): Spiegel 2004, Greer 2013, Al Khatib 2017, Axelsson 2026.
  It covers the appetite side well, so new articles should not re-explain ghrelin/leptin at length.
- Spiegel 2004 is also cited in belly-fat-truth, get-lean-without-losing-it, finals-season, wedding-season,
  winter-dark-at-4, vacation-mode, lose-fat-keep-your-mind, longevity-without-hype, recomp-for-real ("lift, eat
  dal, sleep") and office-party-december.
- Caffeine timing (Drake 2013, Gardiner 2023) is in chai-and-coffee-math, finals-season, meeting-day-plate,
  night-shift-plate, road-warrior and the-long-grey. Alcohol and sleep (Ebrahim 2013) is in dry-month-plate.
  Beauty sleep (Axelsson 2010, Sundelin 2017) is in look-good-side-effect, photo-day-calm and glow-up.
- Atlas: `behavior-p.json` `stress-sleep` (Al Khatib, +385 kcal). `timing.json` covers late eating and the
  Brigham crossover (Vujović 2022), meal-to-bedtime, and fibre/saturated fat vs sleep arousals. Bedtime ice
  cream is in `treats.json` and tart cherry / sleepy-girl mocktail in `myths.json`.
- Research: `research/02-nutrition-science-data/raw/evidence-grading-systems.md` (Lesser 2007, Chartres 2016,
  "who paid?" as a downgrade factor). `key-topics-evidence-map.md` (Tasali 2022). `research/16-go-live/b-...`
  (Tasali). `research/00-king/cross-queen-synthesis.md` #26 (independence page).
- **Not yet covered anywhere in src:** sleep→MPS, GH/SWS, testosterone, exercise→sleep, pre-sleep protein,
  anabolic resistance, short-sleeper genetics, sugar-industry history, GEBN, DGAC COI, EAR vs RDA vs DV, how to
  read a disclosure.

## A. The triangle

| Link | Mechanism | Evidence | Human/animal | Source | Strength |
|---|---|---|---|---|---|
| Sleep loss → lower MPS | 1 night awake: FSR −18%, cortisol +21%, testosterone −24%; degradation markers unchanged | Randomised crossover, n=13 (7M/6F) | Human | Lamon 2021 | Moderate (acute) |
| Sleep debt → catabolic state | ↑cortisol, ↓testosterone/IGF-1 → ↓synthesis, ↑degradation | Hypothesis paper, no data | Human + rat literature | Dattilo 2011 | Hypothesis |
| Short sleep week → metabolic hit; exercise buffers | 5×4 h: ↓glucose tolerance, ↓mitochondrial respiration, ↓sarcoplasmic PS; not seen with 3 HIIE sessions | Allocated 3-group trial, n=24 men | Human | Saner 2021 | Low–Moderate |
| Slow-wave sleep ↔ growth hormone | GH pulse after sleep onset tracks SWS; both fall early adulthood→midlife (SWS 18.9%→3.4%) | Pooled lab data n=149 men; drug (GHB) study n=8 | Human | Van Cauter 2000; 1997 | Moderate (link); Low (muscle relevance) |
| Sleep restriction → ↓testosterone | 8 nights × 5 h: daytime T −10–15% | Lab, n=10 men | Human | Leproult & Van Cauter 2011 | Low–Moderate |
| Short sleep → ↑ghrelin, ↓leptin, ↑hunger | Lab: leptin −18%, ghrelin +28%, carb-dense appetite +33–45%. Cohort: 5 h vs 8 h, leptin −15.5%, ghrelin +14.9% | Crossover n=12; cohort n=1,024 | Human | Spiegel 2004; Taheri 2004 | Moderate |
| Sleep loss → reward-driven eating | ↓frontal/insular, ↑amygdala food responses; amplified afternoon 2-AG peak; less snack inhibition | fMRI; crossover 4 nights | Human | Greer 2013; Hanlon 2016 | Low–Moderate |
| More sleep → less intake | +1.2 h/night → −270 kcal/d (DLW, free-living, 2 wk) | RCT n=80 | Human | Tasali 2022 | Moderate |
| Exercise → better sleep | Acute: small ↑TST, SWS; moderate ↓WASO. Regular: moderate ↑quality | Meta-analysis, 66 studies | Human | Kredlow 2015 | Moderate |
| More sleep → athletic performance | +111 min/night: sprint 16.2→15.5 s, shooting +9% | Uncontrolled, n=11; review says mixed | Human | Mah 2011; Fullagar 2015 | Low–Moderate |
| Adenosine = sleep pressure | Basal forebrain adenosine rises with waking, falls in recovery sleep | Microdialysis | **Animal (cats)** | Porkka-Heiskanen 1997 | Moderate (mechanism) |
| Caffeine → worse sleep | ↑latency, ↓TST/efficiency, ↓SWS; dose/timing effects; adenosine-gene variants | Systematic review | Human | Clark & Landolt 2017 | High |
| Sleep loss → ↓muscle glycogen | 30 h awake: pre-exercise glycogen 209 vs 274 mmol/kg dw; slower sprints | Crossover n=10 men | Human | Skein 2011 | Low |
| Brain glycogen restored in sleep | Theory | Review/hypothesis (abstract not read) | Mostly animal | Benington & Heller 1995 | Hypothesis, title-level |
| Pre-sleep protein → overnight MPS | 40 g casein drink: protein balance ↑, mixed MPS +22% (P=0.05). Evening lifting adds 31–37% | RCTs n=16, n=24; review | Human (young men; casein drinks) | Res 2012; Trommelen 2016; Snijders 2019 | Moderate (drinks); Very low (dahi/paneer) |
| Whole-food pre-sleep protein | Cottage cheese = casein drink for next-morning REE/appetite; MPS not measured | Crossover n=10 women | Human | Leyh 2018 | Low |
| Late eating vs the clock | Isocaloric late eating: ↑hunger, ↑ghrelin:leptin, ↓waking EE, adipose genes toward storage | Controlled crossover | Human | Vujović 2022; Chaput 2023 review | Moderate |

## B. Unsolved

| Observation | Why it matters | What would test it | Source |
|---|---|---|---|
| Sleep loss raises intake beyond the extra energy burned awake, especially of palatable, high-energy food | Hormones alone don't explain it, so reward systems are implicated | Crossover restriction plus reward/endocannabinoid manipulation, buffet intake | Hanlon 2016; Spiegel 2004; Greer 2013; Chaput 2023 |
| Training response varies hugely (muscle size −2% to +59%) | "Average" advice may fit few people | Repeated-trial designs separating true responder variance from noise; sleep and diet as moderators | Hubal 2005 |
| Ageing muscle resists amino acids and exercise, but basal turnover is unchanged | Cause unknown; remedies (leucine, protein spread) are partial | Sleep-improvement RCT in older adults with MPS and lean-mass outcomes | Breen & Phillips 2011; Lamon 2021 |
| Acute MPS dips after bad nights: do they add up to muscle loss? | Shift workers, parents, students | 12-week sleep-extension RCT in short sleepers who train; DXA/MRI; D2O MPS | Lamon 2021; Saner 2021; Dattilo 2011 |
| Sleep extension cut 270 kcal/day for 2 weeks: does it last? | Could be a cheap obesity tool | 6–12 month RCT with doubly labelled water | Tasali 2022 |
| DEC2 and ADRB1 mutation carriers need less sleep. Do they escape the costs? | Would tell us what sleep is *for* | Metabolic phenotyping of genotyped carriers vs habitual short sleepers | He 2009; Shi 2019 |
| 95% of human-microbiota rodent studies "transfer" disease | Microbiome causal claims may be overstated | Pre-registered blinded transfers with negative controls; human mediation trials | Walter 2020 |
| Identical meals give very different glucose responses | Personalised nutrition is promising, but are outcomes better long term? | Independent long RCT with hard endpoints | Zeevi 2015 |
| Does food protein before bed (dahi, paneer, milk) match casein drinks? | Relish can't claim it yet | Stable-isotope crossover: paneer/dahi vs casein; women; South Asian participants | Res 2012; Trommelen 2016; Snijders 2019; Leyh 2018 |
| Slow-wave sleep and GH collapse by midlife, not old age | Unknown whether restoring SWS matters | Non-drug SWS-enhancement RCT with GH and body composition | Van Cauter 2000 |
| How and how much sleep loss hurts sport performance | Review says the "mechanisms ... remain uncertain" | Powered, sport-specific partial-restriction crossovers | Fullagar 2015 |
| DRIs are built on deficiency. Can they target chronic disease? | Every RDA/EAR table inherits this limit | Methods work on intake–response models (options laid out) | Yetley 2017 |
| Can nutritional epidemiology be reformed? | Reliability of observational diet claims | (Viewpoint, read title-level only) | Ioannidis 2018 |

## C. Funding and guidelines

| Finding | Source | Strength |
|---|---|---|
| The Sugar Research Foundation set the objective of, supplied articles for and saw drafts of a 1965 NEJM review blaming fat and downplaying sucrose. Funding was undisclosed | Kearns 2016 JAMA IM | High (primary documents); one historical case |
| The SRF ended "Project 259" rat studies hinting at sucrose harms and never published them | Kearns 2017 PLoS Biol | Moderate (documents) |
| Coca-Cola gave $1.5M to start GEBN and ~$4M since 2008 to two founders. The network's message was exercise over calorie-cutting | O'Connor, NYT 2015 | Moderate (journalism + open records) |
| GEBN disbanded on 1 Dec 2015. Colorado returned $1M. Emails showed Coke helped pick leaders and edit the mission statement | AP via CBS News 2015; Serodio 2020 (18,036 pages of emails) | Moderate–High |
| Industry-funded agendas skew topics: 40.7% of Coke/Mars-funded papers were on physical activity, 10.8% on processed foods | Fabbri 2018 | Moderate |
| Beverage trials: 0% unfavourable conclusions with all-industry funding vs 37% with none. OR 7.61 (1.27–45.73) | Lesser 2007 PLoS Med | Moderate (wide CI) |
| SSB–weight systematic reviews with industry COI were 5× as likely to find no association (RR 5.0, 1.3–19.3) | Bes-Rastrollo 2013 PLoS Med | Moderate (17 reviews) |
| **Pooled:** industry-sponsored nutrition studies were more often favourable (RR 1.31, 0.99–1.72), not significant, with no quality difference | Chartres 2016 JAMA IM | Moderate; the fairness anchor |
| Tobacco analogue: author affiliation was the only predictor of "passive smoking not harmful" (OR 88.4) | Barnes & Bero 1998 | High (for tobacco) |
| Nestle's tally: 156 of 168 industry-funded studies were favourable (she calls the collection "somewhat haphazard") | Nestle, Food Politics 2016; *Unsavory Truth* 2018 | Low (non-systematic) |
| 95% of the 20 DGAC 2020 members had food/pharma COIs, not publicly disclosed | Mialon 2022 | Moderate |
| Rebuttal: the COIs were listed out of context, and USDA ethics found members compliant | Kraak 2023 | Moderate; present both sides |
| EAR = needs of 50% of healthy people. RDA = 97–98%. AI = used when evidence is thin. UL = upper safe limit. DV = FDA's single label number | NIH ODS; FDA | High (definitions) |
| ICMR-NIN 2020 adds EARs (2010 had RDA only) and recommends EAR for planning, noting "EARs are approximately 80% of the RDA". Protein EAR 0.66, RDA 0.83 g/kg/day. Sedentary energy needs: men 2110 kcal, women 1660 kcal | ICMR-NIN 2020 brief note | High (official). Note: it gives the RDA as both the 97.5th and the 95th percentile |
| DRIs work for deficiency. Chronic-disease endpoints are hard, and values were sometimes not set despite evidence | Yetley 2017 AJCN | High (official working group) |
| ICMJE journals require trial registration before the first enrolment, to stop selective reporting | ICMJE | High |

## How to read a study's funding (checklist)
1. **Find the Funding and Conflict of Interest sections.** On PubMed they sit under the abstract ("Conflict of
   interest statement"). Read both. Funding pays for the study. COI covers the authors' other money (consulting,
   boards, talks).
2. **Ask who benefits from the conclusion.** Is the funder the maker of the food or drink tested (Lesser 2007),
   or a trade group or "institute"? Check what an unfamiliar name actually is. GEBN looked like an independent
   nonprofit.
3. **Check the registry.** Search the trial ID (NCT…, CTRI/… for India) on ClinicalTrials.gov or the WHO ICTRP.
   Compare the registered primary outcome with the one reported. A switched outcome is a red flag (ICMJE). No
   registration for a trial published after 2005 is a red flag too.
4. **Look at the question, not just the answer.** Industry funding shapes *what gets studied* (Fabbri 2018). Is
   the study asking whether exercise offsets soda instead of whether soda causes harm?
5. **Look for independent replication.** Has a group with no stake found the same thing? A single study
   tied to the manufacturer is a hypothesis, not a fact.
6. **Prefer independent syntheses.** Cochrane, WHO and national bodies (NIN, NASEM) with published COI
   management, GRADE ratings and pre-registered protocols (PROSPERO).
7. **Don't overcorrect.** The pooled evidence shows a tendency toward bias, not proof (Chartres 2016). Many good
   trials have industry money, and declared ties are a disclosure, not a confession. Judge methods first:
   randomisation, blinding, sample size, pre-registration.
8. **Undisclosed is worse than disclosed.** The sugar (Kearns 2016) and GEBN (Serodio 2020) cases did the harm
   through *hidden* funding.

## Proposed articles
Each article has 3 sections × 4–5 steps. Every step is a claim with its source. Voice: older sister who
reads. No supplements: casein-drink findings are reported as evidence, never as a recommendation.

### 1. `sleep-is-training` — "Sleep is part of the workout"
Audience: gym-goers, recomp, students who lift.
- **What one bad night does:** (1) One sleepless night cut muscle-building by 18% the next day [Lamon 2021].
  (2) In the same study cortisol rose about a fifth and testosterone fell about a quarter [Lamon 2021].
  (3) Muscle breakdown markers didn't move; the dip was in *building* [Lamon 2021]. (4) A week of 5 h nights cut
  daytime testosterone 10–15% in young men [Leproult 2011].
- **Why sleep builds:** (1) The biggest growth-hormone pulse comes soon after you fall asleep, in deep sleep [Van
  Cauter 1997]. (2) Deep sleep shrinks from about 19% to 3% of the night between your 20s and late 30s
  [Van Cauter 2000]. (3) Sleep loss also drains muscle glycogen, and sprints slow [Skein 2011]. (4) This was
  first proposed as a hypothesis; the human tests are recent and small [Dattilo 2011; Lamon 2021].
- **Your short-sleep week plan:** (1) Keep training: interval sessions protected glucose handling and protein
  synthesis during 5 nights of 4 h [Saner 2021]. (2) Extending sleep sped up college players' sprints
  [Mah 2011]. (3) Exercise helps you sleep back [Kredlow 2015]. (4) Cut caffeine late in the day [Clark &
  Landolt 2017]. (5) Dal and dahi through the day: total protein matters most (cross-link the atlas planner).

### 2. `sleep-more-eat-less` — "Sleep more, eat less? The trial"
Audience: people trying to lose fat; night owls.
- **The trial:** (1) 80 short sleepers got one sleep-coaching session [Tasali 2022]. (2) They slept about 1.2 h
  more [Tasali 2022]. (3) They ate about 270 kcal a day less, measured, not self-reported [Tasali 2022].
  (4) The more sleep they gained, the less they ate [Tasali 2022].
- **Why:** (1) Short sleep shifts ghrelin up and leptin down (link to `after-a-bad-night`, don't repeat it)
  [Spiegel 2004; Taheri 2004]. (2) A reward chemical, 2-AG, peaks higher and later after short nights
  [Hanlon 2016]. (3) People sleeping less found it harder to resist snacks [Hanlon 2016]. (4) The brain's
  "is this worth it?" regions go quiet [Greer 2013].
- **Honest limits and a start:** (1) The trial lasted 2 weeks, so durability is unknown [Tasali 2022].
  (2) Late eating raises hunger even with identical food [Vujović 2022]. (3) A fixed wake time and a wind-down
  are what the coaching targeted (check the Tasali full text before listing specifics). (4) Lapse ≠ relapse
  script and referral line (fat-loss rule).

### 3. `move-today-sleep-tonight` — "Move today, sleep tonight"
Audience: desk workers, new parents, anyone with insomnia-ish nights.
- **What exercise does for sleep:** (1) Across 66 studies, a single session helped a little; regular exercise
  helped sleep quality moderately [Kredlow 2015]. (2) Waking in the night improved the most after a session
  [Kredlow 2015]. (3) Intensity didn't matter much; consistency did [Kredlow 2015]. (4) Exercise also blunted the
  metabolic hit of a short-sleep week [Saner 2021].
- **The caffeine half:** (1) Sleep pressure builds as adenosine accumulates (shown in animals) [Porkka-Heiskanen
  1997]. (2) Caffeine delays sleep, shortens it and thins deep sleep [Clark & Landolt 2017]. (3) Some people are
  genetically more sensitive, and older adults more so [Clark & Landolt 2017]. (4) Link to `chai-and-coffee-math`
  for timing.
- **A week to try:** (1) A walk after dinner (link `the-walk-after`). (2) Morning or afternoon sessions; time
  of day moderated effects [Kredlow 2015]. (3) Rate sleep 1–5; no trackers or streaks (health-safety rule).
  (4) If insomnia lasts, see a clinician (referral line).

### 4. `dahi-before-bed` — "Dahi before bed? What we know"
Audience: lifters, vegetarians chasing protein, 40+.
- **What the studies did:** (1) Young men drank 40 g of casein before sleep after evening training [Res 2012].
  (2) It was digested overnight and improved protein balance [Res 2012]. (3) Evening lifting plus 30 g casein
  raised overnight muscle building 31–37% [Trommelen 2016]. (4) Over months, it helped size and strength in
  trials [Snijders 2019].
- **What they didn't do:** (1) They used drinks, not food [Res 2012; Snijders 2019]. (2) Most came from one lab
  (Maastricht), some with sports-drink-institute affiliations [Trommelen 2016]. (3) The only food test,
  cottage cheese, checked metabolism, not muscle [Leyh 2018]. (4) No study has tested dahi or paneer.
- **What to do:** (1) Daily protein total first (planner link). (2) If you're hungry at night, a bowl of dahi
  is a fine choice, and it didn't spoil breakfast appetite in trials [Snijders 2019; Leyh 2018].
  (3) Late heavy meals and reflux: link `timing.json`. (4) "Unsolved" link: someone should run this study.

### 5. `deep-sleep-after-40` — "Ageing muscle, deep sleep, and protein"
Audience: 40+, parents of teens, older adults (links `strong-at-65`).
- **What changes:** (1) Deep sleep falls sharply by midlife, not old age [Van Cauter 2000]. (2) Growth hormone
  falls with it [Van Cauter 2000]. (3) Ageing muscle responds less to protein and exercise, which is called
  anabolic resistance [Breen & Phillips 2011]. (4) Basal muscle turnover itself doesn't change [Breen &
  Phillips 2011].
- **What helps:** (1) Spread protein across meals [Breen & Phillips 2011]. (2) Lighter, high-volume lifting also
  works [Breen & Phillips 2011]. (3) Exercise improves sleep quality [Kredlow 2015]. (4) Older adults are more
  caffeine-sensitive [Clark & Landolt 2017].
- **What nobody knows yet:** (1) Whether poor sleep causes part of the anabolic resistance [Lamon 2021, framed as
  open]. (2) Whether restoring deep sleep restores anything [Van Cauter 2000]. (3) Why responses vary so much
  [Hubal 2005]. (4) Link to the Unsolved article.

### 6. `unsolved-nutrition` — "Unsolved: questions nutrition can't answer yet"
Audience: curious readers, students, scientists, athletes, funders.
- **Appetite and sleep mysteries:** (1) Sleep loss raises intake beyond the energy it costs, and the reason is
  unclear [Hanlon 2016]. (2) Does the sleep-extension effect last past 2 weeks? [Tasali 2022]. (3) DEC2 and ADRB1
  short sleepers: do they escape the costs? [He 2009; Shi 2019]. (4) Why deep sleep collapses by 40 [Van Cauter
  2000].
- **Muscle mysteries:** (1) Some people gained 59% muscle size, others none, on the same program [Hubal 2005].
  (2) What causes anabolic resistance? [Breen & Phillips 2011]. (3) Do bad-night dips add up? [Lamon 2021; Saner
  2021]. (4) Does food protein before bed work like casein drinks? [Leyh 2018; Snijders 2019].
- **Method mysteries:** (1) 95% of rodent microbiome-transfer studies "worked", which is too good to be true
  [Walter 2020]. (2) Identical meals, different glucose: does personalising help long term? [Zeevi 2015].
  (3) Reference values are built on deficiency, and chronic disease is harder [Yetley 2017]. (4) Each item ends
  with "the study that would answer it" (from the B table). (5) Invite readers to suggest questions (the
  community block).

### 7. `who-paid-for-that-study` — "Who paid for that study?"
Audience: everyone; especially readers forwarded WhatsApp health claims.
- **When money shaped the story:** (1) In the 1960s a sugar group set the goal of a famous review that blamed
  fat, and the funding was undisclosed [Kearns 2016]. (2) It ended rat studies that looked bad for sugar
  [Kearns 2017]. (3) A soda company funded a network telling people to exercise more and worry less about
  calories [O'Connor 2015]. (4) Its emails showed it helped pick the leaders, and the network shut down
  [AP/CBS 2015; Serodio 2020].
- **What the numbers say:** (1) Beverage trials fully funded by industry had no unfavourable conclusions;
  independent ones had 37% [Lesser 2007]. (2) Sugary-drink reviews with industry ties were 5× as likely to find
  "no link" [Bes-Rastrollo 2013]. (3) Funders also pick the *questions*, e.g. exercise over soda [Fabbri 2018].
  (4) Pooled across nutrition, the tilt was real but not statistically certain [Chartres 2016].
- **How to check in 2 minutes:** (1) Scroll to Funding and Conflicts [checklist]. (2) Look up the trial ID on
  ClinicalTrials.gov or CTRI [ICMJE]. (3) Ask whether independent groups found the same. (4) Hidden money is
  the real red flag; disclosed money is a prompt to check [Kearns 2016; Chartres 2016]. (5) Relish's own
  funding: link the independence page (cross-queen #26).

### 8. `rda-label-decoded` — "What your RDA really means"
Audience: label readers, parents, anyone using apps that show "% of RDA".
- **Four numbers:** (1) EAR covers half of healthy people's needs [ODS]. (2) The RDA covers nearly all (97–98%)
  [ODS]. (3) AI is used when the data are thin; UL is the safe ceiling [ODS]. (4) The label's %DV is one FDA
  number per nutrient, often but not always the RDA [ODS; FDA].
- **India's version:** (1) ICMR-NIN 2020 added EARs for the first time; 2010 gave only RDAs [NIN 2020]. (2) NIN
  says to plan diets with the EAR, not the RDA [NIN 2020]. (3) Adult protein: EAR 0.66, RDA 0.83 g per kg [NIN
  2020]. (4) Sedentary energy needs were cut (men 2110 kcal, women 1660 kcal) because global equations
  overestimate Indians' BMR [NIN 2020]. Mention energy needs as context only, never as a target (no calorie
  counting).
- **Limits:** (1) The values are for healthy people and built to prevent deficiency [Yetley 2017]. (2) Chronic
  disease is harder to build in [Yetley 2017]. (3) Individuals vary, which is why there are two numbers [NIN 2020].
  (4) Committees have conflicts too, and the debate is open [Mialon 2022; Kraak 2023].

### 9. `the-late-dinner-clock` — "Late dinner and your body clock"
Audience: students, IT shift workers, families who eat at 10 pm. Extends `timing.json`; check the atlas first
so this isn't a rewrite.
- **The tightest trial:** (1) The same food eaten later made people hungrier [Vujović 2022]. (2) It shifted the
  ghrelin:leptin ratio [Vujović 2022]. (3) People burned a little less while awake [Vujović 2022]. (4) Fat-tissue
  genes leaned toward storage [Vujović 2022].
- **Why the clock matters:** (1) "Circadian misalignment" means eating while your clock expects sleep [Chaput
  2023]. (2) Short sleep and late eating often travel together [Chaput 2023]. (3) More sleep cut intake in a real-
  life trial [Tasali 2022]. (4) Night-shift readers: link `night-shift-plate`.
- **Desi-dinner tweaks:** (1) Move the heavy part (rice, fried sides) earlier where life allows, as a
  sensible default graded honestly, as `timing.json` does. (2) Keep a light, protein-y late option (dahi, dal).
  (3) Two-week self-test, rating 1–5 [timing.json "tryThis" pattern]. (4) Limits: the trial was short and in
  people with overweight [Vujović 2022].

## Search lexicon
```json
{
  "sleep-and-muscle": ["sleep and muscle", "does sleep build muscle", "gains and sleep", "sleep recovery gym", "bad sleep workout", "no sleep lifting", "testosterone sleep", "growth hormone sleep", "deep sleep muscle"],
  "sleep-and-appetite": ["sleep more eat less", "short sleep hungry", "tired and hungry", "sleep weight loss", "sleep and cravings", "late night snacking tired"],
  "exercise-and-sleep": ["exercise for sleep", "workout insomnia", "walk to sleep better", "can't sleep exercise", "evening workout sleep"],
  "caffeine-adenosine": ["caffeine and sleep", "why chai keeps me up", "adenosine", "coffee before bed", "caffeine sensitivity"],
  "pre-sleep-protein": ["protein before bed", "casein at night", "dahi at night", "paneer before bed", "milk before sleep muscle", "night protein"],
  "ageing-muscle": ["anabolic resistance", "muscle loss after 40", "sarcopenia diet", "older adults protein", "deep sleep ageing"],
  "late-eating": ["late dinner", "eating late at night", "body clock eating", "circadian eating", "10 pm dinner"],
  "unsolved": ["what science doesn't know", "unsolved nutrition", "open questions nutrition", "short sleeper gene", "DEC2", "microbiome hype", "why diets work differently"],
  "funding": ["who funded the study", "industry funded research", "sugar industry study", "coca cola research", "conflict of interest nutrition", "can I trust this study", "sponsored study"],
  "reference-values": ["what is RDA", "EAR vs RDA", "daily value label", "percent daily value", "ICMR RDA", "NIN 2020", "how much protein India", "recommended dietary allowance meaning"]
}
```

## Sources
All abstracts were read in full via NCBI E-utilities unless marked.
- Lamon S et al. 2021. Physiol Rep 9:e14660. https://doi.org/10.14814/phy2.14660 (PMID 33400856)
- Dattilo M et al. 2011. Med Hypotheses 77:220-2. https://doi.org/10.1016/j.mehy.2011.04.017 (PMID 21550729)
- Saner NJ et al. 2021. Mol Metab 43:101110. https://doi.org/10.1016/j.molmet.2020.101110 (PMID 33137489)
- Van Cauter E, Leproult R, Plat L 2000. JAMA 284:861-8. https://doi.org/10.1001/jama.284.7.861 (PMID 10938176)
- Van Cauter E et al. 1997. J Clin Invest 100:745-53. https://doi.org/10.1172/JCI119587 (PMID 9239423)
- Leproult R, Van Cauter E 2011. JAMA 305:2173-4. https://doi.org/10.1001/jama.2011.710 (PMC4445839 full text read)
- Spiegel K et al. 2004. Ann Intern Med 141:846-50. https://doi.org/10.7326/0003-4819-141-11-200412070-00008
- Taheri S et al. 2004. PLoS Med 1:e62. https://doi.org/10.1371/journal.pmed.0010062
- Greer SM et al. 2013. Nat Commun 4:2259. https://doi.org/10.1038/ncomms3259
- Hanlon EC et al. 2016. Sleep 39:653-64. https://doi.org/10.5665/sleep.5546
- Tasali E et al. 2022. JAMA Intern Med 182:365-74. https://doi.org/10.1001/jamainternmed.2021.8098
- Kredlow MA et al. 2015. J Behav Med 38:427-49. https://doi.org/10.1007/s10865-015-9617-6
- Mah CD et al. 2011. Sleep 34:943-50. https://doi.org/10.5665/SLEEP.1132
- Fullagar HH et al. 2015. Sports Med 45:161-86. https://doi.org/10.1007/s40279-014-0260-0
- Porkka-Heiskanen T et al. 1997. Science 276:1265-8. https://doi.org/10.1126/science.276.5316.1265
- Clark I, Landolt HP 2017. Sleep Med Rev 31:70-8. https://doi.org/10.1016/j.smrv.2016.01.006
- Skein M et al. 2011. Med Sci Sports Exerc 43:1301-11. https://doi.org/10.1249/MSS.0b013e31820abc5a
- Benington JH, Heller HC 1995. Prog Neurobiol 45:347-60. https://doi.org/10.1016/0301-0082(94)00057-o (title-level; abstract unavailable)
- Res PT et al. 2012. Med Sci Sports Exerc 44:1560-9. https://doi.org/10.1249/MSS.0b013e31824cc363
- Trommelen J et al. 2016. Med Sci Sports Exerc 48:2517-25. https://doi.org/10.1249/MSS.0000000000001045
- Snijders T et al. 2019. Front Nutr 6:17. https://doi.org/10.3389/fnut.2019.00017
- Leyh SM et al. 2018. Br J Nutr 120:988-94. https://doi.org/10.1017/S0007114518002416
- Vujović N et al. 2022. Cell Metab 34:1486-98. https://doi.org/10.1016/j.cmet.2022.09.007
- Chaput JP et al. 2023. Nat Rev Endocrinol 19:82-97. https://doi.org/10.1038/s41574-022-00747-7
- He Y et al. 2009. Science 325:866-70. https://doi.org/10.1126/science.1174443
- Shi G et al. 2019. Neuron 103:1044-55. https://doi.org/10.1016/j.neuron.2019.07.026
- Breen L, Phillips SM 2011. Nutr Metab 8:68. https://doi.org/10.1186/1743-7075-8-68
- Hubal MJ et al. 2005. Med Sci Sports Exerc 37:964-72. PMID 15947721 (no DOI in record)
- Walter J et al. 2020. Cell 180:221-32. https://doi.org/10.1016/j.cell.2019.12.025
- Zeevi D et al. 2015. Cell 163:1079-94. https://doi.org/10.1016/j.cell.2015.11.001
- Yetley EA et al. 2017. Am J Clin Nutr 105:249S-285S. https://doi.org/10.3945/ajcn.116.139097
- Ioannidis JPA 2018. JAMA 320:969-70. https://doi.org/10.1001/jama.2018.11025 (title-level; no abstract)
- Kearns CE, Schmidt LA, Glantz SA 2016. JAMA Intern Med 176:1680-5. https://doi.org/10.1001/jamainternmed.2016.5394
- Kearns CE, Apollonio D, Glantz SA 2017. PLoS Biol 15:e2003460. https://doi.org/10.1371/journal.pbio.2003460
- O'Connor A. 9 Aug 2015. NYT Well. https://well.blogs.nytimes.com/2015/08/09/coca-cola-funds-scientists-who-shift-blame-for-obesity-away-from-bad-diets/
- AP via CBS News, 1 Dec 2015. https://www.cbsnews.com/amp/news/anti-obesity-group-funded-by-coke-global-energy-balance-network-disbanding
- Serodio P et al. 2020. Public Health Nutr 23:2647-53. https://doi.org/10.1017/S1368980020002098
- Fabbri A, Holland TJ, Bero LA 2018. Public Health Nutr 21:3422-30. https://doi.org/10.1017/S1368980018002100
- Lesser LI et al. 2007. PLoS Med 4:e5. https://doi.org/10.1371/journal.pmed.0040005
- Bes-Rastrollo M et al. 2013. PLoS Med 10:e1001578. https://doi.org/10.1371/journal.pmed.1001578
- Chartres N, Fabbri A, Bero LA 2016. JAMA Intern Med 176:1769-77. https://doi.org/10.1001/jamainternmed.2016.6721
- Barnes DE, Bero LA 1998. JAMA 279:1566-70. https://doi.org/10.1001/jama.279.19.1566
- Nestle M. 18 Mar 2016. Food Politics. https://www.foodpolitics.com/2016/03/six-industry-funded-studies-the-score-for-the-year-15612/
- Nestle M. *Unsavory Truth*. Basic Books 2018. https://www.basicbooks.com/titles/marion-nestle/unsavory-truth/9781541697119/ (publisher page only)
- Mialon M et al. 2022. Public Health Nutr. https://doi.org/10.1017/S1368980022000672
- Kraak VI 2023. Adv Nutr 14:432-7. https://doi.org/10.1016/j.advnut.2023.03.009
- NIH ODS. Nutrient Recommendations and Databases. https://ods.od.nih.gov/HealthInformation/nutrientrecommendations.aspx
- FDA. Daily Value on the Nutrition and Supplement Facts Labels. https://www.fda.gov/food/nutrition-facts-label/daily-value-nutrition-and-supplement-facts-labels
- ICMR-NIN 2020. Brief note on nutrient requirements, RDA and EAR. https://www.nin.res.in/rdabook/brief_note.pdf
- ICMJE. Clinical Trial Registration. https://www.icmje.org/recommendations/browse/publishing-and-editorial-issues/clinical-trial-registration.html

### UNRESOLVED
- That milk protein is about 80% casein (needed for the dahi/paneer line): not fetched.
- ICMR-NIN reference body weights of 65/55 kg: seen only in a search summary.
- FDA's "%DV high" threshold: not in the extracted text.
- BMJ coverage of GEBN: not fetched.
- The specific sleep-hygiene advice in Tasali 2022: full text not read.
