# Verification — `src/atlas/data/triage.json` (File T, queen Substitute)

Verifier: independent agent, 2026-09-27. No subagents. Every cited source was fetched and read
(abstract or full text) this session; nothing was taken from the queen's LOG on trust.

## How sources were fetched
- PubMed E-utilities `efetch` (abstracts, affiliations, COI statements) for all 26 PMIDs:
  Hieronimus 2024, Niszczota 2023, Hsuan 2025, Carrillo-Larco 2026, Walters 2023, Howard 2012,
  Angelsen 2023, Brown 2004, Garvey 2020, Therdthai 2022, Sahin 2019, Belz 2012, Girgis 2003,
  Johnson 2019, Beauchamp 1987, Bertino 1982, Wise 2016, Anderson 2015, Neal 2021, Blatt 2011,
  Reicks 2022, Wolfson 2015, Mills 2017, Smith 2013, Monsivais 2014, Ducrot 2017.
- ICMR-NIN DGI 2024 PDF (24 MB) downloaded and text-extracted; visible-fat, repeated-heating,
  sugar and salt passages read directly.
- WHO healthy-diet fact sheet (26 Jan 2026) fetched live; WHO LSSS summary PDF (George Institute)
  fetched and read in full. Added Xu et al. 2026 (J Hypertens, PMID 41230686) after reading it.
- BLS ATUS Table 1 (2025) via WebFetch (curl 403); Census ACS 2024 commuting page via curl.
- FDA Refrigerator & Freezer Storage Chart PDF read in full.
- Li 2017 abstract (Montclair Digital Commons); Rickman 2007 part 1 abstract (Crossref), part 2
  full text (UC ANR PDF); Duyff 2011 full text (Bush's Beans–hosted PDF).
- FDC values checked against the SR Legacy CSV already on disk (egg 171287 protein 12.56 g;
  yogurt 170903 9.95 g; rotisserie 171518 protein 28 g, sodium 313 mg; BBQ 171445 sodium 328 mg).
  The FDC API was rate-limited (DEMO_KEY).

## Claim-by-claim results
| Section / item | Result |
|---|---|
| AI recipes: 108 plans, vit D below DRI in all, vegan B12 short (Hieronimus) | Confirmed |
| 56 allergy diets, "generally accurate… potential to produce harmful", portion/calorie errors (Niszczota) | Confirmed |
| 5 chatbots, 8 meals, 70–90% accuracy, sodium and sat fat severely underestimated (Hsuan) | Confirmed |
| 510 Peruvian lunches, best model 45% calorie agreement, MAE 108 kcal (Carrillo-Larco) | Confirmed |
| 55% / 18% fabricated; 24% of real GPT-4 citations with substantive errors (Walters) | Confirmed |
| Howard 2012: 100 v 100, none met WHO, fat 27.1 v 17.2 g, fibre 3.3 v 6.5 g, sodium density better but seasoning salt not counted | Confirmed |
| Angelsen: 600 recipes, <1% meet all guidelines | Confirmed |
| Brown 2004: 7 adults, 0/6/28 g oil, negligible at 0 g | Confirmed |
| ICMR-NIN visible fat 27–30 g at 2,000 kcal; sedentary women 20 g, men 30 g; sugar 20–25 g; salt ≤5 g; repeated heating → polar compounds; filter once-used oil, use within a day or two | Confirmed |
| "ICMR-NIN suggests 20–30 g … for **most** adults" | **Corrected** to "sedentary adults" (DGI range is 20–50 g by activity) — skim and dropFirst #2 |
| "ICMR-NIN notes most recipes use more visible fat than the body needs" | **Corrected**: DGI says "almost all recipes are made with visible fats… cannot be avoided, but can be limited" |
| Girgis 2003: 110 staff, 5%/week to 25%, liking unchanged | Confirmed; "they could not tell" **softened** — saltiness VAS did fall (P=0.01); now "no more likely than controls to notice a change" |
| Johnson 2019: 87.7% S / 83.5% N added salt, 1,283 adults | Confirmed |
| Beauchamp 1987: 11 students, <20% compensation | Confirmed; type **changed rct → cohort** (single group, not randomised) |
| Bertino 1982: 5 months, preferred salt fell, controls unchanged | Confirmed; type **changed rct → cohort** (randomisation not reported) |
| Wise 2016: 33 randomised, 29 completers, ~40% sweeter month 3, pleasantness unchanged, PepsiCo co-authors | Confirmed |
| SPICE: 40 randomised, −956.8 mg/d at 20 weeks | Confirmed |
| Sugar in baking (Sahin), fat and sugar roles (Garvey, Therdthai), salt in bread (Belz) | Confirmed |
| WHO: salt <5 g; free sugars <10% ≈ 50 g, 12 tsp; ≥400 g F&V for everyone >10 y | Confirmed |
| SSaSS: 20,995, 600 villages, 4.74 y, stroke RR 0.86, death 0.88, population = past stroke or ≥60 with high BP | Confirmed |
| **Salt-substitute safety** | **Strengthened.** Old rule said "switch unless kidney disease or potassium-sparing medicines". Now: not for kidney disease, potassium supplements or potassium-sparing diuretics; people on other BP/heart/kidney medicines ask a doctor first. Sources: WHO LSSS summary (CKD, K supplements, K-sparing diuretics; conditional, low-certainty), WHO fact sheet ("people not at risk of hyperkalaemia"), Xu 2026 position statement ("…or for another reason"). Skim and body updated. |
| Blatt 2011: 41 adults, −202/−357 kcal, veg 270→487 g, palatability similar | Confirmed |
| Duyff 2011: 36% drained, 41% drained+rinsed | Confirmed; expertise now notes rinsing not significantly better than draining, n = 90 |
| Reicks 2022: 586, pre-post, no control | Confirmed; "lower weight, waist" **removed** (no weight framing; BP kept) |
| Wolfson 2015: 9,569, sugar 119 v 135 g, fat 81 v 86 g | Confirmed; framed as association |
| Mills 2017: +97.8 g veg, +62.3 g fruit | Confirmed; "28% lower odds of overweight" and "excess body fat" **removed** (weight framing) |
| Smith 2013: 54–57% cooked in 2007–08; decline levelled after mid-1990s | Confirmed |
| ATUS 2025: 0.71 h all, 0.91 women, 0.51 men, 65.2% engaged, 1.09 h among engaged | Confirmed |
| Monsivais 2014: 1,319 adults, <1 h/day → more away-from-home spending, more fast food | Confirmed (cross-sectional; stated as "tracked") |
| ACS 2024: 27.2 min mean, 9.3% ≥60 min | Confirmed |
| Li 2017: 8 produce, mostly no difference; frozen beat fresh-stored more often | Confirmed; dropFirst #5 "as well as or better" **softened** to "about as well as, and sometimes better than" |
| Rickman 2007 I & II: canning heat costs vit C/B; minerals, fibre stable; carotenoids similar or higher; sodium added | Confirmed |
| Ducrot 2017: 40,554, 57% planners, OR 1.13 / 1.25 | Confirmed; "less likely to have obesity" **removed** from body |
| FDA chart: cooked meat dishes, soups/stews 3–4 d / 2–3 mo; cooked poultry dishes 3–4 d / 4–6 mo; 40 °F (4 °C) | Confirmed |
| FDC egg, Greek yogurt, rotisserie breast values | Confirmed (SR Legacy CSV) |

## dropFirst ranking rationale
Ranks 1–4 (garnish/finishing fat, oil, sugar in savoury food, a quarter of salt) rest on Howard,
ICMR-NIN, Brown, Wise, Girgis, Beauchamp: each supports "least nutrient loss per unit cut". Ranks
5–7 swap effort, not food (frozen, tinned, batch), supported by Li, Rickman, Duyff, FDA chart.
Rank 8 (fallback meal) rests on cooking-frequency associations only and says so. Rank 9 (keep
vegetables, pulses, protein) is WHO. The ordering itself is editorial judgement, not a tested
hierarchy; that is acceptable as framed.

## cookTypes
All five PROTOCOL-5 ids present. Numbers verified (ATUS 65 min among engaged; women 0.91 h; ACS
9.3%). Pitfalls cite associations appropriately ("tracked"). No calorie targets or weight goals.

## Safety, voice, do-not-cite
- ANAD line present in "what to skip"; no clean/cheat/detox/guilt language; no weight outcomes left.
- "dietitians" appears only in describing Hsuan's study participants, not as a Relish credential.
- No ref matches `research/00-king/do-not-cite.json` (Wansink, Tian 2018, Storhaug checked).
- All refs carry authors and expertise; new ref `xu-2026` added with COI note.

## Open
- Li 2017 funding (possibly frozen-food industry) still unverified.
- WHO full LSSS guideline (NCBI Bookshelf / IRIS) not read; summary + fact sheet used.
