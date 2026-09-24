---
title: What aviation, surgery and safety science teach a coaching platform — checklists, time-outs, CRM, alert fatigue, signal detection, just culture
queen: 08-adjacent-fields
worker: safety-science
date: 2026-09-23
topic_tags: [checklists, crm, sterile-cockpit, time-out, pharmacovigilance, alert-fatigue, ebm, just-culture, safety-ii]
meta_level: triple-meta
relish_relevance: high
confidence: high
sources_count: 14
---

## Summary (5 sentences max)
Safety science is the study of how competent people fail predictably, and its artifacts — the checklist, the time-out, the sterile cockpit, the confidential incident report — are cheap, evidence-backed, and directly portable to a coaching product where the "operator" is a tired person at 7 pm deciding what to eat. The WHO surgical checklist cut deaths from 1.5% to 0.8% across eight hospitals; its design rules (Degani & Wiener) tell you *how* a pre-diet checklist should be built. Clinical decision support teaches the opposite lesson: ~90% of alerts are overridden, so Relish's notification policy must be tiered and sparse. Pharmacovigilance gives a rigorous method for deciding which new nutrition myth is worth debunking. Evidence-based medicine's own founders (Sackett) and its critics (Greenhalgh) together define how Relish should present evidence: explicit, judicious, and centred on the reader's decision rather than the study.

## Key findings (bulleted, each with an inline source [n])
- **WHO Surgical Safety Checklist (Haynes et al. 2009, NEJM)**: 19 items, 8 hospitals worldwide; death fell 1.5% → 0.8%, inpatient complications 11.0% → 7.0% [1]. The mechanism is *forced communication at a fixed moment*, not the paper.
- **Degani & Wiener (1993)** field-studied cockpit checklists and gave design rules: checklists are for *verification* not instruction; keep them short; put the killer items first; use a challenge-response format; and note that airline culture and production pressure erode use [2]. A checklist nobody runs is worse than none.
- **Sterile cockpit (14 CFR 121.542)**: below 10,000 ft no crew member may perform or be asked to perform non-essential duties, including non-essential conversation [3]. The transferable idea is a *declared critical phase* in which one task is protected.
- **Joint Commission Universal Protocol time-out**: immediately before the procedure, in the room, the whole team verifies right patient, right procedure, right site, and the patient is involved where possible [4]. It is a checklist run at the moment of highest commitment.
- **Alert fatigue**: meta-analysis shows physicians override ~90% (95% CI 85–95) of CDS alerts; interface design and repeated exposure drive it; even after alert-reduction efforts, override rates did not fall satisfactorily [5][6]. Nudge frequency, not nudge quality, is the binding constraint.
- **Pharmacovigilance signal detection**: VigiBase (UMC/WHO) holds 40M+ reports; disproportionality (PRR, ROR, BCPNN/IC) flags drug–event pairs reported more than expected; a signal of disproportionate reporting requires e.g. lower 95% CI of ROR ≥1 with ≥3 reports, and *always* triggers manual clinical review, never automatic action [7][8]. It is a triage method for noise.
- **EBM's definition (Sackett 1996)**: "the conscientious, explicit, and judicious use of current best evidence in making decisions about the care of individual patients," integrating clinical expertise with external evidence [9]. **Greenhalgh 2014**: EBM is "in crisis" because vested interests set the agenda, evidence volume is unmanageable, benefits are marginal, rules displace judgement, and multimorbidity is ignored; the remedy is to return the *patient's decision* to the centre [10].
- **Just culture / confidential reporting**: NASA ASRS accepts de-identified reports, offers limited immunity, and issues alerts when a pattern emerges [11]. **Safety-II (Hollnagel)**: things go right because people adjust sensibly; study those adjustments, not only failures [12].
- **Pre-flight and pre-op checklists work best when brief and read aloud**; Pronovost's 5-item central-line checklist in Michigan ICUs is the canonical example of a short list with large effect (widely reported; primary source is Pronovost et al. NEJM 2006 — see open questions) [13].

## What Relish should do with this (concrete: feature, article, data, policy, or process)
1. **"Before you change how you eat" checklist (public, 7 items, challenge-response).** Draft: (1) Have I ruled out red flags? (pregnancy, T1D, ED history, GLP-1/insulin, <18) → refer. (2) Is my goal one the evidence supports at this timescale? (3) Do I know the one thing I'm changing this week? (4) Have I told one person? (5) Do I know what "it's not working" would look like, and by when? (6) Do I know who to ask? (7) What is my exit condition? Published as an article and embedded at the top of each goal-track page as an interactive list that must be ticked before the coaching CTA appears. Type: feature + content. Effort S. Needs from Amit: nothing.
2. **Coach "time-out" script at the start of every paid session** (60 seconds, read aloud): right person (name, goal), right plan (which step), right context (anything changed medically / life?), right boundary (Lines/Veils from intake). Type: policy (coach SOP). Effort S. Needs from Amit: decision.
3. **Sterile-session rule.** The first 10 minutes of a coaching session and the "build a plate" onboarding exercise are declared critical phases: no upsells, no links out, no notifications, no numbers unless requested. Written into the UI as a "focus mode" that hides nav and chrome. Type: feature + policy. Effort S. Needs from Amit: nothing.
4. **Nudge tier policy (alert-fatigue-informed).** Tier 0: no push at all by default. Tier 1 (opt-in): one weekly email, fixed day. Tier 2 (coaching clients): one message per week from a human plus session reminders. Hard cap: 2 automated contacts/week; every automated message carries a one-tap "less". Track override rate (dismiss/ignore) and retire any nudge whose ignore rate exceeds 80% — the CDS threshold. Type: policy + data. Effort S (policy) / M (tracking). Needs from Amit: **email provider account** (e.g. Resend/Postmark) and a decision to instrument.
5. **Myth surveillance ("nutrivigilance").** Weekly: pull top rising queries/hashtags (Google Trends, TikTok/Reddit) for nutrition terms; compute a simple disproportionality (this week's share vs. 12-week baseline); anything with ≥3x baseline and ≥N mentions enters a review queue; the RD/PhD persona triages: *debunk now / watch / ignore*. Publish the queue as a "what we're watching" page — the ASRS-style alert. Type: process + data. Effort M. Needs from Amit: nothing for Google Trends; **API keys** if Reddit/TikTok data is wanted.
6. **Weekly review script with two halves.** *Just-culture half*: "What went wrong this week? Not who — what. What was the situation, what did you do, what would you do differently?" (no blame, nothing recorded against the client). *Safety-II half*: "What went right, and what did you adjust to make it go right?" — the adjustment is the reusable knowledge. Coach logs anonymised patterns as "near-misses" for the content team (the ASRS loop → new articles). Type: policy + content pipeline. Effort S. Needs from Amit: decision.
7. **Evidence presentation policy from Sackett + Greenhalgh.** Every article states: what the best current evidence says, how strong it is (pips), what it means for *your* decision, and what the article does *not* cover (multimorbidity, populations not studied). No article ends in "more research is needed" without a "so what should you do meanwhile". Type: policy. Effort S. Needs from Amit: nothing.

## Adjacent-field connections (what other domain does this touch?)
- Law: the red-flag checklist item is the referral policy; the time-out is the consent process re-run at each session.
- Game design: the sterile session is the "focus" state; the weekly debrief is the run's post-mortem.
- Economics: alert-fatigue thresholds are the cost side of nudges; pair with the transparency taxonomy.
- Library/knowledge science: near-miss logs feed the claim graph as "commonly misunderstood" annotations.

## Open questions / what we could not verify
- Pronovost et al. 2006 (NEJM, Keystone ICU) was not fetched directly in this pass; the effect (large reduction in catheter-related bloodstream infections) is widely cited but the exact figures should be pulled from the primary before quoting.
- Whether checklist effects in surgery transfer to *self-administered* behaviour-change checklists is unproven; treat proposal 1 as a low-cost hypothesis, not evidence-backed.
- The 80% ignore-rate retirement threshold is an analogy to CDS override rates, not a validated cut-off for consumer nudges.

## Sources
[1] Haynes et al. — "A Surgical Safety Checklist to Reduce Morbidity and Mortality in a Global Population", NEJM 360:491-9 — https://www.nejm.org/doi/abs/10.1056/NEJMsa0810119 — (2009, prospective before-after study)
[2] Degani & Wiener — "Cockpit Checklists: Concepts, Design, and Use", Human Factors 35(2) — https://journals.sagepub.com/doi/10.1177/001872089303500209 — (1993, field study)
[3] Cornell LII — 14 CFR § 121.542 Flight crewmember duties — https://www.law.cornell.edu/cfr/text/14/121.542 — (regulation)
[4] NCBI Bookshelf — Universal Protocol for Preventing Wrong-Site Surgery (Patient Safety and Quality) — https://www.ncbi.nlm.nih.gov/books/NBK2678/box/ch36.box1/?report=objectonly — (guideline summary)
[5] Felisberto et al. — "Override rate of drug-drug interaction alerts in CDS: systematic review and meta-analysis", Health Informatics Journal — https://journals.sagepub.com/doi/10.1177/14604582241263242 — (2024, meta-analysis)
[6] "Appropriateness of Overridden Alerts in CPOE: Systematic Review" — https://pmc.ncbi.nlm.nih.gov/articles/PMC7400042/ — (2020, systematic review)
[7] "Conducting and interpreting disproportionality analyses derived from spontaneous reporting systems" — https://pmc.ncbi.nlm.nih.gov/articles/PMC12443087/ — (2025, methods review)
[8] ENCePP — Methodological guide, Chapter 11: Signal detection methodology — https://encepp.europa.eu/encepp-toolkit/methodological-guide/chapter-11-signal-detection-methodology-and-application_en — (guideline)
[9] Sackett et al. — "Evidence based medicine: what it is and what it isn't", BMJ 312:71 — https://pmc.ncbi.nlm.nih.gov/articles/PMC2349778/ — (1996, editorial)
[10] Greenhalgh, Howick & Maskrey — "Evidence based medicine: a movement in crisis?", BMJ 348:g3725 — https://pmc.ncbi.nlm.nih.gov/articles/PMC4056639/ — (2014, analysis)
[11] Wikipedia — Aviation Safety Reporting System (confidentiality and immunity) — https://en.wikipedia.org/wiki/Aviation_Safety_Reporting_System — (background)
[12] Hollnagel, Wears & Braithwaite — "From Safety-I to Safety-II: A White Paper" — https://www.england.nhs.uk/signuptosafety/wp-content/uploads/sites/16/2015/10/safety-1-safety-2-whte-papr.pdf — (2015, white paper)
[13] Harvard Gazette — "Surgical safety checklist drops deaths and complications by more than one-third" — https://news.harvard.edu/gazette/story/2009/01/surgical-safety-checklist-drops-deaths-and-complications-by-more-than-one-third/ — (2009, news)
[14] AHRQ PSNet — "Safety I, Safety II, and the New Views of Safety" — https://psnet.ahrq.gov/primer/safety-i-safety-ii-and-new-views-safety — (primer)
