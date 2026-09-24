---
title: What education science, library science and knowledge management teach a nutrition library — hidden curriculum, retrieval practice, threshold concepts, facets, MEDRS, and a claim graph
queen: 08-adjacent-fields
worker: edu-library
date: 2026-09-23
topic_tags: [hidden-curriculum, spaced-repetition, retrieval-practice, threshold-concepts, blooms-taxonomy, readability, faceted-classification, frbr, medrs, zettelkasten, nanopublication, claim-graph]
meta_level: triple-meta
relish_relevance: high
confidence: high
sources_count: 15
---

## Summary (5 sentences max)
Relish calls itself a library, and library science has a century of answers to "how do you organise hundreds of overlapping articles so a reader finds the right one and the editors update a fact once": faceted classification (Ranganathan), work/expression/manifestation layering (FRBR), and authority-controlled vocabularies. Education science supplies the pedagogy: the two learning techniques with the strongest evidence are retrieval practice and spacing (Dunlosky 2013), and "threshold concepts" (Meyer & Land) explain why nutrition is hard to learn — a few ideas (energy balance as an identity, dose, absolute vs relative risk) are troublesome, transformative and irreversible. The hidden-curriculum literature (Jackson 1968; Hafferty 1998) gives an audit method for what the *site itself* silently teaches. Wikipedia's MEDRS is the most battle-tested public sourcing policy for health claims and can be adopted nearly verbatim. Zettelkasten plus nanopublications point to the single highest-leverage architecture decision Relish can make: model *claims*, not articles, as the atomic unit.

## Key findings (bulleted, each with an inline source [n])
- **Hidden curriculum**: coined by Jackson (1968, *Life in Classrooms*) for what schools teach through institutional expectations rather than lessons [1]; Hafferty (1998) proposed auditing it through four lenses — institutional policies, evaluation practices, resource-allocation decisions, and institutional slang [2]. A site's hidden curriculum lives in what it rates, what it photographs, what it charges for, and what it calls things.
- **Retrieval practice and spacing** are the only two techniques rated "high utility" across ages, materials and outcomes in Dunlosky et al.'s review of ten techniques (2013); rereading and highlighting are low utility [3]. Roediger & Karpicke (2006): repeated study wins on a 5-minute test, repeated *testing* wins at one week [4]. Open scheduling algorithms (FSRS) are available in JS/Python and are used natively by Anki [5].
- **Threshold concepts** (Meyer & Land 2003) are transformative, irreversible, integrative, bounded and troublesome; they act as portals — until crossed, the learner is stuck in a liminal state and mimics understanding [6][7].
- **Bloom's revised taxonomy** (Anderson & Krathwohl 2001): remember → understand → apply → analyse → evaluate → create, crossed with knowledge types (factual, conceptual, procedural, metacognitive). (Standard reference, not re-fetched.)
- **CDC Clear Communication Index**: 20 scored items (11 core + behaviour, numbers, risk sections), scored 0/1, converted to /100; ≥90 counts as clear [8]. It is a numeric gate a CMS can enforce.
- **Ranganathan**: Colon Classification (1933) introduced facets — PMEST: Personality, Matter, Energy, Space, Time — so a subject is composed from facets rather than placed in one hierarchy; his Five Laws include "save the time of the reader" and "the library is a growing organism" [9][10].
- **FRBR** separates *work* (the idea) from *expression* (a specific text), *manifestation* (a format) and *item* (a copy) [11]. In Relish terms: a *claim* is a work; an article paragraph is an expression; the web page and the newsletter are manifestations.
- **Wikipedia MEDRS**: biomedical content must rest on reliable, third-party *secondary* sources (recent reviews, major textbooks, statements by major bodies); primary studies get minimal weight and may only be described, not interpreted; the rationale is that readers may act on health content [12][13].
- **Nanopublications** (Groth, Gibson & Velterop 2010): the smallest publishable unit is an *assertion* + its *provenance* (how it was derived) + *publication info* (who/when), expressed as linked data [14].
- **Zettelkasten** (Luhmann; Ahrens): atomic notes, one idea each, densely linked; value emerges from links not from folders. (Standard reference, not re-fetched.)

## What Relish should do with this (concrete: feature, article, data, policy, or process)
1. **Claim graph as the content model.** Proposed schema for a claim node (JSON/YAML in-repo now; database later):
   ```
   claim_id: protein-1.6gkg-strength
   statement: "For adults doing resistance training, ~1.6 g/kg/day protein maximises muscle gain; more adds little."
   evidence_grade: 4          # standards-of-proof pips from the law worker
   confidence_pct: 85         # calibration ledger from the econ worker
   signal_sources:            # Bluebook-style signals
     - {ref: morton-2018-bjsm, signal: direct, type: meta-analysis, year: 2018}
     - {ref: ..., signal: but-see, note: "older adults may need more"}
   populations: [adults, resistance-trained]
   not_covered: [pregnancy, CKD, <18]
   threshold_concepts: [dose-response, diminishing-returns]
   last_reviewed: 2026-09-23
   owner: dr-lin-wei
   appears_in: [article:protein, track:strength/step-2]
   ```
   Articles *reference* claims; a claim updated once updates everywhere; the "last reviewed" date on an article becomes min(last_reviewed of its claims). Type: architecture. Effort M now (files) / L later (DB). Needs from Amit: decision; this is the one thing to decide before the library grows past ~30 articles.
2. **Faceted taxonomy (six facets, controlled vocabulary with synonyms)**: Food (dal = lentils = masoor…), Nutrient, Goal (Lean/Strength/Longevity/…), Population (age, pregnancy, South Asian, vegetarian…), Evidence level (1–5), Claim type (mechanism / outcome / myth / practice). URLs and filters are facet combinations; every synonym redirects. Type: feature (routing + search). Effort M. Needs from Amit: nothing.
3. **Threshold-concept map (gates difficulty)**. Candidate list: energy balance is an accounting identity, not a diet; dose makes the poison (and the nutrient); absence of evidence ≠ evidence of absence; relative vs absolute risk; food is a matrix, not a nutrient list; adaptation (the body responds to change, half-life ~1 year); populations ≠ individuals. Each gets a short "portal" article; articles above Bloom level "apply" declare which thresholds they assume, and show a one-line link if the reader hasn't visited them. Type: content + feature. Effort M. Needs from Amit: nothing.
4. **Difficulty labels via Bloom + readability**: every article carries a Bloom level (Remember/Understand/Apply/Analyse/Evaluate) chosen by the editor, and a computed readability (Flesch-Kincaid grade + CCI score ≥90 for anything at Remember/Understand). Build-time script fails the build if a "Remember"-level article scores under grade 8 readability. Type: policy + lint. Effort S. Needs from Amit: decision.
5. **Sourcing policy modelled on MEDRS** (one page): (a) health claims cite secondary sources first (systematic reviews, guidelines, major-body statements from the last 5 years); (b) primary studies allowed only with a Bluebook-style `[cf.]` or `[see]` signal and a parenthetical stating design and n; (c) no press releases, no supplement-company white papers, no single-author blogs as evidence (allowed as *examples* of a myth); (d) pip 4–5 requires ≥1 secondary source; (e) every claim node lists "not covered" populations. Type: policy. Effort S. Needs from Amit: decision.
6. **"Remember this" — evidence-backed retrieval practice, no gamification.** At the end of each article, three retrieval questions (not multiple-choice recognition — free recall then reveal); for email subscribers, one question per week scheduled by FSRS over the claims they've read; no scores, no streaks, a plain "you've seen this 3 times" line. Type: feature. Effort M (needs auth + email). Needs from Amit: **email provider account**; decision.
7. **Hidden-curriculum audit (quarterly)** using Hafferty's four lenses: *policies* (what's paid vs free — does it teach "evidence costs money"?), *evaluation* (the 1–5 ratings — do they teach "diets are teams"?), *resource allocation* (which cuisines get photos/articles), *slang* ("clean", "cheat", "guilt-free" are banned). Publish the audit. Type: process. Effort S. Needs from Amit: nothing.

## Adjacent-field connections (what other domain does this touch?)
- Law: signals and standards of proof are fields in the claim node.
- Economics: confidence_pct is the calibration ledger.
- Art/design: sidenotes render claim nodes; museum word budgets = CCI gates.
- Game design: kishōtenketsu lessons are the "apply" tier; threshold portals are the "twist".
- Anthropology: the "wisdom of grandmothers" article is a set of claim nodes with mixed pips — the graph makes the honesty visible.
- Linguistics/terminology science (not covered): controlled vocabulary for South Asian food names — flagged to the king.

## Open questions / what we could not verify
- Anderson & Krathwohl (2001), Ahrens (2017) and Luhmann were cited from general knowledge, not re-fetched.
- No study found on retrieval practice for *health behaviour* (vs. health knowledge) outcomes; proposal 6 improves knowledge retention, not necessarily eating.
- FRBR has been superseded in library practice by the IFLA LRM (2017); the work/expression distinction survives, but the citation should be updated if Relish quotes it.
- Whether a static-site (Vite) build can host the claim graph without a backend is a build-tooling question for the engineering queen.

## Sources
[1] Wikipedia — Philip W. Jackson / Hidden curriculum (Jackson 1968 origin) — https://en.wikipedia.org/wiki/Hidden_curriculum — (background)
[2] Hafferty — "Beyond Curriculum Reform: Confronting Medicine's Hidden Curriculum", Academic Medicine 73(4):403 — https://eric.ed.gov/?id=EJ565321 — (1998, essay)
[3] Dunlosky, Rawson, Marsh, Nathan & Willingham — "Improving Students' Learning With Effective Learning Techniques", PSPI 14(1):4–58 — https://journals.sagepub.com/doi/abs/10.1177/1529100612453266 — (2013, evidence review)
[4] Roediger & Karpicke — "Test-Enhanced Learning: Taking Memory Tests Improves Long-Term Retention", Psychological Science 17:249 — https://journals.sagepub.com/doi/10.1111/j.1467-9280.2006.01693.x — (2006, experiments)
[5] Open Spaced Repetition — FSRS algorithm wiki — https://github.com/open-spaced-repetition/fsrs4anki/wiki/The-Algorithm — (open-source docs)
[6] Meyer & Land — "Threshold Concepts and Troublesome Knowledge (1): linkages to ways of thinking and practising", ISL10 pp. 412–424 — https://www.sun.ac.za/english/Documents/Language/Threshold_Concepts__and_Troublesome_Knowledge%201_by_Ray_Land.pdf — (2003, paper)
[7] Meyer & Land — "Threshold concepts and troublesome knowledge (2)", Higher Education 49:373 — https://link.springer.com/article/10.1007/s10734-004-6779-5 — (2005, paper)
[8] CDC — Clear Communication Index User Guide — https://www.cdc.gov/ccindex/pdf/clear-communication-user-guide.pdf — (guideline/tool)
[9] Wikipedia — S. R. Ranganathan (Colon Classification, Five Laws) — https://en.wikipedia.org/wiki/S._R._Ranganathan — (background)
[10] "Ranganathan and the faceted classification theory" — https://www.redalyc.org/journal/3843/384357586006/html/ — (review article)
[11] Tillett — "The FRBR Model" (Library of Congress) — https://www.loc.gov/catdir/cpso/frbreng.pdf — (2003, standards explainer)
[12] Wikipedia — WP:MEDRS, Identifying reliable sources (medicine) — https://en.wikipedia.org/wiki/Wikipedia:Identifying_reliable_sources_(medicine) — (policy)
[13] Wikipedia — Why MEDRS? — https://en.wikipedia.org/wiki/Wikipedia:Why_MEDRS — (policy rationale)
[14] Groth, Gibson & Velterop — "The anatomy of a nanopublication", Information Services & Use 30:51 — https://journals.sagepub.com/doi/10.3233/ISU-2010-0613 — (2010, paper)
[15] Kuhn et al. — "Decentralized provenance-aware publishing with nanopublications", PeerJ CS — https://peerj.com/articles/cs-78/ — (2016, paper)
