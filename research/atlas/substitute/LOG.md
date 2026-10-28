# Queen Substitute — LOG (File T, `src/atlas/data/triage.json`)

Date: 2026-09-27. Branch `feat/nutrient-atlas`. No agents spawned, no git.

## Owner's ask, restated
"When should you not listen to a recipe?" AI recipes may be outdated; most recipes optimise taste,
not health. If a recipe calls for a lot of oil, use half? Which ingredients can you ignore? Build the
intuition for nutrition vs taste vs cultural immersion. Most people want nutrition automated: when
things hit the fan, what goes first? Cook types (loves to cook, weekly prep, every-3-days prep, long
commute, cooks because they must). Is prep worth your time? Quickest-prep ingredients.

## What was delivered
- 13 sections (shared section object): AI recipes; chef recipes vs guidelines; oil; salt; sugar;
  palate adaptation; what to skip; smart swaps; culture vs nutrition; cooking frequency; time and
  money; quickest ingredients; is meal prep worth it.
- `dropFirst`: 9 ranked items, rank 1 dropped first, rank 9 ("vegetables, pulses and a protein")
  kept always.
- `cookTypes`: the five PROTOCOL-5 ids.
- 40 refs, each with authors + expertise. `node scripts/atlas/validate.mjs`: 0 errors, 0 warnings.

## Sources: how each was verified
- PubMed E-utilities (esearch + efetch abstract, read in full) for: Howard 2012 BMJ, Angelsen 2023,
  Hieronimus 2024, Niszczota 2023, Hsuan 2025, Carrillo-Larco 2026, Walters 2023, Brown 2004,
  Garvey 2020, Therdthai 2022, Sahin 2019, Belz 2012, Girgis 2003, Johnson 2019, Beauchamp 1987,
  Bertino 1982, Wise 2016, Anderson 2015 (SPICE), Neal 2021 (SSaSS), Blatt 2011, Reicks 2022,
  Wolfson & Bleich 2015, Mills 2017, Smith 2013, Monsivais 2014, Ducrot 2017.
- ICMR-NIN Dietary Guidelines for Indians 2024: downloaded the PDF (148 pages) and read the
  visible-fat passage directly: "must be limited to 20–50g (4–10 teaspoon full) per person/day ...
  not more than 27–30g visible fat/cooking oil is required for a 2000 Kcal diet"; sedentary women
  20 g, men 30 g; sugar "20g to 25g per day (adults)"; salt "not more than 5g"; repeated heating.
- WHO healthy-diet fact sheet (updated 26 Jan 2026): salt < 5 g, free sugars < 10%, fruit and veg 400 g.
- WHO lower-sodium salt substitute guideline 2025: summary PDF (George Institute host) text
  extracted; recommendation is "WHO suggests" (conditional), with hyperkalaemia caution for CKD,
  potassium supplements and potassium-sparing diuretics. NCBI Bookshelf copy was CAPTCHA-blocked.
- BLS ATUS Table 1 (2025 annual averages): food prep and cleanup 0.71 h/day all, 0.91 women,
  0.51 men; 65.2% engaged; 1.09 h among those engaged. curl was bot-blocked; WebFetch worked.
- Census ACS 2024: mean one-way commute 27.2 min; 9.3% at 60+ min.
- FDA Refrigerator & Freezer Storage Chart (PDF metadata March 2018): cooked meat dishes, soups,
  stews 3–4 days fridge, 2–3 months freezer; cooked poultry dishes 3–4 days, 4–6 months.
  USDA FSIS and foodsafety.gov pages returned 403 to every client, so FDA's chart is used instead.
- Li et al. 2017 (J Food Compos Anal): abstract read on Montclair Digital Commons; ScienceDirect 403.
- Rickman 2007 Part 1: abstract via Crossref API (Wiley 403). Part 2: full text read from the UC
  ANR PDF (the "in press" copy).
- Duyff 2011: full text read from a PDF hosted by Bush Brothers (a bean canner); table: 503 mg ->
  321 mg drained (36%) -> 295 mg drained and rinsed (41%); rinse not significantly different from
  draining alone. Cited by DOI; the industry hosting is noted in `expertise`.
- USDA FoodData Central API (DEMO_KEY) for egg 171287 (12.6 g protein/100 g), Greek yogurt 170903
  (9.95 g), rotisserie breast 171518 (28 g protein, 313 mg sodium), BBQ breast 171445 (328 mg).
  The fdc.nal.usda.gov food-details pages are a client-side app and return 404 to curl; other atlas
  files use the same URL pattern.

## Rejected or not used
- "AI recipes are outdated" (owner's premise): no study found that measures recipe age in LLM
  output. The documented failure modes are soft quantities (portions, calories), sodium
  underestimation, missing micronutrients (vitamin D, vegan B12) and invented citations. The
  section says so plainly rather than confirming the premise.
- "Cutting a third of the sugar from a cake still works": common baking advice, but no fetched
  source quantifies it; replaced with "the bigger the cut, the more the texture changes" (Garvey,
  Sahin).
- "Curd for cream in gravies": plausible, unsourced; removed.
- Specialty ingredients as a dropFirst item ("rarely carry unique nutrients"): no source; removed.
- Walters 2023 numbers were previously in the meta-system file "via search summary"; re-verified
  here from the PubMed abstract.
- Li 2017 funding: often said to be Frozen Food Foundation; could not verify from any fetched page,
  so nothing is claimed. Open question below.
- Implementation-intention and "default fallback meal" research: not fetched this round; the
  fallback idea in dropFirst rank 8 rests on cooking-frequency studies only, and is phrased that way.
- ATUS Eating & Health Module 2014 (ERS chart, 37 min/day): superseded by the 2025 ATUS table.

## Honest evidence grades
- Cooking frequency, time and meal planning: all cross-sectional (Wolfson, Mills, Monsivais,
  Ducrot). Stated as association in every place.
- Culture vs nutrition: `weak`. The only outcome study (Reicks 2022) is pre-post, no control.
- Sensory adaptation: small classic studies (11 to 33 people) plus one larger behavioural RCT
  (SPICE, 40). Wise 2016 had two PepsiCo co-authors; noted in `expertise`.
- Swaps: `strong` because SSaSS (20,995 adults) anchors it; the other two swaps are moderate.

## Safety and voice
- ANAD line in the "what to skip" section (cutting food can tip into rules).
- No calorie targets, no weight goals, no moral food words. tryThis experiments rate taste,
  fullness, enjoyment, energy; never weight.
- Validator banned-phrase lint passes; no exclamation marks.

## Serendipity
- Chef recipes beat ready meals on sodium density (36% vs 4% compliant) but only because the
  "salt to taste" line was not counted. The recipe's most elastic ingredient is the one nobody
  measures, which is the whole argument for "cook with less, leave salt on the table"
  (Beauchamp 1987: people refill under a fifth of the gap from the shaker).
- In India the kitchen, not the factory, is where 84–88% of salt comes from (Johnson 2019). The
  Western salt-reduction playbook (reformulate bread and packaged food) barely touches an Indian
  diet; the home cook is the policy lever. This suits Relish's audience unusually well.
- Hidden vegetables (Blatt 2011) cut 200–350 kcal a day with no change in hunger or liking: a
  swap that adds rather than subtracts, which fits the no-restriction voice better than "halve it".
- Fat-free dressing gave essentially zero carotenoid absorption (Brown 2004). "Halve the oil"
  must never become "no oil": a tadka is a nutrient delivery system, not only flavour.
- Low-income US adults cooked more and ate more from home than high-income adults (Smith 2013):
  the "necessity" cook is not the neglected case; they are the skilled majority.

## Open questions for the king
1. Li 2017 funding source (industry?) to add to `expertise` if confirmed.
2. A true meal-prep RCT would upgrade section 13; none found in this pass.
3. Could `dropFirst` link to `minimum.json` so the "last to go" foods match the solver's
   minimum templates?
