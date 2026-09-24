# Verification: `src/atlas/data/questions.json` (second pass, 2026-09-24)

Sources were read directly. PubMed abstracts came from NCBI efetch for all 39 PMIDs. Also read: the CDC prediabetes page (dated 17 Feb 2026), the CDC NDSR (updated 16 Sep 2026), Mathur 2022 (Frontiers full text), the WHO sodium and healthy-diet fact sheets, NICE NG246 (via curl), the USPSTF 2021 recommendation, MedlinePlus lactose intolerance, NIDDK Addison's, the ICMR-NIN DGI 2024 (pdftotext), the NFHS-5 India report FR375 (pdftotext, Tables 10.23.1 and 10.24), the ODS fact sheets (B12, iron, choline, vitamin C, vitamin D, potassium, iodine), and IFCT 2017 (pdftotext). For Mohanty 2016 and IFCT, the values already matched cell by cell in the earlier verification logs were reused where noted.

## Numeric claims

| Item | Claim as written | Source says | Action |
|---|---|---|---|
| takeout: Du HR | HR 1.49 (1.05–2.13), 35,084 adults, 2+/day vs <1/wk | Abstract identical; adjusted for SES, BMI | kept |
| takeout: "clear harm signal at twice a day"; "nobody has found a line at 3–4 nights" | — | Only the top category is reported; the CI starts at 1.05 | softened ("in the largest study…"; "that study found no safe weekly line") |
| takeout: Vercammen | 1,193 kcal; 2,110 mg Na; 99% exceed sodium | Identical (default lunch/dinner combos) | kept (3) |
| takeout: WHO | <2,000 mg Na (5 g salt) | Fact sheet dated 11 May 2026, identical | kept |
| takeout: India salt | 8.0 g (8.9 men, 7.1 women) | Mathur 2023 identical | kept (3) |
| takeout: Bezerra | 7 of 8 cohorts positive | "All but one of the prospective cohort studies" (8) | kept |
| veg: Aune | RR 0.90 (0.87–0.93) per 200 g; to 800 g; 95 studies | Identical | kept (3) |
| veg: "two analyses agree on the shape" | — | Aune: benefit to 800 g; Wang: plateau at about 5 servings. They disagree on the plateau | corrected (the text now says they differ on where it levels off) |
| veg: Wang | HR 0.87 at 5 vs 2 servings; flat above 5; 1.9 M | Identical; the meta-analysis RR is 0.87 | kept (3) |
| veg: Wang juice, potatoes, starchy vegetables | no benefit | Identical | kept |
| veg: WHO | 400 g "from age 10" | "Everyone older than 10 years… at least 400 g" | corrected (wording) |
| veg: ICMR | 400 g veg (100 g GLV) + 100 g fruit | DGI p. 49 identical | kept |
| veg: NNMS | 98.4% below 5 servings | Identical | kept |
| veg: Bouzari | frozen vitamin C as good or better; some β-carotene loss | Identical | kept |
| ethnicity: Caleyachetty | 23.9 SA / 26.9 Chinese / 28.1 Black; 1.47 M | Identical | kept (4) |
| ethnicity: NICE | 23–27.4; ≥27.5; WHtR ≥0.5 | NG246 1.9.11 and WHtR classification identical | kept (3) |
| ethnicity: USPSTF | "BMI 23 or more, ages 35–70" | 35–70 with overweight; BMI ≥23 "may be an appropriate cut point" | softened |
| ethnicity: Refsum | 47% low B12; 73% raised MMA | Identical, but n = 204 aged 27–55, and 3 of 4 groups had CVD and/or diabetes | kept numbers; added sample context to the answer and to `expertise` |
| ethnicity: MedlinePlus | "About 65%… lose most lactase" | "About 65%… reduced ability to digest lactose after infancy" | corrected (wording and label) |
| ethnicity: Kothapalli | 68% vs 18% I/I | Identical | kept; the label "boosts omega-6 synthesis" was softened to "linked to higher" (the abstract says "apparent" synthesis) |
| ethnicity: vitamin D, darker skin | makes less vitamin D; consequences unclear | ODS identical | kept (2) |
| ethnicity: B12 | symptoms take years; nerve damage without anaemia | ODS identical | kept |
| ethnicity: doThis waist | "at the navel"; "more than half" | NICE: midway between lowest rib and top of hip, just above the belly button; ≥0.5 is raised risk | corrected |
| good-life: Verdon | 29% vs 13%; ferritin ≤50 | Identical (≤50 is a subgroup finding) | kept; wording now "with ferritin ≤50", with "in subgroups" added to the value |
| good-life: Vaucher | (supports iron) | 198 women with ferritin <50, fatigue −47.7% vs −28.8% | kept |
| good-life: SMILES | 32.3% vs 8.0%; 67 adults | Identical; the percentages are of 31 and 25 completers | kept, with "56 with 12-week data" added |
| good-life: VITAL-DEP | HR 0.97; 18,353; 5.3 y; 2,000 IU | Identical | kept (4) |
| good-life: Cochrane omega-3 | SMD −0.40, very low certainty, not clinically meaningful | Identical | kept |
| good-life: Mantantzis | 31 studies; no mood benefit; more fatigue within 1 h | Identical | kept; "sugar lifted no one's mood" softened to "on average did not lift mood" |
| good-life: Drake | 400 mg 6 h before bed still disrupted sleep | Identical | kept; grade label changed from "Moderate" to "One trial" |
| good-life: Armstrong | 1.36% dehydration: mood, concentration, headache | Identical (n = 25; Danone co-funding noted) | kept; grade label changed from "Moderate" to "One small trial" |
| good-life: Ebrahim | alcohol: faster sleep onset, disrupted second half | Identical | kept |
| good-life: Dunbar | social eating goes with happiness, direction unproven | Cross-sectional survey | kept |
| chai: Hurrell | 79–94%; milk had little effect | Identical (bread meal, radio-iron) | kept (2) |
| chai: ODS | 5–12% vs 14–18% | Identical | kept |
| chai: ODS "matters less… healthy stores lose little" | — | "attenuated by a typical western diet… little effect on most people's iron status" | corrected (wording) |
| chai: ICMR tea rule | 1 h before, during, after meals, and with iron tablets | DGI lines 1252–1254 and 2150–2151: "while taking IFA supplements" | kept |
| chai: NFHS-5 | 57.0% of women 15–49 | FR375 Table 10.23.1 total 57.0 and Table 10.24 India 57.0 | kept; "aged 15–49" added to the answer |
| water: Valtin | no studies found; caffeinated drinks count | Identical | kept |
| water: EFSA | 2.0 / 2.5 L | Matches the EFSA summary (already verified by an N queen) | kept |
| water: Yamada | 5,604 people, 23 countries; factors | Identical | kept |
| water: Phillips | 11.1 vs 3.9 ml/kg; ages 65–78 | Identical | kept |
| water: Armstrong "in heat" | — | Exercise-induced "without hyperthermia" | corrected ("after exercise") |
| water: ICMR "fair floor for an Indian summer" | — | DGI: "about eight glasses (approximately two litres) including beverages"; says nothing about summer | softened (now just the guide itself) |
| rush-lunch: Robinson | SMD 0.45; no hunger difference to 3.5 h; 22 studies | Identical | kept (3) |
| rush-lunch: Swami | 64 adults, 21 days, 9,142 | Identical; the check-ins were not stated to be by phone | kept; "phone" removed |
| rush-lunch: "Hunger reliably makes people crankier" | — | Observational association | softened |
| rush-lunch: MacCormack | "did not notice they were hungry" | Irritation occurred "only when participants are not aware… conceptualizing their affective state as emotions" | corrected |
| rush-lunch: Benau | equivocal; some psychomotor and executive deficits | Identical | kept; the unsupported inference "you probably will not be slower" was removed |
| trust: Phillips | as above | — | kept |
| trust: Lumish | 46%, ice 37%, lower ferritin | Identical | kept (3) |
| trust: Borgna | iron therapy usually cures pica | Identical | kept |
| trust: Michener | capsules and placebo had no effect; white chocolate partial | Identical | kept; "not magnesium" was removed (magnesium was not tested; the source says there is no pharmacological role and aroma may matter), and magnesium was dropped from `nutrients` |
| trust: Manevitz | no salt appetite in 20 athletes | "no *immediate* preference" rise | corrected (added "immediate") |
| trust: NIDDK | Addison's lists craving salty foods | Identical (reviewed Sep 2018) | kept |
| trust: "thirst and fullness" trustworthy | — | Valtin supports thirst only; nothing cited supports trusting fullness | softened (fullness removed from `short` and `doThis`) |
| feel-fine: CDC prediabetes | 115.2 M; 8 in 10 unaware | Page dated 17 Feb 2026, identical | kept (2); `short` now says "Most Americans" |
| feel-fine: CDC NDSR | 27.6%, about 11.0 M undiagnosed | Adults ≥18, 2023 data; page updated 16 Sep 2026 | kept, with "of adults, 2023" added |
| feel-fine: ICMR-INDIAB | 11.4%, 15.3%, 113,043 | Identical | kept (3) |
| feel-fine: Mathur 2022 | 45.8% aware; 15.7% controlled | Identical (n = 9,721) | kept (2) |
| feel-fine: Anchala | 25.3% rural, 42.0% urban | Identical | kept (2) |
| feel-fine: Shalimar | 38.6% pooled; "roughly 1 in 3" | 38.6%; community 28.2%, hospital 40.8%; authors say "one in three" | kept |
| feel-fine: ODS B12 | up to 40% marginal | Identical | kept |
| feel-fine: USPSTF sentence | "starts screening at 35… or BMI 23" | "may be an appropriate cut point" | softened |
| skip-breakfast: Sievert | +260 kcal (79–441); 0.44 kg; about 7 weeks; 13 RCTs | 259.79 (78.87–440.71); 0.44; mean 7 weeks | kept (4) |
| sugar: Mantantzis | 31 studies, 1,259; no benefit; fatigue in the first hour | Identical | kept (3) |
| rot: spinach | 142 µg folate, 325 µg K1 | IFCT (per the earlier vitamins log) | kept (2) |
| rot: ragi Ca, amla vitamin C | 364 mg; 252 mg | IFCT | kept (2) |
| rot: egg B12, choline | 0.5 µg; 147 mg | ODS tables | kept (2) |
| rot: rajma | 316 µg folate, 1,324 mg K, 16.6 g fibre | IFCT B020 | kept (3) |
| rot: lentils K | 731 mg per cooked cup | ODS | kept |
| rot: red pepper vitamin C | 95 mg per ½ cup | ODS | kept |
| rot: whole chana iron | 6.8 mg | IFCT B002 Fe 6.78 | kept |
| rot: sardine | 535 mg DHA; 3.5 µg D | Mohanty Table 9: 534.9; IFCT D3 3.51 | kept (2) |
| rot: hilsa | 935 mg DHA; about 5 µg D | Mohanty 934.5; IFCT 4.96 | kept (2) |
| rot: curd B12 | about 1 µg | ODS: 1.0 µg per 6-oz yogurt | kept; portion (170 g) added |
| rot: mushrooms vitamin D | "sun-exposed" / "sun-dried" | ODS covers UV-treated mushrooms only | corrected (UV-treated) |
| rot: salmon D | 14.2 µg per 85 g sockeye | ODS | kept |
| rot: bajra fibre | 11.5 g | IFCT A003 11.49 | kept |
| rot: black sesame | 1,664 mg Ca; 8.6 mg Zn per 100 g | IFCT H009 Ca 1664, Zn 8.59, but a podi serving is about 10 g (≈0.9 mg Zn) | Ca kept and restated per 10 g (about 165 mg); zinc claim and `zinc` keyNutrient removed |
| rot: groundnut niacin | 11.4 mg | IFCT 11.35 | kept |
| rot: linseed, walnut ALA | about 13 g; 8.7 g | IFCT Table 7: 12.96, 8.71 | kept (2) |
| rot: intro "each week carries… an omega-3 source" | — | Weeks 1–2 have no meaningful omega-3 food; the week 3 vitamin C source is weak | corrected (now "across the month"; omega-3s sit in weeks 3–4) |
| rot: coverage "touches every nutrient Indian diets run short on" | — | Overstated | softened ("includes foods for most") |

## Non-numeric sample (more than half checked)
- The keyNutrients for all 20 dishes were checked against IFCT and ODS. All were kept except zinc (idli + podi). Methi K1: IFCT fenugreek leaf K1 428. Chaulai: IFCT Ca 330, vitamin C 83.5. Mustard oil ALA and nori iodine (ODS) were kept.
- Evidence grades: ethnicity-genetics went from strong to moderate (the B12, lactose and FADS2 parts rest on small or cross-sectional data); trust-my-body went from moderate to weak (small lab studies, as its own caveat says). The others were kept.
- Ref `expertise` fields were corrected for Mantantzis (institutions), Robinson (institutions, plus the Nestlé author disclosed) and Refsum (sample composition). No ref is on do-not-cite.json. Checked: every ref title matches its PubMed record.

## Summary
Checked 118 numeric claims: kept 98, corrected 11, softened 7, removed 2 (the sesame zinc claim, and "not magnesium"). Also checked 30 non-numeric claims: softened 6 and corrected 4. JSON parses, and `validate.mjs` reports 0 errors and 0 warnings.
