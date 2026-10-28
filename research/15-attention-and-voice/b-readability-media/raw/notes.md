# Raw notes — b-readability-media (fetched 2026-10-28)

Every entry below was fetched this session. "Primary" = the original paper/standard was read;
"secondary" = the original was paywalled/403 and a summary page was read instead. Quotes are
under 15 words and copied from the fetched page.

## Type size, line length, spacing

### Rello, Pielot & Marcos 2016, "Make It Big!" CHI '16, doi 10.1145/2858036.2858204
- ACM DL returned HTTP 403. Read the BYU Editing Research summary instead:
  https://editingresearch.byu.edu/?p=10398 (secondary).
- 104 volunteers aged 14-54; six sizes 10-26 pt; four line spacings 0.8-1.4x the default
  (default = 120% of text size); Wikipedia articles; eye-tracking fixation duration,
  comprehension questions, subjective ratings.
- Quote (from the paper, via summary): "Up to a font size of 18 points, subjective and objective
  readability as well as comprehension improved continuously." (longer than 15 words in full; use
  the short form: readability and comprehension "improved continuously" up to 18 pt).
- Line spacing: extremes linked to poorer comprehension; no significant effect on reading time.
- A web search snippet gave the spacing range as 0.8-1.8; the BYU summary says 0.8-1.4.
  UNRESOLVED which is right without the full paper.
- Caveat: "points" in a lab setup at a fixed screen and distance do not map cleanly to CSS px.

### Bernard, Liao & Mills 2001 (CHI EA, older adults, font type and size)
- Full text not found. Search results (Human Factors International newsletter summary) report
  the group's recommendation that older users benefit from type at least 14 pt; participants
  mean age 70 (62-83); 14 pt rated more legible than 12 pt.
- Reading-time result of the CHI EA paper itself: UNRESOLVED.

### Dyson & Haselgrove 2001, IJHCS 54:585-612; Dyson & Kipping 1998
- Original not fetched. Wikipedia "Line length" (https://en.wikipedia.org/wiki/Line_length):
  Dyson & Haselgrove propose "about 55 cpl should be used" on screen as the best compromise
  between speed and comprehension. Dyson & Kipping: "100 cpl can be read faster" than 25 cpl,
  comprehension unchanged. Shaikh 2005: "CPL had only small effects on readability"; readers
  still preferred some lengths. 45-75 cpl is a print convention; 66ch is a common web setting.
- Strength: secondary; the effect of line length is small and speed vs preference diverge.

### NN/g, Kate Moran, "Reading Content on Mobile Devices" (2016-12-11)
- https://www.nngroup.com/articles/mobile-content/ — 276 participants, 1,629 read+quiz cases.
- Comprehension "no practical differences" mobile vs desktop (mobile ~3 points higher,
  significant but not practical). Hard articles (988 words, grade 12) took ~30 ms/word longer on
  mobile; difficulty x device interaction marginal (p = 0.10). Easy: 404 words, grade 8.
- Still recommends brevity on mobile for difficult content.

### WCAG 2.2 SC 1.4.3 Contrast (Minimum), AA
- https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html
- Body text at least 4.5:1; large text (18 pt, or 14 pt bold; 24px / ~18.5px bold) at least
  3:1. Not rounded: 4.499:1 fails. SC 1.4.6 (AAA) uses 7:1.

## Skimming

### NN/g, Jakob Nielsen, "How Little Do Users Read?" (2008-05-05)
- https://www.nngroup.com/articles/how-little-do-users-read/
- Data: Weinreich et al., ACM TWeb 2008, 25 users, 45,237 page views (collected 2005).
- Users read at most 28% of words per visit; 20% more likely. +100 words adds ~4.4 s, i.e.
  ~18% of added text read. Half the information is read only on pages of 111 words or fewer.
- Caveat: 2005 desktop browsing, not articles chosen for interest. Old, small sample.

### NN/g, Kara Pernice, "F-Shaped Pattern... Still Relevant (Even on Mobile)" (2017, reviewed 2026)
- https://www.nngroup.com/articles/f-shaped-pattern-reading-web-content/
- F-pattern appears when text is unformatted, the user wants efficiency, and is not committed.
- Remedies: important points "in the first two paragraphs"; "Start headings and subheadings
  with the words carrying most information"; bold key terms; bullets; cut content.

### NN/g, Kara Pernice, "The Layer-Cake Pattern of Scanning" (2019-08-04)
- https://www.nngroup.com/articles/layer-cake-pattern-scanning/
- Fixations on headings, occasional dips into body; "by far the most effective way to scan."
- Headings must be visually distinct, clearly bound to their text, accurate, front-loaded.

### NN/g, Kara Pernice, "Text Scanning Patterns: Eyetracking Evidence" (2019-08-25)
- https://www.nngroup.com/articles/text-scanning-patterns-eyetracking/
- Four patterns: F, spotted (bolded words, links, digits stand out), layer-cake, commitment
  (reads "all or most content words" when highly motivated).
- Recommends "meaningful subheadings" and "special visual styling for keywords."

### CDC Clear Communication Index
- https://www.cdc.gov/ccindex/index.html — 20 scored items + 4 intro questions. Areas: main
  message at top and visually cued, call to action, active voice, common words, bulleted lists,
  chunks with headings, what is/isn't known, numbers and risk explained.
- Pass threshold (often cited as 90) is NOT on this page: UNRESOLVED here.

### Digital.gov Plain Language guides (successor to PlainLanguage.gov content)
- https://digital.gov/guides/plain-language/ — selected PlainLanguage.gov content "has been
  carried forward"; original archived on GitHub. Plain Writing Act of 2010.
- https://digital.gov/guides/plain-language/writing — active voice, "Shorter words", present
  tense by default, strong verbs over hidden verbs ("We analyze data"). No sentence-length number.

### Reading level for health materials
- Eltorai et al. 2014, Arch Trauma Res 3(2):e18161, https://pmc.ncbi.nlm.nih.gov/articles/PMC4139691/
- AMA and NIH: "should not exceed a sixth-grade reading level." Average US adult reads "at the
  eighth-grade level." (The AMA/NIH documents themselves were not fetched; this is how the
  literature cites them.) Search results show most specialty-society materials miss the target
  (e.g. 97% of 260 AAOS articles above grade 6), not individually fetched.

## Media

### Mayer, Cambridge Handbook of Multimedia Learning, ch. 12 (coherence, signaling, ...)
- https://www.cambridge.org/core/books/abs/cambridge-handbook-of-multimedia-learning/principles-for-reducing-extraneous-processing-in-multimedia-learning-coherence-signaling-redundancy-spatial-contiguity-and-temporal-contiguity-principles/C98AB3A6CE760DD63C048936EA0B3B44
- Abstract fetched shows the 2005 edition figures: coherence median d 1.32 (10/11 tests);
  signaling 0.60 (3/3); redundancy 0.69 (10/10); spatial contiguity 1.11 (8/8).
- A search snippet for the 2014 edition gave coherence 0.86 (23/23) and signaling 0.41 (24/28);
  not fetched directly; numbers shrink as tests accumulate. Use the direction, not a number.
- Coherence: learn more deeply "when extraneous material is excluded rather than included."

### Mayer & Pilegard 2014, ch. 13 (segmenting, pretraining, modality)
- https://www.cambridge.org/core/services/aop-cambridge-core/content/view/DD24C2F48B9B1277CE59F78276110258
- Segmenting: "learner-paced segments rather than as a continuous unit"; 10/10 tests,
  "median effect size of 0.79."
- Note: learner-paced is the active ingredient. Scroll-paced reveal is learner-paced;
  time-based auto-advance is not.

### Seductive details
- Rey 2012, Educational Research Review 7(3):216-237 — not fetched directly. Read ACU Inspire
  summary https://inspire.acu.edu.au/articles/seductive-details (secondary): 39 effects; recall
  g -0.27 to -0.95, transfer g -0.65 to -0.83; stronger when details are visual.
  Sundararajan & Adesope 2020: 68 effects / 58 studies, g = -0.33; larger (about -0.70) for
  static text+image details, details placed at the end, no learner pace control, frequent
  details. Exceptions: warning learners, high prior knowledge.
- Learning-from-lessons context; transfer to leisure reading of a nutrition article is plausible
  but not tested.

### web.dev, "Replace animated GIFs with video"
- https://web.dev/articles/replace-gifs-with-videos — "Provide both WebM and MP4";
  `<video autoplay loop muted playsinline>`. Example: 3.7 MB GIF -> 551 KB MP4 -> 341 KB WebM.

### Chrome Lighthouse, "Lazy load third-party resources with facades"
- https://developer.chrome.com/docs/lighthouse/performance/third-party-facades
- Example: "The facade weighs 3 KB and the player weighing 540 KB" loads on interaction.
  Recommends lite-youtube-embed, justinribeiro/lite-youtube, lazyYT. Audit removed in
  Lighthouse 13. Autoplay may be unreliable when lazily loaded.
- (web.dev/articles/third-party-facades returned 404.)

### YouTube Help, privacy-enhanced mode
- https://support.google.com/youtube/answer/171780 — youtube-nocookie.com: views not used to
  personalize YouTube or ads outside the site. The page does not say it sets no cookies.
  Leaving the embed means another site "may track the viewer's behavior."

### WCAG 2.2 SC 2.2.2 Pause, Stop, Hide (A)
- https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html — moving/blinking/scrolling
  content that starts automatically, lasts more than five seconds and sits alongside other
  content needs a pause/stop/hide mechanism. Looping article clips fall under this.

### WCAG 2.2 SC 2.3.1 Three Flashes (A)
- https://www.w3.org/WAI/WCAG22/Understanding/three-flashes-or-below-threshold.html — nothing
  that "flashes more than three times in any one second period" unless below thresholds.

### WCAG 2.2 SC 2.3.3 Animation from Interactions (AAA)
- https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html — motion
  triggered by interaction (e.g. scroll parallax) "can be disabled"; prefers-reduced-motion is a
  sufficient technique (C39 / SCR40).

### MDN, prefers-reduced-motion
- https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion — values
  `no-preference` / `reduce`; scaling and panning are vestibular triggers; example swaps a scale
  pulse for an opacity dissolve. Widely available since January 2020.

## Progress indicators

### Villar, Callegaro & Yang 2013, Social Science Computer Review 31(6):744-762
- https://openaccess.city.ac.uk/id/eprint/14427/ — 32 randomized experiments. Constant indicator
  "does not significantly help reduce drop-offs." Fast-to-slow reduced drop-offs; slow-to-fast
  increased them. With a small promised incentive, a constant indicator increased drop-off.
- Transferability: surveys are effortful tasks with a known end; article reading is optional
  and readers leave once satisfied. Weak transfer. A blog critique of coding errors exists
  (neoacademic.com), not verified.

## Not resolved this session
- Full text of Rello et al. 2016 (spacing range 1.4 vs 1.8).
- Bernard et al. 2001 reading-time numbers.
- CDC CCI pass threshold.
- Any study of reading-progress bars on articles (not surveys): none found.
- Captions/alt-text SCs (1.2.2, 1.1.1) not fetched this session; cited from WCAG by number only.
