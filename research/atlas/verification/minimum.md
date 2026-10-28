# Verification log: `src/atlas/data/minimum.json` (+ `minimum-solved.json` sanity check)

Independent pass, 2026-09-27. I read all 10 PubMed abstracts through NCBI E-utilities (efetch).
I checked full text in PMC for the American Gut paper (PMC5954204), Jäger 2017 (PMC5477153),
David 2014 (PMC3957428), Mamerow 2014 (PMC4018950) and Trommelen 2023 (PMC10772463). With curl and
a browser user-agent I fetched the FDA fish advice, FDA Arsenic in Food, FAO MDD-W, the ODS vitamin D,
iron, choline and B12 fact sheets, ANAD, IFCT 2017 (PDF, 200) and FoodData Central (200).
FSSAI's fortification site (ffrc.fssai.gov.in) did not respond, so no Indian fortification claim was added.
No ref is on `research/00-king/do-not-cite.json`: no Wansink, Tian 2018 or Storhaug 2017.

## Numeric claims and rules

| Section | Claim as written | Source says | Action |
|---|---|---|---|
| same-three-meals | MDD-W: ≥5 of 10 groups in 24 h; proxy for micronutrient adequacy | FAO page, exact; launched 2015; women 15–49 | kept |
| same-three-meals | Trio uses "ten or more food groups" | MDD-W has exactly 10 groups; the listed trio shows 9 | corrected to "most of FAO's ten food groups" |
| microbiome | >30 plants (n = 41) vs ≤10 (n = 44), self-reported | PMC5954204 methods: "more than 30" n = 41, "less than 10" n = 44 (another analysis has 42/43); higher alpha diversity with plant diversity | kept |
| microbiome | Diet moves the microbiome within days | David 2014: 10 volunteers, 5 days per diet; reverted 2 days after the animal diet ended | kept; ref type rct → mechanism (not randomised) |
| microbiome | "30 plants" is not a tested threshold; count loosely | Cross-sectional, self-reported | kept (weak) |
| what-repetition-costs | Excess-water cooking cuts inorganic As 40% (white), 50% (brown), 60% (parboiled) | Gray 2016: 40% long-grain polished, 60% parboiled, 50% brown | kept |
| what-repetition-costs | Enriched Fe, folate, niacin, thiamin fall 50–70% | Gray 2016 exact (enriched polished and parboiled; less so for brown) | kept |
| what-repetition-costs | Rotating grains spreads contaminants | FDA page: eat a variety within food groups; "can also limit exposure to a contaminant from a specific food" | kept |
| what-repetition-costs | "Same macaroni cheese daily ... ate less as the week went on; once a week, they did not" | Epstein 2011: 32 women, 5 presentations daily vs weekly; daily: faster habituation and less energy intake; no long-term habituation weekly | reworded to match the design (5 days in a row vs once a week for 5 weeks); number updated |
| what-repetition-costs | Fish rule: "Pick daily fish from the lower-mercury list ... canned light tuna" | FDA/EPA (rev. Oct 2021): all listed are Best Choices, but the advice (for pregnancy, breastfeeding and children) is 2–3 Best-Choice servings a week. The DGA "even lower" list has anchovies, Atlantic mackerel, salmon, sardines, not tuna | rule rewritten: daily fish stays on Best Choices and leans on the lowest; 2–3/week advice stated with its audience |
| what-repetition-costs | "Habituation is sensory; a new flavour often restores interest" (moderate) | Raynor 2001 supports SSS as a mechanism; Rolls 1981 has no abstract; nothing tests re-flavouring against long-term habituation | softened to "may restore some interest"; evidence moderate → weak |
| rotate-lightly | Weekly repetition over 5 weeks did not habituate | Epstein 2011 conclusion | kept |
| protein-spread | 4 × 20 g every 3 h beat 8 × 10 g and 2 × 40 g, 31–48%, 24 trained men | Areta 2013 exact ("assigned" to groups, n = 8 each) | kept; expertise no longer says "randomised" |
| protein-spread | ~30 g × 3 vs 11/16/63 g, 25% higher 24-h MPS, 8 adults | Mamerow 2014 exact; randomised 7-d crossover; two authors had beef-association speaking fees | kept |
| protein-per-meal | ISSN: 0.25 g/kg or 20–40 g, 0.7–3 g leucine, every 3–4 h | Jäger 2017 exact | kept |
| protein-per-meal | "That figure assumes four or more meals" | ISSN says doses every 3–4 h; it does not state a meal count | softened to "spaced every 3 to 4 hours, which works out to four or more servings a day" |
| protein-per-meal | Schoenfeld & Aragon 0.4 g/kg × ≥4 meals, max 0.55 g/kg | Exact | kept; Dymatize advisory disclosure added to expertise |
| protein-per-meal | 0.53–0.67 g/kg per meal: 40–50 g at 75 kg; skim said 30–40 g at 60 kg | Arithmetic gives 32–40 g | skim corrected to 32–40 g |
| protein-per-meal | 100 g vs 25 g: greater, longer (>12 h), negligible extra oxidation | Trommelen 2023 exact; randomised; one author employed by FrieslandCampina | kept; COI added to expertise |
| protein-per-meal | "Plant proteins carry less leucine; combining sources fills out the EAAs" | ISSN full text: plant proteins are low in leucine; nothing on combining | reworded to what ISSN says |
| hard-nutrients | UV white mushrooms 9.2 µg per ½ cup; 2% milk 2.9 µg/cup; soy/almond/oat 2.5–3.6 µg/cup | ODS vitamin D (updated 27 June 2025), exact | kept |
| hard-nutrients | Vegetarian iron 1.8×, ≈32 mg for women 19–50 | ODS iron (4 Sept 2025): 1.8×; 18 × 1.8 = 32.4 | kept |
| hard-nutrients | Women's choline 278 mg vs AI 425 | ODS choline: NHANES 2013–2014, 278 mg women | kept |
| hard-nutrients | B12 natural only in animal foods; fortified foods cut risk | ODS B12: "natural food sources ... limited to animal foods"; fortified foods and supplements "can substantially reduce the risk" | kept; rule now says to pick a soy milk whose label lists B12 |
| hard-nutrients | "the failures were vitamin D and choline"; "Fortified oats and milk solved most of her trios" | Queen's own log: remaining omnivore gaps were choline and vitamin A; vegetarian only 20/80 feasible | corrected to the log's numbers; added "not every milk, oat or mushroom is fortified or UV-treated, so read the label" (ODS: "some mushrooms on the market" are UV-treated) |

## Refs
- All 21 refs resolve. The ANAD URL now redirects to `/get-support/eating-disorders-helpline/`, so it was updated.
- Types changed: rolls-1981 rct → mechanism (lab experiments), david-2014 rct → mechanism (not
  randomised), mcdonald-2018 cohort → survey (cross-sectional, self-reported).
- Expertise lines were tightened for areta-2013, schoenfeld-2018, trommelen-2023, epstein-2011, rolls-1981,
  david-2014 and fda-fish.

## Template food ids (all 107 checked against `research/atlas/plan/food-index-*.tsv`)
Every id resolves, and each one names the food its `as` describes. Notes:
- `usda:172456` soy milk: the SR name says "calcium, vitamins A and D", but the record carries B12
  (0.85 µg/100 g). In the US most fortified soy milks do list B12. Not all do, and many Indian soy
  milks do not, so the hard-nutrients rule now says to check the label.
- `usda:171661` "Cereals, oats, instant, fortified" (24.7 mg Fe/100 g) sits in an "Indian urban
  breakfast". Plain US instant oats are commonly iron-fortified, but many oats (and masala-oat packets) are not.
  The `as` now reads "plain instant oats, iron-fortified (check the label; many oats are not)".
- `usda:171267` 2% milk "with added vitamin A and vitamin D": realistic in the US. In India, fortification
  is brand-dependent; I could not reach FSSAI to cite it, so the label check lives in the section text.
- `usda:169376` / `usda:168557` UV-exposed mushrooms: sold in the US, but not everywhere. They carry
  most of the vegetarian and vegan vitamin D in the solved days, so the label caveat was added.
- `usda:175119` is Atlantic mackerel: `as` is now "Atlantic mackerel (not king mackerel)" (FDA avoid list).
- `usda:173468` is SR "Salt, table" (no iodine field). "Iodised salt" is fine as reader guidance; the solver
  sees only sodium.
- `usda:172337` (mustard oil) is also used where `as` says just "oil". That is acceptable, since the fatty acids differ but
  the tracked micronutrients do not.
- **Changed:** `omni-tuna-chickpea-salad` → `omni-sardine-chickpea-salad`. Canned light tuna (80–165 g) *every day*
  breaks FDA/EPA's 2–3 servings a week and is not in the DGA's lowest-mercury group. It is swapped for
  `usda:175139` Atlantic sardines canned in oil with bones (60–120 g; already in `foods.json`). The method says
  light tuna can stand in two or three days a week. The template id was referenced nowhere else.

## `minimum-solved.json` sanity check (file not edited)
Recomputed totals from `foods.json` match the stored totals.

| Profile | Day | Flags |
|---|---|---|
| Man, omnivore | Greek-yogurt bowl · lentil-quinoa bowl · salmon, potatoes, greens | All amounts edible. The lunch is large (100 g dry lentils + 100 g dry quinoa + 55 g seeds ≈ 1,150 kcal), which is plausible at 2,760 kcal. 200 g salmon daily is on the lowest-mercury list; EPA+DHA ≈ 3.9 g/day. Iron 32 mg, zinc 22 mg, vit D 54 µg (all below the ULs of 45 mg, 40 mg and 100 µg). |
| Woman, vegetarian | besan chilla · lentil-quinoa bowl · soybean-pea curry with bajra | This is an all-vegan day (the diet filter allows it). 305 g soy milk, 90 g dry soybeans and 150 g collards are fine. **Iron 40.9 mg, near the 45 mg UL.** The ODS UL is framed around GI effects of supplemental iron, so food iron at this level is not a safety concern, but worth knowing. Vitamin D (15.2 µg) depends on 45 g UV mushrooms plus soy milk. |
| Woman, vegan | besan chilla · lentil-quinoa bowl · masoor-palak rice | 380 g soy milk and 140 g raw spinach (it wilts to a portion) are fine. 200 g dry lentils across two meals is heavy (about 500 g cooked; fibre 53 g) but plausible for a vegan. B12 (3.2 µg) comes entirely from the soy milk, so it must be a B12-fortified one. Iron 33 mg; vitamin A 1,713 µg, almost all carotenoid (the retinol UL does not apply). |

No component bound produced an absurd amount, so no min/max was tightened.

**Solver bug (for the king, in `scripts/atlas/solve-minimum.mjs`):** grams are rounded to the nearest 5 g
and zeros are dropped. The iodised salt component (1–2 g) therefore always rounds to 0 and vanishes from
every solved meal, and reported sodium (380–490 mg/day) omits roughly 390–780 mg per savoury meal. Real sodium
with the salt is still well under 2,300 mg. Suggested fix: round small components (salt, oil, lemon) to 1 g,
or skip rounding when max < 10.

## Re-run
Re-run `node scripts/atlas/solve-minimum.mjs`. The tuna → sardine swap changes one omnivore lunch template
(its old id is gone). The current best trios do not use it, so the displayed days should stay the same or similar.
A trial run to a scratch path was stopped unfinished: after about 40 minutes it had not finished the omnivore
profile (roughly 1,870 LPs). Budget for a long run, or keep only the omnivore diet's own templates for that profile.
