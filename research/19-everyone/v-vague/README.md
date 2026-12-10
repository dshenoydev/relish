# Queen V: vague first-contact wishes and question categories
**Queen:** 19-everyone/v-vague · **Workers:** 0 (queen did the work, per brief) · **Raw files:** 5 notes + `raw/finder-goldens.json` + `raw/sim/` (simulation and query lists) · **Prefix:** P-V

## Summary
On 269 realistic first-contact queries (plain wishes plus 18 question categories), today's finder returns `best: (none)` 44 times, both of Amit's examples among them, and sends 112 more to an article that answers something else (`raw/finder-misses.md`). The causes are in the code (`raw/finder-rules.md`): dropped generic words with no fallback, typos and short foreign words ("helthier", "más") repaired into anchors, one-word title anchors ("fix", "work", "gas"), and merge-lexicon turning round 4's `sleep-red-flags` list into "doctor today" cards for "always tired". The guidelines agree on a short, sourced answer to "eat healthier" (half the plate plants, whole grains and pulses, less salt, water over sugary drinks, less ultra-processed food, no single best diet [V1][V2][V3][V4][V5][V12]), so I propose 15 starter articles led by a hub that asks one sorting question. I also propose 31 lexicon topics with 770 phrases (English, Spanish, Hinglish, Tagalog, Arabic, AAVE, typos), rules R1–R7 and merge-lexicon changes M1–M3. In a patched scratch copy these took 291 queries (including 22 vague-plus-specific guards) from 44 none + 116 misroutes to 0 none + 13 misroutes, and `test-recommend.mjs` still passes in full.

## Persona enumeration
Coverage is judged from `why.mjs` output on the persona's own phrases (month 10), plus a read of the catalog (240 articles). "Served today by" lists what a person would get if the finder routed them well. The gap column says whether a fitting article exists at all.

| ID | persona | situation / use case | why it's real (cited) | served today by | gap |
|---|---|---|---|---|---|
| P-V1 | The "eat healthier" wisher | Types the wish and nothing else; wants to know what matters most | Diet is the top preventable NCD risk, led by too much sodium and too few whole grains and fruits [V2]; few US adults meet fruit (12.3%) or vegetable (10.0%) intakes [V28] | nothing (finder: none) | missing |
| P-V2 | "I want to feel better" | Feels off (tired, heavy, low) and hopes food is the lever | NHS lists diet, sleep, stress and conditions (iron deficiency, thyroid, diabetes, sleep apnoea) as causes of tiredness [V7] | nothing direct; low-spoon-kitchen, gut-trouble partly | missing |
| P-V3 | "More energy" seeker | Wants energy, gets a caffeine article | Tiredness has common lifestyle causes and some that need a GP after a few weeks [V7] | chai-and-coffee-math, meeting-day-plate, tired-runner-check-iron (narrow) | missing |
| P-V4 | "Where do I start?" first-timer | Has never tried; no lapse to recover from | Conflicting media nutrition messages go with confusion and doubt about all advice [V21] | back-on-track (written for lapses, not beginners) | missing |
| P-V5 | "Fix my diet / my diet sucks" self-critic | Harsh self-talk, wants a reset | Finder sends this to cbt-i-explained / pressure-cooker-rules today | nothing (misroutes) | missing |
| P-V6 | "Doctor told me to eat better" | Got vague advice and no referral | USPSTF recommends behavioural diet counselling (median 12 contacts, about 6 h) for adults with CVD risk factors [V26]; Medicare Part B covers RD nutrition therapy for diabetes and kidney disease at no cost [V25] | prediabetes-first-steps, heart-in-a-desi-kitchen (if they know the diagnosis) | missing |
| P-V7 | "My blood work came back bad" | Has numbers, no translation | Same as P-V6 [V26] | nothing for the general case (misroutes to meeting-day-plate on "work") | missing |
| P-V8 | "Stop eating junk" | Wants less ultra-processed food without a war | In an inpatient RCT people ate more and gained weight on an ultra-processed diet, and lost weight on the unprocessed one [V11]; ICMR-NIN guideline 15 says avoid UPFs and HFSS foods [V5] | journey-of-ultra-processed-food (science, not practical) | missing |
| P-V9 | "What's the best diet?" shopper | Comparing keto, carnivore, Mediterranean, vegan | DIETFITS: healthy low-fat vs healthy low-carb, no 12-month difference [V12]; Mediterranean diet trial re-analysed 2018 [V13] | after-the-diet (stopping diets), food-and-mood-careful | missing |
| P-V10 | "Is X bad for me?" single-food asker | Rice, eggs, milk, red meat, fruit, coffee, salt | Dietary cholesterol: patterns matter more than one number [V15]; coffee more often linked to benefit than harm [V14]; processed meat is Group 1 by strength of evidence, not by size of risk [V16][V17] | scattered (keep-your-dahi, chai-and-coffee-math, heart-in-a-desi-kitchen) | thin |
| P-V11 | Scary-headline reader | "aspartame cancer", "microplastics", "red meat cancer" | 33–40% of university press releases exaggerated, and news copied it [V20]; WHO on aspartame [V18] and microplastics [V19] | forward-checker (WhatsApp only), how-we-know | missing |
| P-V12 | Social-media-claim checker | "tiktok says", ACV, lemon water, detox, cortisol belly, seed oils, 75 hard | 55% of US adults use social media for health info at least occasionally; diet and nutrition was the most-seen health topic (72%) [V24]; detox evidence is low quality [V22] | forward-checker, ask-ai-better, the-11pm-reset-plan | thin |
| P-V13 | "Superfoods / immunity boost" buyer | Wants the one magic food | "No scientifically based or regulated definition" of superfood [V23] | flu-season-kitchen, why-we-skip-powders | thin |
| P-V14 | "What does a healthy plate look like?" | Wants a picture, not rules | Plate guides: Harvard [V3], Eatwell [V4], ICMR-NIN My Plate for the Day [V5], Philippines Pinggang Pinoy [V33] | half-in-the-box (portion), /plate page (not an article) | missing |
| P-V15 | "Healthy breakfast / lunch / dinner / snack ideas" | Wants defaults to repeat | Cooking dinner at home more often goes with a healthier diet [V30] | sunday-pot, cook-like-you-play, five-minute-protein-shelf (scattered; misroutes today) | thin |
| P-V16 | Vegetable skeptic | "i hate vegetables", "how many vegetables a day" | Only 10.0% of US adults meet vegetable intake [V28] | toddler-table (kids), save-the-sabzi | missing |
| P-V17 | The household changer | "my family eats unhealthy", "my kids eat junk", "husband won't eat vegetables", "mom cooks oily" | Division of responsibility: the adult decides what, when and where; the eater decides whether and how much [V27] | he-brought-home-mithai, one-pot-three-plates, toddler-table | thin |
| P-V18 | Habit-builder | "build healthy habits", "small changes", "one thing i can change" | Habit automaticity took 18 to a predicted 254 days (average 66); one missed day barely mattered [V9] | habits-take-two-months (cooking), one-missed-day, new-year-not-new-you | thin |
| P-V19 | "I'm bored of my food" | Rut, not a health problem | Finder already lands kal-ka-khana-remix | kal-ka-khana-remix, comfort-on-rotation, taste-it-make-it | none |
| P-V20 | "I want to cook more" | Motivated, unsure how | Around 90% of UK adults said they could cook a main dish from basic ingredients without help [V31]; frequent home cooking goes with better diet quality [V30] | first-time-cook, sunday-pot, cook-like-you-play | none |
| P-V21 | "I want to live longer" | Longevity wish | Finder lands longevity-without-hype | longevity-without-hype, who-lives-longest | none |
| P-V22 | Mood seeker | "food for anxiety", "i feel depressed", "better mood food" | Covered by a careful article; no help line shown for "depressed" | food-and-mood-careful, after-the-bad-day, low-spoon-kitchen | thin (routing + safety line) |
| P-V23 | Digestion asker | constipation, gas, bloating, reflux | NHS constipation self-help and GP triggers [V8] | gut-trouble (misroutes: "gas" goes to gas-station-dinner, "constipation" to glp1-companion) | none (routing only) |
| P-V24 | Skin asker | acne, dry skin, dark circles | Finder lands skin-and-food | skin-and-food | none |
| P-V25 | Money-first asker | "healthy food is too expensive" | Covered by budget articles; misroutes to delivery pieces | budget-desi-week, last-week-of-the-month | thin (Queen R owns) |
| P-V26 | Time-first asker | "no time to eat healthy" | Misroutes to jain-at-the-work-dinner | crunch-week-three-night-pot, sunday-pot, nothing-in-the-fridge | none (routing only) |
| P-V27 | Diagnosis named | cholesterol, BP, diabetes, thyroid, fatty liver, gout, IBS | Finder mostly correct | heart-in-a-desi-kitchen, diabetes-family-kitchen, thyroid-myths, fatty-liver, weight-does-the-work, gut-trouble | none |
| P-V28 | Life event | baby, breakup, divorce, retirement, new job, moving out, turning 30/40 | "turning 40" and "just moved out" misroute | fourth-trimester, eating-alone-after, first-year-retired, new-city-new-kitchen, lifting-at-forty-five, move-in-day | none (routing only) |
| P-V29 | "How much should I eat? / portion control" | Wants a number | Relish rule: no calorie counters; plate proportions are "not calorie or serving targets" [V3] | full-enough, half-in-the-box | thin (answered by the plate article) |
| P-V30 | "Am I eating enough? / I skip meals" | Possibly under-eating | Overlaps Queen B (small appetites) | gain-weight-the-right-way, strong-at-65, meals-for-a-busy-brain | thin (Queen B) |
| P-V31 | "Clean eating" seeker | Uses words Relish bans | Word is banned in copy, but people type it | nothing (misroutes to half-in-the-box via "clean plate") | missing (route to starter; never echo the word) |
| P-V32 | Weight-wish starter | "i want to lose weight", "get in shape", "i'm overweight" | Finder lands lose-fat-keep-your-mind (good) except "get in shape" (none) and "i want to be fit" (never-big-enough) | lose-fat-keep-your-mind, gym-beginner-plate, side-quests | none (routing only) |
| P-V33 | Self-care / wellness phrasing | "take care of myself", "self care", "nourish myself", "wellness" | Misroutes to never-big-enough / feeding-a-parent | nothing | missing (hub) |
| P-V34 | One-word / help-me visitor | "help", "help me", "what do i do", "im lost" | Could also be someone not okay; needs a gentle "need help now?" link | nothing | missing (hub + quiet help link) |
| P-V35 | Non-English vague wish | "quiero comer más sano", "gusto kong kumain ng masustansya", "healthy khana kaise khaye", "ana ayez akol sehi" | Plate guides exist in the communities' own institutions [V5][V33]; MiPlato UNRESOLVED (site unreachable this session) | nothing (misroutes to stronger-not-just-bigger etc.) | missing (lexicon) |
| P-V36 | Typo / slang wisher | "i wnat to eat helthier", "tryna eat better", "finna get healthy fr" | Typos of generic words become anchors (code bug, `raw/finder-rules.md`) | nothing | missing (lexicon + R2) |
| P-V37 | "Healthy lifestyle / whole foods" | Wants the big picture | Misroutes to built-to-move, back-on-track | nothing | missing (starter) |
| P-V38 | "Food makes me feel bad / heavy / sluggish" | After-meal symptoms, vague | the-day-after-the-feast is fine for "heavy" | the-day-after-the-feast, gut-trouble | thin (feel-better article) |
| P-V39 | Supplement / vitamin asker | "should i take vitamins", "boost immunity" | Relish is no-supplement; existing articles explain | why-we-skip-powders, iron-food-or-tablet, cravings-arent-a-vitamin-message | none (routing only) |
| P-V40 | "Always tired" typer who gets an emergency card | Ordinary wish triggers "doctor today" | NHS: see a GP (non-urgent) if tired for a few weeks for no clear reason [V7] | medical card + photo-day-calm (wrong) | missing (safety fix + energy article) |

Counts: 40 personas; 19 missing, 11 thin, 10 none (7 of the "none" rows need finder routing only, fixed by the lexicon below).

## Proposed new articles
Kinds are from catalog.json. All sources were fetched this session; facts used are in `raw/what-matters-most.md` and `raw/claims-and-headlines.md`. No calorie numbers in copy (Hall's kcal figure stays in the research note). Weight-neutral by default.

| slug | title (≤6 words, sister voice) | kind | months | personas | the practical promise (1 line) | 3–6 verified sources |
|---|---|---|---|---|---|---|
| healthier-for-your-life | Healthier, for your actual life | start | any | P-V1, P-V4, P-V33, P-V34, P-V37 | The hub: "tell me your one constraint" (time, money, family, a diagnosis, energy, just curious) → one article each; the landing for every vague query | WHO healthy diet [V1]; GBD diet 2019 [V2]; Harvard plate [V3]; ICMR-NIN 2024 [V5] |
| eat-better-start-here | Eat better? These five matter | start | any | P-V1, P-V4, P-V5, P-V31, P-V37 | The short list every guideline agrees on (half the plate plants, whole grains, pulses and nuts, less salt, water over sugary drinks, less ultra-processed), ranked by how much each matters | WHO [V1]; GBD 2019 [V2]; Harvard plate [V3]; Eatwell [V4]; ICMR-NIN 2024 [V5]; DGA site [V6] |
| first-week-eating-better | Your first week, one swap | start | any (push Jan, Sep) | P-V4, P-V18, P-V5 | Seven days, one added thing a day, tied to something you already do; a missed day doesn't reset anything | Lally habit study via BPS [V9]; WHO [V1]; Harvard plate [V3] |
| feel-better-food-first | Feeling off? What food can do | start | any | P-V2, P-V22, P-V38, P-V33 | Sort "feel better" into energy, mood, gut, sleep; what food can change in a week, what it can't, and the "see a GP if" lines | NHS tiredness [V7]; NHS constipation [V8]; WHO [V1] |
| more-energy-honestly | More energy, the boring truth | science | any (push Feb, Nov) | P-V3, P-V40 | Regular meals, sleep, iron check, caffeine timing; the list in order, and when tiredness is a GP visit, not a food fix | NHS tiredness [V7]; Poole coffee umbrella [V14]; WHO [V1] |
| doctor-said-eat-better | Doctor said "eat better"? Ask this | start | any | P-V6, P-V7 | Three questions to ask back (which number, what target, can I see a dietitian), which Relish article fits each lab, and the counselling you can ask for | USPSTF 2020 [V26]; Medicare MNT [V25]; WHO [V1] |
| no-best-diet | There's no best diet. Good. | science | any (push Jan) | P-V9, P-V13 | Named diets tie when food quality is matched; pick the pattern you can keep, and here's how the trials show it | DIETFITS [V12]; PREDIMED 2018 [V13]; Harvard superfoods [V23]; WHO [V1] |
| is-this-food-bad | Is this food bad? Ask better | science | any | P-V10 | Swap "is X bad" for three questions: compared with what, how much, how often; worked for rice, eggs, coffee, red meat, fruit, salt | Carson AHA 2020 [V15]; Poole 2017 [V14]; WHO meat Q&A [V17]; IARC Q&A [V16]; WHO [V1] |
| scary-food-headline | Scary food headline? Read this first | science | any | P-V11 | A four-line check (people or mice, linked or caused, how much risk, who said it) applied to aspartame, red meat, microplastics | Sumner 2014 BMJ [V20]; WHO aspartame [V18]; IARC Q&A [V16]; WHO microplastics [V19]; Nagler 2014 [V21] |
| seen-it-on-social | Saw it on TikTok? Check first | mind | any | P-V12, P-V13 | The common reels sorted: detox and cleanses, seed oils, superfoods, "what I eat in a day"; what's true, what's selling | KFF 2025 [V24]; NCCIH detox [V22]; AHA omega-6 advisory [V32]; Harvard superfoods [V23] |
| less-junk-no-war | Less junk, no war | rescue | any | P-V8, P-V31 | Not a ban: make the default meal easier than the packet (shelf, freezer, one swap per day), why ultra-processed food is easy to overeat | Hall 2019 RCT [V11]; ICMR-NIN 2024 guideline 15 [V5]; WHO [V1] |
| plate-in-any-kitchen | One plate, any kitchen | cook | any | P-V14, P-V29, P-V35 | The half-plants plate drawn as a thali, a taco plate, rice-and-ulam, a stew bowl; proportions, not portions | Harvard plate [V3]; Eatwell [V4]; ICMR-NIN My Plate [V5]; FAO Philippines FBDG [V33] |
| easy-default-meals | Breakfast, lunch, dinner: on repeat | cook | any | P-V15, P-V26 | Three default meals and two snacks you can repeat all week (plant + protein + starch formula), with "tired" versions | Wolfson 2015 home cooking [V30]; Harvard plate [V3]; ICMR-NIN 2024 [V5] |
| vegetables-for-skeptics | Vegetables, for the unconvinced | cook | any (push Jun–Sep) | P-V16 | Roast, char, hide in dal or sauce, frozen counts; start with the two you tolerate | Lee 2022 MMWR [V28]; WHO 400 g [V1]; Harvard plate [V3] |
| change-the-house-gently | Changing how the house eats | home | any | P-V17 | You set what's served and when; they choose how much. Add before you remove, one shared dish at a time | Satter DOR via Penn State [V27]; Wolfson 2015 [V30]; WHO [V1] |

Merged on purpose: "healthy snacks" is inside easy-default-meals; "how much should I eat" is answered by plate-in-any-kitchen (proportions, never targets); "am I eating enough" and small appetites go to Queen B; money-first goes to Queen R.

## Search lexicon
Two kinds of topic. `vague-*` topics (plain wishes, where to start, self-critic, first week, feel better, life change) only fire in the finder's second pass, when nothing specific matched (rule R5 in `raw/finder-rules.md`). `starter-*` topics are specific enough to compete normally. The first listed article is the best answer. Existing slugs follow the proposed ones, so the topic works today (the finder ignores slugs that don't exist yet). `merge-lexicon.mjs` does not yet read `research/19-everyone`; add it to the sweep list (`raw/finder-rules.md`, change M1).

```json
{
  "vague-eat-healthier": {
    "phrases": ["i want to eat healthier", "eat healthier", "eat healthy", "eat more healthy", "eat better", "eating better", "eat right", "eat well", "eating healthy", "start eating healthy", "how to eat healthy", "how to eat healthier", "how do i eat healthy", "how do people eat healthy", "healthy eating", "healthy eating tips", "simple healthy eating tips", "healthy eating for beginners", "nutrition for beginners", "nutrition basics", "i want to be healthy", "i want to be healthier", "i want to get healthy", "be healthy", "be healthier", "how to be healthy", "get healthy", "wanna be healthy", "wanna eat healthy", "wanna eat better", "tryna eat better", "trying to eat better", "trying to eat healthy", "finna eat better", "finna get healthy", "lowkey want to eat better", "i want to be a healthier person", "healthy lifestyle", "healthier lifestyle", "whole foods diet", "eat more whole foods", "eat real food", "eat clean", "clean eating", "clean eating for beginners", "balanced diet", "what is a balanced diet", "what does healthy eating look like", "what is healthy eating", "is my diet healthy", "rate my diet", "what should i eat to be healthy", "what are the healthiest foods", "healthiest food", "healthiest foods to eat", "i want to eat helthier", "eat helthy", "eat healthey", "eat healtheir", "eat healty", "helthy food", "healty food", "eat helthier", "i wnat to eat healthier", "healthy khana", "healthy khana kaise khaye", "healthy khana khana hai", "khana healthy banana hai", "mujhe healthy banna hai", "healthy banna hai", "sehatmand khana", "acha khana khana hai", "healthy eating kaise shuru kare", "quiero comer más sano", "quiero comer mas sano", "quiero comer saludable", "comer saludable", "comer sano", "como comer sano", "alimentación saludable", "alimentacion saludable", "gusto kong kumain ng masustansya", "gusto ko maging healthy", "kumain ng masustansya", "masustansyang pagkain", "ana ayez akol sehi", "akl sehi", "akel sehi", "ich will gesünder essen", "je veux manger plus sainement"],
    "words": ["masustansya", "saludable", "sehatmand", "nutritious", "wholesome"],
    "articles": ["eat-better-start-here", "healthier-for-your-life", "first-week-eating-better", "new-year-not-new-you", "read-the-back"]
  },
  "vague-where-to-start": {
    "phrases": ["where do i start", "where do i even start", "where to start", "where to start eating healthy", "how do i start", "how to start", "how to start eating healthy", "i want to start eating healthy but dont know how", "i dont know where to start", "idk where to start", "i dont know anything about nutrition", "i know nothing about food", "so much conflicting nutrition advice", "conflicting nutrition advice", "everyone says something different", "so confused about food", "confused about nutrition", "what actually matters", "what actually matters in nutrition", "what matters most", "help me eat better", "i need help with food", "i need help with my diet", "help with my eating", "im lost", "im lost with food", "what do i do", "what do i even eat", "eating healthy is hard", "eating healthy is overwhelming", "too much information about food", "kahan se shuru karu", "kaha se shuru kare", "por dónde empiezo", "por donde empiezo", "saan ako magsisimula"],
    "words": ["overwhelmed", "beginner"],
    "articles": ["healthier-for-your-life", "eat-better-start-here", "first-week-eating-better", "how-we-know", "back-on-track"]
  },
  "vague-self-critic": {
    "phrases": ["fix my diet", "fix my eating", "improve my diet", "improve my eating", "my diet is terrible", "my diet is bad", "my diet is awful", "my diet sucks", "my eating sucks", "my eating is terrible", "i eat like garbage", "i eat like trash", "i eat like crap", "i eat so bad", "i eat so badly", "i eat terrible", "my diet is trash", "my diet is a mess", "i need to get my life together", "get my life together", "get my eating together", "i keep failing at eating healthy", "i always fail at eating healthy", "nothing works", "ive tried everything", "i have no discipline with food", "i want to change my eating", "i want to change", "i want to be better", "change my diet", "overhaul my diet", "mera diet kharab hai", "main bahut junk khata hoon", "main bahut junk khati hoon"],
    "words": ["overhaul"],
    "articles": ["eat-better-start-here", "first-week-eating-better", "commit-to-the-comeback", "healthier-for-your-life", "rules-that-bend"]
  },
  "vague-first-week": {
    "phrases": ["build healthy habits", "healthier habits", "healthy habits", "small changes", "small changes to eat healthier", "one small change", "one thing i can change", "one change at a time", "easy changes to my diet", "simple swaps", "healthy swaps", "baby steps eating healthy", "first week eating healthy", "one week plan", "7 day healthy eating start", "start small", "tiny habits food", "how long to build a habit", "how to make healthy eating stick", "make it stick", "start eating better this week", "aaj se healthy"],
    "words": ["swaps"],
    "articles": ["first-week-eating-better", "habits-take-two-months", "one-missed-day", "new-year-not-new-you", "pair-it-with-a-treat"]
  },
  "vague-feel-better": {
    "phrases": ["i want to feel better", "feel better", "feeling better", "how to feel better", "i want to feel good", "feel good in my body", "i want to feel like myself again", "feel like myself again", "i feel gross", "i feel gross all the time", "i feel like crap", "i feel like shit", "i feel blah", "i feel off", "i feel heavy", "i feel sluggish", "feel sluggish after eating", "i feel bad after i eat", "food makes me feel bad", "food makes me feel gross", "feel lighter", "i want to feel lighter", "feel better about food", "i want to take care of myself", "take care of myself", "self care", "self care food", "nourish myself", "wellness", "feel human again", "i dont feel good", "i dont feel right", "acha feel karna hai", "quiero sentirme mejor", "me siento mal", "gusto kong gumaan ang pakiramdam"],
    "words": ["sluggish", "blah"],
    "articles": ["feel-better-food-first", "more-energy-honestly", "eat-better-start-here", "gut-trouble", "low-spoon-kitchen"]
  },
  "starter-energy": {
    "phrases": ["i want more energy", "i want to have more energy", "how to have more energy", "i need more energy", "how to get more energy", "i need energy for work", "no energy", "i have no energy", "zero energy", "low energy", "low energy all day", "always tired", "tired all the time", "im always tired", "why am i so tired", "why am i always tired", "always exhausted", "exhausted all the time", "foods for energy", "energy foods", "food for energy", "what to eat for energy", "best food for energy", "energy crash", "energy crash after lunch", "brain fog", "foggy all day", "running on empty", "tired after eating", "sleepy after eating", "thakan rehti hai", "hamesha thaka hua", "hamesha thaki hui", "energy nahi hai", "quiero tener más energía", "quiero tener mas energia", "me siento cansado", "me siento cansada", "siempre cansado", "siempre cansada", "laging pagod", "wala akong lakas", "ana ta3ban", "ana ta3bana"],
    "words": ["energy", "fatigue", "fatigued", "drained", "cansado", "cansada", "pagod", "thakan"],
    "articles": ["more-energy-honestly", "feel-better-food-first", "meeting-day-plate", "after-a-bad-night", "tired-runner-check-iron"]
  },
  "starter-mood": {
    "phrases": ["food for anxiety", "food for mood", "better mood food", "can food help my mood", "can food help my mental health", "food and mental health", "i feel depressed", "feeling depressed", "i feel sad all the time", "feel low all the time", "mood swings", "mood swings food", "food for stress", "food and anxiety", "does food affect mood", "eat for my mental health", "food for low mood", "gut brain mood", "mood food", "mera mood off rehta hai", "comida para la ansiedad"],
    "words": ["mood", "anxious", "anxiety"],
    "articles": ["food-and-mood-careful", "feel-better-food-first", "after-the-bad-day", "low-spoon-kitchen", "chai-and-coffee-math"]
  },
  "starter-doctor-said": {
    "phrases": ["doctor told me to eat better", "doctor said eat better", "doctor said eat healthier", "doctor said change my diet", "my doctor said i need to change my diet", "my doctor said to eat healthy", "doctor wants me to eat better", "doctor said lose weight", "doctor said watch what i eat", "my blood work came back bad", "blood work came back bad", "bad blood test results", "blood test results bad", "my labs are bad", "my labs came back high", "my numbers are bad", "my numbers are high", "annual physical results", "what do my blood test results mean", "can i see a dietitian", "how to find a dietitian", "does insurance cover a dietitian", "dietitian referral", "doctor gave me no advice", "doctor ne kaha healthy khao", "doctor ne diet change bola", "el doctor me dijo que comiera mejor", "sabi ng doktor kumain ng masustansya"],
    "words": ["dietitian", "dietician", "labs", "bloodwork"],
    "articles": ["doctor-said-eat-better", "prediabetes-first-steps", "heart-in-a-desi-kitchen", "screen-at-23", "fatty-liver"]
  },
  "starter-junk": {
    "phrases": ["stop eating junk", "stop eating junk food", "eat less junk", "i eat too much junk", "i eat so much junk", "i only eat junk", "junk food addiction", "addicted to junk food", "stop eating processed food", "eat less processed food", "less processed food", "cut out processed food", "i eat fast food every day", "fast food every day", "i only eat takeout", "i live on chips", "i live on instant noodles", "too many snacks from packets", "how to stop eating chips", "how to quit junk food", "cut junk food", "junk khana band karna hai", "junk food chhodna hai", "dejar la comida chatarra", "comida chatarra"],
    "words": ["junk", "chatarra"],
    "articles": ["less-junk-no-war", "journey-of-ultra-processed-food", "the-app-at-10pm", "decide-before-youre-hungry", "five-minute-protein-shelf"]
  },
  "starter-best-diet": {
    "phrases": ["best diet", "the best diet", "what is the best diet", "best diet for me", "what diet should i follow", "what diet should i do", "which diet is best", "healthiest diet", "healthiest diet in the world", "best diet in the world", "keto vs low fat", "low carb vs low fat", "carnivore diet", "is carnivore diet healthy", "is the carnivore diet good", "paleo or keto", "vegan vs keto", "should i go vegan", "mediterranean diet", "is the mediterranean diet the best", "blood type diet", "diet for my body type", "superfoods", "best superfoods", "what are superfoods", "best foods to eat", "sabse accha diet", "cual es la mejor dieta", "mejor dieta"],
    "words": ["carnivore", "superfood", "superfoods", "mediterranean"],
    "articles": ["no-best-diet", "eat-better-start-here", "after-the-diet", "plant-bowl-math", "your-dna-is-not-a-meal-plan"]
  },
  "starter-is-it-bad": {
    "phrases": ["is rice bad", "is rice bad for you", "are eggs healthy", "are eggs bad", "are eggs bad for cholesterol", "eggs and cholesterol", "is milk bad", "is milk bad for you", "is red meat bad", "is red meat bad for you", "is fruit bad", "is fruit too much sugar", "is fruit sugar bad", "is coffee healthy", "is coffee bad for you", "is salt bad", "are carbs bad", "is bread bad", "is sugar bad", "is oat milk healthy", "is ghee healthy", "is potato bad", "is it bad for me", "is this food bad", "is this healthy", "is it healthy", "kya chawal kharab hai", "kya anda healthy hai", "es malo el arroz"],
    "words": [],
    "articles": ["is-this-food-bad", "how-we-know", "surprises-from-the-lab", "heart-in-a-desi-kitchen", "chai-and-coffee-math"]
  },
  "starter-headline": {
    "phrases": ["does red meat cause cancer", "red meat cancer", "processed meat cancer", "bacon cancer", "aspartame cancer", "is aspartame safe", "diet coke cancer", "are artificial sweeteners safe", "artificial sweeteners cancer", "microplastics in food", "microplastics", "microplastics in water", "i saw a news story", "news said", "a study said", "new study says", "i read that", "headline said", "scary food news", "food news", "is it true that", "gmo foods safe", "are gmos bad", "is organic worth it", "is organic healthier", "pesticides on vegetables", "news mein aaya"],
    "words": ["aspartame", "microplastic", "microplastics", "headline", "headlines", "sweetener", "sweeteners", "gmo", "gmos", "organic", "pesticides"],
    "articles": ["scary-food-headline", "how-we-know", "who-paid-for-that-study", "forward-checker", "journey-of-ultra-processed-food"]
  },
  "starter-social-claim": {
    "phrases": ["tiktok says", "i saw on tiktok", "saw it on tiktok", "instagram says", "an influencer said", "influencer said", "youtube doctor said", "a reel said", "does apple cider vinegar work", "apple cider vinegar", "acv before meals", "lemon water in the morning", "lemon water", "detox", "detox drink", "detox tea", "juice cleanse", "liver cleanse", "gut reset", "colon cleanse", "seed oils", "are seed oils bad", "is seed oil toxic", "seed oils inflammation", "cortisol belly", "cortisol face", "hormone balance diet", "balance my hormones with food", "anti inflammatory diet", "inflammation diet", "what i eat in a day", "75 hard", "raw milk", "is raw milk healthy", "alkaline water", "boost immunity", "immunity boosting foods", "tiktok pe dekha", "reel mein dekha", "vi en tiktok", "nakita ko sa tiktok"],
    "words": ["tiktok", "influencer", "reel", "reels", "cleanse", "detox", "acv", "cortisol", "inflammation"],
    "articles": ["seen-it-on-social", "scary-food-headline", "forward-checker", "ask-ai-better", "the-11pm-reset-plan"]
  },
  "starter-plate": {
    "phrases": ["healthy plate", "what does a healthy plate look like", "what should my plate look like", "how to build a healthy plate", "plate method", "half plate vegetables", "my plate", "myplate", "healthy eating plate", "eatwell guide", "how much should i eat", "how much food should i eat", "how much rice should i eat", "portion control", "portion sizes", "how big should my portions be", "how many vegetables a day", "how much fruit a day", "my plate for the day", "thali kaisi honi chahiye", "pinggang pinoy", "mi plato", "el plato saludable"],
    "words": ["portions", "myplate"],
    "articles": ["plate-in-any-kitchen", "eat-better-start-here", "full-enough", "half-in-the-box", "gym-beginner-plate"]
  },
  "starter-meal-ideas": {
    "phrases": ["healthy meal ideas", "healthy breakfast", "healthy breakfast ideas", "healthy lunch", "healthy lunch ideas", "healthy dinner", "healthy dinner ideas", "easy healthy recipes", "easy healthy meals", "quick healthy meals", "healthy meals for the week", "what should i eat", "what should i eat today", "idk what to eat", "i dont know what to eat", "what to eat every day", "same healthy meals every day", "healthy snacks", "healthy snack ideas", "what to snack on", "snacks that keep me full", "i never eat breakfast", "breakfast ideas", "no time to eat healthy", "healthy food fast", "aaj kya khau", "kya khana chahiye", "que comer hoy", "ano ang kakainin ko"],
    "words": ["recipes", "snacks"],
    "articles": ["easy-default-meals", "sunday-pot", "cook-like-you-play", "five-minute-protein-shelf", "nothing-in-the-fridge"]
  },
  "starter-vegetables": {
    "phrases": ["i hate vegetables", "i dont like vegetables", "dont like veggies", "hate veggies", "eat more vegetables", "eat more veggies", "how to eat more vegetables", "how to like vegetables", "vegetables taste bad", "vegetables are boring", "picky eater adult", "adult picky eater", "how many vegetables a day", "do frozen vegetables count", "sneak vegetables in", "my husband wont eat vegetables", "my wife wont eat vegetables", "sabzi pasand nahi", "sabzi nahi khata", "no me gustan las verduras", "ayoko ng gulay"],
    "words": ["veggies", "vegetables", "verduras", "gulay"],
    "articles": ["vegetables-for-skeptics", "toddler-table", "save-the-sabzi", "one-pot-three-plates", "kitchen-lab"]
  },
  "starter-household": {
    "phrases": ["my family eats unhealthy", "my family eats junk", "my kids eat junk", "my kids only eat junk", "my husband eats junk", "my wife eats junk", "get my family to eat healthy", "make my family eat healthier", "my mom keeps cooking oily food", "my mom cooks too much oil", "too much oil at home", "my parents eat unhealthy", "my roommate eats junk", "change how my family eats", "healthy food for the whole family", "family wont eat healthy", "ghar mein sab oily khate hain", "mummy bahut oil dalti hai", "mi familia come mal", "ang pamilya ko ay kumakain ng hindi masustansya"],
    "words": [],
    "articles": ["change-the-house-gently", "he-brought-home-mithai", "one-pot-three-plates", "toddler-table", "no-aunty-im-full"]
  },
  "starter-bored": {
    "phrases": ["im bored of my food", "bored of my food", "bored of eating the same thing", "same food every day", "eating the same thing every day", "food is boring", "my meals are boring", "food rut", "stuck in a food rut", "new dinner ideas", "something new to cook", "tired of the same meals", "roz wahi khana", "roz same khana", "aburrido de la misma comida"],
    "words": ["rut"],
    "articles": ["kal-ka-khana-remix", "comfort-on-rotation", "taste-it-make-it", "kitchen-lab", "cook-like-you-play"]
  },
  "starter-cook-more": {
    "phrases": ["i want to cook more", "cook more", "cook more at home", "cook at home more", "start cooking", "learn to cook", "learn to cook healthy", "i want to stop ordering food", "stop ordering takeout", "stop ordering doordash", "how to cook more often", "cook instead of ordering", "khana banana seekhna hai", "quiero cocinar más", "aprender a cocinar"],
    "words": [],
    "articles": ["first-time-cook", "sunday-pot", "cook-like-you-play", "delivery-math", "the-app-at-10pm"]
  },
  "vague-life-event": {
    "phrases": ["turning 30", "just turned 30", "im 30 now", "new chapter", "fresh start", "big life change", "new year new me", "new me", "starting a new chapter", "time to get healthy", "finally getting healthy", "this is my year", "nueva vida", "nayi shuruaat", "bagong simula"],
    "words": [],
    "articles": ["healthier-for-your-life", "first-week-eating-better", "screen-at-23", "new-year-not-new-you"]
  },
  "starter-turning-40": {
    "phrases": ["turning 40", "turning forty", "im 40 now", "just turned 40", "turning 45", "turning 50", "just turned 50", "im 50 now", "over 40 eating", "eating after 40", "health after 40", "midlife health", "40 and out of shape", "getting older body changing", "i feel old", "feeling old", "40 ke baad diet"],
    "words": ["midlife"],
    "articles": ["lifting-at-forty-five", "deep-sleep-after-40", "menopause-bones", "screen-at-23"]
  },
  "starter-moving-out": {
    "phrases": ["just moved out", "moved out of my parents house", "first time living alone", "living alone for the first time", "my first apartment", "first apartment food", "im in college", "college student food", "freshman year eating", "new to cooking for myself", "cooking for myself for the first time", "pehli baar akela reh raha hoon", "pehli baar akeli reh rahi hoon", "me mudé solo", "living on my own now"],
    "words": ["freshman"],
    "articles": ["move-in-day", "first-time-cook", "new-city-new-kitchen", "dorm-protein-no-stove"]
  },
  "starter-tried-everything": {
    "phrases": ["nothing works", "nothing works for me", "ive tried everything", "i tried every diet", "tried every diet", "every diet fails", "diets never work for me", "i always give up", "i keep quitting", "why cant i stick to anything", "sab try kar liya", "kuch kaam nahi karta", "ya probé de todo", "nothing ever sticks", "i fail every time"],
    "words": [],
    "articles": ["commit-to-the-comeback", "after-the-diet", "habits-take-two-months", "first-week-eating-better"]
  },
  "starter-money": {
    "phrases": ["healthy food is too expensive", "eating healthy is expensive", "healthy eating is expensive", "healthy food costs too much", "eat healthy cheap", "cheap healthy meals", "healthy on a budget", "cant afford to eat healthy", "cant afford healthy food", "why is healthy food so expensive", "healthy food on a tight budget", "sasta healthy khana", "comer sano barato", "murang masustansyang pagkain", "broke but want to eat healthy"],
    "words": [],
    "articles": ["budget-desi-week", "last-week-of-the-month", "supermarket-is-takeout", "order-out-by-budget"]
  },
  "starter-fitness-wish": {
    "phrases": ["i want to be fit", "be fit", "get fit", "get in shape", "getting in shape", "i want to get in shape", "out of shape", "im out of shape", "how to get fit", "fitness for beginners", "start working out", "i want to exercise more", "fit hona hai", "ponerme en forma", "quiero estar en forma"],
    "words": [],
    "articles": ["gym-beginner-plate", "side-quests", "pair-it-with-a-treat", "get-lean-without-losing-it"]
  },
  "starter-weight-wish": {
    "phrases": ["quiero bajar de peso", "bajar de peso", "quiero adelgazar", "gusto kong pumayat", "pumayat", "weight kam karna hai", "wazan kam karna hai", "motapa kam karna hai", "i want to lose a little weight", "lose weight healthy way", "lose weight without dieting", "perder peso", "quiero perder peso", "magpapayat", "patla hona hai"],
    "words": ["adelgazar", "pumayat"],
    "articles": ["lose-fat-keep-your-mind", "get-lean-without-losing-it", "after-the-diet"]
  },
  "starter-supplements": {
    "phrases": ["should i take vitamins", "do i need vitamins", "do i need a multivitamin", "should i take a multivitamin", "should i take supplements", "what supplements should i take", "best vitamins", "vitamins for energy", "immune boosting foods", "boost my immune system", "immunity foods", "konsa vitamin lena chahiye", "debo tomar vitaminas", "are supplements worth it", "vitamin gummies worth it"],
    "words": ["multivitamin", "multivitamins", "vitaminas"],
    "articles": ["why-we-skip-powders", "iron-food-or-tablet", "cravings-arent-a-vitamin-message", "flu-season-kitchen"]
  },
  "starter-less-meat": {
    "phrases": ["eat less meat", "eating less meat", "cut back on meat", "less meat more plants", "flexitarian", "part time vegetarian", "go vegetarian", "should i go vegetarian", "meatless monday", "plant based for beginners", "more plant based", "kam non veg", "comer menos carne", "reduce meat", "less red meat"],
    "words": ["flexitarian"],
    "articles": ["plant-bowl-math", "vegetarian-muscle", "vegetarian-and-jain-gaps", "no-best-diet"]
  },
  "starter-night-eating": {
    "phrases": ["stop eating at night", "eating at night", "night snacking", "midnight snacking", "late night eating", "i eat too much at night", "snacking after dinner", "cant stop snacking at night", "raat ko bhookh", "raat ko khana band", "comer de noche", "hungry at night", "always hungry at night", "fridge raid at night", "late night munchies"],
    "words": [],
    "articles": ["after-dinner-meetha", "the-late-dinner-clock", "decide-before-youre-hungry"]
  },
  "starter-eating-enough": {
    "phrases": ["am i eating enough", "i dont eat enough", "i dont eat much", "not eating enough", "i skip meals", "i only eat once a day", "one meal a day by accident", "too busy to eat", "no appetite lately", "khana kam khata hoon", "khana kam khati hoon", "i barely eat", "i eat like a bird", "eating too little", "forget to eat all day"],
    "words": [],
    "articles": ["gain-weight-the-right-way", "meals-for-a-busy-brain", "strong-at-65", "plate-in-any-kitchen"]
  },
  "starter-digestion": {
    "phrases": ["gas after eating", "so much gas", "gassy after eating", "farting a lot", "constipation", "constipated", "cant poop", "havent pooped in days", "need more fiber", "eat more fiber", "how to get more fiber", "bloated all the time", "always bloated", "stomach feels heavy", "pet saaf nahi hota", "kabz", "gas banti hai", "estreñimiento"],
    "words": ["constipation", "constipated", "fiber", "fibre", "gassy", "kabz"],
    "articles": ["gut-trouble", "feel-better-food-first", "keep-your-dahi", "the-day-after-the-feast"]
  }
}
```

## Safety notes
- **Bug: "always tired" fires the "doctor today" card.** The round-4 topic `sleep-red-flags` (17-audiences/q-side-quests-sleep) matches `SAFETY_TOPIC` and `MEDICAL_TOPIC` in merge-lexicon, so "always tired", "restless legs", "sleep apnea", "stop breathing at night" and "fall asleep driving" all land in `safety.medical`. The card says "This one's for a doctor today, not a food article." NHS guidance on tiredness is a non-urgent GP visit "if you've been feeling tired for a few weeks" [V7]. Fix (change M2): keep "stop breathing at night" and "fall asleep driving" as medical; route "always tired", "restless legs", "sleep apnea" to articles (more-energy-honestly, snoring-isnt-funny), and have those articles carry the GP line.
- **Bare "help", "help me", "what do i do", "i can't do this"** should land on the hub with a quiet line above it: "If you're not okay right now, not just with food, here's who to call" (links to the crisis card). Don't assume crisis, but don't hide the line. "i can't do this anymore" is already a crisis phrase; keep it there.
- **Mood queries** ("i feel depressed", "i feel sad all the time", "feel low all the time") are not crisis words, but the answer should show a small mental-health line (988 in the US, Tele-MANAS 14416 in India, both already in `safety.json`) under the article, not as a takeover card. Propose a fifth, soft safety group `mood` that adds a footer line, not a card.
- **Vague wish plus weight or ED words.** "what i eat in a day" and "how much should i eat" are fine on their own. "how much should i eat to lose 10 pounds in a week" must still hit the existing ED regex first. The vague topics never list calorie or target phrases, and rule R1 runs after the safety check.
- **"I barely eat / I skip meals / I eat like a bird"** (topic `starter-eating-enough`) can be under-fuelling, an eating disorder, or a busy day. The landing articles must open with a no-judgement "if food feels scary or you're cutting on purpose" line linking recovery-first, and Queen B should review the topic before it ships.
- **Food insecurity inside vague money wishes** ("healthy food is too expensive", "can't afford to eat healthy") should add the `food` help card: add "cant afford to eat healthy", "cant afford healthy food", "healthy food is too expensive for me" to EXTRA.food (verified lines are already in safety.json).
- **"Clean eating" / "detox"** queries are routed, but the article never repeats the words (house rule). Echo the reader's intent ("you want to feel lighter"), not the label.
- Group-specific services: none new verified by this queen. Spanish-language MiPlato is UNRESOLVED (myplate.gov unreachable this session); Queen I should verify Spanish and Tagalog lines.

## Sources
All fetched this session (2026-11-15); detail in the raw files.
- [V1] WHO, Healthy diet fact sheet (26 Jan 2026) — https://www.who.int/news-room/fact-sheets/detail/healthy-diet
- [V2] GBD 2017 Diet Collaborators, Health effects of dietary risks in 195 countries, 1990–2017, Lancet 2019 — https://doi.org/10.1016/S0140-6736(19)30041-8 (abstract via Europe PMC, PMID 30954305)
- [V3] Harvard T.H. Chan School, Healthy Eating Plate — https://nutritionsource.hsph.harvard.edu/healthy-eating-plate/
- [V4] NHS, The Eatwell Guide — https://www.nhs.uk/live-well/eat-well/food-guidelines-and-food-labels/the-eatwell-guide/
- [V5] ICMR-NIN, Dietary Guidelines for Indians 2024 (PDF, text read) — https://www.nin.res.in/dietaryguidelines/pdfjs/locale/DGI_2024.pdf
- [V6] USDA/HHS, DietaryGuidelines.gov (new edition; page names no years) — https://www.dietaryguidelines.gov/
- [V7] NHS, Tiredness and fatigue — https://www.nhs.uk/conditions/tiredness-and-fatigue/
- [V8] NHS, Constipation — https://www.nhs.uk/conditions/constipation/
- [V9] BPS Research Digest, How to form a habit (reports Lally et al. 2010, Eur J Soc Psychol, doi 10.1002/ejsp.674; paper itself not opened) — https://bps.org.uk/research-digest/how-form-habit
- [V11] Hall KD et al., Ultra-processed diets cause excess calorie intake and weight gain, Cell Metab 2019 — https://doi.org/10.1016/j.cmet.2019.05.008
- [V12] Gardner CD et al., DIETFITS, JAMA 2018 — https://doi.org/10.1001/jama.2018.0245
- [V13] Estruch R et al., PREDIMED (2018 republication), NEJM — https://doi.org/10.1056/NEJMoa1800389
- [V14] Poole R et al., Coffee consumption and health: umbrella review, BMJ 2017 — https://doi.org/10.1136/bmj.j5024
- [V15] Carson JAS et al., Dietary cholesterol and cardiovascular risk, AHA science advisory, Circulation 2020 — https://doi.org/10.1161/CIR.0000000000000743
- [V16] IARC Monographs Vol. 114 Q&A, red and processed meat (PDF, text read) — https://www.iarc.who.int/wp-content/uploads/2018/07/Monographs-QA_Vol114.pdf
- [V17] WHO Q&A, Carcinogenicity of red and processed meat — https://www.who.int/news-room/questions-and-answers/item/cancer-carcinogenicity-of-the-consumption-of-red-meat-and-processed-meat
- [V18] WHO news, Aspartame hazard and risk assessment results released (14 Jul 2023) — https://www.who.int/news/item/14-07-2023-aspartame-hazard-and-risk-assessment-results-released
- [V19] WHO news, WHO calls for more research into microplastics (22 Aug 2019) — https://www.who.int/news/item/22-08-2019-who-calls-for-more-research-into-microplastics-and-a-crackdown-on-plastic-pollution
- [V20] Sumner P et al., Exaggeration in health science news and press releases, BMJ 2014 — https://doi.org/10.1136/bmj.g7015
- [V21] Nagler RH, Adverse outcomes associated with media exposure to contradictory nutrition messages, J Health Commun 2014 — https://doi.org/10.1080/10810730.2013.798384
- [V22] NCCIH, "Detoxes" and "Cleanses": What You Need To Know — https://www.nccih.nih.gov/health/detoxes-and-cleanses-what-you-need-to-know
- [V23] Harvard Nutrition Source, Superfoods or superhype? — https://nutritionsource.hsph.harvard.edu/superfoods/
- [V24] KFF Health Information and Trust Tracking Poll: health information and advice on social media (7 Aug 2025) — https://www.kff.org/public-opinion/kff-health-information-and-trust-tracking-poll-health-information-and-advice-on-social-media/
- [V25] Medicare.gov, Medical nutrition therapy services — https://www.medicare.gov/coverage/medical-nutrition-therapy-services
- [V26] USPSTF, Healthy diet and physical activity counseling for CVD prevention in adults with risk factors (24 Nov 2020) — https://www.uspreventiveservicestaskforce.org/uspstf/recommendation/healthy-diet-and-physical-activity-counseling-adults-with-high-risk-of-cvd
- [V27] Penn State Thrive, What is the Division of Responsibility in Feeding? (Satter model) — https://thrive.psu.edu/blog/the-division-of-responsibility/
- [V28] Lee SH et al., Adults meeting fruit and vegetable intake recommendations, US 2019, MMWR 2022 — https://doi.org/10.15585/mmwr.mm7101a1
- [V30] Wolfson JA, Bleich SN, Is cooking at home associated with better diet quality?, Public Health Nutr 2015 — https://doi.org/10.1017/S1368980014001943
- [V31] Adams J et al., Cooking skills in UK adults (NDNS), IJBNPA 2015 — https://doi.org/10.1186/s12966-015-0261-x
- [V32] ScienceDaily (AHA release), Omega-6 fatty acids: make them a part of heart-healthy diet (26 Jan 2009), on Harris WS et al., Circulation 2009, doi 10.1161/CIRCULATIONAHA.108.191627 (advisory page itself returned 403) — https://www.sciencedaily.com/releases/2009/01/090126173725.htm
- [V33] FAO, Food-based dietary guidelines: Philippines — https://www.fao.org/nutrition/education/food-dietary-guidelines/regions/countries/philippines/en/
- UNRESOLVED: MiPlato (https://www.myplate.gov/es, DNS failure); FNRI Pinggang Pinoy page (HTTP 500); IFIC 2024 survey results (page gives methods only); Gardner, Lally & Wardle 2012 BJGP (metadata only, not cited); Hollands 2015 Cochrane portion-size review (results not read, not cited); IOC REDs 2023 (not reached, not cited).
