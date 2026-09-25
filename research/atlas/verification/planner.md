# Verification log: src/atlas/data/planner.json (second pass, 2026-09-25)

Sources opened: pacompendium.com tables (conditioning, running, bicycling, walking, occupation,
miscellaneous; 466 codes parsed); Herrmann 2024 full text (PMC); 13 NIH ODS fact sheets (Table 1,
curl with browser UA) plus Iodine, Omega-3 and Exercise sheets; ICMR-NIN 2020 brief note PDF
(Tables 1-4); DGI 2024 PDF; FAO 2004 ch. 5; IOM 2001 iron and zinc chapters (NAP); EFSA 2017 DRV
summary; WHO sodium fact sheet; LPI fiber; NIOSH heat page (WebFetch; curl blocked); KDIGO 2024 PDF;
PubMed abstracts (E-utilities) for Mifflin, Frankenfield, Thomas, Morton, Helms SR, Garthe, Bauer,
Burke, Sawka, Zakrzewski, Charlot, Al Khatib, Wittbrodt, Sowah, Lowden, Paluch, Mountjoy, Melina;
PMC full text for Jäger, Kreider, Helms BB, Jensen, Iraki, Slater, Bytomski, Baker, Raichle, Drake,
Chellappa, Colberg. No ref is on do-not-cite.json.

## Numbers

| Item | Claim as written | Source says | Action |
|---|---|---|---|
| strength MET | 02054 3.5; 02052 5.0; 02050 6.0; 02035 5.0 | Compendium: 3.5, 5.0, 6.0, 5.0; descriptions match | kept |
| endurance MET | 12010 6.0; 12030 8.5; 12060 10.5; 01020 6.8; 01030 8.0; 01040 10.0 | identical | kept |
| thinker MET | 09030 1.0; 09040 1.3; 11582 1.3; 11580 1.5 | identical | kept |
| shift-worker MET | 11580 1.5; 11650 2.3; 11610 3.3; 11791 2.0 | identical | kept |
| heat-labour MET | 11475 2.8; 11476 4.5; 11477 6.5; 11540 7.3; 11050 8.0; 11195 3.8 | identical | kept |
| walker MET | 17170 3.0; 17190 3.8; 17200 4.8; 17270 4.0 | identical | kept |
| Herrmann 2024 ref | 1,114 activities from 701 papers | "1114 Specific Activity codes", "701 papers" | kept |
| 1 MET ≈ 1 kcal/kg/h (net = MET − 1) | PAL note | Herrmann: RMR 3.5 mL/kg/min "or approximately 1.0 kcal/kg/h" | kept |
| walker 180 kcal | 40 brisk min, 70 kg | (4.8 − 1) × 70 × 0.667 = 177 | kept |
| Mifflin coefficients | M 10w+6.25h−5a+5; F …−161 | abstract gives exactly these | kept |
| Mifflin sample | 498 adults, 19-78 | 498 (247 F, 251 M), 19-78 y | kept |
| Mifflin note | "international BMR equations run 10-12% high"; "South Asians barely studied" | NIN: FAO/WHO/UNU equations overestimate 10-12%; Frankenfield: US ethnic minorities underrepresented | corrected (named FAO/WHO/UNU; "ethnic minorities underrepresented") |
| PAL sedentary 1.40 | FAO floor; ICMR-NIN adopted | FAO sedentary/light 1.40-1.69; NIN lowered 1.53 → 1.40 | kept |
| PAL light 1.53, active 1.76 | | FAO worked examples 1.53 and 1.76 | kept (engine uses only 1.4) |
| protein RDA 0.8; India 0.83; cereal diet 1.0; 3:1:2.5 | | ODS 0.8; NIN 0.83 RDA, 1 g/kg for cereal-based diets, 3:1:2.5 | kept |
| older adult 1.0 / active 1.2 | | PROT-AGE ≥1.0-1.2; ≥1.2 if exercising | kept |
| strength protein 1.4 / 1.6 / 2.0 | | ISSN 1.4-2.0; Morton plateau 1.62 | kept |
| endurance protein 1.2 / 1.4 / 1.6 | | ACSM/ODS 1.2-2.0 (tiering is Relish's mapping inside range) | kept |
| heat-labour protein 0.8 / 1.0 / 1.2 | refs ODS, NIN | neither source addresses manual labour | softened: new visible adjustment labels 1.0/1.2 as Relish defaults, evidence "none" |
| thinker/shift/walker protein 0.8 | | RDA | kept |
| Morton | 49 trials; plateau ~1.6 g/kg | 49 studies, 1,863 participants; 1.62 g/kg | kept |
| Jäger | 0.25 g/kg (20-40 g) every 3-4 h; 0.7-3 g leucine | "0.25 g … or 20–40 g", "700–3000 mg leucine", "every 3–4 h" | kept |
| Kreider/ODS creatine | 3-5 g/day; long safety record | ODS maintenance 3–5 g/day; "use for several years is safe" | kept |
| carb tiers 3 / 5 / 6 / 8 g/kg | | IOC (via Bytomski): 3-5 light, 5-7 ~1 h/d, 6-10 1-3 h/d, 8-12 >4-5 h/d | kept values; added `baseline.carbNote` labelling low-end choice, 3 g/kg for no training, and use of athlete tiers for manual labour as Relish defaults |
| endurance carb text | 5-7 for 1 h; 6-10 for 1-3 h | identical | kept |
| fat floor 20% | | ODS/ACSM 20-35% | kept |
| fibre 14 g/1000 kcal | refs LPI + DGI 2024 | LPI: IOM AI 14 g/1,000 kcal; DGI 2024 gives no such figure (only 25 g/1000 kcal in pregnancy) | kept value; DGI removed from fiberRefs |
| water 2.0 F / 2.5 M L | | EFSA AI total water 2.0 / 2.5 L/day | kept |
| sodium 2,000 mg | | WHO <2000 mg; DGI ≤5 g salt (2 g sodium) | kept |
| sweat 0.6 / 1.2 / 0.8 / 0.5 L/h | refs Baker, Sawka, NIOSH | Baker whole-body 0.5-2.0 L/h; values are queen's choices | softened: `note` on each sweat object plus visible water adjustments for strength, endurance, heat-labour, walker saying "Relish default" |
| goal lean 0.85 + floor 1.6 | | Garthe 19% vs 30% cut; Helms 0.5-1%/wk; AHA 500/750 kcal or 30%; Morton 1.6 | kept; goalNote now says "Relish default" |
| Garthe | "kept and even gained lean mass; faster cuts did worse" | SR (19%, 0.7%/wk) LBM +2.1%; FR (30%) unchanged | corrected ("a 30% cut gained none") |
| goal gain 1.1 | | Iraki ~10-20% for novice/intermediate; Slater: never validated | kept; goalNote now says "Relish default" |
| US DRI, 4 bands × 13 keys (52 values) | see file | ODS Table 1 of each sheet: every value matches (M/F 19-50, 51+; Mg 31-50; 51-70 for Ca/vit D) | kept |
| rda notes | Mg 19-30 = 310/400; >70 Ca 1,200 M, vit D 20 µg | ODS: 400/310; >70 Ca 1,200 both; D 20 µg (800 IU) | kept |
| ICMR-NIN RDA 2020, 2 × 10 values | see file | brief note Tables 3/4: all 20 match (vit D 600 IU = 15 µg) | kept |
| rdaIndia note "sedentary" | | tables give one adult value, no activity split | corrected |
| NIN EAR note | EAR advised for individual planning | "recommended EAR for … menu or diet planning for individuals" | kept |
| vegetarian iron ×1.8 (3 patterns) | | ODS and IOM: 1.8 times | kept |
| omnivore 18% vs 10% absorption | | IOM: mixed diet ~18%; constrained vegetarian 10% | kept |
| zinc ×1.5 (3 patterns) | "may be up to 50% higher" | IOM: "as much as 50 percent greater … particularly for strict vegetarians" | softened: text now says the planner applies the full 50% |
| endurance iron ×1.3 | "up to 30% higher … possibly 70%" | IOM: EAR "conservatively 30 percent greater" for regular intense exercise; "as much as 70 percent" in athletes | corrected ("about 30%"; "the planner adds the 30%") |
| Baker sweat sodium | 10-70 mmol/L = 230-1,600 mg/L | whole-body ~10–70 mmol/L; ×23 mg = 230-1,610 | kept |
| NIOSH | 1 cup every 15-20 min; ≤6 cups/h; electrolytes for hours of sweat | identical (last reviewed 16 Jul 2026) | kept; added planner default sentence |
| Zakrzewski / Charlot | 30 °C lunch intake fell; 16 h at 32 °C no change | 13 men, intake lower at 30 °C; 16 adults, EI unchanged | kept |
| Raichle | 2% of weight, 20% of energy, barely moves | "about 2% … about 20% … remarkably constant despite widely varying mental … activity" | kept |
| Drake | 400 mg 6 h before bed cut sleep | identical (objective monitor) | kept |
| Al Khatib (thinker, shift) | "next-day intake +385 kcal in pooled trials" | EI +385 kcal after partial sleep deprivation, 11 studies | corrected ("daily intake", "11 pooled studies"; shift text softened "may help") |
| Wittbrodt | impairment beyond ~2% loss | greater impairment >2% BML; attention, executive function | kept |
| Sowah | 80% shift vs 48% outdoor <50 nmol/L | identical | kept |
| Chellappa | 14-day simulated night work; daytime eating prevented glucose intolerance | identical; randomised | kept |
| Paluch | 6,000-8,000 (≥60 y), 8,000-10,000 (<60), 15 cohorts | identical | kept |
| ODS omega-3 | farmed salmon 85 g: 1.24 DHA, 0.59 EPA | identical | kept |
| ODS iodine | baked cod 85 g 146 µg | identical | kept |
| ODS B12 | egg 0.5 µg, milk 1.3 µg, need 2.4 | identical | kept |
| ODS calcium | Ca-sulfate tofu, fortified soy milk ≈ milk | tofu ½ cup 253 mg; soy milk 299; nonfat milk 299 | kept |
| KDIGO expertise | 0.8 g/kg in G3-G5; avoid >1.3 | Rec 3.3.1.1 and PP 3.3.1.1 | kept |
| ODS ref update dates | 13 sheets | all match the pages | kept |

## Non-numeric claims (sampled, over half)

| Item | Claim | Source says | Action |
|---|---|---|---|
| endurance energy | "The planner never cuts below training needs" | engine applies the lean 0.85 factor to total energy, exercise included | corrected: "largest cut is 15% of estimated needs; if you train hard, keep to maintain" |
| walker protein | "Walkers over 65 do better on 1.0-1.2 g/kg" | PROT-AGE recommends, it is not an outcome finding | softened ("PROT-AGE advises at least…") |
| vegan B12 | "No unfortified plant food supplies it" | Melina/ODS: vegans need fortified foods or supplements | softened ("is a reliable source") |
| heat-labour sodium | nimbu pani is "the home version" | NIOSH names sports drinks with balanced electrolytes | softened ("Relish suggests … as a home version") |
| vegetarian omega-3 | ICMR-NIN names LC n-3 and B12 as nutrients of concern | DGI 2024: "Nutrients of concern for vegetarians: … Long chain n-3 PUFA and B12" | kept |
| vitamin D vegan | deficiency more common | ODS: more common with ovo-vegetarian or vegan diets | kept |
| iodine vegan | can run short | ODS names vegans | kept |
| calcium vegan | higher risk of low intake | ODS: those who avoid dairy, including vegans | kept |
| exclusions | pregnancy, <18, ED, kidney disease, insulin/sulfonylureas, diet-managed conditions | KDIGO; Colberg: hypoglycaemia with insulin or secretagogues; REDs | kept; added "anyone underweight" (the lean goal would otherwise cut energy for them) |
| ICMR sodium in heat | heat and hard work raise sweat sodium | DGI: "High ambient temperatures and vigorous physical activity increase sodium loss through sweat" | kept |
| ref types | Mifflin listed as `cohort` | cross-sectional derivation study; schema has no closer type | kept, flagged |

Summary: checked 217 (157 numbers incl. 52 US DRI and 20 ICMR values, 27 MET codes; 60 text claims
and ref facts), kept 193, corrected 9, softened 14, removed 1 (DGI 2024 from fiberRefs).
`node scripts/atlas/test-planner.mjs`: all checks passed. `node scripts/atlas/validate.mjs`: 0 errors, 0 warnings.

Notes for the king (engine, not data):
- The endurance iron ×1.3 applies at any intensity, but the IOM figure is for regular intense exercise.
- Sweat notes, `carbNote` and `goalNotes` are not rendered by PlanBuilder.jsx; the visible "Relish
  default" labels are in the prototype adjustments.
