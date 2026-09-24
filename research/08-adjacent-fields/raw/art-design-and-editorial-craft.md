---
title: What art direction, typography, museum labels and Indian visual craft teach a nutrition site
queen: 08-adjacent-fields
worker: art-design
date: 2026-09-23
topic_tags: [art-direction, typography, grid, museum-labels, illustration, indian-motifs, color-appetite, long-read]
meta_level: triple-meta
relish_relevance: high
confidence: medium
sources_count: 13
---

## Summary (5 sentences max)
Food magazines, Swiss typographers and museum label-writers have each solved a problem Relish has: how to make dense, sourced information feel warm, and how to make a page say "we know what we're doing" without shouting. The transferable artifacts are mechanical — a fixed grid, a measured line length, a word budget per label, a rule for when to draw rather than photograph. Bon Appétit's 2020 collapse is a design lesson too: whose food gets photographed, and how, is a trust signal readers notice. Indian textile and painting traditions give Relish a genuine, non-generic visual vocabulary if used as *structure* (borders, dividers, grids, pigment-derived color) rather than as decoration. The folklore that "blue kills appetite / red stokes it" is only partly supported, so appetite-colour claims should not drive the palette.

## Key findings (bulleted, each with an inline source [n])
- **Butterick's four body-text rules**: point size 15–25 px on the web; line spacing 120–145% of point size; line length 45–90 characters; and the font choice itself — these four decide how the whole document reads [1]. Relish's article pages should be measured against them before any decorative work.
- **Müller-Brockmann's grid** (1981) is still the standard text on modular grids: 8–32 fields, consistent gutters, every element snapped to fields [2]. A grid is what makes an evidence table, a pull quote and a sidenote look like one family.
- **Tufte CSS** implements sidenotes and margin notes that sit beside the paragraph on wide screens and collapse to toggles on mobile — a ready pattern for putting citations *next to* the claim instead of at the foot [3].
- **Museum label rules are numeric.** Smithsonian: labels max 75–100 words, sentences ≤25 words (15 preferred), ~55 characters per line average, 16–20 pt wall text [4]. V&A's ten-point guide: write for a defined audience, follow a text hierarchy with word counts, *admit uncertainty*, include the human element, conversational tone, Orwell's six rules [5]. Serrell's *Exhibit Labels* reframes the question from "how many words?" to "how many words does this label need to support the big idea?" — one big idea per label [6].
- **Bon Appétit 2020**: the editor-in-chief resigned after a brownface photo surfaced; BIPOC staff including Sohla El-Waylly documented unequal pay for video appearances and a culture of undervaluing non-white cuisines [7][8]. Whose food is shot, styled and credited is an editorial-integrity signal, not a diversity garnish.
- **Colour and appetite is folklore-adjacent.** Reviews report heterogeneous results: some studies find blue-tinted food reduces reported appetite and blue lighting reduces intake in men; but a 2020 placebo-design study found *both* red and blue colouring reduced propensity to eat [9]. Do not build a palette on "red = hungry".
- **Indian visual traditions as structure**: block-print repeat units, Madhubani/Warli line-work and kolam geometry are grid-native — they are literally constructed on dot lattices — which makes them compatible with a Swiss grid rather than opposed to it. Pigments (turmeric, indigo, madder, iron-black) give a bounded, non-generic palette. (Verified conceptually from the design literature above; no single primary source for this synthesis — see open questions.)

## What Relish should do with this (concrete: feature, article, data, policy, or process)
1. **Adopt a written type spec and lint it.** Body 18–19 px, line-height 1.45, measure 60–70 characters (max-width ~34em), headings on a modular scale (1.25). Add a build-time check that flags any `p` container wider than 75 ch. Type: feature (CSS tokens + lint). Effort S. Needs from Amit: nothing.
2. **Evidence sidenotes, Tufte-style.** Every inline citation renders as a numbered sidenote in the right margin on ≥1024 px, and as a tap-to-expand on mobile, carrying the source, year, study type and the Bluebook-style signal from the law worker. Type: feature. Effort M. Needs from Amit: nothing.
3. **"Museum label" rules for myth cards and evidence labels.** Myth card body ≤75 words, one big idea, first sentence is the verdict, last sentence is what to do; sentence length ≤25 words; must contain one explicit uncertainty statement where pips ≤3. Type: policy (editorial style guide). Effort S. Needs from Amit: decision.
4. **Illustration policy.** Use illustration (line-work, flat colour) for anything *explanatory* — mechanisms, evidence tiers, comparisons — because photography carries appetite and class signals that bias the reader; use photography only for finished dishes and people. Commission a small system: 24 line icons of foods common in South Asian and Western pantries (dal, atta, paneer, lentils, salmon, oats…), drawn on the same dot-grid as the kolam-derived dividers. Type: content + design system. Effort M. Needs from Amit: **illustrator budget** (~USD 1.5–3k for a 24-icon set) or a decision to generate in-house.
5. **Design language proposal — "the older sister's kitchen table"**: Swiss 12-column grid; serif for reading (a licensed text face such as a Garamond/Caslon-derived family, or an open one like Source Serif), a grotesk for UI; palette from pigments — turmeric (#E3A72F-ish warm), indigo (#1F3A5F-ish), madder (#A23B3B-ish), iron-black text, unbleached-cotton background; kolam dot-grid as section dividers and loading states; block-print repeat as a 4% texture behind the trust bar only. No mandalas, no elephants, no "spice market" stock. Type: design system. Effort L. Needs from Amit: **font licence decision** (paid vs. open), and sign-off on the direction.
6. **Photograph-whose-food audit.** Before launch, count hero/recipe images by cuisine and by who is credited; target parity with the article mix and credit every stylist/photographer on-page (the BA lesson). Type: process. Effort S. Needs from Amit: nothing.
7. **Long-read wayfinding**: a persistent "you are here" mini-map (section list with reading-time), a "last reviewed" stamp at top *and* bottom, and a 150-word "if you only read one box" summary at the top of every article, following the museum practice of layered text (headline → intro panel → labels). Type: feature. Effort S–M. Needs from Amit: nothing.

## Adjacent-field connections (what other domain does this touch?)
- Museum-label word budgets are the same idea as the CDC Clear Communication Index (education worker) — both are numeric readability gates.
- The sidenote pattern is the UI for the law worker's citation signals and the education worker's claim nodes.
- Cartography and wayfinding (not covered) would sharpen the "you are here" pattern — flagged to the king.
- Anthropology worker: kolam is a daily threshold ritual; using it as a divider motif is culturally coherent with the "ritual as scaffold" proposal.

## Open questions / what we could not verify
- No single scholarly source was found for "kolam/block-print motifs are grid-native"; this is a synthesis from design practice and should be validated with a South Asian design historian or textile source before publication.
- Font licensing costs vary; a specific face was deliberately not chosen.
- Serrell's exact suggested word counts by label type were not retrievable from open sources (book is paywalled); Smithsonian figures are used as the numeric anchor.
- Lucky Peach, Kinfolk and Monocle were not individually verified in this pass beyond general knowledge; treat the magazine comparison as directional.

## Sources
[1] Butterick — Practical Typography, "Summary of key rules" — https://practicaltypography.com/summary-of-key-rules.html — (book/site)
[2] Müller-Brockmann — *Grid Systems in Graphic Design* (1981), Typotheque listing — https://www.typotheque.com/books/grid-systems-in-graphic-design — (book)
[3] Tufte CSS — https://edwardtufte.github.io/tufte-css/ — (open-source docs)
[4] Smithsonian Guidelines for Accessible Exhibition Design — https://www.sifacilities.si.edu/sites/default/files/Files/Accessibility/accessible-exhibition-design1.pdf — (guideline)
[5] V&A — "Writing Gallery Text at the V&A: A Ten Point Guide" — https://www.vam.ac.uk/blog/wp-content/uploads/VA_Gallery-Text-Writing-Guidelines_online_Web.pdf — (2018, guideline)
[6] Serrell — *Exhibit Labels: An Interpretive Approach* (Google Books) — https://books.google.com/books/about/Exhibit_Labels.html?id=leDwEAAAQBAJ — (book, 2nd ed.)
[7] NPR — "Chief Editor At 'Bon Appétit' Resigns After Racially Insensitive Photo Surfaces" — https://www.npr.org/2020/06/09/872697289/chief-editor-at-bon-app-tit-resigns-after-racially-offensive-photo-surfaces — (2020, news)
[8] NBC News — "Culinary critics accuse Bon Appétit of hypocrisy in undervaluing two South Asian Americans" — https://www.nbcnews.com/news/asian-america/culinary-critics-accuse-bon-app-tit-hypocrisy-undervaluing-two-south-n1229861 — (2020, news)
[9] Frontiers in Psychology — "Effects of Coloring Food Images on the Propensity to Eat: A Placebo Approach With Color Suggestions" — https://www.frontiersin.org/journals/psychology/articles/10.3389/fpsyg.2020.589826/full — (2020, experiment)
[10] Appetite (Elsevier media coverage) — "Blue lighting decreases the amount of food consumed in men, but not in women" — https://www.journals.elsevier.com/appetite/media-coverage/blue-lighting-decreases-the-amount-of-food-consumed-in-men — (experiment summary)
[11] Butterick — "Line length" — https://practicaltypography.com/line-length.html — (site)
[12] Wikipedia — Grid (graphic design) — https://en.wikipedia.org/wiki/Grid_(graphic_design) — (encyclopedia, background)
[13] American Alliance of Museums — Accessible Communications Guidelines — https://www.aam-us.org/2021/07/01/accessible-communications-guidelines/ — (2021, guideline)
