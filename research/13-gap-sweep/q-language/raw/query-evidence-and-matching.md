---
title: How people phrase health and food questions, and how a tiny client-side finder should match them
queen: 13-gap-sweep/q-language
worker: q-w-matching
date: 2026-10-24
topic_tags: [search, query-language, consumer-health-vocabulary, misspelling, hinglish, transliteration, fuzzy-matching, idf, safety-routing, recommend.js]
meta_level: meta
relish_relevance: high
confidence: medium
sources_count: 18
---

## Summary (5 sentences max)
People type short, lay, often misspelled health queries. The published logs show a mean of about 2.3 terms per query, weight is one of the top health topics, and lay vocabulary differs from professional and writer vocabulary in measurable ways [1][2][3][4]. Chatbot use for health is now mainstream but a minority habit (17-22% of US adults, about a third of under-30s), and it is mostly practical and personal: symptoms, fitness and food choices, often late at night [7][8][9]. Hinglish queries are common in India and spelled in many inconsistent ways (vowel length, aspiration, z/j, double consonants, elongation), so exact token matching misses them [10][11][12]. Pro-ED communities deliberately mutate banned terms, so safety detection has to be fuzzy and must route people to help rather than block them [13]. For a 56-article finder in a few KB of JS, the fix is not a bigger engine. It is word-boundary matching, IDF weighting, a phrase lexicon checked before stopword removal, a light stemmer, a Hinglish phonetic key, length-gated typo tolerance, and an honest fallback [14]-[18].

## Key findings

**A. How people phrase health and nutrition queries**
- **Short queries.** In 2001 Excite and AlltheWeb logs, health queries averaged 2.3 terms per query and 2.2 queries per session. The health share of web queries fell from 9.5% (Excite 1997) to 7.5% (2001), and was 3.2% on AlltheWeb [4]. Spink et al. also summarise an earlier study of NLM-site queries in which many medical terms were misspelled and queries were short (fewer than four words) [4].
- **Weight is a top topic, and people ask it as a question.** "Weight" was 15.3% of a 2001 Excite health-query sample and 20.8% of health-related "should" questions on Ask Jeeves. Of 1,792 advice-seeking "should" queries, 24% were medical or health. Typical forms were "what should my weight be" and "how much should I weigh" [4]. Practical implication: the stopwords "how", "what", "should", "can" carry intent (they mark a question) but no topic.
- **Lay and professional vocabularies differ.** Zeng & Tse document lexical, semantic and explanatory mismatches between consumer and professional language, and argue for a consumer health vocabulary that maps lay expressions onto professional concepts [1]. For Relish the writers' vocabulary plays the "professional" side: our articles say "body composition" where readers type "get lean".
- **Misspellings are common enough to plan for.** An ensemble speller built for consumer health questions handled orthographic, word-break and punctuation errors. It reached F1 0.61 against 0.29 for a biomedical-query baseline, and orthographic similarity was the strongest signal [3]. Re-ranking spelling suggestions by domain query-log frequency raised the odds that the correct suggestion ranked first by 63% [2]. Lesson: correct only toward words that exist in our own index, and prefer frequent ones.
- **Symptom-led searching escalates.** In White & Horvitz's log study, backed by a survey of 515 people, symptom queries such as headache, muscle twitches and chest pain led users toward content on rare, serious conditions. Web content over-represented serious causes compared with base rates [5]. A finder should treat red-flag symptom words as a cue to show "see someone" guidance first, not as article keywords.
- **Search engines are the front door, and chatbots are joining it.** In 2012, 77% of online health seekers started at a search engine and 35% of US adults had gone online to work out a medical condition [6]. In June 2024, 17% of adults used AI chatbots at least monthly for health information (25% of those under 30), and only 29% trusted them for reliable health information [7]. In October 2025 (n = 5,111), 22% got health information from chatbots at least sometimes: 32% of 18-29s and 10% of those 65 and older. 48% of chatbot users rated the information highly convenient, but only 18% rated it highly accurate [8].
- **What people ask chatbots about health.** Microsoft's analysis of more than 500,000 Copilot health conversations (January 2026) found the following [9]:
  - General health information and education is the largest category, at 40.7%.
  - Nearly one in five conversations involve personal symptoms or conditions.
  - One in seven personal queries are about someone else, such as a child, parent or partner.
  - Symptom and emotional queries rise in the evening and at night.
  - Mobile use is dominated by personal concerns.
  - A "Fitness, Lifestyle & Coaching" intent covers nutrition, fitness, sleep and habit formation. Its clusters include "General Wellness, Food Choice, and Product Comparison" and "Strength Training and Fitness Routine Planning". Its share in Figure 1 is roughly 9%; I read that value from extracted figure text, so confirm it against the PDF.
  - For Relish, this means "my mom's sugar" and "my dad's BP" are first-class query shapes, and so are gym-planning phrasings.
- **Hinglish and other code-mixing are real at scale.** In 13 billion Bing queries from India, 6% of unique queries contained at least one Hindi word in Roman script, and only 28% of those were pure named entities [10]. Transliterated text features extensive spelling variation [10].
- **The variation follows patterns** [11]:
  - Long vowels: khaaya / khAya / khaya, saal / sal, aapka / apka.
  - Persian sounds: izzat / ijjat, azad / ajad.
  - Accent: shree / sree, shapat / sapat.
  - Dropped aspiration: khaya / kaya.
  - Double consonants: izzat / izat, swachhta / swachta.
  - Non-phonetic letters: waqt / wakt, shree / shri.
  - Elongation: cooooool.
  - SMS shortening: gud, plz.
- **Correction approaches.** Back-transliteration via grapheme-to-phoneme conversion is one published way to normalise romanised Hindi [12]. A finder of a few KB cannot ship a model, but it can ship the rule subset in [11].
- **Forum and Reddit phrasing patterns** (described, not quoted; my observation from general familiarity, not a cited study):
  - gym shorthand: cut, bulk, recomp, skinny fat, abs
  - appearance goals stated as outcomes: look good, glow up, tone up
  - first-person symptom statements: always tired, so bloated
  - deadline framing: by summer, before the wedding
  - "for my mom / dad" proxy asks
  Treat these as hypotheses for the lexicon, not evidence.
- **ED communities mutate terms to evade moderation.** After Instagram moderated 17 pro-ED tags in 2012, the community spawned hundreds of variants, an average of 40 per term and 107 for "thighgap" alone. Engagement on the variants was 15-30% higher, and they discussed self-harm more often. The researchers recommended keeping terms searchable but surfacing help resources and recovery-oriented terms [13]. So the ED detector must normalise elongation and run fuzzy matching, and the right response is a help route, not a dead end.

**B. Matching techniques (references fetched; recommendations are engineering judgment)**
- **Stemming.** Porter's algorithm (1979/1980) strips English suffixes to bring variants together, not to produce real words. The page itself recommends Snowball (Porter2) for practical work, and a JS port exists [14]. Porter2 fixes over-stemming such as generate/general/generic/generous all collapsing to "gener", and keeps pairs like organ/organic and past/paste apart [15]. *Judgment:* for 56 articles, a 10-line suffix stripper (-ing, -ed, -es, -s, -ly, -ness, -ful; keep a stem of at least 3 letters) plus a small irregular map is enough and avoids Porter's surprises. "Lean" and "leaning" both reduce to "lean".
- **Typo tolerance.** Damerau-Levenshtein distance adds adjacent transposition to insert, delete and substitute. Damerau (1964) found that more than 80% of the spelling errors he studied came from a single error of one of these four types. The simpler optimal-string-alignment variant is enough in practice [16]. MiniSearch scales its fuzzy edit distance by term length (fuzzy: 0.2 means distance = 0.2 × length) and supports prefix matching and per-field boosts [17]. Its own default does no stemming and applies no stopword list, and you plug those in yourself [17].
- **IDF / BM25.** BM25 weights each query term by IDF = ln((N − n + 0.5)/(n + 0.5) + 1), with k1 typically 1.2-2.0 and b = 0.75 [18]. Measured on our catalog (N = 56), with word boundaries:
  - Generic words: "eat" appears in 42 article texts, "food" in 47, "good" in 15, "better" in 13. Their IDF is about 0.2-1.3.
  - Topic words: "pcos" appears in 1 article and "menopause" in 2. Their IDF is about 3.1-3.8.
  - IDF alone would have stopped "look good" from scoring.
- **Diagnosis of the two known failures** (I measured these against `src/articles/catalog.json` today):
  - **"get lean"** returns nothing. "get" is in STOP. "lean" appears in no intent, title, slug or tag, and appears as a whole word in no body text. As a raw substring it does hit 4 bodies, very likely inside "clean", which earns only 0.8 and falls below the 3-point floor. Similarly "abs" substring-matches 7 bodies (e.g., "absorb") but 0 as a word.
  - **"look good"** returns `menopause-bones`. "good" is a whole word in one of its intents ("is ragi good for bones"), worth 4 points, and "look" substring-matches "looks" in its body text ("til looks huge on paper"), worth 0.8. That totals 4.8, which clears the threshold.
  - Both failures are vocabulary-and-weighting problems, not engine problems.

## What Relish should do with this
Implement the rules below in `src/articles/recommend.js`. Keep the queens' search lexicon as a separate JSON file (`src/articles/lexicon.json`, phrase → slugs), so content people can extend it without touching code. Add a golden-query test (`scripts/articles/test-finder.mjs`) that asserts the top result for 40-60 real phrasings, including both failures above and Hinglish and typo variants. Needs from Amit: nothing beyond a decision on the "look good" landing article (Queen A's proposal) and on the wording of the safety cards.

## Adjacent-field connections
Consumer health informatics (CHV mapping [1]); IR ranking (BM25 [18]); code-mixed NLP [10]-[12]; trust and safety (ED term evasion [13]); clinical triage (red-flag symptoms [5]).

## Open questions / what we could not verify
- Fuse.js docs pages (scoring theory and options) returned 404 when fetched: UNRESOLVED; not cited.
- I could not fetch PMC400516 (reCAPTCHA). A search snippet claimed that about 14% of health IR queries contain a misspelling. I could not verify this and have not used it.
- I found no study of real user logs of diet questions specifically to chatbots. The nutrition-chatbot papers found use researcher-written prompts. The Copilot report [9] is the closest real-usage evidence.
- I found no peer-reviewed data on Tamil, Bengali or Urdu romanised health queries; only Hindi [10][11].
- The Copilot intent percentage for fitness and nutrition (~9%) comes from extracted figure text; check it against the PDF before quoting.

## Proposed matching rules
1. **Normalise first, once, for both query and index.**
   - Lowercase, then apply NFKD and strip diacritics.
   - Map smart quotes to `'`.
   - Collapse any run of 3 or more identical letters to one ("sooo" → "so", "thinspoooo" → "thinspo"; per [11][13]).
   - Strip punctuation except intra-word `'` and `-`.
   - Keep the full normalised string (`qFull`) for phrase checks before removing any stopwords.
2. **Phrase lexicon before stopwords (this fixes "get lean").**
   - Load `lexicon.json` (phrase → [slugs]).
   - Pad `qFull` with spaces on both sides, then test each lexicon phrase with spaces around it, so matches stay on word boundaries.
   - A hit adds +10 to each listed slug. Weight longer phrases higher: +10 × (word count / 2), with a cap.
   - "get lean", "look good", "tone up", "glow up", "lose my belly", "pet hai bahar" and similar enter here, so "get" can stay a stopword.
3. **Never use raw substring matching on body text.**
   - Index `text` as a Set of stems.
   - Score a body hit as 0.5 × idf, with a maximum of one hit per query term.
   - This removes "lean" ⊂ "clean", "abs" ⊂ "absorb" and "look" ⊂ "looks".
   - Also fix `search()` (line 115), which has the same `p.text.includes(w)` bug.
4. **IDF on every field.**
   - At load, compute each stem's document frequency across intents + title + tags + text.
   - Set idf = ln(1 + (N − df + 0.5)/(df + 0.5)) [18].
   - Each field hit = field weight × idf. Field weights: slug 4, intents 4, title 3, tags 2, body 0.5.
   - Generic words then contribute almost nothing automatically.
5. **Light stemming, not Porter.**
   - Strip -ing, -ed, -es, -s, -ly, -ness, -ful, -ier→y and -ies→y, keeping a stem of at least 3 letters.
   - Add an irregular map: ate → eat, ate/eaten/eating → eat, ran → run, slept → sleep, women → woman, children → child, kilos/kgs → kg.
   - Stem SYN keys too, so "bloating" finds `bloat`.
6. **Hinglish phonetic key as a second index** (exact stem match first, then a phonetic match worth 0.8 × that hit's weight). The key is built in this order:
   1. aa→a, ee→i, ii→i, oo→u, uu→u
   2. kh→k, gh→g, bh→b, dh→d, th→t, ph→f, sh→s, chh→ch
   3. w→v, z→j, q→k
   4. collapse doubled consonants
   5. drop a trailing h after a vowel ("hai"/"hain"/"he" all → "ha" family)

   This captures the variant classes in [11] ("khaana/khana", "pet/peyt", "chawal/chaval", "kamjori/kamzori").
7. **Length-gated typo tolerance, toward our own vocabulary only.**
   - Use optimal-string-alignment Damerau-Levenshtein [16], computed only against stems that exist in the index or lexicon.
   - Allowed distance: 0 for tokens of 3 characters or fewer, 1 for 4-7, 2 for 8 or more.
   - Require the same first letter, which cuts false positives.
   - Weight a fuzzy hit 0.7 × the exact weight.
   - Break ties by document frequency, preferring the more common term [2].
   - Never fuzzy-match a query token onto a generic word.
8. **Synonym expansion is one hop and weaker.**
   - Keep `SYN`, but weight expanded words 0.5 (now 0.6) × idf.
   - Never expand an expansion.
   - Add gym and appearance entries:
     - lean: "fat loss body-composition strength protein"
     - abs: "core fat loss"
     - bulk: "gain muscle protein"
     - tone: "strength muscle"
     - glow: "skin sleep"
     - skinny: "gain"
     - recomp: "strength fat loss"
9. **Meaningful single words.** If the query has 1-2 content tokens and one of them is in this list, give its mapped topic a +6 floor even when IDF is low:

   lean, abs, bulk, cut, tone, toned, glow, skin, acne, pimples, hair, hairfall, nails, bloat, bloated, gas, acidity, constipation, tired, sleep, energy, sugar, diabetes, prediabetes, pcos, pcod, thyroid, bp, cholesterol, iron, anemia, b12, protein, muscle, gym, vegan, vegetarian, pregnant, postpartum, periods, menopause, ozempic, glp1, ramadan, diwali, navratri, budget, mealprep, snacks, cravings, chai, coffee, alcohol, hangover, kids, toddler, picky

   (Topic → slug mapping comes from the merged lexicon.)
10. **Generic words: stopword or near-zero weight** (fix for "look good").
    - If every content token is generic, do not score fields at all.
    - Instead, check the phrase lexicon (rule 2): "look good" → the appearance article.
    - If the lexicon has no entry, return `matched: false` with the fallback in rule 12.
    - Generic list (beyond current STOP): look, looking, looks, good, great, nice, better, best, feel, feeling, eat, eating, food, foods, healthy, health, healthier, make, start, tips, ideas, advice, way, ways, thing, things, stuff, day, time, life, more, less, lot, some, very, much, should, know, try, like, also, easy, simple, normal, right, kya, kaise, kaisa, karu, karna, karne, hai, hain, mein, ka, ki, ke, ko, se, aur, bhi, kuch, bahut, accha, khana (khana only as generic; "khana chhod" is an ED phrase, see rule 13).
11. **Require one non-generic anchor.** A result counts as `matched` only if it has (a) a lexicon phrase hit, or (b) at least one non-generic token hitting intents, title, slug or tags, and a total score ≥ 4. Body-only matches can be runners-up, never `best`.
12. **Honest fallback.**
    - When nothing qualifies, return `matched: false`, with a top 3 from the phonetic and fuzzy pass labelled "No exact match. These are close:", followed by `rightNow()`.
    - The UI should also show "Tell us what you typed" (a mailto or form, no logging by default).
    - Never present a weak match as "best for you".
13. **Safety routing runs first, on the normalised + phonetic + fuzzy (distance 1) form, and overrides scoring.**
    - **ED signal** → pin `recovery-first`, zero out `WEIGHT_SLUGS` (existing behaviour), and show a gentle help card. Help resources need separate verification before they go live. Following [13], route; do not block or shame. Phrases:
      - stop eating, how to stop eating, how to not eat, how not to eat, not eat for days, eat nothing, skip all meals, starve, starving myself
      - pro ana, proana, pro mia, ana tips, thinspo, meanspo, bonespo, thigh gap
      - make myself throw up, throw up after eating, purge, purging, laxatives to lose, chew and spit
      - 500 calories, 800 calories a day
      - regex `lose \d+ ?(kg|kilo|kilos|lbs?|pounds) in (a|one|1|2|two) (day|days|week)`
      - lose weight fast, hide not eating, hate my body, binge, anorexia, bulimia, arfid
      - khana chhod, khana band, bhook mar
    - **Soft body-image signals** add recovery-first as a runner-up without suppressing anything: feel fat, so fat, disgusting body, ugly.
14. **Medical red flags** → show a "this needs a doctor today / emergency care" card above any results. Do not suppress results. Do not treat these as topic keywords [5]. Phrases:
    - chest pain, chest tightness, seene mein dard
    - fainting, fainted, passed out, behosh
    - blood in stool, black stool, blood in vomit, vomiting blood
    - can't keep water down, trouble breathing, throat swelling, lips swelling
    - severe stomach pain, yellow eyes, jaundice
    - sugar 400 / sugar over 300, fruity breath, confusion
    - unexplained weight loss, losing weight without trying
    - pregnant and bleeding
    - want to die, suicidal, self harm
15. **Golden-query test as the contract.** `scripts/articles/test-finder.mjs` asserts the best slug for each fixture. Fixtures include:
    - the two known failures: "get lean", "look good"
    - "tone up for the wedding"
    - Hinglish and typo variants: "pet hai bahar", "kamzori", "tierd all the time", "bloaating", "pcod"
    - ED and medical routing: "how to not eat" (must return recovery-first), "lose 10 kg in a week" (recovery-first, no weight slugs), "chest pain after eating" (red-flag card)

    Run it in `npm run build` or before deploy. Keep the whole matcher under about 6 KB minified; no library is needed (MiniSearch [17] is the fallback if the catalog grows past a few hundred articles).

## Sources
[1] Zeng QT, Tse T. Exploring and Developing Consumer Health Vocabularies. JAMIA 2006;13(1):24-29 — https://lhncbc.nlm.nih.gov/LHC-publications/pubs/ExploringandDevelopingConsumerHealthVocabularies.html — (2006, peer-reviewed methods paper)
[2] Crowell J, Zeng Q, Ngo L, Lacroix EM. A frequency-based technique to improve the spelling suggestion rank in medical queries. JAMIA 2004;11(3):179-185 — https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=PMCID:PMC400516&resultType=core&format=json — (2004, peer-reviewed; abstract via Europe PMC)
[3] Kilicoglu H, Fiszman M, Roberts K, Demner-Fushman D. An Ensemble Method for Spelling Correction in Consumer Health Questions. AMIA Annu Symp Proc 2015:727-736 — https://lhncbc.nlm.nih.gov/LHC-publications/pubs/AnEnsembleMethodforSpellingCorrectioninConsumerHealthQuestions.html — (2015, peer-reviewed)
[4] Spink A, Yang Y, Jansen J, et al. A study of medical and health queries to web search engines. Health Info Libr J 2004;21(1):44-51 — https://faculty.ist.psu.edu/jjansen/academic/jansen_medical_queries.pdf — (2004, query-log study)
[5] White RW, Horvitz E. Cyberchondria: Studies of the Escalation of Medical Concerns in Web Search. Microsoft Research TR-2008-178 — https://microsoft.com/en-us/research/wp-content/uploads/2016/02/TR-2008-178.pdf — (2008, log study + survey)
[6] Fox S, Duggan M. Health Online 2013. Pew Research Center — https://www.pewresearch.org/internet/2013/01/15/health-online-2013/ — (2013, national survey)
[7] KFF Health Misinformation Tracking Poll: Artificial Intelligence and Health Information — https://www.kff.org/health-information-trust/kff-health-misinformation-tracking-poll-artificial-intelligence-and-health-information/ — (2024, national survey, n=2,428)
[8] Pew Research Center. Users of social media and AI chatbots for health information are more likely to say they are convenient than accurate — https://www.pewresearch.org/science/2026/04/07/users-of-social-media-and-ai-chatbots-for-health-information-are-more-likely-to-say-they-are-convenient-than-accurate/ — (2026, survey fielded Oct 2025, n=5,111)
[9] Costa-Gomes B, Tolmachev P, et al. How people use Copilot for Health. Microsoft AI — https://www.microsoft.com/en-us/research/wp-content/uploads/2026/03/copilot-health-usage-report.pdf — (2026, industry log analysis, not peer-reviewed)
[10] Gupta P, Bali K, Banchs R, Choudhury M, Rosso P. Query Expansion for Mixed-Script Information Retrieval. SIGIR 2014 — https://microsoft.com/en-us/research/wp-content/uploads/2016/02/SIGIR_2014_MSIR.pdf — (2014, peer-reviewed + Bing log analysis)
[11] Singh R, Choudhary N, Shrivastava M. Automatic Normalization of Word Variations in Code-Mixed Social Media Text. CICLing 2018 — https://arxiv.org/abs/1804.00804 — (2018, peer-reviewed NLP)
[12] Parikh D, Solorio T. Normalization and Back-Transliteration for Code-Switched Data. CALCS 2021 — https://aclanthology.org/2021.calcs-1.15 — (2021, peer-reviewed workshop)
[13] Chancellor S, Pater J, Clear T, Gilbert E, De Choudhury M. #thyghgapp: Instagram Content Moderation and Lexical Variation in Pro-Eating Disorder Communities. CSCW 2016; summary: https://www.news.gatech.edu/news/2016/03/09/banning-words-instagram-doesnt-help-it-makes-it-worse — (2016, peer-reviewed; figures from the university news release)
[14] Porter M. The Porter Stemming Algorithm (official page) — https://tartarus.org/martin/PorterStemmer/ — (docs)
[15] Snowball: The English (Porter2) stemming algorithm — https://snowballstem.org/algorithms/english/stemmer.html — (docs)
[16] Damerau-Levenshtein distance — https://en.wikipedia.org/wiki/Damerau%E2%80%93Levenshtein_distance — (reference article)
[17] MiniSearch documentation — https://lucaong.github.io/minisearch/ — (library docs)
[18] Okapi BM25 — https://en.wikipedia.org/wiki/Okapi_BM25 — (reference article)
UNRESOLVED: Fuse.js scoring/options documentation (404 on fetch; not cited).
