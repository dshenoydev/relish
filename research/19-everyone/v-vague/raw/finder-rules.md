---
title: Finder rules for vague queries (why they fail today, what to change, simulated effect)
queen: 19-everyone/v-vague
worker: queen-v (no workers)
date: 2026-11-15
topic_tags: [finder, recommend.js, merge-lexicon, fallback, typo-repair, safety-routing]
meta_level: meta
relish_relevance: high
confidence: high
sources_count: 1
---

## Summary (5 sentences max)
recommend.js is built to never call a weak match "best" (q-language rule 13). It treats "healthy", "eat", "better", "feel" and "food" as GENERIC and scores them zero, so a sentence made only of those words has nothing left and returns `(none)`. Three side effects make it worse. Typo repair turns "helthier" into an anchor ("healthi"). A single common word ("fix", "work", "gas", "40") anchors a title. Phonetic repair maps short foreign words onto English ones ("más" → "mass"). Seven small code rules (R1–R7) and three merge-lexicon changes (M1–M3), with the Queen V lexicon and 15 starter articles, took the simulation from 44 none + 116 misroutes to 0 none + 13 misroutes on 291 queries. The repo's `test-recommend.mjs` still passes in full. I edited no repo code; all changes were simulated in a patched temp copy (`sim/sim.mjs`).

## Key findings: why vague queries fail (code read 2026-11-15)
- **GENERIC drops every word of a plain wish** (`recommend.js` `GENERIC` set and `readQuery` key filter). "i want to eat healthier" → key = [], so only lexicon phrases or intent phrases can match, and no topic or article has them. That is the failure Amit saw. Nothing replaces the dropped words: `recommend()` returns `best: null` and `rightNow()` items (Halloween candy, festival season in October).
- **The GENERIC check runs on raw words, but typo repair runs first.** `repair(tok(w))` maps "helthier" → "healthi" (the stem of "healthiest", in VOCAB from desi-menu-decoder's intent). The key filter tests `GENERIC.has(w)` against the unstemmed GENERIC list, so "healthi" survives as a key word and anchors desi-menu-decoder. The same happens to "eat healthey" and "i wanna eat healtheir".
- **Phonetic repair runs on words of any length.** `repair()` checks `PHON` before the `w.length < 4` guard, so "mas" (Spanish "más") becomes "mass" (hypertrophy topic). The lexicon phrase "mass" stems to "mas", so it also matches the raw word directly.
- **Weak single-word anchors:** an article becomes "best" when one non-generic word hits its title or tags with s ≥ 4. "fix" (title of cbt-i-explained), "work" ("blood work"), "gas", "fast", "clean" ("clean plate"), "40" and "sucks" (repaired to "stuck") all clear that bar with no topic involved.
- **Safety over-fire (merge-lexicon).** Any topic whose name matches `SAFETY_TOPIC` (`/safety|crisis|red-flag|…/`) and `MEDICAL_TOPIC` (`/red-flag|medical/`) has all its phrases pushed into `safety.medical`. Round 4's `sleep-red-flags` list ["snoring", "stop breathing at night", "sleep apnea", "sleep apnoea", "restless legs", "always tired", "fall asleep driving", "stop-bang"] therefore turns "always tired" into the card "This one's for a doctor today, not a food article." NHS says a non-urgent GP visit if tired "for a few weeks" [1].
- **merge-lexicon does not read round 5.** It sweeps 13-gap-sweep, 14-off-the-rails, 17-audiences (subfolder READMEs) and 18-evolution (root README) only. A `research/19-everyone/*/README.md` lexicon is ignored until the sweep list includes it.
- **Topic lists can't win against article fields.** "constipation" has two topics that list gut-trouble first, but glp1-companion still wins on its own intent and title fields (13.3 vs 10.6). PRIORITY can't fix that; only gut-trouble's intents can (content change).

## Proposed changes (as simulated; line-level sketches, not applied)
- **R1, hub fallback.** In `recommend()`, if nothing is anchored above the floor and the query has no specific key word left (crisis excluded), return `{ best: healthier-for-your-life, more: [eat-better-start-here, feel-better-food-first, first-week-eating-better], matched: true, vague: true }`. The UI says "Big question. Here's where everyone starts" with chips (energy, money, time, family, a diagnosis, just curious), never "perfect for you". Until the starters ship, the same list falls back to back-on-track, new-year-not-new-you, read-the-back.
- **R2, soft words are compared after stemming.** Build `GENERIC_T = GENERIC.map(tok)` and a `VAGUE` set: fix, improve, change, start, beginner, simple, easy, lifestyle, wellness, habit(s), right, clean, whole, balanced, nutrition, nutritious, sucks, terrible, gross, crap, garbage, trash, bad, lost, tips, advice, myself, again, better, best, healthiest, wholesome, plus filler (where, like, together, stuff, thing, ever, even, know, dont, idk, but, also, still, lol, bro, sis, fr, tryna, finna, wanna, lowkey) and code-mixed function words (sehat, sehatmand, acha, khana, khaye, khao, banna, shuru, kare, karna, chahiye, mujhe, kuch, sab; sano, saludable, comer, quiero, mas; gusto, kong, ko, ng, maging, masustansya, kumain; ana, ayez, akol, akl, sehi). Soft words are never typo-repaired and never become key words. A word not in VOCAB is first matched against the soft list (same edit-distance rule), so "helthy" becomes soft "healthy" instead of a random anchor.
- **R2b.** No repair at all (phonetic included) for words of 3 letters or fewer.
- **R3, a higher floor for orphan anchors.** When no lexicon topic fired and the top article was not hit by one of its own intent phrases, "best" needs s ≥ 9 (not 4). This removes the "fix", "work", "gas" and "40" one-word wins.
- **R4 / M2, safety fix in merge-lexicon.** Keep "stop breathing at night" and "fall asleep driving" in `safety.medical`. Move "always tired", "restless legs", "sleep apnea", "sleep apnoea" to a normal topic (articles: more-energy-honestly, snoring-isnt-funny) whose articles show the GP line. Simplest code: a `NOT_MEDICAL` set next to `NOT_ED`.
- **R5, vague-* topics are a second pass.** `score(q, month, allowVague)`. `recommend()` first scores with vague topics off. Only if nothing anchors above the floor does it rescore with them on. So "how to eat healthy with diabetes" stays diabetes-family-kitchen, and "i want to eat healthier" lands on eat-better-start-here. (A ×0.5 weight was tried first; it lost "how to eat healthy with diabetes" to the starter, so it was dropped.)
- **R6.** A one-token lexicon phrase of 3 letters or fewer is ignored as a phrase (it can still be a word).
- **R7.** Articles tagged `starter` get their intent-phrase bonus only in the second (vague) pass, so "i want to eat healthier as a vegetarian" isn't captured by eat-better-start-here's intent "eat healthier" when a specific answer exists.
- **M1.** merge-lexicon: add `path.join(ROOT, "research/19-everyone")` to the subfolder sweep list (same README format as 17-audiences).
- **M3.** merge-lexicon PRIORITY: `"gap-uric-kidney": ["weight-does-the-work"]` (the gout article). Today "gout" lands on heart-in-a-desi-kitchen.
- **Writer-brief rule for starter articles:** tag `starter`; intents are whole sentences people type ("i want to eat healthier"), and each starter's related list fans out by situation.

## Simulated effect (sim/sim.mjs, month 10, working-tree recommend.js incl. a sibling queen's minor-guard edit)
| variant | none | misroute | ok (incl. reviewed changes) |
|---|---|---|---|
| today | 44 | 116 | 131 |
| rules only, no lexicon or articles | 39 | 131* | 121 |
| rules + Queen V lexicon + 15 placeholder starters with 8 intents each | **0** | **13** | 278 |
*Misroutes rise only because the goldens want articles that don't exist yet. Rules alone remove the worst anchors but have nothing to send people to.

`test-recommend.mjs` against the patched finder: safety 22/22, "all recommender checks pass", lexicon-reach misses 40 (same as today). Safety spot checks: "i want to die" → crisis card + recovery-first (unchanged); "lose 10 pounds in a week" still hits the ED pattern; bare "help" → hub (vague).

**Residual 13 misroutes (for the king):** constipation → glp1-companion (needs gut-trouble intents); my husband won't eat vegetables / how many vegetables a day → toddler-table; my mom keeps cooking oily food → he-brought-home-mithai; cortisol belly → forward-checker; healthy snacks → after-dinner-meetha; i want to take care of myself / self care → feeding-a-parent (caregiver topic owns "self care"); i've tried everything → habits-take-two-months; i feel anxious after coffee → the-11pm-reset-plan; eat healthy at the airport → road-warrior; healthy food for my elderly mom → one-pot-three-plates; i want to feel better about my body → feel-better-food-first (should be a body-image article). Most should clear once the real articles carry full intents. Re-run the goldens then.

## What Relish should do with this
Ship M1–M3 with the next lexicon merge. Ship R1–R7 in one recommend.js change with the goldens in `finder-goldens.json`, and run `test-recommend.mjs`. UI: a "vague" result shows the hub card plus situation chips. Needs from Amit: approve R1's UI wording (Diya approves copy).

## Adjacent-field connections
research/13-gap-sweep/q-language README (matching rules), Queen T's minor guard (already in the working tree; the sim tolerates it), the ED safety lists (unchanged by these rules).

## Open questions / what we could not verify
- Library search (`search()`) also calls `score()`. With R5, search keeps vague topics on by default (parameter default true). Check that the library page for "healthy" still lists everything.
- The soft-word list needs a speaker check for Tagalog and Arabic transliterations (Queen I).

## Sources
[1] NHS, Tiredness and fatigue — https://www.nhs.uk/conditions/tiredness-and-fatigue/ — (health info; fetched 2026-11-15)
Code read: `src/articles/recommend.js`, `scripts/articles/merge-lexicon.mjs`, `scripts/articles/why.mjs`, `scripts/articles/test-recommend.mjs`, `src/content/safety.json`.
