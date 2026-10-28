# Queen Household — LOG (2026-09-27)

Output: `src/atlas/data/household.json` (PROTOCOL-5 File H). 18 `energyByAge` rows, 12 `allergens`,
11 `sections`, 36 refs. `node scripts/atlas/validate.mjs` → 0 errors, 0 warnings.

## Owner's ask, restated
A household cook (e.g. a mother feeding children) needs: how children count toward portions ("a rule
for ages 9 and above"); allergies of the cook or others; prep frequency (weekly, twice weekly,
bi-weekly, monthly with freezing); a plan for off-the-rails weeks (pivot the prep day, fridge
inventory); coupons.

## What was searched and fetched
- **Energy by age.** NASEM 2023 *DRI for Energy*, Appendix M (Tables M-1 to M-4), read on
  nap.nationalacademies.org (chapter 24). Values taken: normal weight, **low active** PAL, median US
  height and weight. The 2023 tables start at age 3, so ages 1–2 come from Stan et al. 2021 (IOM
  equations with WHO 2006 weights; 12–24 mo median boys 899, girls 836 kcal/d), full text via Europe
  PMC. NCBI Bookshelf copies of the NASEM report were blocked by reCAPTCHA; the NAP copy was used.
- **Portion shares** are my arithmetic on those tables against a low-active woman 19–30 (2,174 kcal):
  1–2 y 0.4, 3 y 0.5, 4–8 y 0.65, 9–13 y 0.9, girl 14–18 1.0, boy 14–18 1.3, man 1.3. This confirms
  the owner's "from age 9, count as an adult" hunch.
- **Kids are not small adults.** ODS iron fact sheet (RDA 10 mg ages 4–8 vs 8 mg adult man; updated
  Sep 2025). DGA 2020–2025 Appendix 1 (protein RDA 13/19/34/46–52/46–56 g). The DGA PDF returned
  403 directly and was read from a Wayback Machine copy of the same URL; the canonical URL is cited.
- **Restriction and exposure.** Fisher & Birch 1999, Rollins 2016, Wardle 2003: abstracts via
  Europe PMC.
- **Allergens.** FDA "Food Allergies" page (9 majors; FALCPA 2004; FASTER Act, sesame from
  1 Jan 2023). FARE pages for milk (lists ghee and curds), egg, peanut (flags Indian restaurant
  food as high cross-contact risk), sesame (til, gingelly), soy, shellfish, other allergens
  (mustard as spice allergy), and "Avoiding Cross-Contact". Allergy UK for the UK/EU 14 (mustard,
  celery, cereals containing gluten). Beyond Celiac spices page (hing: "some brands use wheat as a
  filler"). Raju et al. 2020 (ICMR-NIN Hyderabad) and Thompson 2010 for gluten in "naturally
  gluten-free" flours.
- **Food safety.** USDA FSIS "Leftovers and Food Safety" and "Freezing and Food Safety". Both
  return Akamai "Access Denied" to scripts, and FoodSafety.gov does too; I read Wayback Machine
  captures from 2024–2025 and cite the canonical FSIS URLs (no `year`, since the page date was not
  visible).
- **Off-the-rails weeks.** Gollwitzer & Sheeran 2006 (KOPS abstract, d = .65, 94 tests), Adriaanse
  2011, Westenhoefer 1999, Mooney 1992, Larimer 1999 (all re-fetched via Europe PMC; ref objects
  match those in `treats.json` so the shared ref map stays consistent). The coaching README's
  lapse ≠ relapse and if-then guidance shaped the rules. ANAD helpline line added for the
  restraint content.
- **Waste and inventory.** UNEP Food Waste Index 2024 press release (Wayback copy; unep.org is
  behind a Cloudflare challenge): 1.05 bn t, 132 kg/person, households 60%. Stancu 2016, Roe 2022,
  Ducrot 2017 via Europe PMC.
- **Coupons.** Zhong 2022 (US circulars), Bennett 2020 (systematic review), Kaur 2020
  (meta-analysis, the honest caveat), Wang 2026 (promotions increase food waste).

## Rejected or softened
- "Most hing is wheat": the retail and brand blogs that say so (70–80% wheat, named brands) are
  commercial pages; only Beyond Celiac's "some brands" is cited. FSSAI's FAQ on compounded
  asafoetida (edible starch or cereal flour) returned 403 to every fetch, so it is not cited.
- **Besan cross-contact:** no test of besan specifically was found. Raju 2020 tested flours from
  naturally gluten-free grains; the besan line says "plausibly, though we found no test of it".
- Tree-nut, fish and some Indian dish examples in `hides` are culinary facts cited to the FDA
  allergen page for the allergen itself; FARE's tree-nut, wheat and fish pages returned 404.
- Ducrot 2017 also reports lower odds of overweight in planners; left out (no weight framing).
- Author affiliations I could not see on a fetched page were removed from `expertise`.
- A "three meals plus snacks for small children" rule was dropped: no source in hand.
- Lally 2010 ("a missed day does not reset a habit") was not re-fetched, so it is not cited here.

## Open questions
- NASEM's age-3 row has low-active EER above active (1,158 vs 1,137 kcal for boys); it is in the
  table as printed. Worth a look if the UI interpolates by activity.
- No Indian EER table was used (ICMR-NIN 2020 has one); a future pass could add Indian reference
  values beside the US ones.
- No household-scale evidence that a fridge inventory reduces waste; the section is rated `weak`.

## Serendipity
- **A 6-year-old needs more iron than her father** (10 mg vs 8 mg US RDA) on about half the food.
  This became the hook of the first section.
- **85% of oat samples** bought in southern India carried gluten above 20 mg/kg (NIN, 2020), and
  unbranded flours from local mills were the main culprits.
- **Hotter countries waste more food at home** (UNEP 2024), probably through fresh produce and weak
  cold chains. This matters for Indian kitchens in summer.
- **Discounts make people waste more** (Wang 2026): a bargain feels like a windfall. The effect
  vanished when shoppers thought about money spent rather than saved. That gave the coupon rule
  "count what you spent".
- **Fixing the plate is not fixing the household:** a tailored US RCT cut plate waste by 79% with
  no change in total household waste (Roe 2022).
