# Brief for article writers (read fully before writing)

You write Relish mini-articles as JSON files. Read these first:
1. `docs/articles-plan.md`: the schema, content rules and catalog. Write ONLY the slugs assigned to you, with the
   title, kind, months, motif, art key and personas from the catalog row (you may sharpen the title).
2. `src/story/copy.js` (skim three chapters): this is the voice. Diya, "advice from your older sister, the one who
   reads". Warm, quick, a little late-night sass ("Hell yes.", "Your stomach is a drama queen."), PG-13, never mean
   about bodies or cultures. Humour by register only: no celebrity names, catchphrases or lyrics.
3. `research/12-personas/README.md` and the raw file for your personas (`research/12-personas/raw/*.md`). Their
   Sources lists are already fetched and verified; reuse them freely. Also reusable: refs in `src/atlas/data/*.json`.

## What a good article is
- A 3-minute scroll. 2–3 sections, 3–5 steps each. Each step ≤ 30 words, one idea, readable alone.
- Open with a hook that names the reader's moment ("It's 4:12 pm and it's dark. In Boston. In November.").
- Practical over theoretical. Each section should end on something the reader can do today.
- South Asian-first but not only: name real dishes (dal, rasam, poha, idli, sabzi, rajma, khichdi, chana), regional
  variety, and New England reality (T commute, snow, Market Basket, farmers markets, the Charles, Cape weekends) where
  it fits. Respectful of every faith; for fasting, "ask, don't prescribe".
- `cue` is a short sticker for the scene: an emoji plus ≤ 4 words ("☕ last cup 2 pm").
- `intents`: 8–15 phrases real people would type to a site ("i'm always tired in winter", "diwali sweets diabetes",
  "what to eat on night shift"). Mix casual and specific. Lowercase.
- `takeaway.checklist`: 5–8 concrete, doable items. `shop`: only when it makes sense (6–14 whole foods, plain names
  like "Masoor dal", "Eggs", "Frozen spinach"). `calendar`: 1–3 reminders when timing matters (repeat one of
  weekdays/daily/weekly/once; count = how many times). `prompt`: an AI-coach prompt for ChatGPT/Claude, 6–12 lines,
  states the ground rules (whole foods, no supplements, no calorie counting, Indian home kitchen friendly, tell me when
  to see a doctor), describes the situation in general terms (NO personal numbers), and ends with an instruction like
  "Ask me three questions first, then give me a plan for this week."
- `careLine`: one or two specific sentences on when to see a doctor, OB, RD, or other service. For eating-disorder
  content use ANAD's helpline (verified in `research/12-personas/raw/goals-and-conditions.md`).
- `related`: 2–4 slugs from the catalog.

## Hard rules (a script checks them; a human reviewer checks the rest)
- Never fabricate a source, number, quote or person. Every factual sentence has `fact.src` pointing to a key in `refs`.
  Every ref is either in the verified lists above or a page YOU fetched and read today. If you cannot verify a
  claim, cut it. Don't soften a source's claim into something stronger.
- No supplement recommendations (you may say "your doctor may prescribe…" as a referral fact). No calorie numbers or
  targets. No weight-loss promises. No "clean", "cheat", "detox", "guilt-free", "superfood", "boost immunity".
- Never cite Tian et al. 2018 JPSP, Storhaug 2017 lactose map, or any Brian Wansink paper.
- Sensitive articles (`sensitive: true`): eating-disorder recovery, pregnancy, postpartum, teens, toddlers. No numbers
  about weight at all; extra-gentle; the careLine is prominent.
- Valid JSON, UTF-8, 2-space indent. One file per slug: `src/articles/content/<slug>.json`. Write nothing else, no
  git commits.

## When you finish
Run `node scripts/articles/check-articles.mjs <your slugs>` if it exists and fix every error it reports. Reply with
a 10-line summary: slugs written, new sources you fetched, anything you cut because you couldn't verify it.

## Round 2 (gap sweep, 2026-10-24): extra rules
- Your rows are in the "Round 2 catalog" table at the end of `docs/articles-plan.md` (writers H–M). The research for
  each article is in `research/13-gap-sweep/<queen>/README.md` ("Proposed new articles" row: promise + sources) and
  its `raw/` files. Those sources were fetched by the queens' workers; you may reuse them, but re-open any you cite
  for a specific number (abstracts are fine). Anything marked UNRESOLVED there stays out.
- **Appearance articles:** looking good is welcome and real, and it is a side effect of eating well, sleeping,
  lifting and feeling good. Lead with what the body can do; promise no look; no scale, no weight targets, no
  before/after, no "summer body". Every appearance article carries a one-line ED check that links to recovery-first.
- **Intents matter more than ever:** 12–20 per article, copied in spirit from the queen's "Search lexicon" block
  for your topic (slang, gym talk, Hinglish, questions, typos are fine). The finder also reads
  `src/articles/lexicon.json`, so don't worry about covering every variant.
- Add any other persona IDs from your queen README that the article genuinely serves (P-A*, P-U*, P-S*), so every
  new persona lands somewhere.
- Safety boxes the queens asked for (crisis line 988 + Tele-MANAS 14416 for low mood/grief; ANAD for ED; SAMHSA
  1-800-662-4357 and alcohol-withdrawal warning for the drinking pieces; "never stop a medicine on your own") go in
  `careLine` and, where it matters, as a step. Only use numbers that the queen README marks as verified.
- Do not cite Gawash et al. 2023 (retracted, now on the do-not-cite list).

## Round 3 (off the rails, 2026-10-27): extra rules
- Your rows are in the "Round 3 catalog" table at the end of `docs/articles-plan.md` (writers N–T). Research per
  article: `research/14-off-the-rails/<queen>/README.md` ("Proposed new articles": context, promise, sources; "What goes
  wrong": the failure map; "Safety notes") and its `raw/` files. Queens: k-kitchen (dal-smells-off … last-week is D),
  e-eating-out, d-derailed, c-coping. Where the catalog merged two proposals, read both rows (named in the catalog
  intro). Same reuse rule as round 2: re-open any source you cite for a specific number; UNRESOLVED stays out.
- **kind is `rescue`** for all of them. Open on the exact moment from the queen's "context" column ("7 pm, the
  chicken is a brick, dinner was at 8"). First section = what to do in the next ten minutes; then why; then how to
  make next time easier (one fallback, a backup shelf, an if-then card). The reader is stressed: short, kind, decisive.
- **Recovery rule:** a missed plan is normal; the goal is the next decent meal, never making up for the last one. No
  compensating (skipped meals, "earning" food, punishment workouts, "reset"/"detox" days). Any article touching
  overeating carries a one-line ED check step linking to recovery-first. Say "an overeating day", never "binge", for
  one big meal (except in is-this-binge-eating, which explains the line).
- **Food safety:** only USDA FSIS, FDA, CDC, FoodSafety.gov, FSSAI, NHS or peer-reviewed sources. Never "taste it to
  check"; smell and look are not reliable; "when in doubt, throw it out". Several FSIS/FoodSafety.gov pages block
  scripts: prefer the CDC/FDA equivalent the queen lists, or cite FSIS only if the queen marked it read.
- **If-then cards:** phrase fallbacks positively ("If the plan dies, then I make the egg-and-peas pulao"), one
  fallback per trigger; never "then I won't…". Don't blame willpower; decision fatigue / ego depletion are contested,
  so don't present them as fact.
- **Contested science:** hara hachi bu is folklore-strength; the fresh-start effect does not help as a planned
  intervention; weight-cycling harm is contested; Lally 2010 is small (n≈96, 39 analysable). Say so in plain words if
  you use them. Don't cite Hollands 2015 Cochrane (Wansink-heavy).
- **Safety lines:** food poisoning / dehydration red flags (CDC/NHS wording from the queen), the food-help card
  (National Hunger Hotline 1-866-348-6479, Project Bread 1-800-645-8333 in Massachusetts, 211) for money-tight
  pieces, ANAD 1-888-375-7767 for ED, 988 / Tele-MANAS 14416 for crisis. Never list NEDA's phone line (closed 2023).
- Intents: 12–20 per article, in the stressed reader's words, from the queen's "Search lexicon" block.
- `related`: include `back-on-track` where it fits, plus 1–3 existing or round-3 slugs.

## Round 4 (your world, 2026-10-28): extra rules
- Your rows are in the "Round 4 catalog" table at the end of `docs/articles-plan.md` (writers U–AG). Research:
  `research/17-audiences/<queen>/README.md` ("Proposed articles" has each article's sections and claim→source steps;
  "Corrections", "Safety notes", "Search lexicon") plus its `raw/` files. Queens: j-journeys (U), g-genes-geography
  (V), m-drugs-and-food (W), s-sleep-unknowns-funding (X, Y), x-meta (Y, AF, AG), f-fitness (Z, AA),
  q-side-quests-sleep (AB, AC), c-cooking-life (AD, AE). Same reuse rule: re-open any source you cite for a number;
  UNRESOLVED stays out; a queen's "our estimate" stays labelled "our estimate".
- **Big-read format from the start** (`docs/articles-reading.md`): every step has `beats` (join back to `text`
  exactly) and a `mark` (≤ 7 words, exact substring; none on helpline/disclaimer steps); every article has `skim`
  (3 lines ≤ 16 words). Write beats where the pause lands; they are what makes each scroll add words.
- **Rule, then who it bends for.** Each article states the general rule plainly, then names the special cases
  (age, pregnancy, medicines, sport, culture, genetics where real) and why. "What's best for you" is honest about
  individual variation without implying everyone is a special case (x-meta: `youre-not-the-average`).
- **Explain like a smart non-scientist** (music, communications, business majors): one everyday analogy per hard
  idea (amino acids as a band's lineup, enzymes as scissors, a receptor as a lock). Name the molecule, gene or
  enzyme once, then explain it. Science articles (`science` kind) end with a section titled "How we know" (study
  types, what each can and can't show) and label any speculation "Hypothesis:" with what would test it.
- **Corrections to carry, never contradict:** dal is not leucine-poor (its gaps are methionine + digestibility;
  dal-chawal fills them); habits take about two months on average, not one (Lally 2010, range 18–254 days); good diet
  and exercise don't guarantee sleep (insomnia, apnoea, anxiety, pain, shift work, caregiving); all-or-nothing
  commitment backfires: commit to a system with a planned comeback; Type A/B is a weak construct (use
  conscientiousness); the "double the value" deal rule is a rule of thumb, not science; willpower "running out" failed
  replication.
- **Supplements:** never recommended. The honest explainers (`why-we-skip-powders`, `magnesium-honestly`) state what
  the evidence says, including where it's good (creatine in adults), then why Relish stays whole-food, and "only if
  your clinician suggests it".
- **Drugs vs diet (W):** never "food instead of medicine". Every piece carries "never stop or change a medicine on
  your own" and says who needs the drug regardless. Diet and drug together are often best.
- **Genes (V):** no race-based diets; ancestry ≠ ethnicity; distribution ≠ individual; Relish does not sell,
  recommend or interpret DTC nutrigenetic tests. Only four genetics findings are actionable at the plate (G6PD +
  fava, HFE + iron, lactase status, B12 with folic acid in South Asian pregnancy); say so.
- **Brands and programmes** (Volo, ClassPass, NIRSA, NFHS, Celsius, delivery apps) are named factually from their own
  pages, never as endorsements and never with prices the queen couldn't verify.
- **Video links:** only URLs a queen verified (f-fitness raw/make-it-at-home-videos.md). Put them in `refs` and cite
  them on the step that describes that recipe; avoid titles that say "weight loss" in the step text.
- **Cooking and fitness pieces** may be playful and game-like (dishes unlocked, speed runs), but never streaks,
  leaderboards or counting calories. Kitchen-safety pieces route burns, cuts and smoke red flags to the medical card
  wording (NHS/American Burn Association from the queen).
- Kinds: `science`, `train`, `quest`, `sleep`, `cook`, `mind` (from your row). `related`: 2–4 slugs, mixing a
  round-4 sibling with an older article. Intents: 12–20 from the queen's lexicon in the reader's own words.

## Round 6 (something for everyone, 2026-11-15): extra rules
Amit: "There should be something for everyone at Relish… we should write each of those articles with the same
principles and design as the others." Everything in rounds 2–4 still applies (big-read beats, mark, skim; rule, then
who it bends for; recovery rule; corrections to carry).
- **Your rows** are in the "Round 6 catalog" at the end of `docs/articles-plan.md` (writers BA–BT). Research:
  `research/19-everyone/<queen>/README.md` (the persona rows your article serves, the "Proposed new articles" row with
  its promise and sources, "Search lexicon", "Safety notes") and its `raw/` notes. Queens: v-vague (BA–BC), b-bodies
  (BD–BG), i-identity (BH–BK), r-resources (BL–BP), t-ages (BQ–BT). Reuse rule as before: re-open any source you cite
  for a number; UNRESOLVED stays out.
- **Every article ships with its voices file** (`src/articles/voices/<slug>.json`: quick, easy, playful, deep; rules
  in `docs/articles-reading.md` "Voices"). Sensitive articles get only the voices `voices.js` allows; money and
  benefits topics get no Playful. Write all your content files first, run the checker, then the voices.
- **Heritage and identity (BH–BK):** heritage food is the starting point, never the problem ("keep the grammar,
  change the overlay"). Say how varied the group is; cite that country's or community's own dietary guidance where
  the queen found it; never a race-based diet or "your people have bad genes" (blood pressure differences are about
  environment and access, not a race gene). Faith pieces ask, don't prescribe, and name who is exempt by the faith's
  own rules (ill, pregnant, elderly, children). Real dish names, spelled the way the community spells them.
- **Bodies and conditions (BD–BG, and older readers in BR):** the care team sets the numbers. Never give a
  therapeutic diet as instructions (kidney, dysphagia textures, neutropenic, stoma, POTS salt, lithium). Explain
  what the reader can ask and what usually helps, and say plainly when the usual advice flips (lithium: don't cut salt
  suddenly; 80+: avoid restrictions, little and often). Cooking-access pieces are practical (tools, layouts, safety)
  and assume competence. `easy-read-plate` is written in Easy-read Didi from the start (short sentences, concrete foods).
- **Children and teens (BQ, BS trans-teen-table):** `sensitive: true`; no weight numbers, no body goals; the parent
  decides what/when/where and the child decides whether/how much; no weight talk at home; ED check step + ANAD.
  Queer and trans readers: affirming first; only help lines the queen marked verified (Trevor, Trans Lifeline with its
  hours); never SAGE's closed hotline, never 988 "press 3" (ended 2025).
- **Benefits, papers and justice (BL–BN):** official sources only (USDA FNS, USCIS, state agencies); never legal
  advice; never say a benefit is "safe" or "risky" for someone's status; link free accredited legal help; put "Last
  checked: <date you fetched it>" in the step that carries a rule that can change. Re-fetch any immigration or SNAP
  rule claim today and cite the official page; if it can't be confirmed from an official page, cut it.
- **Vague starters (BA–BC):** these are the landing pages for "i want to feel better / eat healthier / where do i
  start". Rank what matters most honestly (the queen's what-matters-most notes), give a first week, and route to the
  specific articles by situation (`related` + in-text "if this is you, read…" steps). Never promise a feeling.
- **Help lines:** use only numbers a round-6 queen README lists as verified, or ones already in
  `src/content/safety.json`. Don't edit `safety.json` (Amit and Diya decide what's added).
- **Personas:** list every round-6 persona ID the article genuinely serves (P-V*, P-B*, P-I*, P-R*, P-T*), plus
  older IDs where they fit, so every new persona lands somewhere.
