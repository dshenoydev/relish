# Verification — `src/atlas/data/household.json` (File H, queen Household)

Verifier: independent agent, 2026-09-27. No subagents. Every cited source fetched and read this
session.

## How sources were fetched
- NASEM 2023 DRI for Energy, Appendix M (nap.nationalacademies.org/read/26818/chapter/24), Tables
  M-1 to M-4 read in full via curl.
- Stan 2021: full text (Europe PMC XML, PMC8575726), Table 1.
- PubMed E-utilities for Fisher & Birch 1999, Rollins 2016, Wardle 2003, Raju 2020, Thompson
  2010, Roe 2022, Stancu 2016, Adriaanse 2011, Westenhoefer 1999, Mooney 1992, Larimer 1999,
  Zhong 2022, Bennett 2020, Kaur 2020, Wang 2026 (Ducrot 2017 read for triage).
- Gollwitzer & Sheeran 2006 abstract on KOPS; ODS iron fact sheet (updated 4 Sep 2025); DGA
  2020–2025 PDF Table A1-2 (protein RDA row).
- FDA "Food Allergies"; FARE milk, egg, peanut, sesame, soy, shellfish, other-allergens and
  "Avoiding Cross-Contact" pages (all 200 via curl); Allergy UK Top 14 via WebFetch (curl 403);
  Beyond Celiac spices page.
- USDA FSIS "Leftovers and Food Safety" and "Freezing and Food Safety": live site and late-2025
  Wayback captures return 403; read the June 2024 Wayback captures (pages dated Jul 2020 and
  Jun 2013). UNEP press release via Wayback (2024). ANAD helpline page fetched.

## energyByAge
All 16 NASEM rows match Tables M-1 to M-4 exactly (normal weight, low-active PAL): boys 3 y 1,158,
4–8 1,506 (very active 1,677), 9–13 2,104 (2,517), 14–18 2,839 (3,496); girls 3 y 1,051, 4–8
1,366 (1,575), 9–13 1,905 (2,270), 14–18 2,248 (2,690); men 2,796 / 2,669 / 2,422 / 2,113; women
2,174 / 2,093 / 1,938 / 1,717. Reference weights 68.5 kg, 176.1 cm and 57.6 kg, 162.8 cm confirmed.
The age-3 boy low-active > active quirk (1,158 vs 1,137) is as printed.
Stan 2021 12–24 mo: boys 899, girls 836 kcal/d at the 50th WHO percentile — confirmed. Notes now
say the value is applied up to the third birthday (the paper stops at 24 months). Stan expertise
rewritten: the claim that Nancy Butte "produced the underlying US infant data" was not visible on
any fetched page and was removed; now "one Baylor paediatrics author; four of six Nestlé employees".

Derived numbers re-computed: portion shares (0.4, 0.5, 0.65, 0.9, 1.0, 1.3, 1.3, 0.9–1.1), family
example 3.85 ≈ 3.9, 9–13 within ~12% of the 19–30 woman, energy per kg 81 vs 41, protein 0.89 vs
0.82 g/kg. All correct. Iron RDA 10 mg (4–8 y) vs 8 mg (men) and protein RDA 19 vs 56 g confirmed.

## Allergens
| Item | Result |
|---|---|
| 9 US majors; FALCPA 2004; FASTER Act signed 23 Apr 2021, sesame effective 1 Jan 2023; tree-nut, fish, crustacean species must be named; highly refined oils exempt | Confirmed (FDA) |
| Molluscs not required to be labelled in the US | Confirmed (FARE shellfish) |
| Ghee and curds on FARE milk-avoid list | Confirmed |
| FARE flags Indian (and other Asian, African, Mexican) restaurant food as high peanut cross-contact risk | Confirmed |
| Sesame: til, gingelly oil, tahini, hummus, bread toppings | Confirmed (FARE list) |
| Soy: tofu, soy sauce, canned broths, protein bars | Confirmed |
| Hing: "some brands use wheat as a filler" | Confirmed (Beyond Celiac); rule wording "often cut with wheat" kept as the compounded-hing claim is hedged elsewhere as "some" |
| Mustard as spice allergy (FARE); mustard, celery, cereals containing gluten in UK/EU 14 | Confirmed |
| Celery "since 2014" | **Removed** date (Allergy UK says 2014; EU law listed celery from 2005, so the date is ambiguous) |
| Egg "many breads and naan doughs" | **Softened** to "some" (not every naan recipe uses egg) |
| Fish swap "kombu-free vegetable stock" | **Corrected** to "plain vegetable stock" (kombu is seaweed, not fish) |
| Indian-kitchen "hides"/"swaps" (poha, chikki, sabudana khichdi, suji/rava, dalia, kasundi, achar, cashew in kormas, magaz, podis) | Accurate as culinary facts; no source contradicts them |
| Raju 2020: 36.7% products, 35.9% flours, 85% oats, n = 160; unbranded market/mill flours | Confirmed |
| Thompson 2010: 7 of 22 ≥20 ppm | Confirmed |

## Sections
- Kids not small adults: confirmed. Restriction: Fisher & Birch (71 children, girls only) confirmed;
  "restriction predicted by parents' own dieting" **corrected** to "for girls, by parents' own
  restrained eating" (the abstract also names child adiposity, omitted to avoid weight framing).
  Wardle (156 families, 14 days, exposure only group improving all three outcomes) confirmed.
  Rollins calls restriction counterproductive: confirmed.
- Cross-contact: FARE order/cover/soap-and-water/wiping-not-enough confirmed. The "dedicated tools
  remove the most common route of exposure" claim was not in the source; **replaced** with FARE's
  actual advice (separate board, plates and utensils, stored apart).
- Food safety (FSIS): 3–4 days fridge; 2 h / 1 h above 90 °F; shallow containers; 40–140 °F; reheat
  to 165 °F and rolling boil for sauces, soups, gravies; frozen at 0 °F safe indefinitely; soups,
  stews, casseroles, cooked meat 2–3 mo, cooked poultry 4 mo; leftovers 3–4 mo; mayonnaise/cream
  sauce/lettuce freeze badly; 2-inch food freezes in ~2 h; 1.5× cooking time from frozen; fridge-
  thawed leftovers may be refrozen without reheating; thawed food used within 3–4 days. All
  confirmed. Added `year` (2020, 2013) from the pages' "Last updated".
- Off-the-rails: Gollwitzer d = .65, 94 tests; Adriaanse d = .51 / .29, 23 studies; Westenhoefer
  54,517 (rigid ↔ more binge eating, flexible ↔ less); Mooney 41 of 76, characterological
  attribution → worse outcome; Larimer RP overview — all confirmed. **ED refer-out present**
  (ANAD helpline rule citing Westenhoefer + ANAD). Lapse ≠ relapse script present.
- Fridge inventory (Stancu): "good intentions mattered less" is not in the abstract; **rewritten**
  to what the abstract says (shopping and leftover routines plus perceived behavioural control
  are main drivers; planning indirect); "households" → "adults". Evidence remains `weak`.
- Food waste: UNEP 1.05 bn t, 132 kg, ~one-fifth, 60/28/12%, 7 kg income gap, hotter countries
  more — confirmed; causal wording **softened** to UNEP's "potentially due to". Roe 2022 79% plate
  waste, null for total household waste — confirmed.
- Coupons: Zhong 45.7% vs 41.2%, 86,099 ads, 4,181 circulars; Bennett 7 of 8; Kaur 2 of 4, context
  specific; Wang four studies, effect gone when focused on money spent — all confirmed.

## Voice, safety, do-not-cite
No moral food words; no calorie counting or weight goals (Ducrot overweight OR and Mooney weight
outcome are not stated as goals). All refs have authors + expertise. No ref on the do-not-cite list.

## Open
- An Indian EER table (ICMR-NIN 2020) could sit beside the US values.
- FSIS live pages are bot-blocked; content verified from June 2024 archive captures only.
