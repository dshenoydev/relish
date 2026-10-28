# Verification: `src/atlas/data/table.json` (queen Table)

Verifier: independent agent, 2026-09-27. Scope: 10 digestion steps, 16 sections, 8 eating-out entries, 70 refs.

## Method
- All 64 PubMed-indexed refs: abstracts pulled via NCBI E-utilities (efetch). PMC IDs were converted to PMIDs through the PMC ID converter.
- Full text checked where the cited number is not in the abstract:
  - Power 2008 (insulin pulse peak at 4 min)
  - Steinert 2017 (CCK rises within 10–15 min)
  - Lee 2014 (small-bowel median 4.6 h; the ranges)
  - Urban 2016 (Indian cuisine 1,250 ± 324 kcal/meal)
  - Young & Nestle 2002 (cookies +700%, muffins +333%, bagels +195%)
  - den Besten 2013 (SCFA 60:20:20; colonocytes take up 95%)
  - Abell 2008 (>60% at 2 h and >10% at 4 h is delayed)
- Web and grey sources fetched:
  - NCHS Data Brief 322 (36.6%)
  - National Academies 2004 water release (2.7/3.7 L; 80/20; thirst; six litres or more for very active people in heat)
  - WHO 2015 sugars release (fruit juice counted as free sugars)
  - ICMR-NIN *Dietary Guidelines for Indians 2024*: full PDF, text extracted. Confirmed: 8 glasses, about 2 L; sugarcane juice 13–15 g/100 ml; 150 ml cup: brewed coffee 80–120 mg, tea 30–65 mg; 300 mg/day limit; tea and coffee kept at least 1 h before and after meals; "avoid reheating and reuse of left-over heated oils"
  - ANAD helpline page (HTTP 200)
- Every ref has `authors` and `expertise`. No Wansink papers, and nothing from `do-not-cite.json`. No moral food words (clean, cheat, guilt, detox, junk, sinful). No calorie-counting or streak language.
- The fullness section (`how-full-to-feel`) carries the ANAD refer-out in its body and in a rule. `does-understanding-help` also carries it.

## Claims confirmed as written (selection)
- **Chewing.** Li 2011: 30 men (16 lean, 14 obese), 11.9% less eaten, GLP-1/CCK up, ghrelin down. Zhu 2013: 21 men, CCK up, next meal unchanged (P = 0.85). Miquel-Kergoat 2015: 13 trials, −2.31 VAS, I² 93.4%, publication bias, lead author at Wrigley. The section is graded weak and says all of this.
- **Twenty-minute lag.** Kokkinos 2010: 17 men, 5 vs 30 min, PYY and GLP-1 AUC higher. Robinson 2014: 22 studies, SMD 0.45, no hunger difference up to 3.5 h. The number is correctly presented as a rule of thumb.
- **Eating speed.** Ohkuma 2015: 23 studies, BMI +1.78, OR 2.15. Andrade 2008: 30 women, 579 vs 646 kcal.
- **Fullness.** Llewellyn 2010: 2,402 pairs, 72% and 84%. Wardle 2008: 3,337 children. Wyatt 2021: 1,070 adults, r = 0.27 at 24 h; Zoe conflicts are noted in `expertise`.
- **Hara hachi bu** is graded weak. Fukkoshi 2015: 330 website users, men 1,997 vs 2,449 kcal, about 450 kcal. Kimura 2011: 290 men, OR 2.29. Willcox 2007 is described as a cohort, not a test of the rule.
- **Water.** Davy 2008: 24 overweight or obese adults, mean age 61, 500 ml, 13%. Dennis 2010: 48 adults aged 55–75, about 2 kg more lost; the meal effect was not significant at week 12. Karamanolis 2008: pH above 4 for 3 min, n = 12.
- **Tea and coffee with iron.** Hurrell 1999: black tea 79–94%, peppermint 84%, chamomile 47%, milk no help. Ahmad Fuzi 2017: 12 women, 37.2% to 18.1%. Morck 1983: coffee −39%, no effect 1 h before, same inhibition 1 h after.
- **Caffeine.** Gardiner 2023: 24 studies, −45 min sleep, +9 min to fall asleep, 8.8 h for coffee, 13.2 h for pre-workout.
- **Screens and company.** Gough 2026: 50 studies; concurrent SMD 0.12 (not significant), passive 0.27, later 0.42. Gonçalves 2019: 62 adults, 535 vs 591 kcal. Ruddock 2019: 42 studies, SMD 0.76 with friends, no effect with strangers. Kwon 2018: KNHANES, men. Dallacker 2019: r = .20 and .09.
- **Food order and temperature.** Flood-Obbagy 2009: 58 adults, −15%. Shukla 2019: 15 adults, peaks more than 40% lower. Flood 2007: 60 adults, −20%. Fujihira 2020: 11 men, −19% and −26%. Fujihira 2024: 20 adults over 65. Baskentli 2021.
- **Eating out.** Urban 2016: 1,205 kcal, chain vs non-chain not different, 92% above single-meal needs. Rolls 2002: +30%. Rolls 2006: +26% over 2 days. Crockett 2018: −47 kcal, low quality. Kosīte 2019: d = 0.07, +3%, n = 134. McCrory 2019: desserts +24 g and +62 kcal per decade; items +226%. Petimar 2019: −60 kcal in 104 restaurants. Jaworowska 2012: Indian median 4.73 g salt. Steyn 2014: 13–50%, protein often 50% of RDA. Gupta 2016: trans fat 0.1–30%.
- **Restaurant numbers.** All come from primary measurement studies (bomb calorimetry, lab salt analysis, gas chromatography, menu databases). There are no brand-quoted figures and no named chain. The "Cheesecake Factory-style" entry (`big-chain-sit-down`) uses Urban 2016 and Rolls only.

## Corrections made in `table.json`
| Where | Problem | Fix |
|---|---|---|
| `other-drinks` body | "across 22 trials, a drink ... increased the food eaten" overstated. The increase (343 kJ) is from the 12 pooled trials; the 22 trials showed no compensation. The trials were in adults aged 18–37. | Says young adults did not compensate across 22 trials, and food intake rose in the 12 pooled trials. |
| `alone-or-together` skim, body, rule | Dallacker's outcome is "nutritional health" (diet quality **and** BMI), not diet quality alone. | Changed to "better nutrition (diet quality and weight)". |
| `fast-food` watch and number | "the effect faded within a year" overstated. Petimar says the reduction *diminished* (+0.71 kcal/week, about 37 kcal back after a year). | Changed to "shrank over the following year". |
| `street-food` watch | Said the oil was "reused", but Gupta 2016 measured oils sampled from vendors, not reuse. | Now names the sampled vendor oils (Haryana villages, Delhi slum) and attributes the reuse warning to ICMR-NIN 2024 (verified in the PDF). |
| `acai-bowl` watch | "in trials" pluralised a single trial. | Now reads "In a Penn State trial, puréed apple filled people less than whole apple." |
| `food-temperature` rule | "or salad" is not supported by the cited soup trial (Flood 2007). | Salad removed; soup or light rasam kept. |
| `fruit-after-meals` body | "Fruit last ... a gentler glucose curve" extrapolated from Shukla, which tested carbohydrate order, not fruit. | Hedged to "going by food-order trials, probably". |
| `does-understanding-help` body | "to learn true hunger" is not what Schembre tested. The trial used glucose readings to guide meal timing. | Changed to "using glucose readings to time meals". |
| `thali-biryani` watch | "Biryani is rich in fat" was an uncited absolute. | Softened to "often made with generous oil or ghee". |

After the fixes, `node scripts/atlas/validate.mjs` gives 0 errors and 0 warnings. The JSON parses, and every eating-out `watch` is 30 words or fewer.

## Second task: senses raw file
In `research/09-innovation-frontier/raw/sound-light-and-the-senses-at-the-table.md`, the TL;DR, the "Plate and portion size" bullet and action item 1 said the 2019 pre-registered plate trial found "a large plate-size effect when food is self-served, little effect when a fixed portion is served".

That is wrong. Kosīte et al. 2019 (IJBNPA 16:75, PMID 31462252) had **all** 134 participants self-serve lunch, and there was no fixed-portion arm. It found no clear difference: d = 0.07 (95% CI −0.27 to 0.41), 644 vs 625 kcal (+3%). The authors conclude that earlier meta-analyses "may have considerably overestimated" plate-size effects.

All three places are corrected. Portion size stays graded moderate; plate size is now graded weak, with a dated correction note. Not changed (out of scope): the same file calls screens "the single best-supported table rule" and says distraction raises intake "now". Gough 2026 found the overall concurrent effect non-significant; only passive screens reached significance. The king may want that softened too.

## Residual notes
- `jaworowska-2012`: "UK adult target 6 g/day" is general UK guidance, not stated in the abstract. It is accurate, but unsourced within the ref.
- The açaí `profile` ("fibre and protein are often lower than the colours suggest") is descriptive and uncited. No primary composition study exists (see LOG). Acceptable as framing.
- The 20-minute lag, hara hachi bu and food temperature remain honestly graded as thin evidence.
