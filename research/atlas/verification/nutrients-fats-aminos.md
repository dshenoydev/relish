# Verification log: nutrients-fats-aminos.json (21 entries) + species-n3.json

Second-pass verifier, 2026-09-24. Sources were opened directly, not taken from the draft:
- PubMed abstracts for all 56 cited PMIDs (NCBI E-utilities efetch).
- Full text through PMC BioC for Mohanty 2016 (PMC4989070) and Richard 2009 (PMC2908021).
- WHO TRS 935 PDF, Table 23 (p. 150) and section 8.4 to 8.6.
- ICMR-NIN 2020 brief note PDF.
- IFCT 2017 PDF: Table 7 (p. 220), Table 8 (pp. 259 onward), Table 12 (pp. 425 to 426).
- NIH ODS omega-3 fact sheet (updated 22 Aug 2025).
- LPI pages: essential fatty acids, niacin, L-carnitine.
- UniProt REST text for all 25 cited accessions.
- PubChem PUG REST titles for all 21 CIDs.

No ref is on `research/00-king/do-not-cite.json`. All 21 PubChem CIDs return the expected compound
(445580 = "Doconexent", 5280934 = "Linolenic Acid", 5862 = "L-(+)-Cysteine").

## Numeric claims

| Item | Claim as written | Source says | Action |
|---|---|---|---|
| LA requirement | AI 17/12 g (19-50 y), 14/11 g (51+) | LPI Table 6 (IOM): 17/12, 14/11 | kept |
| LA infants | AI 4.4-4.6 g/day total n-6 | LPI Table 6: 4.4 (0-6 mo), 4.6 (7-12 mo) | kept |
| LA India | 6.6 g/day n-6 PUFA; visible fat 20-50 g, max 27 g at 2,000 kcal | ICMR-NIN 2020 brief note p. 2-3, same figures | kept |
| LA intake | US 17-20 g (men), 12-13 g (women) | LPI: same | kept |
| LA oils | Safflower 76.6%, sunflower 62.7%, soyabean 54.8%, gingelly 42.0%, mustard 15.6%, ghee 2.0% | IFCT Table 12: 76.58, 62.65, 54.78, 41.96, 15.55, 2.00 | kept (6) |
| LA nuts | Walnut 36.2 g, niger black 21.9 g /100 g | IFCT Table 7: 36205 mg, 21871 mg | kept (2) |
| LA deficiency timing | 7-10 days of fat-free glucose TPN; insulin locks stored fat | LPI: "as little as 7 to 10 days"; high insulin inhibits release | kept |
| LA deficiency marker | triene:tetraene > 0.2 | LPI: same | kept |
| LA deficiency history | TPN case reports 1970s-80s; "virtually nonexistent" | ODS: same wording | kept |
| LA Cochrane | 19 trials; no clear effect on deaths or events | Hooper 2018: 19 RCTs, 6,461 people; RR 1.00 mortality, 0.97 CVD events | kept |
| LA Sydney | More deaths on safflower oil; 458 men, 1966-73 | Ramsden 2013: 17.6% vs 11.8% deaths, 458 men, 1966-73 | kept |
| FADS2 tissue | Highest in liver, then brain, lung, heart, retina | UniProt O95864: same order | kept |
| FADS2 ancestry | South Asians 70% I/I vs Europeans 17%; Pune 68% vs US 18%; 8% higher ARA; 234 and 311 people | Kothapalli 2016 abstract: all same | kept (4) |
| Mustard ALA | 11.6% of fatty acids | IFCT Table 12: 11.64 | kept |
| Kabeya | 80 invertebrate species | Abstract: 121 sequences, 80 species | kept |
| ALA requirement | 1.6/1.1 g; pregnancy 1.4, lactation 1.3 | ODS Table 1: same | kept |
| ALA India | 2.2 g/day n-3 PUFA | ICMR-NIN 2020: same | kept |
| ALA intake | US adults 1.6-2.1 g/day | ODS NHANES 2011-12: 1.59 g (women), 2.06 g (men) | kept |
| ALA foods (IFCT) | Linseed 12.96 g, walnut 8.71 g, garden cress 7.48 g /100 g | IFCT Table 7: 12956, 8710, 7484 mg | kept (3) |
| ALA foods (IFCT) | Soyabean oil 5.2% | IFCT Table 12: 5.20 | kept |
| ALA foods (ODS) | Flaxseed oil 7.26 g/tbsp; chia 5.06 g/oz | ODS Table 2: same | kept (2) |
| Flax LA / cress LA | 3.19 g; 2.84 g /100 g | IFCT Table 7: 3191, 2839 mg | kept (2) |
| Flax rank | Most ALA of any nut or oilseed in IFCT | IFCT section H: linseed 12956 mg is highest (walnut 8710, cress 7484, mustard seed 3341) | kept |
| 20 g linseed | About 2.6 g ALA | 12.96 x 0.2 = 2.59 g | kept |
| ALA conversion | 8% to EPA (men), 21% (women); other estimates about 5% | LPI: 8% men, 21% women; Plourde 2007: about 5% | kept |
| ALA oxidation | 22% (women) to 33% (men) as CO2 in 24 h | Burdge 2002 w/m abstracts: 22%, 33% | kept |
| Oestrogen | Women convert better, likely an oestrogen effect | LPI: "related to the effects of estrogen" | kept |
| EPA/DHA intake | "US adults eat only 30-60 mg EPA a day" | ODS: EPA+DHA from food about 90 mg/day in adults | corrected |
| EFSA | AI 250 mg EPA+DHA; +100-200 mg DHA in pregnancy | ODS Table: same | kept (2) |
| Upper safe | Up to about 5 g/day EPA+DHA (EFSA, FDA) | ODS: same | kept |
| Red cells | Reflect about 120 days; 3-5% West, Japan about twice | ODS: same | kept (2) |
| Triglycerides | 2-4 g/day EPA+DHA under supervision | LPI (AHA 2011): 2-4 g/day | kept |
| Atrial fibrillation | 4 g/day for several years slightly raised AF | ODS: same | kept |
| Scottish salmon | EPA and DHA fell 2006-2015 as feed changed | ODS: same | kept |
| Mohanty EPA | Oil sardine 938 mg + 535 mg DHA; hilsa 305 mg + 935 mg DHA; oyster 378; pool barb 304 | Table 9: 937.9/534.9; 304.5/934.5; 377.9; 303.8 | kept (6) |
| Mohanty DHA | Ribbonfish 568 (+203 EPA); Gudusia 342; pearlspot 187 | Table 9: 567.8/203.1; 342.0; 186.6 | kept (4) |
| Mohanty totals | Oil sardine most EPA+DHA of fish tabulated, 1.47 g | Table 9: 1472.9 mg, highest | kept |
| Mohanty skipjack | About 105 mg EPA, no DHA | Table 9: 104.8, DHA not detected | kept |
| Mohanty omega-3 % | Sardine 21%, mackerel 34% of fatty acids, "rank among India's richest" | Text: 21.40% and 34.12%; mackerel is in the <2% fat (lean) group | corrected (reframed) |
| Mohanty hilsa | Fattiest fish; n-3/n-6 ratio 2.26 | Text: 10.5% fat (highest); ratio 2.26 | kept (2) |
| Mohanty scope | 39 fishes, seven ICAR institutes | 39 species; 7 ICAR affiliations | kept |
| Species sardine | "most EPA+DHA of 39 Indian fishes surveyed" | Table 9 lists 23 of the 39 | corrected |
| ODS fish | Herring EPA 0.77 g; farmed salmon EPA 0.59 g, DHA 1.24 g per 3 oz | ODS Table 2: same | kept (3) |
| Burdge men | No labelled DHA up to 21 days | Abstract: same | kept |
| DHA retroconversion | 7-14% at 1.62 g/day | LPI: 7.4-11.4% serum, 12.3-13.8% platelets | kept |
| Middleton | 70 RCTs, 19,927 women; preterm -11%, early preterm -42% | Abstract: RR 0.89, RR 0.58 | kept (3) |
| Middleton post-term | May modestly raise post-term pregnancy | Abstract: >42 wk 1.6% to 2.6% | kept |
| Hilsa portion | 100 g covers about five days of 250 mg | (935+305)/250 = 5.0 | kept; ref changed lpi-efa to ods-o3 (the 250 mg figure is in ODS) |
| Formula | US DHA+ARA allowed since 2001; Cochrane found evidence insufficient | LPI: FDA 2001; ODS: two Cochrane reviews, insufficient | kept |
| Kothapalli ARA | Carriers 8% higher plasma ARA | Abstract: 8% greater, I/I vs D/D | kept (reworded in reaction cellState) |
| WHO Table 23 | His 10/15, Ile 20/30, Leu 39/59, Lys 30/45, Met 10/16, Met+Cys 15/22, Cys 4, Phe+Tyr 25/38, Thr 15/23, Trp 4/6, Val 26/39 (mg/kg/day; mg/g protein) | Table 23: identical | kept (11) |
| WHO vs 1985 | Leucine about three times; lysine 2.5 times; threonine about twice | 39 vs 14; 30 vs 12; 15 vs 7 | kept (3) |
| WHO safe level | 24% above mean | Section 8.4: 24% | kept |
| ICMR protein | RDA 0.83, EAR 0.66 g/kg/day; 1 g/kg on cereal diets; 3:1:2.5 | Brief note: same | kept (4) |
| Lysine cereal diets | "Under 2007 values, cereal diets once judged adequate may be inadequate" | WHO 8.6: lysine at 87% of requirement in the average Indian diet (17 states) | corrected (replaced with WHO figure) |
| IFCT cereals | Jowar Leu 12.03, Lys 2.31; maize Leu 12.24, Trp 0.57; bajra Leu 8.52; ragi Phe 5.70, Val 5.65; brown rice Val 6.72; milled rice Ile 4.29, Lys 3.70, Met 2.60, Cys 1.84; atta Lys 2.42, Met 1.77, Cys 2.24, Thr 2.58; atta Met+Cys 4.01; amaranth Trp 1.50-1.69 | Table 8 rows A002-A019: identical | kept (19) |
| IFCT pulses | Toor dal His 3.16, Lys 6.16, Met 0.87, Cys 0.67, Phe 8.76; toor whole Lys 7.07; moong His 2.85, Val 5.45; chana whole Ile 4.34; chana dal Lys 6.06, Met 1.12; masoor whole Lys 6.78; masoor dal Met 0.54; kulthi Phe 8.08; rajmah brown Thr 4.35 | Table 8 rows B001-B022: identical | kept (15) |
| IFCT milk, paneer, linseed | Cow milk His 2.14, Ile 6.20, Leu 10.66, Lys 8.59, Met 2.51, Cys 1.22, Phe 5.09, Thr 4.81, Trp 1.46, Val 6.40; paneer Leu 9.76; linseed Ile 4.47, Trp 1.57 | Table 8 rows L002, L003, H014: identical | kept (13) |
| IFCT oil sardine | His 4.31, Met 3.00, Thr 5.30, Trp 1.57 | Table 8 row P071 (1 region): identical | kept (4) |
| Dal-roti arithmetic | Atta Lys 2.4 vs pattern 4.5; toor Met+Cys 1.5 vs 2.2; atta 4.0 | 2.42; 0.87+0.67 = 1.54; 22 mg/g; 4.01 | kept |
| Lysine concentrators | Pulses and milk carry "two to three times" the lysine of wheat and sorghum | 6.16-8.59 vs 2.31-2.42 = 2.5 to 3.7 times | corrected |
| Kopple 1975 | 7 men; about five weeks; plasma His -82%, muscle -62%; haematocrit fell by a quarter | Abstract: 4 normal + 3 uraemic; 35 days; 82%, 62%; haematocrit -25% | kept (5) |
| Sestrin2 | Half-maximal at about 20 micromolar | Wolfson 2016: Kd 20 uM | kept |
| PROT-AGE | 1.0-1.2 g/kg/day; quality/timing evidence insufficient | Bauer 2013: same | kept |
| ISSN | 1.4-2.0 g/kg; 700-3,000 mg leucine per dose every 3-4 h | Jager 2017: same | kept |
| Kurpad 2002 | 30 mg/kg/day confirmed; 21-day feeding; 18 men | Abstract: breakpoint 31, 30 confirmed; 21 d; 18 men | kept |
| Kurpad 2003 | About 50% more lysine; deworming "restored positive balance"; 14 men | Abstract: approx 50% higher (prior study); balance neutral before, positive after; 14 men | corrected (wording); type rct changed to mechanism (before/after, not randomised to deworming) |
| Swaminathan | Almost 60% of protein from cereals; about a third of sedentary rural adults at risk | Abstract: same | kept (2) |
| PKU | About 1 in 10,000; restriction over six decades | van Spronsen 2021: 1:10,000; over 60 years | kept (2) |
| Tryptophan pathways | 90% via kynurenine; 95% serotonin in gut; 3% to serotonin, 1% brain; 75-85% on albumin | Richard 2009 full text: same | kept (5) |
| Niacin equivalence | 60 mg Trp = 1 mg niacin; under 2% of Trp becomes NAD | LPI niacin: same | kept (2) |
| EMS | 1989 epidemic traced to one maker | Belongia 1990: 29 of 30 cases (97%) one company | kept |
| Sturman 1970 | 24 fetal and 3 premature livers | Abstract: same | kept |
| REDOXS | 1,223 patients, 40 ICUs; 28-day mortality 27.2% to 32.4%; later mortality higher | Heyland 2013: same | kept (3) |
| Glycine flux | Synthesis about 3 g/day; diet 1.5-3 g; short by about 10 g/day | Melendez-Hevia 2009: same | kept (3) |
| Bile acids | Over 95% conjugated | UniProt Q14032: ">95% of BAs are N-acyl amidates" | kept |
| Taurine vegans | Plasma 45 vs 58 umol/L; 12 vegans, 14 controls | Laidlaw 1988: same | kept (2) |
| Taurine foods | 29 meats, 9 dairy, 48 plant foods; none in plants | Laidlaw 1990: same | kept |
| Cat taurine | Taurine-poor food "caused" heart failure, 1987 | Pion 1987: low plasma taurine "associated with" failure on commercial foods; reversed with taurine | corrected (softened to "linked", in 3 places) |
| Singh 2023 | "some authors hold a patent application" | COI: one author (VKY) is inventor on Columbia provisional patents | corrected (2 places) |
| Singh 2023 framing | Mice lifespan, monkey health span, human correlation only; authors call for trials | Abstract: same | kept (animal-only framing preserved) |
| Belavady 1979 | Jowar leucine investigated as pellagra cause (leucine excess text; sorghum species "why") | PubMed has title only, no abstract; full text not reachable | removed (2 claims, 2 ref objects); sorghum "why" rewritten from LPI niacin ("cereal like corn or sorghum") |
| Tryptophan IDO | IDO in extrahepatic tissue, driven by interferon-gamma; "chronic IDO activation" in HIV | Not in any cited source (LPI says only "elevated tryptophan breakdown in the kynurenine pathway" in HIV) | removed / softened |

## Non-numeric claims (sampled, more than half)

| Item | Claim as written | Source says | Action |
|---|---|---|---|
| LA concentrators | Oilseeds store LA "as fuel for the seedling" | IFCT gives amounts only | softened (fuel claim removed) |
| ALA concentrators | Oilseeds "of cool or dry climates" | Not in IFCT | softened |
| Flax, walnut "why" | Oil is seed fuel; kernel feeds seedling | Not in cited sources | softened (dropped) |
| Delta-12/15 desaturases | Mammals lack them | LPI: same | kept |
| Kabeya evolution | Invertebrates make omega-3; horizontal gene transfer | Abstract: same | kept |
| Desaturase preference | Prefer omega-3 first | LPI: omega-3 > omega-6 > omega-9 | kept |
| LA vs ARA | Extra LA barely moves plasma ARA | Plourde 2007: same | kept |
| Vegan LA | High LA competes with ALA conversion | Burns-Whitmore 2019: same | kept |
| Microalgae origin | Fish accumulate EPA/DHA from microalgae | ODS: same | kept |
| ALA vs DHA | ALA raises EPA/DPA, not DHA | Brenna 2009: same | kept |
| DHA retina | Structural lipid of outer segments; rhodopsin regeneration "each round" | SanGiovanni 2005: "may also be involved in rhodopsin regeneration" | softened |
| DHA brain | Last trimester to age two | Lauritzen 2016: same | kept |
| Pregnancy trials | Little effect on IQ, vision, behaviour | Middleton 2018: very few differences | kept |
| FADS Inuit / Europe | Strong selection; opposite alleles pre/post farming | Fumagalli 2015; Ye 2017: same | kept |
| ARA adult synthesis | "Adults make enough"; "adult supply is adequate" | No cited source states adequacy; LPI: animals convert LA to ARA | softened ("can make it") |
| ARA infants | Cannot synthesise enough without preformed supply | Hadley 2016: same (DSM-authored, disclosed) | kept |
| ARA cats | Low desaturase activity "cost it nothing" | Morris 2002: association, not cause and effect | softened |
| Arginine cats | Prey diet "made the trade-off cheap" | Morris 2002: same caveat | softened |
| Arginine newborns | Needed in diet; adults self-sufficient except possibly pregnancy, spermatogenesis | Watford 2018: same | kept |
| Conditionally indispensable list | Arg, Cys, Gln, Gly, Pro, Tyr, taurine | WHO TRS 935 p. 29: same list | kept |
| Histidine history | "For decades listed as essential only for infants"; "long thought dispensable because short studies saw no harm" | Not stated in Kopple abstract or Holecek | softened ("long uncertain") |
| Histidine CKD | Uraemic men had "the same falls" as healthy men | Kopple: essential in both; no group comparison in abstract | softened |
| Histidine safety | No toxicity; liver disease caution | Holecek 2020: same | kept |
| Leucine per meal | "sports and ageing guidelines count leucine per meal" | ISSN does; PROT-AGE says evidence insufficient | corrected |
| Sestrin2 | "Muscle has a receptor" | Wolfson: cell-line study, not muscle | softened ("the cell") |
| MSUD | Leucine "most toxic" | GeneReviews: leucine restriction plus isoleucine/valine supplementation | softened |
| Lysine collagen | Hydroxylation inside, oxidation outside | Yamauchi 2012: same | kept |
| Carnitine | From protein-bound lysine; adequate in strict vegetarians | LPI carnitine: same | kept |
| Reeds 2000 | Only Lys, Thr, Trp strictly indispensable | Abstract: same | kept |
| TDH pseudogene | Stop codon plus lost splice site | Edgar 2002: same | kept |
| Threonine mucin | Mostly livestock data | Tang 2021: animal review | kept |
| Pellagra groups | Isoniazid, anorexia, homelessness, maize diets | Prabhu 2021; LPI niacin: same | kept |
| Maize pellagra | Low Trp and bound niacin "are why" maize diets invite pellagra | LPI: bound niacin, lime treatment; association | softened |
| Hartnup | Defective Trp transport, pellagra-like | LPI: same | kept |
| Cysteine | Fetal liver lacks cystathionase; GSH rate set by cysteine and GCL | Sturman 1970; Lu 2013: same | kept |
| Glutamine | Immune use rivals glucose; REDOXS harm | Cruzat 2018; Heyland 2013: same | kept |
| Proline | Most abundant in collagen and milk; greatest need for protein synthesis; neonatal pigs | Wu 2011: same | kept |
| Tyrosine | TH rate-limiting; T4 = DIT+DIT, T3 = MIT+DIT | Daubner 2011; Citterio 2019: same | kept |
| Taurine roles | Osmolyte, calcium, bile salts; most abundant amino acid in rat retina | Ripps 2012: same | kept |
| Taurine foods | "Meat, fish and dairy ... the only dietary sources" | Laidlaw 1990: meats and dairy; fish not separately named | corrected |
| UniProt refs | Enzyme names, compartments and tissues for 25 accessions | UniProt REST: match (TDO2 has no tissue annotation, so the "Liver" tissue was removed) | kept; 1 softened |

## Refs
- All 56 PubMed titles match the fetched records. Types are reasonable. One change: kurpad-2003
  `rct` changed to `mechanism` (a before/after tracer study, not randomised to deworming).
- Removed: belavady-1979 (both files). Added to species-n3 `sorghum`: lpi-niacin, which is already
  verified and used elsewhere.
- Singh 2023 is still framed as animal data plus human correlation only.
- Outside my files: `nutrients-vitamins.json` cites a different paper, Belavady and Gopalan 1965
  (dogs). An ancestry entry there says excess leucine "caused" Deccan pellagra, a stronger causal
  claim than its text supports. The king should route it to the vitamins verifier.

## Validation
`node -e JSON.parse(...)` passes on both files. `node scripts/atlas/validate.mjs` reports
nutrients 78, species 89, urls 615, errors 0, warnings 0.

## Summary
Checked 124 rows: 83 numeric rows covering about 200 individual numbers, plus 41 non-numeric
claims sampled. Kept 100, corrected 10, softened 12, removed 2 (the Belavady claims; the
tryptophan IDO claims).
