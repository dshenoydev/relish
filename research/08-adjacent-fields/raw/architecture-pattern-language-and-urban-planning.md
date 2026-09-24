---
title: What architecture and urban planning teach a nutrition library — Alexander's pattern language as a schema, Gehl's activity types, third places, and why kitchen-design "nudges" need re-checking after Wansink
queen: 08-adjacent-fields
worker: architecture-urban
date: 2026-09-23
topic_tags: [pattern-language, alexander, gehl, third-places, oldenburg, kitchen-design, wansink, retraction, community-design, environment-and-eating]
meta_level: triple-meta
relish_relevance: high
confidence: medium
sources_count: 11
---

## Summary (5 sentences max)
Christopher Alexander's *A Pattern Language* (1977) is the most successful "library of reusable solutions" ever written for a lay audience — 253 numbered patterns, each with a fixed format (name, context, problem, evidence, "therefore" statement, links up and down) — and it is a near-perfect schema for a nutrition library that wants to be used rather than read. Jan Gehl's distinction between necessary, optional and social activities explains why environment quality changes *optional* eating behaviour (cooking, eating together) but not necessary eating, which is the right level for Relish to intervene. Oldenburg's "third place" is a design brief for community that Relish's cohorts could meet. The kitchen-design-changes-eating literature is dominated by Brian Wansink's work, of which at least 13 papers were retracted by September 2018 after Cornell found misconduct; every "small plates, fruit bowl on the counter" claim must be re-sourced or dropped. The transferable artifacts are a pattern schema, an activity taxonomy, and a third-place checklist — not the discredited nudges.

## Key findings (bulleted, each with an inline source [n])
- **Pattern format**: each of Alexander's 253 patterns has an iconic name, a photo, links to larger patterns it completes, a problem statement, a discussion with evidence, a "Therefore:" solution, and links to smaller patterns that complete it; a pattern "describes a problem which occurs over and over again… and then describes the core of the solution… in such a way that you can use this solution a million times over, without ever doing it the same way twice." Patterns 1–94 are towns, 95–205 buildings, 206–253 construction [1][2].
- **Alexander's evidence marks**: patterns carry zero, one or two asterisks indicating the authors' confidence that the pattern is an invariant — a built-in evidence grade, decades before GRADE [1].
- **Gehl's three activity types** (*Life Between Buildings*, 1971/1987): *necessary* (commuting, shopping — happen regardless of environment), *optional* (walking, sitting — happen only if the environment is good), *social* (arise from the other two when people share space) [3][4].
- **Third places** (Oldenburg, *The Great Good Place*, 1989): neutral ground, levellers (status doesn't matter), conversation as the main activity, accessible and accommodating, regulars, low profile, playful mood, a home away from home; recent work links loss of third places to loneliness and collective wellbeing [5][6].
- **Wansink**: Cornell's 2018 investigation found "misreporting of research data, problematic statistical techniques, failure to properly document and preserve research results, and inappropriate authorship"; JAMA journals retracted six papers in September 2018, bringing the total to 13 at that point, including work on plate and bowl size; Wansink resigned [7][8][9]. His "mindless eating" kitchen findings (visible fruit bowls, cereal on the counter, plate size) are therefore unsafe to cite unless independently replicated.
- **Choice-architecture that survives**: portion-size effects are supported by independent evidence (e.g. Cochrane's 2015 review of portion, package and tableware size, Hollands et al.) — the *effect* is real even though Wansink's specific numbers are not. (Cochrane review known but not re-fetched in this pass; see open questions.)

## What Relish should do with this (concrete: feature, article, data, policy, or process)
1. **Adopt the Alexander pattern schema as Relish's "practice" content type** (distinct from claims and articles). Fields: number, name (e.g. *41. The Weekday Dal*), photo/illustration, "completes" (larger patterns: *12. The Sunday Prep Hour*), problem (one paragraph), evidence (claim-graph links + pips, shown as Alexander's asterisks: ** = strong, * = moderate, none = our best guess), *Therefore:* (the instruction, ≤60 words), "completed by" (smaller patterns: *88. Tadka in Two Minutes*). Type: architecture + content. Effort M. Needs from Amit: decision; first 30 patterns are an editorial sprint.
2. **Gehl audit of every goal-track step.** Label each step necessary / optional / social. Necessary steps (eat protein) get *information*; optional steps (cook at home, prep on Sunday) get *environment design* (space, tools, time); social steps (eat with someone) get *invitations*. Steps mislabelled as necessary that are actually optional are where clients "fail." Type: process. Effort S. Needs from Amit: nothing.
3. **Cohort as third place.** Design the community against Oldenburg's list: neutral (not the coach's stage), levelling (no weight, no before/after), conversation-first, regulars welcomed by name, playful, low-profile. A short "is this a third place?" checklist governs moderation. Type: policy. Effort S. Needs from Amit: community tool account (already listed).
4. **Wansink sweep.** Grep all Relish drafts and other queens' raw files for "small plates", "fruit bowl", "mindless eating", "100 calories", "cereal on the counter", "Wansink" and require re-sourcing from non-Wansink evidence or deletion. Type: process. Effort S. Needs from Amit: nothing.
5. **Kitchen-design article written honestly**: "What we actually know about your kitchen and your eating" — portion/tableware size (independent evidence), visibility/proximity (weak but plausible), and an explicit paragraph on the Wansink retractions as a reader-literacy lesson. Type: content. Effort S. Needs from Amit: nothing.
6. **Pattern map as navigation.** Alexander's book is used by flipping between linked patterns; build the library index as a linked graph of patterns (large → small), not a category list — this is the FRBR/facet proposal from round 1 given a user-facing shape. Type: feature. Effort M. Needs from Amit: nothing.

## Adjacent-field connections (what other domain does this touch?)
- Education/library: patterns are a second node type in the claim graph; asterisks are pips.
- Game design: pattern "completes / completed by" links are the kishōtenketsu develop → twist steps in navigable form.
- Anthropology: third place ≈ communitas with a postcode.
- Safety science: the Wansink sweep is retraction hygiene, same as the Tian 2018 flag from round 1.
- Software engineering: the Gang of Four design-patterns book copied Alexander's format; Relish's engineering queen may already use it.

## Open questions / what we could not verify
- Hollands et al. 2015 Cochrane portion-size review was cited from memory; fetch before use.
- Final Wansink retraction count exceeded 13 after 2018 (reports say 18); the exact number was not verified here.
- Alexander's asterisk system was verified from secondary descriptions; check the 1977 introduction for exact wording before quoting.
- Evidence that third places reduce loneliness is largely correlational.

## Sources
[1] Wikipedia — *A Pattern Language* (253 patterns, format, asterisks) — https://en.wikipedia.org/wiki/A_Pattern_Language — (background)
[2] Dawes & Ostwald — "Christopher Alexander's A Pattern Language: analysing, mapping and classifying the critical response", City, Territory and Architecture — https://cityterritoryarchitecture.springeropen.com/articles/10.1186/s40410-017-0073-1 — (2017, review)
[3] Island Press — *Life Between Buildings: Using Public Space*, Jan Gehl — https://islandpress.org/books/life-between-buildings — (book, 1987 English ed.)
[4] A Field Guide to Public Spaces — "Gehl's Three Types of Activities" — https://publicspaces.guide/gehls-three-types-of-activities/ — (explainer)
[5] Wikipedia — Third place (Oldenburg's characteristics) — https://en.wikipedia.org/wiki/Third_place — (background)
[6] Finlay et al. — "Closure of 'Third Places'? Exploring Potential Consequences for Collective Health and Wellbeing", Health & Place — https://pmc.ncbi.nlm.nih.gov/articles/PMC6934089/ — (2019, analysis)
[7] Science — "Cornell nutrition scientist resigns after retractions and research misconduct finding" — https://www.science.org/content/article/cornell-nutrition-scientist-resigns-after-retractions-and-research-misconduct-finding — (2018, news)
[8] Retraction Watch — "JAMA journals retract six papers by food marketing researcher Brian Wansink" — https://retractionwatch.com/2018/09/19/jama-journals-retract-six-papers-by-food-marketing-researcher-brian-wansink — (2018, news)
[9] Retraction Watch — "Cornell finds that food marketing researcher Brian Wansink committed misconduct" — https://retractionwatch.com/2018/09/20/beleaguered-food-marketing-researcher-brian-wansink-announces-his-retirement-from-cornell — (2018, news)
[10] Project for Public Spaces — Jan Gehl profile — https://www.pps.org/article/jgehl — (background)
[11] Project for Public Spaces — Ray Oldenburg profile — https://www.pps.org/article/roldenburg — (background)
