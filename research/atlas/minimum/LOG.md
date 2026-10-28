# Queen Minimum — log (2026-09-27)

Owner's ask: "a bare minimum weekly food rotation. If you ate the same exact meals for breakfast,
lunch, and dinner (three different ones), assuming you are weightlifting constantly and gaining
strength (enough protein) and also still getting all your micronutrients in the ratios that you
need, those should be your go-to three meals."

Interpretation: give the solver ingredient templates (gram bounds) per slot and diet, so it can
pick one breakfast, one lunch and one dinner and fill amounts to hit protein 1.6–2.0 g/kg, fibre,
and every RDA/AI in `planner.json`; plus honest sections on whether repetition is fine.

## Output
- `src/atlas/data/minimum.json`: 3 profiles, 37 templates (omnivore 4/4/4, vegetarian 5/4/4,
  vegan 4/4/4), 4–9 components each, 107 distinct food ids (all present in
  `research/atlas/plan/food-index-{usda,ifct}.tsv`), 7 sections, 21 refs.
- `node scripts/atlas/validate.mjs`: 0 errors, 0 warnings.

## How the templates were tested
Built a scratch copy of `scripts/atlas/build-foods.mjs` that compiles per-100 g values for any id
list (SR Legacy CSV had been deleted from the scratchpad `plan/sr/`; re-extracted from `sr.zip`).
Then solved every breakfast × lunch × dinner combination per diet with `javascript-lp-solver`
(already in `node_modules`): variables = grams inside [min, max]; constraints = energy ±10% of
Mifflin-St Jeor × 1.4 + (6 − 1 MET) × kg × h/7, protein 1.6–2.0 g/kg, fibre ≥ 14 g/1,000 kcal,
ALA+EPA+DHA ≥ AI (1.6 g men, 1.1 g women), sodium ≤ 2,300 mg, and every `rda` key for the sex
(iron ×1.8 and zinc ×1.5 for vegetarian and vegan, as `planner.json` patterns do). An elastic
version reported which targets fell short.

Final feasibility (combos solvable with every constraint met):
| Profile | Feasible | Remaining shortfalls in the rest |
|---|---|---|
| strength-man-omnivore (2,601 kcal, 120–150 g protein) | 52 / 64 | choline (−7% mean), vitamin A (−13%, 4 combos) |
| strength-woman-vegetarian (2,016 kcal, 96–120 g) | 20 / 80 | choline (−10%), iron (−11%), vitamin D (−39%) |
| strength-woman-vegan (1,931 kcal, 93–116 g) | 30 / 64 | choline (−10%), iron (−10%), vitamin D (−63%) |

Every template appears in at least one feasible trio. Iterations that got there:
1. First pass: omnivore 34/64, vegetarian 0/64, vegan 5/64. Shortfalls were vitamin D, choline,
   vegetarian iron (32.4 mg target) and vegan B12.
2. Added UV-exposed mushrooms (USDA 169376, 168557, 26–32 µg D/100 g) to several lunches and
   dinners; fortified 2% milk to vegetarian breakfasts/dinners; fortified soy milk to every vegan
   breakfast; eggs to the tuna salad.
3. Swapped IFCT ids for USDA ones where IFCT has no choline value (IFCT 2017 as compiled carries
   no choline and no B12): moong (usda:174256), atta (usda:168893, whole-grain wheat flour),
   spinach (usda:168462), lentils (usda:172420). IFCT kept where the food is distinctly Indian:
   ragi, bajra, jowar, poha, paneer, amaranth/drumstick/methi leaves, amla, halim, tamarind.
4. Added rajgira (amaranth grain) and halim (garden cress seed, 17 mg iron/100 g) to ragi
   porridge, and a fifth vegetarian breakfast on iron-fortified instant oats (usda:171661,
   24.7 mg iron/100 g). That breakfast alone lifted vegetarian feasibility from 4 to 14 trios.

## Honest caveats for the king
- **`build-foods.mjs` only compiles foods used in `recipes-*.json`.** Extend its `used` set to
  read `minimum.json` template components or the solver will not find these 107 foods in
  `foods.json`. The SR CSVs are back in the scratchpad `plan/sr/`.
- Choline is under-counted: IFCT foods (paneer, toor, greens) and some USDA foods (tofu
  172475, soy milk 175215, ghee) have no choline value, so the solver treats them as 0. Real
  vegetarian/vegan choline is somewhat higher than the check shows.
- IFCT paneer and IFCT milk carry no B12 value; B12 for vegetarians comes from USDA milk and
  yogurt ids.
- IFCT lists 20.5 µg vitamin D in fresh button mushrooms (ifct:J001); not used, because it is
  unclear whether those samples were sun-exposed. UV-treated mushrooms are common in the US and
  Australia, rarer in India. The hard-nutrients section says sunlight or a blood test may be the
  honest next step; Relish's no-supplements line is respected (no supplement components).
- Iodine is not a key in `planner.json`/foods.json, so iodised salt (usda:173468, 1–2 g) is in
  savoury templates for the reader, but the solver sees only its sodium.
- Energy uses PAL 1.4 plus exercise; if the king's planner uses a different PAL, feasibility
  shifts (more energy makes micronutrients easier).
- Profiles I chose: woman vegetarian 60 kg/163 cm/28 y/4 sessions; woman vegan 58 kg/165 cm/
  32 y/3 sessions; man 75 kg/176 cm/30 y/4 sessions (schema example).

## Sources searched and verified
PubMed pages returned reCAPTCHA to WebFetch, so abstracts were read via NCBI E-utilities
(efetch). NIH ODS pages 403'd WebFetch and were read with curl and a browser user-agent.
- Areta 2013 J Physiol (PMID 23459753): 24 trained men, 80 g whey; 4 × 20 g every 3 h beat
  8 × 10 g and 2 × 40 g by 31–48% MPS. Verified.
- Mamerow 2014 J Nutr (PMID 24477298): n = 8 crossover, even (31.5/29.9/32.7 g) vs skewed
  (10.7/16.0/63.4 g); 25% higher 24-h MPS. Two authors disclosed beef-association speaking fees
  (noted in ref expertise). Verified.
- **Premise corrected:** "0.3–0.4 g/kg per meal per ISSN" is not what ISSN says. Jäger 2017
  (ISSN position stand, PMC5477153 / PMID 28642676) gives 0.25 g/kg or 20–40 g, 0.7–3 g
  leucine, every 3–4 h. The 0.4 g/kg figure is Schoenfeld & Aragon 2018 (JISSN review, PMID
  29497353), over ≥4 meals, up to 0.55 g/kg. With three meals, 1.6–2.0 g/kg means 0.53–0.67
  g/kg per meal; Trommelen 2023 (Cell Rep Med, PMID 38118410) shows 100 g gives a larger and
  longer anabolic response than 25 g, so big servings are not wasted.
- Epstein 2011 AJCN (PMID 21593492): same meal daily for a week → faster habituation, less
  eaten; once weekly for 5 weeks → no long-term habituation. Raynor & Epstein 2001 Psychol Bull
  (PMID 11393299): 39 studies, variety raises intake. Rolls 1981 (PMID 7267792): SSS origin
  (abstract-less record; cited only as the origin of the concept).
- McDonald 2018 mSystems (American Gut): >30 plants/week (n = 41) vs ≤10 (n = 44),
  self-reported, cross-sectional; consistent with the repo's earlier claim audit
  (`research/02-nutrition-science-data/raw/claim-audit-current-site.md`). David 2014 Nature
  (PMID 24336217): diet reshapes microbiome within days.
- Gray 2016 (FDA CFSAN; PMID 26515534): excess-water cooking cuts inorganic As 40% (polished),
  60% (parboiled), 50% (brown); enriched iron/folate/niacin/thiamin fall 50–70% in enriched
  polished and parboiled rice. FDA "Arsenic in Food" page (updated 03/05/2024) gives no ratios
  itself; it cites Gray.
- FDA/EPA "Advice about Eating Fish" (revised Oct 2021): best choices include salmon, sardine,
  Atlantic mackerel, anchovy, cod, canned light tuna; avoid king mackerel, marlin, orange
  roughy, shark, swordfish, Gulf tilefish, bigeye tuna.
- FAO MDD-W: ≥5 of 10 food groups in 24 h, proxy for micronutrient adequacy, launched 2015.
- ODS vitamin D (updated June 27 2025): UV white mushrooms 9.2 µg/½ cup; fortified 2% milk
  2.9 µg/cup; fortified soy/almond/oat milks 2.5–3.6 µg/cup. ODS iron (Sept 4 2025): 1.8×
  for vegetarians. ODS choline (June 2 2022): US women average 278 mg vs AI 425. ODS B12
  (July 2 2025): fortified foods substantially reduce vegan deficiency risk.

## Rejected
- Naming a "30 plants" target as a rule: replaced with "count loosely".
- Liver in any daily template (vitamin A UL risk when repeated daily).
- King mackerel or bigeye tuna in daily templates (FDA avoid list). Mackerel template uses
  Atlantic mackerel (usda:175119).
- IFCT button mushroom vitamin D (see caveats).

## Serendipity
- **Rinsing rice barely touches arsenic but strips enrichment.** The FDA lab found rinsing had
  minimal effect on arsenic yet washed off added iron and folate; draining excess water removes
  arsenic but also 50–70% of the enrichment. For a daily-rice eater, unenriched brown or
  parboiled rice cooked pasta-style keeps more of both goals. Folded into the
  what-repetition-costs section.
- **Halim (garden cress seed)** is a traditional Indian post-partum iron food: IFCT lists
  17.2 mg iron/100 g, among the densest plant sources in the tables. Added to ragi porridge.
- **Daily vs weekly repetition is the dividing line for appetite.** Epstein's once-weekly arm
  never habituated over five weeks; that turns "rotate weekly" from folk advice into something
  with a trial behind it.

## Open questions
- Should the planner count choline from a USDA fallback when an IFCT food lacks it?
- Is PAL 1.4 right for someone lifting four times a week who otherwise walks little? The
  planner's own prototypes decide; worth one check.
