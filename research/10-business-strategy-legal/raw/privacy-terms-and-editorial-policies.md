---
title: Privacy, terms, disclaimer and editorial policy suite — outlines, key clauses, and what needs a lawyer
queen: 10-business-strategy-legal
worker: w5-policies
date: 2026-09-23
topic_tags: [privacy, gdpr, ccpa, mhmda, hbnr, terms, disclaimer, editorial-policy, coi, sponsored-content, corrections, accessibility, last-reviewed]
meta_level: meta
relish_relevance: high
confidence: medium
sources_count: 20
---

## Summary (5 sentences max)
Relish's footer already promises nine policy pages that do not exist; this file gives each an outline and its load-bearing clauses, benchmarked against Healthline, Examine, Cochrane, The Markup, ProPublica and the Trust Project. Three privacy regimes matter more than HIPAA (which does not apply to cash-pay coaching): the FTC Health Breach Notification Rule as amended July 29 2024 (covers non-HIPAA apps holding identifiable health data, and treats unauthorised disclosure as a breach), Washington's My Health My Data Act (no size threshold, reaches newsletter subscribers), and Massachusetts 201 CMR 17.00 (a written information security program is mandatory for anyone holding MA residents' personal data). GDPR Art. 9 makes coaching intake "special category" data requiring explicit consent for any EU reader. Editorial policies can be written in-house from strong templates; privacy policy, terms of use and the coaching agreement should be generator-drafted then lawyer-reviewed (~$500–1,500 flat fees are typical). Accessibility litigation ran to 3,117 federal ADA web suits in 2025 with no size exemption, so a WCAG 2.2 AA target and an honest accessibility statement belong in the launch set.

## Key findings (bulleted, each with an inline source [n])
- **HIPAA is out, FTC HBNR is in.** HIPAA covers providers billing insurers, plans and clearinghouses, not direct-to-consumer apps or cash-pay coaches [1]. The FTC's amended Health Breach Notification Rule (effective July 29 2024) explicitly covers health apps and similar technologies not under HIPAA; a "breach" includes any unauthorised disclosure (e.g., sharing intake data with an ad pixel), with notice duties to consumers, the FTC and sometimes media [2][3]. Coaching intake (weight, conditions, goals) is exactly "PHR identifiable health information".
- **Washington MHMDA** applies to any entity targeting Washington residents that determines processing of "consumer health data", with no revenue/consumer thresholds; newsletter subscribers and site visitors count; requires a separate consumer-health-data privacy policy, opt-in consent for collection/sharing, and a private right of action [4][5].
- **Massachusetts 201 CMR 17.00** requires every person/company holding MA residents' personal information (name + SSN/financial account/driver's licence) to have a Written Information Security Program (WISP), encryption in transit, access controls and vendor contracts; no size threshold [6]. Stripe-handled card data mostly keeps Relish out of the financial-account definition, but the WISP is still required once there is any employee or contractor data.
- **GDPR** applies extraterritorially where a non-EU business offers services to or monitors EU residents (Art. 3(2)); health data is Art. 9 special-category data requiring explicit consent for most commercial wellness uses [7]. CCPA/CPRA thresholds ($25M revenue / 100k consumers) mean Relish is likely exempt in year one but should still honour opt-outs.
- **Cookie/analytics.** Cloudflare Web Analytics and Plausible are cookieless and do not need consent banners under most regimes; PostHog/GA4 do. Choose the cookieless option and say so in the policy (practical inference; each vendor's docs confirm cookieless mode).
- **Benchmarks.** Healthline: content is medically reviewed by a Medical Network, every piece carries a medical-review date, no generative-AI drafting, and an explicit content-integrity page [8][9]. Examine: 100% membership-funded, no ads/sponsorship/supplement sales, researchers contractually COI-free [10]. Cochrane (2020 COI policy): no content funded by commercial organisations with interest in the topic; ≥2/3 of authors conflict-free; first/last authors must be free of conflicts [11]. ICMJE: disclose all relationships and activities; readers decide whether they matter [12]. The Markup: donors and board cannot see stories pre-publication; disclose perceived conflicts within the article; correct in place and be transparent about all post-publication changes [13]. ProPublica keeps a public corrections page with a dedicated corrections@ address [14]. Trust Project's 8 indicators: best practices, author expertise, type of work, citations/references, methods, locally sourced, diverse voices, actionable feedback [15].
- **Accessibility.** 3,117 federal ADA Title III web-accessibility suits in 2025 (+27% YoY), >5,000 including state courts, ~46% against repeat defendants; courts reference WCAG 2.1 AA, 2.2 AA is best practice; no size exemption [16].
- **Cost of documents.** Lawyer-drafted privacy + terms typically $500–1,500 for a simple site (average flat fee ~$1,000–1,150); generators: Termageddon $119/yr, Termly ~$10–14/mo, iubenda ~$4–28/mo [17][18].

## What Relish should do with this (concrete: feature, article, data, policy, or process)
**Nine documents — outline + key clauses (benchmark in brackets):**

1. **Privacy Policy** — who we are (Relish Media, LLC, MA); data categories (email; account; payments via Stripe; coaching intake = health data, listed separately); purposes and legal bases (contract, consent for health data, legitimate interest for analytics); processors list with roles (Notion CMS, Resend email, Cloudflare hosting/analytics, Stripe payments, Plausible analytics — and a promise to update the list); no sale/sharing for ads; retention (coaching records X years, email until unsubscribe); international transfers (US hosting; SCCs where needed); rights (access/delete/port/opt-out; GDPR, CCPA, MHMDA sections); children (not directed to under-16); breach notification commitment (HBNR); contact. [GDPR Art 13; MHMDA; HBNR]
2. **Consumer Health Data Privacy Policy (MHMDA-specific, can be a section)** — what health data, why, who receives it, how to withdraw consent, how to delete. [MHMDA]
3. **Terms of Use** — information is education, not medical advice; no professional relationship by reading; coaching governed by a separate Coaching Agreement; accuracy not guaranteed, last-reviewed dates explained; user content/community rules and licence; IP; prohibited uses (scraping, resale); disclaimers and limitation of liability (to the extent permitted by MA law); indemnity; governing law Massachusetts; dispute resolution (lawyer to decide arbitration vs courts; MA consumer law 93A considerations); changes to terms. [Healthline terms; standard SaaS]
4. **Medical Disclaimer** — keep the site's warm voice but add: explicit "not a substitute for care from a licensed clinician who knows your history"; emergency line ("if you are in crisis call 988 / local emergency"); eating-disorder resources (NEDA/ANAD helplines); named high-risk groups (pregnancy, diabetes/insulin, kidney disease, history of disordered eating, under 18) told to consult first; placement on every goal-track page, the coaching page, and above any calculator — not footer only. [Healthline/Mayo pattern]
5. **Editorial Policy** — evidence hierarchy and the 1–5 evidence score defined; sourcing (primary literature, guidelines; no press releases); author + reviewer on every article; review cadence by content type; AI-use statement (whether/how generative tools are used and always human-reviewed); reader feedback route; corrections link. [Healthline process; Trust Project]
6. **Contributor Guidelines & COI Disclosure** — ICMJE-style form: paid work, grants, equity, speaking, gifts, brand partnerships (any supplement/food/diet-program/CGM/pharma relationship in last 36 months); disclosure printed on author page and per-article where relevant; Cochrane-style rule: no article on a topic where the author has a commercial relationship; credentials verified (CDR lookup) before publishing; photo and bio truthfulness. [Cochrane; ICMJE; Examine]
7. **Sponsored Content Policy** — categories refused (supplements, diet programs, weight-loss drugs/telehealth, CGMs/wearables, foods the site rates, alcohol); allowed (kitchen tools, books, cookware, grocery delivery); label wording ("Sponsored by X — Relish wrote this, X did not see it before publication"); sponsor gets no preview, no approval, no influence on ratings; sponsorship revenue reported annually on the "How we make money" page; affiliate disclosure adjacent to links. [The Markup; PBS underwriting standard]
8. **Corrections Policy** — three levels: Correction (factual error; noted at top with date), Clarification (misleading but not wrong), Retraction (article withdrawn; page remains with explanation); public corrections log; corrections@ address; turnaround target (48 h acknowledge). [ProPublica; The Markup]
9. **Accessibility Statement** — WCAG 2.2 AA target; known issues list; testing method; contact and response time; date. Generate from W3C's statement generator. [W3C]
10. **Last-reviewed Policy** — define "Published", "Updated" (content changed) and "Reviewed" (expert re-checked, no change needed); who may review (credentialed reviewer for clinical claims); cadence: goal tracks 6 months, evidence-graded articles 12 months, or on new major trial/guideline; show all three dates. [Healthline medical-review dating]

**Lawyer vs template vs self-written:**

| Document | Route | Est. cost |
|---|---|---|
| Privacy Policy + MHMDA section | Generator draft → lawyer review | $119/yr + $300–700 review |
| Terms of Use | Generator draft → lawyer review | included above |
| Coaching Agreement + informed consent + intake | **Lawyer must draft** (MA health law) | $1,000–2,500 |
| Medical Disclaimer | Self-write → lawyer glance | $0–200 |
| Editorial, Contributor/COI, Sponsored, Corrections, Last-reviewed | Self-write from benchmarks | $0 |
| Accessibility Statement | W3C generator | $0 |
| WISP (201 CMR 17) | Mass.gov checklist template | $0 |

## Adjacent-field connections (what other domain does this touch?)
- 07-platform-analytics-tech: cookieless analytics choice, consent capture on coaching intake, data-retention automation, breach-response runbook.
- 04-content-editorial: editorial/COI/corrections policies are the editorial workflow made public.
- 06-growth-email-community: MHMDA consent language in the email signup if any health-related segmentation is used ("tell us your goal" is arguably health data).
- 01-product-ux: disclaimer placement and accessibility are UX decisions.

## Open questions / what we could not verify
- Whether "which goal track are you on?" email segmentation is "consumer health data" under MHMDA (broad definition suggests yes; treat as yes).
- Whether Notion's DPA and data residency satisfy GDPR for EU coaching clients (check Notion's current DPA; consider storing intake in a purpose-built tool).
- Massachusetts's own comprehensive privacy bill status (several pending in 2025–26; not enacted as of this research — verify).
- Arbitration clause enforceability against MA consumers (lawyer).

## Sources
[1] What the HIPAA Privacy Rule doesn't apply to — Accountable HQ — https://www.accountablehq.com/post/what-the-hipaa-privacy-rule-doesn-t-apply-to-non-covered-entities-apps-and-employers — (2025, compliance guide)
[2] Complying with FTC's Health Breach Notification Rule — FTC — https://www.ftc.gov/business-guidance/resources/complying-ftcs-health-breach-notification-rule-0 — (2024, regulator guidance)
[3] Health Breach Notification Rule final rule — Federal Register — https://www.federalregister.gov/documents/2024/05/30/2024-10855/health-breach-notification-rule — (2024, regulation)
[4] FAQ: Washington's My Health My Data Act — Stoel Rives — https://www.stoel.com/insights/publications/faq-washington-states-my-health-my-data-act — (2024, law-firm guide)
[5] Washington My Health My Data Act — IAPP — https://iapp.org/resources/article/washington-my-health-my-data-act-overview — (2024, overview)
[6] 201 CMR 17.00 Standards for the protection of personal information — Mass.gov — https://www.mass.gov/regulations/201-CMR-1700-standards-for-the-protection-of-personal-information-of-residents-of-the-commonwealth — (regulation)
[7] GDPR consent requirements for health data — Momentum — https://www.themomentum.ai/blog/gdpr-consent-requirements-health-data — (2025, compliance guide)
[8] Our editorial process — Healthline — https://www.healthline.com/about/process — (2026, policy page)
[9] Our approach to content integrity — Healthline — https://www.healthline.com/about/content-integrity — (2026, policy page)
[10] About us — Examine — https://examine.com/about/ — (2026, policy page)
[11] Cochrane's new Conflict of Interest Policy — Cochrane Training — https://training.cochrane.org/resource/cochrane-new-conflict-interest-policy — (2020, policy)
[12] ICMJE disclosure of relationships and activities — https://www.icmje.org/recommendations/browse/roles-and-responsibilities/author-responsibilities--conflicts-of-interest.html — (policy)
[13] Ethics Policy — The Markup — https://themarkup.org/ethics — (policy page)
[14] Corrections — ProPublica — https://www.propublica.org/corrections — (policy/log page)
[15] Trust Indicators — The Trust Project — https://thetrustproject.org/trust-indicators/ — (standard)
[16] Digital accessibility under Title III of the ADA — American Bar Association — https://www.americanbar.org/groups/business_law/resources/business-law-today/2025-august/digital-accessibility-under-title-iii-ada/ — (2025, legal analysis); stats: https://wcagsafe.com/blog/ada-lawsuit-statistics
[17] Terms of service and privacy policy cost — ContractsCounsel — https://www.contractscounsel.com/b/terms-of-service-and-privacy-policy-cost — (2026, marketplace data)
[18] Iubenda or Termageddon — Termageddon — https://termageddon.com/iubenda-or-termageddon-which-privacy-policy-generator-is-for-you/ — (2025, vendor comparison)
[19] W3C Accessibility Statement Generator — https://www.w3.org/WAI/planning/statements/ — (tool)
[20] 201 CMR 17.00 compliance checklist for small business — Mass.gov — https://www.mass.gov/info-details/201-cmr-1700-compliance-checklist — (regulator)
