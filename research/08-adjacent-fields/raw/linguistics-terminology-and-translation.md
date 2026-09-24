---
title: What linguistics, terminology science and translation teach a South Asian-aware nutrition library — controlled vocabularies, ISO plain language, the class work of "clean/real/honest", a multilingual food lexicon, and machine-translation risk
queen: 08-adjacent-fields
worker: linguistics-terminology
date: 2026-09-23
topic_tags: [controlled-vocabulary, foodon, langual, agrovoc, skos, plain-language, iso-24495, clean-eating, moralised-language, hindi, tamil, gujarati, machine-translation, health-translation]
meta_level: triple-meta
relish_relevance: high
confidence: medium
sources_count: 11
---

## Summary (5 sentences max)
Words are Relish's raw material and its biggest unexamined risk: the site's own vocabulary ("clean", "real", "honest", "junk") does moral and class work that queen 05 already flagged, and a South Asian library that cannot resolve dal/dhal/daal/paruppu/toor/arhar is unfindable to the readers it exists for. Terminology science has solved the second problem — FAO's AGROVOC, the FDA-derived LanguaL thesaurus and the FoodOn ontology are open, multilingual, SKOS-encoded vocabularies with ~35,000 food descriptors that Relish can reuse rather than reinvent. Plain language now has an ISO standard (24495-1:2023) with four testable outcomes: relevant, findable, understandable, usable. Bee Wilson's 2017 critique documents how "clean eating" turned food into a morality tale, which is a linguistic pattern Relish must audit itself for. Machine translation of health text is better than clinicians assume (92% of Spanish, 81% of Chinese discharge instructions correct) but 2–8% of errors are potentially harmful, so any Hindi/Tamil/Gujarati edition needs a human review gate on instructions, not just prose.

## Key findings (bulleted, each with an inline source [n])
- **ISO 24495-1:2023** defines plain language by reader outcome, not by readability formula: readers can find what they need, understand it, and use it; organised as four governing principles — relevant, findable, understandable, usable [1][2].
- **Open food vocabularies**: AGROVOC is FAO's multilingual SKOS thesaurus with broader/narrower/synonym links [3]; LanguaL is a 14-facet food description thesaurus originating at FDA/CFSAN; FoodOn (2018) harmonises LanguaL, Codex and others into a farm-to-fork ontology of up to ~35,000 descriptors, explicitly to "accurately and consistently describe foods commonly known in cultures from around the world" and to fix synonym discrepancies [4][5].
- **"Clean eating" as moralised language**: Wilson (Guardian, 2017) traces how "clean" made some foods pure and others guilt-laden; eating-disorder clinicians report harm; the critique was met with online abuse, which itself shows how identity-laden the vocabulary is [6][7]. Wikipedia's entry notes the term's lack of a scientific definition [8].
- **Machine translation of health instructions** (Khoong et al., JAMA Intern Med 2019): 100 real ED discharge instructions; Google Translate got 92% of Spanish and 81% of Chinese sentences right; 2% (Spanish) and 8% (Chinese) of translations could cause clinically significant harm; errors clustered in long, complex sentences and colloquialisms [9][10].
- **South Asian food lexicon is genuinely many-to-many** (general knowledge, not fetched — see open questions): Hindi *dal* / Tamil *paruppu* / Gujarati *dal*; Hindi *chawal* / Tamil *sadam* (cooked) or *arisi* (raw) / Gujarati *bhaat*; Hindi *roti* / Tamil *chapati* / Gujarati *rotli*; Hindi *dahi* / Tamil *thayir* / Gujarati *dahi*; Hindi *sabzi* / Tamil *kari* or *poriyal* / Gujarati *shaak*; Hindi *khichdi* / Tamil *pongal* (related, not identical) / Gujarati *khichdi*; and English transliteration variants (dal/dhal/daal/dholl). Split-pea vs lentil vs pigeon pea (*toor/arhar*) vs mung (*moong*) vs red lentil (*masoor*) vs chickpea (*chana*) — "dal" alone is a category, not a food.

## What Relish should do with this (concrete: feature, article, data, policy, or process)
1. **Adopt FoodOn/LanguaL IDs as the food facet's authority.** Every food node in the claim graph carries a FoodOn ID; Relish adds a `labels` block per language/script (en, hi-Deva, hi-Latn, ta, gu) plus transliteration variants as `altLabels` (SKOS terms). Search matches any label. Type: architecture + data. Effort M. Needs from Amit: nothing (open licences); a decision on which three languages come first.
2. **Banned/flagged-word list with replacements (the "clean" audit).** Flag in lint: clean, dirty, junk, real food, guilt-free, cheat, detox, toxic, superfood, honest (as a food descriptor), skinny, bad/good (as food adjectives). Replacement rule: describe the *property* (ultra-processed by NOVA class; high in added sugar; low fibre) not the *morality*. Note: Relish's own homepage copy currently uses "junk" and "the internet's most confident diet"; the lint would catch the former. Type: policy + lint. Effort S. Needs from Amit: decision — this touches the tagline and voice, so it is Diya's call.
3. **ISO 24495 acceptance test per article**: four questions answered by a reader from the target population — could you find the answer to your question? did you understand it? could you use it tonight? was it relevant to you? — recorded on a 0/1 scale like the CDC index; publish the pass rate. Type: process. Effort S. Needs from Amit: nothing.
4. **Multilingual edition policy**: MT is allowed for prose *drafts*; every imperative sentence (dosage-like instructions: "boil for 10 minutes", "stop if…") must be human-reviewed by a bilingual reviewer before publication, with the Khoong error types (long sentences, colloquialisms) rewritten in English first. Type: policy. Effort S now / M later. Needs from Amit: **budget for bilingual reviewers** (or volunteer network decision).
5. **Sentence-length rule inherited from MT research**: because MT errors cluster in long, complex sentences, cap instruction sentences at 15 words (also the Smithsonian label preference) — one rule that serves readers, screen readers and translators. Type: policy. Effort S. Needs from Amit: nothing.
6. **Article**: "Dal is not one thing" — a reader-facing glossary that doubles as the vocabulary's public face, with the FoodOn IDs shown as a trust detail. Type: content. Effort S. Needs from Amit: nothing.

## Adjacent-field connections (what other domain does this touch?)
- Library science (round 1): SKOS altLabels are the synonym layer of the faceted taxonomy.
- Art/editorial: the 15-word instruction cap is the museum sentence rule.
- Law: "honest" and "real" as marketing adjectives are the FTC's "puffery" boundary — a lawyer would say they are safe; a linguist would say they still moralise.
- Anthropology: food words carry caste, region and class markers (e.g. what is called "village food"); the style guide for traditional systems should include a vocabulary section.
- Accessibility (not covered): screen-reader pronunciation of transliterated words needs `lang` attributes — small engineering task.

## Open questions / what we could not verify
- The Hindi/Tamil/Gujarati lexicon table was drawn from general knowledge and must be checked by native speakers before publication; regional variation (e.g. Tamil *paruppu* vs Malayalam *parippu*) is wider than shown.
- No study was found on MT accuracy for Indic languages in health text specifically; Khoong's Spanish/Chinese results may not transfer.
- FoodOn's coverage of South Asian preparations (e.g. *tadka*, *dosa*) was not checked; gaps may need Relish-minted terms.
- Whether "honest" as a food descriptor is moralising to readers or simply brand voice is an empirical question a reader test could settle.

## Sources
[1] ISO — ISO 24495-1:2023 Plain language — Part 1: Governing principles and guidelines — https://www.iso.org/standard/78907.html — (2023, standard)
[2] International Plain Language Federation — "ISO Standard" — https://www.iplfederation.org/iso-standard/ — (explainer)
[3] Wikipedia — AGROVOC (FAO multilingual SKOS thesaurus) — https://en.wikipedia.org/wiki/AGROVOC — (background)
[4] Dooley et al. — "FoodOn: a harmonized food ontology to increase global food traceability, quality control and data integration", npj Science of Food — https://www.nature.com/articles/s41538-018-0032-6 — (2018, paper)
[5] FoodOn project site — https://foodon.org/ — (docs)
[6] Wilson — "Why we fell for clean eating", The Guardian long read (Longreads mirror) — https://longreads.com/2017/08/11/why-we-fell-for-clean-eating/ — (2017, essay)
[7] New Statesman — "The cult of clean eating in a fast-food nation" — https://www.newstatesman.com/culture/food-drink/2017/02/cult-clean-eating-fast-food-nation — (2017, essay)
[8] Wikipedia — Clean eating — https://en.wikipedia.org/wiki/Clean_eating — (background)
[9] Khoong et al. — "Assessing the Use of Google Translate for Spanish and Chinese Translations of Emergency Department Discharge Instructions", JAMA Internal Medicine — https://jamanetwork.com/journals/jamainternalmedicine/fullarticle/2725080 — (2019, study)
[10] University of California — "Google translates doctor's orders into Spanish and Chinese — with a few important caveats" — https://www.universityofcalifornia.edu/news/google-translates-doctors-orders-spanish-and-chinese-few-important-caveats — (2019, news)
[11] CGIAR — "Agricultural Ontologies in Use: FoodOn" — https://bigdata.cgiar.org/blog-post/agricultural-ontologies-in-use-foodon-a-farm-to-fork-food-description-ontology/ — (explainer)
