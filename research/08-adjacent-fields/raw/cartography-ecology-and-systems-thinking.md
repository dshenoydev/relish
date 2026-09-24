---
title: What cartography, ecology and systems thinking teach an evidence site — uncertainty visualisation, choropleth ethics, resilience and diversity-stability, food webs as plate metaphor, and Meadows' leverage points
queen: 08-adjacent-fields
worker: cartography-ecology-systems
date: 2026-09-23
topic_tags: [uncertainty-visualization, vsup, cone-of-uncertainty, choropleth, monmonier, resilience, holling, diversity-stability, tilman, dietary-diversity, mdd-w, food-webs, leverage-points, meadows]
meta_level: triple-meta
relish_relevance: high
confidence: medium
sources_count: 12
---

## Summary (5 sentences max)
Cartographers have studied for decades how lay readers misread uncertainty — the hurricane "cone of uncertainty" is routinely read as the storm's size or as a hard boundary — and have built palettes (Correll's value-suppressing uncertainty palettes) that deliberately mute a value when confidence is low; that is exactly what Relish's evidence pips need to do visually. Monmonier's *How to Lie with Maps* is a checklist of honest-looking distortions (classification breaks, colour ramps, aggregation) that transfer one-to-one to nutrition charts. Ecology gives dietary diversity a better theoretical home than finance did in round 1: Holling's resilience (the capacity to absorb shocks and persist) and Tilman's decade-long grassland experiment (more species → more stable productivity) are the right analogies, and FAO's MDD-W (≥5 of 10 food groups in 24 h) is an already-validated diversity metric Relish can adopt instead of inventing "30 plants." Meadows' twelve leverage points tell Relish where its interventions actually sit: most nutrition advice tweaks parameters (the weakest lever), while the site's real leverage is information flows, rules and paradigms.

## Key findings (bulleted, each with an inline source [n])
- **Cone of uncertainty misreadings**: non-experts read the cone's width as storm size (size misconception), its edge as the storm's boundary (boundary misconception), and assume all impacts fall inside it (containment effect); the graphic "violates cognitive principles of graphical design" [1][2]. Uncertainty shown as a shape becomes a fact.
- **Value-Suppressing Uncertainty Palettes** (Correll, Moritz & Heer, CHI 2018): allocate more of the visual channel to values when uncertainty is low and less when high, so uncertain values look muted and readers make more cautious decisions; open-source D3 code exists [3][4].
- **Monmonier**: every map must "tell white lies"; choropleth graytones are inappropriate for count data (use graduated symbols); classification scheme, aggregation and hue choices are each a "little lie"; the ethical failure is the single authoritative map with no alternative view [5][6].
- **Holling (1973)** distinguished *stability* (return to equilibrium after disturbance) from *resilience* (persistence of relationships; the ability to absorb change and still persist) [7]. **Tilman, Reich & Knops (2006)**: in a decade-long experiment controlling plant species number, greater diversity produced greater temporal stability of ecosystem productivity, confirming the diversity–stability hypothesis in the field [8].
- **MDD-W** (FAO): a validated yes/no indicator — women 15–49 who consumed ≥5 of 10 defined food groups in the previous 24 h have a high probability of micronutrient adequacy across 11 micronutrients; designed to be low-cost and comparable [9][10].
- **Meadows' leverage points** (1997/1999), weakest to strongest: 12 constants and parameters; 11 buffer sizes; 10 stock-and-flow structure; 9 delays; 8 balancing feedback; 7 reinforcing feedback; 6 information flows; 5 rules; 4 self-organisation; 3 goals; 2 paradigm; 1 transcending paradigms [11][12]. Abson et al. (2017) group them as parameters / feedbacks / design / intent.

## What Relish should do with this (concrete: feature, article, data, policy, or process)
1. **VSUP-style evidence pips.** Render pips with a two-dimensional encoding: *direction/size of effect* on one axis and *confidence* on the other, with the colour muted toward grey as confidence falls — so a "5" with low confidence cannot look like a "5" with high confidence. Use the open VSUP code as the palette generator. Type: feature (design system). Effort S–M. Needs from Amit: nothing.
2. **Uncertainty language rule from the cone research**: never draw uncertainty as a hard-edged shape or a single line; every chart of a range shows the range as a gradient with the central estimate de-emphasised, and every "typical result" statement (see the FTC rule from round 1) carries the spread. Type: policy. Effort S. Needs from Amit: nothing.
3. **Monmonier checklist for every chart**: (a) is this count data on a choropleth-style ramp? (b) were class breaks chosen to make a point? (c) is there a second view (per-capita vs absolute; relative vs absolute risk)? (d) does the colour ramp imply "more is worse"? Every published chart links to its alternative view. Type: policy + lint. Effort S. Needs from Amit: nothing.
4. **Adopt MDD-W-style food groups as the diversity metric** (adapted for all adults): ≥5 of 10 groups today — grains/roots; pulses; nuts/seeds; dairy; meat/poultry/fish; eggs; dark leafy greens; other vitamin-A-rich fruits/veg; other vegetables; other fruits. It replaces the un-validated "30 plants" counter from round 1 or sits beside it with a higher pip. Type: feature + data. Effort S. Needs from Amit: decision (which metric is primary).
5. **"Your plate as an ecosystem" article and explainer graphic**: resilience (Holling) as the goal of eating — not the "optimal" plate but the plate that absorbs a bad week; Tilman's plots as the evidence that diversity buys stability; a food-web illustration of dal + rice + vegetables + dahi as complementary roles, drawn under the round-1 illustration policy. Explicitly state the analogy's limits. Type: content. Effort S. Needs from Amit: illustrator budget (already listed).
6. **Leverage-points audit of Relish itself.** Map each existing and proposed feature to Meadows' twelve: calorie targets and macros = parameters (12); "last reviewed" dates and the calibration ledger = information flows (6); sourcing policy and the refuse list = rules (5); cohorts = self-organisation (4); "index-fund eating" and "no tribes" = paradigm (2). Prioritise the roadmap by lever, and say so publicly ("we spend less time on numbers because numbers are the weakest lever"). Type: process + article. Effort S. Needs from Amit: decision — this reorders the roadmap.
7. **Resilience metric for coaching** (optional, coaching tier): instead of adherence %, track *recovery time* — days from a disruption (travel, illness, festival) back to the usual pattern — which is Holling's resilience made measurable and is blameless by construction. Type: feature + data. Effort M. Needs from Amit: backend decision (already listed).

## Adjacent-field connections (what other domain does this touch?)
- Economics (round 1): replaces the portfolio-diversification analogy with ecological diversity–stability, which has experimental evidence; the calibration ledger supplies the confidence axis for VSUPs.
- Law: the FTC "typical results" rule is an uncertainty-visualisation requirement.
- Art/design: VSUP palettes must be built on the pigment palette from round 1 and checked for colour-blind safety.
- Safety science: recovery-time is a Safety-II metric (what went right).
- Game design: the no-fail-state track is resilience by design.

## Open questions / what we could not verify
- No study applies VSUPs to health-evidence grading; usability testing with Relish readers is needed.
- MDD-W is validated for women of reproductive age in low- and middle-income settings; adaptation to all adults in the US is an assumption, and should be labelled.
- The ecosystem analogy for the gut microbiome is popular but the diversity–stability link in the gut is far less established than in grasslands; do not over-claim.
- Abson et al. 2017 grouping cited from a secondary summary.

## Sources
[1] Padilla et al. — "Understanding the Cone of Uncertainty: Non-expert interpretations of hurricane forecast uncertainty visualizations" — https://www.researchgate.net/publication/281409757_Understanding_the_Cone_of_Uncertainty_Non-expert_interpretations_of_hurricane_forecast_uncertainty_visualizations — (2015, experiments)
[2] Broad et al. — "Misinterpretations of the 'Cone of Uncertainty' in Florida during the 2004 Hurricane Season", BAMS (Yale copy) — https://climatecommunication.yale.edu/app/uploads/2016/02/2007_05_Misinterpretations-of-the-%E2%80%9CCone-of-Uncertainty%E2%80%9D-in-Florida.pdf — (2007, study)
[3] Correll, Moritz & Heer — "Value-Suppressing Uncertainty Palettes", CHI 2018 — https://dl.acm.org/doi/10.1145/3173574.3174216 — (2018, paper)
[4] UW Interactive Data Lab — VSUP code and demo — https://uwdata.github.io/vsup/ — (open-source)
[5] Wikipedia — *How to Lie with Maps* (Monmonier) — https://en.wikipedia.org/wiki/How_to_Lie_with_Maps — (background)
[6] Monmonier — "Lying with Maps", Statistical Science (PDF) — https://www.christinafriedle.com/uploads/1/8/4/7/1847486/lying_with_maps.pdf — (2005, essay)
[7] Holling — "Resilience and Stability of Ecological Systems", Annual Review of Ecology and Systematics 4:1–23 — https://www.annualreviews.org/content/journals/10.1146/annurev.es.04.110173.000245 — (1973, review)
[8] Tilman, Reich & Knops — "Biodiversity and ecosystem stability in a decade-long grassland experiment", Nature 441:629 — https://www.nature.com/articles/nature04742 — (2006, field experiment)
[9] FAO — Minimum Dietary Diversity for Women (MDD-W) — https://www.fao.org/nutrition/assessment/tools/minimum-dietary-diversity-women/en/ — (indicator)
[10] FAO — "Minimum Dietary Diversity for Women: An updated guide for measurement" — https://openknowledge.fao.org/server/api/core/bitstreams/c949ea1a-bd5d-4788-87fa-2917f1a2ecdf/content — (2021, guide)
[11] Meadows — "Leverage Points: Places to Intervene in a System", Donella Meadows Project — https://donellameadows.org/archives/leverage-points-places-to-intervene-in-a-system/ — (1999, essay)
[12] Wikipedia — Twelve leverage points — https://en.wikipedia.org/wiki/Twelve_leverage_points — (background)
