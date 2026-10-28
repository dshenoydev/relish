# Verification log: `src/atlas/data/timing.json`

Second pass, 2026-09-27. I read all 55 PubMed abstracts through NCBI E-utilities. Full text came from Europe PMC or PMC for Bermingham 2024, Kahleova 2014, Sabnis 2012, Shukla 2015 and ACG 2022. The Abell normal values came from the JNMT republication. I fetched every non-PubMed page (UNLV Berbesque, The Conversation, NIDDK, ANAD, NCCIH, carakasamhitaonline, California College of Ayurveda, MAPI, Banyan, Easy Ayurveda x2, Wikipedia) and checked ScienceDaily for Vujović's 4 h shift and n = 16. No ref is on `do-not-cite.json`.

## Numeric claims

| Item | Claim as written | Source says | Action |
|---|---|---|---|
| what-is-a-snack | PREDICT 854 UK adults, 95% snack, 2.28/day, 24% energy | N=854 after exclusions; 95% ≥1 snack/day; 2.28; 24 ± 16% | kept |
| what-is-a-snack | Frequency not linked; quality linked "weakly" | Frequency NS; quality links NS after multiple-testing correction | kept ("weakly" is fair) |
| what-is-a-snack | Almonds 43 g/day, 4 wk, 137 adults at diabetes risk, lower hunger, no weight gain, compensation | All in Tan & Mattes 2013 abstract | kept |
| what-is-a-snack | Distraction meta-analysis of 24 experiments, more at next meal | 24 studies; SMD 0.39 immediate, 0.76 later | kept |
| what-is-a-snack | "label changes what people choose next" | Hess: "may influence" | softened to "may change" |
| designed-to-snack | 146 person-days, 2,405 kcal/foray, ~90% of needs, 85% honey | UNLV abstract: 146 person-day follows, 921 h, 12 yr; 2,405 kcal ≈ 90% of est. TEE; 85% honey | kept |
| designed-to-snack | Hadza TEE equals Westerners after size adjustment | Pontzer 2012: no different after controlling for body size | kept |
| designed-to-snack | Honey is their favourite food | Marlowe 2014: men and women rank honey as favourite | kept |
| designed-to-snack | Microbes shift "as the diet swings between honey and fibrous tubers" | Smits 2017 abstract: annual cycling over 350 samples; no honey/tuber swing stated (tubers are year-round) | corrected to "as their diet changes" (also in Ayurveda seasonal item) |
| designed-to-snack | Three meals traced to navies and factory shifts | Conversation 2025: navy since 16th c.; Industrial Revolution workdays | kept |
| meal-frequency | 15 lean adults, 8.7 vs 8.6 MJ/day, same fat oxidation, more hunger on 6 meals | Ohkawara 2013: 7M 8F; 8.7 vs 8.6; 82 vs 80 g fat; hunger and desire AUC higher on 6M | kept |
| meal-frequency | 8 wk, 16 adults with obesity, 4.7% loss, no difference | Cameron 2010 exactly | kept |
| meal-frequency | 15-study meta-analysis; benefit rested on one study | Schoenfeld 2015 exactly | kept |
| two-meals-or-six | 54 T2D adults, −3.7 vs −2.3 kg, 12 wk, lower fasting glucose | Kahleova 2014 exactly | kept |
| two-meals-or-six | 50,660 Adventists, ~7 yr, 1–2 meals less BMI gain | Kahleova 2017: 7.42 y; 1–2 meals/d BMI reduction vs 3 | kept |
| two-meals-or-six | NIDDK: 5–6 small meals instead of 2–3 large | Page quote, reviewed Jan 2018 | kept |
| two-meals-or-six | Frequent meals "suit people who fill quickly or train hard" | No source for "train hard" | softened ("may suit people who fill quickly") |
| two-meals-or-six | Trial "under medical supervision with regular glucose checks" | Full text: medicines continued and adjusted if hypoglycaemia recurred; no glucose-check protocol stated | corrected |
| two-meals-or-six | ANAD 888-375-7767 | ANAD page: (888) 375-7767, Mon–Fri 9am–9pm CST | kept |
| protein-spread | 8 adults, 7-d crossover, ~30 g ×3 vs 11/16/63 g, 0.075 vs 0.056 %/h, 25% | Mamerow 2014: 31.5/29.9/32.7 vs 10.7/16.0/63.4 g; 0.075 vs 0.056; 25% | kept |
| protein-spread | 20 g q3h beat 10 g q1.5h and 40 g q6h | Areta 2013 exactly (24 trained men) | kept |
| protein-spread | Older adults: 2× RDA mattered, spread did not | Kim 2015 (52–75 y, 1.5 vs 0.8 g/kg) | kept |
| protein-spread | 100 g in one sitting built muscle >12 h, so "30 g ceiling is a myth" | Trommelen 2023: 100 g vs 25 g after exercise, >12 h | softened (post-exercise; "strict ceiling looks wrong") |
| protein-spread | ISSN 0.25 g/kg or 20–40 g every 3–4 h; 1.4–2.0 g/kg/d | Jäger 2017 exactly; 22 authors | kept |
| protein-spread rule | "in younger lifters even spreading added a smaller extra" | Mamerow participants were healthy adults (~37 y), not lifters | corrected |
| biggest-breakfast | Israeli 700/200 kcal, 12 wk, metabolic syndrome, better weight, glucose, TG | Jakubowicz 2013: 700/500/200 vs 200/500/700; TG −33.6% vs +14.6% | kept, plus caveat added that this group's effects are much larger than later trials found |
| biggest-breakfast | Big Breakfast: 30 adults, 4 wk each, 45:35:20 vs 20:35:45, same TEE and weight loss, lower hunger | Ruddick-Collins 2022 exactly | kept |
| biggest-breakfast | BMJ 13 RCTs, +260 kcal/d, +0.44 kg, mostly low quality | Sievert 2019: 259.79 kcal; 0.44 kg; mostly low quality | kept |
| spacing | "<10% of a standard meal at 4 h" / "over 90% of a meal within 4 h" | Abell consensus: ≤10% retained at 4 h for a low-fat egg-white test meal | softened (test meal specified; "richer meals take longer") |
| spacing | Every 5 h vs every 2 h, no difference in hunger | Leidy 2011: 3-EO q5h vs 6-EO q2h no difference in daily hunger | kept |
| spacing | Adventist authors suggest breakfast and lunch 5–6 h apart | Kahleova 2017 conclusion | kept |
| spacing | 93 Indian adults, 21 d, >30% evening/late night, <30% before noon | Gupta 2017 exactly | kept |
| late-eating | Meals 4 h later, food/sleep/light/activity controlled; hunger, ghrelin:leptin up, waking EE down, adipose genes toward storage | Vujović 2022 abstract; ScienceDaily: 4 h later, n=16 | kept |
| late-eating | 17% higher glucose at 8 pm vs 8 am | Morris 2015 exactly | kept |
| late-eating | 110 "students", body fat tracked meal timing vs melatonin onset | McHill 2017: 110 participants aged 18–22 | corrected to "young adults" |
| late-eating | 845 adults; +8.3% glucose, −6.7% insulin; melatonin 3.5× | Garaulet 2022 exactly | kept |
| last-bite | ACG: avoid meals 2–3 h before bed, conditional, low-quality evidence | ACG 2022 text: "conditional recommendation, low level of evidence" | kept |
| last-bite | OR 7.45 (3.38–16.4), 147 cases / 294 controls | Fujiwara 2005 exactly | kept |
| last-bite | 793 students, night waking OR 1.61 (1.15–2.27), not sleep latency | Chung 2020 exactly (adjusted OR 1.43) | kept |
| last-bite | Small snacks ~150 kcal not harmful | Kinsey 2015 abstract | kept |
| sugar-timing | 31 studies, 1,259 people, no mood benefit, more fatigue in 1st hour | Mantantzis 2019 exactly (carbohydrate, not only sugar) | kept; rule wording "sugar alone" corrected to "carbohydrate on its own" |
| sugar-timing | High-GI dinner, higher glucose after next breakfast | Wolever 1988 | kept |
| sugar-timing | "prediabetes, glucose after a 10 pm snack" | Diaz-Rizzolo 2025: 33 adults, prediabetes or diet-controlled T2D, last eating occasion at 10 pm | corrected |
| sugar-timing | "days with more sugar went with more arousals" | St-Onge 2016: 26 adults, one ad-lib day; % energy from sugar associated with arousals | softened |
| first-food | −28.6% at 30 min, −36.7% at 60 min, insulin −49.6% at 60 min, 11 T2D | Shukla 2015 full text; metformin-treated | kept; body "insulin by 40–50%" corrected to "about half at one hour" |
| first-food | Jakubowicz 2012, 32 wk, carb and protein breakfast better | 193 adults; regain 11.6 kg vs further loss 6.9 kg; erratum | kept; "same group" and "independent replication" added |
| ice-cream | HbA1c 5.54% vs 5.46%, late (≥9 pm) vs other snackers | Bermingham full text: late snackers had higher HbA1c | kept |
| ice-cream | "evening snacks tended to be energy-dense" | Bermingham cites other observational data for this; not its own finding | removed |
| your-own-rhythm | >50% of 93 ate over ≥15 h | Gupta 2017 exactly | kept |
| your-own-rhythm | MTNR1B carriers hit harder | Garaulet 2022 | kept |
| ayurveda warm-food | Cooked egg 91% vs raw 51% digested | Evenepoel 1998: 90.9 vs 51.3%, 5 ileostomy patients | kept (n added) |
| ayurveda warm-food | 37–60 °C drinks left stomach faster than 4 °C | Fujihira 2024: faster only at 5 and 10 min; Tmax trend p=0.085 | softened; verdict supported → partly |
| ayurveda fat | Carotenoids negligible with fat-free dressing | Brown 2004: 0/6/28 g oil, 7 adults | kept |
| ayurveda chewing | 10 of 16 experiments, hunger lower in meta-analysis | Miquel-Kergoat 2015; I² 93%, publication bias | softened; verdict supported → partly |
| ayurveda iced water | 2 °C water slowed contractions and cut next meal 19% vs body temperature | Fujihira 2020: 19% vs 37 °C; contractions lower vs **60 °C** only | corrected |
| ayurveda ginger | 1.2 g, 24 volunteers, 13 vs 27 min; dyspepsia faster, symptoms unchanged | Wu 2008: 13.1 vs 26.7 min; Hu 2011: 11 patients, 12.3 vs 16.1 min | kept |
| ayurveda walking | 41 T2D adults, 10 min after meals, 12% lower, most after dinner | Reynolds 2016: ratio 0.88; dinner 0.78 | kept |
| ayurveda walking | Pooled trials: walking breaks lower glucose and insulin | Buffey 2022: 7 trials | kept |
| ayurveda prakriti | Physician vs software kappa 0.77 | Rotti 2014: 80% concordance, κ 0.77 (3,416 men) | kept |
| ayurveda prakriti | Four experts, kappa 0–0.4 | Kessler 2019: 30 patients, 4 experts, κ 0–0.4 for prakriti and agni | kept |
| ayurveda dosha frequency | Vata 5, pitta 3, kapha 2 meals | Halpern page states exactly this | kept |
| ayurveda viruddha | Sabnis lists milk with fish | Full text: "Veerya Viruddha — fish + milk" | kept |

## Non-numeric claims and refs (sampled more than half)
- **Ayurveda intro:** it says plainly and respectfully that doshas and prakriti are not validated scientific constructs. Kept (74 words).
- **Prakriti verdict "unsupported":** Rotti, Govindaraj, Prasher and Chauhan are all cross-sectional associations, and the text calls them "unreplicated associations, not dietary predictions". Kept.
- **Verdicts:** after-digestion stays "partly". I removed the "no metabolic cost" phrase because Leidy measured appetite only. Fruit-alone, seasonal, dosha-frequency and viruddha stay "untested", and their text matches. Largest-meal stays "partly", with the Jakubowicz caveat added.
- **Practitioner and company pages:** mapi-dietary, riordan-food-combining and hebbar-fruits/ginger are typed `news`, and halpern-meal-frequency is typed `book`. All of these fall in the "Background" tier (data.js TYPE_TIER 5). Expertise lines now say "not a study" or "not evidence".
- **Ref fixes:** halpern year 2020 → 2017 (the page is dated July 2017 and quotes Halpern's book). riordan year 2022 → 2018 (published May 2018, updated 2026). jakubowicz-2013 and jakubowicz-2012 expertise lines now say they come from one group with effects larger than later trials. Expertise lines for McHill, Vujović (n=16), Shukla (metformin), Kahleova 2014 (oral drugs) and Hess (industry co-author) were made more precise.
- **Removed dennis-2010:** it was cited on the iced-water item, but it is about drinking water before meals and says nothing about temperature. It had no other use.
- **Other checks:** Charaka Ahara vidhi page confirms the warm, unctuous, after-digestion, pleasant-place, pace and no-talking rules. MAPI confirms "largest meal at noon" and "iced drinks dampen digestive fire". Banyan confirms "fruit ferments". Hebbar confirms that Charaka lists fruits with meals, and that the Bhavaprakasha gives ginger with salt before meals. Wikipedia confirms shatapawali means "100 steps".
- **Voice:** no banned words or hype, and no empty strings or arrays. Word limits were re-checked by script after the edits. The spacing body was trimmed to 130 words or fewer.

## Summary
Checked 62 numeric claims: kept 48, corrected 6, softened 7, removed 1 (the "energy-dense evening snacks" clause). Three of the kept rows also had an adjacent phrase corrected: the Jakubowicz caveat, the Shukla insulin figure and the Mantantzis rule. One ref was removed (dennis-2010) and two verdicts were downgraded from supported to partly (warm food, chewing). `node -e JSON.parse` passes. `node scripts/atlas/validate.mjs` reports 0 errors and 0 warnings.
