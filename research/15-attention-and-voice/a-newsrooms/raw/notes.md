# Raw notes: newsroom attention patterns (queen a-newsrooms, 2026-10-28)

All excerpts below were fetched in this session. Quotes are under 15 words. Paraphrase otherwise.

## 1. Measured body type on real pages (Chrome, computed styles)

Method: in a Chrome tab (window.innerWidth = 960 CSS px, i.e. a small-desktop / large-tablet
breakpoint, NOT phone), took every `<p>` with >200 characters, read `getComputedStyle` font-size,
line-height, family and rendered width, and estimated characters per line as width / mean glyph
width of the paragraph's first 300 characters (canvas measureText). CPL is rounded to 5 and is an
estimate. Only one breakpoint was measured; phone sizes are UNRESOLVED.

| Page | Body size / line-height | Family | Column width | ~CPL |
|---|---|---|---|---|
| Pudding, "Are Pop Lyrics Getting More Repetitive?" (2017) https://pudding.cool/2017/05/song-repetition/ | 16px / 27.2px (1.7) | Publico Text Web | 640px | ~90 |
| NYT "Snow Fall" (2012) https://www.nytimes.com/projects/2012/snow-fall/index.html | 15px / 22px (1.47) | Georgia | 646px | ~95-100 |
| Guardian long read ng-interactive (2026-10-27) https://www.theguardian.com/news/ng-interactive/2026/oct/27/would-you-pay-to-have-the-best-baby-liberal-eugenics-and-the-troubling-quest-for-human-perfection | 17px / 23.8px (1.4) | GuardianTextEgyptian | 620px | ~75-80 |
| Reuters Graphics, Diversity Report 2024 https://www.reuters.com/graphics/DIVERSITY-REPORT/2024/xmpjbgdrapr/ | 19.94px / 29.9px (1.5) | FreightText | 660px | ~80-85 |
| ProPublica feature (raw milk, 2026) https://www.propublica.org/article/california-raw-milk-regulation-emily-marris-moonlight-ridge-farm | 20px / 32px (1.6) | Tiempos Text | 550px | ~55-60 |

Observation: none of these use 24-30px body text. Serif text faces, 15-20px, line-height 1.4-1.7,
columns 550-660px. The trend in the newer pages (Reuters, ProPublica) is toward ~20px.
Not measured (attempted, failed): Washington Post (graphics index 404), BBC Shorthand (/news/extra
index had no links to extract), Bloomberg, Vox, recent NYT interactives (paywall). UNRESOLVED.

Also seen on the ProPublica page: an `h2.p-custom-opener__dek` dek (one-sentence standfirst under
the headline) and a credits aside "Design and development by ...".

## 2. Slate / Chartbeat 2013: "You Won't Finish This Article"
URL: https://www.slate.com/articles/technology/technology/2013/06/how_people_read_online_why_you_won_t_finish_this_article.html
- Data: Chartbeat, analysed by data scientist Josh Schwartz for Farhad Manjoo.
- ~38% of visitors bounce (spend no engaged time).
- On Slate, median reader scrolls to ~50% of a ~2,000px article; ~25% pass the 1,600px mark;
  ~5% of engaged readers never scroll.
- Across Chartbeat sites: median ~60% depth; ~10% of engaged readers never scroll.
- Tweets vs scroll depth: very weak relationship; heavily shared is not deeply read.
- Two-thirds of engaged time across Chartbeat sites is below the fold; Slate 86.2%.
- Schwartz on Slate's below-fold figure: "That's notably good."

## 3. Chartbeat's own response
URL: https://chartbeat.com/resources/press/do-people-really-read-the-scoop-on-the-chartbeats-feature-in-slate/
- Reframes: the useful question is where on the page readers leave, because that suggests why.
- ~86% of Slate engaged time happens below the fold; argues top-of-page is not the only valuable spot.

## 4. Pew Research Center 2016, "Long-Form Reading Shows Signs of Life in Our Mobile News World"
URL: https://www.pewresearch.org/journalism/2016/05/05/long-form-reading-shows-signs-of-life-in-our-mobile-news-world/
(read via Chrome; WebFetch got 403)
- 117 million anonymized cellphone interactions, 74,840 articles, 30 news sites, Sept 2015 (Parse.ly data).
- Long-form (1,000+ words) engaged time averages ~2x short-form: 123 s vs 57 s.
- Gap holds across time of day and referral pathway. (Search summary, not re-read in full: internal
  links give most engaged time, social least; long and short get similar visitor counts.)

## 5. McKenna, Henry Riche, Lee, Boy, Meyer 2017, "Visual Narrative Flow" (EuroVis / CGF 36(3))
URL: https://users.cs.utah.edu/~miriah/publications/narrative-flow.pdf (full text extracted locally)
- Seven "flow-factors" from 80 web stories: navigation input, level of control, navigation progress,
  story layout, role of visualization, story progression, navigation feedback.
- Exploratory study 1: 3 preferred stepper, 5 preferred scroller.
- Study 2: SUS usability stepper 76 vs scroller 80; 8 of 10 preferred scroller (2 weakly).
- Crowdsourced N=240: visual conditions > text-only on engagement (p<.001), "effects are small".
- Animated transitions > static visuals on engagement (p<.001).
- Stepper vs scroller: no significant engagement difference (stepper slightly higher on average).
- Novelty caveat: scroll animations felt engaging "though this could be an effect of novelty".
- Stepper and scroller preferred over other conditions, but many participants had no preference.

## 6. Méndez & Such 2026, "Scrollytelling as an Alternative Format for Privacy Policies" (arXiv 2603.04367)
URL: https://arxiv.org/abs/2603.04367 (abstract only)
- Online N=454; scrollytelling vs full text, two nutrition-label variants, a standalone interactive viz.
- Scrollytelling: higher engagement, lower cognitive load, higher perceived clarity than text.
- Comprehension accuracy: matched the other formats (one label variant slightly better).
- Trust/understanding changes small and inconclusive.
Seyser & Zeiller 2018 (IEEE IV) is a content analysis of infographic types in scrollytelling, not
an engagement study; not read in full. UNRESOLVED as evidence of effect.

## 7. The Pudding, "Responsive scrollytelling best practices" (Russell Goldenberg, 2017)
URL: https://pudding.cool/process/responsive-scrollytelling/
- Plan for mobile from the start; desktop as enhancement.
- Keep scroll-driven only when transitions are meaningful: "if the transitions are truly meaningful."
- Otherwise stack charts (standalone steps, heavy animation, tight deadline).
- Avoid steppers and swipe/tap that override default scrolling.
- Do not use `vh` units on mobile (navbar resizing); compute from window.innerHeight on load/resize.
- Avoid hover interactions (fire accidentally while scrolling); use fixed annotations instead.
- Keep it to a few steps; mobile readers tire faster.

## 8. NN/g, "Scrolljacking 101"
URL: https://www.nngroup.com/articles/scrolljacking-101/
- "The majority of our study participants were at least mildly disoriented by scrolljacking."
- Worse when long, when direction changes, when text must be read while scrolling; worse on mobile.
- Verdict: "Scrolljacking leads to more user pain than benefits."
- If used: short, below the fold, desktop, keep nav visible, no critical text inside.

## 9. NN/g, "Scrolling and Attention" (2018 eyetracking)
URL: https://www.nngroup.com/articles/scrolling-and-attention/
- 120 participants, 130,000+ fixations, 1920x1080.
- 57% of viewing time above the fold (was 80% in 2010); 74% in first two screenfuls; 81% first three.
- Recommendations: put priority content at the top; consistent headers and bold text for spotting;
  avoid false floors (signal there is more below).

## 10. Nieman Lab 2016, Malofiej summit (Laura Hazard Owen)
URL: https://www.niemanlab.org/2016/03/at-the-malofiej-infographics-world-summit-the-best-form-of-storytelling-is-often-static/
(read via Chrome)
- NYT's Archie Tse talk: "Why We Are Doing Fewer Interactives."
- Tweeted paraphrase (Alberto Cairo): best dataviz storytelling "is often static".
- Tweeted (Juuso Koponen): redesign a graphic "at least 2 or 3 times" for desktop and mobile.
- The widely repeated claim that only ~10-15% of NYT readers click interactive controls: could not
  find a primary source (vis4.net "In defense of interactive graphics" returned 404). UNRESOLVED.

## 11. Nieman Lab 2023, Aftonbladet AI summaries
URL: https://www.niemanlab.org/reading/swedish-daily-aftonbladet-says-people-spend-more-time-reading-articles-with-ai-generated-summaries/
- Aftonbladet reported more time spent on articles with top-of-article summaries.
- Deputy editor Martin Schori: readers with an upfront overview more likely to read the whole text.
- Newsroom report, no published method. Anecdotal.

## 12. Nieman Lab 2025 coverage of Reuters Institute Digital News Report 2025
URL: https://niemanlab.org/2025/06/for-the-first-time-social-media-overtakes-tv-as-americans-top-news-source
- Text vs video preference varies by country and wealth: Norway, Germany, UK more pro-reading;
  India, Mexico, Philippines more pro-watching. Global preference shifting toward video.
- Relevance: Relish's South Asian-first audience may skew toward watching. (Inference.)
- Exact DNR percentages not read from the primary report. UNRESOLVED.

## 13. W3C WCAG 2.1 Understanding SC 2.3.3 Animation from Interactions (AAA)
URL: https://www.w3.org/WAI/WCAG21/Understanding/animation-from-interactions.html
- Vestibular disorders: motion can cause "dizziness, nausea and headaches."
- User scrolling is essential motion; extra motion (parallax, sliding decoration) should be optional.
- Techniques: `prefers-reduced-motion` media query (C39), script check (SCR40).

## 14. Nieman Storyboard, "Nut grafs: Overused, misused — or merely misunderstood?" (Chip Scanlan)
URL: https://niemanstoryboard.org/stories/nut-grafs-overused-misused-or-merely-misunderstood/
- Nut graf: after a short lead, widens to context and says why it matters; lets busy readers decide.
- Can work as "a precision instrument" after an anecdotal lead (Scanlan).
- In narrative, a heavy-handed nut graf breaks immersion; John Branch: it signals distrust of the reader.
- Alternatives: delayed/implied nut graf after a suspense beat (Lane DeGregory), transitions that
  widen the frame (Branch's "Snow Fall"), withholding the outcome to keep suspense.
- Branch: the longer the piece, the less it needs an explicit nut graf.

## Not verified / UNRESOLVED
- Phone-width type sizes at any outlet.
- WaPo, BBC Shorthand, Bloomberg, Vox measurements.
- Any controlled study on "key points" boxes, progress bars, or bolded leads raising completion.
- NYT/Pudding internal post-mortem numbers on what share of readers finish scrollytelling pieces.
- The 10-15% "readers who interact" figure attributed to Archie Tse.
