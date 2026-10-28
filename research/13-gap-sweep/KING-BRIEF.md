# Gap sweep, round 2 (king brief, 2026-10-24)

## Why
Amit tested the article finder: "get lean" returned nothing; "look good" returned a menopause article. Two failures:
1. **Language.** People describe the same need in dozens of ways (slang, gym talk, symptoms, feelings, Hinglish,
   typos). The finder only knows the words the writers happened to use.
2. **Coverage.** Practical, everyday use cases are missing, including the very common "I want to look good"
   motive. Relish's stance: looking good is welcome, and it is a *side effect* of eating well, sleeping, moving and
   feeling good, never the scoreboard. Content for appearance goals must be weight-neutral in tone, never promise a
   look, and route anyone showing eating-disorder signs to help.

## Context every agent needs
- Relish: evidence-first, South Asian-first whole-foods nutrition library; voice "advice from your older sister, the
  one who reads". Diya owns it, Amit operates. Repo: D:\Users\ashenoy00000\PycharmProjects\relish.
- Read first: `research/PROTOCOL.md` (raw-file format), `research/12-personas/README.md` (79 personas already
  mapped), `docs/articles-plan.md` (the 56 existing mini-articles, their schema and rules), and skim the catalog
  `src/articles/catalog.json` (slug, title, intents) so you don't propose what exists.
- Hard rules: real sources only, fetched and read (else write UNRESOLVED); no supplements; no calorie counters,
  streaks, weight graphs, before/after; no clean/cheat/detox/guilt-free; do-not-cite Tian 2018 JPSP, Storhaug
  2017, any Wansink paper; no celebrity names; personas are internal composites (no names).
- Write ONLY inside your own folder under `research/13-gap-sweep/`. No edits elsewhere, no git commits.
- Agent cap: a queen spawns at most 3 workers, each with a self-sufficient brief (paste this file's path into it).

## Hierarchy
- **King** (the main session): this brief; reads queen READMEs; decides the new article catalog and the search
  lexicon; dispatches writers.
- **Queens** (4): own a domain, spawn ≤3 workers, write `research/13-gap-sweep/<queen>/README.md`.
- **Workers**: one raw file each in `research/13-gap-sweep/<queen>/raw/<slug>.md`, PROTOCOL format.

## What each queen README must contain (exact sections, so the king can merge them)
1. `## Summary` (5 sentences).
2. `## New personas` table: `ID | persona | situation | why it's real (cited) | what's missing on Relish`. IDs use
   the queen's prefix (P-A aesthetics/fitness, P-U everyday use cases, P-S situations & minds, P-Q query language).
3. `## Proposed new articles` table, one row each:
   `slug | title (≤6 words, sister voice) | kind (season/festival/vacation/stretch/work/life/goal/home/start) |
   months (1–12 list or "any") | personas | the practical promise (1 line) | 3–6 verified sources (title + URL)`.
   Propose only what the existing 56 do not cover. Practical > theoretical.
4. `## Search lexicon` (the most important part for Queen Q; every queen contributes): a fenced JSON block,
   `{ "<topic>": { "phrases": [...], "words": [...], "articles": ["existing-or-proposed-slug", ...] } }`.
   Phrases are things a real person would type ("get lean", "tone up", "lose my belly", "glow up", "abs by summer",
   "look good naked", "skinny fat", "bulk", "i'm always tired", "pet hai bahar", "kamar patli"…), lowercase. Aim for
   breadth: slang, gym talk, symptoms, emotions, typos/misspellings, Hinglish and other South Asian code-mixing,
   questions ("what should i eat to…"), and the short words people type alone ("lean", "abs", "skin").
5. `## Safety notes`: which phrases must route to safety-first content (eating-disorder signals, medical red flags).
6. `## Sources` (all fetched).

## Queens
- **Queen A, aesthetics & fitness** (`a-aesthetics`): looking good, getting lean, toning, abs, bulking, gaining
  weight when underweight, skin/hair/nails and food, glow-up culture, gym beginners, women lifting, men's
  physique pressure, body image and social media, photos/events, "looking good is a side effect" framing with
  evidence (diet quality and skin, sleep and appearance, strength training and body composition, muscle
  dysmorphia/ED risk in fitness spaces).
- **Queen U, everyday practical use cases** (`u-practical`): the jobs people actually have: meal prep, eating out
  and ordering (incl. Indian restaurants, takeout, delivery apps), quick breakfasts, snacks, late-night cravings,
  sugar cravings, cooking basics, reading food labels, leftovers, cooking for one, eating on the go, hydration,
  coffee/chai, alcohol and hangovers, energy slumps, sleep and food, eating at a friend's/family events, picky adult
  eaters, food allergies and intolerances (celiac, lactose), grocery delivery, kitchen equipment on a budget.
- **Queen S, situations & minds** (`s-situations`): mood and food (stress, anxiety, low mood), ADHD and eating,
  grief, loneliness, chronic pain, disability and cooking, living with long illness, quitting smoking, cutting down
  drinking / sober-curious, men's health and men who never cook, fertility for men, international students,
  LGBTQ+ folks and body image, single parents, shift in caregiving, new immigrants, retirement, divorce/breakups,
  heat/AC-less apartments, sport parents, gamers/screen-heavy days.
- **Queen Q, query language** (`q-language`): how people actually phrase nutrition and body goals in search and
  chat: published studies of health search queries and chatbot questions, Google Trends-style evidence where
  fetchable, Reddit/forum phrasing patterns (describe patterns; quote nothing longer than a few words),
  misspellings, Hinglish/Hindi/Tamil/Bengali/Urdu code-mixing for food and body words, euphemisms. Deliver the
  biggest lexicon: for EVERY existing article slug and every proposed one, 20+ phrases. Also propose matching
  rules (stemming, typo tolerance, which words alone are meaningful) for a client-side finder.

## Final report from each queen to the king
15 lines: counts (personas, articles, lexicon phrases), the 5 most important gaps, file list.
