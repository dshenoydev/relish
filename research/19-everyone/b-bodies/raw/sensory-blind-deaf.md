---
title: Blind, low-vision and Deaf cooks
queen: 19-everyone/b-bodies
worker: queen-b (self)
date: 2026-11-15
topic_tags: [blind, low-vision, deaf, asl, accessibility, health-literacy, labelling]
meta_level: base | meta
relish_relevance: high
confidence: medium
sources_count: 4
---

## Summary
Blind and partially sighted people cook, and RNIB publishes concrete techniques: colour contrast, tactile dots on dials, sharp (not blunt) knives guided by the knuckle, talking scales and jugs, lifting veg out in a steamer basket instead of draining, one-cup kettles, microwaves/air fryers/slow cookers, and tactile or audio labels for tins [1]. A 2026 cross-sectional study of 121 visually impaired adults in Rio de Janeiro found most had medium culinary skills, with commonly reported barriers of following recipes, household measures and frying [2]. That maps directly onto Relish: recipes written by feel, sound and time, not "until golden" or "a pinch". For Deaf people, food itself is not different; access is. Deaf ASL users often have limited health literacy compared with hearing peers and report barriers to web health information [3], so Relish's job is captions, transcripts and plain written steps, not a separate diet article.

## Key findings
- RNIB kitchen techniques (fetched page): maximise colour contrast (dark worktop, light board); tactile "bumpons" on settings; a blunt knife is not safer than a sharp one; knuckle-guided slicing; funnel-ended board; talking scales, talking or tactile jugs; steamer/chip basket to lift veg out; liquid level indicator; one-cup kettle; microwave, air fryer, slow cooker reduce reliance on the hob; elastic bands or magnetic letters on tins, braille or thick-marker labels, talking tin lids and PenFriend audio labels [1].
- Rizzo et al. 2026, J Nutr Educ Behav: 78.5% medium, 21.5% high culinary skills; barriers: difficulty following recipes, using household measures, preparing fried foods [2].
- McKee et al. 2019 protocol (JMIR Res Protoc): Deaf ASL users often struggle with limited health literacy; they use the internet more but report significant barriers to health information [3].
- Relish itself already flags "low-vision / screen-reader / older user" (P-F7 in round 1) as an audit gap for games and lack of an all-text mode [4].

## What Relish should do with this
- Article `cook-by-feel-and-sound`: dal and khichdi by sound and timer (pressure cooker whistles are already an audio cue), contrast boards, tactile dots on the cooker dial, label the masala dabba by feel or audio label, sharp-knife rule, steamer basket, microwave dishes. Written so it reads well with a screen reader (no "see photo").
- Writing rule for every recipe-ish step (king to merge): give a non-visual doneness cue where honest (sound, smell, time, texture), and spell out measures ("one tablespoon"), since household measures are a reported barrier [2].
- Deaf: no article; instead an accessibility item: every video Relish links needs captions; music/sfx are never the only cue (timers must also flash or vibrate). Lexicon routes "deaf" queries to general starter articles.

## Adjacent-field connections
Screen-reader QA (`scripts/ui/phone-shots.mjs` could add an axe pass), the Arcade sfx (`src/play/kit/sfx.js`) and music toggle need visual equivalents.

## Open questions / what we could not verify
- Doneness cues for frying by sound are folk knowledge; no fetched source. Keep to RNIB's listed techniques.
- No fetched US-specific source (NFB/AFB) this session.

## Sources
[1] RNIB, "Cooking" (Independent living) — https://www.rnib.org.uk/living-with-sight-loss/independent-living/cooking/ — (charity guidance)
[2] Rizzo et al. 2026, "Culinary Skills of Visually Impaired People and Associated Factors: A Cross-Sectional Study", J Nutr Educ Behav, doi 10.1016/j.jneb.2026.03.012 — https://pubmed.ncbi.nlm.nih.gov/42118081/ — (cross-sectional)
[3] McKee et al. 2019, "Deaf Adults' Health Literacy and Access to Health Information: Protocol for a Multicenter Mixed Methods Study", JMIR Res Protoc — https://www.ncbi.nlm.nih.gov/pmc/articles/PMC6812478/ — (protocol; abstract read via Europe PMC)
[4] Relish internal, research/12-personas/README.md (P-F7) — (internal)
