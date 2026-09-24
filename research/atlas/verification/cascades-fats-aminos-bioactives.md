# Verification log: `src/atlas/data/cascades-fats-aminos-bioactives.json`

Second-pass verifier, 2026-09-24. 42 entries, 120 refs. I checked every PubMed ref against NCBI esummary: all 88 PMIDs resolve to the stated title, authors and year. Full texts came from Europe PMC or NCBI PMC; LPI pages came from Wayback copies because the live site is Cloudflare-blocked. Brosnan 2016 (creatine) and the GeneReviews full texts are paywalled or behind a captcha, so for those I used the PubMed abstract or the GeneReviews summary. No refs are on the do-not-cite list.

## Numeric claims

| Item | Claim as written | Source says | Action |
|---|---|---|---|
| linoleic: onset | Days in premature babies; weeks to months in well-nourished adults | Wolff 2025: EFAD "may develop within 2–3 days in premature infants"; "weeks to months of fat-free PN" in well-nourished adults | kept |
| linoleic: biochemical EFAD | 7-10 days in malnourished adults | Wolff 2025: T:T >0.2 "can occur in 7–10 days with fat restriction in adults who are malnourished" | kept |
| linoleic: T:T threshold | ratio above 0.2 | Wolff 2025: Holman index threshold 0.2 | kept |
| linoleic: 1958 infants | 15 of 24 infants; cleared with LA at 2% of energy | Wolff 2025: 15 of 24 on a low-fat formula; resolved with LA at 2% of energy | kept |
| linoleic: continuous glucose | Continuous glucose keeps insulin high and locks the reserve away | Wolff 2025: "Excessive glucose provision may induce hyperinsulinemia, limiting fatty acid mobilization" | kept |
| linoleic: signs | Dry scaly skin, hair loss, brittle nails, poor wound healing, infections, slowed growth | Wolff 2025 plus LPI EFA: these signs, "decreased growth in infants and children" | kept |
| ALA: Holman case | 6-year-old girl, about 5 months; symptoms; cleared within about 3 months | Holman 1982 abstract (5 months, the symptoms listed); Wolff 2025: "resolved within 3 months" | kept |
| ALA: stores | "much of what arrives is burned" | Burdge: 33% (men) and 22% (women) of 13C-ALA recovered as CO2 in 24 h | corrected (now gives the fifth-to-a-third figure) |
| ALA: women convert more | Young women convert more than men | Burdge 2002w: "suggests women may possess a greater capacity" | softened |
| EPA: red-cell window | ~120 days | ODS: erythrocyte FA reflect "approximately the previous 120 days" | kept |
| EPA: 3-5% | EPA+DHA 3-5% in low-fish Western diets | ODS: "about 3%–5% of erythrocyte fatty acids in Western populations with low fish intakes" | kept |
| EPA: tracer products | EPA and DPA main products of ALA | Burdge 2002m title and abstract | kept |
| DHA: rat study | 63-65% less brain DHA, replaced by n-6 DPA, slower water maze | Lim 2005 abstract: exact match | kept |
| DHA: preterm | Preterm birth cut 11%, early preterm 42% | Middleton 2018: RR 0.89 (<37 wk), RR 0.58 (<34 wk) | kept |
| DHA: accretion window | Last trimester to age two | Lauritzen 2016: "last trimester... up to the end of the second year" | kept |
| DHA: men convert very little | Very low or absent in young men | Burdge 2002m: "either very low or absent" | kept |
| ARA: FADS2 variant | "linked to faster conversion" in Indian vegetarians | Kothapalli 2016: I/I genotype in 68% of 234 Pune Indians. The genotype–fatty-acid link (ARA 8% higher, product–precursor 31% higher) was measured in a US Kansas cohort. It shows "apparent endogenous synthesis", not speed. The Pune cohort was only 38% vegetarian by questionnaire | corrected (68%, US cohort, "higher apparent synthesis"); ref `expertise` corrected |
| ARA: preterm | Preterm babies elongate less efficiently than term | Wolff 2025: in preterm infants ARA/DHA are "conditionally essential, as the enzymes needed for their formation have decreased activity" | reworded to match Wolff |
| ARA: formula outcomes | "Whether adding it to formula changes outcomes remains unproven" | Hadley 2016 (DSM authors) claims "strong evidence". No cited ref supports "unproven" | removed; now says milk supplies it at a fixed level and formulas have added it for two decades (Hadley) |
| ARA: cats | "Cats cannot" make it | Morris 2002: low desaturase activities "indicate that cats may have a dietary need for pre-formed PUFA" | softened |
| histidine: Kopple | plasma −82%, muscle −62%, 5-week study, haematocrit falls, serum iron rises, scaly skin, reticulocytosis on repletion | Kopple 1975: 7 men (4 normal, 3 uraemic), histidine-free diet 35±2 d; plasma −82±6%, muscle −62±19%, haematocrit −25±9%, serum iron rose; skin lesion in 5; reticulocytosis | kept; takeaway now gives the "seven men" and "about a quarter" figures |
| histidine: takeaway | "stalls... unused iron piled up" | Kopple: "associated with failure of normal erythropoiesis"; serum iron rose | softened ("falters"; serum iron rose) |
| histidine: carnosine reserve (queen flag) | Muscle free histidine and carnosine plus haemoglobin act as a slow reserve | Holecek 2020: body compensates "for long periods through the enhanced catabolism of haemoglobin and CAR followed by a decrease in the haemoglobin levels... and CAR content in the muscles"; no prompt negative protein balance | kept, reworded to what Holecek says (carnosine + haemoglobin breakdown) |
| histidine: serum iron "because" | "because the marrow stops using it" | Kopple gives only an association | softened ("consistent with") |
| lysine: Pakistan trial | ~60% protein from wheat; weight/height gain and immune markers over 3 months | Hussain 2004: 58–65% of protein from wheat; greater weight/height gain; CD4, CD8, C3 up; 3 months, 80 families | kept |
| lysine: parasites | Parasites raise the requirement "by about half" | Kurpad 2003: the requirement in undernourished men is ~50% higher than 30 mg/kg/d; parasites "may be one factor" | corrected |
| lysine: 60% cereal protein | about 60% of Indian protein from cereals, lysine first limiting | Swaminathan 2012: "almost 60%"; lysine first limiting | kept |
| lysine/threonine/tryptophan | three strictly indispensable | Reeds 2000: "only three indispensable amino acids (lysine, threonine and tryptophan)" | kept |
| tryptophan: 60 mg | ~60 mg per 1 mg niacin; converted when surplus to protein needs | ODS niacin: 1 NE = 60 mg tryptophan; converted "when present in amounts beyond that required for protein synthesis" | kept |
| tryptophan: smallest pool / albumin | smallest pool, mostly on albumin | Richard 2009: smallest concentration of the 20; 75–85% bound to albumin | kept |
| tryptophan: conversion varies | varies considerably | ODS: "varies considerably in different people" | kept |
| leucine: PROT-AGE | 1.0-1.2 g/kg for over-65s | Bauer 2013: exact | kept |
| arginine: sepsis −41% | about 41% lower in sepsis without trauma | Davis 2011: 33.9 µmol/L lower, "relative decrease of 41%", sepsis without trauma or surgery | kept |
| glutamine: Novak | 14 small trials, fewer infections | Novak 2002: 14 RCTs; infections RR 0.81 (0.64–1.00) | kept |
| glutamine: REDOXS | 1,223 patients, "more deaths" | Heyland 2013: 28-day trend (32.4% vs 27.2%, P=0.05, above the 0.044 threshold); in-hospital and 6-month mortality significantly higher | corrected to name the significant endpoints |
| glutamine: burns trial | 1,209 patients, no benefit | Heyland 2022: 1,209 randomised; time to discharge HR 0.91 (0.80–1.04); 6-month mortality 17.2% vs 16.2% | kept |
| glutamine: immune use | Consumption rivals glucose | Cruzat 2018: "similar to or greater than glucose" under catabolic conditions | kept |
| glycine: 10 g | ~10 g/day short | Meléndez-Hevia 2009: short "by about 10 g per day for a 70 kg human"; >85% from serine | kept |
| taurine: Geggel | 26 vs 57 µmol/L; 8 of 8 ERGs abnormal; 3 of 4 normalised; average 27 months | Geggel 1985: exact | kept |
| taurine: vegans | lower plasma taurine | Laidlaw 1988: 45 vs 58 µmol/L | kept |
| taurine: human vs cat synthesis | "Humans make it, cats barely do"; cats have weak activity | Ripps 2012: "CSD levels are very low in cats, as well as humans and other primates" | corrected (takeaway and bodyCanMake) |
| water: 0.5% and 285-295 | Body water within ~0.5% daily; Posm 285–295 | Armstrong 2018: exact | kept |
| water: AVP threshold | 280–288 mOsm/kg | Armstrong 2018: mean osmotic thresholds 280–288 | kept |
| water: thirst threshold | 286–298 mOsm/kg | Armstrong 2018: 286–298 | kept |
| water: 1% raises AVP | ~1% body-mass loss raises vasopressin | Armstrong 2018: AVP 2.9–3.5 pg/ml "representing hypohydration of approximately 1% of body mass" | kept |
| water: 2% endurance | ~2% loss impairs endurance; cognitive effects small (distraction/discomfort) | Cheuvront 2014: "≥2% dehydration threshold... mediated by volume loss"; cognition "small and related primarily to distraction or discomfort"; ACSM 2007 >2% | kept |
| water: sweat 8 L | can exceed 8 L/day | Armstrong 2018: "can exceed 8.0 L/24h when exercise-heat stress is extreme" | kept |
| water: older adults | weaker thirst and concentrating ability | Armstrong 2018: reduced thirst and maximal renal concentrating ability | kept |
| fibre: EFSA 25 g | 25 g/day adequate for laxation | EFSA 2017 summary: "25 g per day to be adequate for normal laxation in adults" | kept |
| fibre: US 17 g | ~17 g/day | LPI fibre: "average American consumes only about 17 g/day" | kept |
| creatine: ~2 g/day need, half from diet | 70-kg man replaces ~2 g/day; up to half from meat/fish | Brosnan 2016: exact | kept |
| creatine: takeaway "make about a gram a day" | healthy people make ~1 g/day, so vegetarians fine | Brosnan: ~1 g is made only in omnivores; vegetarians must make ~2 g. "Humans can synthesize sufficient creatine" | corrected (need ~2 g, body can make all of it) |
| creatine: "Most is in skeletal muscle" | stated | Not found in accessible text of the cited refs (Brosnan full text paywalled; Braissant abstract silent) | removed |
| creatine: deficiency syndromes | AGAT/GAMT/SLC6A8; oral creatine helps AGAT/GAMT not transporter | Braissant 2011: exact | kept |
| carnitine: 95% / 14.4 mg | 95% in heart and muscle; 75-kg strict vegetarian makes ~14.4 mg/day; synthesis unaffected by intake | ODS carnitine: exact (165 lb) | kept |
| carnitine: 100-200 mg/kg/day | levocarnitine dose | GeneReviews (PubMed summary): "100-200 mg/kg/day oral levocarnitine if started before irreversible organ damage" | kept |
| CoQ10: 3-6 mg | diet 3–6 mg/day | LPI: "about 3 to 6 mg/day" | kept |
| CoQ10: statins | supplements did not relieve statin myalgia (meta-analysis) | LPI: 2015 meta-analysis of six RCTs, no reduction | kept |
| beta-carotene: 12:1 | 12 µg food beta-carotene per 1 µg retinol | LPI carotenoids: RAE 12:1 | kept |
| lutein: AREDS2 | only lowest-intake subgroup appeared to benefit | LPI: no slowing overall, "subgroup analyses revealed a benefit in those with the lowest dietary intakes" | kept |
| queuine: ~1 year | germ-free mice became deficient after about a year | Fergus 2015: germ-free plus queuine-free diet "for a period of one year" | kept |
| PQQ: 1989 mice | grew poorly | Killgore 1989: exact | kept |
| nitrate: ~4 mmHg | systolic −4 mmHg in short trials | Siervo 2013: −4.4 mmHg, 2 h to 15 d | kept |
| ergothioneine: Singapore | low levels tracked faster decline | Wu 2022: 470 memory-clinic patients, faster decline | kept |
| polyamines: trial none | a trial found no benefit | Schwarz 2022: no effect on memory or biomarkers | kept |
| cysteine: Sturman | CTH unmeasurable in fetal and premature liver (1970) | Sturman 1970: 24 fetuses, 3 premature infants, not measurable | kept |

## Non-numeric claims (sample of more than half)

| Item | Claim as written | Source says | Action |
|---|---|---|---|
| cysteine: glutathione reserve (queen flag) | "Glutathione in the liver acts as a partial cysteine reserve" | Lu 2013: GSH functions include "storage of cysteine"; the γ-glutamyl cycle lets GSH "serve as a continuous source of cysteine"; the liver exports "nearly all of the GSH it synthesizes". Lu does not call liver GSH a reserve specifically | reworded to Lu's wording |
| cysteine: supply sets pace | cysteine supply sets the pace of GSH synthesis | Lu 2013: key determinants are cysteine availability and GCL activity | softened ("a key limit") |
| methionine/cysteine: kwashiorkor | methionine and glutathione sharply depleted | Pham 2021: "dramatic depletion of methionine and glutathione" | kept |
| arginine: T cells | T cells need arginine for proliferation and zeta chain | Popovic 2007: exact | kept |
| arginine: gut-kidney synthesis | from glutamine, glutamate, proline | Wu 2009: intestinal-renal axis | kept |
| arginine: newborns "synthesis cannot keep up" | stated | Wu 2009: preterm infants exhibit Arg deficiency; essential for neonatal growth | softened |
| arginine: cats "fall ill" | stated | Morris 2002: requirement from low enzyme activities | softened |
| leucine: Sestrin2 | leucine binding releases GATOR2, activates mTORC1 | Wolfson 2016: exact | kept |
| threonine: pseudogene | TDH is broken in humans | Edgar 2002: expressed pseudogene | kept |
| muscle as reservoir | muscle is the principal amino-acid reservoir | Wolfe 2006: exact | kept |
| tyrosine: fetus | term fetus converts Phe to Tyr at considerable rates | van den Akker 2010: exact | kept |
| fibre: butyrate/germ-free | colonocytes energy-starved, autophagy, rescued by butyrate | Donohoe 2011: exact | kept |
| fibre: mucus erosion | fibre-free diet makes microbes eat mucus | Desai 2016: exact | kept |
| fibre: extinctions | lost taxa not recovered over generations | Sonnenburg 2016: exact | kept |
| glutamine: trials takeaway | early small studies hinted benefit, larger found none or harm | Novak / Heyland 2013 / Heyland 2022 | kept |
| ergothioneine: OCTN1 | red and immune cells concentrate and retain it | Gründemann 2005: CD71+ cells, monocytes; "avidly retain" | kept |
| nitrate: mouthwash | antiseptic mouthwash wipes out nitrite-making bacteria | Kapil 2013: oral nitrite −90%, BP +2–3.5 mmHg | kept |
| curcumin | barely absorbed; conjugated in gut and liver | LPI curcumin: exact | kept |
| lipoic acid | built from octanoic acid in mitochondria | LPI: exact | kept |
| CoQ10 synthesis | from tyrosine and mevalonate pathway | LPI: 4-hydroxybenzoate from tyrosine or phenylalanine, plus mevalonate | kept |
| lycopene | better absorbed cooked with fat | LPI: cooking in oil and dietary fat increase absorption | kept |
| taurine tissues | muscle, heart, retina, brain high | Ripps 2012: exact | kept |
| queuine | only bacteria make it; salvaged | Fergus 2015: "made exclusively by eubacteria and salvaged" | kept |

Not re-checked (sampled out): the IFCT table claims (ifct-oil, ifct-aa), ICMR DGI 2024 ("outdoor workers and athletes in Indian summers"), and the UniProt enzyme refs.

**Summary: checked 89 claims (66 numeric, 23 non-numeric); kept 71, corrected 8 (including the two "reworded" rows), softened 8 (including the histidine carnosine rewording), removed 2.** The two removals are "most creatine is in skeletal muscle" and "formula ARA benefit remains unproven". JSON parses and `validate.mjs` passes (0 errors, 0 warnings).
