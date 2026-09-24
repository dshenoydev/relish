---
title: Onboarding quizzes, goal pickers and personalization without accounts
queen: 01-product-ux
worker: onboarding-personalization-quiz
date: 2026-09-23
topic_tags: [onboarding, quiz-funnel, personalization, localStorage, email-capture, dark-patterns, progressive-profiling, Noom, Headspace]
meta_level: meta
relish_relevance: high
confidence: medium
sources_count: 15
---

## Summary (5 sentences max)
The quiz-funnel industry has converged on very long intakes (Noom: ~100 screens, 15–20 minutes) because length manufactures sunk cost and a moving "goal date" keeps people answering; the same company paid $56M+ to settle auto-renewal claims, so the funnel and the dark pattern are the same product [1][2][3]. Headspace's three-question self-segmentation reaches a personalised first session in under a minute, and a behavioral-science experiment reported course starts more than doubling when a matched course was paired with a concrete when/where plan [4][5]. Endowed progress (Nunes & Drèze) shows completion roughly doubles when a task starts partly filled — usable honestly ("you've already told us your goal") [6]. localStorage is legally a "similar technology" to cookies, but storing a user-chosen preference that the user explicitly asked for is defensibly strictly necessary; a cross-visit identifier is not [7]. For email, scroll-depth triggers at 35–50% beat exit-intent and time-delay, full-screen mobile interstitials are penalised by Google, and the ethical lead magnet is a real artefact (printable track) rather than a gate [8][9].

## Key findings (bulleted, each with an inline source [n])
- **Long quizzes are a conversion tactic, not an assessment.** Noom's web funnel runs ~96–113 screens; every few screens a projected goal-weight date moves closer to reward continued answering; the "behavioral profile" section (10 slider questions) delivers a pseudo-diagnosis as value [1][2]. Critics: the quiz asks everything before saying how it will help; investment creates a sunk cost that makes the paywall harder to walk away from [2]. Noom then settled a $56M + $6M-credit class action over trial-to-subscription auto-renewal and hard cancellation (Mahood v. Noom) [3].
- **Short self-segmentation works.** Headspace asks three questions (experience, goal, schedule) and lands a personalised first session in ~1 minute [4]. An onboarding experiment (personalisation quiz → matched vs. same course, with or without a concrete when/where/how-often plan) reported >100% lift in course starts for the matched-plus-plan arm — the implementation-intention part did the work [5] (secondary source; original data not fetched).
- **Endowed progress.** Nunes & Drèze (JCR 2006): a 10-stamp card with 2 pre-stamped was completed by 34% vs 19% for an 8-stamp blank card; artificial advancement also shortened completion time [6]. A goal picker can honestly show "Step 1 of 3 done" after the hero path click.
- **Quiz vs. form benchmarks.** Interact reports ~40% start-to-lead conversion on lead quizzes, stable since 2013, versus a 6.6% median landing page; one-question-per-screen formats raise completion [10]. The benchmark is about *leads*, not outcomes — see meta.
- **Progressive profiling.** Ask 1–3 fields at first conversion, defer the rest to later touchpoints; reducing fields improves conversion by "up to 50%" in vendor data; 11% of visitors abandon when asked for too much upfront [11][12].
- **localStorage and consent.** EU/UK treat localStorage like cookies (ePrivacy Art. 5(3); CNIL covers local storage since 2020). Strictly-necessary exemption covers a preference the user explicitly set (language, chosen track); a persistent identifier used across visits requires consent [7]. US: no consent rule for this, but Washington's My Health My Data Act treats inferred health data broadly (see community raw file).
- **Email-capture timing.** Newsletter popups convert 3–9% of visitors on average; scroll triggers (~2.1%) modestly beat exit-intent (~1.8%) in Omnisend's set; best scroll band 35–50%; for blog posts, ~50% scroll is recommended [8]. Google demotes mobile pages with interstitials that cover most content; exit-intent and small banners are tolerated [9].
- **Dark patterns are enforceable now.** FTC's 2022 report names disguised ads, hard-to-cancel subscriptions, buried terms, and tricked data sharing; Brignull's taxonomy adds confirmshaming ("No thanks, I like being confused") and forced continuity [13]. Health apps are a named category.

## What Relish should do with this (concrete: feature, article, data, policy, or process)
1. **Make the three hero paths real (S).** Each path click sets `relish.track` ∈ {lean, strength, longevity} or `relish.mode` ∈ {foundations, body, unlearn} in localStorage, scrolls to the matching section, and pins a small "Your track: Lean · change" chip in the nav. No account. This is the Headspace three-question pattern collapsed to one click.
2. **Replace the scroll-triggered quiz banner with a 3-question picker (S).** Q1 goal (3 chips), Q2 "where are you" (starting / restarting / been at this a while), Q3 "what wrecks a week for you" (travel, kids, stress eating, no time, nothing—I'm fine). Show "1 of 3 done" pre-filled if the hero path was clicked (endowed progress, honest). Under the picker, one sentence: "This filters what we show you. It is not a health assessment." Never show a projected outcome date.
3. **Personalise gently, reversibly (S/M).** With a track set: reorder homepage sections (track card first), pre-select the matching diet/myth cards, show the track's "this week" card on return visits, and remember quiz-banner dismissal. Everything has a visible "reset what Relish remembers" link in the footer. No cross-visit ID, no third-party sync → stays inside the strictly-necessary exemption.
4. **Email: ask once, late, for something real (S).** Trigger at ~50% scroll of an article or after the 6-step guide, never as a full-screen modal on mobile. Offer the track's printable week-one sheet + bad-week script as the magnet. Single field. Copy states cadence and that unsubscribing is one click (already in the site copy — keep it). Needs an email backend (see needs-from-Amit).
5. **Coaching upsell placement (S).** Show the $320/mo option only after the reader has (a) a track set and (b) scrolled past step 3 of the guide, or on the second visit. Present three options with the free one first (already done); never use countdown timers or "spots left".
6. **Write a one-page "what we remember and why" note (S)** linked from the picker and footer; doubles as the privacy-policy section for localStorage.
7. **Anti-pattern list for the codebase (policy):** no confirmshaming copy, no pre-checked boxes, no fake progress, no projected weight-loss dates, no exit-intent on mobile, no auto-renewal without explicit separate consent when payments exist.

## Adjacent-field connections (what other domain does this touch?)
- 03 coaching-behavior-change: implementation intentions (the when/where plan) belong in the track pages, not just the picker.
- 06 growth-email-community: magnet, cadence, ESP choice; Cloudflare Pages Functions + an ESP API is the minimum viable pipeline.
- 07 platform-analytics-tech: measuring picker completion needs privacy-respecting analytics.
- 10 business-strategy-legal: auto-renewal law (ROSCA, California ARL) once coaching is sold online; Washington MHMDA for inferred health data.
- Double-meta: quiz-funnel design is downstream of CAC-payback pressure; a site with no paid acquisition can afford honesty and should advertise it ("the quiz is 3 questions because we don't need your data").

## Open questions / what we could not verify
- The Headspace ">100% course starts" figure comes from a vendor blog (Purchasely); the underlying experiment (likely Irrational Labs) was not fetched (403).
- Interact's 40% start-to-lead figure is vendor data with unknown selection effects.
- No study found on whether *short* goal pickers reduce long-run retention versus long quizzes — the industry only measures leads and trial conversion.
- Whether a "your track" chip changes reading behaviour on a content site (vs. an app) is untested; treat it as a hypothesis to A/B once analytics exist.
- US state law on localStorage-based health inference (MHMDA "consumer health data" includes inferences) needs a legal read before storing "what wrecks a week" answers.

## Sources
[1] RevenueCat, Inside Noom's web-to-app onboarding funnel: UX teardown — https://www.revenuecat.com/blog/growth/web-to-app-onboarding-funnel — (2024, teardown)
[2] The Behavioral Scientist, Noom product critique: onboarding — https://www.thebehavioralscientist.com/articles/noom-product-critique-onboarding ; Growth Waves, The 113-screen onboarding — https://www.growthwaves.io/p/the-113-screen-onboarding-that-doesnt — (2023–2025, critiques)
[3] Mahood v. Noom settlement coverage — https://www.kelleydrye.com/viewpoints/blogs/ad-law-access/noom-to-pay-over-60m-to-cancel-automatic-renewal-suit ; https://www.deceptive.design/cases/geraldine-mahood-v-noom-inc — (2022, legal)
[4] Appcues GoodUX, Headspace's mindful onboarding sequence — https://goodux.appcues.com/blog/headspaces-mindful-onboarding-sequence ; Growth.design Headspace case study https://growth.design/case-studies/headspace-user-onboarding — (2020–2023, teardown)
[5] Purchasely, Behavioral science boosts Headspace course starts by over 100% — https://www.purchasely.com/blog/headspace-behavioral-science-onboarding-experiment — (2023, vendor blog; not fetched, 403)
[6] Nunes & Drèze, The Endowed Progress Effect, J. Consumer Research 32(4):504–512 — https://academic.oup.com/jcr/article-abstract/32/4/504/1787425 — (2006, field experiment)
[7] Kukie.io, Local storage and session storage: cookie law rules — https://kukie.io/blog/local-storage-session-storage-cookies-law ; Secure Privacy, CNIL cookie guidelines — https://secureprivacy.ai/blog/cnil-cookie-guidelines — (2024–2025, legal explainer)
[8] Omnisend, Popup timing — https://www.omnisend.com/blog/popup-timing/ ; Getsitecontrol, Website popup statistics — https://getsitecontrol.com/blog/website-popup-statistics/ — (2024–2026, vendor data)
[9] Search Engine Land, Interstitials and dialogs guide — https://searchengineland.com/guide/interstitials-and-dialogs — (2023, docs summary)
[10] Interact, Quiz conversion rate report — https://www.tryinteract.com/blog/quiz-conversion-rate-report/ — (2026, vendor data)
[11] HubSpot, What is progressive profiling — https://blog.hubspot.com/blog/tabid/6307/bid/34155/how-to-capture-more-and-better-lead-intel-with-progressive-profiling.aspx — (docs)
[12] Appcues, 5 ways to personalize your user onboarding — https://www.appcues.com/blog/user-onboarding-personalization — (2024, blog)
[13] FTC, Bringing Dark Patterns to Light — https://www.ftc.gov/reports/bringing-dark-patterns-light — (2022, regulator report); Deceptive Design taxonomy https://www.deceptive.design/
[14] Medium (Lenglemetz), How Flo and Zoe use a web-to-app quiz funnel — https://medium.com/design-bootcamp/how-flo-and-zoe-use-a-web-to-app-to-boost-their-conversion-6f424171b1b7 — (2024, teardown)
[15] Zoe, How it works — https://zoe.com/how-it-works — (2025, product docs)
