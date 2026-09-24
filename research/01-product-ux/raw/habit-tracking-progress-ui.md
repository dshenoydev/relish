---
title: Habit, check-in and protocol UI — what helps, what harms, and the bad-week script
queen: 01-product-ux
worker: habit-tracking-progress-ui
date: 2026-09-23
topic_tags: [habits, streaks, self-monitoring, gamification, disordered-eating, implementation-intentions, checklists, coaching-check-ins, printable]
meta_level: meta
relish_relevance: high
confidence: medium
sources_count: 15
---

## Summary (5 sentences max)
Self-monitoring is the single most reliably effective behaviour-change component for diet outcomes, but the strongest evidence is for *adherence to logging*, not for calorie counting per se, and paper diaries work [1][2]. Calorie/fitness tracking apps are associated with disordered-eating symptoms mainly in people already high in restraint, and 73% of a clinical eating-disorder sample said MyFitnessPal contributed to their illness — so a general-audience site should not ship a calorie counter [3][4]. Streaks are a retention mechanic built on loss aversion (Duolingo's streak-freeze cut at-risk churn 21%), and their failure mode is the abstinence-violation / "what-the-hell" effect, in which one miss triggers abandonment; self-compassion after a lapse measurably restores control [5][6][7]. Habits take a median ~59–66 days and up to 335 to form, so weekly, self-chosen, morning-anchored practices with if-then plans (d ≈ 0.65 on goal attainment; smaller for "don't eat X" plans) beat daily binary streaks [8][9][10]. Precision Nutrition's one-habit-every-two-weeks method is the coaching-industry pattern that matches this evidence and maps directly onto Relish's 6-step tracks [11].

## Key findings (bulleted, each with an inline source [n])
- **Self-monitoring works; consistency is the active ingredient.** Burke et al. 2011 (22 studies, 1993–2009): dietary self-monitoring consistently associated with weight loss, more so among those returning logs more often; paper diaries were the most common tool [1]. Berry et al. 2021 meta-analysis (Obesity Reviews): digital self-monitoring of diet/activity significantly supports weight loss; *tailored* interventions outperform generic ones [2].
- **Tracking harms cluster in the vulnerable.** Simpson & Mazzeo 2017 (n=493 undergraduates): current calorie-app users scored higher on disordered-eating attitudes; the association held only among those already high in dietary restraint and eating concern [3]. Levinson et al. 2017 (n=105 with eating disorders): 73% said MyFitnessPal contributed to their disorder; many continued using it while recognising harm [4]. Reviews conclude trackers do not cause EDs in the general population but amplify existing vulnerability — which a nutrition site cannot screen for [3][4].
- **Streaks = loss aversion.** Duolingo reports streak freeze reduced churn by 21% for at-risk users and allowing two freezes raised DAU +0.38%; every element of the streak is A/B-tuned for engagement [5]. The mechanism (fear of losing > joy of extending) is the same one that produces "what-the-hell" abandonment in dieters once a rule is broken (Herman & Polivy; Marlatt's abstinence violation effect) [6].
- **Self-compassion is the antidote to the lapse spiral.** Adams & Leary 2007: a brief self-compassion induction after eating a "forbidden" preload reduced negative affect and helped restrictive eaters regain control of intake; later work links self-compassion after a slip to better weight-management behaviour in subsequent hours and perseverance [7].
- **Habit timelines.** Lally 2010: median 66 days, range 18–254; simple habits (water with breakfast) automate in 20–30 days, complex ones 60–150 [8]. Singh et al. 2024 meta-analysis (Healthcare): medians 59–66 days, means 106–154, range 4–335; self-selected habits and morning timing produce stronger habits [9]. Implication: a 6-step track is a ~3-month arc, not a 6-week one.
- **If-then plans have a large, robust effect.** Gollwitzer & Sheeran 2006 (94 studies, n>8,000): d = 0.65 on goal attainment [10]. Adriaanse et al. 2011 (healthy eating specifically): small-to-medium overall, larger for *adding* (fruit) than for *suppressing* (fat), and negation plans ("if X then I won't eat Y") can backfire [10]. Design implication: bad-week scripts should be phrased as approach plans.
- **Gamification evidence is positive but shallow.** Johnson et al. 2016 (19 studies): 59% positive, 41% mixed, mostly moderate/low quality, strongest for physical activity [12]. No review found that badges or streaks improve *dietary* outcomes specifically; harms are rarely measured.
- **Coaching-industry practice.** Precision Nutrition: one habit every two weeks ("practice then execute"), ~30k case studies, three peer-reviewed studies including 8.3% body-weight loss in women completing 12-month coaching [11]. The check-in is a short weekly written reflection, not a food log.

## What Relish should do with this (concrete: feature, article, data, policy, or process)
1. **Turn each 6-step protocol into a checkable, two-week-per-step track (M).** Each step gets: the practice, a "when/where" field the reader types (implementation intention), a weekly "did it most days? y/n" checkbox, and a start date. State stored in localStorage (`relish.track.<name>`), export as JSON/print. Show "Week 5 of ~12" not "day 34 streak". No daily checkboxes.
2. **"This week" card on return (S).** With a track set: current step, the reader's own when/where sentence, one line from the older-sister voice, link to the step. This is the retention hook that replaces a streak.
3. **Bad-week script per track (S, content).** A one-screen, printable, pre-written if-then recovery plan: "If I missed 3+ days → I do the *smallest* version of the step tomorrow morning (approach plan), I do not restart the track, I do not weigh myself for the week." Includes a two-sentence self-compassion prompt drawn from Adams & Leary, and explicit "never miss twice" framing. Link it from every step and from the email magnet.
4. **Printable week-one sheet + PDF tracker (S).** Print stylesheet on the track page (`@media print`), plus a "Add to calendar" `.ics` download for the practice time. No backend required.
5. **Weekly check-in form for coaching clients (M, needs email/form backend).** Five questions modelled on PN: what went well, what got in the way, energy/sleep 1–5, one thing you noticed, one question for the coach. Optional weight, hidden by default with a "we don't need this" note. Delivered via Tally/Formspree or a Cloudflare Pages Function → email.
6. **Do-not-build list (policy):** calorie counter, daily streaks with fire icons, weight graphs on the public site, before/after photos, leaderboards, notification nags. Add a one-paragraph "why we don't count calories" explainer to the Lean track — it is a differentiator.
7. **Screen-in, not screen-out (policy):** every tracker page carries a short line pointing to the NEDA screening tool and states that tracking is optional and stops whenever it stops helping.

## Adjacent-field connections (what other domain does this touch?)
- 03 coaching-behavior-change: owns the habit curriculum; this file is about the UI container.
- 02 nutrition-science-data: what "protein floor" or "30 plants" step content should be.
- 05 equity-culture-identity: whose kitchens and schedules the "when/where" prompts assume.
- 06 growth-email: the printable is the honest lead magnet.
- 10 legal: eating-disorder safe-messaging as a content policy.
- Double-meta: an app needs DAUs so it ships streaks; a coaching business needs clients who finish and refer, so it can ship completion and forgiveness instead.

## Open questions / what we could not verify
- No RCT compares weekly "most days" check-ins to daily streaks for dietary outcomes; the recommendation is inferred from mechanism and harm evidence.
- Duolingo's 21% churn figure comes from third-party teardowns citing Duolingo talks; the official blog post confirms streak freeze's role but not the number.
- Precision Nutrition's outcome studies are company-affiliated; treat effect sizes cautiously.
- Whether localStorage-only progress (lost on device change) is acceptable to readers or frustrating is untested; a "copy my progress code" export could mitigate.
- The optimal step length (2 weeks vs 3) for nutrition practices is not established; PN's 2 weeks is convention.

## Sources
[1] Burke, Wang, Sevick, Self-monitoring in weight loss: a systematic review, J Am Diet Assoc 111(1) — https://www.sciencedirect.com/science/article/abs/pii/S0002822310016445 — (2011, systematic review)
[2] Berry et al., Does self-monitoring diet and physical activity using digital technology support weight loss? Obesity Reviews — https://onlinelibrary.wiley.com/doi/10.1111/obr.13306 — (2021, meta-analysis)
[3] Simpson & Mazzeo, Calorie counting and fitness tracking technology: associations with eating disorder symptomatology, Eating Behaviors — https://www.researchgate.net/publication/313537618 — (2017, cross-sectional)
[4] Levinson et al., My Fitness Pal calorie tracker usage in the eating disorders — summary at https://www.nationalelfservice.net/mental-health/eating-disorders/myfitnesspal-eating-disorders/ — (2017, survey)
[5] Duolingo blog, How the Duolingo streak builds habit — https://blog.duolingo.com/how-duolingo-streak-builds-habit ; Apptitude teardown https://apptitude.io/blog/how-duolingos-streak-mechanic-actually-works/ — (2023–2025, company blog / teardown)
[6] Abstinence violation effect overview (Marlatt & Gordon 1985; Herman & Polivy) — https://www.sciencedirect.com/topics/psychology/abstinence-violation — (reference)
[7] Adams & Leary, Promoting self-compassionate attitudes toward eating among restrictive and guilty eaters, J Soc Clin Psychol 26(10) — https://www.weightcrafters.com/adams-leary-eating-attitudes.pdf — (2007, experiment)
[8] Lally et al., How are habits formed: modelling habit formation in the real world, Eur J Soc Psychol — https://www.researchgate.net/publication/32898894 ; Surrey interview https://www.surrey.ac.uk/news/does-it-really-take-66-days-form-habit-we-asked-expert-dr-pippa-lally — (2010, cohort)
[9] Singh et al., Time to form a habit: systematic review and meta-analysis, Healthcare 12(23):2488 — https://www.mdpi.com/2227-9032/12/23/2488 — (2024, meta-analysis)
[10] Gollwitzer & Sheeran, Implementation intentions and goal achievement: a meta-analysis, Adv Exp Soc Psychol 38 — https://www.researchgate.net/publication/37367696 ; Adriaanse et al., Do implementation intentions help to eat a healthy diet? Appetite 56 — https://pubmed.ncbi.nlm.nih.gov/21056605/ — (2006 / 2011, meta-analyses)
[11] Precision Nutrition, On practicing one strategic habit at a time — https://www.precisionnutrition.com/one-habit ; research studies https://www.precisionnutrition.com/precision-nutrition-research-studies — (company docs, 2019–2024)
[12] Johnson et al., Gamification for health and wellbeing: a systematic review, Internet Interventions 6 — https://www.sciencedirect.com/science/article/pii/S2214782916300380 — (2016, systematic review)
[13] Ecological momentary assessment review of temptations and lapses during dieting — https://www.ncbi.nlm.nih.gov/pmc/articles/PMC10909537/ — (2024, systematic review)
[14] National Center for Health Research, Fitness tracking apps and eating disorders — https://www.center4research.org/fitness-tracking-apps-eating-disorders/ — (2023, explainer)
[15] Adriaanse et al., Planning what not to eat: ironic effects of implementation intentions negating unhealthy habits — https://research-portal.uu.nl/en/publications/planning-what-not-to-eat-ironic-effects-of-implementation-intenti/ — (2011, experiment)
