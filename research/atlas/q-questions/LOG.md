# Queen Q — practical questions: LOG

Queen Q wrote `src/atlas/data/questions.json` (File D, PROTOCOL-2) on 2026-09-24. It has 11 questions (6 everyday, 5 gametime), a 4-week rotation of 20 dinners, and 68 refs, all with `authors` and `expertise`. The questions reuse 20 refs whose URLs the N queens and queen G had already verified (ODS fact sheets, IFCT 2017 tables, ICMR-NIN DGI 2024, Mohanty 2016, Frazie 2017, EFSA DRV summary, NFHS-5 report). They are copied verbatim, except that the IFCT title is generalised.
`node scripts/atlas/validate.mjs`: 0 errors, 0 warnings. The file is valid JSON.

## Method
- Queen Q found papers through NCBI E-utilities (esearch/esummary) and read each abstract via efetch before citing it. Every PubMed-indexed ref links to its PubMed page, because publisher DOI links return 403 to scripts. The one non-PubMed paper is Mathur 2022, Frontiers, and it links by DOI.
- Web pages were fetched with WebFetch or with curl using a browser user-agent: ODS (WebFetch returned 403), NICE NG246, NIDDK, CDC, WHO, USPSTF and MedlinePlus.
- The ICMR-NIN Dietary Guidelines for Indians 2024 PDF (24 MB) was downloaded and converted with pdftotext. Quotes used:
  - 400 g vegetables (GLV 100 g) plus 100 g fruit a day (p. 49).
  - Salt ≤5 g a day, and 400 g veg + 100 g fruit covers the potassium requirement (~p. 79).
  - Avoid tea for at least an hour before, during or soon after meals and with IFA tablets.
  - Street foods are "generally wholesome and fresh", but watch HFSS foods and hygiene (ch. 15).
  - "About eight glasses (approximately two litres)" of water a day.
- Word limits were checked by script: short ≤40, answer ≤130, doThis ≤40, caveats ≤40, why ≤20, coverage ≤60. Banned-word lint passed.

## Findings by question
1. **takeout-per-week**:
   - Du 2021 found HR 1.49 for all-cause mortality at 2+ away-from-home meals a day vs under 1 a week. The CV and cancer HRs were not significant.
   - Vercammen 2019: a default US combo meal averages 1,193 kcal and 2,110 mg sodium.
   - Bezerra 2012: 7 of 8 cohorts found a positive association.
   - Mathur 2023: Indian mean salt intake is 8.0 g a day.
   - No study defines a safe weekly number, so evidence is graded weak. The India-specific data is DGI 2024 on street food. No Indian cohort on takeout frequency was found.
2. **minimum-vegetables**:
   - Aune 2017: RR 0.90 per 200 g a day, with benefit up to 800 g.
   - Wang 2021: the curve plateaus at about 5 servings (HR 0.87). Juice, potatoes and starchy vegetables showed no benefit.
   - NNMS: 98.4% of Indian adults eat fewer than 5 servings.
   - Bouzari 2015: frozen produce kept vitamin C as well as fresh, but some items lost beta-carotene. Frozen *peas* were therefore dropped from the advice, since Wang excludes starchy vegetables.
3. **ethnicity-genetics**:
   - Caleyachetty 2021: BMI 23.9 in South Asians carries the diabetes risk of BMI 30 in white adults.
   - NICE NG246 sets overweight at 23 and obesity at 27.5 for these groups, with waist-to-height ratio ≥0.5 as a risk flag.
   - USPSTF screens Asian Americans from BMI 23.
   - Refsum 2001 (Pune): 47% had low B12 and 73% raised MMA, in both vegetarians and non-vegetarians.
   - MedlinePlus: about 65% of people are lactase non-persistent.
   - Kothapalli 2016: 68% of Indians vs 18% of Americans carry FADS2 I/I.
   - ODS says the vitamin D consequences for darker skin are unclear, and the caveat states this.
4. **rotation**: 4 themed weeks × 5 dinners, South Asian-led, with Greek, Ethiopian, Mexican, Italian, Japanese, Levantine, Korean and West African dishes. Every nutrient number in a `why` comes from a food row the N queens already verified. The coverage line says outright that this is a pattern, not a guarantee, and that it does not cover B12 for vegans, vitamin D without sun, or anaemia treatment. It also calls for clinician or dietitian tailoring.
5. **good-life-unhappiness**, graded as follows:
   - Iron without anaemia is moderate: Verdon 2003 and Vaucher 2012, benefit only with ferritin ≤50.
   - Caffeine is moderate: Drake 2013, 400 mg still disrupted sleep when taken 6 h before bed.
   - Alcohol is consistent: Ebrahim 2013 review, the second half of the night is disrupted.
   - Dehydration is moderate: Armstrong 2012, 1.36% dehydration. Partly Danone-funded, which is noted in `expertise`.
   - SMILES is promising but small (n = 67): remission 32.3% vs 8.0%.
   - The sugar rush is not supported: Mantantzis 2019.
   - Omega-3 is weak: Cochrane 2021, very low certainty.
   - Vitamin D is null: VITAL-DEP.
   - Social eating is cross-sectional only: Dunbar 2017.
6. **rush-lunch-meeting**:
   - Robinson 2014: slower eating means less intake, but hunger is no different up to 3.5 h.
   - Swami 2022: hanger shows up in daily life.
   - MacCormack 2019: hunger turns into irritation mainly when people don't notice it.
   - Benau 2014: fasting's effects on cognition are equivocal.
   - The practical answer is "eat the half".
7. **trust-my-body**:
   - Thirst: Valtin 2002 and Phillips 1991 (older men drank 3.9 vs 11.1 ml/kg).
   - Pica: Borgna-Pignatti 2016 (iron therapy usually cures it) and Lumish 2014 (46% had pica, mostly ice).
   - Chocolate and magnesium: Michener & Rozin 1994 found cocoa capsules had no effect. The magnesium story is presented as unsupported.
   - **Correction to the brief:** the brief said "salt appetite is real". In humans the evidence is thin. Manevitz 2021 found no salt appetite after sweat sodium loss in athletes. Salt craving is a listed symptom of Addison's disease (NIDDK). Both are written that way.
8. **feel-fine-chronic**:
   - CDC: 115.2 M Americans have prediabetes, 8 in 10 of them unaware (Feb 2026 page), and 27.6% of diabetes is undiagnosed (NDSR updated Sep 2026).
   - ICMR-INDIAB-17: diabetes 11.4% and prediabetes 15.3%.
   - NNMS (Mathur 2022): 45.8% of Indians with diabetes know it.
   - Anchala 2014: hypertension awareness is 25% rural and 42% urban.
   - Shalimar 2022: NAFLD in 38.6% of adults. NIDDK calls it a "silent disease".
   - ODS: marginal B12 affects up to 40%.
   - USPSTF 2021 screening criteria.

## Serendipity (added questions)
- **chai-with-meals** (everyday):
  - Hurrell 1999: black tea cut iron absorption by 79–94%, and milk made no difference.
  - DGI 2024 gives a one-hour rule.
  - ODS: inhibitors matter less in mixed diets.
  - NFHS-5: 57% of women are anaemic.
  - This question is very India-specific and very commonly asked.
- **eight-glasses-water** (everyday): Valtin 2002 found no evidence for 8 × 8. Sources are EFSA's adequate intakes (AIs), Yamada 2022 (*Science*, 5,604 people) and the DGI's "about eight glasses".
- **skip-breakfast** (gametime): Sievert 2019 (BMJ, 13 RCTs) found breakfast adds about 260 kcal a day and 0.44 kg. Graded weak because the trials were low quality.
- **sugar-before-presentation** (gametime): Mantantzis 2019. This is a natural companion to the rush-lunch question.

## Rejected / not used
- Wansink-era "mindless eating" findings are on the do-not-cite list and were not used. No other entry on the list was touched.
- The Ganesan 2023 pica scoping review (Cureus) was passed over in favour of Borgna-Pignatti 2016 and Lumish 2014.
- An Indian restaurant-meal sodium composition study was searched for but not found in PubMed (restaurant + sodium + India = 0 hits). The India angle therefore uses DGI 2024 and NNMS salt data.
- The CDC "prediabetes awareness 19%" figure was shown in search snippets but not found on the fetched NDSR page, so it is not used. The Feb 2026 CDC page gives "8 in 10".
- StatPearls "Addison disease" was blocked by reCAPTCHA. NIDDK was used instead.
- Addison's is out of this layer's scope beyond one line; hydration and kidney caveats are phrased as referrals, not claims.

## Unverified / for the king
- The NFHS-5 figure (57.0% of women anaemic) reuses queen G's ref `nfhs5-india-report`. Queen Q did not reopen the 30 MB PDF.
- The ODS iron claim that inhibitor effects "are attenuated by a typical western diet" is paraphrased in the chai answer as "matter less in a mixed Western diet".
- The Drake 2013 abstract does not give minutes of sleep lost. Only "significant disruption at 6 h" is claimed.
- Rotation: the intro's delivery requirements (dietitian-planned menu, weighed vegetable portions, per-meal salt cap under WHO's 5 g a day) are design recommendations, not evidence claims. Composition claims for global dishes are qualitative apart from the cited per-100 g figures.
- Mushrooms: sun-dried or UV-exposed mushrooms carry vitamin D (ODS/Cardwell rows in the vitamins file). Ordinary shop mushrooms may not.

## Open questions
- The DGI's "400 g vegetables + 100 g fruit" (India) and WHO's "400 g fruit + vegetables" differ by 100 g. The UI shows both.
- An owner-facing rotational delivery service would need an RD on staff before any copy calls it "dietitian-designed" (Relish health-safety rule).
