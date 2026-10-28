# Nutrient Atlas — protocol, part 4: practice (regions, the bare minimum, timing, the table, treats, your body)

`PROTOCOL.md` still binds: fetch before you cite; `authors` + `expertise` on every ref; omit empty
keys (never "" or []); voice; banned words; do-not-cite list (no Wansink; Tian 2018 only as its
retraction). Refs live in a top-level `refs` array; items reference them by id. Nutrient ids are the
78 in `src/atlas/data/nutrients-*.json`. Food ids are `usda:<fdc_id>` from
`research/atlas/plan/food-index-usda.tsv` or `ifct:<code>` from `food-index-ifct.tsv`.

## The owner's core message (every file must serve it)
Everybody's body is different, so the aim is to find what works for *you*. The reader's objection is
"my body knows best; studies are models of other people's bodies, not mine." Our job is to show,
honestly, why other bodies are good models (shared physiology, what varies and what doesn't), and to
hand the reader ways to test things on themselves (small, safe, two-week self-experiments that rate
how they *feel*, not their weight). No shaming, no moral food words, no calorie counting, no streaks.
Eating-disorder safety: anything about restriction, "earning" food, abs or leanness carries a gentle
refer-out line (ANAD helpline or a clinician).

## Shared "section" object (used by several files)
```json
{ "id": "kebab-id", "title": "≤10 words, may be a question",
  "skim": "≤35 words: the honest bottom line a reader remembers",
  "body": "≤130 words",
  "evidence": "strong | moderate | weak | none",
  "numbers": [ { "label": "...", "value": "...", "refs": ["..."] } ],
  "rules": [ { "rule": "≤20 words, a practical rule of thumb", "why": "≤35 words", "evidence": "...", "refs": [] } ],
  "tryThis": "≤40 words: a two-week experiment the reader can run on themselves (optional)",
  "refs": [] }
```

## File 1 — `src/atlas/data/regions.json` (queen Region)
```json
{ "regions": [ { "id": "us-south", "name": "The US South", "scope": "us-region | us-state | india-region | country",
    "lat": 32.5, "lon": -89.0, "wiki": "Southern United States cuisine",
    "context": "≤50 words",
    "typical": [ { "food": "Fried chicken, biscuits, sweet tea", "note": "≤15 words" } ],
    "gaps": [ { "nutrient": "potassium", "finding": "≤35 words with the number", "evidence": "...", "refs": [] } ],
    "strengths": [ { "nutrient": "...", "finding": "...", "refs": [] } ],
    "complements": [ { "nutrient": "potassium", "foods": ["usda:..."], "why": "≤25 words, familiar local foods first" } ],
    "refs": [] } ],
  "complementFoods": [ { "food": "usda:....", "label": "Brazil nuts", "portion": { "grams": 28, "label": "1 oz, about 6 nuts" },
      "tags": ["budget", "no-cook", "vegan", "south-asian", "southern-us"] } ],
  "refs": [] }
```
Only claim a regional gap if a source measures it for that region (e.g. CDC State Indicator Report
on Fruits and Vegetables by state; NHANES by US Census region; USGS soil selenium maps; USDA ERS;
NFHS-5 / CNNS / ICMR-INDIAB for Indian states; Passarelli 2024 for countries). If the only data is
national, say "national data; no regional breakdown found". The owner's Texas–selenium example was
invented; check what is actually known (US soil selenium is generally adequate-to-high in the Great
Plains, lower in the Pacific Northwest and Northeast, but US intakes are generally adequate because
the food supply mixes regions).

## File 2 — `src/atlas/data/minimum.json` (queen Minimum)
Ingredient templates that a solver (the king's script) fills with gram amounts to hit every target.
```json
{ "profiles": [ { "id": "strength-man-omnivore", "label": "Man, 75 kg, lifting 4×/week, eats everything",
      "sex": "male", "age": 30, "weightKg": 75, "heightCm": 176, "pattern": "omnivore",
      "prototypes": [ { "id": "strength", "sessions": 4, "minutes": 60, "intensity": "vigorous" } ] } ],
  "templates": [ { "id": "oats-bowl", "slot": "breakfast | lunch | dinner", "name": "...", "cuisine": "...",
      "diet": "vegan | vegetarian | eggetarian | pescatarian | omnivore",
      "components": [ { "food": "usda:...", "as": "rolled oats", "min": 40, "max": 100 } ],
      "method": "≤40 words: how to make it", "keeps": "≤15 words" } ],
  "sections": [ /* shared section objects: why the same three meals can work, what monotony costs
                   (variety, microbiome, boredom, contaminant spread), when to rotate */ ],
  "refs": [] }
```
Profiles: strength-man-omnivore, strength-woman-vegetarian (South Asian kitchen), strength-woman-vegan.
Templates: at least 4 per slot per diet, each with 4–9 components and realistic min/max grams, built
so that a breakfast + lunch + dinner can plausibly cover protein (1.6–2.0 g/kg), fibre, and every
micronutrient RDA (iron, calcium, zinc, magnesium, potassium, folate, B12, vitamin C, A, D (fortified
or sun), K, choline, omega-3). Include fortified foods where they are the honest route (fortified soy
milk for vegans; B12 and vitamin D).

## File 3 — `src/atlas/data/timing.json` (queen Timing)
```json
{ "sections": [ /* snacking: are we designed to snack; meal frequency and metabolism; protein spread
   across meals for muscle; is breakfast the biggest meal; spacing lunch and dinner; late eating and
   sleep; the last-bite-before-bed rule; sugar timing and the next-day crash; what the first food of
   the day does; ice cream before bed; two meals vs six: who does well on which */ ],
  "ayurveda": [ { "id": "...", "claim": "≤25 words: what Ayurveda says", "science": "≤50 words",
      "verdict": "supported | partly | untested | unsupported", "refs": [] } ],
  "ayurvedaIntro": "≤80 words: what Ayurveda is, that doshas/prakriti are not a validated scientific construct, and why some intuitions line up with modern findings",
  "refs": [] }
```

## File 4 — `src/atlas/data/table.json` (queen Table)
```json
{ "digestion": [ { "step": 1, "place": "Seeing and smelling food (cephalic phase)", "text": "≤60 words", "timing": "≤15 words", "refs": [] } ],
  "sections": [ /* chewing and fullness hormones; the ~20-minute satiety lag (check it); how full to
   feel; how variable fullness is between people; water with meals (preloading), how much water;
   tea and coffee with meals (iron, caffeine timing); fruit after meals; food temperature; eating
   speed; eating with screens, videos, social media, alone vs with others; does understanding
   digestion help people eat better */ ],
  "eatingOut": [ { "id": "acai-bowl", "name": "The açaí or smoothie bowl", "profile": "≤40 words: what it usually carries",
      "watch": "≤30 words", "doThis": "≤30 words", "numbers": [], "refs": [] } ],
  "refs": [] }
```
eatingOut must include: açaí/smoothie bowl, the big chain sit-down meal (large portions), dessert
after dinner out, bakery and coffee-shop treats, fast food, buffet, South Asian restaurant thali or
biryani, street food. Use menu-labelling and portion-size research (Rolls; not Wansink).

## File 5 — `src/atlas/data/treats.json` (queen Treats)
```json
{ "sections": [ /* does a treat make you feel good (the "sugar rush" evidence; comfort food and mood);
   ultra-processed and hyper-palatable foods (Hall 2019); how often to indulge (honest: no evidence-based
   number); treats and strength goals; what abs actually take (with ED safety); principles for a treat
   (timing, with a meal, portion, share it); restriction and rebound (dietary restraint research,
   the Minnesota starvation experiment) */ ],
  "rooms": [ { "id": "havent-had-it", "trigger": "You pass the bakery you loved as a kid",
      "thought": "I haven't had this in so long.", "trap": "≤25 words: the thinking pattern, named",
      "evidence": "≤50 words", "reframe": "≤35 words", "experiment": "≤40 words: try this and rate how you feel 24 h later",
      "choices": [ { "label": "Buy it and eat it walking", "outcome": "≤40 words, honest, no shaming" },
                   { "label": "...", "outcome": "..." }, { "label": "...", "outcome": "..." } ],
      "refs": [] } ],
  "nostalgia": [ { "snack": "Goldfish crackers", "why": "≤30 words: why it pulls at us", "doThis": "≤30 words" } ],
  "refs": [] }
```
Rooms (10–12): "I haven't had this in so long", "I should try something new", "I'm earning, I should
spend it", "I earned it after the gym" (licensing), "It's a special occasion" (every week),
"I've already blown it today" (what-the-hell effect), "Just one bite", "I'll start Monday",
"The after-dinner sweet habit" (owner's example: missing the fruit, wanting the sweet feeling),
"Everyone else is having it", "I'm bored / stressed", "Late-night ice cream". Each choice outcome
honest; at least one choice per room is "have it, mindfully" with a positive framing.

## File 6 — `src/atlas/data/models.json` (queen Models)
```json
{ "intro": "≤90 words: the reader's objection, stated fairly, and our answer",
  "sections": [ /* what is shared between human bodies and what varies (and by how much);
   why averages still help individuals; personalised responses (PREDICT, Zeevi 2015) and their limits;
   the uniqueness / optimism bias ("I'm not like other people"); N-of-1 trials and self-experiments;
   how to run a fair test on yourself (one change, two weeks, rate how you feel, write it down) */ ],
  "cases": [ { "id": "minnesota-starvation", "name": "The Minnesota Starvation Experiment", "year": "1944–45",
      "who": "≤20 words", "what": "≤60 words", "shows": "≤40 words", "caveat": "≤30 words",
      "kind": "experiment | case-report | cohort | trial", "wiki": "Minnesota Starvation Experiment", "refs": [] } ],
  "experiments": [ { "id": "fruit-after-dinner", "title": "Fruit instead of the after-dinner sweet",
      "change": "≤30 words", "measure": ["energy on waking", "sleep", "craving at 9 pm", "satisfaction"],
      "why": "≤35 words", "refs": [] } ],
  "refs": [] }
```
Cases must be real and documented (published case reports, named trials, well-documented
experiments), each with what it does and does not show. Experiments: 8–10 safe self-tests.
