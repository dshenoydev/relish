# Off the rails, round 3 (king brief, 2026-10-27)

## Why
Amit: real life goes off the rails. People forget to prep, the fridge spoils, they need something in ten minutes,
they eat out and don't know how full to get or where the protein and vegetables are, a week falls apart. Relish has
plenty of "how to do it right" articles and almost nothing on **recovery**: what to do when it went wrong, how to cope,
and how to get back on track without guilt or overcorrection. This round maps, exhaustively, everything that can go
wrong around food, and what the evidence says works for getting back.

Relish's stance: a missed plan is normal and expected, not a failure. The goal is the **next decent meal**, not
making up for the last one. Lapse ≠ relapse. No compensating (skipping meals, "earning" food, punishment workouts):
that is both ineffective and an eating-disorder risk, and any article that touches overeating must carry a one-line
ED check that links to `recovery-first`.

## Context every agent needs
- Relish: evidence-first, South Asian-first whole-foods nutrition library; voice "advice from your older sister, the
  one who reads". Repo: D:\Users\ashenoy00000\PycharmProjects\relish.
- Read first: `research/PROTOCOL.md` (raw-file format), `research/13-gap-sweep/KING-BRIEF.md` (last round's contract;
  same README format), and skim `src/articles/catalog.json` (slug, title, intents of the 99 existing articles) so you
  don't propose what exists. Already close to this round, and NOT to be re-proposed as-is (you may propose a sharper
  recovery-angle article next to them): `fridge-clock` (leftover times), `sunday-pot` (batch cooking),
  `first-time-cook`, `low-spoon-kitchen`, `snowed-in-pantry`, `desi-menu-decoder` (ordering Indian), `road-warrior`,
  `road-trip-packed`, `after-the-bad-day`, `after-the-diet`, `the-morning-after` (hangover), `vacation-mode`,
  `flu-season-kitchen`, `no-aunty-im-full`, `office-party-december`, `the-app-at-10pm`, `meals-for-a-busy-brain`.
- Hard rules: real sources only, fetched and read (else write UNRESOLVED); no supplements (say "vegetables", never
  "vegetable supplements"); no calorie counters or numbers, streaks, weight graphs, before/after; no
  clean/cheat/detox/guilt-free; do-not-cite Tian 2018 JPSP, Storhaug 2017, any Wansink paper, Gawash 2023 (see
  `research/00-king/do-not-cite.json`); no celebrity names; personas are internal composites (no names). Food-safety
  claims must come from USDA FSIS, FDA, CDC, FoodSafety.gov, FSSAI, or peer-reviewed microbiology, never blogs.
- Write ONLY inside your own folder under `research/14-off-the-rails/`. No edits elsewhere, no git commits.
- Agent cap: a queen spawns at most 3 workers, each with a self-sufficient brief (paste this file's path into it).
  If you can't spawn, do the worker briefs yourself, still one raw file each.

## Hierarchy
- **King** (main session): this brief; reads queen READMEs; decides the article catalog and lexicon; dispatches writers.
- **Queens** (4): own a domain, spawn ≤3 workers, write `research/14-off-the-rails/<queen>/README.md`.
- **Workers**: one raw file each in `research/14-off-the-rails/<queen>/raw/<slug>.md`, PROTOCOL format.

## What each queen README must contain (exact sections, so the king can merge them)
1. `## Summary` (5 sentences).
2. `## What goes wrong` : the exhaustive failure inventory for your domain, as a table
   `failure | how common / who (cited if possible) | the recovery move (1 line) | covered by (existing slug, proposed slug, or "gap")`.
   Aim for 30–60 rows. Breadth matters: this is the map Amit asked for.
3. `## New personas` table: `ID | persona | situation | why it's real (cited) | what's missing on Relish`. Prefixes:
   P-K kitchen, P-E eating out, P-D derailed days, P-C coping (these letters are unused so far).
4. `## Proposed new articles` table, one row each:
   `slug | title (≤6 words, sister voice) | kind (season/festival/vacation/stretch/work/life/goal/home/start) |
   months (1–12 list or "any") | personas | the context (the moment the reader is in) | the practical promise (1 line) |
   3–6 verified sources (title + URL)`. Each article is ONE recovery use case in its real context ("the dal smells
   off and guests are in an hour", "airport, 9 pm, only a Hudson News"). Propose 8–14. Practical > theoretical.
5. `## Search lexicon`: a fenced JSON block,
   `{ "<topic>": { "phrases": [...], "words": [...], "articles": ["proposed-or-existing-slug", ...] } }`, best article
   first. 20+ phrases per proposed article, lowercase: how a stressed person types it ("forgot to defrost chicken",
   "nothing in the fridge", "is this rice still ok", "ate too much at dinner", "fell off the wagon", "ruined my diet",
   "what to eat at the airport", "high protein at taco bell", "dal smells sour", "dahi khatta ho gaya", "kal ka khana"),
   including slang, typos, questions, Hinglish and other South Asian code-mixing, and short words typed alone.
6. `## Safety notes`: phrases that must route to safety-first content (ED signals such as "ate too much now i have to
   starve", "purge", "make up for it"; medical red flags such as food-poisoning danger signs; crisis language).
7. `## Sources` (all fetched).

## Queens
- **Queen K, kitchen fails** (`k-kitchen`): food that spoiled or might have (smell/mold rules by food: bread, cheese,
  paneer, dahi/yogurt, milk, cooked rice and Bacillus cereus, dal and curries, cut fruit, chutneys, eggs, meat and
  fish, sprouts), when in doubt rules, power outages and the 4-hour rule, freezer burn, forgot to defrost (safe
  quick-thaw methods), forgot to soak dal/chana/rajma (quick soak, pressure cooker, canned), no groceries/empty fridge
  meals, 10-minute and 5-ingredient emergency meals, pantry/freezer "insurance" lists, overbought produce rescue
  (wilting greens, soft tomatoes, overripe bananas), cooking disasters (burnt, oversalted, too spicy, watery, curdled),
  missing an ingredient (substitutions), broken appliance (no stove, no pressure cooker, just a kettle/microwave),
  grocery delivery failed, leftovers fatigue, food poisoning: what to eat after and when to see a doctor.
- **Queen E, eating out & on the go** (`e-eating-out`): how full to eat (hunger/fullness cues, eating rate and
  satiety, hara hachi bu evidence, "stop at satisfied"), portion sizes in US restaurants, finding protein and
  vegetables at: fast food and fast casual chains (generic, no brand endorsements needed but naming chains is fine),
  airports, gas stations and convenience stores, pharmacies, vending machines, hospital cafeterias, office catering,
  buffets, Indian/Chinese/Mexican/Thai/Italian restaurants, food courts, bars and pubs, hotel breakfasts, conferences,
  friends' dinners, Indian weddings and parties, college dining halls; menu reading (cooking words), delivery apps,
  drinks, dessert, eating late, eating out with diabetes or a vegetarian/Jain diet; the meal after the big meal.
- **Queen D, derailed days and weeks** (`d-derailed`): the situations that knock routines over: deadline/overtime
  week, travel delays and cancelled flights, jet lag, sick (you, a kid, a parent), injury, unexpected guests, moving,
  money tight at month-end, holiday weeks and the week after, back from vacation, bad sleep night, period/PMS week,
  new baby, a family emergency or hospital stay, power cut or heat wave, kitchen renovation, Ramadan/Navratri fasts
  that collide with work, exam week, a long commute day, kids' activities evenings, weekend that went sideways,
  hosting stress. For each: the minimum viable eating plan and how to restart the routine.
- **Queen C, coping and getting back** (`c-coping`): the psychology of recovery: lapse vs relapse (Marlatt),
  abstinence-violation effect, all-or-nothing thinking, disinhibition after a "blown" diet (Herman & Polivy restraint
  research), self-compassion and eating (Adams & Leary 2007 and later replications), shame vs guilt, implementation
  intentions and if-then fallback plans (Gollwitzer; meta-analyses), habit formation and disruption (Lally 2010; habit
  discontinuity), fresh-start effect (Dai, Milkman, Riis), decision fatigue (and its replication problems; say so),
  planning fallacy, "minimum viable" routines, compensation and its ED risk, overeating episodes vs binge eating
  disorder (where the line is and when to get help), weight-cycling worries, getting back after weeks or months off,
  coping when family/partners derail the plan, using AI coaches without spiralling. Check every psychology finding for
  replication status and retractions; say plainly when an effect is contested.

## Final report from each queen to the king
15 lines: counts (failure rows, personas, articles, lexicon phrases), the 5 most important gaps, file list.
