## Why each feature exists, and the science behind it

Relish is built so that a worried, busy or curious person can arrive, find the one thing they came for, read it without being overwhelmed, and leave safer than they came. Every feature below is a card: what it is, the problem it solves for the reader, the finding it rests on (with the primary source, how much of it we read, and whether it has held up), what it should change, how we would measure that, and what would prove us wrong. Some features rest on a rule or on ethics (the Federal Trade Commission's endorsement rules, eating-disorder safety) rather than on psychology, and say so. Where a feature is a judgement call with no study behind it, the card says "judgement, no source" rather than borrowing a paper that does not fit. Written 2026-12-13 against the og worktree (`relish-og/src`, branch feat/og-cutesy) and its `docs/`. **Nothing here has been measured on real readers yet: no analytics run until a privacy notice exists**, so every "how we'd measure it" line is a plan, and the first measures are moderated read-aloud sessions and the repo's own check scripts.

**How to read the evidence lines.** "Read: ABSTRACT" means only the abstract was read; "FULL" means the paper or page body; "METADATA" means only that the record exists (title, authors, journal). DOI = digital object identifier, the permanent address of a paper; PMID = PubMed identifier, the record number in the United States National Library of Medicine's index. Most sources were verified by other workers in `research/21-landing/raw/onboarding-psychology.md`, `research/21-landing/raw/aha-and-fire.md`, `research/15-attention-and-voice/` and `research/14-off-the-rails/`; five were checked fresh for this file through PubMed and Crossref (the DOI registry) and are marked "checked 2026-12-13". Not cited anywhere, by rule: Tian 2018, Storhaug 2017, any Wansink paper, and ego depletion as a reason (it failed two large preregistered replications; see the first-visit card).

### Summary table

| Feature | Principle it rests on | Evidence strength | Measured yet? |
|---|---|---|---|
| First-visit flow (/start and the home overlay) | Choice overload, working-memory limits, survey breakoff, guess-first, peak-end | moderate | no |
| First question: which world? | Autonomy (letting people choose) | judgement | no |
| The finder ("I'm coming to Relish because...") | Lay words differ from expert words; health queries are short and misspelled | moderate | no |
| Safety help cards | Eating-disorder and suicide safe-messaging practice; duty of care | rule (ethics) | no |
| Audience pages (/for) | Tailored and culturally targeted health messages work a little better | moderate | no |
| Skim-first text with "Full version" | People skim; learner-paced chunks; cut extraneous material | moderate | no |
| Reading voices | Tailoring (small effect); choice over automatic personalisation | moderate | no |
| Glossary underlines and /glossary | Plain language and health literacy guidance | weak | no |
| "Check yourself" question | Retrieval practice (the testing effect) | strong | no |
| "Take it with you" card | If-then plans (implementation intentions) | moderate | no |
| A source on every claim; UNRESOLVED when unread | Language models invent references; trust cues must sit in the article | rule (ethics) | no |
| End blocks ("agents can't" and Diya) | Relatedness and honesty about limits | judgement | no |
| Two worlds (Grounded and Approachable) | Warmth versus competence; people differ in what reads as credible | weak | no |
| The UV lens | Letting people compare before switching | judgement | no |
| At most 6 entities on the first screen | Working memory holds about 4 chunks; choice overload | moderate | no (only counted by script) |
| Calm motion (fades and folds only) | Seductive details and extraneous material hurt learning; accessibility | moderate | no |
| Music off by default | Accessibility standard on autoplay audio; irrelevant sound hurts learning | rule (accessibility) | no |
| Build your plate: energy for one plate only | Calorie tracking is associated with eating-disorder symptoms | weak | no |
| Plan 4 weeks and its insights | If-then and advance planning for healthy eating | moderate | no |
| Future You (abilities, never a body) | Meeting your future self shifts choices; before/after imagery raises stigma | weak | no |
| Activity finder | Privacy by design | judgement | no |
| The arcade (no streaks, relaxed mode) | Retrieval practice; streaks as a compulsion lever we refuse | moderate | no |
| Active mode (missions, a weekly "enough", crews) | Self-determination theory; lapse is not relapse | weak | no |
| Agent access (Model Context Protocol server) | "Language model proposes, code disposes" | judgement | no |
| Shopping export and affiliate disclosure | Federal Trade Commission endorsement guides; retailer terms | rule (law) | no |
| Newsletter with double opt-in | Provable consent under European and Canadian law | rule (law) | no |
| Work with Diya page | Federal Trade Commission rules on testimonials and expert claims | rule (law) | no |
| No fake social proof | Federal Trade Commission rule banning fake reviews and testimonials | rule (law) | no |

Counts: 28 features. 5 are "judgement, no source" throughout. 7 rest mainly on a rule, a law or ethics. 16 rest on research, of which 1 is strong, 10 moderate and 5 weak.

## Arriving: the first minute

### First-visit flow ("why are you here?")
- **What and where.** A short guided flow shown once per device on the home page, and always at `/start`: the fire (a one-line hook), why you came, the hard part, an "aha" excerpt copied word for word from a real article, and a next step. File `src/start/StartFlow.jsx`; words in `flow.json`, built from `research/21-landing/raw/paths.json`; excerpts checked by `scripts/start/check-flow.mjs`.
- **Why we built it.** A first-time visitor to a site with 300 articles, a plate builder and an arcade does not know where to start, and leaves in seconds if the page does not say what it is.
- **The science.** (1) Choice overload: fewer options raise the chance of choosing at all, but only when the choice is complex, preferences are uncertain and the person wants to minimise effort, which is exactly a first visit (Chernev, Bockenholt and Goodman 2015 meta-analysis, 99 observations, doi 10.1016/j.jcps.2014.08.002, Read: ABSTRACT; the original jam study, Iyengar and Lepper 2000, shrank to "virtually zero" on average in Scheibehenne et al. 2010, doi 10.1086/651235, so the effect is moderated, not universal). (2) Working memory holds about four chunks, not seven (Cowan 2001, doi 10.1017/S0140525X01003922, Read: ABSTRACT). (3) The longer a questionnaire says it is, the fewer start and finish it, and later answers get sloppier (Galesic and Bosnjak 2009, doi 10.1093/poq/nfp031, Read: ABSTRACT), so at most two questions come before any value. (4) Guessing before the answer improves memory for that exact fact (preregistered meta-analysis, g = 0.54) but not for other material (g = 0.04) (St Hilaire, Chan and Ahn 2024, PMID 37640836, Read: ABSTRACT); this is the 2-step variant's guess-first screen. (5) An experience is remembered by its peak and its end (Redelmeier and Kahneman 1996, doi 10.1016/0304-3959(96)02994-6, Read: ABSTRACT), so the excerpt is the peak and the end is a calm next step, never a sign-up wall. (6) Visitors are most likely to leave in the first seconds of a page (Liu, White and Dumais 2010, over 2 billion dwell times, doi 10.1145/1835449.1835513, Read: ABSTRACT), so the value line is on screen one. (7) Honest step dots instead of a percentage bar: across 32 web-survey experiments a constant progress bar did not cut drop-off and a slow-looking one raised it (Villar, Callegaro and Yang 2013, doi 10.1177/0894439313497468, Read: ABSTRACT). **Brevity is never justified by "willpower runs out"**: ego depletion failed a 23-lab replication (Hagger et al. 2016, d = 0.04, doi 10.1177/1745691616652873) and a 36-lab one (Vohs et al. 2021, doi 10.1177/0956797621989733).
- **Replication status.** Choice overload: moderated, contested. Cowan's 4: current consensus. Prequestion effect: preregistered meta-analysis. Peak-end: classic, replicated. All of it transfers to a web flow by analogy; no study tested a nutrition-site onboarding flow.
- **Rules it keeps (from the file header).** Skippable at every step (button and Escape key); the reader can switch to the short version or the other skin at any time; safety cards show above the aha when a path touches them; no weight numbers, no before/after, no counting; the real-story slot stays a labelled placeholder until consent is confirmed.
- **What it should change.** Overwhelm (down), first-session completion (up), and return within 7 days (up).
- **How we'd measure it.** Flow completion (reached the excerpt and opened the article) per first-time visitor; skip-link use (low but not zero); 7-day return. The 1-step versus 2-step test is already randomised once per device, but **the assignment is stored on the device only and nothing is sent**; the sample-size working (1,565 per arm for a 5-point lift in completion) is in `research/21-landing/raw/onboarding-psychology.md`.
- **Risk / what would prove us wrong.** If the skip rate is high and the library is reached faster by skippers who then read more, the flow is in the way. If help-card triggers drop after launch, people with serious needs are leaving earlier.

### First question: which world?
- **What and where.** A bottom card on a first visit: "Make the site cutesy for me!!" or "No thanks, leave it professional". The answer becomes this device's default; dismissing it keeps Grounded. `src/ui/WorldAsk.jsx`.
- **Why we built it.** The same page can feel trustworthy to one reader and cold to another; asking once is cheaper than guessing.
- **The science.** Judgement, no source. It borrows the autonomy idea from self-determination theory (see the active-mode card) but no study tested a "pick your look" question.
- **What it should change.** Trust and comfort on the first page.
- **How we'd measure it.** Share choosing each world; whether people later switch (a high switch rate means the question was unclear).
- **Risk.** Two questions on a first visit (this plus the first-visit flow) may be one too many; if they collide on screen, the 6-entity rule is broken.

### The finder ("I'm coming to Relish because...")
- **What and where.** A box where the reader types their reason in their own words and gets one best article plus a few more. Runs entirely in the browser; nothing typed is sent anywhere. `src/articles/FinderBox.jsx`, `recommend.js`, lexicon generated from `research/13-gap-sweep` by `scripts/articles/merge-lexicon.mjs`; tested by `scripts/articles/test-recommend.mjs`.
- **Why we built it.** Readers and writers use different words: a reader types "get lean" and the article says "body composition".
- **The science.** Lay health vocabulary differs systematically from professional vocabulary (Zeng and Tse 2006, Journal of the American Medical Informatics Association, consumer health vocabularies; read by the research/13 queen at the National Library of Medicine page). Health queries average about 2.3 terms and are often misspelled (Spink et al. 2004, Health Information and Libraries Journal); about 6% of unique Bing queries from India contain romanised Hindi (Gupta et al. 2014, SIGIR, the Special Interest Group on Information Retrieval conference). These are descriptive studies of how people search, not trials of a finder. The rule "never dress a weak match up as perfect for you" is honesty, not psychology.
- **What it should change.** Time to the right article (down); dead ends (down).
- **How we'd measure it.** The golden-query test already runs offline (fixed queries must return the expected article). With a privacy notice: share of searches that end in an article click, and "no exact match" rate, counted on the device or aggregated without the query text.
- **Risk.** A confident wrong "best" pick is worse than an honest "these are close"; if readers bounce from best picks, the anchor rule is too loose.

### Safety help cards
- **What and where.** Four cards (crisis, eating disorder, medical red flag, food money) shown above everything when a reader's words match a safety phrase. An eating-disorder hit also pins the recovery-first article and drops every weight-focused one. `src/content/safety.json`, `src/articles/HelpCard.jsx`; also shown in the first-visit flow and by the agent server.
- **Why we built it.** Some people arrive at a nutrition site in danger: searching "how to stop eating for a week" or "lose 10 kg in a week". A ranked list of articles is the wrong answer for them.
- **The science.** Mainly ethics and safe-messaging practice, not an experiment. Suicide media guidance (SAVE and Samaritans pages, read by the research/15 worker; their full PDFs were not readable, UNRESOLVED) says: no method detail, no trivialising tone, always signpost help. Calorie trackers are associated with eating-disorder symptoms (see the plate-builder card). The same words and helplines appear in both worlds by rule (`docs/v2-plan.md`).
- **What it should change.** Safety: the person sees a human route to help before any content.
- **How we'd measure it.** Offline: every safety phrase in the lexicon must trigger its card (the test does this). Live: count of card shows only, never the text that triggered it.
- **Risk.** False negatives (a phrasing we missed) are the real danger; the daily red-team run tries new phrasings. False positives (a card on an ordinary question) would feel preachy.

### Audience pages (/for)
- **What and where.** One page per kind of reader (a parent, a student, a South Asian home cook and so on): their questions in their words, shelves of articles, the jargon they use translated, tools. `src/articles/AudiencePage.jsx`, `src/content/audiences.json` (no claims of its own; every claim lives in a linked, sourced article).
- **Why we built it.** A reader who sees their own situation named stays; a generic library feels like it is for someone else.
- **The science.** Tailored print messages beat untailored ones, but the effect is small: mean r = .074 across 57 studies and 58,454 people (Noar, Benac and Harris 2007, doi 10.1037/0033-2909.133.4.673, read via Europe PMC by the research/15 worker). Health promotion adapted for Pakistani and Indian communities works better when it matches language and values and **allows for different levels of cultural identification** (Netto et al. 2010 systematic review, doi 10.1093/heapro/daq012). Strength moderate (meta-analysis, small effect).
- **What it should change.** Relevance and return.
- **How we'd measure it.** Article opens from /for pages versus the library; read-aloud sessions with people from each audience.
- **Risk.** Stereotyping: putting a reader in a box they do not identify with. Netto's "different levels of identification" is the guard; every audience page must link back to the whole library.

## Reading: getting through an article

### Skim-first text with "Full version"
- **What and where.** Each article section shows a trimmed version by default, with "Full version" one tap away; every step keeps its source link in both views, and steps that carry a safety line, helpline or a number the trimmed text dropped always show the original. `src/articles/ReadScrolly.jsx` (name kept from v1's scroll-by-scroll "big read"; v2 dropped the beat-by-beat reveals). Every article also carries a `skim` summary.
- **Why we built it.** Most readers skim; a wall of text loses them before the useful line.
- **The science.** Readers read about 20 to 28% of a page's words, and about 18% of each extra 100 words (Weinreich et al. 2008 logs, reported by the Nielsen Norman Group (NN/g), a usability research firm; practitioner research, small panel). Learner-paced segments beat a continuous stream (10 of 10 tests, median d = 0.79) and cutting extraneous material improves learning (median d about 1.3 in the 2005 edition, smaller later), both from Mayer's multimedia-learning principles (Cambridge Handbook of Multimedia Learning, read by the research/15 worker). Strength moderate: lab learning, transferred to optional reading.
- **What it should change.** Overwhelm (down), completion of the section (up), comprehension of the key point (up).
- **How we'd measure it.** Share opening "Full version" per section (high on one section means the trim cut something people need); scroll depth, never tuned to maximise time on page.
- **Risk.** A trim that drops a caveat makes a claim stronger than its source. The rule that safety lines and numbers always show the original is the guard; `scripts/articles/check-articles.mjs` refuses dropped numbers.

### Reading voices
- **What and where.** The same article told for a different reader: Didi (default), Quick, Easy read, Playful, Deep dive. Only words change; facts, sources, the checkpoint and the take-away never do. Sensitive articles (eating disorders, binge eating, new parents) allow Easy read only; food-money topics switch Playful off. `src/articles/voices.js`, overlays in `src/articles/voices/`.
- **Why we built it.** A tired parent at midnight, a sceptical student and a grandparent reading on a phone need the same facts at different lengths and tones.
- **The science.** Tailoring (above) helps a little. The research/15 voices worker also separated *choice* (the reader picks) from *automatic personalisation* (the site guesses); we chose choice, which fits autonomy. Warmth is judged before competence (Fiske, Cuddy and Glick 2007 review, doi 10.1016/j.tics.2006.11.005; indirect for text). Strength moderate for tailoring, judgement for the specific five voices.
- **What it should change.** Completion and comprehension for readers the default voice does not suit.
- **How we'd measure it.** Voice-switch rate per article; read-aloud sessions comparing Easy read with the default.
- **Risk.** A playful tone on a painful topic trivialises it; that is why Playful is blocked on sensitive and money topics. A voice that rounds a number off would make the claim untrue; the checker refuses dropped or new numbers and helplines.

### Glossary underlines and /glossary
- **What and where.** 177 terms; the first use of each term on a page is underlined and opens a small card (tap, hover or keyboard), with a cap of about one term per 25 words. `src/content/glossary.json`, `src/glossary/Term.jsx`, `glossify.jsx`, page `/glossary`; checked by `scripts/glossary/check-glossary.mjs`.
- **Why we built it.** Nutrition writing is full of words like "glycaemic" and "bioavailability"; a reader who stops to search elsewhere often does not come back.
- **The science.** Health guidance asks for plain language and for terms to be explained where they appear (the Centers for Disease Control and Prevention's Clear Communication Index; health materials aimed at grade 6, grade 8 at most, as cited in Eltorai et al. 2014; read by the research/15 worker). Guidelines, not trials of popovers. The density cap of one per 25 words is judgement, no source. Strength weak.
- **What it should change.** Comprehension (up); leaving to look a word up (down).
- **How we'd measure it.** Term-card opens per article; which terms are opened most (candidates for rewriting the sentence instead).
- **Risk.** Too many underlines make a page look like a minefield; the density cap exists for that, and it is a guess.

### "Check yourself" question
- **What and where.** An article's quiz or true/false items as a calm list: tap an answer, see the answer, the reason and its source. No score, nothing graded or saved. `src/articles/Checkpoint.jsx`.
- **Why we built it.** Readers forget most of what they read within days.
- **The science.** Retrieval practice: testing beat restudying at 2 days and 1 week, although restudying made students feel more confident (Roediger and Karpicke 2006, Psychological Science, doi 10.1111/j.1467-9280.2006.01693.x, PMID 16507066; abstract read via Europe PMC by the research/15 worker). The testing effect is one of the best-replicated findings in learning research. Strength strong (for memory; transfer to behaviour is not shown).
- **What it should change.** Memory of the key fact; the one line the reader takes into the kitchen.
- **How we'd measure it.** Answer rate on the question; an optional "remember this?" on a later visit.
- **Risk.** A score or a "wrong!" would turn learning into judgement; the design has neither.

### "Take it with you" card
- **What and where.** The article's checklist, shopping list, reminders and a prompt to paste into the reader's own AI coach, as tabs, each with export buttons (calendar, text, print). `src/articles/Takeaway.jsx`.
- **Why we built it.** Reading changes nothing until there is a when and a where.
- **The science.** If-then plans ("if it is Sunday evening, then I soak the chana") help people add healthy foods (Cohen's d = .51 across 23 studies) more than they help cut unhealthy ones (d = .29), and some effects may be inflated by weak control groups (Adriaanse et al. 2011 meta-analysis, Appetite, doi 10.1016/j.appet.2010.10.012, PMID 21056605, Read: ABSTRACT, checked 2026-12-13 via PubMed). Broader if-then evidence: Gollwitzer and Sheeran 2006, d = .65 across 94 tests (doi 10.1016/S0065-2601(06)38002-1, Read: ABSTRACT), likely an upper-end estimate. Strength moderate. Our cards are written as additions ("then I do Y"), never "then I won't", which is exactly where the effect is larger.
- **What it should change.** Doing one thing this week.
- **How we'd measure it.** Export clicks per article; a self-report on a later visit ("did you do it?").
- **Risk.** Too many tabs re-create the overwhelm the card was meant to end; only the two most useful buttons show, the rest sit under "More ways".

### A source on every claim; UNRESOLVED when unread
- **What and where.** Every article step carries its source; anything we could not read and verify is written UNRESOLVED rather than given a plausible link. Enforced by `scripts/articles/check-articles.mjs` and `check-links.mjs` (new sources must resolve and DOI titles must match), plus the do-not-cite list `research/00-king/do-not-cite.json`.
- **Why we built it.** Trust is the whole product. Nutrition is full of confident claims; we want the reader to be able to check ours in one tap.
- **The science.** Mainly ethics and a known failure mode: language models invent references (the research/02 and /11 queens cite Walters and Wilder 2023, Scientific Reports, doi 10.1038/s41598-023-41032-5, which exists; the widely quoted 18 to 55% fabrication range has **not been read in the paper itself**, so it is UNRESOLVED and must not be quoted publicly until it is). The research/10 queen's trust review found that readers say they check credentials but in observation rarely open "about" pages, so trust cues must sit inside the article (its source not re-read here).
- **What it should change.** Trust, and correctability (a wrong claim is easy to find and fix).
- **How we'd measure it.** Source-link clicks per article; reader reports of a broken or wrong source.
- **Risk.** A resolving DOI is not proof the paper supports the sentence. The `evidence-auditor` agent reads the passage; the counts of "checked at source" versus "abstract only" should be shown honestly.

### End blocks: "what agents can't do" and Diya
- **What and where.** Two blocks at the end of every article, edited once in `src/content/community.json`: what an AI agent cannot do for you (cook with you, notice you, hold you to a plan with kindness), and a line from Diya. `src/articles/CommunityBlocks.jsx`. The family-results line is hidden on sensitive articles.
- **Why we built it.** A library alone feels anonymous; people come back to a person.
- **The science.** Judgement, no source. It draws on relatedness in self-determination theory (Ryan and Deci 2000, doi 10.1037/0003-066X.55.1.68, Read: ABSTRACT) but nothing tests an end-of-article block.
- **What it should change.** Return visits and coaching enquiries.
- **How we'd measure it.** Clicks from the Diya block to /diya.
- **Risk.** If it reads as a sales pitch at the end of a health article, it costs trust; it must stay a person, not an offer.

## Look and feel: keeping it calm

### Two worlds: Grounded and Approachable
- **What and where.** Every entity has a professional version (photographs, precise charts, editorial type, plain third-person words) and a warm one (illustrations, rounded type, Diya's older-sister voice). Same facts, numbers, sources, safety lines and helplines in both. Both versions sit in the page and a style scope picks one. `src/ui/world.jsx`, rules in `docs/v2-plan.md` "Two worlds"; checked by `scripts/ui/check-worlds.mjs`.
- **Why we built it.** Some readers trust what looks clinical; others are put off by it and stay only when a topic feels friendly. Amit's brief (2026-11-02): the cute world makes topics approachable, the grounded world makes them feel real.
- **The science.** Warmth and competence are the two dimensions people judge others on, warmth first (Fiske, Cuddy and Glick 2007 review, doi 10.1016/j.tics.2006.11.005; indirect, about judging people, not pages). Culturally adapted materials work better when they allow for different levels of identification (Netto et al. 2010). No study tested a two-skin site. Strength weak.
- **What it should change.** Trust (Grounded) and approachability (Approachable) for different readers.
- **How we'd measure it.** World chosen, switches, and reading completion per world; read-aloud sessions asking "would you trust this?" in each.
- **Risk.** If one world is consistently less trusted or less understood, we are running two sites for the price of one weaker one. A fact that drifts between worlds would break the core promise; the checker compares them.

### The UV lens
- **What and where.** A draggable circle in the top bar that shows the page underneath in the other world, resizable to the whole screen, with "Keep this" to switch. `src/ui/Lens.jsx`.
- **Why we built it.** To let a reader peek at the other world without losing their place or committing.
- **The science.** Judgement, no source.
- **What it should change.** Confidence in the world choice; delight.
- **How we'd measure it.** Lens opens and "Keep this" taps.
- **Risk.** A clever control nobody finds or understands adds an entity to every screen for nothing.

### At most 6 entities on the first screen
- **What and where.** On first load at phone (390 by 844 pixels) and laptop (1280 by 800) sizes, at most 6 things a reader can attend to or act on are visible (links, buttons, fold summaries, cards, images; a grouped nav bar counts as one). Everything else is behind a fold, tab, menu or "Show more". Rule 8 in `docs/v2-plan.md`; `scripts/ui/phone-shots.mjs` prints the count per route; `src/ui/Fold.jsx` is the shared "preview first, expand if curious" block.
- **Why we built it.** The v1 pages showed everything at once; a newcomer did not know where to look.
- **The science.** Working memory holds about four chunks (Cowan 2001, Read: ABSTRACT); choice overload is real when options are complex and preferences uncertain (Chernev et al. 2015); choice reaction time rises with the number of alternatives (Hick 1952, Hyman 1953, METADATA only). Strength moderate for the direction; **the number 6 itself is judgement** (a little above 4 because a nav bar and a heading are familiar and cheap to process).
- **What it should change.** Overwhelm (down), time to first meaningful tap (down).
- **How we'd measure it.** The entity count is measured on every build already. On readers: time to first tap and "where would you go next?" in read-aloud sessions.
- **Risk.** Hiding too much: if readers cannot find something they need, the fold is hiding it. A high open rate on one fold means its contents should be promoted.

### Calm motion: fades and folds only
- **What and where.** v2 removed scroll-driven scenes, beat-by-beat reveals, branching trip flows, washi tape and pixel stickers; motion is limited to short (200 milliseconds or less) fades and the native open and close of a fold. `docs/v2-plan.md` rules 4 and 5; the arcade and Approachable world keep their play inside the game frame.
- **Why we built it.** Motion pulls the eye away from the sentence that matters, and makes some readers feel sick.
- **The science.** Seductive details, meaning interesting but irrelevant extras (especially visual ones), reduce recall and transfer (Sundararajan and Adesope 2020 meta-analysis, g about -0.33; via a secondary summary read by the research/15 worker, so moderate). Accessibility standards: anything that moves for more than 5 seconds needs a pause control (Web Content Accessibility Guidelines (WCAG) 2.2, success criterion 2.2.2), and motion triggered by scrolling should be possible to switch off (2.3.3). Strength moderate.
- **What it should change.** Comprehension; comfort for people with vestibular disorders (motion sensitivity).
- **How we'd measure it.** Comprehension questions in read-aloud sessions; reduced-motion setting honoured (checked in code).
- **Risk.** A site that is too still can feel lifeless; the Approachable world and the arcade carry the play.

### Music off by default
- **What and where.** One quiet theme per page, off by default. Nothing plays before a tap or key press on this page view, even for a reader who left it on last time; data saver fetches no music file. `src/ui/music.js`, `src/content/music.json`, `docs/music.md`.
- **Why we built it.** Amit asked for music (a hopeful welcome theme for someone thinking about changing how they eat), but a page that starts making sound is startling, can be embarrassing in public, and talks over a screen reader.
- **The science.** Mainly an accessibility rule: "If any audio on a web page plays automatically for more than 3 seconds, either a mechanism is available to pause or stop the audio, or a mechanism is available to control audio volume independently from the overall system volume level" (WCAG 2.2 success criterion 1.4.2, Audio Control, w3.org page read in full, checked 2026-12-13). Supporting research: background music and sounds added to a multimedia lesson were tested as "bells and whistles" (Moreno and Mayer 2000, Journal of Educational Psychology 92:117, doi 10.1037/0022-0663.92.1.117, checked 2026-12-13 via Crossref; only the design half of the abstract was readable, so the size of the harm is UNRESOLVED here; the title states the conclusion, "the case for minimizing irrelevant sounds").
- **What it should change.** Safety (no startle), trust, comprehension.
- **How we'd measure it.** Share who turn music on; whether readers with music on read less far.
- **Risk.** Low. If almost nobody turns it on, it is cost without benefit.

## Tools: doing something with what you read

### Build your plate: energy for one plate only
- **What and where.** Type or say foods, drag them onto a plate, and see an estimate for this one plate, each food with its United States Department of Agriculture (USDA) source record. Energy is per plate, never summed into a day; no targets, no "left today", no streaks, no food log; saved plates are recipes; energy can be hidden. `src/plate/build/BuildPage.jsx`, `docs/plate-builder.md`; foods only from USDA SR Legacy (the department's standard reference table) records in `scripts/plate/builder-spec.mjs`.
- **Why we built it.** People want to see what is on a plate and how to make it better, without turning eating into bookkeeping.
- **The science.** In 493 college students, people who used calorie trackers showed more eating concern and dietary restraint, and fitness tracking was linked to eating-disorder symptoms after adjustment; the authors say that "for some individuals, these devices might do more harm than good" (Simpson and Mazzeo 2017, Eating Behaviors 26:89-92, doi 10.1016/j.eatbeh.2017.02.002, PMID 28214452, Read: ABSTRACT, checked 2026-12-13 via PubMed). In 105 people with an eating disorder, about 75% had used MyFitnessPal and 73% of users said it contributed to their disorder (Levinson, Fewell and Brosof 2017, doi 10.1016/j.eatbeh.2017.08.003, abstract read by the research/16 worker). Both are cross-sectional (one snapshot), so cause is not shown; the clinical sample shows harm in vulnerable users, not how common it is. Strength weak for cause; the rule is also a Relish hard rule (no calorie counters).
- **What it should change.** Safety (no day-total pressure), usefulness for cooking.
- **How we'd measure it.** Plates built and shared; share hiding energy; open-text "anything feel off?".
- **Risk.** A reader can still add up plates by hand; the design only avoids inviting it. If people ask for day totals in large numbers, we must decide whether we are failing them or protecting them, with a clinician in the room.

### Plan 4 weeks and its insights
- **What and where.** A plan of what to cook (never a log of what was eaten): a few prep days laid over 28 days in batches ("cook once, eat it for 3 days"), with eating-out days, and insights that place swaps ("in Day B lunch, swap chickpeas for edamame") to lift the lowest nutrients. Energy is never summed. `src/plate/build/plan.js`, `Rotation.jsx`, `suggest.js`.
- **Why we built it.** Most healthy-eating plans die on the first busy Monday; a plan built around batches and eating out is a plan for a real week.
- **The science.** Advance if-then planning helps people add healthy foods (Adriaanse et al. 2011, d = .51, above). The planning fallacy (people underestimate how long tasks take; Buehler, Griffin and Ross 1994, listed by the research/14 worker, not re-read here) is why eating-out days and batches are built in. Batch size and the 4-week span are judgement. Strength moderate.
- **What it should change.** Follow-through on cooking at home.
- **How we'd measure it.** Plans made and still edited in week 3; shopping lists exported.
- **Risk.** A 28-day calendar can look like a diet to pass or fail. It has no ticks that reset and no "missed" state; keep it that way.

### Future You (abilities, never a body)
- **What and where.** `/you`: build a character, say what you are into, and see who you could be in 3, 6 or 12 months, as a character sheet of abilities and habits. Every rate comes from `src/you/rates.json`; our own adherence assumptions are labelled as ours. Height and weight are optional, adult-only, kept in this browser and used for one thing, a protein range. No BMI (body mass index), no projected weight, no body picture. `src/you/YouPage.jsx`, `plan.js`.
- **Why we built it.** People act for a future self they can picture; most nutrition sites picture that self as a smaller body, which harms.
- **The science.** In four studies, people who met age-progressed renderings of themselves chose later, larger money rewards more often (Hershfield et al. 2011, Journal of Marketing Research 48:S23, doi 10.1509/jmkr.48.SPL.S23, Read: ABSTRACT, checked 2026-12-13 via OpenAlex; money domain, faces not abilities, so the transfer is by analogy). Seeing a before-and-after diet advert made people rate weight as more controllable, which the authors conclude escalates stigma (Geier, Schwartz and Brownell 2003, n = 59, doi 10.1007/BF03325027, Read: ABSTRACT), which is why the future self is abilities, not a body. Strength weak.
- **What it should change.** Motivation to start; safety (no body comparison).
- **How we'd measure it.** Sheets made; return to /you after a month.
- **Risk.** An ability sheet may not carry Hershfield's effect at all, since his worked through seeing one's own face. If people find it a game and nothing more, the card should say so.

### Activity finder
- **What and where.** Real places near the reader from OpenStreetMap (a free, volunteer-built map), ranked by a fixed rule, with "your three for the next 3 months" and a Plan B. The location is read once per search, rounded to about 100 metres, sent in the request body and not kept. An AI model only words the sentence and is name-checked. `src/you/ActivityFinder.jsx`, `functions/api/activities.js`.
- **Why we built it.** "Move more" is useless without a place to go.
- **The science.** Judgement, no source (the ranking rule and three picks are design choices). The location rounding is privacy by design, not psychology. The Plan B echoes the if-then evidence above.
- **What it should change.** Starting one activity.
- **How we'd measure it.** Searches and picks; "busy" errors (the public map service went down on 2026-10-28).
- **Risk.** A wrong or closed venue breaks trust in everything else; the AI wording must never invent a place (the name check guards this).

### The arcade (no streaks, relaxed mode)
- **What and where.** `/play`: 8 games built from sourced articles; finishing earns a sticker, an optional challenge makes it shiny, a full sticker book unlocks a printable pantry poster. Ungraded across days: no streaks, no leaderboard, no accounts. Three games offer a relaxed mode with no clock. `src/play/`, rules `docs/play.md`.
- **Why we built it.** Some people learn by doing, and a game is a low-pressure way back to a topic.
- **The science.** Recalling an answer strengthens memory more than re-reading (Roediger and Karpicke 2006, above). The research/15 worker found Duolingo's own blog reporting that streaks measurably raise return visits (company-reported tests); that is exactly the compulsion lever we refuse, because a broken streak is the "I've blown it" moment that drives more eating in dieters (Herman and Mack 1975, doi 10.1111/j.1467-6494.1975.tb00727.x, Read: ABSTRACT) and the "I've failed" reading that turns a lapse into a relapse (Larimer, Palmer and Marlatt 1999, PMID 10890810, Read: ABSTRACT; alcohol research, by analogy). Strength moderate for learning, ethics for the no-streak rule.
- **What it should change.** Memory of one fact per game; enjoyment.
- **How we'd measure it.** Games finished; article clicks after a game.
- **Risk.** Seductive details again: a fun game that teaches nothing. Each game links to its articles; if those links are never clicked, the game is entertainment only.

### Active mode (missions, a weekly "enough", crews)
- **What and where.** `/active`: talk it through, confirm "here's what I heard", then small missions you can tick (cook, move, rest, be kind to yourself), with a weekly "enough" you choose (2 to 10); reach it and the meter says done, never "beat it again". Points never decay and are never lost for a missed day. No ranking of people anywhere: crews are invite-code groups that fill one jar together, members shown as generated food-animal names sorted by name. `src/active/`, `docs/active-mode-plan.md`.
- **Why we built it.** Amit asked for points and a "leaderboard"; we kept the encouragement and removed the comparison and the punishment.
- **The science.** Self-determination theory: lasting motivation comes from feeling in charge, able and connected (Ryan and Deci 2000); across 73 health interventions built on it, gains in autonomous (not pressured) motivation went with behaviour change, with modest, mixed effects (Ntoumanis et al. 2021 meta-analysis, doi 10.1080/17437199.2020.1718529, Read: ABSTRACT). The no-decay, no-reset rule follows the lapse-is-not-relapse evidence above. The "enough" ceiling itself is judgement, no source. Strength weak.
- **What it should change.** Doing small things weekly without guilt; return.
- **How we'd measure it.** Weeks reaching "enough"; weeks after a missed week (do people come back?).
- **Risk.** Points can still feel like a scoreboard to someone prone to compulsive tracking; rest and kindness missions count the same as movement for that reason. If teens use crews to compare, the generated names and fixed order are the guard.

### Agent access (Model Context Protocol server)
- **What and where.** A server speaking the Model Context Protocol (MCP), an open standard that lets a person's own AI agent (Claude, ChatGPT, Gemini) read and change their active-mode progress with a personal token. Nothing an agent can do that the page cannot; no calories, weight or streaks; safety phrases show the help card and change nothing; agent text is treated as data; no affiliate links in agent output; 60 calls per token per minute. `functions/api/mcp.js`.
- **Why we built it.** People increasingly plan through their own assistants; meeting them there beats asking them to open one more app.
- **The science.** Judgement, no source. The rule "the language model proposes, code disposes" (a schema validator decides, and the person confirms before anything is saved) is an engineering safety principle, not a finding.
- **What it should change.** Convenience, without weakening any safety rule.
- **How we'd measure it.** Tokens issued and tool calls (server counts only).
- **Risk.** An agent could be steered by text in a page or message into changing someone's plan; treating agent text as data and requiring the page's own limits are the guards. Agent tokens need an "I'm 18 or older" tick.

### Shopping export and affiliate disclosure
- **What and where.** One component for every shopping list: copy, share, text and spreadsheet files carry the plain list only. "Shop at..." gives a store search link per item, tagged only when a verified tag is set, the reader is not a minor, and the link sits on a Relish page with the store's disclosure directly above it. No prices, ever. `src/shop/ShopExport.jsx`, `links.js`, research `research/14-active/affiliate.md`.
- **Why we built it.** A list is more useful one tap from a shop; affiliate income can fund the site without ads, if it is honest.
- **The science.** Law, not psychology. The Federal Trade Commission's endorsement guides (16 Code of Federal Regulations (CFR) part 255) require disclosure of a connection "that might materially affect the weight or credibility" of an endorsement (255.5), "clearly and conspicuously", meaning difficult to miss (255.0), with extra care for children (255.6); read at Cornell's Legal Information Institute by the research/14 worker. Amazon's terms bar tagged links in offline or printed use, and Walmart needs written permission for email, which is why exports stay plain; whether agent output may carry tags is UNRESOLVED, so it does not.
- **What it should change.** Trust; legal safety.
- **How we'd measure it.** `scripts/shop/test-shop.mjs` checks the rules; disclosure visible next to every tagged link in phone screenshots.
- **Risk.** Readers may see any affiliate link as bias. If trust drops, turn tags off; the lists work without them.

## Trust and the relationship

### Newsletter with double opt-in
- **What and where.** Sign-up creates a pending row; the person must click a confirmation email before they are subscribed. The endpoint always answers the same way so it never reveals whether an address is already on the list. `functions/api/subscribe.js`, `confirm.js`, `unsubscribe.js`; sending only through `scripts/newsletter/send.mjs` after a human approves.
- **Why we built it.** Consent we can prove, and a list of people who actually want the letter.
- **The science.** Law first. Under the European Union's General Data Protection Regulation (GDPR) Article 7 the sender must be able to demonstrate consent; Canada's Anti-Spam Legislation (CASL) requires consent before the first message; Germany's Federal Court of Justice (Bundesgerichtshof) held in 2011 that single opt-in is not proof of consent (case I ZR 164/09). All read by the research/06 worker. Vendor data, not peer reviewed: Mailchimp reported higher opens and clicks and fewer bounces on double-opt-in lists, at the cost of fewer confirmed sign-ups.
- **What it should change.** Trust; legal safety; deliverability.
- **How we'd measure it.** Confirmation rate; unsubscribe and complaint rates per send.
- **Risk.** Losing sign-ups at the confirmation step. The confirmation email must stay content-free (a German court once treated a confirmation email as advertising).

### Work with Diya page
- **What and where.** `/diya`: who Diya is and how coaching works, with no invented credentials, prices or testimonials. Until a real booking link exists the page says "Booking opens soon". At most 6 entities on the first screen. `src/home/DiyaPage.jsx`.
- **Why we built it.** Coaching is the business model; people need to know who they would work with.
- **The science.** Law and ethics. Fake testimonials are a rule violation under 16 CFR part 465 (in force since 21 October 2024); expert endorsements must reflect real expertise (16 CFR 255.3); Massachusetts protects the title "dietitian", so coaching copy never says "licensed", "dietitian" or "medical nutrition therapy" unless a real licensed registered dietitian is named (research/10 worker; Relish hard rule).
- **What it should change.** Trust; legal safety.
- **How we'd measure it.** Booking enquiries once booking opens.
- **Risk.** A page with no social proof may convert less than competitors' pages full of quotes. Real, consented testimonials can be added later; invented ones never.

### No fake social proof
- **What and where.** The og homepage keeps Diya's original order but leaves out the "438 articles / 27 contributors" counters, the card by a fictional author, the three fictional experts and the three invented reader quotes; "Meet Diya" and "How Relish works" stand in their place. `src/home/OgHome.jsx` header; the fictional-expert pages were retired in commit a6b058a.
- **Why we built it.** Invented numbers and people would be the first thing a sceptical reader or a regulator finds, and would poison every true claim beside them.
- **The science.** Law: the Federal Trade Commission's rule on consumer reviews and testimonials (16 CFR part 465) makes fake testimonials a violation, with civil penalties (the research/10 worker records up to $51,744 each; figure from that worker's read, not re-checked here). Ethics: an evidence-first site cannot open with fiction.
- **What it should change.** Trust; legal safety.
- **How we'd measure it.** A grep for placeholder numbers and quotes before every deploy; zero is the only pass.
- **Risk.** None from removing them; the risk is someone adding them back. A build check would make this a rule rather than a memory.

## What would make this page wrong
- **No number on this page comes from Relish readers.** Every "should change" line is a prediction. The first test is moderated read-aloud sessions (five people per audience, including people in larger bodies and older readers); live measurement waits for a privacy notice.
- **Most evidence transfers by analogy** (lab learning, surveys, money choices) to a nutrition site. Where a feature fails its measure, believe the measure, not the paper.
- **Open items for a second pass:** the 18 to 55% fabrication figure (read Walters and Wilder 2023 in full); the size of the Moreno and Mayer music effect; the Sundararajan and Adesope seductive-details effect read at source rather than via a summary; any newer, preregistered meta-analysis of if-then plans.
