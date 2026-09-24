# Verification log: nutrients-vitamins.json + species-n1.json (second pass)

Verifier: adversarial second pass, 2026-09-24. Sources were fetched with curl or E-utilities, and PDFs were parsed locally (pdftotext and PyMuPDF word positions for tables):
NIH ODS fact sheets (14), LPI MIC pages (14), the official NIN brief note (`nin.res.in/rdabook/brief_note.pdf`),
the ICMR-NIN 2020 short report (college mirror, the same one the file cites), the CNNS 2016–18 national report (NHM PDF), the IFCT 2017 PDF
(nin.res.in), the UniProt REST API (33 accessions), the PubChem PUG REST API (15 CIDs), and PubMed/PMC abstracts or full text for every
primary paper cited.

**Official NIN source.** `nin.res.in/rdabook/brief_note.pdf` resolves and is the only official NIN copy I could find. Guessed
official URLs for the short report returned 404. Tables 3 and 4 of the brief note list the RDA for the *moderately active* man
and woman, and they confirm A 1000/840 µg, C 80/65 mg, D 600 IU, folate 300/220 µg, B12 2.2 µg, EAR B12 2 µg and D 400 IU.
The sedentary values in the file (thiamin 1.4, riboflavin 2.0/1.9, niacin 14/11, B6 1.9) come from the short report's text
and summary tables, and they match that report. I added `nin-brief-2020` as a second ref on the C, D, folate and B12 requirements.

## Priority items raised by the queen

| Item | Claim as written | Source says | Action |
|---|---|---|---|
| IFCT K2, duck egg | 117 µg menaquinones/100 g | Official IFCT 2017 PDF, Table 3 (fat-soluble vitamins), M011 "Egg, duck, whole, boiled": VITK2 **117**. n = 1 region. Raw 118, omelette 111 | Kept the value but qualified it: "(IFCT 2017, one sample region; farm poultry eggs 13–15 µg)". It is not a transcription error: the official PDF prints 117. It is high against US data and poultry eggs (M001 14.61, M004 13.02). Flag for the king: it is a single analysed sample |
| IFCT K2, country-hen egg | 60 µg/100 g | M009 VITK2 **60.00**, n = 1 region | Kept and qualified "(IFCT 2017, one sample region)" |
| Vitamin C, UK/N. America low-income | "about 1 in 5 men and 1 in 9 women" | This was Ravindran 2011's intro summary of refs 2–6. The primary sources say: Mosdøl 2008 (UK LIDNS 2003–05), **25% of men, 16% of women** deficient (<11 µmol/L); Hampl 2004 (NHANES III 1988–94), deficiency **5–17%** across groups | Corrected to the primary figures. Added refs `mosdol-2008` (PMID 18812436) and `hampl-2004` (PMID 15117714), both fetched |
| IFCT values generally | read from @ifct2017/compositions | Checked each against the official PDF (40 food values) | All 40 matched the official PDF (see below) |

## Requirements (US NIH ODS / FDA DV / ICMR-NIN 2020)

| Item | Claim as written | Source says | Action |
|---|---|---|---|
| Vit A US | 900/700; 770 preg; 1,300 lact; UL 3,000; DV 900 | ODS same | kept |
| Vit A India | 1,000/840/900/950; ≥50% animal RE in preg/lact; TUL 3,000 | Short report RDA table and text; brief note 1000/840 | kept |
| Vit A conversion | 12:1 US; ICMR 6:1 most carotenoids | ODS 12:1; short report 6:1, with 12:1 for β-cryptoxanthin and α-carotene | kept |
| Vit D US | 15/20 µg; UL 100; DV 20; 25(OH)D half-life 15 d; calcitriol hours; 50 / 30 nmol/L | ODS same | kept |
| Vit D India | 600 IU RDA, EAR 400, TUL 4,000 | Short report text and TUL table; brief note | kept |
| Vit E US | 15 mg; 19 lact; UL 1,000; DV 15; 1.49 / 2.22 IU | ODS same | kept |
| Vit E "RRR twice as active as all-rac" | stated | ODS gives only the IU factors | softened (dropped "twice") |
| Vit E India | 7.5–10 mg; 0.8 mg/g EFA | Short report | kept |
| Vit K US | AI 120/90; no UL; DV 120; 30–40% retained, 20% urine, 40–50% bile | ODS same | kept |
| Vit K India | 55 µg | Short report | kept |
| MK-7 half-life | 68 h | Liao 2021 ("68 h") | kept |
| Vit C US | 90/75; +35 smokers; 85/120; UL 2,000; DV 90; body 300 mg–2 g; 70–90% absorbed at 30–180 mg, <50% >1 g | ODS same | kept |
| Vit C India | 80/65; +15/+50; 900 mg pool, 2.9%/day; TUL 2,000 | Short report | kept |
| Thiamin US | 1.2/1.1/1.4; DV 1.2; no UL; >5 mg absorption falls; 25–30 mg, 80% TDP | ODS | kept |
| Thiamin India | 1.4 sedentary (EAR 1.2/1.1); 1.8 moderate; 2.3 heavy | Short report text and RDA table | kept |
| Riboflavin US | 1.3/1.1/1.4/1.6; ~27 mg per dose; ≥120 µg/d, <40 deficient | ODS | kept |
| Riboflavin India | 2.0/1.9, EAR 1.6; EGR-AC basis | Short report | kept |
| Niacin US | 16/14/18/17; 1 NE = 60 mg Trp; UL 35; DV 16 | ODS | kept |
| Niacin India | 14/11 sedentary; EAR 5.6 mg/1,000 kcal; TUL 35 | Short report | kept |
| B5 | AI 5/6/7; DV 5; India 5, +2; ~half absorbed (40–61%); 2.6 mg/d urine, <1 mg | ODS; short report | kept |
| B6 US | 1.3; 1.7/1.5 >50; 1.9/2.0; UL 100; DV 1.7; 75% bioavailable; PLP 20 nmol/L | ODS | kept |
| B6 India | 1.9 (EAR 1.6); 2.4 moderately active men; TUL 100 | Short report | kept |
| B6 EFSA | 12 mg/day (2023) | ODS cites EFSA 2023, 12 mg/day adults | kept |
| Biotin | AI 30/35; DV 30; India 40, +5; 10–50 mg no harm; 100% absorbed ≤20 mg; 133–329 pmol/L | ODS; short report | kept |
| Folate US | 400/600/500 DFE; UL 1,000; DV 400; 15–30 mg body, half liver | ODS | kept |
| Folate India | 300/220/570/330; TUL 1,000 | Short report RDA table; brief note 300/220 | kept (added nin-brief) |
| B12 US | 2.4/2.6/2.8; stores 1–5 mg = 1,000–2,000 days; ~50% absorbed <1–2 µg | ODS | kept |
| B12 India | 2.2 (EAR 2); +0.25 / +1.0 | Short report | kept (added nin-brief) |
| Choline | AI 550/425/450/550; UL 3,500; DV 550; plasma 7–20 µmol/L; stays above 50% after a week's fast | ODS | kept |
| Choline, "buffered by membranes and internal synthesis" | stated | ODS: "may be due to hydrolysis of membrane phospholipids" | softened |

## Deficiency prevalence (CNNS 2016–18 national report, NHM PDF; state tables parsed by word position)

| Item | Claim as written | Source says | Action |
|---|---|---|---|
| VAD | 18 / 22 / 16% | Key findings 18 / 22 / 16 | kept |
| VAD states | Goa 2%, Jharkhand 43% (preschool) | p.181: Goa 2%, Jharkhand 43% | kept |
| CRP exclusion | "excluded CRP >5 mg/L for this reason" | CRP >5 excluded; the report gives no reason | softened (reason removed) |
| Vit D | 14 / 18 / 24% | same | kept |
| Vit D urban/rural adolescents | 33 / 21% | same | kept |
| Vit D richest/poorest | 33 / 19% | same | kept |
| Vit D Sikh adolescents | 68% | 68% | kept |
| Vit D vegetarian 1–4 y | 18 vs 9% | 18 vs 9% | kept |
| B12 | 14 / 17 / 31% | same | kept |
| B12 states | Kerala 2% to Gujarat 48% (adolescents) | Table 7.12: Kerala 2.3, Gujarat 47.7 | kept |
| B12 gradient | Kerala and West Bengal low, Gujarat and Punjab high | Table 7.12: WB 3.7, Punjab 46.4 | kept |
| Folate | 23 / 28 / 37% | same | kept |
| Folate richest/poorest adolescents | 43 vs 28% | same | kept |
| Folate state range | "under 1% in Sikkim to 86% of adolescents in Nagaland" | Table 7.12 adolescents: West Bengal 0.0, Sikkim 0.8, **Nagaland 88.9** | **corrected** to "from under 1% in West Bengal and Sikkim to 89% in Nagaland" |
| Sahota 2025 | VAD 28% May, 3% Aug | Full text: "greatest in May (28 %) … lowest in August (3 %)" | kept |

## B12 in Indian vegetarians

| Item | Claim as written | Source says | Action |
|---|---|---|---|
| Refsum 2001 | 204 Pune adults; 47% low cobalamin; 73% high MMA; ~75% metabolic signs; seen in vegetarians and non-vegetarians; diet explains only part | Abstract: all confirmed | kept |
| Refsum 2001 | MTHFR 677TT 2.5% in Pune sample | Abstract 2.5% | kept |
| Malik 2020 | 14 studies; up to 78.5% in adults; higher in vegetarians | Abstract: all confirmed | kept |
| Ancestry verdict | "mixed" for "deficiency explained by vegetarianism" | Refsum and Malik both support the "partly" framing | kept |

## Evolution and GULO

| Item | Claim as written | Source says | Action |
|---|---|---|---|
| GULO loss | ~61 million years ago, anthropoid primates | Drouin 2011: "about 61 MYA in anthropoid primates" | kept |
| Exons | lost 7 of 12 | Drouin: "lost seven of the twelve exons" | kept |
| Chromosome 8 pseudogene, stop codons | stated | Nishikimi 1994: 8p21.1, deletions, two stop codons | kept |
| Kidney vs liver synthesis; teleosts, guinea pigs, bats, Passeriformes | stated | Drouin | kept |
| "All eat vitamin-C-rich diets, so loss appears neutral" | stated | Drouin: "all of them have diets rich in vitamin C"; loss "neutral" | kept |
| Uricase idea | "one untested idea" | Smirnoff 2018 lists it as a hypothesis (Ames 1981) | kept |
| Chloroplast ascorbate | 10–25 mM | Smirnoff: "10–25 mM or more in chloroplasts" | kept |
| Jablonski 2010 | UVB too weak beyond ~46° for much of the year; ANI re-darkening in India | Full text confirms both | kept |
| UVB band | 290–320 nm | LPI: 290–315 nm | **corrected**; added lpi-vitd ref |
| Fish vitamin D | "Fish do not make their vitamin D; they inherit it" | Jäpelt 2013: "expected to derive" from microalgae; also cites evidence of 7-DHC in fish skin | **softened** (nutrient concentrators and species atlantic-cod) |
| Sattler 2004 | up to 100-fold lipid oxidation products | Abstract: hydroxy fatty acids up to 100-fold (vte2) | kept |
| Santabarbara 2005 | phylloquinone electron transfer 20–200 ns | Abstract: ~20 and 200 ns | kept |
| Magnúsdóttir 2015 | 256 gut bacteria, 40–65% per vitamin | Abstract | kept |
| Leung 2009 | BCO1 variants cut activity 57% "in one study" | In vitro, double mutant (R267S + A379V), −57% | softened to "together … in a laboratory test"; A379V 24% frequency kept |
| Croft 2005 | 171 of 326 algae need B12; nori as rich as liver | Abstract | kept |
| Fang 2017 | >20 steps; bacteria and archaea only; P. denitrificans, P. shermanii, S. meliloti | Full text | kept |
| Carpenter 2012 | Eijkman, Grijns, Jansen and Donath 1926, Williams 1936 | Abstract | kept |

## Reactions (UniProt REST checks)

All 32 cited accessions were fetched. The compartments and tissues in the file match UniProt, with these notes:
| Item | Claim as written | Source says | Action |
|---|---|---|---|
| Choline → betaine aldehyde enzyme | "Choline oxidase" (LPI wording) | Human enzyme is choline dehydrogenase CHDH (Q8NE62), mitochondrial inner membrane | **corrected** to "Choline dehydrogenase (CHDH; some texts call it choline oxidase)"; compartment made "Mitochondrial inner membrane"; added `uniprot-chdh` |
| ACC2 compartment | Outer mitochondrial membrane | UniProt: Mitochondrion (PubMed 10677481, which describes the outer-membrane anchoring) | kept |
| ACC1 tissue | Liver, adipose, mammary | UniProt lists "not detected in the liver" (tissue panel); LPI lists liver | kept (LPI), noted |
| CYP27B1 mito membrane; CYP2R1 ER; GGCX / VKORC1 ER; P4HA1 ER lumen; DBH vesicle lumen; BBOX1 cytoplasm, kidney > liver; PDHA1 matrix; TPK1 tissues; GSR mito + cyto; PNPO tissues; ALAS2 inner membrane; DDC kidney; SHMT1 cyto + nucleus; PC / MCCC1 matrix; HLCS cyto + mito; MTR tissues; TYMS; MMUT matrix; BHMT liver/kidney; PCYT1A; PEMT ER/MAM; BCO1 cytosol; LRAT ER; RPE65; TTPA cytoplasm; VDR nucleus | as written | match | kept |
| PubChem CIDs (15) | as listed | Titles resolve: Retinol, Vitamin D3, alpha-Tocopherol, Phylloquinone, Menaquinone 7, L-Ascorbic Acid, Thiamine, Riboflavin, Nicotinic Acid, Pantothenic Acid, Pyridoxine, Biotin, Folic Acid, Cyanocobalamin, Choline | kept |

## Other numeric claims (ODS / LPI / papers)

| Item | Claim | Source | Action |
|---|---|---|---|
| VAD global | 29% (138 LMICs, 2013), South Asia 44%; 94,500 diarrhoea + 11,200 measles deaths | ODS | kept |
| CARET / ATBC | 18,314; 30 mg + retinyl palmitate; lung cancer +28%; ATBC 20 mg, +18% | ODS | kept |
| IBD vitamin A | ~one quarter of children | ODS | kept |
| Pregnancy vitamin A | >3,000 µg RAE (10,000 IU) teratogenic | ODS | kept |
| RA genes | >500 | LPI | kept |
| Arctic predators | 10–20× liver vitamin A | Senoo 2012 | kept |
| Vit D foods | cod liver oil 34 µg; sockeye 14.2 µg; UV mushrooms 9.2 µg; sun-exposed >10 µg/100 g | ODS; Cardwell | kept |
| Human milk vit D | 0.6–2.0 µg/L | ODS | kept |
| Oral steroids | "double deficiency rates" | ODS: >2× (NHANES 2001–06) | kept |
| NHANES 2011–14 | 5% deficient, 18% inadequate | ODS | kept |
| VITAL | 25,871, 2,000 IU; cancer mortality −12–13% in meta-analyses | ODS | kept |
| 25(OH)D in meat | ~5× potency | ODS | kept |
| VDR genes | 100–1,250 | LPI | kept |
| Mushroom D2 study | 3 weeks, as effective as a D2 supplement | Cardwell | kept |
| Shiitake gills | up to 4× the cap | Cardwell (22.8 vs 5.2 µg/g DM) | kept |
| Vit E | ATBC 50 mg, haemorrhagic stroke; SELECT 400 IU; <1,500 g preterm; warfarin >400 IU; 9–12 h | ODS; LPI | kept |
| ICMR vitamin C for iron | ≥20 mg/1,000 kcal | Short report | kept |
| ICMR fruit and vegetables | ≥500 g/day | Short report | kept |
| Vit C | scurvy <10 mg/day within ~1 month; plasma plateau 60–80 µmol/L at 200–400 mg; 100% absorbed ≤200 mg | ODS; LPI | kept |
| Ravindran 2011 | 5,638; 73.9 / 45.7%; 10.8 / 25.9% adequate | Full text | kept |
| Vit K | natto 850; collards 530; chicken 13; cheddar 4; spinach absorption 4–17%; 0.5–1 mg at birth; VKDB 2–12 weeks | ODS | kept |
| K2 cohorts | Rotterdam 4,807, −41% CHD; EPIC-NL null; MK-7 375 µg, 3-y trial null | LPI | kept |
| Thiamin | alcoholism up to 80%; older adults 20–30%; diabetes up to 76% / 50–75%; white rice 1/10 of brown; ≥50 mg no harm | ODS | kept |
| Wernicke mortality | "kills up to 20% untreated" | Not in ODS, LPI or the cited Indian papers | **removed**; replaced with LPI signs (confusion, gait, eye movements) |
| Wani 2016 | 58 of 145 infants, Nov 2014–Mar 2015 | Abstract | kept |
| Qureshi 2021 | 3 forms; acidotic ~2 months; echo response within 3 d | Abstract (mean age 67 d; response within 3 d) | kept |
| Riboflavin | US <6% below EAR; 400 mg/day ≥3 months no harm; boiling loses 2×; preeclampsia, outflow-tract heart defects; phototherapy | ODS | kept |
| Lander 2019 | >80% inadequate riboflavin, B6 (India, DRC); choline (all sites) | Abstract | kept |
| Niacin | >400 enzymes; grain niacin ~30% available; flushing 30–50 mg; nicotinamide 3 g; NADP not in skeletal muscle | ODS | kept |
| Jowar / pellagra | Belavady 1965 black tongue; Krishnaswamy 1976 leucine–B6; Sashidhar 1991 no pellagra, diet change | Abstracts | kept |
| Suri 2016 | processing necessary for niacin | Abstract | kept |
| B5 | processing −20 to ~80%; 10 g diarrhoea; 85% as CoA/PP; PKAN anecdotal atypical | ODS | kept |
| B6 | >100 enzymes; NHANES 24% PLP <20 nmol/L; 1–6 g for 12–40 months; <500 mg reports; UL by halving 200 mg | ODS | kept |
| Biotin | ≥1/3 pregnant marginal; 15% alcoholism; single 10 mg dose assay interference; 35–70 µg/d intake | ODS | kept |
| Folate | Portugal >60% alcoholics; IBD 20–60%; +190 µg/d fortification; unmetabolised FA at 300–400 µg; MTHFR TT 25 / 10 / 1% | ODS | kept |
| B12 | NHANES 2007–18 3.6% <200 and 12.5% <300 pg/mL; marginal up to 40%; older 3–43%; atrophic gastritis 8–9%; 2% of 500 µg; SAM ~100 substrates; dairy 3× bioavailable | ODS | kept |
| B12 foods | clams ~60 µg/100 g bivalves; nori ~77.6 µg/100 g dry; cow milk 0.35 µg/100 g; rumen cobalt | Watanabe 2018 | kept |
| Choline | 90–95% pregnant below AI; 147 mg/egg; betaine up to 60% of methyl groups; PC ~95% of tissue choline; 100-person ancestry SNP study; TMAO | ODS; LPI | kept |
| Choline trial | 750 mg/day "gave children no measurable cognitive benefit" | LPI: infants tested at 10 and 12 months | softened ("infants tested at 10 and 12 months") |
| Raichle 2002 | brain ~20% of energy; task blood-flow changes ≤5% | Full text | kept |
| Woolf 2006 | exercise may raise riboflavin and B6 needs | Abstract | kept |

## IFCT 2017 food values (official PDF, row-by-row)

All of these matched the official PDF, all kept: moringa leaf β-carotene 17,542, K1 479, vitamin C 108, riboflavin 0.45, B6 0.87;
fenugreek leaf β-carotene 9,245 and K1 428; orange carrot 5,423; Banganapalli mango 1,168; goat liver retinol 15,655; country-hen egg
retinol 195 and D3 2.99; hilsa D3 4.96; sardine D3 3.51; safflower α-T 31.74; almond 24.88; sunflower 21.39; groundnut 4.26;
spinach α-T 1.27, K1 325, folate 142, biotin 4.14; ponnaganni K1 574; garden cress K1 458; chicken liver K2 14.30, B5 6.39,
B6 0.92, folate 1,032; amla vitamin C 252; guava pink 222 and white 214; amaranth green 83.5; lemon juice 48.2; red gram whole
thiamin 0.74 and folate 229; groundnut thiamin 0.57 and niacin 11.35; atta 0.42; bajra 0.25; brown rice thiamin 0.27 and niacin 3.40; parboiled
0.17; raw milled 0.05; green gram riboflavin 0.27; almond riboflavin 0.26; poultry egg boiled riboflavin 0.18, B5 1.42, biotin
15.36; buffalo milk riboflavin 0.13 (cow 0.11); goat liver niacin 12.88; chicken breast niacin 8.06; maize niacin 2.69; black
gram B5 3.98 and B6 0.53; Bengal gram B5 2.38 and folate 233; shiitake B5 2.04; pistachio B6 0.96; robusta banana B6 0.44;
sweet potato biotin 5.19; moth bean folate 349; rajma red 316; liver B5 range 6.39–9.32 (the file says 6–9).

## species-n1.json

| Item | Claim as written | Source says | Action |
|---|---|---|---|
| atlantic-cod system | "not thought to synthesise" | Jäpelt: "expected", with some counter-evidence | softened |
| rice habitat | "domesticated in China 13,500–8,200 years ago; staple for over half the world" | Only on Wikipedia (not allowed as sole source for numbers) | **removed numbers** ("first domesticated in China; a staple grain across Asia and far beyond") |
| chicken habitat | "about 8,000 years ago" | Only on Wikipedia; the date is disputed in the literature | **removed date** |
| pseudomonas why | "overproduces cobalamin, which it uses for methionine synthesis" | Only on Wikipedia; Fang 2017 supports manufacture and the aerobic pathway | **softened** to the Fang-supported claim |
| shiitake, cattle, nori, moringa, amla, guava, sunflower, almond, spinach, natto, chicken, chickpea numbers | as written | IFCT / ODS / Watanabe / Cardwell as above | kept |

## Voice / empties / do-not-cite
No refs on the do-not-cite list. Validator: `nutrients 78 · species 89 · urls 616 · errors 0 · warnings 0`. Both files parse.

## Summary
Checked about 260 numeric claims (counting each number or tight number group in the tables above, including 40 IFCT values,
32 UniProt entries and 15 CIDs) and about 60% of the non-numeric claims. **Kept ~245, corrected 4, softened 10 (including 2
qualified as single-sample), removed 3.**
- Corrected: folate state range (Nagaland 89%, WB and Sikkim <1%); UVB 290–315 nm; UK/N. America vitamin C (now primary sources: 25% / 16% LIDNS, 5–17% NHANES III); choline enzyme (CHDH).
- Qualified: the 2 IFCT egg K2 values (confirmed in the official PDF, but each is one sample region).
- Softened: BCO1 57% (in vitro); CRP reasoning; fish vitamin D (×2); vitamin E "twice as active"; choline buffering; choline trial population; P. denitrificans.
- Removed: Wernicke "kills up to 20%"; rice domestication dates and "over half the world"; chicken 8,000-year date.
