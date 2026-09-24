# Verification log: nutrients-bioactives.json, frontier-n4.json, species-n4.json

Second-pass verifier, 2026-09-24. Method: every PubMed ref resolved through NCBI E-utilities
(esummary for title/authors/type, efetch for abstracts); full texts through Europe PMC
(Fergus 2015, Armstrong 2018, Ambati 2014, Munoz-Esparza 2019, Garcia-Villalba 2022,
Vallianou 2026, Tuorto 2018, Hew-Butler 2017); Popkin 2010 and Armstrong Table 1 through PMC;
NIH ODS and LPI pages through curl with a browser user agent; the ICMR-NIN DGI 2024, ICMR-NIN 2020
brief note and IFCT 2017 PDFs were downloaded and read with pdftotext; NCCIH turmeric page;
WHO 2023 news release. All 60 PubMed titles match their cited title and authors. No ref is on
the do-not-cite list.

EFSA water opinion (EFSA Journal 2010;8(3):1459): Wiley and EFSA hosts return 403 or 404 to
scripted access. Reached instead EFSA's own 2017 "Dietary Reference Values for nutrients: Summary
report" (doi 10.2903/sp.efsa.2017.e15121), section 3.5, which states verbatim "Adequate total
water intakes for females would have to be 2.0 L/day (95th percentile 3.1 L) and for males
2.5 L/day (95th percentile 4.0 L)". Added as ref `efsa-drv-2017`.

## Numeric claims

| Item | Claim as written | Source says | Action |
|---|---|---|---|
| water AI US | 3.7 L men, 2.7 L women (2004) | Armstrong Table 1 and Popkin Table 5: 3.7 and 2.7 L | kept |
| water AI EFSA | 2.5 L men, 2.0 L women (2010) | EFSA summary report 3.5: 2.0 L F, 2.5 L M; Armstrong Table 1 same | kept, EFSA ref added |
| water India | about eight glasses, ~2 L incl. beverages | DGI 2024 Guideline 14: "about eight glasses (approximately two litres) of water including beverages per day"; more in hot weather and vigorous activity | kept |
| coconut water | ~15 kcal/100 ml; avoid if prone to high potassium | DGI 2024 p.89: "provides 15 Kcal/100ml ... in patients prone to hyperkalemia ... should be avoided" | kept |
| food moisture | about one fifth of total water (one US estimate) | Popkin: "only in-depth study ... found a 20.7% contribution from food water" | kept |
| sweat | can exceed 8 L/day in extreme heat and exercise | Armstrong: "can exceed 8.0 L/24h when exercise-heat stress is extreme" | kept |
| eight glasses | 8 x 8 oz = ~1.9 L, near EFSA women | Armstrong: 1.89 L/24h; compares to EFSA 2.0 L | kept |
| thirst trigger | deficit of a few hundred millilitres | Popkin: "deficits or excesses of water amounting to only a few hundred milliliters" | kept |
| fibre WHO | at least 25 g/day naturally occurring, 400 g fruit and veg | WHO 2023 release, verbatim | kept |
| fibre US AI | 38/25 g (19–50); 30/21 g (over 50) | LPI Fiber | kept |
| fibre US intake | ~17 g/day | LPI: "only about 17 g/day" | kept |
| fibre ICMR | no figure in 2020 RDA note; ~25 g/1,000 kcal in pregnancy chapter | 2020 brief note has no fibre value; DGI 2024 p.35 (pregnancy and lactation guideline): "foods rich in fibre (around 25g/1000 Kcal)" | kept, wording tightened |
| fibre meta | 185 cohorts, 58 trials, 135 M person-years, 15–30%, best 25–29 g | Reynolds 2019 abstract, verbatim | kept |
| fibre T2D | ≥25 g/day lower risk; 6% per 2 g cereal fibre | LPI Fiber verbatim | kept |
| IFCT chana whole | 25.2 g/100 g | IFCT B002 TDF 25.22 | kept |
| IFCT moong whole | 17.0 | IFCT B011 TDF 17.04 | kept |
| IFCT rajmah red | 16.6 | IFCT B020 TDF 16.57 | kept |
| IFCT bajra | 11.5 | IFCT A003 11.49 | kept |
| IFCT atta | 11.4 | IFCT A019 11.36 | kept |
| IFCT ragi | 11.2 | IFCT A010 11.18 | kept |
| IFCT guava white | 8.6 | IFCT E028 8.59 | kept |
| IFCT rice milled | 2.8 | IFCT A015 2.81 | kept |
| rice gap | 6- to 9-fold | 17.0/2.8 = 6.1; 25.2/2.8 = 9.0 | kept |
| creatine | ~2 g/day for 70-kg man, up to half from diet | Brosnan 2016 abstract | kept |
| creatine memory | 8 RCTs, benefit largest at 66–76 y | Prokopidis 2023 abstract (SMD 0.88, I2 83%) | kept |
| carnitine need | ~15 mg/day | ODS verbatim | kept |
| carnitine synthesis | 14.4 mg/day, 75-kg vegetarian | ODS: 165 lb, 14.4 mg/day | kept |
| carnitine foods | beef 42–122, milk 8, chicken 2–4 mg | ODS table | kept |
| carnitine diets | omnivore 24–145, vegan ~1.2 mg | ODS | kept |
| carnitine absorption | 63–75% | ODS | kept |
| carnitine trial | 2 g/day 12 wk, +13% muscle in vegetarians, no VO2max change | ODS: 1 g twice daily 12 wk, ~13%, no effect on VO2max | kept |
| CoQ10 intake | 3–6 mg/day | LPI | kept |
| CoQ10 foods | beef 2.6, herring 2.3, soybean oil 1.3 mg | LPI (herring is "marinated") | corrected label |
| CoQ10 statins | 100–400 mg, 2015 meta no relief | LPI: 6 small RCTs | kept |
| CoQ10 HF | 14 trials, 39% lower mortality (2017) | LPI: 14 RCTs, 2,149 pts, 39% (seven studies) | kept (weak) |
| CoQ10 safety | 3,000 mg/day 8 months; GI ≥200 mg | LPI | kept |
| lipoic foods organs | ~1–3 µg/g dry wt | LPI | kept |
| lipoic spinach/broccoli | ~0.5–1 µg/g dry wt | LPI gives no figure for these (0.5 µg/g is tomatoes, peas, sprouts) | corrected to non-numeric |
| lipoic supplement | 50–600 mg | LPI | kept |
| lipoic IV | 300–600 mg/day, 2–4 wk | LPI | kept |
| lipoic safety | 1,800 mg/day 6 months | LPI | kept |
| lipoic HLA | DRB1*04:06 East Asian; 04:03/04:04 others | Vallianou full text: 04:06 predominant in East Asian; 04:03 most frequent in Caucasian; 04:04 in non-East Asian | kept, wording tightened |
| inositol Cochrane | RR 0.53, six trials, nearly all Italian; 7 RCTs 1,319 women | Cochrane 2023 abstract | kept |
| betaine foods | bran 1,339; germ 1,241; spinach 645; shrimp 218; bread 201 mg/100 g | Zeisel 2003 abstract | kept |
| betaine marine | ~1% of weight | Craig 2004 abstract | kept |
| beta-carotene RAE | 12 µg food / 2 µg oil = 1 µg retinol | LPI | kept |
| carrot juice | 21.9 mg beta + 10.2 mg alpha | LPI | kept |
| ATBC | 20 mg/day, 29,133 men, +18% lung cancer | ATBC 1994 abstract: +18% (CI 3–36%) | kept |
| CARET | 30 mg + retinol, RR 1.28, stopped early; 18,314 | CARET 1996 abstract: RR 1.28, stopped 21 months early | kept |
| BCO1 variants | allele freq 42% and 24%; 69% | Leung 2009: freqs 42/24%; double variant -69% retinyl palmitate:beta-carotene ratio (a marker, in women) | softened |
| lutein blue light | up to 90% | LPI | kept |
| spinach lutein | ~30 mg/serving | LPI 29.8 mg | kept |
| AREDS2 | 10 mg lutein + 2 mg zeaxanthin; low-intake benefit | LPI: subgroup analysis; neutral overall | kept; evidence moderate -> weak |
| tomato paste | 75.5 mg lycopene | LPI | kept |
| lycopene 80% | 80% from tomato products, "not fresh tomatoes" | LPI: 80% "from tomatoes and tomato products" | corrected (3 places) |
| astaxanthin alga | up to 3.8% dry wt | Ambati abstract | kept |
| sockeye | 26–38 mg/kg; farmed Atlantic 6–8 mg/kg | Ambati full text | kept |
| flavanols share | ~80% of US flavonoids | LPI | kept |
| cocoa BP | -2.8/-2.2 mmHg, 20 trials | LPI: 2.77/2.20, high heterogeneity and bias | kept, caveat added |
| green tea extract | 34 USP reports; Minnesota trial liver enzymes | LPI: 34 reports; high enzymes in 7 of 12 women with serious AEs | kept, specified |
| COSMOS | 21,442; 3.6 y; HR 0.90 ns; CVD death 0.73; 500 mg | Sesso 2022 abstract | kept |
| anthocyanin trial | 320 mg/day lowered CRP etc. | LPI: 150 hypercholesterolaemic adults, 24 wk | kept, population added |
| jamun | 29.7–47.7 mg/100 g, six Gujarat landraces, small fruit richest | Gajera 2018 abstract | kept |
| curcuminoids | 2–9% of turmeric; curcumin ~75% | LPI | kept |
| DILIN | 10 cases, 1 fatal, since 2011; piperine | Halegoua-DeMarzio 2023: all since 2011; 3 of 7 tested products had piperine | corrected "rising"/"several" to exact |
| HLA-B*35:01 | 7 of 10; AF 0.45 vs 0.06–0.07 | DILIN: 7 carriers, AF 0.450 vs 0.056–0.069 | kept |
| piperine | 20 mg raised bioavailability 2,000% | Shoba 1998: humans 2 g curcumin + 20 mg piperine, 2000% | kept; ref type rct -> mechanism |
| curcumin trials | no successful double-blind PC trial as of 2017 | Nelson 2017 abstract | kept |
| broccoli sprouts | 10–100x glucoraphanin | LPI | kept |
| steaming | under 5 minutes | LPI "<5 minutes" | kept |
| mustard greens | 79 mg glucosinolates per half cup | LPI table | kept |
| sulforaphane conversion | 70–75% vs ~12% (1–41%) | LPI | kept |
| Qidong trial | 600 µmol GR + 40 µmol SF; +61% benzene, +23% acrolein; 291 adults | Egner 2014 abstract | kept |
| ergothioneine mushrooms | 0.15–7.27 mg/g dw | Kalaras 2017 | kept |
| ergothioneine cohort | 470, up to 5 y | Wu 2022 | kept |
| ergothioneine pilot | 19 participants | Yau 2024 | kept |
| queuine coconut water | 87–530 ng/ml | Fergus 2015 Table 1 (from Katze 1982 Science, cell bioassay) | kept, method noted |
| queuine wheat germ, tomato, milk, yoghurt | 190 ng/g, 21 ng/g, 16–17 ng/ml, 4–6 ng/g | Fergus Table 1 | kept |
| queuine deficiency | germ-free mice, defined diet, ~1 year | Fergus: "for a period of one year" | kept |
| PQQ dates | 1989 mice; 2003 vitamin claim; 2005 refutation | Killgore 1989, Kasahara 2003, Felton 2005 abstracts | kept; "database error" softened |
| nitrate share | ~80% from vegetables; 1,222 mg; 550% over ADI | Hord 2009 abstract | kept |
| nitrate BP | 16 trials, -4.4 mmHg | Siervo 2013 abstract | kept; siervo-2013 added to nitrate refs (was cited only in frontier) |
| mouthwash | -90% oral nitrite, +2–3.5 mmHg within a day | Kapil 2013 abstract | kept |
| spermidine foods | wheat germ 2,437; soybean 1,425 nmol/g | Munoz-Esparza full text | kept |
| spermidine other foods | mushrooms, peas, green veg, chickpeas, lentils | source lists mushrooms, peas, hazelnuts, pistachios, spinach, broccoli, cauliflower, green beans | corrected |
| Bruneck | 829 adults, 20 y, 5.7 y younger, SAPHIR replication | Kiechl 2018 abstract | kept |
| spermidine RCT | 0.9 mg/day, 12 mo, 100 adults, no memory effect | Schwarz 2022 abstract | kept |
| potassium intake | 3,016 / 2,320 mg vs AI 3,400 / 2,600 | ODS | kept |
| DASH | -5.5 mmHg systolic | ODS | kept |
| magnesium | 48% below EAR (NHANES 2013–16); 38% SCD; not measured since 1974 | ODS | kept; added that dietary Mg showed no SCD link |
| ICMR Mg | 440 mg men, 370 mg women (2020) | ICMR-NIN 2020 brief note Tables 3–4 (up from 340/310) | kept |
| choline | men 402, women 278 mg vs AI 550/425; 90–95% pregnant short | ODS | kept |
| omega-3 index | ≥8% lowest, ≤4% highest risk | Harris 2004 abstract | kept |
| omega-3 brain | larger brain volume in two cohorts | ODS: hippocampal volume (WHIMS) and brain volume (Framingham) | corrected wording |
| vitamin K2 | Rotterdam top tertile 57% lower CHD death; natto 850 µg/3 oz | Geleijnse: RR 0.43; ODS table 850 µg MK-7 | kept |
| taurine | Singh 2023: mice/worms lifespan, monkey health span | Singh 2023 abstract | kept |
| taurine 2025 | three human cohorts rising or flat; 137 men 20–93 no link | Fernandez 2025 Science; Marcangeli 2025 Aging Cell abstracts | kept, expanded |
| urolithin trials | 500–1,000 mg, 4 months, primary endpoints missed | Liu 2022 (1,000 mg, 66 adults, primaries ns); Singh A 2022 (two doses, peak power ns) | kept; "one tested a commercial product" corrected: both involved maker Amazentis |
| urolithin 10% | ~10% make none | Garcia-Villalba: UM-0 ~10% in a Caucasian cohort (n=839) | kept, population added |
| nucleotides | breast milk > cow's milk; IUGR catch-up in one RCT | Yu 1998 abstract | kept; outdated "no benefit" softened with Hodgkinson 2022 |

## Non-numeric claims sampled (more than half)

| Item | Claim as written | Source says | Action |
|---|---|---|---|
| AGAT/GAMT | brain cells express both | Braissant: found in every brain cell type but "not co-expressed", dissociated | corrected |
| creatine vegans | synthesis covers normal function | Brosnan | kept |
| carnitine TMAO | omnivores make more TMAO | ODS | kept |
| ergothioneine transporter | OCTN1, sodium-coupled; red-cell precursors (CD71+) and monocytes; cells without it cannot take it up | Grundemann 2005 abstract, verbatim in substance | kept |
| ergothioneine "all absorbed from food" | humans absorb all from food | Grundemann: "ET, all of which is absorbed from food" | kept |
| ergothioneine RA/Crohn's | SLC22A4 variants associated; causation not shown | Grundemann | kept |
| ergothioneine evolution | transporter "pattern usually reserved for things the body cannot do without" | not in sources | softened to discoverers' interpretation, dated "as of 2012" |
| ergothioneine ploughing | ploughing lowers crop levels vs no-till | Beelman 2022: excessive soil disturbance (ploughing) can significantly reduce ERGO vs no-till | kept |
| queuine tRNA | four tRNAs (Asp, Asn, His, Tyr) at wobble; bacteria only | Fergus | kept |
| queuine stress | misfolded proteins, ER stress, in human cells and germ-free mice | Tuorto 2018 | kept |
| queuine salvage | "efficient in non-dividing tissues" | Fergus: efficient salvage (Vero cells), not tissue-specific | corrected |
| queuine needs | milk, yoghurt likely enough | Fergus: "likely to be sufficient" | kept |
| PQQ status | not currently viewed as a vitamin | Rucker 2009 verbatim | kept |
| astaxanthin food web | krill and shrimp eat algae, salmon eat them | Ambati does not say this | new source added (Elbahnaswy 2024: most aquatic animals cannot make it; get it from zooplankton prey or feed); text reworded |
| sulforaphane bladder | "very high supplemental doses promoted bladder tumours in rodents" | LPI: PEITC and BITC (not sulforaphane) in rats after carcinogen | corrected |
| crucifer "mustard bomb" | evolved to punish insects | not in cited sources | softened to mechanism only (nutrient + species) |
| turmeric defence | rhizome stores curcuminoids as chemical defence | not in LPI | softened |
| NCCIH | bioavailable formulations harmed livers; may be unsafe in pregnancy | NCCIH April 2025, verbatim in substance | kept |
| lipoic IAS | recognised trigger; resolves on withdrawal | Vallianou: sulfhydryl compounds; favourable prognosis with withdrawal | kept |
| fibre mice | low-fibre diet thinned community a little in one generation | Sonnenburg: changes "largely reversible within a single generation" | corrected |
| water kidneys | concentrating urine costs work, esp. on salty diet | Popkin verbatim | kept |
| water cognition | mild dehydration linked to lapses, inconsistent | Popkin | kept |
| water guides | "Thirst, and pale urine, remain decent everyday guides" | not in Armstrong | removed |
| EAH | overdrinking and AVP release main causes | Hew-Butler abstract | kept |
| betaine | methyl donor, osmolyte; homocysteine and fatty liver | Craig 2004 | kept |
| inositol | phytate lowers iron/zinc absorption; processing degrades phytate | Schlemmer 2009 | kept |
| nitrate pathway | nitrite recycled to NO, esp. hypoxia | Lundberg 2008 | kept |
| nitrate frontier | mouthwash "reverses part of the effect" | Kapil tested mouthwash alone, not with nitrate | corrected |
| nitrate frontier | "official limits treat nitrate as contaminant" | Hord: WHO ADI exceeded by high-veg diet; nitrate/nitrite associated with GI cancer | reworded to source |
| taurine grade | weak, must reflect 2025 challenges | Fernandez 2025, Marcangeli 2025 | kept weak; claim and whyNotYet now state the premise is unsupported |
| mustard vitamin A | good vitamin A source across 11 cultivars | Frazie 2017 | kept |
| wheat species | germ/bran "why milling removes most of these" | not in sources | replaced with Zeisel numbers (bread 201 vs bran 1,339) |

## Evidence grades in frontier-n4.json

| Candidate | Was | Now | Reason |
|---|---|---|---|
| fiber | strong | moderate | Reynolds 2019 graded certainty "moderate for dietary fibre" |
| potassium | strong | moderate | ODS/AHRQ: extra potassium gave no further BP drop once sodium cut; effect bundled with DASH |
| magnesium | moderate | moderate | intake shortfall is measured; outcomes observational |
| choline | moderate | moderate | intake data solid; AI is an estimate |
| omega-3 index | moderate | weak | associations and proposers' targets only |
| creatine | moderate | moderate | muscle meta-analysis supports; memory contested; industry COI noted |
| ergothioneine | weak | weak | |
| nitrate | moderate | moderate | 16 small short trials plus mechanism |
| vitamin K2 | weak | weak | |
| taurine | weak | weak | premise contradicted in humans |
| queuine | weak | weak | |
| polyamines | weak | weak | |
| urolithin A | weak | weak | |
| nucleotides | weak | weak | |

## Ref metadata changes
- `shoba-1998` type rct -> mechanism (small pharmacokinetic study, not described as randomised).
- `armstrong-2018` expertise now discloses Danone / Drinking Water Research Foundation ties.
- `forbes-2021` expertise now discloses creatine-industry ties (both files).
- `liu-2022`, `singh-a-2022` expertise now name the sponsor, Amazentis.
- `marcangeli-2025` expertise: inactive and active men.
- Added: `efsa-drv-2017` (water), `siervo-2013` (nitrate entry), `elbahnaswy-2024` (astaxanthin entry; sockeye and haematococcus species).
- Left as is, flagged: `dilin-2023` typed `cohort` but is a case series (no case-series type in the enum); `eckert-2023` typed `review` but is a letter.

## Summary
Checked 131 (98 numeric, 33 non-numeric). Kept 94, corrected 20, softened 15, removed 2
(the "pale urine" guide sentence; the unsourced "for adults there is no case at all").
Frontier grades: 3 downgraded (fiber, potassium, omega-3 index), none upgraded.
JSON parse and `node scripts/atlas/validate.mjs` pass (errors 0, warnings 0).
