P-Z6
  "kind": "season | festival | vacation | stretch | work | life | goal | home | start",
  "season": "winter | spring | summer | fall | any",
  "months": [11, 12, 1, 2],
  "when": "Nov–Feb in Boston",
  "personas": ["P-L14", "P-W2"],
  "intents": ["it gets dark so early", "winter blues", "vitamin d", "8–15 phrases a person would type"],
  "tags": ["sleep", "vitamin-d"],
  "sensitive": false,
  "motif": "snow | leaves | petals | sun | diyas | stars | rain | confetti | none",
  "art": "art key (table below)",
  "minutes": 3,
  "sections": [
    { "title": "Short section title", "steps": [
      { "text": "≤ 30 words, the sister's voice.", "cue": "🌙 4:12 pm",
        "fact": { "claim": "Plain paraphrase of what the source says.", "src": "refId" } }
    ] }
  ],
  "checkpoint": { "type": "quiz", "title": "…", "items": [ { "q": "…", "options": ["a","b","c"], "answer": 0, "why": "…", "src": "refId" } ] },
  "takeaway": {
    "title": "Your winter card",
    "checklist": ["5–8 concrete actions"],
    "shop": ["optional whole-food items, plain names"],
    "calendar": [ { "title": "Lunch walk in daylight", "time": "12:30", "minutes": 20, "repeat": "weekdays | daily | weekly | once", "count": 20, "note": "why" } ],
    "prompt": "AI-coach prompt (ends with an instruction so the reader can press Enter; no personal numbers)"
  },
  "careLine": "Specific: when to see a doctor / RD / other service.",
  "related": ["other-slug"],
  "refs": { "refId": { "title": "Exact source title", "url": "https://…" } }
}
```
Swipe checkpoint: `{ "type": "swipe", "title": "…", "items": [ { "claim": "…", "verdict": true | false | "kind of", "why": "…", "src": "refId" } ] }`.

## Content rules (checked by `scripts/articles/check-articles.mjs`)
- Every factual sentence carries a `fact` with a `src` that is a key in `refs`. Every ref was fetched and read by its
  writer, or appears in a Sources list in `research/12-personas/raw/*.md` or in the refs of `src/atlas/data/*.json`.
- No supplements recommended, no calorie numbers or targets, no weight-loss promises, no clean/cheat/detox/guilt-free,
  no celebrity names (humour by register only), no fake people or quotes. Do-not-cite list applies.
- 2–3 sections × 3–5 steps; a checkpoint of 2–3 quiz items or 4–6 swipe cards; a 5–8 item checklist.
- Every persona ID in `research/12-personas/README.md` appears in at least one article.

## Catalog (56 articles)
`*` = new Gemini art to make; other art keys reuse `public/story/`.

| Writer | Slug | Title | Kind / months | Motif | Art | Personas |
|---|---|---|---|---|---|---|
| A | winter-dark-at-4 | Dark at 4:12 | season 11–2 | snow | *a-winter-window | P-L14 P-W2 P-W3 P-L11 P-F6 |
| A | new-year-not-new-you | Not a new you. A fed you. | stretch 1 | confetti | *a-new-year | P-G1 P-G13 P-F3 |
| A | the-long-grey | The long grey stretch | stretch 2–3 (incl. spring-forward) | rain | *a-long-grey | P-W1 P-W2 P-W3 P-W6 |
| A | snowed-in-pantry | Snowed in, still fed | season 12–3 | snow | *a-blizzard-pantry | P-H1 P-H4 P-L11 P-L12 |
| A | marathon-monday | Fuel the long run | season 1–4 | sun | *a-marathon | P-G3 P-L8 P-G2 |
| A | finals-season | Finals week, fed | stretch 4,5,12 | stars | *a-finals | P-L2 P-H2 P-W6 |
| A | farmers-market-season | Market days | season 6–10 | sun | *a-farmers-market | P-H4 P-W6 P-H1 |
| A | cookout-season | Cookout rules | season 6–8 | sun | *a-cookout | P-L11 P-W5 P-H1 |
| B | move-in-day | First kitchen energy | season 8–9 | leaves | *a-move-in | P-H2 P-L2 P-W6 P-L14 |
| B | back-to-school-lunches | Tiffin, not shame | season 8–9 | leaves | *a-tiffin | P-L6 P-H3 P-L13 P-L1 |
| B | flu-season-kitchen | Sick-day kitchen | season 10–3 | leaves | *a-rasam | P-L11 P-L12 P-H1 P-H11 |
| B | halloween-candy | Candy is not a crime | festival 10 | leaves | scene-treats | P-L6 P-H3 |
| B | festival-season | Pujo to Diwali | festival 10–11 | diyas | *a-diwali | P-H1 P-G7 P-H8 P-H10 |
| B | thanksgiving-plate | Thanksgiving, desi edition | festival 11 | leaves | *a-thanksgiving | P-H9 P-G13 P-G12 P-H1 |
| B | office-party-december | Party season survival | stretch 12 | stars | *a-office-party | P-W1 P-W4 P-W9 P-W8 |
| B | wedding-season | Shaadi season | festival 11–2, 5–7 | diyas | *a-wedding | P-H8 P-G1 P-G12 |
| C | fasting-season | Vrat, done kindly | festival 3–4, 9–10 | diyas | *a-vrat | P-H7 P-H5 P-G7 |
| C | ramadan-nights | Suhoor to iftar | festival 1–3 (moves yearly) | stars | *a-ramadan | P-H6 P-G7 P-W11 |
| C | spring-new-years | Colour, harvest, new year | festival 3–4 | petals | *a-holi | P-H10 P-H9 |
| C | sankranti-season | Til, gur, kites | festival 1 | sun | *a-sankranti | P-H10 P-L9 |
| C | onam-and-ganesh | The banana-leaf lesson | festival 8–9 | petals | *a-sadya | P-H10 P-H1 |
| C | vacation-mode | Out of office, still fed | vacation 6–8, 12 | sun | *a-vacation | P-F3 P-G13 P-W4 |
| C | visiting-family-in-india | Going home for a month | vacation 6–8, 12–1 | sun | *a-india-trip | P-L14 P-H3 P-F5 |
| D | meeting-day-plate | Back-to-back, still sharp | work any | none | scene-timing | P-W1 P-W2 |
| D | night-shift-plate | Night shift, fed right | work any | stars | *a-night-shift | P-W5 |
| D | wfh-kitchen | Ten steps from the fridge | work any | none | scene-shop | P-W3 |
| D | road-warrior | Hotel breakfast, client dinner | work any | none | scene-coach | P-W4 |
| D | team-food | Team food for everyone | work any | confetti | scene-meals | P-W7 P-W8 P-W9 P-W11 |
| D | screen-at-23 | The number is 23 | goal any | none | scene-gaps | P-W10 P-L10 P-G6 |
| E | lose-fat-keep-your-mind | Lose fat, keep your mind | goal any | none | scene-hunger | P-G1 P-G13 |
| E | vegetarian-muscle | Muscle, no meat required | goal any | none | char-carrot | P-G2 |
| E | glp1-companion | On a GLP-1? Eat like this | goal any | none | scene-meals | P-G4 P-G5 |
| E | prediabetes-first-steps | Prediabetes: the first 90 days | goal any | none | scene-timing | P-G6 |
| E | diabetes-family-kitchen | Diabetes at the family table | goal any | none | scene-meals | P-G7 P-G15 |
| E | heart-in-a-desi-kitchen | Your heart, desi kitchen | goal any | none | scene-pairing | P-G8 P-L10 |
| E | gut-trouble | When your gut has opinions | goal any | none | char-dal | P-G9 |
| E | fatty-liver | Your liver on 5 and 10 | goal any | none | scene-gaps | P-G10 |
| E | thyroid-myths | "My thyroid is broken" | goal any | none | scene-myths | P-G11 |
| E | recovery-first | Recovery comes first | goal any (sensitive) | none | scene-finale | P-G12 |
| E | longevity-without-hype | Longevity, minus the hype | goal any | none | scene-coach | P-G16 |
| E | pcos-without-panic | PCOS without panic | goal any | none | scene-hunger | P-L7 P-G14 |
| F | one-pot-three-plates | One pot, three plates | home any | none | scene-meals | P-H1 P-L12 P-G7 |
| F | budget-desi-week | A desi week on a budget | home any | none | scene-shop | P-H4 |
| F | vegetarian-and-jain-gaps | Vegetarian, done right | home any | none | scene-gaps | P-H5 P-L1 |
| F | grandma-was-right | What grandma got right | home any | none | scene-pairing | P-H11 |
| F | forward-checker | Before you forward that | home any | none | scene-myths | P-H12 P-F2 |
| F | in-laws-kitchen | Learning the in-laws' kitchen | home any | none | char-mango | P-H9 P-F9 |
| F | many-kitchens | One subcontinent, many plates | home any | none | scene-meals | P-H10 |
| F | ask-ai-better | Ask the bot, but better | start any | none | scene-coach | P-F4 P-F1 P-F2 P-F3 P-F6 P-F7 P-F8 |
| G | teen-fuel | Growing like a weed | life any (sensitive) | none | char-lemon | P-L1 P-L13 |
| G | expecting | Eating for the two of you | life any (sensitive) | none | scene-gaps | P-L3 P-L4 |
| G | fourth-trimester | The fourth trimester | life any (sensitive) | none | scene-meals | P-L5 |
| G | toddler-table | The tiny critic | life any (sensitive) | none | char-mango | P-L6 |
| G | menopause-bones | Menopause, bones and you | life any | none | scene-pairing | P-L9 |
| G | strong-at-65 | Strong at 65 | life any | none | char-carrot | P-L11 |
| G | feeding-a-parent | Feeding the people who fed you | life any | none | scene-meals | P-L12 P-G15 P-F5 |

Partner personas (P-P*) are served by the library itself (QR-friendly printables), not by individual articles.

## Art plan
- About 24 new Gemini images (`*` above), same mixed print styles as the story, saved white-keyed to alpha WebP in
  `public/articles/`. Manifest `src/articles/art.js`; nothing renders until `ready: true`.
- Six Flow clips for the four seasons plus Diwali and Ramadan, shown in the library's year ribbon and on those articles.

## Ownership
Diya owns the voice and the community block text; Amit operates. Before production: Diya confirms the weight-loss
line and supplies the consultation booking link (`community.json → diya.cta.href`).

## Round 2 catalog (gap sweep, 2026-10-24): 43 articles
From `research/13-gap-sweep/` (king brief + queens A aesthetics, U practical, S situations, Q language). Proposals
and their verified sources are in each queen README ("Proposed new articles"); personas P-A*, P-U*, P-S* are in the
same READMEs. Folded: `sleep-and-your-face` into `photo-day-calm`; Queen Q's `glow-not-gora` into `skin-and-food`
(the "no food lightens skin" section); breakup glow-ups into `glow-up-without-the-crash`.
Appearance rule for every article here: looking good is welcome and is a side effect of eating well, sleeping,
moving and feeling good; never promise a look, never show a scale, route ED signals to `recovery-first`.

| Writer | Slug | Title | Kind / months | Motif | Art | Personas |
|---|---|---|---|---|---|---|
| H | look-good-side-effect | The glow is a side effect | goal any | confetti | *a-glow | P-A08 P-A10 P-A14 |
| H | get-lean-without-losing-it | Toned is just muscle, showing | goal 1,4,5,9 | none | *a-lift | P-A01 P-A03 P-A08 |
| H | belly-fat-truth | Crunches won't move your belly | goal any | none | scene-myths | P-A17 P-A06 |
| H | recomp-for-real | Skinny-fat? Lift, eat dal | goal 1,2,9,10 | none | char-carrot | P-A06 P-A02 |
| H | gain-weight-the-right-way | Gaining, gently and for real | goal any | none | scene-meals | P-A07 P-A05 |
| H | skin-and-food | Your skin and your plate | goal any | petals | *a-skin | P-A15 P-A11 |
| H | hair-fall-and-food | Hair fall: check, then eat | life any | none | scene-gaps | P-A16 |
| I | gym-beginner-plate | Your first ninety gym days | start 1,9 | none | *a-lift | P-A01 P-A02 |
| I | women-who-lift | Lift heavy, skip the comments | goal any | none | char-carrot | P-A03 |
| I | never-big-enough | Big enough is a feeling | goal any (sensitive) | none | scene-finale | P-A04 P-A05 |
| I | glow-up-without-the-crash | Glow up, skip the spiral | life 1,5,6 | confetti | *a-glow | P-A08 |
| I | photo-day-calm | Two weeks before the photos | season 4,5,10,11,12 | stars | a-wedding | P-A09 P-A10 P-A14 |
| I | aunty-comments | When aunty mentions your body | home 10,11,12,1 (sensitive) | diyas | a-diwali | P-A12 P-A11 |
| I | rest-day-is-training | Rest days count too | life any (sensitive) | none | scene-timing | P-A13 |
| J | sunday-pot | Cook Sunday, eat till Wednesday | home any | none | *a-sunday-pot | P-U01 P-U02 |
| J | fridge-clock | How long is the dal good? | home any | none | a-blizzard-pantry | P-U02 P-U06 |
| J | read-the-back | Read the back of the packet | start any | none | scene-shop | P-U03 P-U05 |
| J | cart-not-aisle | Order groceries, skip the aisle | home any | none | scene-shop | P-U04 |
| J | desi-menu-decoder | Ordering desi, the smart way | life any | none | *a-desi-menu | P-U07 P-U10 |
| J | the-app-at-10pm | The app at 10 p.m. | home any | stars | a-night-shift | P-U08 |
| J | no-aunty-im-full | No, aunty, I'm full | life any | diyas | a-wedding | P-U09 |
| K | road-trip-packed | Road trip, packed right | vacation 5,6,7,8,11,12 | sun | a-vacation | P-U11 |
| K | chai-and-coffee-math | How much chai is fine | work any | none | *a-chai | P-U13 |
| K | after-dinner-meetha | That after-dinner meetha craving | life any | stars | scene-treats | P-U14 |
| K | the-morning-after | The morning after, honestly | life 1,5,6,7,12 | none | a-office-party | P-U15 |
| K | gluten-free-desi-kitchen | Gluten-free, still very desi | home any | none | a-sadya | P-U16 |
| K | keep-your-dahi | Lactose-light, not dairy-free | home any | none | char-dal | P-U17 |
| K | water-without-the-math | Water, minus the eight glasses | season 5,6,7,8,9 | sun | a-cookout | P-U13 |
| L | after-the-bad-day | When stress wants the snacks | work any | rain | a-long-grey | P-S02 |
| L | meals-for-a-busy-brain | Meals for the ADHD brain | life any | none | a-finals | P-S01 |
| L | when-grief-takes-appetite | Eating when you're grieving | life any | none | a-rasam | P-S04 |
| L | eating-alone-after | When the table empties | life any | rain | a-winter-window | P-S04 P-S05 |
| L | low-spoon-kitchen | Cooking on a low-spoon day | home any | none | *a-low-spoon | P-S03 P-S08 P-S09 |
| L | too-hot-to-cook | Too hot to cook, still fed | season 6,7,8,9 | sun | a-cookout | P-S10 |
| L | first-time-cook | You can cook. Really. | start any | none | a-move-in | P-S05 |
| M | new-country-plate | New country, home plate | start 1,8,9 | leaves | *a-new-country | P-S06 P-S07 |
| M | snack-duty | Snack duty, minus the sugar | season 4,5,6,9,10 | sun | a-tiffin | P-S12 |
| M | first-year-retired | The first retired year | life any | leaves | a-farmers-market | P-S11 |
| M | quit-smoking-kitchen | You quit. Now you're hungry. | start any | none | scene-hunger | P-S14 |
| M | dry-month-plate | A month off the drinks | season 1,10 | confetti | a-new-year | P-S15 |
| M | his-plate-too | Trying for a baby: his plate | life any | none | scene-pairing | P-S16 |
| M | after-the-diet | Stopping the diet, gently | start 1,6,9 | none | scene-finale | P-S17 |
| M | new-pill-new-appetite | New medicine, new appetite | life any | none | scene-gaps | P-S18 P-S01 |

## Round 3 catalog (off the rails, 2026-10-27): 47 articles
From `research/14-off-the-rails/` (king brief + queens K kitchen fails, E eating out, D derailed days, C coping).
Proposals, contexts and verified sources are in each queen README ("Proposed new articles"); the exhaustive failure
maps are in each README's "What goes wrong"; personas P-K*, P-E*, P-D-*, P-C* are in the same READMEs. Every article
here is kind `rescue` (library shelf "When it goes off the rails"). Merged: D `lights-out-fridge` into
`power-cut-fridge`; D `no-stove-weeks` into `microwave-only-week`; D `stomach-bug-day-two` into
`the-day-after-bad-food`; D `stranded-at-gate-22` into `stranded-at-the-gate`; D `icu-waiting-room-food` into
`the-waiting-room-meal`; C `no-burn-it-off` into `the-day-after-the-feast`. New from the king: `back-on-track`
(the hub) and `find-the-protein` (the universal 30-second scan of any menu or counter).
Recovery rule for every article here: a missed plan is normal; the goal is the next decent meal, never making up
for the last one; no compensating (skipped meals, "earning" food, punishment workouts); overeating pieces carry the
one-line ED check linking `recovery-first`.

| Writer | Slug | Title | Kind / months | Motif | Art | Personas |
|---|---|---|---|---|---|---|
| N | dal-smells-off | Smells off? Make the call | rescue any | none | *r-fridge | P-K01 P-K02 |
| N | mold-trim-or-toss | Mold on the paneer? Read this | rescue any | none | r-fridge | P-K02 |
| N | power-cut-fridge | Power's out. Save the fridge | rescue 1,2,6,7,8,9,12 | none | *r-outage | P-K03 P-D-08 |
| N | forgot-to-defrost | The chicken is still frozen | rescue any | none | scene-timing | P-K04 |
| N | forgot-to-soak | Forgot to soak? Still dal | rescue 10,11,12,1,2,3 | none | scene-meals | P-K04 P-K05 |
| N | nothing-in-the-fridge | Fridge empty, dinner anyway | rescue any | none | a-blizzard-pantry | P-K05 P-K06 P-K04 |
| N | the-day-after-bad-food | Stomach bug? Sip, rest, watch | rescue any | none | a-rasam | P-K13 P-K10 P-D-04 |
| O | microwave-only-week | Stove's dead. Microwave works | rescue any | none | a-move-in | P-K07 P-D-08 |
| O | too-much-namak | Too salty or too spicy? | rescue any | none | *r-rescue-pot | P-K08 |
| O | rescue-the-gravy | Split, watery, burnt: rescued | rescue any | none | r-rescue-pot | P-K09 |
| O | swap-it-in | No dahi? Swap it in | rescue any | none | scene-pairing | P-K09 P-K05 |
| O | save-the-sabzi | Your vegetable drawer, rescued | rescue 6,7,8,9,11 | leaves | a-farmers-market | P-K11 |
| O | kal-ka-khana-remix | Same dal, new dinner | rescue any | none | a-sunday-pot | P-K12 |
| O | last-week-of-the-month | Five days till payday | rescue any | none | scene-meals | P-D-09 |
| P | the-day-after-the-feast | The morning after the feast | rescue 1,10,11,12 | diyas | *r-feast-morning | P-E01 P-E10 P-C2 |
| P | half-in-the-box | Half goes in the box | rescue any | none | a-desi-menu | P-E09 |
| P | full-enough | Full enough, not stuffed | rescue any | none | scene-finale | P-E09 P-E10 |
| P | the-11pm-shaadi-plate | Dinner's at eleven. Now what? | rescue 11,12,1,2,4,5 | stars | a-wedding | P-E01 P-E07 |
| P | after-the-buffet | You went back four times | rescue any | none | *r-buffet | P-E12 |
| P | the-walk-after | Sugar spiked? Take the walk | rescue any | leaves | scene-timing | P-E07 |
| P | drinks-first | Drinks first, then everything | rescue any | confetti | a-office-party | P-E11 |
| Q | find-the-protein | Find the protein, then a plant | rescue any | none | a-desi-menu | P-E06 P-E13 P-E05 |
| Q | jain-at-the-work-dinner | Jain at the work dinner | rescue any | none | scene-pairing | P-E08 |
| Q | stranded-at-the-gate | Airport, 9 p.m., newsstand only | rescue 6,7,8,11,12 | stars | *r-gate | P-E02 P-E13 P-D-07 |
| Q | the-waiting-room-meal | Eating in the hospital corridor | rescue any | none | a-night-shift | P-E03 P-D-06 |
| Q | gas-station-dinner | Gas station, kids starving | rescue 5,6,7,8,11,12 | sun | *r-gas-station | P-E04 |
| Q | the-go-bag | The bag that saves dinner | rescue any | none | a-tiffin | P-E02 P-E03 P-E04 |
| Q | free-food-at-work | Sandwiches and cookies again | rescue any | none | a-office-party | P-E05 |
| R | crunch-week-three-night-pot | Deadline Friday, dinner tonight | rescue any | none | a-finals | P-D-01 |
| R | the-car-is-the-kitchen | Dinner in the parking lot | rescue 1,2,3,4,5,9,10,11 | leaves | a-tiffin | P-D-02 |
| R | mehmaan-aa-gaye | Guests at the door, now | rescue 10,11,12 | diyas | a-diwali | P-D-03 |
| R | the-first-ordinary-morning | The first ordinary morning | rescue 1,5,9,11,12 | none | a-winter-window | P-D-11 |
| R | after-a-bad-night | Slept four hours. Now what? | rescue any | stars | a-chai | P-D-01 P-D-05 P-D-12 |
| R | feed-the-feeder | Who feeds the new parent? | rescue any (sensitive) | none | scene-meals | P-D-05 |
| R | period-week-plate | Period week, warm and iron-rich | rescue any | none | a-rasam | P-D-12 |
| R | fasting-through-the-workday | Fasting with a 2 pm meeting | rescue 2,3,4,9,10,11 | stars | a-vrat | P-D-10 |
| S | back-on-track | Off the rails? Start here | rescue any | none | *r-back-on-track | P-C1 P-C3 P-C7 |
| S | one-slip-not-the-day | One slip isn't the day | rescue any | none | *r-slip | P-C1 P-C8 |
| S | dont-wait-for-monday | Don't wait for Monday | rescue 1,11 | none | a-new-year | P-C1 P-C8 |
| S | is-this-binge-eating | Is this binge eating? | rescue any (sensitive) | none | scene-finale | P-C2 |
| S | three-months-later | Three months off, now what | rescue any | none | scene-gaps | P-C3 P-C4 |
| S | the-voice-after-dessert | The voice after dessert | rescue any (sensitive) | none | scene-finale | P-C1 P-C5 |
| T | he-brought-home-mithai | He brought home mithai again | rescue 10,11 | diyas | a-diwali | P-C5 |
| T | plan-died-monday | The plan died on Monday | rescue any | none | a-sunday-pot | P-C7 |
| T | one-missed-day | You missed a day. Fine | rescue any | none | a-new-year | P-C3 P-C7 |
| T | new-city-new-kitchen | New city, takeaway month | rescue 8,9 | leaves | a-move-in | P-C9 |
| T | the-11pm-reset-plan | Skip the 11 p.m. reset | rescue any | none | scene-gaps | P-C6 |

## Round 4 catalog (your world, 2026-10-28): 88 articles
From `research/17-audiences/` (queens: j journeys, g genes and geography, m drugs and food, s sleep/unknowns/funding,
f fitness, q side quests and sleep, c cooking life, x meta and mindset, o ordering out). Proposals, claims and
verified sources are in each queen README ("Proposed articles"); personas P-X* (fitness), P-Y* (cooking), P-Z* (side
quests and sleep) are in those READMEs. Merged: x `sleep-is-on-the-menu` into s `sleep-more-eat-less`; f
`the-thirty-gram-myth` into x `protein-spread-or-total`. New from the king: `how-we-know` (science hub: how Relish
decides what's true, rule then special case), `party-food-made-at-home` and `five-minute-protein-shelf` (from the f
"Make it at home" and pantry tables). New kinds: `science` (How it works), `train` (Train), `quest` (Side quests),
`sleep` (Sleep), `cook` (Kitchen life), `mind` (Mindset). Every article is written in the big-read format from the
start (beats, mark, skim; `docs/articles-reading.md`). Science pieces end with a "How we know" section and label any
speculation "Hypothesis:"; every piece states the general rule first, then who it bends for. Writer O2 (ordering
out) is added once research/17-audiences/o-order-out lands.

| Writer | Slug | Title | Kind / months | Motif | Art | Personas |
|---|---|---|---|---|---|---|
| U | journey-of-an-apple | One apple, mouth to colon | science any | none | scene-pairing | P-F2 P-G16 |
| U | journey-of-caffeine | Where your coffee goes, hourly | science any | none | a-chai | P-F2 P-W2 |
| U | journey-of-a-cola | A can of cola, molecule by molecule | science any | none | scene-treats | P-F2 P-L2 |
| U | journey-of-alcohol | Alcohol's two-step liver trip | science any | none | scene-treats | P-F2 P-G16 |
| U | journey-of-an-energy-drink | What's inside an energy drink | science any | none | scene-treats | P-F2 P-L2 |
| U | journey-of-ultra-processed-food | Ultra-processed, matrix to microbes | science any | none | scene-shop | P-F2 P-G16 |
| U | journey-of-dal-chawal | Dal-chawal, cooker to amino acids | science any | none | scene-meals | P-F2 P-H2 |
| V | milk-and-the-gradient | Milk, India and a gradient | science any | none | scene-pairing | P-F2 |
| V | the-amylase-mirage | The amylase mirage | science any | none | scene-myths | P-F2 P-G16 |
| V | vegetarian-fat-genes | Vegetarian fat genes | science any | none | scene-gaps | P-F2 |
| V | the-flush-is-a-signal | When alcohol makes you flush | science any | none | scene-treats | P-F2 |
| V | one-bean-one-gene | One bean, one gene | science any | none | scene-gaps | P-F2 |
| V | the-mthfr-industry | The MTHFR testing industry | science any | none | scene-myths | P-F2 P-G16 |
| V | your-dna-is-not-a-meal-plan | Your DNA is not dinner | science any | none | scene-myths | P-F2 P-G16 |
| W | metformin-or-the-walk | Metformin or the walk? Both | science any | none | scene-coach | P-G6 |
| W | portfolio-vs-statin | The Portfolio diet versus a statin | science any | none | scene-coach | P-G8 |
| W | pressure-pill-or-plate | Blood pressure: pill, plate, both | science any | none | scene-coach | P-G8 |
| W | weight-does-the-work | Gout, reflux, liver: weight helps | science any | none | scene-coach | P-G8 P-G6 |
| W | bones-drug-or-dairy | Broken once? Food isn't enough | science any | none | scene-coach | P-G16 |
| W | iron-food-or-tablet | Low iron: food, tablet, both | science any | none | scene-gaps | P-F2 |
| W | food-and-mood-careful | Can food treat depression? Carefully | science any | none | scene-coach | P-F2 |
| X | sleep-is-training | Sleep is part of the workout | train any | stars | a-lift | P-X3 P-X4 |
| X | sleep-more-eat-less | Sleep more, eat less? The trial | sleep any | stars | a-night-shift | P-Z6 P-W2 |
| X | move-today-sleep-tonight | Move today, sleep tonight | sleep any | stars | a-winter-window | P-Z6 |
| X | dahi-before-bed | Dahi before bed? What we know | train any | stars | a-rasam | P-X3 |
| X | deep-sleep-after-40 | Ageing muscle, deep sleep, protein | train any | stars | a-lift | P-X4 P-G16 |
| X | the-late-dinner-clock | Late dinner and your body clock | sleep any | stars | scene-timing | P-W2 |
| Y | unsolved-nutrition | Unsolved: what nutrition can't answer | science any | none | scene-gaps | P-F2 P-G16 |
| Y | who-paid-for-that-study | Who paid for that study? | science any | none | scene-myths | P-F2 |
| Y | rda-label-decoded | What your RDA really means | science any | none | scene-shop | P-F2 |
| Y | youre-not-the-average | You're not the average. Probably. | science any | none | scene-myths | P-F2 P-G16 |
| Y | run-a-fair-test | Run a fair test on yourself | science any | none | scene-coach | P-G16 |
| Y | surprises-from-the-lab | Surprises from the lab | science any | none | scene-myths | P-F2 |
| Y | how-we-know | How we decide what's true | science any | none | scene-coach | P-F2 P-G16 |
| Z | stronger-not-just-bigger | Stronger, not just bigger | train any | none | a-lift | P-X3 P-X4 P-X7 |
| Z | fuel-for-the-work | Carbs by the session | train any | none | a-marathon | P-X2 P-X6 |
| Z | fuel-inside-the-long-run | Mid-run fuel, desi edition | train 3,4,9,10 | none | a-marathon | P-X2 P-X5 |
| Z | tired-runner-check-iron | Tired runner? Check your iron | train any | none | a-marathon | P-X2 |
| Z | dal-chawal-full-set | Dal and rice: a complete set | train any | none | scene-pairing | P-X3 P-H2 |
| Z | gym-myths-checked | Yolks, soy, windows: checked | train any | none | a-lift | P-X7 P-X3 |
| Z | bulk-without-the-junk | Bulking, minus the junk | train any | none | a-lift | P-X7 P-X3 |
| AA | shaadi-season-still-training | Wedding season, still training | train 10,11,12,1,2 | confetti | a-wedding | P-X8 |
| AA | dorm-protein-no-stove | Dorm protein, no stove | train 8,9,1 | none | a-move-in | P-X6 P-L2 |
| AA | why-we-skip-powders | Why we skip powders | train any | none | scene-myths | P-X1 P-X7 |
| AA | cricket-day-fuel | Six hours on the field | train 4,5,6,7,8 | sun | a-cookout | P-X5 |
| AA | lifting-at-forty-five | Lifting at 45: heavy, fed, rested | train any | none | a-lift | P-X4 |
| AA | party-food-made-at-home | Party food, made at home | train any | confetti | a-office-party | P-X8 P-X7 |
| AA | five-minute-protein-shelf | The five-minute protein shelf | train any | none | a-sunday-pot | P-X6 P-X3 |
| AA | protein-spread-or-total | Spread your protein, or total it? | train any | none | scene-meals | P-X3 P-X4 |
| AB | side-quests | Find what feeds you | quest any | none | a-cookout | P-Z1 P-Z2 P-Z3 |
| AB | no-cut-start | Your first school team | quest 8,9,1 | none | a-tiffin | P-Z1 P-X1 |
| AB | campus-side-quest | Intramurals are for friends | quest 8,9,1,2 | leaves | a-finals | P-Z2 |
| AB | join-a-league | Join a league, make friends | quest any | none | a-cookout | P-Z3 |
| AB | learn-to-swim-adult | Learning to swim at 30 | quest 5,6,7,8 | sun | a-vacation | P-Z5 |
| AB | first-trail | Your first real hike | quest 5,6,7,8,9,10 | leaves | a-farmers-market | P-Z3 |
| AB | ironman-by-30 | Ironman by 30, honestly | quest any | none | a-marathon | P-Z4 P-X2 |
| AC | cbt-i-explained | The sleep fix that works | sleep any | stars | a-night-shift | P-Z6 |
| AC | good-habits-still-awake | Doing everything right, still awake | sleep any | stars | a-winter-window | P-Z6 P-Z7 |
| AC | two-minute-wind-down | The two-minute wind-down | sleep any | stars | a-night-shift | P-Z6 P-Z2 |
| AC | a-bedroom-you-like | A bedroom you actually like | sleep any | stars | a-winter-window | P-Z2 |
| AC | magnesium-honestly | Magnesium for sleep, honestly | sleep any | stars | scene-myths | P-Z6 |
| AC | snoring-isnt-funny | Snoring isn't funny | sleep any | stars | a-night-shift | P-Z8 P-G8 |
| AD | deal-or-dinner | Is the deal worth dinner? | cook any | none | a-desi-menu | P-Y1 |
| AD | delivery-math | One order, cooked three ways | cook any | none | a-sunday-pot | P-Y1 |
| AD | taste-it-make-it | Loved it? Cook it Saturday | cook any | none | a-office-party | P-Y7 |
| AD | habits-take-two-months | It takes longer than a month | cook any | none | a-new-year | P-Y6 |
| AD | cook-like-you-play | Cook like it's a game | cook any | none | a-sunday-pot | P-Y2 |
| AD | kitchen-lab | Your kitchen is a lab | cook any | none | scene-pairing | P-Y3 |
| AD | cook-with-people | Cook on the phone with Mom | cook any | none | a-move-in | P-Y5 |
| AE | host-the-pot | Feed eight on a weeknight | cook any | none | a-thanksgiving | P-Y4 |
| AE | comfort-on-rotation | Three comfort dinners, rotating | cook any | none | a-rasam | P-Y6 |
| AE | stand-by-your-pan | Never walk away from hot oil | cook any | none | r-rescue-pot | P-Y8 |
| AE | pressure-cooker-rules | Pressure cooker rules | cook any | none | scene-meals | P-Y8 |
| AE | cuts-burns-first-aid | Cuts and burns: first aid | cook any | none | r-rescue-pot | P-Y8 |
| AE | rice-cooker-rules | Leftover rice rules | cook any | none | r-fridge | P-Y8 |
| AF | commit-to-the-comeback | Commit to the comeback | mind any | none | r-back-on-track | P-C1 P-C3 |
| AF | rules-that-bend | Write food rules that bend | mind any | none | r-slip | P-C3 |
| AF | pair-it-with-a-treat | Pair the dull with the delicious | mind any | none | a-chai | P-Y2 |
| AF | should-you-bet-on-yourself | Should you bet on yourself? | mind any | none | scene-coach | P-G16 |
| AF | plans-for-people-who-hate-plans | A plan for plan-haters | mind any | none | scene-timing | P-C9 P-W2 |
| AG | night-owl-plate | Night owl? Move the plate | mind any | stars | a-night-shift | P-W2 |
| AG | when-hunger-is-lying | When hunger isn't the truth | mind any | none | scene-hunger | P-F2 |
| AG | cravings-arent-a-vitamin-message | Cravings aren't vitamin messages | mind any | none | scene-myths | P-F2 |
| AG | decide-before-youre-hungry | Decide before you're hungry | mind any | none | scene-shop | P-W2 |
| AH | order-out-by-budget | Ordering out? Set your budget | cook any | none | a-desi-menu | P-Y1 P-C9 |
| AH | pickup-not-delivery | Pick it up, skip the fees | cook any | none | a-desi-menu | P-Y1 |
| AH | supermarket-is-takeout | The supermarket is takeout too | cook any | none | scene-shop | P-Y1 P-L2 |
| AH | plant-bowl-math | Plant bowls: more fibre, less protein | cook any | none | scene-pairing | P-Y1 P-X3 |

## Round 5 catalog (evolution, 2026-10-28): 6 articles
From Amit's ask (evolution, food history, lifespan, longevity). Research and the claims table with exact quotes:
`research/18-evolution/` (README + `raw/<slug>.md`). All `science` kind, big-read format, ending on "How we know".
Corrections carried: low historical averages were driven by child deaths, not adults dying young (Gurven & Kaplan
2007); India's life expectancy at birth was ~23 in 1911, so "Indians lived very long until recently" holds only for
adults who survived childhood; AMY1 duplications predate farming (Mathieson 2018, Bolognini 2024), lactase persistence
spread within ~7,000 years; the endurance-running hypothesis is debated; Blue Zone age records are disputed (Newman
preprint vs. validation studies and Austad & Pes 2025); in 1911 even Indian adults had short
lives (age 20: ~28 more years, MoSPI table).

| Writer | Slug | Title | Kind / months | Motif | Art | Personas |
|---|---|---|---|---|---|---|
| AI | evolution-timescale | Is your body older than farming? | science any | none | scene-gaps | P-F2 P-G16 P-H12 |
| AI | built-to-move | Built to walk, then rest | science any | none | a-marathon | P-F2 P-X2 P-Z3 P-G16 |
| AI | how-eating-changed | How did eating change, fire to dal-chawal? | science any | none | scene-meals | P-F2 P-H10 P-H11 |
| AI | food-industry-timeline | Mills, tins, packets: food's factory years | science any | none | scene-shop | P-F2 P-G16 P-U03 |
| AI | life-expectancy-over-time | Did our grandparents really live longer? | science any | none | scene-coach | P-F2 P-H11 P-F5 P-L12 |
| AI | who-lives-longest | Where do people really live longest? | science any | none | scene-pairing | P-G16 P-F2 P-Z3 P-H12 |

## Round 6 catalog (something for everyone, 2026-11-15): 115 articles
From `research/19-everyone/` (king brief `KING-BRIEF.md`; queens: v vague first wishes, b bodies and ability,
i identity culture and faith, r circumstances and resources, t ages genders and relationships). Each queen README has
a "Persona enumeration" (coverage of every persona, served / thin / missing), "Proposed new articles" (promise +
verified sources), "Search lexicon" and "Safety notes", plus `raw/` notes. Personas P-V*, P-B*, P-I*, P-R*, P-T*.
Written in the big-read format from the start, with the same rules as rounds 2–4. Writers pick the art key from
`src/articles/art.js` and set motif "none" unless one fits.

| Writer | Slug | Title | Kind / months | Motif | Art | Personas |
|---|---|---|---|---|---|---|
| BA | healthier-for-your-life | Healthier, for your actual life | start any | none | pick | P-V1 P-V4 P-V33 P-V34 P-V37 |
| BA | eat-better-start-here | Eat better? These five matter | start any | none | pick | P-V1 P-V4 P-V5 P-V31 P-V37 |
| BA | first-week-eating-better | Your first week, one swap | start any (push Jan, Sep) | none | pick | P-V4 P-V18 P-V5 |
| BA | feel-better-food-first | Feeling off? What food can do | start any | none | pick | P-V2 P-V22 P-V38 P-V33 |
| BA | more-energy-honestly | More energy, the boring truth | science any (push Feb, Nov) | none | pick | P-V3 P-V40 |
| BB | doctor-said-eat-better | Doctor said "eat better"? Ask this | start any | none | pick | P-V6 P-V7 |
| BB | no-best-diet | There's no best diet. Good. | science any (push Jan) | none | pick | P-V9 P-V13 |
| BB | is-this-food-bad | Is this food bad? Ask better | science any | none | pick | P-V10 |
| BB | scary-food-headline | Scary food headline? Read this first | science any | none | pick | P-V11 |
| BB | seen-it-on-social | Saw it on TikTok? Check first | mind any | none | pick | P-V12 P-V13 |
| BC | less-junk-no-war | Less junk, no war | rescue any | none | pick | P-V8 P-V31 |
| BC | plate-in-any-kitchen | One plate, any kitchen | cook any | none | pick | P-V14 P-V29 P-V35 |
| BC | easy-default-meals | Breakfast, lunch, dinner: on repeat | cook any | none | pick | P-V15 P-V26 |
| BC | vegetables-for-skeptics | Vegetables, for the unconvinced | cook any (push Jun–Sep) | none | pick | P-V16 |
| BC | change-the-house-gently | Changing how the house eats | home any | none | pick | P-V17 |
| BD | cook-from-your-chair | Cooking from your chair | cook any | none | pick | P-B1 P-B2 |
| BD | one-hand-kitchen | One hand, full dinner | cook any | none | pick | P-B3 P-B4 P-B19 P-B21 P-B22 |
| BD | cook-by-feel-and-sound | Cook by feel and sound | cook any | none | pick | P-B5 P-B6 |
| BD | same-food-every-day | Same food daily? That's allowed | mind any | none | pick | P-B8 P-B10 |
| BD | is-it-arfid | Picky, or is it ARFID? | mind (sensitive) any | none | pick | P-B9 P-B10 P-B8 |
| BD | easy-read-plate | Easy food, your way | start any | none | pick | P-B12 P-B13 |
| BE | pacing-plate | Eating on an empty battery | home any | none | pick | P-B14 P-B15 P-B16 P-B18 |
| BE | pots-salt-and-water | POTS: when salt advice flips | science any | none | pick | P-B17 |
| BE | the-diet-that-fixes-everything | The diet that fixes everything? | science any | none | pick | P-B20 P-B14 P-B16 P-B18 P-B19 P-B30 |
| BE | parkinsons-plate-and-pills | Parkinson's: plate and pills | life any | none | pick | P-B21 |
| BE | when-swallowing-is-hard | When swallowing gets hard | life any | none | pick | P-B23 P-B22 P-B24 |
| BE | dementia-at-the-table | Dinner with someone who forgets | life any | none | pick | P-B24 P-B25 |
| BF | kidneys-and-the-desi-plate | Kidneys, namak and your dal | goal any | none | pick | P-B26 P-B27 |
| BF | chemo-week-kitchen | Chemo week, still fed | rescue any | none | pick | P-B28 |
| BF | low-immunity-kitchen | Low immunity, safer plate | home any | none | pick | P-B29 P-B32 |
| BF | after-treatment-plate | After cancer, eating forward | life any | none | pick | P-B30 |
| BF | new-stoma-plate | New stoma, first meals | life any | none | pick | P-B31 |
| BF | eat-well-skip-weight-talk | Eat well, skip the weight talk | goal any | none | pick | P-B35 P-B36 |
| BG | when-you-cant-eat-much | Small appetite, real meals | life any | none | pick | P-B37 P-B38 |
| BG | lithium-and-your-plate | On lithium? Mind salt and water | life any | none | pick | P-B40 |
| BG | steady-plate-on-meds | Meds, mood and a steady plate | mind any | none | pick | P-B41 P-B42 P-B39 |
| BH | soul-food-roots | Soul food is heritage food | home any | none | pick | P-I1 P-I3 P-I4 P-I11 |
| BH | pressure-not-a-race-gene | Blood pressure isn't a race gene | science any | none | pick | P-I2 P-I4 |
| BH | caribbean-pot | Rice and peas, done right | home any | none | pick | P-I5 P-I6 P-I20 P-I10 |
| BH | jollof-and-greens | Jollof night, West African plate | home any | none | pick | P-I7 P-I9 |
| BH | tortilla-stays | Keep the tortillas, build the plate | goal any | none | pick | P-I13 P-I15 P-I19 |
| BH | rice-beans-plantain | Rice, beans, plantain: a plate | home any | none | pick | P-I14 P-I16 P-I20 P-I18 |
| BH | ask-in-your-language | Ask for care in your language | start any | none | pick | P-I17 P-I72 P-I73 P-I49 |
| BI | rice-stays-bowl-changes | Rice stays. The bowl changes. | goal any | none | pick | P-I21 P-I26 P-I28 P-I29 P-I30 P-I31 P-I32 P-I53 |
| BI | broth-pickle-salt | Broth, pickles, kimchi: the salt | home any | none | pick | P-I23 P-I29 P-I30 P-I48 P-I49 |
| BI | pinggang-pinoy-party | Pinggang Pinoy at the party | home any | none | pick | P-I28 |
| BI | the-mezze-table | The Middle Eastern table, honestly | home any | none | pick | P-I33 P-I34 P-I35 P-I36 P-I37 |
| BI | three-sisters-table | Corn, beans, squash, and you | home any | none | pick | P-I39 P-I40 P-I41 P-I42 P-I43 |
| BI | kalo-fish-and-the-feast | Kalo, fish, and the feast | home any | none | pick | P-I44 P-I45 |
| BI | soup-beans-and-cornbread | Soup beans and cornbread count | home any | none | pick | P-I46 P-I47 P-I4 |
| BJ | two-kitchens-one-table | Two cuisines, one dinner table | home any | none | pick | P-I50 P-I74 |
| BJ | dal-bhat-new-home | Dal bhat in a new country | start any | none | pick | P-I53 P-I55 |
| BJ | grow-what-grandma-grew | Grow what your grandmother grew | season 4,5,6,7,8,9 | none | pick | P-I32 P-I40 P-I46 P-I47 |
| BJ | grandmas-food-isnt-the-problem | Grandma's food isn't the problem | mind any | none | pick | P-I70 P-I71 P-I22 P-I18 |
| BJ | lactose-not-a-verdict | Lactose: a cup, not a verdict | science any | none | pick | P-I12 P-I7 P-I21 |
| BJ | lent-and-the-long-fast | Lent, from Fridays to fifty days | festival 2,3,4,11,12 | none | pick | P-I56 P-I57 P-I8 P-I38 P-I54 |
| BJ | fasting-with-medicines | Fasting for faith, on medicines | festival any | none | pick | P-I59 P-I64 P-I65 P-I8 |
| BK | kosher-kitchen-good-plates | Kosher kitchen, good plates | home any | none | pick | P-I58 |
| BK | passover-week-plate | Passover week, still plenty | festival 3,4 | none | pick | P-I60 |
| BK | langar-plate | Langar plate, a full meal | home any | none | pick | P-I61 |
| BK | faith-vegetarian | Vegetarian by faith, done well | home any | none | pick | P-I62 P-I63 P-I27 P-I10 P-I11 P-I69 P-I64 |
| BL | food-help-and-your-papers | Food help and your papers | start any | none | pick | P-R14 P-R16 P-R15 |
| BL | first-pantry-box | Your first pantry box | home any | none | pick | P-R10 P-R21 P-R39 |
| BL | snap-what-it-buys | SNAP: what it actually buys | home any | none | pick | P-R11 P-R12 P-R6 |
| BL | wic-to-dinner | WIC foods, real family dinners | home any | none | pick | P-R13 P-R23 |
| BL | no-kitchen-no-problem | A motel room, still dinner | rescue any | none | pick | P-R4 P-R5 P-R6 |
| BL | shelter-days-fed | Eating well from a shelter | life any | none | pick | P-R1 P-R2 P-R7 |
| BM | when-the-car-is-home | When the car is home | rescue any | none | pick | P-R3 P-R34 |
| BM | forty-minutes-to-groceries | Forty minutes to the groceries | home any | none | pick | P-R8 |
| BM | dollar-store-dinner | Dinner from the dollar store | rescue any | none | pick | P-R9 P-R10 |
| BM | first-months-resettled | First months in a new country | start any | none | pick | P-R15 P-R16 |
| BM | eating-on-the-inside | Eating well on the inside | life any | none | pick | P-R18 P-R19 |
| BM | first-month-out | Your first month out | start any | none | pick | P-R20 P-R21 |
| BN | chow-hall-to-field | Chow hall, field, then home | train any | none | pick | P-R22 |
| BN | pcs-move-pantry | New base, empty pantry | home any | none | pick | P-R23 |
| BN | veterans-food-help | Veterans: food help you earned | life any | none | pick | P-R24 P-R7 |
| BN | lunch-at-100-degrees | Lunch when it's 100 outside | work 5,6,7,8,9 | none | pick | P-R25 P-R26 P-R28 |
| BN | outdoor-shift-in-the-cold | Outdoor shifts, freezing cold | work 11,12,1,2,3 | none | pick | P-R27 P-R43 |
| BN | flood-week-food | Water got in. What's safe? | rescue 6,7,8,9,10,11 | none | pick | P-R44 P-R45 |
| BO | storm-shelf | Three days, no power, fed | season 5,6,10,11 | none | pick | P-R46 P-R44 P-R8 |
| BO | twelve-hour-shift | Fed through a twelve | work any | none | pick | P-R32 P-R34 P-R33 |
| BO | the-cab-kitchen | The truck cab kitchen | work any | none | pick | P-R30 |
| BO | fed-between-pings | Fed between the pings | work any | none | pick | P-R31 P-R34 P-R37 |
| BO | after-the-dinner-rush | Fed after the dinner rush | work any | none | pick | P-R28 P-R29 |
| BO | twenty-minute-lunch | Lunch in twenty minutes flat | work any | none | pick | P-R35 P-R36 |
| BP | two-jobs-one-bag | Two jobs, one lunch bag | work any | none | pick | P-R37 |
| BP | athlete-fridge-empty | Athlete, fridge empty | train 1,2,3,4,5,8,9,10,11,12 | none | pick | P-R38 P-R39 |
| BP | laptop-and-passport | Laptop, passport, real meals | vacation any | none | pick | P-R41 |
| BP | hate-cooking-assemble-instead | Hate cooking? Assemble instead | cook any | none | pick | P-R48 P-R47 |
| BP | someone-else-cooks | Someone else cooks? Steer it | cook any | none | pick | P-R49 P-R50 P-R22 |
| BQ | hungry-tween | Your tween is always hungry. Good. | life 8, 9, 1 | none | pick | P-T1 P-T2 |
| BQ | kid-weight-worry | Worried about your kid's weight? | life any | none | pick | P-T3 P-T4 |
| BQ | teen-wants-to-diet | When your teen wants to diet | life 1, 5, 9 | none | pick | P-T5 P-T10 |
| BQ | before-you-diet-at-15 | Thinking of dieting? Read this first | life 1, 5, 9 | none | pick | P-T6 P-T13 |
| BQ | teen-goes-vegetarian | Your teen went vegetarian. Nice. | home any | none | pick | P-T10 P-T7 |
| BQ | pregnant-and-young | Pregnant and still in school | life any | none | pick | P-T12 |
| BQ | eat-for-your-decade | What your age changes at dinner | science any | none | pick | P-T14 P-T16 P-T17 P-T18 P-T19 P-T20 |
| BR | twenties-plate | Your twenties, fed on autopilot | start 1, 6, 9 | none | pick | P-T14 P-T15 P-T16 |
| BR | sandwich-years-dinner | Kids, parents, job, and dinner | home any | none | pick | P-T17 P-T51 |
| BR | fifties-tune-up | Fifty-something: what's worth changing | start 1, 9 | none | pick | P-T18 P-T25 |
| BR | small-appetite-80 | Eighty, and not very hungry | life any | none | pick | P-T20 P-T36 |
| BR | when-ninety-barely-eats | When Nani barely eats now | life any | none | pick | P-T21 P-T52 |
| BR | food-tastes-flat | Food tastes flat lately? | cook any | none | pick | P-T22 P-T20 |
| BR | perimenopause-plainly | Perimenopause, without the hype | life any | none | pick | P-T27 |
| BS | on-hrt-plate | On hormones? Food that fits | life any | none | pick | P-T29 P-T30 P-T31 P-T37 |
| BS | trans-teen-table | Feeding a trans or queer teen | home 6, any | none | pick | P-T32 P-T13 |
| BS | gym-and-the-grid | Gym, apps, and eating enough | mind 5, 6, 7 | none | pick | P-T33 |
| BS | food-help-no-judgment | Food help that won't judge you | home any | none | pick | P-T35 P-T34 P-T36 |
| BS | he-wont-eat-sabzi | Your partner won't eat vegetables | home any | none | pick | P-T24 P-T39 |
| BS | cooking-for-two-again | Cooking for two, again | home 8, 9 | none | pick | P-T42 P-T39 |
| BS | new-dad-plate | New dad, also running on empty | rescue any | none | pick | P-T40 |
| BT | grandparent-again | Raising grandkids, feeding them too | home 8, 9, any | none | pick | P-T45 |
| BT | two-houses-one-plate | Two houses, one kid's plate | home any | none | pick | P-T46 P-T47 |
| BT | roommate-fridge | Roommates, one fridge, no fights | home 8, 9, 1 | none | pick | P-T49 |
| BT | back-in-my-room | Living at home again, eating well | home 5, 6, 9 | none | pick | P-T50 P-T51 P-T15 |

## Round 7 catalog (powders and myths, 2026-12-30): 18 articles

Added by the relish-tailor session. Each card has a verdict and a source list in powders-wave; the lead reviews before any push.

| Writer | Slug | Title | Kind | Art |
|---|---|---|---|---|
| RT | avocado-honestly | Avocado, honestly | science | a-farmers-market |
| RT | chewing-gum-after-meal-weight | Does gum after meals help weight loss? | mind | scene-myths |
| RT | cinnamon-fixes-blood-sugar | Does cinnamon fix blood sugar? | mind | scene-myths |
| RT | coffee-stunts-growth | Does coffee stunt a child's growth? | mind | scene-myths |
| RT | cracking-knuckles-arthritis | Does cracking your knuckles cause arthritis? | mind | scene-myths |
| RT | eat-every-two-hours-metabolism | Does eating every two hours speed metabolism? | mind | scene-myths |
| RT | eat-fish-get-smart | Will eating fish make your child smarter? | mind | scene-myths |
| RT | eight-glasses-water | Must you drink eight glasses daily? | mind | scene-myths |
| RT | garlic-empty-stomach | Is garlic on an empty stomach helpful? | mind | scene-myths |
| RT | jaggery-healthier-than-sugar | Is jaggery healthier than sugar? | mind | scene-myths |
| RT | milk-makes-mucus | Does milk make phlegm in a cold? | mind | scene-myths |
| RT | raw-honey-cures-cough | Does raw honey cure a cough? | mind | scene-myths |
| RT | red-meat-always-cancer | Does red meat always cause cancer? | mind | scene-myths |
| RT | reheated-rice-food-poisoning | Does reheated rice cause food poisoning? | mind | scene-myths |
| RT | salt-bad-for-everyone | Is salt bad for everyone? | mind | scene-myths |
| RT | sprouts-always-healthy | Are sprouts always healthy? | mind | scene-myths |
| RT | sweet-potato-or-yam | Sweet potato or yam? | science | a-farmers-market |
| RT | why-they-work-together | Why they work together | science | a-farmers-market |
| RT | myth-carrots-night-vision | Do carrots give you night vision? | mind | scene-myths |
| RT | myth-cold-water-after-meals | Is cold water after a meal bad for digestion? | mind | scene-myths |
| RT | myth-eggs-cholesterol | Do eggs raise your cholesterol? | mind | scene-myths |
| RT | myth-fasting-faster-than-eating | Does fasting make you lose weight faster than eating? | mind | scene-myths |
| RT | myth-ghee-blocks-arteries | Is ghee pure fat that blocks your arteries? | mind | scene-myths |
| RT | myth-honey-cough-children | Does honey soothe a child's cough? | mind | scene-myths |
| RT | myth-late-eating-fat | Does eating late at night make you fat? | mind | scene-myths |
| RT | myth-msg-dangerous | Is MSG dangerous? | mind | scene-myths |
| RT | myth-soaking-almonds | Does soaking almonds make them easier to digest? | mind | scene-myths |
| RT | myth-starve-a-fever | Should you starve a fever? | mind | scene-myths |
| RT | myth-sugar-hyperactivity | Does sugar make children hyperactive? | mind | scene-myths |
| RT | myth-turmeric-milk-cures-cold | Does turmeric milk cure a cold? | mind | scene-myths |
| RT | myth-spinach-iron | Is spinach really good for iron? | mind | scene-myths |
| RT | myth-after-a-feast | Does a post-feast cleanse work? | mind | scene-myths |
| RT | electrolyte-powders-what-they-do | Electrolyte powders: what they do | train | scene-myths |
| RT | bloating-and-strength | Bloating and strength: the two questions | train | scene-myths |
| RT | powder-protein | Protein powder, honestly | train | scene-myths |
| RT | powder-creatine | Creatine, honestly | train | scene-myths |
| RT | powder-greens | Greens powder, honestly | train | scene-myths |
| RT | powder-collagen | Collagen, honestly | train | scene-myths |
| RT | powder-pre-workout | Pre-workout, honestly | train | scene-myths |
| RT | powder-fibre | Fibre powder, honestly | train | scene-myths |
| RT | powders-honestly | Powders, honestly | train | scene-myths |
