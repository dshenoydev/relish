# Verification: `src/atlas/data/hunger.json`

Date: 2026-09-27. Independent verifier (fresh context, not the queen that wrote the file).
Scope: 17 sections, 8 scenarios, 6 personas, 50 refs. Contract: PROTOCOL-6 File 8.

## Method
- All 39 PubMed-cited papers were pulled in one NCBI E-utilities `efetch` (abstract text) and read.
  For numbers or details that are not in the abstracts, I pulled the PMC full text: Gupta (Navratri)
  PMC5240068, Vujović PMC10184753 and Schembre PMC8898303.
- I fetched every web source with a browser user agent: the NIDDK Varady interview, the ANAD help and
  statistics pages, the NHS eating-disorders overview, Clemson HGIC bag-lunch safety, the USCCB Lent
  PDF (text extracted), the Wikipedia Ekadashi page, the Equip mechanical-eating article and the DGHS
  Tele-MANAS page. The CDC "Four steps" page returned 403 to curl, so I fetched it with WebFetch.
- I checked `research/00-king/do-not-cite.json`. No Wansink, Tian 2018 or Storhaug 2017 are cited,
  and no DOI or title matches. The two Levitsky papers have no Wansink authorship.

## Scenario "math" and key numbers: verified against the source
| Claim in JSON | Source says | Verdict |
|---|---|---|
| Skip ~624 kcal breakfast → lunch +144 kcal, net −408 kcal/day (Levitsky & Pacanowski 2013) | ad-lib breakfast averaged 624 kcal; lunch +144; net deficit 408 by day's end; crossover, Cornell metabolic unit | correct |
| 36-h fast, next day 12.2 vs 10.2 MJ, ~12 MJ deficit, ~1/6 made up, 24 lean adults (Johnstone 2002) | identical; 2/12 = 1/6 | correct. Abstract does not say randomised, so ref type rct → mechanism |
| 13 days at +35%, intake back to baseline, 1.3 of 2.3 kg lost over 21 d, ~14% higher EE, 12 adults (Levitsky 2005) | identical; 14+13+21 = 48 days | correct. Wedding math now states 1.3 of 2.3 kg |
| Nas 2017: 17 adults, chamber, EE +41 (no breakfast) / +91 (no dinner) kcal/d; post-lunch glucose +46% breakfast-skip vs dinner-skip day; 24-h glycaemia no different | identical | correct |
| Ogata 2019: 10 men, 6 days | post-lunch glucose higher on day 1; 24-h mean higher on day 6 under sedentary chamber conditions; repeated-measures (randomisation not stated) | clarified in text; type → mechanism |
| Sutton 2018: dinner before 3 pm, 5 wk, better insulin sensitivity without weight loss | 6-h window, men with **prediabetes**, controlled feeding crossover | population added wherever it was cited as "trials" |
| Jamshed 2022: 07:00–15:00 + ER, 14 wk, 90 adults, −2.3 kg vs ≥12 h window, ≈214 kcal/d | identical | correct |
| Spiegel 2004: hunger +24%, ghrelin +28%, leptin −18%, 12 men, randomised crossover | identical | correct |
| Cochrane 2026 (Garegnani): 22 RCTs, 1,995 people; IF vs dietary advice MD −0.33 (−0.92 to 0.26) percentage points, 21 studies, 1,430 people, low certainty | identical | correct |
| BMJ 2025 NMA (Semnani-Azad): 99 RCTs, 6,582 adults; ADF vs CER −1.29 kg (−1.99 to −0.59); not seen in trials ≥24 wk | identical | correct. The body said "under six months", which I changed to "shorter than 24 weeks" |
| Liu 2022 NEJM: 139 adults, −8.0 vs −6.3 kg, diff −1.8 (−4.0 to 0.4) | identical | correct |
| Lowe 2020 TREAT: 116 adults, between-group −0.26 kg, n.s. | identical | correct |
| Betts 2014: 33 lean adults, ≥700 kcal breakfast vs fast to noon, +539 kcal/d in, +442 kcal/d PAT, no weight difference | identical (21 women + 12 men) | correct |
| Sievert 2019 BMJ: 13 trials | +260 kcal/d (10 trials), +0.44 kg favouring skippers (7 trials) | the math was vague ("slightly more weight"), so I rewrote it with the actual numbers |
| Rolls 2006: portions +50% → intake +16%, sustained 2 days, 32 adults | identical | correct |
| Mamerow 2014: ~30 g/meal even vs skewed, MPS +25%, 8 adults, 7-d crossover | identical | correct |
| Kim 2015: 20 adults 52–75, total not pattern | identical | correct |
| Cummings 2001: ghrelin ~2× before meals, falls within 1 h, 10 people | identical | correct. Type cohort → mechanism |
| Vujović 2022: "four hours later" | meals delayed 250 min; adults with overweight/obesity; all meals shifted | "about four hours" and the population added. The unsupported "spreads hunger into the next day" line was removed |
| Qian 2022: depression-like mood +26.2%, anxiety-like +16.1% | identical | correct |
| Stunkard 2009: ≥25% after evening meal and/or nocturnal ingestions | identical | correct |
| Gupta 2017 PLoS One: 93 adults, 21 d, >30% of energy in evening/late night | identical | correct. The "long afternoon gaps produce this" inference was removed, and Gupta was dropped as support for the "holding off hunger" rule (it does not address that) |
| Fernando 2019: 70 publications, 2,947 people, returns to baseline 2–5 wk after | identical | correct |
| Trepanowski 2010: Greek Orthodox 180–200 d/yr, Lent 48 d | identical | correct |
| Pradella 2024: birth weight −3 g (−18 to 11); small cognitive deficit; low–moderate GRADE | identical | correct |
| Jäger 2017 ISSN: 20–40 g per dose every 3–4 h | identical | correct |
| ANAD stats: fewer than 6% medically underweight | page: "Fewer than 6% ... medically diagnosed as 'underweight'" | correct |
| Gap arithmetic 12:30 → 07:00 = 18.5 h; → 05:00 = 16.5 h | arithmetic | correct |

## Fixes made (softened or corrected; nothing invented)
- **Wolever 1988 (second-meal effect).** The paper found that low-GI dinners help and that *fibre at the
  same GI did not*. The rule "fibre-rich meal" and the body "high in fibre and protein" were changed to
  low-GI / whole pulses. I also added the paper's own fibre null result.
- **Navratri (Gupta 2017 review).** Makhana was dropped from the protein list, because the review
  names milk, curd, paneer and nuts as protein sources and mentions makhana only as fried
  preparations. The review's walk advice ("15–20 min walk followed by major meal") is ambiguous about
  order, so the rule now reads "around that meal".
- **"Every tradition exempts the sick, the pregnant and the nursing."** This was only verified for Catholic
  norms (USCCB PDF: ill, including diabetes, plus pregnant and nursing women, ages 18–59) and for
  Ramadan illness exemptions (IDF-DAR). The text now says exactly that, and adds that Navratri practice
  varies by family. The same fix was made in the faith scenario and the parent persona.
- **Who should not fast.** Varady (NIDDK) says ED history: should not; pregnancy: "probably shouldn't"
  (no studies); older adults: muscle-loss worry; insulin/sulfonylureas: adjust with the doctor. This is
  now worded precisely. "Underweight" was in the skim but missing from the rule and body, so I added it
  to both. The basis for teens and underweight people is stated honestly: the trials enrolled adults,
  mostly with overweight or obesity (Cochrane).
- **Polivy 1996.** "Held-off hunger" became "sustained restriction" (the review is about dieting and
  starvation). The unsourced "a snack at 3/10 usually beats a feast at 1" was removed.
- **Schembre 2022.** Hunger training is glucose-guided and was tested in 50 postmenopausal women; the
  text now says so. It no longer supports a "6–7/10 fullness" rule (the trial did not test fullness).
  The fullness number is now labelled a rule of thumb.
- **Other unsupported phrases removed.** "Hunger comes back later and smaller", "over 24 to 72 hours",
  "movement and heat" (now "energy expenditure"), "next morning hunger arrives earlier and stronger"
  (now "may"), "a 18-hour gap is within safe ranges" (now "ranges studied in trials, for healthy
  adults"), "no penalty for a single skipped meal" (now matches the Betts/Clayton reviews), "scheduled
  small meals keep intake up" (Landi abstract says multidimensional care plans), "hunger learns the
  clock" (now ghrelin rising before habitual meals).
- **BMJ NMA rule.** "Near-identical results in year-long trials" overstated the evidence, because only Liu
  2022 ran a year. The rule now states each finding separately.
- **Food-safety packing.** The CDC rule (2 h; 1 h above 90°F, i.e. 32°C) is quoted correctly. The parent
  and night-shift personas had "one hour in heat" or no heat rule, so I made both explicit (32°C).
  Clemson confirms two cold sources, an insulated bottle for hot food, and discarding leftovers. Its
  warning that gel packs "will not work for all-day storage" is consistent with the long-commuter
  rule (fridge on arrival, or no-fridge dinner).
- **Ref metadata.** Johnstone, Ogata and Cummings are now typed `mechanism` (not randomised RCTs). The
  Equip page is dated 2026 (last updated June 2026). Schembre and Ogata got their populations and
  designs added to `expertise`.

## Safety sweep
- **ED refer-out.** ANAD 1-888-375-7767 (verified on anad.org: free, Mon–Fri 9 am–9 pm CST) is now in
  every section and scenario that touches skipping, fasting or restriction. Before this pass it was
  missing from 7 sections and 6 scenarios. Religious fasts also carry Tele-MANAS 14416 (DGHS: 24x7,
  14416 or 1800-89-14416).
- **Who should not fast** now covers pregnancy (and nursing), diabetes on insulin/sulfonylureas, ED
  history, under 18, underweight, plus older adults (go gently) and athletes (RED-S).
- **Religious fasts.** The text is respectful and devotion-first, and says outright that these fasts
  are not weight tools. Ramadan (obligatory from puberty, illness exemptions), the Catholic Lenten fast
  (one full meal plus two smaller meals, ages 18–59), Greek Orthodox fasting and ekadashi (about 24 a
  year, from no grains or beans to no water) all match their sources. Ekadashi still rests on
  Wikipedia (labelled as an encyclopedia pointer); the owner may want a better source.
- **Language.** No clean/cheat/detox/guilt-free food words, and no calorie-counting advice. kcal appears
  only as study results. "Guilt-driven fasting" and "feast-then-punish loop" describe behaviours to
  avoid, not foods.

## Result
- The JSON parses (17 sections, 8 scenarios, 6 personas, 50 refs, all refs used).
- `node scripts/atlas/validate.mjs`: errors 0, warnings 0 (the full atlas run, including hunger.json).
- Every scenario `math` field is within 60 words, every `watch` within 30 and every `bestBet` within 50.

## Open for the owner
- Ekadashi source is Wikipedia only.
- The `--net` link check was not run (machine-headroom rule). All hunger.json URLs were fetched
  individually in this pass.
