# 15b — Readability, skimming, media and progress (queen report)

Scope: how type, layout, plain language, images, video and progress cues affect whether people
read and understand a Relish article. All sources fetched 2026-10-28; working notes, caveats and
quotes are in `raw/notes.md`. Where only a summary of a paper could be read, the strength column
says "secondary". Spec lines marked *(judgment)* are Relish design choices that follow from the
evidence. No study tested them directly.

## Summary
- **Bigger body type helps up to about 18 pt.** In Rello et al. (CHI 2016, n=104), readability
  and comprehension "improved continuously" up to 18 pt. Gains past that were small. Line spacing
  mattered less, and only the extreme settings hurt.
- **Line length has small effects.** About 55 characters per line is the best-cited compromise on
  screens (Dyson & Haselgrove 2001). Longer lines can be read faster without losing comprehension,
  so the measure is a comfort choice, not a big lever.
- **Mobile is not worse for easy text.** NN/g (n=276) found no practical comprehension gap. Hard
  text was slower on phones (about 30 ms more per word), so hard sections need extra care on mobile.
- **People skim.** Readers read about 20–28% of a page's words, and each extra 100 words gets
  roughly 18% read. Scanning follows an F-shape unless headings, bold keywords and lists give it a
  better route (the "layer-cake" pattern).
- **Health copy should target grade 6, and grade 8 at most.** That is how the literature cites the
  AMA/NIH guidance; the average US adult reads at about grade 8. The CDC Clear Communication Index
  (20 items) also asks for the main message at the top, active voice, lists, and chunks with headings.
- **Images help only when they carry the idea.** Mayer's coherence principle (cutting extraneous
  material) has the largest median effects (d ≈ 0.9–1.3). Seductive details, meaning interesting but
  irrelevant extras and especially visual ones, reduce recall and transfer (g ≈ -0.3, up to -0.7).
- **Reveal by scroll, not by timer.** Segmenting helps (10 of 10 tests, median d 0.79), but the
  active ingredient is that the learner sets the pace. Looping clips should be muted MP4/WebM, not
  GIF (3.7 MB GIF vs 341 KB WebM). Any clip longer than 5 s needs a pause control (WCAG 2.2.2).
  Honour `prefers-reduced-motion`.
- **Progress bars are not proven to help.** Across 32 survey experiments, a constant progress bar
  did not reduce drop-off, and slow-to-fast bars increased it. Surveys transfer weakly to optional
  reading. If we use a progress bar, treat it as orientation and do not expect it to lift completion.

## Findings

| Claim | Evidence | Source URL | Strength |
|---|---|---|---|
| Larger type improves readability and comprehension up to 18 pt | 104 readers, 10–26 pt, eye-tracking + quiz; gains continuous to 18 pt | https://editingresearch.byu.edu/?p=10398 (summary of doi 10.1145/2858036.2858204) | Moderate; secondary, lab setting, pt≠CSS px |
| Line spacing matters less than size; extremes hurt | Same study; 0.8x and the widest setting gave worse comprehension; no reading-time effect | same | Moderate; the widest tested spacing is UNRESOLVED (1.4x or 1.8x) |
| Older adults benefit from type at least 14 pt | Bernard et al. 2001, mean age 70; 14 pt rated more legible than 12 pt | search summary of HFI newsletter (no direct fetch of paper) | Weak; perception data, reading-time result UNRESOLVED |
| About 55 cpl is a good compromise on screen; long lines are not slower | Dyson & Haselgrove 2001; Dyson & Kipping 1998 (100 cpl faster than 25); Shaikh 2005 small effects | https://en.wikipedia.org/wiki/Line_length | Moderate-weak; secondary |
| Mobile comprehension equals desktop; hard text is slower on mobile | 276 participants, 1,629 cases; ~30 ms/word slower on hard text | https://www.nngroup.com/articles/mobile-content/ | Moderate |
| Body text needs ≥4.5:1 contrast; large text ≥3:1; AAA 7:1 | WCAG 2.2 SC 1.4.3 / 1.4.6 | https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html | Standard (AA requirement) |
| Users read ~20–28% of words; ~18% of each added 100 words | Weinreich et al. 2008 logs, 25 users, 45,237 page views | https://www.nngroup.com/articles/how-little-do-users-read/ | Moderate; 2005 data, small panel |
| Unformatted text produces F-pattern scanning; front-load and use headings | NN/g eyetracking program | https://www.nngroup.com/articles/f-shaped-pattern-reading-web-content/ | Moderate (practitioner research) |
| Layer-cake (headings-first) is the most effective scanning pattern | NN/g eyetracking | https://www.nngroup.com/articles/layer-cake-pattern-scanning/ | Moderate |
| Bolded keywords, links and digits attract fixations ("spotted" pattern) | NN/g eyetracking | https://www.nngroup.com/articles/text-scanning-patterns-eyetracking/ | Moderate |
| Health materials: grade 6 max (AMA/NIH); US adult average is grade 8 | Eltorai et al. 2014 citing AMA/NIH | https://pmc.ncbi.nlm.nih.gov/articles/PMC4139691/ | Consensus guideline (AMA/NIH originals not fetched) |
| Clear-communication checklist: main message first, active voice, lists, chunked headings, risk explained | CDC CCI, 20 scored items | https://www.cdc.gov/ccindex/index.html | Validated tool; the often-cited 90-point pass threshold is UNRESOLVED |
| Plain language: active voice, shorter words, present tense, strong verbs | Federal guidance (carries forward PlainLanguage.gov) | https://digital.gov/guides/plain-language/writing | Guideline |
| Removing extraneous material improves learning (coherence) | 2005 edition: median d 1.32 (10/11 tests); signaling 0.60; spatial contiguity 1.11 | https://www.cambridge.org/core/books/abs/cambridge-handbook-of-multimedia-learning/principles-for-reducing-extraneous-processing-in-multimedia-learning-coherence-signaling-redundancy-spatial-contiguity-and-temporal-contiguity-principles/C98AB3A6CE760DD63C048936EA0B3B44 | Strong direction; effect sizes shrink in later editions (2014: ~0.86, unfetched) |
| Learner-paced segments beat a continuous stream | 10/10 tests, median d 0.79 | https://www.cambridge.org/core/services/aop-cambridge-core/content/view/DD24C2F48B9B1277CE59F78276110258 | Strong (lab learning) |
| Seductive details hurt recall and transfer, especially visual ones | Rey 2012 (39 effects); Sundararajan & Adesope 2020 g -0.33, ~-0.70 for static text+image | https://inspire.acu.edu.au/articles/seductive-details | Moderate; secondary; lesson context |
| Use muted looping MP4/WebM instead of GIF | 3.7 MB GIF → 551 KB MP4 → 341 KB WebM; `autoplay loop muted playsinline` | https://web.dev/articles/replace-gifs-with-videos | Strong (engineering) |
| YouTube iframe is heavy; use a click-to-load facade | ~3 KB facade vs ~540 KB player | https://developer.chrome.com/docs/lighthouse/performance/third-party-facades | Strong (engineering) |
| youtube-nocookie limits personalization, not all tracking | YouTube Help; does not claim no cookies; off-embed clicks tracked elsewhere | https://support.google.com/youtube/answer/171780 | Primary (vendor) |
| Auto-moving content >5 s alongside other content needs pause/stop/hide | WCAG 2.2 SC 2.2.2 (A) | https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html | Standard |
| No more than 3 flashes per second | WCAG 2.2 SC 2.3.1 (A) | https://www.w3.org/WAI/WCAG22/Understanding/three-flashes-or-below-threshold.html | Standard |
| Interaction-triggered motion (parallax, scroll animation) should be disableable; prefers-reduced-motion suffices | WCAG 2.2 SC 2.3.3 (AAA) | https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html | Standard (AAA) |
| Scaling/panning are vestibular triggers; swap for opacity under `reduce` | MDN | https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion | Reference |
| Constant progress indicators do not reduce survey drop-off; slow-to-fast increase it | Meta-analysis of 32 randomized experiments | https://openaccess.city.ac.uk/id/eprint/14427/ | Strong for surveys; weak transfer to articles |

## Concrete specs for Relish

**Type size**
- Desktop body: 19–21px, default 20px *(judgment, based on Rello's 18 pt optimum; pt in a lab
  setup does not map 1:1 to CSS px)*. Never below 18px for article prose.
- Mobile body: 17–19px, default 18px. Never below 16px. Hard sections (mechanisms, numbers)
  stay at full body size; do not shrink them into captions.
- Captions/source lines: at least 14px (Bernard's ≥14 pt floor for older readers). Must still
  meet 4.5:1 contrast, because muted greys most often fail here.
- Respect user zoom: size in `rem`, no `maximum-scale` in the viewport tag.

**Measure and spacing**
- `max-width: 60ch` for prose (range 55–66ch); 55ch is the Dyson figure, 66ch the web convention.
  Mobile is limited by the viewport, so just keep side padding of at least 16px.
- Line-height 1.5–1.6 for body, 1.15–1.25 for headings *(judgment; Rello found only extremes
  harmful, so stay in the middle)*. Paragraph gap of at least 0.8em.
- Contrast: body ≥4.5:1 (AA), aim for ≥7:1 on the main text colour.

**Plain language and structure**
- Target grade 6–8 (Flesch-Kincaid) for article bodies. Grade 6 for safety cards and rescue pieces.
- Answer first: the main message goes in the first two sentences of every article and beat.
- A meaningful subheading every 150–250 words *(judgment)*, starting with the information-bearing
  word ("Iron: why tea at dinner matters", not "A note on beverages").
- Bold 1–3 keywords per beat, never whole sentences. Use lists for 3+ parallel items. Active voice.

**Beats per scroll (scroll engine)**
- One idea per beat: about 40–90 words of prose, or one figure plus a sentence or two of caption
  *(judgment)*. NN/g found half the content gets read only on pages of 111 words or fewer.
- Advance on scroll only. Never use timers to reveal text: segmenting works because the reader
  controls the pace.
- Every beat must still read in a static, fully expanded layout, for reduced-motion users and for
  readers who never scroll.

**Image role**
- Every image must be explanatory (a mechanism, a comparison, a quantity, a how-to step) or a
  clear section marker. Mood images get no more than one per article, at the top, and never between
  a claim and its evidence (seductive details).
- Put labels on the figure itself, next to the thing labelled (spatial contiguity), not in a
  legend below.
- Alt text states the point the image makes, not "image of lentils". Decorative images get
  `alt=""`.

**Video and clip format**
- Short loops: `<video autoplay loop muted playsinline>` with WebM first, then MP4. No GIFs.
  Budget about 500 KB per clip and a 6 s maximum *(judgment)*. Set `preload="metadata"`, and use a
  poster frame so the content reads before play.
- Any loop longer than 5 s, or any loop that repeats, gets a visible pause button (SC 2.2.2). The
  safest default is to pause automatically when the clip scrolls out of view.
- No flashing above 3 per second (SC 2.3.1). Check Flow/Gemini clips for strobing cuts.
- Clips with sound or speech: no autoplay, captions required, transcript or summary beside them.
- Remote video (YouTube): click-to-load facade (lite-youtube style) on `youtube-nocookie.com`.
  Show a thumbnail and a one-line summary of what the video shows. Never load the iframe on page
  load. Tell readers that clicking loads YouTube. Put the article's point in text so the video is
  optional and the reader does not leave for YouTube.

**Reduced motion (`prefers-reduced-motion: reduce`)**
- Loops don't autoplay. Show the poster frame with a play button.
- Remove parallax, scale and pan effects. Beat transitions become simple opacity fades of 200ms
  or less, or no animation at all.
- Scroll-linked reveals show their final state immediately, so all text is visible.
- Provide an in-page "reduce motion" toggle as well, to cover users who never set the OS
  preference (SC 2.3.3 pattern).

**Progress**
- A thin reading-position bar or "beat 4 of 9" is fine as orientation. It should be linear and
  honest. Never fake a fast start; slow-to-fast bars increased drop-off in surveys.
- Do not claim that a progress bar improves completion. If we want to know, A/B test it.
- Prefer showing length up front ("6-minute read, 9 beats").

## What to avoid
- Body text under 16px on mobile or 18px on desktop, light-grey text below 4.5:1, and condensed
  line spacing (0.8x) or very loose spacing.
- Walls of text with no subheadings, since they produce F-pattern skimming. Also avoid headings
  that start with filler words.
- Bolding whole sentences, and so many bold words that nothing stands out.
- Decorative stock or AI images between a claim and its evidence. Avoid "fun fact" asides that are
  off-topic (seductive details).
- Animated GIFs. Autoplay loops with no pause. Strobing cuts. Autoplay audio.
- Timed auto-advance of text, and carousels.
- Raw YouTube iframes loaded with the page.
- Parallax or zoom animations that ignore `prefers-reduced-motion`.
- Fake-fast progress bars, or bars used as a "completion" nudge (see the health-safety rule against
  streak-style gamification).
- Writing above grade 8 for general readers. Hiding the main message below the fold.

## Sources
- Rello, Pielot & Marcos 2016, CHI, doi 10.1145/2858036.2858204 (ACM 403); summary read at
  https://editingresearch.byu.edu/?p=10398
- Bernard, Liao & Mills 2001, CHI EA — paper not fetched; recommendation via search summary of
  Human Factors International newsletter (https://www.humanfactors.com/Newsletters/more_about_fonts.html, from search results only). Reading-time result UNRESOLVED.
- Line length (Dyson & Haselgrove 2001; Dyson & Kipping 1998; Shaikh 2005): https://en.wikipedia.org/wiki/Line_length
- Moran 2016, NN/g, Reading Content on Mobile Devices: https://www.nngroup.com/articles/mobile-content/
- WCAG 2.2 SC 1.4.3: https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html
- Nielsen 2008, NN/g, How Little Do Users Read?: https://www.nngroup.com/articles/how-little-do-users-read/
- Pernice 2017, NN/g, F-Shaped Pattern: https://www.nngroup.com/articles/f-shaped-pattern-reading-web-content/
- Pernice 2019, NN/g, Layer-Cake Pattern: https://www.nngroup.com/articles/layer-cake-pattern-scanning/
- Pernice 2019, NN/g, Text Scanning Patterns: https://www.nngroup.com/articles/text-scanning-patterns-eyetracking/
- CDC Clear Communication Index: https://www.cdc.gov/ccindex/index.html
- Digital.gov Plain Language guides: https://digital.gov/guides/plain-language/ and https://digital.gov/guides/plain-language/writing
- Eltorai et al. 2014, Arch Trauma Res 3(2):e18161: https://pmc.ncbi.nlm.nih.gov/articles/PMC4139691/
- Mayer 2005, Cambridge Handbook ch. 12: https://www.cambridge.org/core/books/abs/cambridge-handbook-of-multimedia-learning/principles-for-reducing-extraneous-processing-in-multimedia-learning-coherence-signaling-redundancy-spatial-contiguity-and-temporal-contiguity-principles/C98AB3A6CE760DD63C048936EA0B3B44
- Mayer & Pilegard 2014, Cambridge Handbook ch. 13: https://www.cambridge.org/core/services/aop-cambridge-core/content/view/DD24C2F48B9B1277CE59F78276110258
- Seductive details (Rey 2012; Sundararajan & Adesope 2020), summary: https://inspire.acu.edu.au/articles/seductive-details
- web.dev, Replace animated GIFs with video: https://web.dev/articles/replace-gifs-with-videos
- Chrome Lighthouse, third-party facades: https://developer.chrome.com/docs/lighthouse/performance/third-party-facades
- YouTube Help, privacy-enhanced mode: https://support.google.com/youtube/answer/171780
- WCAG 2.2 SC 2.2.2: https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html
- WCAG 2.2 SC 2.3.1: https://www.w3.org/WAI/WCAG22/Understanding/three-flashes-or-below-threshold.html
- WCAG 2.2 SC 2.3.3: https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html
- MDN, prefers-reduced-motion: https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion
- Villar, Callegaro & Yang 2013, SSCR 31(6):744-762: https://openaccess.city.ac.uk/id/eprint/14427/
