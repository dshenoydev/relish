---
title: Goal-setting science for dietary change — what actually moves behavior
queen: 03-coaching-behavior-change
worker: goal-setting-science
date: 2026-09-23
topic_tags: [goal-setting, implementation-intentions, WOOP, self-determination-theory, habit-formation, relapse-prevention, questionnaire, weekly-email]
meta_level: base
relish_relevance: high
confidence: medium
sources_count: 23
---

## Summary (5 sentences max)
Setting a goal by itself moves behavior only a little (d ≈ 0.34), but adding an if-then plan (implementation intention) roughly doubles that (d ≈ 0.65 overall; d ≈ 0.51 for eating more healthy food, only d ≈ 0.29 for eating less junk). The one dietary RCT with a 2-year follow-up (Stadler 2010, n=255) shows that information alone fades to baseline by 24 months while information + WOOP-style mental contrasting holds. Process goals ("how I'll manage my eating") beat outcome goals ("how much I'll lose") in overweight women, and SDT trials show autonomous ("I chose this") motivation mediates 3-year weight change. Habits take a median of ~59–66 days with a real range of 4–335 days, self-selected habits are stronger, and missing a day does not reset the clock. Lapses become relapses mainly through the attribution people make about them, so Relish's job is to pre-write the recovery script, not the perfect plan.

## Key findings (bulleted, each with an inline source [n])
- **Goals alone are weak; plans are the multiplier.** Epton et al. 2017 (384 effect sizes, N=16,523): unique effect of goal setting d = 0.34 (CI 0.28–0.41); larger when the goal is difficult, public, or a group goal [6]. Gollwitzer & Sheeran 2006 (94 tests, >8,000 participants): implementation intentions ("if X, then I do Y") d = 0.65 (CI 0.6–0.7) [1].
- **For eating, if-then plans add better than they subtract.** Adriaanse et al. 2011 (23 studies): d = 0.51 for promoting healthy eating, d = 0.29 for reducing unhealthy eating, high heterogeneity; breaking a habit is harder than starting one [2].
- **WOOP / MCII has the best long-horizon dietary evidence.** Stadler et al. 2010: 255 women, 24-month RCT; both arms rose 0.47–1.00 servings/day of fruit and vegetables over 4 months, but only information + mental contrasting with implementation intentions held at 24 months; information-only returned to baseline [3]. Across domains MCII gives g = 0.336 (N=15,907); experimenter-led g = 0.465 vs. self-administered g = 0.277; health vs. academic domain did not moderate [4]. A 2025 Appetite RCT (n=148) found one week of online MCII reduced snacking frequency and servings vs. sham and usual care (group × time F(2,134)=6.11, p=.003) [5].
- **SMART is a heuristic, not a theory, and misfires for beginners.** Swann et al. 2023: SMART is not theory-based, ignores goal type, and can harm; for insufficiently active people, open/non-specific goals produced at least as much activity [7]. Locke & Latham: specific difficult goals help most when skill already exists; on new or complex tasks, learning goals beat performance goals [8].
- **Process > outcome for dieters.** Freund & Hennecke 2012 (overweight women): outcome focus predicted less weight loss and more disinhibition after lapses; process focus ("how will I manage my eating?") predicted more loss and adherence [9]. Process-level success also buffered the demotivating effect of earlier weight loss during a low-calorie diet [10].
- **Autonomous motivation predicts adherence years out.** Teixeira et al. 2012 (66 studies): identified regulation predicts adoption, intrinsic motivation predicts maintenance [11]. Silva et al. 2011 RCT (221 women, 1-year SDT intervention + 2-year follow-up): effects on 3-year weight change were fully mediated by autonomous regulation and activity [12]; the group extends this to eating regulation [13].
- **Goal-gradient and endowed progress.** Kivetz et al. 2006: a 12-stamp coffee card with 2 stamps pre-filled was completed faster than an empty 10-stamp card; effort accelerates near the reward and resets after [14].
- **Fogg: B = MAP.** Behavior fires only when Motivation, Ability and a Prompt converge; Tiny Habits = anchor + sub-30-second behavior + immediate "celebration" [15]. No controlled test of celebration vs. none was found (unverified).
- **Habit timelines.** Lally et al. 2010 (n=96): median 66 days to automaticity, range 18–254; missing one opportunity "did not materially affect" formation [16]. Singh et al. 2024 (20 studies, N=2,601): medians 59–66 days, means 106–154, range 4–335; self-selected habits stronger than assigned, morning stronger than evening, enjoyment mediates; fruit, water and exercise habits took similar time [17].
- **Lapse vs. relapse is an attribution problem.** Marlatt: a lapse becomes relapse via the abstinence violation effect (internal, stable attribution + guilt); high-risk situations and coping are the immediate determinants [18]. Mooney 1992: 41 of 76 VLCD patients lapsed by week 11; characterological ("I'm weak") vs. situational attributions predicted less excess-weight loss [19]. Relapse-prevention training overall r = 0.14 (N=9,504), strongest for alcohol (0.37) [20]. Polivy & Herman's what-the-hell effect is the dieting analogue [23].
- **Dietary goal-setting reviews converge.** Pearson 2012 (18 weight-loss studies): specific, proximal goals, participant-chosen, with regular feedback [21]. Bailey 2017: approach > avoidance, mastery > performance, and action planning is the missing link [22].

## What Relish should do with this (concrete: feature, article, data, policy, or process)
- **Questionnaire (12 questions): build it as a WOOP, not a quiz.** Q1–3 wish (track + why, in the person's own words, for autonomy [11][13]); Q4–5 outcome imagery ("best thing about getting there"); Q6–8 obstacles (pick 2: evening hunger, travel, no time to cook, family meals, restaurant weeks, low mood); Q9–11 if-then plans auto-drafted from obstacle × track ("If it's 9pm and I want something, then I eat the yogurt I portioned at dinner"); Q12 "what will you do the day after a bad day?" The guide leads with the plan, not the goal [1][3][4]. Since self-administered MCII is weaker than coached (g 0.28 vs 0.47) [4], end with a one-line upsell: "someone to run WOOP with you weekly." Needs from Amit: decision on where answers live (client-side URL state vs. a KV/D1 backend).
- **Six-step protocols: every step a process goal, user-chosen.** Reword steps as behaviors ("30 g protein at breakfast," not "lose 0.5 kg/week") [9][10]. Offer 2–3 variants per step and let the user pick; self-selected habits form more strongly [17]. Prefer "add" over "remove" goals (add vegetables at dinner rather than ban dessert) [2]. For beginners, let steps 01–02 be open goals ("see how many days you can get a plant at lunch") before tightening [7][8]. Effort M; needs nothing.
- **Step 06 "plan the bad weeks" = a relapse-prevention worksheet.** Three high-risk situations, one coping response each, and a pre-written attribution script ("a bad day is data about the situation, not about me"; "one missed day does not reset the habit" [16]). Teach lapse vs. relapse and the what-the-hell effect explicitly [18][19][23]. Set the timeline honestly: "two to five months, not 21 days" [16][17]. Effort S.
- **Weekly Tuesday email: habit tracker plus one if-then plan.** One question per email ("breakfast protein on ≥4 days?"), a progress bar that starts pre-filled ("week 1 of 10; the planning step is already done") for endowed progress and goal-gradient pull near weeks 8–10 [14], and one obstacle plan rewritten. Weeks 1–3 use Tiny-Habits-sized versions anchored to an existing meal [15]. Track cohorts ("this week's Lean cohort") add the group/public-goal boost [6]. Needs from Amit: an email provider account (Resend/Buttondown) and the storage decision above.
- **Article: "Why goals fail and plans don't"** (Dr. Lin Wei) with the Stadler 2-year curve and the Adriaanse add-vs-subtract asymmetry as its two figures. Effort S; needs nothing.
- **Coaching page copy:** replace "accountability" with autonomy-supportive language; the evidence for the $320/mo product is the coached-vs-self-help MCII gap and SDT mediation of 3-year outcomes [4][12].

## Adjacent-field connections (what other domain does this touch?)
- **Product/growth**: goal-gradient and endowed progress are loyalty-program findings [14]; the same mechanics drive Duolingo-style streaks (and their dark side, streak anxiety, which clashes with the "missing a day is fine" evidence [16]).
- **Addiction medicine**: relapse prevention and AVE were built for alcohol/smoking and imported into dieting with weaker effect sizes [20]; Relish should not over-promise.
- **Sports/exercise psychology**: the open-goals literature [7] and Locke & Latham [8] are exercise-first; dietary replications are thin.
- **Motivational interviewing / SDT** (another queen's territory): autonomy support is the coaching-delivery layer that makes goal-setting stick [11][13].
- **Research literacy**: most effect sizes here are self-reported diet and short follow-ups; Stadler 2010 is the exception and is worth teaching as a "what a good trial looks like."

## Open questions / what we could not verify
- Fogg's claim that celebration (positive emotion) rather than repetition wires habits has no controlled test we could find; treat Tiny Habits as a design heuristic, not evidence.
- The Marlatt overview [18] was identified by search but the PMC page did not load (reCAPTCHA); the AVE description is corroborated by [19][20] and standard textbook accounts.
- Full text of the 2025 online-MCII snacking RCT [5] and Silva 2011 [12] were paywalled; numbers come from abstracts. BMI effects in [5] were not extracted.
- No meta-analysis directly compares SMART goals vs. implementation intentions head-to-head in dietary interventions; the SMART critique [7] is physical-activity-focused.
- Whether "public/group goals" [6] translate to an email cohort (asynchronous, low visibility) is untested.
- Habit-timeline data for complex dietary habits (cooking, meal planning) vs. simple ones (eat a fruit) is missing; [17] says durations did not differ for fruit vs. water vs. exercise, but nothing on multi-step behaviors.

## Sources
[1] Implementation intentions and goal achievement: A meta-analysis of effects and processes (Gollwitzer & Sheeran) — https://kops.uni-konstanz.de/handle/123456789/10973 — (2006, meta-analysis)
[2] Do implementation intentions help to eat a healthy diet? A systematic review and meta-analysis (Adriaanse et al., Appetite) — https://pubmed.ncbi.nlm.nih.gov/21056605/ — (2011, meta-analysis)
[3] Intervention effects of information and self-regulation on eating fruits and vegetables over two years (Stadler, Oettingen, Gollwitzer, Health Psychology) — https://pubmed.ncbi.nlm.nih.gov/20496981/ — (2010, RCT)
[4] A meta-analysis of the effects of mental contrasting with implementation intentions on goal attainment (Wang, Wang, Gai, Frontiers in Psychology) — https://pmc.ncbi.nlm.nih.gov/articles/PMC8149892/ — (2021, meta-analysis)
[5] Online MCII for changing snacking behavior and reducing BMI in people with excess weight: RCT (Appetite 214:108209) — https://www.sciencedirect.com/science/article/pii/S0195666325003629 — (2025, RCT)
[6] Unique effects of setting goals on behavior change: systematic review and meta-analysis (Epton, Currie, Armitage, JCCP) — https://pubmed.ncbi.nlm.nih.gov/29189034/ — (2017, meta-analysis)
[7] The (over)use of SMART goals for physical activity promotion: a narrative review and critique (Swann et al., Health Psychology Review) — https://www.tandfonline.com/doi/full/10.1080/17437199.2021.2023608 — (2023, narrative review)
[8] Building a practically useful theory of goal setting and task motivation (Locke & Latham, American Psychologist) — https://pubmed.ncbi.nlm.nih.gov/12237980/ — (2002, theory review)
[9] Changing eating behaviour vs. losing weight: the role of goal focus for weight loss in overweight women (Freund & Hennecke, Psychology & Health) — https://doi.org/10.1080/08870446.2011.570867 — (2012, prospective study)
[10] Identifying success on the process level reduces negative effects of prior weight loss (Hennecke & Freund, Applied Psychology: Health and Well-Being) — https://pubmed.ncbi.nlm.nih.gov/24259439/ — (2014, longitudinal study)
[11] Exercise, physical activity, and self-determination theory: a systematic review (Teixeira et al., IJBNPA) — https://link.springer.com/article/10.1186/1479-5868-9-78 — (2012, systematic review)
[12] Exercise autonomous motivation predicts 3-yr weight loss in women (Silva et al., Med Sci Sports Exerc) — https://pubmed.ncbi.nlm.nih.gov/20689448/ — (2011, RCT with 3-year follow-up)
[13] Motivation, self-determination, and long-term weight control (Teixeira et al., IJBNPA) — https://link.springer.com/article/10.1186/1479-5868-9-22 — (2012, review)
[14] The goal-gradient hypothesis resurrected (Kivetz, Urminsky, Zheng, Journal of Marketing Research) — https://journals.sagepub.com/doi/abs/10.1509/jmkr.43.1.39 — (2006, field experiments)
[15] Fogg Behavior Model (official site) — https://www.behaviormodel.org/ — (n.d., model documentation)
[16] How are habits formed: modelling habit formation in the real world (Lally et al., European Journal of Social Psychology) — https://onlinelibrary.wiley.com/doi/abs/10.1002/ejsp.674 — (2010, observational study)
[17] Time to form a habit: systematic review and meta-analysis of health behaviour habit formation (Singh et al., Healthcare) — https://pmc.ncbi.nlm.nih.gov/articles/PMC11641623/ — (2024, systematic review/meta-analysis)
[18] Relapse prevention: an overview of Marlatt's cognitive-behavioral model (Larimer, Palmer, Marlatt, Alcohol Research & Health) — https://pmc.ncbi.nlm.nih.gov/articles/PMC6760427/ — (1999, review; page not fetched, identified via search)
[19] The abstinence violation effect and very low calorie diet success (Mooney et al., Addictive Behaviors) — https://pubmed.ncbi.nlm.nih.gov/1502966/ — (1992, cohort study)
[20] Efficacy of relapse prevention: a meta-analytic review (Irvin et al., JCCP) — https://pubmed.ncbi.nlm.nih.gov/10450627/ — (1999, meta-analysis)
[21] Goal setting as a health behavior change strategy in overweight and obese adults: systematic review (Pearson, Patient Education and Counseling) — https://pubmed.ncbi.nlm.nih.gov/21852063/ — (2012, systematic review)
[22] Goal setting and action planning for health behavior change (Bailey, American Journal of Lifestyle Medicine) — https://pubmed.ncbi.nlm.nih.gov/31662729/ — (2017, narrative review)
[23] Overeating in restrained and unrestrained eaters (Frontiers in Nutrition; covers Polivy & Herman's what-the-hell effect) — https://www.frontiersin.org/journals/nutrition/articles/10.3389/fnut.2020.00030/full — (2020, review)
