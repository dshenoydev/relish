# W2: What holds attention, what harms, and which public numbers exist

Research unit W2, 2026-12-15. Extends the dark-pattern check in `research/21-landing/raw/novelty-fields.md`; it does not repeat it.

**Short version.** The tactics that hold people longest (autoplay, endless feeds, streaks) mostly buy minutes, not satisfaction. Taking one away cut viewing time without a detectable loss of return visits in the one good experiment we found. What people say helps is control built into the page: a clear end, a choice they made in advance, and a "no" that stays a no. No study we found tests any of this on a nutrition site, so every transfer to Relish is a judgement.

**How to read the tags**

| Tag | Meaning here |
|---|---|
| FULL | The whole document was obtained, and the sections that carry the claim were read. It does not mean every page was read line by line. |
| ABSTRACT | Only the paper's own abstract was read. Numbers come from it. |
| SUMMARY | Only a search tool's digest or someone else's description was read. Do not publish from it. |
| NOT READ | Found, not opened. No claim rests on it. |

**Words used throughout.** *n*: number of people (or things) studied. *CI* (confidence interval): the range the true value plausibly sits in. *p*: how often chance alone would give a result this strong; small is stronger. *RCT* (randomised controlled trial): people are put in groups by lottery, so differences can be blamed on the treatment. *g* or *d*: the size of a difference measured in standard deviations (SD, the usual spread between people); by convention 0.2 is small, 0.5 medium, 0.8 large. *Sense of agency*: feeling that you, not the app, are steering. *Retention*: the share of people who come back by a given day.

**ED-RISK** marks a tactic that is riskier for people with, or recovering from, an eating disorder.

---

## Question 1. Dark patterns

**Answer.** A dark pattern is a screen built so that the easy path is the one the company wants, not the one you want. They are common and they work: in one experiment mild versions more than doubled sign-ups and aggressive ones almost quadrupled them. Regulators now name some attention tactics too, including autoplay and "Not now" buttons that never accept a no.

| Claim | Effect size | n / studies | Source | Read | What it does not show |
|---|---|---|---|---|---|
| Shopping sites use them often | 1,818 instances on 1,254 sites, about 11.1% | about 11,000 sites, 53,000 pages | Mathur et al. 2019, https://arxiv.org/abs/1907.07032 | FULL | Prevalence, not harm. A lower bound: text only, product to checkout pages |
| Scarcity, urgency and social proof dominate | Low-stock messages 632; countdown timers 393; activity messages 313; confirm-shaming 169; hard to cancel 31 | same | same | FULL | Not proof that every message was false; 183 sites were shown to be deceptive |
| The seven families | Sneaking, urgency, misdirection, social proof, scarcity, obstruction, forced action | same | same | FULL | Confirms the list that novelty-fields.md had marked unverified |
| They change decisions | Mild: more than twice as likely to sign up. Aggressive: almost four times | Two large experiments | Luguri and Strahilevitz 2021, https://doi.org/10.1093/jla/laaa006 | ABSTRACT | Exact percentages not seen. One product type |
| Mild ones escape notice | Aggressive patterns caused a backlash, mild ones did not; less educated people were more susceptible to mild ones | same | same | ABSTRACT | Harm after sign-up |
| Which work best | Hidden information, trick questions and obstruction strongest; loaded language and "others are doing it" moderate; "must act now" did nothing | same | same | ABSTRACT | Whether the ranking holds outside a sign-up offer |
| Practitioners recognise the problem | No effect size: a sorting of examples collected by designers | Qualitative | Gray et al. 2018, https://doi.org/10.1145/3173574.3174108 | ABSTRACT | Its five strategy names were not checked in the paper |
| Burying "no" raises "yes" | Removing the opt-out button from the first page raised consent by 22 to 23 percentage points; showing detailed choices there lowered it by 8 to 20 points | n = 40 field experiment; plus 680 UK sites, only 11.8% meeting minimal legal requirements | Nouwens et al. 2020, https://arxiv.org/abs/2001.02479 | FULL | Small, cookie pop-ups only |
| US regulator's list | The appendix includes false activity messages, baseless countdowns, confirm-shaming, preselection, autoplay used "in a manner that is unexpected or harmful", and nagging, described as a "request that doesn't let the user permanently decline" | Staff report, not an experiment | Federal Trade Commission (FTC, the US consumer regulator), September 2022, https://www.ftc.gov/system/files/ftc_gov/pdf/P214800%20Dark%20Patterns%20Report%209.14.2022%20-%20FINAL.pdf | FULL | A staff view, not a law. Also says patterns are stronger in combination and on small screens |
| EU standard | Online platforms may not design interfaces that deceive or manipulate, or "materially distort or impair" free and informed decisions. Guidelines may cover lopsided prominence, asking again after a choice, and making it harder to leave than to join | Law | Digital Services Act, Regulation (EU) 2022/2065, article 25, reprint at https://www.springlex.eu/en/packages/dsa/dsa-regulation/article-25/ | FULL (article) | Applies to online platforms. Relish is probably not one (INFERRED, not legal advice); use it as a standard |
| Regulators now look at attention itself | TikTok preliminarily found in breach for infinite scroll, autoplay, push notifications and its recommender. Its time tools were called "easy to dismiss" | One case | European Commission, 6 February 2026, https://digital-strategy.ec.europa.eu/en/news/commission-preliminarily-finds-tiktoks-addictive-design-breach-digital-services-act | FULL (press notice) | Preliminary. The notice says it does not prejudge the outcome |

### The "never do" list

| Never | One line of evidence |
|---|---|
| Invent or inflate activity ("312 people are reading this", "most people guess that" with no data) | 313 activity messages in Mathur (FULL); on the FTC list (FULL) |
| Use a countdown or "last chance" that is not real | 393 timers in Mathur (FULL); and "must act now" did nothing in Luguri (ABSTRACT), so it costs trust for no gain |
| Shame the "no" button ("No, I don't care about my health") | 169 cases in Mathur (FULL); on the FTC list (FULL). ED-RISK |
| Offer only "Yes" and "Not now" | The FTC calls this nagging (FULL); article 25 names repeated requests (FULL) |
| Make "no" smaller, paler or a page deeper than "yes" | Consent rose 22 to 23 points when "no" was moved off the first page (Nouwens, FULL) |
| Tick a box for the reader | Preselection is on the FTC list (FULL) |
| Make leaving harder than joining (newsletter, active mode, coaching) | Article 25 names it (FULL); 31 "hard to cancel" cases in Mathur (FULL) |
| Hide the price or the catch of coaching until late | Hidden information was among the strongest manipulations (Luguri, ABSTRACT); late ticket fees made people spend about 20% more in a study the FTC report cites (FULL for the report, original NOT READ) |
| Demand an account before reading or playing | Forced registration is on the FTC list (FULL) |
| Start sound, video or the next item unasked | FTC list (FULL); Commission notice (FULL); and the autoplay evidence below |
| Use health fear or body talk to push a click | No direct experiment found. INFERRED. ED-RISK |

**Rule for Relish.** Every ask shows "yes" and "no" at equal size in the same place, and a "no" is remembered and not asked again. No number about other people appears without a source the reader can open. **Confidence: strong** that these patterns steer people; **moderate** that avoiding them helps trust (backlash was found only for aggressive ones).

---

## Question 2. Attention mechanics, one at a time

**Answer.** Autoplay has the best evidence: it adds time and lowers the feeling of control. Streaks raise activity but bend it toward protecting the streak. Reminders raise visits slightly, yet switching all notifications off for a week did not reduce phone use. Infinite scroll is widely blamed, but direct experiments that isolate it are small.

### 2a. Autoplay

Mechanism: the end of an episode is a moment when you must choose. Autoplay makes "continue" happen if you do nothing, so stopping becomes the choice that takes effort. The same principle, defaults win, explains why pension schemes enrol people automatically.

| Claim | Effect size | n | Source | Read | What it does not show |
|---|---|---|---|---|---|
| Turning it off cuts viewing | 21.0 fewer minutes a day (p = 0.003); sessions 17.6 minutes shorter (p = 0.013); 24 more seconds between episodes (p = 0.0009) | 76 US Netflix users, 38 with it off | Schaffner et al. 2025, https://arxiv.org/abs/2412.16040 | FULL | Wellbeing was not measured. Cannot separate watching from background noise |
| **It did not detectably change when they came back** | Time between sessions unchanged (p = 0.697) | same | same | FULL | "No difference found" in a small, short study is not proof of no difference |
| People half want it | 55% planned to turn it back on, 32% to keep it off, 13% unsure | same | same | FULL | Stated plans, not behaviour |
| It lowers felt control | Agency score 4.56 with autoplay, 5.25 with tap-to-play (p < .001) | 20 TikTok users, lab, each tried all versions | Monge Roffarello and De Luca 2026, https://doi.org/10.1145/3772363.3798790 (copy: https://iris.polito.it/retrieve/handle/11583/3008098/981734) | FULL | Small, ages 21 to 28, authors call it preliminary. Tap-to-play was not the favourite version |
| It is the feature most blamed | 87% of mentions of autoplay said "less in control" (32 mentions); playlists 0% (39 mentions) | 120 US YouTube users surveyed | Lukoff et al. 2021, https://arxiv.org/abs/2101.11778 | FULL | Self-report |

**Rule.** Nothing plays, speaks or moves on to the next item by itself. **Confidence: strong** for time, **moderate** for agency, **none** for wellbeing (unmeasured).

### 2b. Infinite scroll

| Claim | Effect size | n | Source | Read | What it does not show |
|---|---|---|---|---|---|
| "Load more" alone helps little | Agency 4.75 against 4.56, not significant (p = .222); but it was the version most people preferred | 20 | Monge Roffarello and De Luca 2026, as above | FULL | Underpowered: a small true effect could be missed |
| Forcing a reaction to each post aids memory, annoys people | Recall significantly better; 53% frustrated; 20% would want it | 30 | Ruiz et al. 2024, https://arxiv.org/abs/2407.18803 | FULL | Friction and pausing are mixed together |
| Shrinking the feed cuts time | 64% less time with a strict cut, 39% less when people chose what to keep; also more self-awareness and more fear of missing out | 138 Facebook users, field experiment | Purohit et al. 2023, https://doi.org/10.1145/3544548.3581187 | FULL | Uneven drop-out: more left the control group. Removes content, not only scrolling |
| Most people stop for outside reasons | Most reasons to leave were about the person's surroundings, not the app | 46, one week | Rixen et al. 2023, https://doi.org/10.1145/3604275 | FULL | Observational |
| Zoning out is common | 42% (18 of 43) agreed at least once that they were using the app without paying attention | 43 people, one month | Baughan et al. 2022, https://doi.org/10.1145/3491102.3501899, and the university's release, https://www.washington.edu/news/2022/05/23/people-enter-a-dissociative-state-when-using-social-media/ | ABSTRACT + release | Not all bad: some found it restful |
| Habitual use feels emptier | Pass-the-time use rated less meaningful | 86,402 app sessions | Lukoff et al. 2018, https://doi.org/10.1145/3191754 | ABSTRACT | Correlation |

**Rule.** Lists are finite, say how many items there are, and grow only when asked. **Confidence: moderate**; the case rests on agency and preference, not on a clean time effect.

### 2c. Variable rewards (not knowing what you will get)

Mechanism proposed: the brain learns from the gap between what it expected and what it got. An unpredictable prize keeps producing that gap, so it never becomes boring. This is how a slot machine works.

| Claim | Effect size | n | Source | Read | What it does not show |
|---|---|---|---|---|---|
| Likes shape posting as rewards shape learning | Posting rhythm fits a reward-learning model; an experiment (n = 176) shows the reward *rate* changes behaviour | Over 1 million posts, over 4,000 people | Lindström et al. 2021, https://doi.org/10.1038/s41467-020-19607-x (PMC7910435) | FULL | Tests how often rewards come, **not** whether unpredictability matters. No wellbeing |
| Reward variability may give digital products addictive potential | No effect size: a theory review that names infinite scroll and recommendations | Review | Clark and Zack 2023, https://doi.org/10.1016/j.addbeh.2023.107626 | ABSTRACT | An argument, not a test on websites. Authors declare gambling-industry links |

**Rule.** Rewards are predictable: say what earns the sticker before play starts. No mystery boxes, no random prizes. **Confidence: weak** on direct evidence; kept because it costs nothing.

### 2d. Streaks (ED-RISK)

Mechanism: a running count turns "I learned something" into "I must not lose my 40 days". Attention moves from the activity to the number. This is the general problem of a measure becoming a target.

| Claim | Effect size | n | Source | Read | What it does not show |
|---|---|---|---|---|---|
| Keeping the count becomes the goal | An intact logged streak raises later activity, a broken one lowers it, even when behaviour was the same; worse if people blame themselves; being able to "repair" it softens the blow | Seven studies | Silverman and Barasch 2023, https://doi.org/10.1093/jcr/ucac029 | ABSTRACT | Long-term wellbeing |
| Removing counters changed what people did | Streaks of 14+ days that passed 100 days: 4.4% with counters, 2.0% the year after. Token days of one contribution: 36% down to 32% | 433,138 GitHub developers; counters removed without warning, May 2016 | Moldon, Strohmaier and Wachs 2021, https://arxiv.org/abs/2006.02371 | FULL | Not randomised. Programmers, not learners |
| Duolingo's easier streak raised visits and lowered goal completion | 14-day retention +3.3%, daily active learners +1%, learners on a streak +10.5%, but fewer reached their daily goal | Not stated | Duolingo blog, 2020, https://blog.duolingo.com/improving-the-streak | FULL | Company claim: no sample size, no CI, relative changes |
| Forgiveness helps visits too | Allowing two streak freezes: +0.38% daily active learners | Not stated | Duolingo blog, 2022, https://blog.duolingo.com/how-duolingo-streak-builds-habit | FULL | Same limits. The post names loss aversion as the mechanism |
| Planned slack beats strictness | Goals with an "emergency reserve" were preferred and raised persistence | Six studies | Sharif and Shu 2017, https://doi.org/10.1509/jmr.15.0231 | ABSTRACT | Not tested in apps here |

**Eating-disorder evidence, stated exactly.** We found no study that tests streaks in people with eating disorders, so the streak risk is INFERRED from evidence on food and calorie tracking:

- Of 105 people with eating disorders, 74.3% had used a calorie-tracking app; of those, 73.1% said it contributed at least somewhat to their disorder and 30% said "very much" (Levinson et al. 2017, https://doi.org/10.1016/j.eatbeh.2017.08.003, FULL). This is memory and self-report, not proof of cause.
- Among 493 students, calorie trackers went with more eating concern and restraint (Simpson and Mazzeo 2017, https://doi.org/10.1016/j.eatbeh.2017.02.002, ABSTRACT; correlation).
- **Against:** in an RCT of 200 *low-risk* women, a month of calorie tracking did not change eating-disorder risk (Hahn et al. 2021, https://doi.org/10.1016/j.jand.2021.06.311, ABSTRACT). That does not cover people at high risk, who are the ones we worry about.

**Rule.** No streaks, no "days in a row", no counter that resets. If progress is shown, it only ever adds up. **Confidence: moderate** that streaks distort behaviour; **INFERRED** that they are worse in eating-disorder recovery.

### 2e. Push notifications and reminders

| Claim | Effect size | n | Source | Read | What it does not show |
|---|---|---|---|---|---|
| Better-worded reminders raise visits a little | +0.5% daily active users, +2% new-user retention over an already tuned system; reusing a message wears it out | Live experiment at Duolingo, millions of reminders a day | Yancey and Settles 2020, https://research.duolingo.com/papers/yancey.kdd20.pdf | FULL | No wellbeing measure. Company study |
| Turning notifications off does not fix overuse | No effect on checking, screen time, control or overuse; checking felt less habitual; fear of missing out rose | RCT, n = 205, one week | Dekker et al. 2024, https://doi.org/10.1080/15213269.2024.2334025 | ABSTRACT | One week only |
| Sending fewer may pay back slowly | Visits fell at first, then recovered and ended slightly up over a very long test | Facebook, size not seen | Analytics at Meta post, https://medium.com/@AnalyticsAtMeta/notifications-why-less-is-more-how-facebook-has-been-increasing-both-user-satisfaction-and-app-9463f7325e7d | SUMMARY | **Lead only.** The site bars AI crawlers, so we did not open it |

**Rule.** No push notifications. Email only when asked for, at a frequency the reader picks, each one useful unopened. **Confidence: moderate** that reminders add little; **INFERRED** for the email design.

### 2f. Social proof

| Claim | Effect size | Source | Read | What it does not show |
|---|---|---|---|---|
| "Others are doing it" moves people moderately | "Moderately effective" among tested patterns | Luguri and Strahilevitz 2021, as above | ABSTRACT | Honest social proof was not separated from false |
| It is a common site for falsehood | 313 activity messages, 12 testimonials of unclear origin | Mathur et al. 2019, as above | FULL | Effect on readers |

We found no study of its effect on wellbeing or regret, and did not run a dedicated search for one. ED-RISK: comparison with other people's eating or bodies; INFERRED.

**Rule.** No counts of people. Show the evidence, not the crowd. **Confidence: moderate.**

### 2g. Loss framing ("you will lose...")

| Claim | Effect size | n | Source | Read | What it does not show |
|---|---|---|---|---|---|
| Taking money away beats giving it, while it lasts | Step goal met on 45% of days with loss framing (95% CI 38 to 52%) against 30% (22 to 37%) in the control group; adjusted difference 16 points (6 to 26, p = 0.001). Gain and lottery versions did not differ significantly from control | RCT, 281 overweight employees, 13 weeks | Patel et al. 2016, https://doi.org/10.7326/M15-1635 (PMC6029433) | FULL | **Not significant after the payments stopped**: 30% of days against 24% in the next 13 weeks (adjusted difference 7 points, -2 to 14, p = 0.110). Real money, one employer |
| Longer trial, heart-risk patients | +492 steps a day with loss-framed money (140 to 844); +538 with a game (186 to 890) | RCT, 1,062, 12 months | Fanaroff et al. 2024, https://doi.org/10.1161/CIRCULATIONAHA.124.069531 (PMC11795842) | ABSTRACT | Older adults at heart risk; designed with support. Does not test wording on a page |

**Rule.** Say what a reader gains. Never threaten loss of progress, health or looks. **Confidence: moderate** that the effect weakens without the incentive; **INFERRED** that it is worse in eating-disorder recovery (ED-RISK).

### 2h. Unfinished tasks: is the Zeigarnik effect real?

The Zeigarnik effect is the claim that we *remember* unfinished tasks better than finished ones. The Ovsiankina effect is the claim that we tend to *go back* to them. They are often confused.

| Claim | Effect size | n / studies | Source | Read | What it does not show |
|---|---|---|---|---|---|
| **The memory effect does not hold up as a general rule** | No memory advantage for unfinished tasks | Meta-analysis | Ghibellini and Meier 2025, https://doi.org/10.1057/s41599-025-05000-w | ABSTRACT | Exact pooled values not seen |
| **The pull to resume does** | A general tendency to resume | same | same | ABSTRACT | That being pulled back feels good |
| Unfinished work follows people home | Correlation .382 between people (17 studies, n = 2,473), .247 within people over time (14 studies, n = 12,129), strongest for rumination (chewing over worries) | Meta-analysis | Wendsche et al. 2026, https://doi.org/10.1080/10615806.2026.2616302 | ABSTRACT | Correlation; jobs, not websites |
| A plan quiets it | Writing a specific plan removed the intrusive thoughts | Several experiments | Masicampo and Baumeister 2011, https://doi.org/10.1037/a0024192 | ABSTRACT | An older lab literature; no replication checked |

**Rule.** Do not build cliff-hangers or "70% complete" bars to pull people back. If someone stops midway, offer a saved place and one line saying what is next. **Confidence: moderate** against citing Zeigarnik; **weak** for the saved-place idea.

---

## Question 3. Stopping cues and natural ends

**Answer.** A stopping cue is anything that makes "am I done?" a real question: the end of a chapter, a full plate, "you're all caught up". Built into the content, or set by the person, such cues cut time and raise the feeling of control; imposed from outside, they irritate and wear off. Whether they help or hurt *long-term* return visits is not settled: the only direct evidence is short.

| Claim | Effect size | n | Source | Read | What it does not show |
|---|---|---|---|---|---|
| Restoring the pause shortens sessions, not the gap until the next visit | Sessions 17.6 minutes shorter; gap unchanged (p = 0.697) | 76 | Schaffner et al. 2025, as above | FULL | Returns after weeks or months |
| Cues inside the app beat outside nags | Filters and "you have exhausted new content" raised agency; dashboards and prompts to close did not | 31 people, 4 weeks; survey of 129 | Zhang et al. 2022, https://doi.org/10.1145/3491102.3517722 | ABSTRACT | Small; return visits |
| Finite lists are welcome, pop-ups are mixed | "You're all caught up" plus lists let people focus; dialog boxes helped those zoning out and annoyed the rest | 43 | Baughan et al. 2022, university release as above | ABSTRACT + release | Effect sizes not seen |
| A pop-up wears off | Effective at first, then quickly lost impact. 13.7% restarted within 5 minutes | 104, 7 days, US and UK Android users | Meinhardt et al. 2026, https://arxiv.org/abs/2607.15818 | FULL | People were paid per response, which may have inflated restarts |
| Limits people choose work | 89% used optional limits; 22 fewer minutes a day (about 16%) over 12 weeks; they would pay $4.20 for three more weeks | About 2,000 US adults | Allcott, Gentzkow and Song 2022, https://doi.org/10.1257/aer.20210867, read through the 2026 brief, https://www.brookings.edu/wp-content/uploads/2026/06/20260602_THP_Song_SocialMedia_Paper.pdf | Paper ABSTRACT; brief FULL (first part) | Wellbeing gain from limits 0.04 SD, not significant |
| Being able to say "no, not now" is the active part | 36% of app openings dismissed; 57% fewer openings after six weeks. In a separate experiment (n = 500) the option to dismiss did most | 280 in the field | Grüning et al. 2023, https://doi.org/10.1073/pnas.2213114120 (PMC9974409) | FULL | Field part had no control group; volunteers who wanted to cut down |
| Letting people switch modes wins | Agency: 5.4 with a switch, 5.0 search-first, 4.1 recommendation-first. Satisfaction: 5.3, 4.8, 4.2. Search-first did **not** reduce time | 46, three weeks | Lukoff et al. 2023, https://arxiv.org/abs/2610.22947 | FULL | Return visits. The paper prints p = 0.14 for one agency comparison it calls significant, probably a misprint |

### Food analogues

| Claim | Finding | Source | Read | What it does not show |
|---|---|---|---|---|
| People treat one unit as the right amount | Larger units led people to take more sweets and pretzels | Geier, Rozin and Doros 2006, https://doi.org/10.1111/j.1467-9280.2006.01738.x | ABSTRACT | Satisfaction |
| Not exactly "one is enough" | Smaller units: people ate less, but more than one unit. The authors call it a segmentation effect | Kerameas et al. 2015, https://doi.org/10.1037/hea0000160 (n = 87 and 42, women) | ABSTRACT | Men; daily life |
| A break between portions works by making you decide | Partitions cut consumption, but only for people *trying* to regulate, and the effect fades with habit | Cheema and Soman 2008, https://doi.org/10.1509/jmkr.45.6.665 | ABSTRACT | Reading |
| Small packs can backfire | Small tempting packs can slip "under the radar" and not reduce eating | Coelho do Vale et al. 2008, https://doi.org/10.1086/589564 | ABSTRACT | Reading |
| Interruptions can raise enjoyment | Unwanted breaks made television more enjoyable by interrupting boredom | Nelson, Meyvis and Galak 2009, https://doi.org/10.1086/597030 (six studies) | ABSTRACT | Holds only where enjoyment fades with time |

The shared principle: **a boundary works by handing the decision back**, not by blocking. It stops working when it becomes wallpaper. The small-pack result is the warning: 20 tiny cards can be consumed as mindlessly as a feed.

These food studies are background for *interface* design. Do not turn them into portion advice on the site (ED-RISK). No paper by Brian Wansink is cited. A Cochrane review of portion and package size (Hollands et al. 2015) is left out, because we did not check whether it pools his studies.

**Rule.** Every article, game and list has a visible end that says so in words, before any link onward. Offer at most a few next steps, closed by default. **Confidence: moderate** for agency; **weak** for "does not cost return visits".

---

## Question 4. Self-determination theory and gamification

**Answer.** Self-determination theory says motivation lasts when three needs are met: autonomy (I chose this), competence (I can do this) and relatedness (someone cares). Applied to screens, its best idea is that a product can meet these needs in the moment and still harm them in your life. Game elements give small to medium gains in learning, weaker in stricter studies, and shrink after the game ends.

| Claim | Effect size | n / studies | Source | Read | What it does not show |
|---|---|---|---|---|---|
| A satisfying screen can still be bad for a life | None: a model (METUX, Motivation, Engagement and Thriving in User Experience) that checks needs at each level, from adoption and interface up to life and society | Theory | Peters, Calvo and Ryan 2018, https://doi.org/10.3389/fpsyg.2018.00797 (PMC5985470) | FULL | Not an experiment |
| Gamification helps learning | Knowledge g = .49 (95% CI .30 to .69; 19 studies); motivation g = .36 (.18 to .54; 16); behaviour g = .25 (.04 to .46; 9) | 1,686; 2,246; 951 people | Sailer and Homner 2020, https://doi.org/10.1007/s10648-019-09498-w | ABSTRACT | Only the knowledge result stayed stable in rigorous studies. Story, and competition combined with teamwork, helped behaviour |
| Gains in activity fade | g = 0.42 (0.14 to 0.69); against an active comparison 0.23 (0.05 to 0.41); about 14 weeks after it ends 0.15 (0.07 to 0.23) | 16 studies, 2,407 people | Mazeas et al. 2022, https://doi.org/10.2196/26779 (PMC8767479) | FULL | Walking, not eating or reading |
| **In mental health apps, games went with *more* drop-out** | Drop-out lower with reminders, human contact and **no** gamification. Overall 18.6% by the end, 28.4% at follow-up | 79 trials | Liu et al. 2026, https://doi.org/10.1001/jamapsychiatry.2025.3439 | ABSTRACT | Compares trials, not randomised features: gamified apps may differ in other ways |

Note the tension: this review favours reminders, while question 2e finds they add little. Reminders inside a trial someone joined are not the same as a website calling you back.

**Rule.** Games teach a fact and end. Autonomy: relaxed mode, skip, no account. Competence: say what was learned, not only a score. Relatedness: a real person, offered once. **Confidence: moderate** for learning, **weak** for lasting habits. ED-RISK: never attach points to eating, weight or "good" food choices (INFERRED).

---

## Question 5. Public benchmarks

**Answer.** Most people leave a page within a minute, and most health-app users are gone within two weeks. These are not failures peculiar to Relish, and the denominators differ so much that no row below can be compared directly with another.

| Number | Definition and denominator | Date | Source | Read | Caution |
|---|---|---|---|---|---|
| Leaving is most likely early, then less likely the longer you stay, on 98.5% of pages. On 80% of pages the fitted time scale was 70 seconds or less | 205,873 pages with at least 10,000 visits each. Fitted with a Weibull curve, which describes how the chance of leaving changes with time. The scale is the point by which about 63% have left | 2010 | Liu, White and Dumais, https://www.microsoft.com/en-us/research/wp-content/uploads/2010/10/dwelltime.pdf | FULL | Before smartphones. Excludes the last page of a visit |
| "A little less than a minute" a page; the first 10 seconds decide; enough time to read about a quarter of the text | Average page visit | 11 September 2011; built on the 2010 data | Nielsen Norman Group (a usability firm), https://www.nngroup.com/articles/how-long-do-users-stay-on-web-pages/ | FULL | Not independent of the row above |
| 57% of viewing time on the first screen, 74% in the first two, 81% in three | Share of eye-tracking fixations; 120 people, over 130,000 fixations | 2018 | Nielsen Norman Group, https://www.nngroup.com/articles/scrolling-and-attention/ | FULL | Desktop 1920 x 1080 only. Do not quote for phones |
| Half of readers reach about 1,500 pixels down an article, about 1,000 on a home page; peak view (just over 80%) at about 550 pixels | 25 million sessions across client sites | Undated page | Chartbeat (analytics firm), https://chartbeat.com/resources/research/scroll-behavior-across-the-web/ | FULL | Vendor data; only clients who allow pooling; old enough to be mostly desktop (INFERRED) |
| Day 1: 69.4%. Day 15: 3.9%. **Day 30: 3.3%** (middle half of apps spans 6.2 points) | Median share opening the app, out of people who opened it on day 0. 93 Android mental health apps with 10,000+ installs | 2019 | Baumel et al., https://doi.org/10.2196/14567 (PMC6785720) | FULL | Real-world, not trial users. Peer-support apps 8.9%, but only two of them |
| 43% dropped out (95% CI 29 to 57) | Trial or study participants using apps for long-term illness, 17 studies | 2020 | Meyerowitz-Katz et al., https://doi.org/10.2196/20283 | ABSTRACT | Studies disagree enormously, so the average means little |
| 24.7% dropped out; 38.7% in larger trials | Participants in 70 RCTs of mindfulness apps | 2023 | Linardon 2023, https://doi.org/10.1016/j.brat.2023.104421 | ABSTRACT | Trials keep people better than real life |
| 52% never open the course. Next-year return fell from 38% (first cohort) to 7% (2016-17) | Registrants on Harvard and MIT online courses: 12.67 million registrations, 5.63 million learners, 565 course runs | Start to May 2018 | Reich and Ruipérez-Valiente 2019, https://doi.org/10.1126/science.aav7958 (author copy: https://webs.um.es/jruiperez/papers/journals/2019_Science_MOOCPivot_postprint.pdf) | FULL | Completion percentages are only in a figure our text copy cannot show, so **none is given**. The paper says they did not improve in six years |
| 3.64 billion daily active people, up 3% in a year | Average for September 2026, all Meta apps together. "People" is Meta's estimate; its definition was not read | Third quarter 2026 | Meta press release, https://investor.atmeta.com/investor-news/press-release-details/2026/Meta-Reports-Third-Quarter-2026-Results/default.aspx | FULL (highlights) | Press release, not the audited filing |
| 52.7 million daily and 133.1 million monthly active users (our arithmetic: about 40%) | Daily: unique users who engage with the app or the learning section of the site each calendar day, averaged over three months to 31 December 2025 | Fiscal 2025 | Duolingo annual report, https://www.sec.gov/Archives/edgar/data/1562088/000162828026012494/duol-20251231.htm | **SUMMARY** | Filing sites were walls. Open it by hand before quoting |

**Rule.** Measure two things: did the reader reach the end, and did they say it was useful. Do not set targets for minutes, daily users or days in a row. Put the answer in the first screen. **Confidence: moderate** for "answer first"; the choice of measures is INFERRED.

---

## What contradicts our current design

Checked by reading the code on branch `v2/clean` on 2026-12-15, not by opening the site.

| Where | What it does | Evidence | Suggested change |
|---|---|---|---|
| `src/articles/ArticlePage.jsx`, article end | After the text come, in order: professional-help line, check yourself, takeaway, a mission card (if active mode is on), an "agents can't" block, the coach block, read next, sources. Nothing says "that's the end" | Ends built into content raise agency (Zhang, ABSTRACT; Baughan, release) | Add one plain line where the article ends: "That's the whole article. You can stop here." Put it before any ask |
| `src/play/PlayPage.jsx`, `Finish` | "Play again" is the main filled button; "Back to the arcade" is the pale one. No "done for now" | Lopsided prominence is named in article 25 (FULL) | Equal weight, and a line that closes the round |
| `src/play/PlayPage.jsx`, `Finish` | The coach offer appears after every finished game | Repeated asking is named in article 25 and by the FTC (FULL) | Show once, remember "no thanks" |
| `src/active/NudgeCard.jsx` | Approachable version is headed "Today's little quest"; the card has "Done" but no way to dismiss | A daily frame hints at a daily duty (INFERRED). No "no" is nagging by the FTC's description (FULL) | Drop "Today's"; add "Not for me", remembered |
| `src/atlas/Tour.jsx` | Steps advance by themselves every 5.2 seconds (a pause state exists; reduced-motion users click) | Advancing without a choice is autoplay. Mitigation: it stops at the last step | Wait for a tap by default |
| `src/active/ActivePage.jsx`, weekly meter | "2 of 3 this week" starts again each week | A mild form of a counter that resets. Mitigation: the reader sets the number, missing it costs nothing, and the total only grows | Keep; never add "weeks in a row" |
| `src/play/kit/prizes.js`, `registry.js` | "Shiny" stickers for a harder challenge, with an empty slot left showing | Unfinished sets pull people back (Ghibellini and Meier, ABSTRACT) | Low risk: rules are stated and nothing resets. Keep, but never say "only 3 left" |

**What the evidence supports keeping.** No streaks, leaderboards or accounts in the arcade. "That's enough for this week. Rest counts too." in `src/active/ActivePage.jsx` is the best stopping cue on the site, and it is set by the reader. Next reads are folded shut. Videos load only after a tap. No push-notification code was found by a text search for the browser's notification calls.

**Where the evidence pushes back on us.**

- The belief that games keep people coming is not safe: gains fade (Mazeas, FULL), and gamified trials lost more people (Liu, ABSTRACT).
- Removing every reminder may lower visits slightly. That is a price we choose, not a free win.
- A quiet, finite site can still be overwhelming. Cheema and Soman (ABSTRACT) suggest dividers fade when they all look the same, so vary them and use few.
- novelty-fields.md failed a "Most people guess that" line in `StartFlow.jsx`. That file no longer exists under `src`, and the phrase was not found by text search, so it looks fixed.

## What we could not settle

1. Whether stopping cues change return visits over months. Nothing found beyond short studies.
2. Whether streaks or game rewards harm people with eating disorders. Not found by two database searches.
3. Whether reward *unpredictability*, as opposed to frequency, matters on websites.
4. Exact percentages in Luguri and Strahilevitz, and pooled values in Ghibellini and Meier.
5. Online-course completion rates.
6. A peer-reviewed scroll-depth figure for phones.

## Searches run, including empty ones

| Where | Search | Result |
|---|---|---|
| PubMed (US medical literature index) | "notifications smartphone batching well-being"; "batching smartphone notifications" | 0 and 0 |
| PubMed | "calorie counting fitness tracking app ... MyFitnessPal" (long form) | 0; shorter forms found the papers above |
| PubMed | "infinite scroll OR autoplay OR design friction, social media experiment" | 0 |
| PubMed | "autoplay video children"; "unit bias food"; "partitioned snack consumption" | Off-target |
| PubMed | "Purohit newsfeed Facebook diet" | 0; found by web search |
| PubMed | "streak app adherence habit" | 1, a protocol only |
| PubMed | "gamification eating disorder" | Nothing on harm |
| Crossref (DOI registry) | Hiniker, autoplay and preschool children | Not found |
| OpenAlex (open index of papers) | Retraction flag for 18 of the DOIs here | None flagged; the rest unchecked |
| Web | Topic searches for Baughan, the FTC report, Liu, Allcott, article 25, Duolingo and Meta results, Duolingo streak, design friction, the TikTok finding | Used above |
| Web | Infinite scroll against "load more", randomised, with regret and time | No single study with all outcomes; found the 20-person TikTok study |
| Web | Stopping cue and long-term retention | No experiment found |
| Web | Course completion; the remembered figure "3.13%" | Figure not found in any result, so not used |
| Web | Academic scroll depth | Vendor data only. Also seen as digest, not used: Smartocto, Shorthand |

## Walls

One try each, no workaround.

- **Not retried, already known:** dl.acm.org, academic.oup.com, papers.ssrn.com, nber.org, aeaweb.org, nature.com, link.springer.com, science.org, tandfonline.com, sec.gov, eur-lex.europa.eu.
- **Bot checks:** chicagounbound.uchicago.edu; refubium.fu-berlin.de (Dekker); boris-portal.unibe.ch (Ghibellini and Meier).
- **Refused (403):** investors.duolingo.com; globenewswire.com.
- **Robots file bars Claude's crawler, so not opened:** udspace.udel.edu (both Silverman and Barasch papers), slate.com, newswise.com, medium.com.
- **Known wall reached by a redirect:** dspace.mit.edu, through a hdl.handle.net link. It returned only a landing page, and nothing from it was used.
- **No response or missing:** opus.bibliothek.uni-augsburg.de (Sailer and Homner); amandabaughan.com (404); PMC12631558 returned no article body (Liu 2026).
- **Title only, NOT READ:** Fitz et al. 2019 on batching notifications, https://doi.org/10.1016/j.chb.2019.07.016.
