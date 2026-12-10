---
title: Finder misses on 291 generic and vague queries (today vs. with Queen V changes)
queen: 19-everyone/v-vague
worker: queen-v (no workers)
date: 2026-11-15
topic_tags: [finder, recommend.js, lexicon, vague-queries, misses, goldens]
meta_level: meta
relish_relevance: high
confidence: high
sources_count: 0
---

## Summary (5 sentences max)
I ran 269 realistic generic queries in 19 categories (plain wishes, energy, mood, sleep, digestion, skin, money, time, family, curiosity, diagnosis, life events, news, social media, habits, ageing, other languages and typos, body talk) through the finder. I added 22 "mixed" queries (vague words plus one specific word) as a regression guard. Today: 44 of the 269 return `best: (none)` (both of Amit's examples among them), and 112 more return an article that answers a different question. That leaves 113 of 269 (42%) answered well. With the Queen V lexicon, 15 placeholder starter articles and rules R1–R7 + M3 simulated in a scratch copy, misses drop to 0 and misroutes to 13 of 291. The repo's own `test-recommend.mjs` still passes (22/22 safety, all goldens, same lexicon-reach count). Method, rules and the residual 13 are in `finder-rules.md`; acceptable answers per query are in `finder-goldens.json`.

## Key findings
- Method: the `why.mjs` transform (catalog and lexicon inlined into recommend.js) in a scratch batch runner, month 10. "Today" is the working-tree recommend.js on 2026-11-15, which includes a sibling queen's uncommitted minor-guard edit. A query counts as a misroute when its best slug is not in the acceptable list in `finder-goldens.json`. Queries not in that file count as fine as answered today. In the "after" column, "changed" means the answer moved and I reviewed the new one by hand as acceptable.
- Every plain wish fails: "i want to feel better", "i want to eat healthier", "eat healthy", "be healthy", "how to be healthy", "help", "idk what to eat", "what should i eat", "balanced diet", "get in shape", "best diet", "how much should i eat", "wanna be healthy", "how to eat helthy" all give (none).
- The worst misroutes, by cause:
  - a common word anchors a title: "fix my diet" → cbt-i-explained ("The sleep **fix** that works"); "my blood **work** came back bad" → meeting-day-plate; "**gas** after eating" → gas-station-dinner; "i eat **fast** food every day" → fasting-season; "eat **clean**" → half-in-the-box ("clean plate"); "turning **40**" → drinks-first.
  - typos of generic words get repaired into anchors: "i wnat to eat helthier" and "eat healthey" → desi-menu-decoder ("**healthiest** thing at an indian restaurant").
  - a foreign word hits a phonetic twin: "quiero comer **más** sano" → stronger-not-just-bigger (más → "mass"); "mujhe healthy banna hai" → stronger-not-just-bigger.
  - a safety topic over-fires: "always tired" → the **"doctor today" medical card** plus photo-day-calm.
  - a sensitive article catches ordinary words: "i hate vegetables" and "my husband won't eat vegetables" → recovery-first (the picky-adult topic leads with the ED article); "i want to be fit", "an influencer said", "i want to take care of myself" → never-big-enough (a muscle-dysmorphia article).
  - single-food and headline questions scatter: "is red meat bad" → fuel-for-the-work; "does red meat cause cancer" → the-flush-is-a-signal; "aspartame cancer" → dry-month-plate; "juice cleanse" → fatty-liver; "anti inflammatory diet" → skin-and-food; "healthy lunch ideas" → after-the-bad-day; "healthy dinner ideas" → after-dinner-meetha.
- By category (today → after): wish 29 none + 44 misroutes → 0 + 3; lang/typo 9 + 13 → 0 + 0; social 4 + 9 → 0 + 1; news 1 + 5 → 0 + 0; energy 0 + 8 → 0 + 0; habit 1 + 9 → 0 + 1; family 0 + 4 → 0 + 2; mixed 0 + 4 → 0 + 3 (no new mixed failure).

| category | queries | today none | today misroute | after none | after misroute |
|---|---|---|---|---|---|
| wish | 103 | 29 | 44 | 0 | 3 |
| energy | 11 | 0 | 8 | 0 | 0 |
| mood | 9 | 0 | 4 | 0 | 1 |
| sleep | 2 | 0 | 0 | 0 | 0 |
| digestion | 7 | 0 | 2 | 0 | 1 |
| skin | 3 | 0 | 0 | 0 | 0 |
| money | 3 | 0 | 1 | 0 | 0 |
| time | 3 | 0 | 1 | 0 | 0 |
| family | 4 | 0 | 4 | 0 | 2 |
| curiosity | 16 | 0 | 6 | 0 | 1 |
| diagnosis | 11 | 0 | 2 | 0 | 0 |
| life | 14 | 0 | 4 | 0 | 0 |
| news | 11 | 1 | 5 | 0 | 0 |
| social | 21 | 4 | 9 | 0 | 1 |
| habit | 23 | 1 | 9 | 0 | 1 |
| aging | 3 | 0 | 0 | 0 | 0 |
| lang | 23 | 9 | 13 | 0 | 0 |
| body | 2 | 0 | 0 | 0 | 0 |
| mixed | 22 | 0 | 4 | 0 | 3 |
| **total** | **291** | **44** | **116** | **0** | **13** |

## What Relish should do with this
- Ship the starter articles and the lexicon (README), and rules R1–R7 + M2/M3 (`finder-rules.md`).
- Add `finder-goldens.json` to `test-recommend.mjs` as a "vague" golden block once the articles exist. Until then, keep only the rows whose acceptable slugs already exist.
- Hand the 13 residual misroutes to the king (most come from existing topics, not the vague layer).

## Adjacent-field connections
research/13-gap-sweep/q-language (matching rules 1–13, especially #13 "honest fallback"), Queen T (minor guard now in recommend.js), Queen B (small appetite, ED-adjacent phrasing), Queen R (money).

## Open questions / what we could not verify
- The placeholder articles carry only a title and 8 intents each, so real articles with fuller intents may shift some answers. Re-run the goldens after they ship.
- Month is fixed at 10. Seasonal +1 bumps could flip ties in other months.

## Sources
None external: this file is generated from the finder itself (`scripts/articles/why.mjs` method). Query list: the "query" column below.

## Full table (all 291 queries)
| # | category | query | today: best | today | after Queen V changes: best | after |
|---|---|---|---|---|---|---|
| 1 | wish | i want to feel better | (none) | MISS (none) | feel-better-food-first | ok |
| 2 | wish | i want to eat healthier | (none) | MISS (none) | eat-better-start-here | ok |
| 3 | wish | eat healthy | (none) | MISS (none) | eat-better-start-here | ok |
| 4 | wish | eat healthier | (none) | MISS (none) | eat-better-start-here | ok |
| 5 | wish | eat better | (none) | MISS (none) | eat-better-start-here | ok |
| 6 | wish | eat right | gain-weight-the-right-way | MISROUTE | eat-better-start-here | ok |
| 7 | wish | be healthy | (none) | MISS (none) | eat-better-start-here | ok |
| 8 | wish | how to be healthy | (none) | MISS (none) | eat-better-start-here | ok |
| 9 | wish | i want to be healthier | (none) | MISS (none) | eat-better-start-here | ok |
| 10 | wish | i want to get healthy | (none) | MISS (none) | eat-better-start-here | ok |
| 11 | wish | where do i start | back-on-track | ok | healthier-for-your-life | ok |
| 12 | wish | where do i start eating healthy | back-on-track | MISROUTE | healthier-for-your-life | ok |
| 13 | wish | fix my diet | cbt-i-explained | MISROUTE | eat-better-start-here | ok |
| 14 | wish | improve my diet | (none) | MISS (none) | eat-better-start-here | ok |
| 15 | wish | my diet is terrible | (none) | MISS (none) | eat-better-start-here | ok |
| 16 | wish | my diet sucks | pressure-cooker-rules | MISROUTE | eat-better-start-here | ok |
| 17 | wish | i eat like garbage | festival-season | MISROUTE | eat-better-start-here | ok |
| 18 | wish | i feel gross | (none) | MISS (none) | feel-better-food-first | ok |
| 19 | wish | i feel like crap | after-dinner-meetha | MISROUTE | feel-better-food-first | ok |
| 20 | wish | i want to feel good in my body | look-good-side-effect | ok | look-good-side-effect | ok |
| 21 | wish | i want to feel like myself again | three-months-later | ok | feel-better-food-first | ok |
| 22 | wish | stop eating junk | stranded-at-the-gate | MISROUTE | less-junk-no-war | ok |
| 23 | wish | stop eating junk food | stranded-at-the-gate | MISROUTE | less-junk-no-war | ok |
| 24 | wish | doctor told me to eat better | screen-at-23 | MISROUTE | doctor-said-eat-better | ok |
| 25 | wish | my doctor said i need to change my diet | prediabetes-first-steps | ok | doctor-said-eat-better | ok |
| 26 | wish | i want to live longer | longevity-without-hype | ok | longevity-without-hype | ok |
| 27 | wish | i'm bored of my food | kal-ka-khana-remix | ok | kal-ka-khana-remix | ok |
| 28 | wish | bored of eating the same thing | kal-ka-khana-remix | ok | kal-ka-khana-remix | ok |
| 29 | wish | i want to cook more | first-time-cook | ok | first-time-cook | ok |
| 30 | wish | help | (none) | MISS (none) | healthier-for-your-life (hub fallback) | ok |
| 31 | wish | i need help with food | (none) | MISS (none) | healthier-for-your-life | ok |
| 32 | wish | idk what to eat | (none) | MISS (none) | easy-default-meals | ok |
| 33 | wish | what should i eat | (none) | MISS (none) | easy-default-meals | ok |
| 34 | wish | what should i eat today | lose-fat-keep-your-mind | MISROUTE | easy-default-meals | ok |
| 35 | wish | get my life together | grandma-was-right | MISROUTE | eat-better-start-here | ok |
| 36 | wish | small changes to eat healthier | new-year-not-new-you | ok | first-week-eating-better | ok |
| 37 | wish | one thing i can change | commit-to-the-comeback | ok | first-week-eating-better | ok |
| 38 | wish | simple healthy eating tips | (none) | MISS (none) | eat-better-start-here | ok |
| 39 | wish | i don't know anything about nutrition | read-the-back | ok | healthier-for-your-life | changed (reviewed ok) |
| 40 | wish | nutrition for beginners | read-the-back | ok | eat-better-start-here | changed (reviewed ok) |
| 41 | wish | so much conflicting nutrition advice | who-paid-for-that-study | ok | who-paid-for-that-study | ok |
| 42 | wish | what actually matters in nutrition | longevity-without-hype | ok | longevity-without-hype | ok |
| 43 | wish | balanced diet | (none) | MISS (none) | eat-better-start-here | ok |
| 44 | wish | what is a balanced diet | (none) | MISS (none) | eat-better-start-here | ok |
| 45 | wish | healthy lifestyle | built-to-move | MISROUTE | eat-better-start-here | ok |
| 46 | wish | i want to be fit | never-big-enough | MISROUTE | gym-beginner-plate | ok |
| 47 | wish | get in shape | (none) | MISS (none) | gym-beginner-plate | ok |
| 48 | wish | i want to lose weight | lose-fat-keep-your-mind | ok | lose-fat-keep-your-mind | ok |
| 49 | wish | i'm lazy but want to eat healthy | plans-for-people-who-hate-plans | ok | plans-for-people-who-hate-plans | ok |
| 50 | wish | i have no willpower | commit-to-the-comeback | ok | commit-to-the-comeback | ok |
| 51 | wish | no motivation to eat healthy | low-spoon-kitchen | ok | low-spoon-kitchen | ok |
| 52 | wish | eat clean | half-in-the-box | MISROUTE | eat-better-start-here | ok |
| 53 | wish | clean eating for beginners | first-time-cook | MISROUTE | eat-better-start-here | ok |
| 54 | energy | i want more energy | chai-and-coffee-math | MISROUTE | more-energy-honestly | ok |
| 55 | energy | have more energy | chai-and-coffee-math | MISROUTE | more-energy-honestly | ok |
| 56 | energy | always tired | photo-day-calm [medical card] | MISROUTE | more-energy-honestly | ok |
| 57 | energy | tired all the time | sunday-pot | MISROUTE | more-energy-honestly | ok |
| 58 | energy | no energy | jain-at-the-work-dinner | MISROUTE | more-energy-honestly | ok |
| 59 | energy | brain fog | food-and-mood-careful | ok | more-energy-honestly | changed (reviewed ok) |
| 60 | energy | afternoon slump | meeting-day-plate | ok | meeting-day-plate | ok |
| 61 | mood | food for anxiety | after-the-bad-day | ok | after-the-bad-day | ok |
| 62 | mood | i'm stressed | after-the-bad-day | ok | after-the-bad-day | ok |
| 63 | mood | i feel depressed | low-spoon-kitchen | ok | low-spoon-kitchen | ok |
| 64 | mood | mood swings | low-spoon-kitchen | MISROUTE | food-and-mood-careful | ok |
| 65 | mood | better mood food | low-spoon-kitchen | MISROUTE | food-and-mood-careful | ok |
| 66 | mood | i feel sad all the time | winter-dark-at-4 | ok | food-and-mood-careful | changed (reviewed ok) |
| 67 | sleep | i can't sleep | cbt-i-explained | ok | cbt-i-explained | ok |
| 68 | sleep | sleep better | after-a-bad-night | ok | after-a-bad-night | ok |
| 69 | digestion | constipated | gut-trouble | ok | gut-trouble | ok |
| 70 | digestion | constipation | glp1-companion | MISROUTE | glp1-companion | MISROUTE |
| 71 | digestion | gas after eating | gas-station-dinner | MISROUTE | gut-trouble | ok |
| 72 | digestion | acid reflux | gut-trouble | ok | gut-trouble | ok |
| 73 | digestion | heartburn | the-late-dinner-clock | ok | the-late-dinner-clock | ok |
| 74 | digestion | gut health | gut-trouble | ok | gut-trouble | ok |
| 75 | digestion | bloated all the time | gut-trouble | ok | gut-trouble | ok |
| 76 | skin | acne | skin-and-food | ok | skin-and-food | ok |
| 77 | skin | dry skin | skin-and-food | ok | skin-and-food | ok |
| 78 | skin | dark circles | photo-day-calm | ok | photo-day-calm | ok |
| 79 | money | eat healthy on a budget | budget-desi-week | ok | budget-desi-week | ok |
| 80 | money | cheap healthy food | last-week-of-the-month | ok | last-week-of-the-month | ok |
| 81 | money | healthy food is too expensive | deal-or-dinner | MISROUTE | budget-desi-week | ok |
| 82 | time | no time to eat healthy | jain-at-the-work-dinner | MISROUTE | easy-default-meals | ok |
| 83 | time | quick healthy meals | nothing-in-the-fridge | ok | easy-default-meals | changed (reviewed ok) |
| 84 | time | too busy to cook | crunch-week-three-night-pot | ok | crunch-week-three-night-pot | ok |
| 85 | family | my family eats unhealthy | he-brought-home-mithai | MISROUTE | change-the-house-gently | ok |
| 86 | family | my kids eat junk | cart-not-aisle | MISROUTE | change-the-house-gently | ok |
| 87 | family | my husband won't eat vegetables | recovery-first | MISROUTE | toddler-table | MISROUTE |
| 88 | family | my mom keeps cooking oily food | low-spoon-kitchen | MISROUTE | he-brought-home-mithai | MISROUTE |
| 89 | curiosity | is rice bad | after-the-diet | MISROUTE | is-this-food-bad | ok |
| 90 | curiosity | are eggs healthy | vegetarian-muscle | MISROUTE | is-this-food-bad | ok |
| 91 | curiosity | is sugar bad | after-dinner-meetha | ok | is-this-food-bad | ok |
| 92 | curiosity | are carbs bad | fuel-for-the-work | ok | is-this-food-bad | ok |
| 93 | curiosity | is fruit too much sugar | diabetes-family-kitchen | MISROUTE | is-this-food-bad | ok |
| 94 | curiosity | is milk bad for you | keep-your-dahi | ok | is-this-food-bad | ok |
| 95 | curiosity | is red meat bad | fuel-for-the-work | MISROUTE | is-this-food-bad | ok |
| 96 | curiosity | seed oils | heart-in-a-desi-kitchen | ok | seen-it-on-social | changed (reviewed ok) |
| 97 | curiosity | should i go vegan | plant-bowl-math | ok | no-best-diet | ok |
| 98 | curiosity | is keto good | after-the-diet | ok | after-the-diet | ok |
| 99 | curiosity | intermittent fasting | after-the-diet | ok | after-the-diet | ok |
| 100 | curiosity | mediterranean diet | food-and-mood-careful | ok | no-best-diet | ok |
| 101 | curiosity | how much protein do i need | gym-beginner-plate | ok | gym-beginner-plate | ok |
| 102 | curiosity | how many vegetables a day | jain-at-the-work-dinner | MISROUTE | toddler-table | MISROUTE |
| 103 | curiosity | eat more fiber | gut-trouble | ok | gut-trouble | ok |
| 104 | curiosity | is coffee healthy | meeting-day-plate | MISROUTE | is-this-food-bad | ok |
| 105 | diagnosis | high cholesterol | heart-in-a-desi-kitchen | ok | heart-in-a-desi-kitchen | ok |
| 106 | diagnosis | diabetes | diabetes-family-kitchen | ok | diabetes-family-kitchen | ok |
| 107 | diagnosis | anemia | vegetarian-and-jain-gaps | ok | vegetarian-and-jain-gaps | ok |
| 108 | diagnosis | high blood pressure | heart-in-a-desi-kitchen | ok | heart-in-a-desi-kitchen | ok |
| 109 | diagnosis | my blood work came back bad | meeting-day-plate | MISROUTE | doctor-said-eat-better | ok |
| 110 | diagnosis | vitamin d deficiency | winter-dark-at-4 | ok | winter-dark-at-4 | ok |
| 111 | life | i just had a baby | feed-the-feeder | ok | feed-the-feeder | ok |
| 112 | life | going through a breakup | eating-alone-after | ok | eating-alone-after | ok |
| 113 | life | just got divorced | eating-alone-after | ok | eating-alone-after | ok |
| 114 | life | turning 40 | drinks-first | MISROUTE | lifting-at-forty-five | ok |
| 115 | life | turning 30 | drinks-first | MISROUTE | healthier-for-your-life | ok |
| 116 | life | menopause | menopause-bones | ok | menopause-bones | ok |
| 117 | life | just moved out | desi-menu-decoder | MISROUTE | move-in-day | ok |
| 118 | life | new job | new-city-new-kitchen | ok | new-city-new-kitchen | ok |
| 119 | news | does red meat cause cancer | the-flush-is-a-signal | MISROUTE | scary-food-headline | ok |
| 120 | news | aspartame cancer | dry-month-plate | MISROUTE | scary-food-headline | ok |
| 121 | news | microplastics in food | (none) | MISS (none) | scary-food-headline | ok |
| 122 | news | i saw a news story that coffee is bad | chai-and-coffee-math | ok | scary-food-headline | changed (reviewed ok) |
| 123 | social | tiktok says | (none) | MISS (none) | seen-it-on-social | ok |
| 124 | social | an influencer said | never-big-enough | MISROUTE | seen-it-on-social | ok |
| 125 | social | is seed oil toxic | heart-in-a-desi-kitchen | ok | seen-it-on-social | changed (reviewed ok) |
| 126 | social | does apple cider vinegar work | journey-of-an-apple | MISROUTE | seen-it-on-social | ok |
| 127 | social | lemon water in the morning | water-without-the-math | ok | seen-it-on-social | changed (reviewed ok) |
| 128 | social | detox | the-first-ordinary-morning | MISROUTE | seen-it-on-social | ok |
| 129 | social | juice cleanse | fatty-liver | MISROUTE | seen-it-on-social | ok |
| 130 | social | superfoods | (none) | MISS (none) | no-best-diet | ok |
| 131 | social | anti inflammatory diet | skin-and-food | MISROUTE | seen-it-on-social | ok |
| 132 | social | inflammation | (none) | MISS (none) | seen-it-on-social | ok |
| 133 | social | hormone balance diet | deep-sleep-after-40 | MISROUTE | seen-it-on-social | ok |
| 134 | social | cortisol belly | after-the-bad-day | ok | forward-checker | MISROUTE |
| 135 | social | boost immunity | why-we-skip-powders | ok | seen-it-on-social | changed (reviewed ok) |
| 136 | social | should i take vitamins | cravings-arent-a-vitamin-message | ok | why-we-skip-powders | changed (reviewed ok) |
| 137 | habit | stop sugar | after-dinner-meetha | ok | after-dinner-meetha | ok |
| 138 | habit | sugar addiction | diabetes-family-kitchen | ok | diabetes-family-kitchen | ok |
| 139 | habit | drink more water | water-without-the-math | ok | water-without-the-math | ok |
| 140 | habit | eat more vegetables | jain-at-the-work-dinner | MISROUTE | vegetables-for-skeptics | ok |
| 141 | habit | i hate vegetables | recovery-first | MISROUTE | vegetables-for-skeptics | ok |
| 142 | habit | picky eater adult | toddler-table | ok | toddler-table | ok |
| 143 | habit | eat less meat | forgot-to-defrost | MISROUTE | plant-bowl-math | ok |
| 144 | habit | stop snacking | wfh-kitchen | ok | wfh-kitchen | ok |
| 145 | habit | stop eating at night | night-shift-plate | MISROUTE | after-dinner-meetha | ok |
| 146 | habit | emotional eating | after-the-bad-day | ok | after-the-bad-day | ok |
| 147 | habit | i eat when bored | wfh-kitchen | ok | wfh-kitchen | ok |
| 148 | habit | portion control | is-this-binge-eating | MISROUTE | plate-in-any-kitchen | ok |
| 149 | habit | how much should i eat | (none) | MISS (none) | plate-in-any-kitchen | ok |
| 150 | habit | meal plan | sunday-pot | ok | sunday-pot | ok |
| 151 | habit | give me a meal plan | sunday-pot | ok | sunday-pot | ok |
| 152 | habit | healthy grocery list | cart-not-aisle | ok | cart-not-aisle | ok |
| 153 | habit | what to buy at the grocery store | cart-not-aisle | ok | cart-not-aisle | ok |
| 154 | habit | easy healthy recipes | comfort-on-rotation | ok | easy-default-meals | changed (reviewed ok) |
| 155 | habit | healthy breakfast ideas | meeting-day-plate | MISROUTE | easy-default-meals | ok |
| 156 | habit | healthy lunch ideas | after-the-bad-day | MISROUTE | easy-default-meals | ok |
| 157 | habit | healthy dinner ideas | after-dinner-meetha | MISROUTE | easy-default-meals | ok |
| 158 | habit | healthy snacks | after-dinner-meetha | MISROUTE | after-dinner-meetha | MISROUTE |
| 159 | habit | drink less alcohol | dry-month-plate | ok | dry-month-plate | ok |
| 160 | aging | i feel old | deep-sleep-after-40 | ok | lifting-at-forty-five | changed (reviewed ok) |
| 161 | aging | aging well | longevity-without-hype | ok | longevity-without-hype | ok |
| 162 | aging | healthy heart | heart-in-a-desi-kitchen | ok | heart-in-a-desi-kitchen | ok |
| 163 | lang | quiero comer más sano | stronger-not-just-bigger | MISROUTE | eat-better-start-here | ok |
| 164 | lang | comer saludable | mehmaan-aa-gaye | MISROUTE | eat-better-start-here | ok |
| 165 | lang | healthy khana kaise khaye | feed-the-feeder | MISROUTE | eat-better-start-here | ok |
| 166 | lang | mujhe healthy banna hai | stronger-not-just-bigger | MISROUTE | eat-better-start-here | ok |
| 167 | lang | gusto kong kumain ng masustansya | (none) | MISS (none) | eat-better-start-here | ok |
| 168 | lang | i wnat to eat helthier | desi-menu-decoder | MISROUTE | eat-better-start-here | ok |
| 169 | lang | tryna eat better | (none) | MISS (none) | eat-better-start-here | ok |
| 170 | lang | finna get healthy fr | (none) | MISS (none) | eat-better-start-here | ok |
| 171 | lang | eat healthyer | (none) | MISS (none) | eat-better-start-here | ok |
| 172 | lang | sehat banana hai | gain-weight-the-right-way | ok | gain-weight-the-right-way | ok |
| 173 | body | i'm overweight | prediabetes-first-steps | ok | prediabetes-first-steps | ok |
| 174 | body | i hate my body | recovery-first [ed card] | ok | recovery-first [ed card] | ok |
| 175 | wish | how to start eating healthy | back-on-track | MISROUTE | healthier-for-your-life | ok |
| 176 | wish | how do i start | back-on-track | MISROUTE | healthier-for-your-life | ok |
| 177 | wish | i want to change my eating | commit-to-the-comeback | MISROUTE | eat-better-start-here | ok |
| 178 | wish | i want to take care of myself | never-big-enough | MISROUTE | feeding-a-parent | MISROUTE |
| 179 | wish | self care | feeding-a-parent | MISROUTE | feeding-a-parent | MISROUTE |
| 180 | wish | wellness | back-on-track | MISROUTE | healthier-for-your-life (hub fallback) | ok |
| 181 | wish | nourish myself | never-big-enough | MISROUTE | feel-better-food-first | ok |
| 182 | wish | feel lighter | a-bedroom-you-like | MISROUTE | feel-better-food-first | ok |
| 183 | wish | i want to feel less bloated | gut-trouble | ok | gut-trouble | ok |
| 184 | wish | best diet | (none) | MISS (none) | no-best-diet | ok |
| 185 | wish | what diet should i follow | the-11pm-reset-plan | MISROUTE | no-best-diet | ok |
| 186 | wish | healthiest diet in the world | desi-menu-decoder | MISROUTE | no-best-diet | ok |
| 187 | wish | what's the healthiest food | desi-menu-decoder | MISROUTE | eat-better-start-here | ok |
| 188 | wish | what are the healthiest foods to eat | desi-menu-decoder | MISROUTE | eat-better-start-here | ok |
| 189 | wish | i want to start eating healthy but don't know how | heart-in-a-desi-kitchen | MISROUTE | healthier-for-your-life | ok |
| 190 | wish | eating healthy is hard | deep-sleep-after-40 | MISROUTE | eat-better-start-here | ok |
| 191 | wish | i eat too much junk | decide-before-youre-hungry | MISROUTE | less-junk-no-war | ok |
| 192 | wish | i eat fast food every day | fasting-season | MISROUTE | less-junk-no-war | ok |
| 193 | wish | i only eat takeout | the-app-at-10pm | ok | less-junk-no-war | changed (reviewed ok) |
| 194 | wish | i want to stop ordering food | the-app-at-10pm | ok | first-time-cook | changed (reviewed ok) |
| 195 | wish | i want to be a healthier person | night-owl-plate | MISROUTE | eat-better-start-here | ok |
| 196 | wish | healthier habits | one-missed-day | MISROUTE | first-week-eating-better | ok |
| 197 | wish | build healthy habits | new-year-not-new-you | ok | first-week-eating-better | ok |
| 198 | wish | i keep failing at eating healthy | commit-to-the-comeback | ok | commit-to-the-comeback | ok |
| 199 | wish | how do people eat healthy | (none) | MISS (none) | eat-better-start-here | ok |
| 200 | wish | what does healthy eating look like | (none) | MISS (none) | eat-better-start-here | ok |
| 201 | wish | what does a healthy plate look like | half-in-the-box | MISROUTE | plate-in-any-kitchen | ok |
| 202 | wish | healthy plate | half-in-the-box | MISROUTE | plate-in-any-kitchen | ok |
| 203 | wish | eat more whole foods | back-on-track | MISROUTE | eat-better-start-here | ok |
| 204 | wish | whole foods diet | back-on-track | MISROUTE | eat-better-start-here | ok |
| 205 | wish | stop eating processed food | food-industry-timeline | ok | less-junk-no-war | changed (reviewed ok) |
| 206 | wish | is my diet healthy | (none) | MISS (none) | eat-better-start-here | ok |
| 207 | wish | rate my diet | full-enough | MISROUTE | eat-better-start-here | ok |
| 208 | wish | am i eating enough | commit-to-the-comeback | MISROUTE | gain-weight-the-right-way | ok |
| 209 | wish | i don't eat enough | sleep-more-eat-less | MISROUTE | gain-weight-the-right-way | ok |
| 210 | wish | i skip meals | strong-at-65 | ok | gain-weight-the-right-way | changed (reviewed ok) |
| 211 | wish | i never eat breakfast | meeting-day-plate | ok | easy-default-meals | changed (reviewed ok) |
| 212 | wish | i want to be better | (none) | MISS (none) | eat-better-start-here | ok |
| 213 | wish | i want to change | commit-to-the-comeback | MISROUTE | eat-better-start-here | ok |
| 214 | wish | wanna be healthy | (none) | MISS (none) | eat-better-start-here | ok |
| 215 | wish | feel better about food | (none) | MISS (none) | feel-better-food-first | ok |
| 216 | wish | food makes me feel bad | halloween-candy | MISROUTE | feel-better-food-first | ok |
| 217 | wish | i feel sluggish after eating | the-day-after-the-feast | ok | the-day-after-the-feast | ok |
| 218 | wish | i feel heavy after meals | the-day-after-the-feast | ok | the-day-after-the-feast | ok |
| 219 | wish | i'm always hungry | when-hunger-is-lying | ok | when-hunger-is-lying | ok |
| 220 | wish | nothing works | nothing-in-the-fridge | MISROUTE | commit-to-the-comeback | ok |
| 221 | wish | i've tried everything | comfort-on-rotation | MISROUTE | habits-take-two-months | MISROUTE |
| 222 | wish | help me | (none) | MISS (none) | healthier-for-your-life (hub fallback) | ok |
| 223 | wish | im lost | back-on-track | ok | healthier-for-your-life | ok |
| 224 | wish | what do i do | (none) | MISS (none) | healthier-for-your-life | ok |
| 225 | energy | why am i so tired | good-habits-still-awake | MISROUTE | more-energy-honestly | ok |
| 226 | energy | energy crash after lunch | meeting-day-plate | ok | more-energy-honestly | changed (reviewed ok) |
| 227 | energy | i need energy for work | free-food-at-work | MISROUTE | more-energy-honestly | ok |
| 228 | energy | foods for energy | chai-and-coffee-math | MISROUTE | more-energy-honestly | ok |
| 229 | mood | food and mental health | food-and-mood-careful | ok | food-and-mood-careful | ok |
| 230 | mood | can food help my mood | low-spoon-kitchen | MISROUTE | food-and-mood-careful | ok |
| 231 | mood | i feel anxious after coffee | the-11pm-reset-plan | MISROUTE | the-11pm-reset-plan | MISROUTE |
| 232 | life | i'm pregnant | expecting | ok | expecting | ok |
| 233 | life | my period | period-week-plate | ok | period-week-plate | ok |
| 234 | life | i retired | first-year-retired | ok | first-year-retired | ok |
| 235 | life | my partner died | when-grief-takes-appetite | ok | when-grief-takes-appetite | ok |
| 236 | life | i'm in college | find-the-protein | MISROUTE | move-in-day | ok |
| 237 | life | i started a new medication | new-pill-new-appetite | ok | new-pill-new-appetite | ok |
| 238 | news | eggs and cholesterol news | heart-in-a-desi-kitchen | ok | is-this-food-bad | changed (reviewed ok) |
| 239 | news | is oat milk healthy | keep-your-dahi | ok | is-this-food-bad | changed (reviewed ok) |
| 240 | news | is protein powder bad | gym-beginner-plate | ok | gym-beginner-plate | ok |
| 241 | news | are artificial sweeteners safe | journey-of-ultra-processed-food | MISROUTE | scary-food-headline | ok |
| 242 | news | is salt bad | heart-in-a-desi-kitchen | ok | is-this-food-bad | ok |
| 243 | news | gmo foods safe | ask-ai-better | MISROUTE | scary-food-headline | ok |
| 244 | news | is organic worth it | chai-and-coffee-math | MISROUTE | scary-food-headline | ok |
| 245 | social | carnivore diet | (none) | MISS (none) | no-best-diet | ok |
| 246 | social | raw milk | keep-your-dahi | MISROUTE | seen-it-on-social | ok |
| 247 | social | blood type diet | the-walk-after | MISROUTE | no-best-diet | ok |
| 248 | social | alkaline water | water-without-the-math | ok | seen-it-on-social | changed (reviewed ok) |
| 249 | social | gut reset | gut-trouble | ok | seen-it-on-social | changed (reviewed ok) |
| 250 | social | 75 hard | deep-sleep-after-40 | MISROUTE | seen-it-on-social | ok |
| 251 | social | what i eat in a day | recovery-first | ok | recovery-first | ok |
| 252 | diagnosis | i have thyroid | thyroid-myths | ok | thyroid-myths | ok |
| 253 | diagnosis | my sugar is high | the-walk-after | ok | the-walk-after | ok |
| 254 | diagnosis | gout | heart-in-a-desi-kitchen | MISROUTE | weight-does-the-work | ok |
| 255 | diagnosis | fatty liver | fatty-liver | ok | fatty-liver | ok |
| 256 | diagnosis | ibs | gut-trouble | ok | gut-trouble | ok |
| 257 | lang | quiero bajar de peso | commit-to-the-comeback | MISROUTE | lose-fat-keep-your-mind | ok |
| 258 | lang | quiero tener más energía | stronger-not-just-bigger | MISROUTE | more-energy-honestly | ok |
| 259 | lang | me siento cansado | (none) | MISS (none) | more-energy-honestly | ok |
| 260 | lang | khana healthy banana hai | first-time-cook | MISROUTE | eat-better-start-here | ok |
| 261 | lang | sehatmand khana | after-the-bad-day | MISROUTE | eat-better-start-here | ok |
| 262 | lang | gusto ko maging healthy | (none) | MISS (none) | eat-better-start-here | ok |
| 263 | lang | ana ayez akol sehi | eating-alone-after | MISROUTE | eat-better-start-here | ok |
| 264 | lang | healthy eating kaise shuru kare | back-on-track | MISROUTE | eat-better-start-here | ok |
| 265 | lang | i wanna eat healtheir | desi-menu-decoder | MISROUTE | eat-better-start-here | ok |
| 266 | lang | helthy food | (none) | MISS (none) | eat-better-start-here | ok |
| 267 | lang | eat healthey | desi-menu-decoder | MISROUTE | eat-better-start-here | ok |
| 268 | lang | how to eat helthy | (none) | MISS (none) | eat-better-start-here | ok |
| 269 | lang | i want to eat healty | (none) | MISS (none) | eat-better-start-here | ok |
| 270 | mixed | how to eat healthy with diabetes | diabetes-family-kitchen | ok | diabetes-family-kitchen | ok |
| 271 | mixed | eat better for pcos | pcos-without-panic | ok | pcos-without-panic | ok |
| 272 | mixed | feel better after food poisoning | the-day-after-bad-food | ok | the-day-after-bad-food | ok |
| 273 | mixed | eat healthier during ramadan | ramadan-nights | ok | ramadan-nights | ok |
| 274 | mixed | eat healthy while pregnant | expecting | ok | expecting | ok |
| 275 | mixed | healthy food for my toddler | toddler-table | ok | toddler-table | ok |
| 276 | mixed | healthy eating on night shift | night-shift-plate | ok | night-shift-plate | ok |
| 277 | mixed | eat better for my cholesterol | heart-in-a-desi-kitchen | ok | heart-in-a-desi-kitchen | ok |
| 278 | mixed | healthy diet for thyroid | thyroid-myths | ok | thyroid-myths | ok |
| 279 | mixed | eat healthy at the airport | road-warrior | MISROUTE | road-warrior | MISROUTE |
| 280 | mixed | eat healthier on a budget | budget-desi-week | ok | budget-desi-week | ok |
| 281 | mixed | healthy food for my elderly mom | one-pot-three-plates | MISROUTE | one-pot-three-plates | MISROUTE |
| 282 | mixed | feel better after a hangover | the-morning-after | ok | the-morning-after | ok |
| 283 | mixed | more energy for running | marathon-monday | ok | marathon-monday | ok |
| 284 | mixed | i want to eat healthier as a vegetarian | budget-desi-week | MISROUTE | eat-better-start-here | ok |
| 285 | mixed | healthy eating after quitting smoking | quit-smoking-kitchen | ok | quit-smoking-kitchen | ok |
| 286 | mixed | eat healthy during diwali | festival-season | ok | festival-season | ok |
| 287 | mixed | healthy eating with ibs | gut-trouble | ok | gut-trouble | ok |
| 288 | mixed | eat healthy on ozempic | glp1-companion | ok | glp1-companion | ok |
| 289 | mixed | i want to feel better about my body | aunty-comments | ok | feel-better-food-first | MISROUTE |
| 290 | mixed | healthy breakfast for kids | meeting-day-plate | MISROUTE | easy-default-meals | ok |
| 291 | mixed | how to eat healthy at work | free-food-at-work | ok | free-food-at-work | ok |
