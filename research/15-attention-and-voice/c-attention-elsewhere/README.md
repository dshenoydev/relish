# 15c: How attention-dependent media (outside news) capture and hold attention, and what Relish may borrow

Queen c, 2026-10-28. Raw fetch log with quotes and failures: `raw/notes.md`. Every row below was
fetched and read, or is marked metadata-only or UNRESOLVED. No Wansink, Tian 2018 or Storhaug 2017.

## Summary
- **The opening has to keep the promise of the title.** YouTube's own retention help treats the first
  30 seconds as the key test, and says a strong intro means it "matched the title and thumbnail". The
  fix it recommends is to make the title more accurate, not more extreme. That is an honest hook, and
  we can use it.
- **Put the best material early.** YouTube advises moving compelling content earlier, because the
  audience shrinks as a video goes on. The leaked MrBeast memo (provenance unconfirmed) gives the first
  minute its own job. For an article, that means the useful answer goes near the top, not behind a
  slow build-up.
- **Lead with the point and why it matters.** Smart Brevity (Axios) structures writing around "what
  this is and why you should care", with labelled sections. This is a practitioner method. Its
  attention statistics are vendor marketing, so we don't cite them.
- **Retrieval practice has the strongest evidence here.** Testing beat restudying at 2 days and
  1 week (Roediger & Karpicke 2006), even though restudy made students feel more confident. One
  low-stakes recall question per article has real support.
- **Microlearning (bite-size lessons) looks positive, but the evidence is soft.** A 40-study systematic
  review found positive associations and called earlier results "scattered and mixed", with no pooled
  effect size. Short is fine; don't oversell it.
- **The curiosity gap (Loewenstein 1994) is a sound theory, but use it honestly.** A question the next
  scroll answers is fine; a question the article never answers is clickbait. "Open loops are
  remembered better" (Zeigarnik) failed a 2025 meta-analysis. Only the tendency to resume unfinished
  tasks (Ovsiankina) held up.
- **Stories help, but in print the effect is small.** The Shen, Sheer & Li meta-analysis (25 studies)
  found r = .063 overall, significant for audio and video but not print, and for prevention behaviours
  but not cessation. A story should carry the evidence, not replace it.
- **Some techniques are off-limits.** The FTC's 2022 dark-patterns report and the Center for Humane
  Technology's account of persuasive design (infinite scroll, red-dot notifications, loot-box-style
  rewards) are the line we don't cross. Duolingo's own blog shows streaks measurably drive return
  visits. That is exactly the compulsion lever Relish bans.

## Findings
| Technique | Where it's used | Evidence | Source URL | Strength | OK for Relish? |
|---|---|---|---|---|---|
| Opening that keeps the title's promise (first 30 s) | YouTube | Intro retention is high when the opening matches the title and thumbnail; fix the title, then experiment with the opening | https://support.google.com/youtube/answer/9314415 | Platform documentation, descriptive | **yes** |
| Front-load the best material | YouTube | "Move compelling content earlier"; the audience usually shrinks over a video | https://support.google.com/youtube/answer/9314415 | Platform documentation | **yes** |
| Retention curve reading (dips = leaving, spikes = rewatching or confusion) | YouTube Studio | Spikes can signal confusion as well as interest | https://support.google.com/youtube/answer/9314415 | Platform documentation | **adapt** (scroll-depth analytics only, privacy-light, never tuned to maximise time on page) |
| First minute as the make-or-break segment; a timed "wow" set piece | MrBeast production memo (leaked) | Losing 21M of 60M in minute one "considered a reasonably good result"; CTR "dictates what we do" | https://simonwillison.net/2024/Sep/15/how-to-succeed-in-mrbeast-production/ | Leaked craft document, unverified provenance | **adapt** (strong opening yes; CTR-first concept design and spectacle no) |
| Point first + "why it matters" + labelled sections | Axios Smart Brevity | Four principles; lead with what this is and why the reader should care | https://www.smartbrevity.com/ | Practitioner method; its stats are vendor claims | **yes** (format only; don't cite its stats) |
| Morning Brew tone, podcast cold opens, Kurzgesagt/Vox explainer structure | Newsletters, podcasts, explainers | UNRESOLVED (not fetched) | UNRESOLVED | none | not assessed |
| Bite-size lessons (~5 min) | Duolingo, microlearning | Duolingo: practice counts "even if it's just for five minutes"; review of 40 studies found positive but "scattered and mixed" results | https://blog.duolingo.com/how-duolingo-streak-builds-habit/ ; https://pmc.ncbi.nlm.nih.gov/articles/PMC11774797/ | Company blog; narrative systematic review | **yes** |
| Retrieval practice / testing effect | Textbooks, learning apps | Testing > restudy at 2 d and 1 wk; restudy only wins at 5 min | https://doi.org/10.1111/j.1467-9280.2006.01693.x | High | **yes** (one ungraded recall question; no scores, no leaderboards) |
| Curiosity / information gap | Games, headlines, explainers | Theory that curiosity follows a noticed gap in knowledge. Paper confirmed; abstract wording UNRESOLVED | https://doi.org/10.1037/0033-2909.116.1.75 | Influential theory (secondary wording) | **adapt** (only gaps we close on the same page) |
| Open loops / Zeigarnik ("unfinished = remembered") | Serial TV, cliffhangers, "part 2 tomorrow" | Meta-analysis: no recall advantage; the resumption tendency (Ovsiankina) is general | https://ideas.repec.org/a/pal/palcom/v12y2025i1d10.1057_s41599-025-05000-w.html | Moderate (meta-analysis; numbers paywalled) | **no** as a memory claim; **adapt** for gentle "pick up where you left off" |
| Streaks | Duolingo | Streak animation +1.7% day-7 retention; Streak Freeze +0.38% DAU; 7-day streak "3.6 times more likely" to finish a course | https://blog.duolingo.com/how-duolingo-streak-builds-habit/ | Company-reported A/B tests | **no** (banned in CLAUDE.md) |
| Narrative transportation | Health campaigns, entertainment-education | Green & Brock 2000 confirmed (metadata); results UNRESOLVED here | https://doi.org/10.1037/0022-3514.79.5.701 | Foundational, not read in full | **adapt** |
| Narrative vs didactic health messages | Health communication | 25 studies, N = 9,330, r = .063; audio/video significant, print not; prevention significant, cessation not | https://scholars.hkbu.edu.hk/en/publications/impact-of-narratives-on-persuasion-in-health-communication-a-meta-2/ | Moderate, small effect | **adapt** (a story opens the piece; evidence does the work) |
| Narrative effects on beliefs, attitudes, intentions, behaviour | Health and persuasion research | Braddock & Dillard 2016, Comm Monographs 83(4):446-467 confirmed; 74 studies, r ~.17-.23 seen only second-hand, so UNRESOLVED | https://doi.org/10.1080/03637751.2015.1128555 | Metadata only | **adapt** (don't quote numbers yet) |
| Infinite scroll, red-dot notifications, loot-box rewards | Social apps, games | CHT: infinite scroll keeps people "continuously engaged"; notifications "mimic... signs of danger" | https://www.humanetech.com/youth/persuasive-technology | Advocacy, descriptive | **no** |
| Disguised ads, fake countdown timers, hard-to-cancel, buried terms, data-sharing tricks | E-commerce, subscriptions | FTC staff report "Bringing Dark Patterns to Light" (15 Sep 2022) | https://www.ftc.gov/news-events/news/press-releases/2022/09/ftc-report-shows-rise-sophisticated-dark-patterns-designed-trick-trap-consumers | Regulator (enforcement relevance) | **no** |
| Peer-reviewed short-video retention research | | UNRESOLVED (none fetched) | UNRESOLVED | none | |

## What to apply to Relish articles
1. **A "10-second version" at the top.** Two or three lines: the answer, and why it matters to you
   (Smart Brevity's "what this is and why you should care"). Readers who stop there still leave with
   the point. The goal is a useful piece, not time on page.
2. **Open on a moment, then pay it off fast.** First screen: a concrete scene (a Boston grocery aisle,
   a tiffin at 3 pm). The answer arrives by the second screen. YouTube's rule, made honest: the
   opening matches the headline, and the best material comes early.
3. **Headlines that are exact, not teasing.** Write the headline after the article. If the opening
   doesn't deliver what the headline says, change the headline (YouTube's own fix for weak intros).
4. **A question the next scroll answers.** Use one or two curiosity gaps per article, and close each
   on the same page, ideally within one or two scroll-steps. Never leave one hanging across pages, and
   never "you won't believe".
5. **One micro-quiz per article, near the end.** One ungraded recall question ("Which of these has the
   most iron per serving?"), with the answer and a source shown right away. There is no score, no
   streak and nothing saved. Evidence: the testing effect (Roediger & Karpicke 2006). Put it after the
   content so it reinforces what was read rather than gating it.
6. **Labelled sections a skimmer can use:** "Why it matters", "What the evidence says", "Try this
   week", "Where this breaks down". Readers can skim, and every claim keeps its citation.
7. **Story as the carrier, never the proof.** One real or clearly composite scenario per article,
   labelled as such. Every claim still gets a source. Print narratives showed no significant effect in
   Shen et al., so the story's job is attention and relevance, not persuasion on its own. Prevention
   framing ("add a dal tonight") suits narrative better than cessation framing ("stop eating X").
8. **Short by design.** Aim for a 3-5 minute read per mini-article, consistent with the microlearning
   framing. Don't claim microlearning is proven better.
9. **"Pick up where you left off", gently.** Use a static "next in this shelf" link at the end and
   nothing else. No countdowns, no "part 2 unlocks tomorrow", no push or email nudges tied to reading
   behaviour.
10. **Analytics stay coarse.** Any scroll-depth measurement is used to find confusing sections (YouTube
    reads spikes as possible confusion) and to fix the writing, never to maximise minutes.

## Off-limits
- **Streaks, badges for consecutive days, and loss-framed "don't break the chain" nudges.** Already
  banned. Duolingo's own A/B results show streaks work by making missing a day feel costly. For a
  health audience that slides into all-or-nothing thinking and guilt, which conflicts with Relish's
  lapse ≠ relapse script.
- **Calorie counters and weight graphs.** Already banned. They turn the site into a self-monitoring
  loop, not a library.
- **Infinite scroll and autoplay of the next article.** CHT names infinite scroll as an
  engagement-capture feature. Every Relish page ends; the reader chooses what comes next.
- **Variable or random rewards** (mystery tips, surprise unlocks, loot-box-style reveals). CHT likens
  loot boxes to scratch tickets. A random-reward schedule builds compulsion, not understanding.
- **Notifications or emails designed to pull people back** (red dots, "you haven't visited",
  urgency). CHT describes notifications as mimicking danger signals. The newsletter stays
  human-approved and content-led.
- **FTC dark-pattern categories:** fake countdown timers or scarcity, ads or affiliate content made
  to look like editorial (Relish carries no ads), hard-to-cancel coaching subscriptions or newsletter
  unsubscribes, buried terms, and pre-checked data-sharing defaults.
- **Unclosed curiosity gaps and clickbait headlines.** A headline the article doesn't deliver on, or
  a cliffhanger that only resolves on another page or another day. The Zeigarnik memory claim doesn't
  replicate, so there's no evidential excuse anyway.
- **CTR-first content design** (the MrBeast memo's method: thumbnail and title decide the concept).
  Relish picks topics by readers' needs and evidence, not by clickability.
- **Scored quizzes, leaderboards, or quiz results stored per user.** Retrieval practice works without
  stakes, and scores invite comparison and shame around food.
- **Spectacle that misrepresents the evidence** (dramatic single anecdotes standing in for data). This
  conflicts with the do-not-fabricate rule.

## Sources
- YouTube Help, "Measure key moments for audience retention": https://support.google.com/youtube/answer/9314415 (read)
- Willison S. (2024) on the leaked MrBeast memo: https://simonwillison.net/2024/Sep/15/how-to-succeed-in-mrbeast-production/ (read; the memo's provenance is unconfirmed)
- Smart Brevity (Axios HQ): https://www.smartbrevity.com/ (read; axios.com/smart-brevity returned 403)
- Duolingo blog, "How the Duolingo streak builds habit": https://blog.duolingo.com/how-duolingo-streak-builds-habit/ (read)
- Monib WK, Qazi A, Apong RA (2024). Microlearning beyond boundaries. Heliyon 11(2):e41413. https://pmc.ncbi.nlm.nih.gov/articles/PMC11774797/ (read)
- Roediger HL, Karpicke JD (2006). Test-enhanced learning. Psychol Sci 17(3):249-255. https://doi.org/10.1111/j.1467-9280.2006.01693.x (abstract read via Europe PMC)
- Loewenstein G (1994). The psychology of curiosity. Psychol Bull 116(1):75-98. https://doi.org/10.1037/0033-2909.116.1.75 (metadata only; text UNRESOLVED)
- Ghibellini R, Meier B (2025). Interruption, recall and resumption: a meta-analysis of the Zeigarnik and Ovsiankina effects. Humanit Soc Sci Commun 12. https://ideas.repec.org/a/pal/palcom/v12y2025i1d10.1057_s41599-025-05000-w.html (abstract read)
- Green MC, Brock TC (2000). The role of transportation in the persuasiveness of public narratives. JPSP 79(5):701-721. https://doi.org/10.1037/0022-3514.79.5.701 (metadata only)
- Shen F, Sheer VC, Li R (2015). Impact of narratives on persuasion in health communication: a meta-analysis. J Advertising 44(2):105-113. https://scholars.hkbu.edu.hk/en/publications/impact-of-narratives-on-persuasion-in-health-communication-a-meta-2/ (abstract read)
- Braddock K, Dillard JP (2016). Meta-analytic evidence for the persuasive effect of narratives on beliefs, attitudes, intentions, and behaviors. Commun Monogr 83(4):446-467. https://doi.org/10.1080/03637751.2015.1128555 (metadata only; the brief's DOI 10.1080/03637751.2016.1198976 is wrong)
- FTC (2022). "FTC report shows rise in sophisticated dark patterns designed to trick and trap consumers": https://www.ftc.gov/news-events/news/press-releases/2022/09/ftc-report-shows-rise-sophisticated-dark-patterns-designed-trick-trap-consumers (read)
- Center for Humane Technology, "Persuasive technology": https://www.humanetech.com/youth/persuasive-technology (read)
- UNRESOLVED (not fetched): Morning Brew, podcasts, Kurzgesagt, Vox explainers, peer-reviewed short-video retention studies, Senadheera et al. 2024 microlearning meta-analysis.
