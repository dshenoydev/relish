# Verification log: `cascades-vitamins.json` (15) and `cascades-minerals.json` (21)

Second-pass verifier, 2026-09-24. Method: I downloaded every NIH ODS fact sheet with curl and a browser user agent. The LPI MIC pages returned a Cloudflare challenge to curl, so I read them through the r.jina.ai reader. PubMed abstracts came from NCBI E-utilities (19 PMIDs), and PMC full texts from the Europe PMC `fullTextXML` endpoint (Golding, Manzo, Souza, Ravindran, Drouin, Magnúsdóttir, Lander, Ata, Fang, Grumet, Jaafar, Moreno-Reyes, Schweizer). I read Tanumihardjo 2021 through the reader. The IOM DRI chapters are NAP 10026 ch. 11, 14 and 15 and NAP 10925 ch. 7, 8 and 9. I also read the CNNS 2016–18 national report PDF (nhm.gov.in, 316 pp.), the PIB NFHS-5 release, the IZiNCG CNNS page, and the EFSA 2014 chromium abstract via Europe PMC. After editing, JSON parse and `node scripts/atlas/validate.mjs` both pass (0 errors, 0 warnings).

## The five lines the mineral queen flagged

| Item | Claim as written | Source says | Action |
|---|---|---|---|
| Iodine stores, "several months' supply" | 15–20 mg, 70–80% in thyroid, ~80 µg/day used; "That is several months' supply" | LPI gives 15–20 mg, 70–80% and 80 µg/day, and says the gland can drop "well below 1 mg". It gives no months figure, and the arithmetic ignores recycling. | softened (months claim removed; the LPI numbers kept) |
| Iron stage-1 timescale | "months to years; faster with heavy periods, pregnancy or growth" | ODS, LPI and IOM describe the stages but give no duration | softened to "depends on losses; faster with heavy periods, pregnancy or growth" |
| Iron 2,3-DPG "A partial offset only" | 2,3-DPG rises, loosening Hb's grip; "A partial offset only" | Jaafar 2025 (full text): an inverse 2,3-DPG–Hb association in IDA and a compensatory right shift. Nothing about "partial". | softened (sentence removed; mechanism kept) |
| Selenium "hierarchy" (Tauber 2021 uncited) | Deiodinases first; brain highest; "GPX1 sits low in the hierarchy" | Schweizer 2026 full text (already a ref): a "hierarchy" among selenoproteins in which GPX1 is "very sensitive to limited selenium supplies" while GPX4 and TXNRD1 are still made. LRP8 gives the brain and testes "preferential selenium allocation". LPI: deiodinase priority seen **in rodents**. | corrected: reworded and now sourced to Schweizer 2026 + LPI, with "in rodents" added |
| EFSA chromium via LPI | "EFSA found no conclusive evidence that chromium is essential at any intake" | The EFSA 2014 abstract (Europe PMC) says the essential function is "not substantiated" and that no AR/PRI can be defined. ODS paraphrases this as "no convincing evidence". "At any intake" is in neither. | corrected: "in 2014 EFSA judged chromium's essential role unproven and set no requirement". Added ref `efsa-2014-cr` (abstract verified). |

## CNNS percentages

| Item | Claim | CNNS 2016–18 national report says | Action |
|---|---|---|---|
| Vitamin D, children/adolescents <12 ng/mL | 14–24% | p.186 (§7.2): 14% (1–4 y), 18% (5–9 y), 24% (10–19 y); cut-off <12 ng/mL (30 nmol/L) | kept |
| Folate, red-cell folate deficiency | 23–37% | p.192 (§7.4.2): 23% (1–4 y), 28% (5–9 y), 37% (10–19 y); erythrocyte folate <151 ng/mL | kept |
| Zinc (minerals), low serum zinc | 31% adolescents, 17% preschool (cited to IZiNCG) | IZiNCG page: 31.1% and 17.4%. **The CNNS report itself (p.189) prints 32% and 19%.** | kept (matches the cited source). The king may prefer to switch to the report's 32%/19% and cite `cnns-2019`. |
| CNNS sample size (ref expertise) | 112,316 | Report: "112,316 children and adolescents interviewed" | kept |

## Vitamins: numeric and mechanism claims

| Item | Claim as written | Source says | Action |
|---|---|---|---|
| Vit A liver share | ~80% of body vitamin A in liver | Grumet 2016: "around 80% of the body's total vitamin A" | kept |
| Vit A stellate cells | stored in stellate-cell lipid droplets | Grumet 2016: stored in hepatocytes "and even more so in hepatic stellate cells" | kept |
| Vit A 20 µg/g ≈ 4 months | DRI benchmark covers ~4 months | LPI: "20 μg/g for four months"; Tanumihardjo: criterion 4, evidence for which is a rat study (Zolfaghari & Ross) | kept |
| Vit A blood retinol steady until liver nearly empty | — | ODS: plasma retinol does "not decline until... almost depleted" | kept |
| Vit A BCO1 variants | common variants make poorer converters | ODS: BCMO1 polymorphisms reduce activity; Philippines association | kept |
| Vit A infections | measles/diarrhoea more severe and fatal | ODS: increased severity and mortality of measles and diarrhoea | kept |
| Vit D 25(OH)D half-life | ~15 days | ODS: "half-life of 15 days" | kept |
| Vit D calcitriol hours; falls only when severe | — | ODS: half-life "measured in hours"; "do not typically decrease until... severe" | kept |
| Vit D thresholds | 50 nmol/L (20 ng/mL); <30 nmol/L (12 ng/mL) | ODS/FNB: same | kept |
| Vit D UVB 290–320 nm; glass blocks | — | ODS: same; "UVB radiation does not penetrate glass" | kept |
| Vit D PTH → 1α-hydroxylase | compensation | LPI: PTH stimulates renal 1α-hydroxylase | kept |
| Vit E 10–20 years | adults with malabsorption may not show nerve damage for 10–20 years | LPI: "may not develop neurologic symptoms for 10 to 20 years" | kept |
| Vit E "slowest vitamin to show a gap" | superlative | not stated in any source (B12 is also years) | softened to "Slow to show a gap" |
| Vit E H2O2 haemolysis test; α-TTP; vitamin C recycling; AVED | — | ODS/LPI: all stated | kept |
| Vit K triage (McCann & Ames) | liver clotting factors kept; bone/artery proteins short | Abstract: 5 coagulation VKD proteins essential (knockouts lethal) and 5 non-essential; "preferential distribution of dietary vitamin K1 to the liver" | kept in stage text (already flagged "mouse knockout data"). The takeaway stated it as fact, so it was softened to "likely... by the triage theory". |
| Vit K cycle reuse; VKOR; warfarin | — | LPI: "allows a small amount... to be reused many times" | kept |
| Vit K newborns: placenta, breast milk, low clotting factors | — | ODS: same three reasons | kept |
| K2: no normal range for menaquinones; MK-4 made from K1 without bacteria | — | ODS: "No data on normal ranges of menaquinones"; MK-4 "does not involve bacterial action" | kept |
| K2 takeaway "same order of failure" | stated as fact | inferred from K1 triage | softened ("probably") |
| Vit C body pool 2 g → 300 mg; tissue ranking | — | ODS: same, highest in leukocytes, eyes, adrenals, pituitary, brain | kept |
| Vit C smokers +35 mg | — | ODS: same | kept |
| Vit C 10 mg prevents scurvy | — | LPI: "as little as 10 mg" | kept |
| Vit C stage 2, 1–3 months | — | Souza 2021: initial complaints "after one to three months" | kept |
| Vit C stage 3 timescale | "Beyond one to three months" | ODS: scurvy signs "can appear within 1 month" at <10 mg/day | corrected |
| Vit C fatigue ← carnitine/noradrenaline | — | LPI: "may result from diminished levels of carnitine... or norepinephrine" | kept ("may reflect") |
| Vit C renal reabsorption as compensation | — | LPI: absorption, tissue transport, renal reabsorption | kept |
| Vit C India 74% N / 46% S | "in a 2011 survey" | Ravindran Table: 73.9% / 45.7%. The paper was published in 2011; fieldwork was earlier. | corrected wording ("study published in 2011") |
| Vit C GULO losses; unrelated to diet | — | Drouin 2011: fish, anthropoid primates, guinea pigs, bats, Passeriformes; "unrelated to the diet" | kept |
| Thiamin 25–30 mg, 80% TDP | — | ODS: same. Manzo 2014 gives 30–50 mg (discrepancy noted; ODS figure kept). | kept |
| Thiamin 3–4 weeks | — | Manzo 2014: malnutrition >3–4 weeks "can cause complete depletion" | kept |
| Thiamin alcohol "up to 80%" | — | ODS: same | kept |
| Thiamin Srinagar infantile beriberi, lactic acidosis, 43 infants | — | Qureshi 2021 abstract: 43 infants, acidotic form always with lactic acidosis | kept |
| Thiamin gut bacteria "40–65%" | applied to thiamin | Magnúsdóttir: 40–65% is the range across all eight vitamins, not a thiamin figure | softened ("many common gut bacteria") |
| Riboflavin urine ≥120 µg; <40 µg | — | ODS: same | kept |
| Riboflavin stores in liver, heart, kidneys; colonic free riboflavin, more on plant diets | — | ODS: same | kept |
| Riboflavin FMN→PLP (PPO), FAD→tryptophan-to-niacin | — | LPI: same | kept |
| Riboflavin symptoms (magenta tongue, corneal vessels, normocytic anaemia) | — | LPI: same | kept |
| Riboflavin/B6/choline Belagavi ">80%" | rural first-trimester women | Lander 2019: >80% inadequate for folate, B12, choline (all sites); riboflavin, B6 in India and DRC; rural sites | kept |
| Niacin 60 mg tryptophan = 1 mg | — | ODS: 1:60 | kept |
| Niacin needs riboflavin, B6, iron | — | ODS: same | kept |
| Niacin NAD:NADP <1 | — | ODS: niacin index below 1 | kept |
| Niacin risk groups (Hartnup, carcinoid, isoniazid) | — | ODS: same | kept |
| B5 absorption ~half; urine 2.6 mg; <1 mg | — | ODS: 40–61% ("half, on average"); 2.6 mg/day; <1 mg | kept |
| B5 WWII Philippines/Burma/Japan; antagonist study; diet alone only listless | — | LPI: all three | kept |
| B5 PANK2 | — | ODS: PKAN, brain iron | kept |
| B6 PLP 20 nmol/L for RDA | — | ODS: same | kept |
| B6 muscle PLP on glycogen phosphorylase | — | LPI: "Much of the PLP... in muscle bound to glycogen phosphorylase" | kept |
| B6 Kretsch 2/8, 12 days, 0.5 mg repletion | — | Abstract: same; diet "<0.05 mg/d" | kept. The takeaway said "B6-free", corrected to "almost free of B6". |
| B6 risk groups | alcohol, obesity, coeliac, pregnancy | ODS: same | kept |
| Biotin serum 133–329 pmol/L; liver storage | — | ODS: same | kept |
| Biotin ≥1/3 pregnant marginal | — | ODS: "At least a third" | kept |
| Folate 15–30 mg, half in liver | — | ODS: same | kept |
| Folate Herbert 4 months; Golding 19 months | — | Golding 2018: same | kept |
| B12 stores 1–5 mg ≈ 1,000–2,000 days | — | ODS: "1,000 to 2,000 times as much as... consumed in a day" | kept |
| B12 enterohepatic loss in PA | — | LPI: absorption blocked "from both dietary sources and from the bile" | kept |
| B12 ~25% neuro-only | — | LPI: "only clinical symptom... in about 25% of cases" | kept |
| B12 optic nerve | takeaway "sometimes" | Ata 2020: optic neuropathy in "less than 1%" | corrected to "rarely" |
| B12 atrophic gastritis 10–30% over 60 | — | LPI: same | kept |
| B12 Pune 73% raised MMA | — | Refsum 2001: 73% MMA >0.26 µmol/L | kept |
| B12 synthesis only bacteria/archaea | — | Fang 2017: "confined to few bacteria and archaea" | kept |
| Choline plasma ≥50% after >1 week fasting | — | ODS: same | kept |
| Choline Fischer: <50 mg, 42 days, 77%/80%/44%, recovery | — | Abstract: same | kept |
| Choline PEMT estrogen | — | ODS/Fischer: same | kept |

## Minerals: numeric and mechanism claims

| Item | Claim as written | Source says | Action |
|---|---|---|---|
| Ca body 1,200 g W / 1,400 g M; >99% hydroxyapatite | — | ODS: same | kept |
| Ca hypocalcaemia usually not diet | — | ODS/LPI: vitamin D or magnesium deficiency, parathyroid, drugs | kept |
| Ca peak bone mass; menopause remodelling | — | LPI/ODS: same | kept |
| P 80–85% in bone | — | LPI: ~80–85%; ODS: 85% | kept |
| P refeeding 2–5 days, catabolic→anabolic | — | ODS: same | kept |
| P preterm: two-thirds of fetal bone mineral in third trimester | — | ODS: same | kept |
| P symptom list | — | ODS: anorexia, anaemia, weakness, bone pain, paresthesias, ataxia, confusion, infection; respiratory failure in refeeding | kept |
| Mg 25 g, 50–60% bone, <1% serum | — | ODS/LPI: same | kept |
| Mg earliest sign = serum fall; PTH fails, then secretion fades | — | LPI: same | kept |
| Mg severe signs (low K, Na retention, tetany, personality change) | — | LPI: same | kept |
| Mg "More than half of US adults eat less than they need" | — | ODS: 48% of Americans of all ages below EAR (NHANES 2013–16) | corrected |
| Na 100 g / 4,200 mmol | — | LPI: same | kept |
| Na minimum 0.18 g/day without sweating | — | IOM 2005: "no more than 0.18 g (8 mmol)/day" | kept |
| Na acclimatised balance "even in extreme heat" | — | IOM: "in a tropical climate, acclimatized persons can survive on extremely low sodium intakes" | softened ("hot climates") |
| Na hyponatraemia <136; dilutional; athletes; brain swelling | — | LPI: same | kept |
| Na India 8 g salt | — | Mathur 2023: mean 8.0 g/day | kept |
| K 30× gradient | — | LPI/ODS: same | kept |
| K kidney conserves inefficiently | — | IOM 2005: "inefficiently conserves potassium" | kept |
| K 0.58 g/day → low insulin, insulin resistance, reversed | — | IOM 2005 (Norbiato 1984): same | kept. The timescale "weeks" is unsourced and was softened to "on a sustained low intake". |
| K up to 21% hospitalised; ~90% absorbed | — | ODS: same | kept |
| Cl "Table salt is about 60% chloride by weight" | — | Not stated in sources (it is atomic-mass arithmetic) | softened (removed number) |
| Cl vomiting/HCl loss; alkalosis | — | IOM 2005: same | kept |
| Cl formula infants 1979–80; symptoms; haematuria; renin; delay | — | IOM 2005: CDC 1979, 1980; growth failure, hypokalaemia, alkalosis, haematuria, raised renin; "some delay in speech development" | kept |
| SO4 64% / 19% / 17% | — | IOM 2005: same | kept |
| Fe 2.3 g W / 3.8 g M; two-thirds in Hb; 20 mg/day recycled | — | LPI: same | kept |
| Fe 1 µg/L ferritin ≈ 8 mg | — | IOM 2001: same | kept |
| Fe ferritin <30 µg/L | — | ODS: same | kept |
| Fe hepcidin minimal; DMT1/TfR up; haem-synthesis enzyme down | — | LPI: same | kept |
| Fe Vaucher 48% vs 29%, ferritin <50 | — | Abstract: 47.7% vs 28.8% | kept |
| Fe takeaway "Tiredness and poor concentration... before anaemia" | — | Vaucher supports fatigue only; ODS lists concentration under IDA | softened (concentration removed) |
| Fe IDA symptoms (cold, pica, spoon nails, sore tongue) | — | LPI: same | kept |
| Fe NFHS-5 57% women, 67% children | — | PIB: 57.0% (15–49 y), 67.1% (6–59 mo) | kept |
| Zn 1.5 g W / 2.5 g M; >85% muscle and bone; plasma 0.1% | — | ODS / IOM 2001: same | kept |
| Zn 72-h exchangeable pools shrink | — | IOM 2001: same | kept |
| Zn endogenous loss falls 1.3–4.6 mg/day | — | IOM 2001: same | kept |
| Zn immediate conservation; metallothionein/Golgi pools; type 2 | — | King 2011: same | kept |
| Zn "Growth and tissue building slow before any single organ fails" | — | King: type 2 means general, not specific, signs; no ordering claim | softened |
| Zn >3,000 proteins | — | LPI: "over 3,000 proteins" | kept |
| Zn symptom list incl. night blindness | — | LPI: same | kept |
| Cu 50–120 mg; absorption 75% at 400 µg to 12% at 7.5 mg; biliary control | — | ODS: same | kept |
| Cu ceruloplasmin, liver iron piles up | — | LPI: same | kept |
| Cu myelopathy mimics B12; blood counts recover, nerves may only stabilise | — | Kumar 2006; Jaiser 2010 | kept |
| Cu 40s–50s, more women | — | Jaiser: 5th–6th decades, F:M 3.6:1 | kept |
| Mn 10–20 mg; 25–40% bone; >90% bile; men absorb less | — | ODS: same | kept |
| Mn low-Mn diet: lower cholesterol, transient rash | — | LPI: same | kept |
| I 15–20 mg; 70–80% thyroid; 80 µg/day; <1 mg | — | LPI: same | kept (months claim removed, see above) |
| I T3 preference | — | Moreno-Reyes 2025 full text: "Low iodine intake favors T3 secretion, leading to an elevated T3/T4 ratio" | kept |
| I hypothyroidism <10–20 µg/day | — | ODS: same | kept |
| I fetal thyroid 16–20 weeks | — | LPI: same | kept |
| I 92% iodised salt; whole of India at risk | — | Yadav 2018: same | kept |
| I >90% leaves in urine | — | ODS/LPI: same | kept |
| Se 28–46% in muscle | — | ODS: same | kept |
| Se SELENOP from liver; apoER2 brain/testes | — | LPI: same | kept |
| Se brain ranks highest | — | Li 2025 abstract: same | kept |
| Se GPX1/GPX3 first to fall | — | LPI: GPx1 and GPx3 among selenium-responsive enzymes; Schweizer: GPX1 "very sensitive" | kept |
| Se Keshan: ≤10 µg/day; young women and children; selenite prevents, cannot reverse | — | ODS/LPI: same | kept |
| Se coxsackie mutation in mice | — | LPI: same | kept |
| Se takeaway "Keshan... needed a second hit" | — | LPI: other factors "might be involved" | softened ("probably... such as a virus") |
| Se Punjab 680 adults, selenosis | — | Chawla 2020: same | kept |
| Mo one patient, 1981; symptoms | — | ODS/LPI: same | kept |
| Mo stored in liver, kidney, adrenals, bone; kidneys regulate | — | ODS: same | kept |
| Mo US 76–109 µg | — | ODS: FDA 1984 Total Diet Study 109 M / 76 W | kept |
| Cr 0.15 µg/day absorbed; no validated status test | — | ODS: same | kept |
| Cr three 1970s–80s TPN cases "never properly analysed" | — | ODS: "did not adequately evaluate the chromium concentrations" | softened ("not adequately analysed") |
| F 2.6 g; 95% in bones and teeth | — | LPI: same | kept |
| F 35% / 26% fewer decayed teeth | — | ODS (2015 Cochrane): same | kept |
| F half retained, half in urine | — | ODS: same | kept |
| Co B12 stores >2,500 µg vs 2.4 µg/day | — | LPI: same | kept |
| Co only two B12 enzymes | — | Osman 2021: "only two enzymes" in mammals | kept |
| B median intake 0.87–1.35 mg | — | ODS: same | kept |
| B alertness; urinary Ca/Mg in postmenopausal women | stated as findings | ODS: "Limited data suggest... might" | softened |
| Si chicks and rats grew abnormal skulls and long bones | — | IOM 2001: chicks had skull and long-bone abnormalities; rats had only biochemical bone changes | corrected (rats removed) |
| Ni no human study; rats poor growth, low Hb | — | IOM 2001: same | kept |
| V no functional role; goats aborted more | — | IOM 2001: same | kept |

## Non-numeric claims sampled (more than half)
Every takeaway was read against its stages and sources. These takeaways had wording stronger than the source and were changed: vitamin E, K1, K2, B6, B12, iron, selenium, chromium, boron and silicon. These were checked and kept: vitamin A, D, C, thiamin, riboflavin, niacin, B5, biotin, folate, choline, calcium, phosphorus, magnesium, sodium, potassium, chloride, sulfur, zinc, copper, manganese, iodine, molybdenum, fluoride, cobalt, nickel and vanadium. No ref is on the do-not-cite list. All ref titles I opened match their pages.

## Summary
Checked 146 items (table rows), kept 126, corrected 7, softened 13, removed 0.
- In three of the kept rows the number held but related wording was changed: the vitamin K takeaway was softened, the B6 takeaway was corrected ("almost free of B6"), and the potassium timescale was softened.
- The corrected count includes adding the `efsa-2014-cr` ref.
- No refs were removed. No ref was found on the do-not-cite list.
