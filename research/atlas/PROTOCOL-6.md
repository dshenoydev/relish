# Nutrient Atlas — protocol, part 6: mythbusters, hunger and fasting, schedules

`PROTOCOL.md` and `PROTOCOL-4.md` still bind: fetch before you cite; `authors` + `expertise` on every
ref; omit empty keys; voice ("your older sister, the one who reads"); banned words (no clean / cheat /
detox / guilt-free / toxins as marketing); do-not-cite list (`research/00-king/do-not-cite.json`).
Refs live in a top-level `refs` array (`id, title, authors, expertise, year, type, url`; `type` one of
guideline, fact-sheet, meta-analysis, review, rct, cohort, case-report, survey, mechanism, database,
book, encyclopedia, news). The shared **section** object and the owner's core message are in
`PROTOCOL-4.md` (lines 9–28): every body is different; other bodies are still good models; hand the
reader a safe two-week self-test that rates how they *feel*. ED safety: anything about restriction,
skipping, fasting or leanness carries a refer-out line (ANAD 1-888-375-7767 or a clinician).
If a claim cannot be verified, drop it or mark it `UNRESOLVED`; never invent a number.

## File 7 — `src/atlas/data/myths.json` (queen Myths)
Mythbusters across all of history and the feed: ancient and folk (humours, "food combining",
"don't drink water with meals", "eat for your blood type", "carbs after 6 pm", "eggs raise
cholesterol", "fat makes you fat", "breakfast is the most important meal", "8 glasses a day",
"spinach is iron-rich" decimal myth, "MSG headaches", "microwaving kills nutrients", "sugar makes kids
hyper", "alkaline diet", "negative-calorie celery", "detox/juice cleanses", "lemon water in the
morning", "apple-cider vinegar", "sleepy-girl mocktail" (tart cherry + magnesium + soda), "cortisol
cocktail", "chlorophyll water", "seed oils are toxic", "raw milk", "bulletproof coffee", "oatzempic",
"protein max 30 g a meal", "eating late makes you fat", "ghee is poison / ghee is a superfood",
"turmeric cures", "haldi doodh", "jeera water melts fat", South Asian and global household myths).
Aim for **60–100 myths**, broad over deep, each honest about uncertainty; many will be "partly true".
```json
{ "intro": "≤80 words",
  "categories": [ { "id": "ancient|household|diet-culture|wellness-feed|supplement-adjacent|south-asian|kids|body", "label": "..." } ],
  "myths": [ {
    "id": "kebab", "claim": "the myth as people say it, ≤20 words", "category": "id",
    "origin": "≤40 words: where it came from (era, person, study, trend) — only if verified",
    "era": "e.g. 'ancient Greece', '1970s', 'TikTok 2023'",
    "verdict": "busted | mostly-false | partly-true | mostly-true | true | unsettled",
    "truth": "≤60 words: what the evidence says",
    "kernel": "≤30 words: the grain of truth, if any",
    "harm": "none | money | displaces-food | risky-for-some | dangerous",
    "who": "≤25 words: who should be careful (optional)",
    "evidence": "strong|moderate|weak|none", "refs": ["..."] } ],
  "refs": [] }
```
Rules: no mockery of the people who believe a myth or of cultural practice; the tone is "here is why
this made sense, and here is what we now know". Never recommend supplements (Relish is whole-food
only) — for magnesium/tart cherry say what food sources exist.

## File 8 — `src/atlas/data/hunger.json` (queen Hunger)
Fasting, hunger signals, overeating recovery and schedule personas, all practical.
```json
{ "intro": "≤80 words",
  "sections": [ section, ... ],            // 12–18, see topics below
  "scenarios": [ {
    "id": "kebab", "title": "e.g. 'Huge breakfast at 7, huge lunch at 12, not hungry at dinner'",
    "situation": "≤60 words", "options": [ { "label": "Skip dinner", "what": "≤50 words: what happens in the body and the next day", "whenFine": "≤30", "watch": "≤30" } ],
    "bestBet": "≤50 words", "math": "≤60 words: any honest arithmetic (energy balance over days, the protein-per-meal spread, gap length) with numbers only if sourced",
    "timeline": [ { "time": "07:00", "event": "..." } ],
    "refs": [] } ],                        // 6–10
  "personas": [ {
    "id": "flexible | long-commuter | shift | student | parent | ...", "name": "e.g. 'The flexible riser'",
    "day": "≤40 words", "challenges": ["..."],
    "schedule": [ { "time": "05:15", "what": "wake; ...", "food": "..." } ],
    "rules": [ { "rule": "≤20", "why": "≤35", "evidence": "...", "refs": [] } ],
    "packing": "≤50 words: what to pack, how (containers, cooler, no-fridge options, food safety 2-hour rule)",
    "refs": [] } ],                        // at least: flexible riser (wakes whenever, quick breakfast, out);
                                           // long commuter (up very early, ~2 h train each way, lunch AND
                                           // dinner at work from home-packed food); plus 3–4 more
  "refs": [] }
```
Section topics (each a section object): how often to fast, if at all (IF, TRE, 5:2, religious fasts
incl. Ramadan, Navratri, ekadashi, Lent — respectfully); what the trials show vs plain calorie
restriction; who should not fast (pregnancy, diabetes on meds, ED history, teens, underweight);
"not hungry — should I eat anyway?" (appetite loss causes; regularity; protein distribution; athletes;
older adults); "hungry — should I wait?" (hunger vs appetite vs boredom/stress, the hunger scale,
when waiting is fine vs counterproductive, rebound overeating); how full to feel at the end of a meal;
skipping a meal after a heavy one: compensation evidence (do people compensate the next meal/day —
energy-compensation studies), effects of skipping dinner vs breakfast, sleep and next-morning hunger;
shifting the schedule (eating the next breakfast earlier, spacing meals out) — is there real math;
meal regularity and metabolic health; the "overate because the food was great / new routine" case —
no guilt, what the body does over 24–72 h; the second-meal effect; night eating; ED red flags.
