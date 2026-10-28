# 15a. How newsrooms hold attention in scroll-driven articles

Queen: a-newsrooms · 2026-10-28 · Raw excerpts: `raw/notes.md`

Question: how do NYT, Guardian, The Pudding, Reuters Graphics, WaPo, BBC, Bloomberg, Vox and
ProPublica capture and keep attention in scroll-driven pieces (layout, evidence, skimmability,
hooks), and what should Relish's mini-articles copy or avoid?

## Summary

- **Most readers do not finish.** In Chartbeat data the median reader stops about halfway down (Slate)
  or around 60% (all Chartbeat sites). About 38% bounce, and shares do not track depth. So the
  payoff has to come early. [1][2]
- **Readers who stay do scroll, and they will read long pieces on phones.** Two-thirds of engaged
  time is spent below the fold (86% on Slate). On phones, articles of 1,000+ words got about twice
  the engaged time of short ones (123 s vs 57 s). [1][3]
- **Attention still piles up at the top.** In NN/g eyetracking, 57% of viewing time was above the
  fold and 74% in the first two screens. The top two screens have to carry the main point. [4]
- **Visuals and animated transitions raise reader-rated engagement a little.** Whether the reader
  scrolls or clicks to advance makes no reliable difference. In McKenna et al. (N=240), novelty is
  a confound and the effects are small. [5]
- **Scrollytelling beats plain text on engagement and cognitive load, not on comprehension.** In
  Méndez & Such (N=454) it matched the other formats on accuracy. [6]
- **Practitioners are retreating from heavy interactivity.** NYT's Archie Tse gave a talk called
  "Why We Are Doing Fewer Interactives". The Pudding says to keep a piece scroll-driven only when
  the transitions carry meaning, and otherwise to stack static graphics. [7][8]
- **Scrolljacking and extra motion hurt.** Most of NN/g's participants were disoriented, and it is
  worse on mobile. WCAG 2.3.3 asks that motion beyond the user's own scrolling can be turned off,
  because of vestibular disorders. [9][10]
- **Measured body text is 15-20px, not 24-30px.** Pages measured at 960px use serif text faces with
  line-height 1.4-1.7 and 550-660px columns. Newer pages (Reuters, ProPublica) are near 20px. [M]

## Findings

| Pattern | Evidence | Source URL | Strength |
|---|---|---|---|
| Early drop-off: half of readers gone by mid-article | Slate median ~50% depth, ~25% past 1,600 of ~2,000px; cross-site median ~60%; ~38% bounce | https://www.slate.com/articles/technology/technology/2013/06/how_people_read_online_why_you_won_t_finish_this_article.html | moderate (one vendor, 2013, scroll not reading) |
| Sharing ≠ reading | Weak correlation between tweets and scroll depth | same as above | moderate |
| Below-fold time is substantial | ~2/3 of engaged time below fold; Slate 86%. Chartbeat: ask *where* people leave | https://chartbeat.com/resources/press/do-people-really-read-the-scoop-on-the-chartbeats-feature-in-slate/ | moderate |
| Long-form survives on mobile | 117M interactions, 74,840 articles, 30 sites: 1,000+ words = 123 s vs 57 s | https://www.pewresearch.org/journalism/2016/05/05/long-form-reading-shows-signs-of-life-in-our-mobile-news-world/ | strong (large observational) |
| Top-of-page attention concentration | 57% of viewing above fold; 74% first two screens (2018, 120 people) | https://www.nngroup.com/articles/scrolling-and-attention/ | strong (eyetracking, desktop only) |
| Headers + bold text aid scanning | NN/g recommendation from same study | same as above | moderate (expert guidance) |
| Avoid false floors | Signal more content below (cut-off content) | same as above | moderate |
| Visuals > text-only on engagement | N=240, p<.001, "effects are small" | https://users.cs.utah.edu/~miriah/publications/narrative-flow.pdf | moderate |
| Animated transitions > static | p<.001 on engagement; novelty confound acknowledged | same as above | moderate |
| Scroll vs click (scroller vs stepper) | No significant difference; small studies leaned scroller (8/10; SUS 80 vs 76) | same as above | moderate (null result) |
| Scrollytelling vs text: engagement up, comprehension equal | N=454, privacy-policy content | https://arxiv.org/abs/2603.04367 | moderate (abstract only, non-news domain) |
| Scroll-driven only if transitions are meaningful; otherwise stack | Pudding practitioner guide | https://pudding.cool/process/responsive-scrollytelling/ | anecdotal (expert practice) |
| Mobile-first; no `vh`; no hover; few steps | Same guide | same as above | anecdotal (expert practice) |
| Static often beats interactive | Tse talk title "Why We Are Doing Fewer Interactives"; tweets from Malofiej 2016 | https://www.niemanlab.org/2016/03/at-the-malofiej-infographics-world-summit-the-best-form-of-storytelling-is-often-static/ | weak (talk known only via tweets) |
| "Only 10-15% of readers click interactives" | No primary source found | UNRESOLVED | — |
| Scrolljacking disorients and frustrates | Most NN/g participants mildly disoriented; worse on mobile; "more user pain than benefits" | https://www.nngroup.com/articles/scrolljacking-101/ | moderate (qualitative usability) |
| Motion must be optional | WCAG 2.3.3: parallax and extra scroll motion should be possible to switch off; `prefers-reduced-motion` | https://www.w3.org/WAI/WCAG21/Understanding/animation-from-interactions.html | strong (standard) |
| Top summary may increase full reading | Aftonbladet saw more time spent with AI summaries at top | https://www.niemanlab.org/reading/swedish-daily-aftonbladet-says-people-spend-more-time-reading-articles-with-ai-generated-summaries/ | anecdotal (no method) |
| Audience format preference varies by country | Norway/Germany/UK pro-reading; India/Mexico/Philippines pro-watching (DNR 2025) | https://niemanlab.org/2025/06/for-the-first-time-social-media-overtakes-tv-as-americans-top-news-source | moderate (secondary coverage of DNR) |
| Anecdotal lead → nut graf works; in narrative, delay it | Scanlan: "a precision instrument"; Branch: longer pieces need it less; DeGregory delays it after a suspense beat | https://niemanstoryboard.org/stories/nut-grafs-overused-misused-or-merely-misunderstood/ | anecdotal (craft) |
| Withheld outcome / foreshadowing keeps readers going | "Snow Fall" delays the avalanche outcome; transitions widen the frame | same as above | anecdotal (craft) |
| Body type actually used | Pudding 16/27px, Snow Fall 15/22px, Guardian 17/24px, Reuters 20/30px, ProPublica 20/32px; 550-660px columns; ~55-100 CPL | measured, see `raw/notes.md` §1 | moderate (direct measurement, one 960px breakpoint, 5 pages) |
| Dek under headline | ProPublica uses a one-sentence dek (standfirst) | https://www.propublica.org/article/california-raw-milk-regulation-emily-marris-moonlight-ridge-farm | anecdotal (one page) |

## What to apply to Relish articles

1. **Put the point in the first two screens.** Use a one-sentence dek under the title, then a
   2-4 bullet "short version" before the first scroll step. Attention concentrates at the top, half
   of readers leave by mid-page, and the Aftonbladet report (anecdotal) suggests a summary does not
   cut reading. [1][4][11]
2. **Body text 19-21px on desktop, about 18px on phone, line-height 1.5-1.6, column 34-40em
   (~60-75 characters per line).** This matches Reuters and ProPublica. It does not match the brief's
   guess of 24-30px, which no measured outlet uses. Reserve 24-32px for one pull line per step or a
   stat callout, not for paragraphs. [M]
3. **One idea per scroll step.** Each step holds 1-3 sentences in a card over the art. The art dims
   or blurs behind the card so the text keeps contrast. Keep each "scrolly" stretch short (about 3-6
   steps), then return to normal prose. That follows Pudding's "few steps", NN/g's advice to keep
   sequences short, and McKenna's finding that how the reader advances barely matters. [5][8][9]
4. **Use motion only when the change itself carries the meaning.** Examples: a plate filling up, a
   nutrient bar shifting, a map region lighting up. Animated transitions earn their engagement bump
   only there. Everywhere else, use a stacked static figure. [5][7][8]
5. **Never take over native scroll.** No snap-jacking, no horizontal hijacks, no `vh` heights on
   mobile (use `window.innerHeight`), and no hover-only annotations. Use fixed labels that appear
   when a step enters the viewport instead. [8][9]
6. **Respect `prefers-reduced-motion`.** Turn off parallax, sliding and fades, and give the
   reduced-motion version a fully stacked, readable layout. [10]
7. **Open on a moment or a person.** For example, a lunchbox at 7:40 am, or Diya's own week.
   Follow with a short nut graf (1-2 sentences on why this matters to you) by step 2 or 3. In longer
   narrative pieces, delay or imply the nut graf and withhold the payoff to a later step. [12]
8. **Use subheads that read as answers or open questions.** Make them scannable, bold the key
   sentence once per section, and avoid false floors (let the next card peek in). [4]
9. **Make the end worth reaching.** Most readers never get there, so put the one action ("try this
   swap tonight") near the top and repeat it at the end. Treat the end blocks (Diya, community) as a
   bonus for the committed reader, not as the place for the main payoff. [1]
10. **Measure where people leave, not whether they finish.** If analytics arrive, log which step
    each reader reached (per-step reach), not just average time. [2]
11. **Make text the primary layer.** For India-leaning readers who prefer watching, a short muted
    clip can sit in a step as art. Every claim still has to live in the text. [13] (Inference;
    test it.)

## What to avoid

- Body text at 24-30px for running prose. It cuts characters per line to about 30-40 on desktop and
  makes the page very long. No measured outlet does it.
- Scrolljacking, scroll-snap that fights flick scrolling, horizontal scroll sections, and text you
  must read while it moves. [9]
- Parallax or decorative motion with no reduced-motion fallback. [10]
- Interactives that hide key content behind clicks, hovers or toggles. Static is often better. [7][8]
- Long scrolly runs (10+ steps) on mobile. [8]
- Saving the main takeaway for the bottom, or trusting share counts as a proxy for reading. [1]
- Heavy-handed nut grafs that break a narrative opening; also the opposite failure, a cold anecdote
  with no "why this matters" by the third step. [12]
- Citing the "10-15% of readers interact" stat. It is UNRESOLVED.

## Sources

1. Manjoo F. (data: Chartbeat/J. Schwartz), "You Won't Finish This Article," Slate, 2013. https://www.slate.com/articles/technology/technology/2013/06/how_people_read_online_why_you_won_t_finish_this_article.html (scroll depth, bounce, below-fold time, sharing vs depth)
2. Chartbeat, "Do people really read? The scoop on Chartbeat's feature in Slate." https://chartbeat.com/resources/press/do-people-really-read-the-scoop-on-the-chartbeats-feature-in-slate/ (focus on where readers leave)
3. Pew Research Center, "Long-Form Reading Shows Signs of Life in Our Mobile News World," 2016. https://www.pewresearch.org/journalism/2016/05/05/long-form-reading-shows-signs-of-life-in-our-mobile-news-world/ (mobile engaged time, long vs short)
4. Nielsen Norman Group, "Scrolling and Attention" (2018 eyetracking). https://www.nngroup.com/articles/scrolling-and-attention/ (attention above fold, headers/bold, false floors)
5. McKenna S., Henry Riche N., Lee B., Boy J., Meyer M., "Visual Narrative Flow," Computer Graphics Forum 36(3), 2017. https://users.cs.utah.edu/~miriah/publications/narrative-flow.pdf (stepper vs scroller, animation, N=240)
6. Méndez G.G., Such J., "Scrollytelling as an Alternative Format for Privacy Policies," arXiv 2603.04367, 2026. https://arxiv.org/abs/2603.04367 (engagement and cognitive load vs comprehension, N=454; abstract only)
7. Owen L.H., "At the Malofiej Infographics World Summit, 'the best form of storytelling is often static'," Nieman Lab, 2016. https://www.niemanlab.org/2016/03/at-the-malofiej-infographics-world-summit-the-best-form-of-storytelling-is-often-static/ (Tse's "fewer interactives" talk)
8. Goldenberg R., "Responsive scrollytelling best practices," The Pudding, 2017. https://pudding.cool/process/responsive-scrollytelling/ (mobile-first, meaningful transitions, no vh, no hover, few steps)
9. Nielsen Norman Group, "Scrolljacking 101." https://www.nngroup.com/articles/scrolljacking-101/ (disorientation, worse on mobile)
10. W3C, Understanding WCAG 2.1 SC 2.3.3 Animation from Interactions. https://www.w3.org/WAI/WCAG21/Understanding/animation-from-interactions.html (vestibular risk, prefers-reduced-motion)
11. Nieman Lab, "Swedish daily Aftonbladet says people spend more time reading articles with AI-generated summaries," 2023. https://www.niemanlab.org/reading/swedish-daily-aftonbladet-says-people-spend-more-time-reading-articles-with-ai-generated-summaries/ (top summaries, anecdotal)
12. Scanlan C., "Nut grafs: Overused, misused — or merely misunderstood?", Nieman Storyboard. https://niemanstoryboard.org/stories/nut-grafs-overused-misused-or-merely-misunderstood/ (nut graf craft, delayed nut graf, withheld outcomes)
13. Nieman Lab, coverage of Reuters Institute Digital News Report 2025. https://niemanlab.org/2025/06/for-the-first-time-social-media-overtakes-tv-as-americans-top-news-source (text vs video preference by country)
- [M] Direct measurement in Chrome, 2026-10-28, five pages at 960 CSS px: Pudding https://pudding.cool/2017/05/song-repetition/ · NYT https://www.nytimes.com/projects/2012/snow-fall/index.html · Guardian https://www.theguardian.com/news/ng-interactive/2026/oct/27/would-you-pay-to-have-the-best-baby-liberal-eugenics-and-the-troubling-quest-for-human-perfection · Reuters https://www.reuters.com/graphics/DIVERSITY-REPORT/2024/xmpjbgdrapr/ · ProPublica https://www.propublica.org/article/california-raw-milk-regulation-emily-marris-moonlight-ridge-farm

**UNRESOLVED:** type sizes at phone width; WaPo, BBC Shorthand, Bloomberg and Vox measurements;
controlled evidence on key-points boxes, progress bars or bolded leads; NYT/Pudding completion-rate
post-mortems; the Tse "10-15%" figure; Seyser & Zeiller 2018 as evidence of effect (it is a
content analysis).
