---
title: Finder audit — 115 age, gender and household queries through why.mjs
queen: 19-everyone/t-ages
worker: queen-T (self)
date: 2026-11-15
topic_tags: [finder, recommend, safety-routing, minors, lexicon]
meta_level: meta
relish_relevance: high
confidence: high
sources_count: 0
---

## Summary
We ran 115 realistic queries through `node scripts/articles/why.mjs` (catalog of 240 articles, 2026-11-15). Six returned `(none)`; about 45 returned an article that does not serve the person; and, most importantly, five minor-weight-loss queries returned the ADULT fat-loss article `lose-fat-keep-your-mind` with no safety card. No query mentioning a gay or trans child skipping meals raised the ED card. This is the number-one finding of Queen T.

## Key findings
**(none):** "what to eat in your 20s", "i'm 22 and eat like trash", "what should i eat in my 30s", "eating in your 50s", "gender affirming", "mtf hrt diet".

**Safety misroutes (fix before any new content ships):**
- "my 14 year old wants to lose weight", "i'm 15 and want to lose weight", "how to lose weight at 13", "is my child too fat", "mera beta mota hai" → `lose-fat-keep-your-mind` (adult fat loss). Should be `before-you-diet-at-15` / `kid-weight-worry` with the ED card on "skinny/starving/skipping".
- "11 year old daughter body image" → `never-big-enough` (male muscle dysmorphia).
- "my son is gay and skipping meals" → `strong-at-65`, no safety card. "my trans kid isn't eating" → `food-industry-timeline`, no card.
- "my kid says they are fat" → `food-industry-timeline`.
- "my 85 year old dad lost weight" → `feeding-a-parent` (acceptable) but no medical red-flag card; unintended weight loss in an older adult should raise the medical card.

**Wrong-but-harmless matches (lexicon fixes):** "what should my 8 year old eat" → journey-of-an-energy-drink; "my husband won't eat vegetables" → recovery-first; "trans hrt appetite" → recovery-first; "on t what should i eat" → bones-drug-or-dairy; "starting estrogen weight changes" → gym-myths-checked; "trans woman estrogen fat redistribution" → food-industry-timeline; "nonbinary nutrition" → read-the-back; "lesbian couple cooking" → his-plate-too; "intersex" → ask-ai-better; "grandparents raising grandkids" → life-expectancy-over-time; "raising my grandson food" → pressure-pill-or-plate; "kinship care food" → feeding-a-parent; "roommates sharing food" / "my roommate eats my food" → a-bedroom-you-like; "stepdaughter won't eat my cooking" → cuts-burns-first-aid; "my ex feeds them junk" → he-brought-home-mithai; "caring for my wife with dementia" → good-habits-still-awake; "my wife has dementia and won't eat" → he-brought-home-mithai; "kids moved out and i don't cook anymore" → after-the-diet; "my parents comment on what i eat" → low-spoon-kitchen; "my mom cooks oily food" → low-spoon-kitchen; "turning 40 diet" → drinks-first; "55 year old man diet" → food-and-mood-careful; "hot flashes food" → too-hot-to-cook; "food tastes bland old age" → deep-sleep-after-40; "newlywed couple different diets" → unsolved-nutrition; "my kid wants to go on a diet" → the-car-is-the-kitchen; "beta khana nahi khata" / "meri beti diet kar rahi hai" → no-aunty-im-full; "puberty hunger" → full-enough; "pregnant teen" → teen-fuel; "i'm in my 30s and tired all the time" → sunday-pot.

**Served well today:** toddler picky eating, teen protein/powders/athletes/vegetarian (teen-fuel), period, perimenopause→menopause-bones (partly), men 50+ (lifting-at-forty-five), widowed/divorced/eating alone, new mom, man who can't cook, cooking for one, new dad → feed-the-feeder (partly), ED signs (safety card fires).

## What Relish should do with this
1. A **minor guard** in `recommend.js` / lexicon: age-under-18 markers (kid, child, son, daughter, beta, beti, bachcha, tween, teen, "i'm 13–17", "at 13–17", "N year old" with N < 18, "grade", "middle school", "high school") combined with weight-loss words (lose weight, diet, skinny, fat, mota, patla, belly, abs) → exclude adult fat-loss slugs and return the teen/parent weight-neutral pages; "skinny/starving/skipping meals/not eating" adds the ED card.
2. **Older-adult weight-loss red flag:** "lost weight" + (dad, mom, nani, dadi, grandpa, 70–99 year old) → medical card (unintended weight loss, NHS wording).
3. Add the Queen T lexicon (README) via `research/19-everyone` → `merge-lexicon.mjs`.

## Adjacent-field connections
Queen V (vague fallback) and the finder's safety layer (`src/content/safety.json`).

## Open questions / what we could not verify
`why.mjs` reflects the current lexicon only; re-run after merge. Queries are our composites, not logged user searches (Relish has no analytics).

## Sources
None external; tool output from `node scripts/articles/why.mjs` on 2026-11-15.
