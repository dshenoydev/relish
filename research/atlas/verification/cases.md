# Verification log: `src/atlas/data/cases.json` (second pass)

Verifier: second-pass adversarial check, 2026-09-24. Brief: `VERIFIER-BRIEF.md`, PROTOCOL-2 File E.
Sources opened: PubMed abstracts via E-utilities (31 PMIDs); full text via Europe PMC / PMC for EASL review,
Mohanty 2013, Juneja 2022, Beretta 2023, van Wegberg 2017, Członkowska 2018, ATA 2014, BOMSS 2020,
John 2018, Gupta 2024, NPY review; ESPEN IBD 2023 full PDF (SENPE mirror of Clin Nutr article);
WHO TB nutrition 2013, WHO HIV 2003 and WHO/UNICEF 2004 PDFs; 12 ODS fact sheets (curl, browser UA);
NIDDK CKD + lactose, NHS thalassaemia x2 + B12, WHO STH fact sheet, WHO TB 2024 incidence page,
NDD FAQ PDF, CDC MTHFR page (WebFetch; curl was blocked).
Not reachable: Maastricht VI (Gut 2022, no free text in Europe PMC), so the H. pylori case now names
Maastricht IV (2012) as quoted by John 2018. KDOQI 2020 and ACG 2023 checked at abstract level only;
the case text leans on NIDDK/ODS for specifics and uses ACG only for what its abstract states.
Do-not-cite list: no matches.

| Item | Claim as written | Source says | Action |
|---|---|---|---|
| TB prevalence | India ~26% of world TB (2023 data) | WHO GTB 2024: India 26% | kept |
| TB prevalence | 82% of RATIONS patients underweight | 2291 (82.4%) BMI <18.5 | kept |
| TB skim | family rations cut new TB 39–48% | Contacts trial: 39% (all forms) to 48% (pulmonary) in household contacts | corrected (made explicit it is household contacts) |
| TB B6 | WHO pyridoxine groups | WHO 2013: pregnant/breastfeeding, HIV, alcohol dependency, malnutrition, diabetes, chronic liver disease, renal failure | kept |
| TB B6 | isoniazid neuropathy preventable by pyridoxine | van der Watt 2011 abstract: yes | kept |
| TB vit D | 1,850 patients, no speed-up overall | Jolliffe 2019: 1850, aHR 1.06 overall (faster in MDR-TB only) | kept ("overall" retained) |
| TB vit D | "helps immune cells fight the bacterium" | Ganmaa: metabolites "support innate immune responses" | softened |
| TB vit D | 3 years, 8,851 Mongolian children, no prevention | Ganmaa 2020: 8851, 3 y, RR 1.10 | kept |
| TB practical | 1,200 kcal, 52 g protein | RATIONS patients: same | kept |
| TB practical | 5% gain by month 2 went with lower death risk | aHR 0.39 | kept |
| TB practical | NPY ₹1,000/month | NPY review: ₹1000 (earlier ₹500) | kept |
| Malaria skim | 40 trials, 33,785 children | Cochrane 2026: same | kept |
| Malaria mech | with services iron slightly lowered, without raised ~15% | RR 0.91 / RR 1.15, both low-certainty, "may" | softened (may; low-certainty) |
| Malaria practical | WHO weekly iron in 3-month cycles | ODS iron: weekly for 3 months then 3 months off, with malaria prevention/diagnosis/treatment | corrected wording |
| Malaria practical | "High-dose iron without malaria care is the risky combination" | Cochrane: iron without services may increase malaria; dose not the variable | corrected (dropped "high-dose") |
| Hookworm prev | 1.5 billion, 24% | WHO STH fact sheet: same | kept |
| Hookworm prev | NDD ages 1–19, schools and anganwadis | NDD FAQ: ages 1 and 19, schools and Anganwadi workers | kept |
| Hookworm iron | WHO names anaemia "the main result" | WHO: blood loss "can result in anaemia" | corrected |
| Hookworm vit A | "some worm species compete" | WHO: roundworm "may possibly compete" | corrected (roundworm, may) |
| H. pylori B12 | inflammation "appears to impair" | ODS: "possibly because" inflammation leads to malabsorption | softened ("may") |
| H. pylori iron | mechanisms; "A US study found no link" | John 2018: listed mechanisms; no association in older US veterans (523 analysed) | corrected (population named) |
| H. pylori practical | "Consensus guidance recommends testing" | John 2018 quotes Maastricht IV (2012): test and treat in unexplained IDA; Maastricht VI not reachable | corrected (named Maastricht IV, via 2018 study) |
| d-john-2018 expertise | "Study of 1,253 endoscopy patients" | 523 of 1,253 analysed, VA Syracuse | corrected |
| HIV skim | energy +10%, +20–30% symptomatic | WHO 2003: same | kept |
| HIV zinc | reduced absorption/metabolism, diarrhoea losses, mixed trials | ODS zinc: same | kept |
| HIV practical | no extra protein beyond 12–15% | WHO 2003: same | kept |
| HIV practical | Cochrane 33 trials, multivitamins "made" little/no difference | Visser 2017: 33 trials; "may have little or no effect" (low certainty) | softened |
| Diarrhoea prev | 525,000 child deaths a year | Not in any cited source; Lazzerini 2016: "around 500,000 child deaths annually" in developing countries | corrected |
| Diarrhoea water | 245 mOsm/l; stool −20%, vomiting −30% | WHO/UNICEF 2004: same | kept |
| Diarrhoea sodium | 75 mmol Na, 65 mmol Cl | WHO/UNICEF 2004: same | kept |
| Diarrhoea potassium | 20 mmol K | same | kept |
| Diarrhoea zinc | 20 mg 10–14 d, 10 mg <6 mo | same | kept |
| Diarrhoea zinc | ~half a day shorter in >6 mo | Lazzerini: MD −11.46 h, low certainty | kept |
| Diarrhoea practical | fewer episodes in next 2–3 months | WHO/UNICEF 2004: same | kept |
| COVID | CORONAVIT 2,674 "UK adults" | 2,674 supplemented; participants aged ≥16 | corrected (UK people aged 16+) |
| COVID | no drop in COVID or ARI | OR 1.39 / 1.13; ARI 1.26 / 1.09, all CIs cross 1 | kept |
| COVID | Murai: stays unchanged at 7 days | median 7.0 vs 7.0 days, 240 patients | kept |
| Haemochromatosis prev | commonest in European, esp. Irish/Celtic | EASL review: same | kept |
| Haemochromatosis prev | north Indian study, no C282Y; non-HFE | Dhillon 2007: none with 282Y; "non-HFE type" | kept |
| Haemochromatosis iron | low hepcidin; EASL: no iron supplements, limit red meat | EASL review: same | kept |
| Haemochromatosis vit C | avoid vitamin C supplements; C enhances non-haem iron | EASL review + ODS iron | kept |
| Haemochromatosis practical | "avoid raw shellfish" | EASL review: Vibrio risk from handling or eating contaminated seafood | corrected |
| Thalassaemia prev | "2.8% of Indians carry trait" | Mohanty: 2.78% in a six-city sample of 56,780 | corrected (six-city ICMR study) |
| Thalassaemia prev | 1.5–3.6% by state, up to 9.3% | 1.48–3.64%; 0–9.3% across 59 groups | kept |
| Thalassaemia prev | 8,000–10,000 major births/yr | Mohanty cites earlier estimates | corrected ("earlier estimates") |
| Thalassaemia trait iron | NHS warns could be harmful | NHS carriers page: same | kept |
| Thalassaemia major iron | transfusion overload, chelation | NHS treatment page: same | kept |
| Sickle prev | India third-highest HbSS births; 36 m screened, 150,000 found | Gupta 2024: same | kept |
| Sickle folate | 1 mg common; one 1983 trial, 115 children, levels up, no clear clinical benefit | Dixit 2018: same | kept |
| Sickle zinc | high risk, possibly chelation; shorter stature, delayed maturation | ODS zinc: same | kept |
| Sickle practical | hydroxyurea free through public system | Gupta 2024: dispensed free of charge | kept |
| G6PD prev | ~400 m; tribal 2.3–27%, avg 7.7% | Mukherjee 2015: same | kept |
| G6PD vit C | 14 cases, 10 G6PD, 1–200 g/day, >half IV | Juneja 2022: 10/14, 1–200 g, 57.1% IV | kept |
| G6PD practical | vicine/convicine; other legumes lack them | Beretta 2023: same | kept |
| G6PD practical | test "before antimalarials such as primaquine" | Mukherjee: screen before antimalarial therapy; primaquine not named in any cited source | corrected (drug name removed) |
| PKU phe | severe intellectual disability; 4-week delay ≈ 4 IQ points | van Wegberg 2017: same (Smith 1990) | kept |
| PKU tyrosine | indispensable; dopamine, noradrenaline, thyroxine, melanin | same | kept |
| PKU B12 | B12, iron, zinc, selenium if supplement lapses | same | kept |
| PKU practical | aspartame 50% Phe; sucralose, saccharin, acesulfame-K none | same | kept |
| Wilson prev | 1 in 30,000; carriers 1 in 90; higher in China/Asia | Członkowska 2018: same | kept |
| Wilson copper | biliary excretion blocked; avoid very copper-rich foods first year | same | kept |
| Wilson zinc | zinc blocks copper absorption; phytate, fibre, milk, iron salts reduce | same (table) | kept |
| Lactase prev | breath test 79% south, 57% north; persistence genotype rarer in south | Babu 2010: 78.9% / 57.1%; CT+TT 13.2% vs 32.5% | kept |
| Lactase calcium | dairy avoiders fall short; lactose-free same calcium | ODS calcium: same | kept |
| Lactase practical | 12 g ≈ 1 cup; yogurt/hard cheese lower; tofu, beans, almonds, greens | NIDDK: same | kept |
| MTHFR prev | more US people carry 1–2 copies than none | CDC: same | kept |
| MTHFR folate | 16% lower "at equal intake" | CDC: "about 16% lower", no intake qualifier | corrected |
| MTHFR practical | "no need to swap to methylfolate" | CDC: 400 µg folic acid regardless of variant; ODS folate says some "might benefit" from 5-MTHF | corrected (restated as CDC advice, no methylfolate verdict) |
| MTHFR practical | ACMG "finds no evidence to support routine testing" | ACMG addendum title: "lack of evidence for MTHFR polymorphism testing" (no abstract) | softened to title wording |
| Coeliac prev | 8.5/1,000 north, 0.1/1,000 south; risk genes equally common | Ramakrishna 2016: 8.53, 0.11; HLA 38.1% vs 36.4% | kept |
| Coeliac iron/folate/vit D | malabsorption | ODS iron, folate, vitamin D | kept |
| Coeliac calcium | "less vitamin D absorbed means less calcium" | ODS calcium: active absorption needs vitamin D (inference) | softened ("can lower") |
| Coeliac zinc | ~half newly diagnosed at high risk; can persist | ODS zinc: same | kept |
| Coeliac practical | GFD "lets the gut lining recover" | ACG 2023 abstract: strict GFD, lifelong follow-up, most respond well; rye also listed | corrected (ACG wording; rye added) |
| PA prev | 151/100,000 US; women, European; leading cause | ODS B12: same | kept |
| PA mech | cannot absorb from food, "bile recycling", or supplements | ODS: cannot absorb food-bound or free B12; bile not mentioned | corrected (bile removed) |
| PA practical | NHS injections every 2–3 months for life | NHS: same (non-diet cause) | kept |
| PA practical | oral 1,000–2,000 µg as good as injections | Cochrane 2018: 3 trials, 153 people, low-quality | softened (low-quality added) |
| PA clinician | neurological symptoms → more frequent injections | NHS: every 2 months, haematologist | kept |
| Metformin prev | INDIAB diabetes 11.4%, prediabetes 15.3% | same | kept |
| Metformin skim | 13 years, low/borderline more common | Aroda: 20.3 vs 15.6% at 13 y; trial was diabetes prevention | corrected (named as prevention trial) |
| Metformin mech | OR 1.13/year; neuropathy higher with low B12 | same | kept |
| CKD prev | SEEK 17.2%, ~6% stage 3+ | same | kept |
| CKD potassium | "more so with ACE inhibitors or ARBs" | ODS: CKD or drugs such as ACE inhibitors or potassium-sparing diuretics | corrected |
| CKD phosphorus | excretion falls; CKD-MBD; additives main source for many | ODS phosphorus + NIDDK | kept |
| CKD calcium | calcitriol made in kidney; CKD-MBD | ODS vit D + phosphorus | kept |
| CKD sodium | limits often stricter than 2,300 mg | NIDDK: "Many people with CKD need to limit their sodium even more" | kept |
| CKD practical | dialysis raises protein need; "phos" labels | NIDDK: same | kept |
| IBD skim | anaemia most frequent extraintestinal complication | ESPEN: "most frequent extraintestinal manifestation" | kept |
| IBD iron | IV "when" active or Hb <100 g/L | ESPEN rec 12: IV "should be considered as first-line" | softened |
| IBD B12 | >20 cm ileum resected → B12 | ESPEN rec 64: same | kept |
| IBD zinc | 15–40%; intake, absorption, urinary loss | ODS zinc; diarrhoeal gut loss in ESPEN commentary | kept |
| IBD folate | 20–60% | ODS folate: same | kept |
| IBD practical | 1 g/kg in remission; check micronutrients in remission; dietitian for all | ESPEN recs 8, 9, 13 | kept |
| Hypothyroid prev | ~1 in 10; 15.9% women; anti-TPO 21.9% | Unnikrishnan: 10.95%, 15.86%, 21.85% | kept |
| Hypothyroid iodine | autoimmune patients "react" at safe intakes | ODS iodine: "may experience adverse effects" | softened |
| Hypothyroid practical | 4 h traditional, untested | ATA 2014: "A 4-hour separation is traditional, but untested" | kept |
| Hypothyroid practical | calcium raised TSH, 20 patients; iron, 14 | Singh 2000, Campbell 1992 | kept |
| Hypothyroid practical | "Iodised salt covers iodine" | not stated as such | softened ("usual source") |
| Bariatric prev | Indian study: deficiencies common before surgery | Bindal 2026: high preoperative prevalence | kept |
| Bariatric skim | "Supplements become lifelong" | BOMSS: daily complete MVM after all procedures; lifelong monitoring at least annually; "lifelong supplements" not found verbatim | softened |
| Bariatric B12 | injections every 3 months after SG/RYGB | BOMSS: same | kept |
| Bariatric thiamin | small stores; treat without waiting for results | ODS thiamin; BOMSS "Do not delay pending blood results" | kept |
| Bariatric vit D | 2,000–4,000 IU | BOMSS: same | kept |
| Bariatric calcium | 1,200–1,500 mg, divided doses | BOMSS citing ASMBS (Parrott): same | kept |
| Bariatric iron | anaemia/low ferritin "often" pre-op | BOMSS: among commonest deficiencies in severe obesity; 0–47% pre-op | corrected |
| Bariatric practical | MVM daily "for life"; calcium/iron 2 h apart | BOMSS: daily MVM; 1–2 h apart | softened ("unless your surgical team changes it") |
| PPI B12 | "raised the odds" 1.65-fold | Lam 2013 case-control: OR 1.65, association; higher with dose | softened ("went with") |
| PPI Mg | small cumulative absorption fall pivotal | Atkinson 2015: same | kept |
| PPI Mg | FDA cases: supplements failed 25%, PPI stopped | ODS magnesium summarising FDA: same; typically >1 year | kept |
| Warfarin | antagonises vitamin K; sudden changes shift effect | ODS vitamin K: same | kept |
| Warfarin practical | small steady dose "stabilised erratic INRs" | Sconce 2007: 70 patients, 150 µg/day improved stability (33/35 improved, 19 stable) | softened; added that it is the clinic's call |

Non-numeric claims sampled beyond the table (at least half): PKU mechanism, Wilson biliary pump,
favism NADPH/glutathione route, thalassaemia trait small cells, IBD B12 site, PPI acid/B12 release (ODS),
bariatric B12 intrinsic factor (BOMSS), haemochromatosis hepcidin, CKD calcitriol, TB isoniazid
neuropathy, HIV zinc losses, coeliac zinc persistence. All supported after the edits above.

Clinician lines required by the brief are present: thalassaemia trait iron, malaria-area iron,
B12 route in pernicious anaemia, potassium/phosphorus in CKD, warfarin and vitamin K. Warfarin
`practical` now also says the vitamin K dose is the clinic's call.

Checks: `JSON.parse` OK; `node scripts/atlas/validate.mjs` 0 errors, 0 warnings; all word limits
(prevalence 30, skim 35, mechanism 35, practical 50, clinician 30) met.

**Summary: checked 112, kept 77, corrected 21, softened 14, removed 0.**
