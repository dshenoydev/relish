---
title: Advertising claims, FTC substantiation, endorsements and health-claim law for a nutrition site that sells coaching
queen: 10-business-strategy-legal
worker: w4-ftc
date: 2026-09-23
topic_tags: [ftc, endorsements, testimonials, substantiation, rosca, weight-loss-claims, eu-health-claims, uk-cap, affiliate-disclosure, checklist]
meta_level: base
relish_relevance: high
confidence: high
sources_count: 18
---

## Summary (5 sentences max)
Because Relish sells a service (coaching, later membership), everything on the site that promotes that service is advertising under FTC Act §5, and health-related advertising claims must be backed by "competent and reliable scientific evidence" — for efficacy claims, that usually means human RCTs, not mechanism, animal or survey data. The fabricated homepage testimonials ("Priya, 34", "Marcus, 41", "Devi, 28"), the fake "438 articles" stat, and fictional credentialed contributors are, as of October 21 2024, not merely bad practice but potential per-violation civil-penalty exposure under the Consumer Reviews and Testimonials Rule (16 CFR Part 465, up to $51,744 per violation) — they must be removed before launch, not "marked illustrative". "No supplements sold" removes FDA structure/function and DSHEA labeling risk almost entirely and shrinks FTC exposure to the coaching and membership claims, which is a genuine legal moat. Weight-loss marketing has its own red-flag list (FTC "Gut Check"), subscriptions must comply with ROSCA and Massachusetts 940 CMR 38.00 even though the federal click-to-cancel rule was vacated, and EU/UK readers add little risk for editorial content but real risk for any paid food advertising. A 15-point pre-publish checklist is below.

## Key findings (bulleted, each with an inline source [n])
- **Substantiation standard.** FTC Health Products Compliance Guidance (Dec 20, 2022) replaced the 1998 supplement guide and applies to "all health-related claims" in any medium; "competent and reliable scientific evidence" = tests/studies conducted and evaluated objectively by qualified experts, generally accepted in the profession, sufficient in quality and quantity in light of the whole body of evidence; the FTC's preferred form is randomized controlled human clinical testing; animal/in-vitro studies and consumer surveys cannot substitute; the guidance also addresses claims made through content, testimonials, and "clinically proven"-type language [1][2].
- **Editorial vs advertising.** Pure editorial content is non-commercial speech and outside FTC jurisdiction; content becomes advertising when it proposes a commercial transaction or promotes the advertiser's product/service. Goal-track pages that end in a coaching upsell are mixed; the FTC looks at "net impression" of the whole page. (Analysis from the compliance guidance and endorsement guides; no Relish-specific precedent.)
- **Endorsement Guides (16 CFR Part 255, revised June/July 2023).** Endorsements must reflect honest opinions and actual experience; an endorsement cannot make a claim the advertiser could not make directly; consumer testimonials of results are treated as representing what consumers will "generally achieve" — "results not typical" no longer cures this; disclosure of the generally expected result is required (§255.2). Expert endorsements (§255.3) require the endorser to actually have the represented expertise and to have evaluated the product [3][4][5].
- **Fake testimonials are now a rule violation, not just a guide.** The Consumer Reviews and Testimonials Rule (16 CFR Part 465, effective Oct 21 2024) bans creating, buying or disseminating testimonials by people who do not exist, are AI-generated, or lack actual experience; and misrepresenting a reviewer as an insider/celebrity/expert; civil penalties up to $51,744 per violation plus consumer redress [6][7][8]. The FTC's Q&A states the rule covers testimonials on a business's own website. "Illustrative" labels are not a recognised safe harbour; the rule's core question is whether a reasonable consumer would take it as a real customer experience.
- **Fictional experts.** Displaying "Dr. Anjali Mehra, RD" or "Dr. Lin Wei, PhD, Stanford" as authors/reviewers implies expert endorsement of the content and of the coaching service; under §255.3 an expert endorser must genuinely hold the credentials; using "RD" for a non-existent person also collides with state title-protection statutes (see licensure raw file) [4].
- **Affiliate and influencer disclosure.** Any material connection (affiliate commission, free product, payment) must be disclosed clearly and conspicuously, near the link/claim, in plain words ("This post contains affiliate links; we earn a small commission") — FTC's Disclosures 101 and the 2023 guides; Amazon Associates additionally requires its own disclosure statement [9][10].
- **FDA vs FTC.** FDA governs labeling (including DSHEA structure/function claims and the disease-claim line); FTC governs advertising. A site that sells no product has no labeling exposure; writing "creatine improves strength" in an article is editorial; saying "our coaching will reverse insulin resistance" is a disease claim in an ad and needs RCT-level substantiation for the coaching itself [1][2].
- **Weight-loss red flags.** FTC "Gut Check" (2014) lists seven claims that are always false in ads (e.g., substantial loss without diet/exercise, >3 lb/week for >4 weeks, permanent loss, works for everyone) and asks media to refuse such ads; "substantial weight loss" = ≥1 lb/week for >4 weeks or >15 lb total [11]. Goop paid $145,000 in 2018 to California prosecutors for unsubstantiated product claims and agreed to make no efficacy claims without competent and reliable scientific evidence [12]; Dr. Oz's 2014 Senate grilling over "magic weight loss cure" language is the reputational archetype [13].
- **Subscriptions.** The FTC's click-to-cancel (Negative Option) rule was vacated by the 8th Circuit on July 8 2025 on procedural grounds; ROSCA (clear disclosure, express informed consent, simple cancellation), FTC Act §5 and state auto-renewal laws still apply; the FTC opened a new ANPRM in 2026 [14][15]. Massachusetts 940 CMR 38.00 (Sept 2, 2025) requires cancellation as easy as sign-up in the same medium and renewal reminders 5–30 days before charge for terms >1 month [16].
- **EU/UK.** Regulation (EC) 1924/2006 restricts nutrition and health claims in commercial communications about foods to those in the EU Register (UK keeps a GB register); it does not govern non-commercial editorial. UK CAP Code §12 (health-related products) and §15 (food and health/nutrition claims) apply to marketing communications; from 5 Jan 2026 paid-for online ads for "less healthy" foods are banned in the UK [17][18]. Implication: editorial is fine; running or hosting food ads to UK/EU readers is not worth the compliance burden.

## What Relish should do with this (concrete: feature, article, data, policy, or process)
**Must change before any paid product goes live:**
1. Delete the three fabricated quotes in `CommunitySection`; replace with a founder note or leave empty until real, consented, verifiable testimonials exist (keep name, date, permission record; show typical results or none).
2. Delete "438 articles, all cited"; show the real count computed from the CMS or a non-numeric truth ("every article lists its sources and last review").
3. Replace fictional contributors with real people (name, credential, CDR/board verification link, photo policy) or with role descriptions and no names ("Reviewed by a registered dietitian — meet the team when we launch"). Never a fake "Dr." or "RD".
4. Coaching page: no outcome promises ("lose fat", "fix your metabolism"); describe the process and the evidence for the approach; add the scope statement.
5. Auto-renew flow built to ROSCA + 940 CMR 38: price, term, renewal, cancel-in-one-click, reminder emails.
6. Affiliate disclosure component (inline, near link) and a "How we make money" page.

**Claims-review checklist (run on every article/page before publish):**
1. Is any sentence an efficacy claim about a food, nutrient, or behavior? Cite the strongest human evidence; grade it (RCT/meta > cohort > mechanism).
2. Does the page promote coaching or membership? If yes, every claim on it is advertising — apply the RCT standard to claims about the service.
3. Any disease word (diabetes, PCOS, IBS, depression, "inflammation")? Rewrite as education or add "not a treatment" framing; never "reverse", "cure", "fix".
4. Any number (%, kg, weeks)? Source it, state population and context.
5. Weight-loss language: check against the seven Gut Check claims.
6. Testimonials: real person, consent on file, dated, typical-result disclosure or none.
7. Expert names: real, credential verified, COI statement on file.
8. Affiliate/sponsor: disclosed adjacent to link; category allowed by policy.
9. Supplements mentioned (creatine, citrulline): editorial only, no purchase link, evidence-graded.
10. Absolutes ("always", "never", "the one calculator we trust") justified or softened.
11. Medical disclaimer visible on the page (not just footer) for goal tracks and coaching.
12. Last-reviewed date and reviewer set.
13. Images: no before/after bodies, no stock "experts".
14. Region: no food-brand advertising to UK/EU; editorial only.
15. Subscription copy: price, renewal, cancellation stated plainly.

## Adjacent-field connections (what other domain does this touch?)
- 04-content-editorial: the checklist is an editorial workflow step; evidence grading maps directly to the 1–5 "evidence" score on the site.
- 02-nutrition-science-data: which claims have RCT support determines what the coaching page may say.
- 06-growth-email-community: testimonial capture must be built with consent and typicality in mind from the first client.
- 10 (this queen) licensure file: fictional "RD" personas collide with title-protection law as well as §255.3.

## Open questions / what we could not verify
- Whether the FTC would treat a clearly labelled "sample testimonial (not a real reader)" as compliant — no guidance found; treat as non-compliant.
- How aggressively the FTC enforces Part 465 against small non-product sites (early enforcement has targeted review platforms and sellers).
- Massachusetts Chapter 93A private-action risk for deceptive testimonials (plausible; not researched here).

## Sources
[1] Health Products Compliance Guidance — FTC — https://www.ftc.gov/business-guidance/resources/health-products-compliance-guidance — (2022, regulator guidance)
[2] FTC issues new guidance on health-related claims — Covington — https://www.cov.com/en/news-and-insights/insights/2023/01/ftc-issues-new-guidance-on-health-related-claims-to-replace-the-dietary-supplements-advertising-guide — (2023, law-firm analysis)
[3] FTC announces updated advertising guides to combat deceptive reviews and endorsements — https://www.ftc.gov/news-events/news/press-releases/2023/06/federal-trade-commission-announces-updated-advertising-guides-combat-deceptive-reviews-endorsements — (2023, press release)
[4] 16 CFR Part 255 — Guides Concerning Use of Endorsements and Testimonials in Advertising — eCFR — https://www.ecfr.gov/current/title-16/chapter-I/subchapter-B/part-255 — (2023, regulation)
[5] Guides Concerning the Use of Endorsements and Testimonials — Federal Register — https://www.federalregister.gov/documents/2023/07/26/2023-14795/guides-concerning-the-use-of-endorsements-and-testimonials-in-advertising — (2023, regulation)
[6] 16 CFR Part 465 final rule — FTC — https://www.ftc.gov/legal-library/browse/federal-register-notices/16-cfr-part-465-trade-regulation-rule-use-consumer-reviews-testimonials-final-rule — (2024, regulation)
[7] The Consumer Reviews and Testimonials Rule: Questions and Answers — FTC — https://www.ftc.gov/business-guidance/resources/consumer-reviews-testimonials-rule-questions-answers — (2024, regulator guidance)
[8] FTC finalizes rule on consumer reviews and testimonials — Goodwin — https://www.goodwinlaw.com/en/insights/publications/2024/09/alerts-practices-cldr-ftc-finalizes-rule-on-consumer-reviews — (2024, law-firm analysis)
[9] FTC affiliate disclosure — Termly — https://termly.io/resources/articles/ftc-affiliate-disclosure/ — (2025, legal blog)
[10] Affiliate link disclosures: 2025 compliance guide — impact.com — https://impact.com/influencer/affiliate-link-disclosure/ — (2025, industry guide)
[11] Gut Check: A Reference Guide for Media on Spotting False Weight Loss Claims — FTC — https://www.ftc.gov/business-guidance/resources/gut-check-reference-guide-media-spotting-false-weight-loss-claims — (2014, regulator guidance)
[12] Goop agrees to pay $145,000 to settle false advertising lawsuit — NPR — https://www.npr.org/2018/09/07/645665387/gwyneth-paltrows-goop-agrees-to-pay-145-000-to-settle-false-advertising-lawsuit — (2018, news)
[13] Dr. Oz defends weight-loss advice at Senate hearing — CBS News — https://www.cbsnews.com/news/dr-oz-defends-weight-loss-advice-at-senate-hearing-on-diet-scams/ — (2014, news)
[14] Eighth Circuit vacates FTC click-to-cancel rule — Latham & Watkins — https://www.lw.com/en/insights/eighth-circuit-vacates-ftc-click-to-cancel-rule-days-before-compliance-deadline — (2025, law-firm analysis)
[15] FTC moves to revive click-to-cancel rule following vacatur — Crowell & Moring — https://www.crowell.com/en/insights/client-alerts/clicking-all-the-right-boxes-ftc-moves-to-revive-click-to-cancel-rule-following-eighth-circuit-vacatur — (2026, law-firm analysis)
[16] 940 CMR 38.00 Unfair and deceptive fees and negative-option offers — Mass.gov — https://www.mass.gov/doc/junk-fee-regulations-940-cmr-3800-0/download — (2025, regulation)
[17] Nutrition and health claims: guidance to compliance with Regulation (EC) 1924/2006 — GOV.UK — https://www.gov.uk/government/publications/nutrition-and-health-claims-guidance-to-compliance-with-regulation-ec-1924-2006-on-nutrition-and-health-claims-made-on-foods/nutrition-and-health-claims-guidance-to-compliance-with-regulation-ec-19242006 — (guidance)
[18] New rules and guidance for less healthy food and drink advertising — ASA/CAP — https://www.asa.org.uk/news/new-rules-and-guidance-for-less-healthy-food-and-drink-advertising.html — (2025, regulator); CAP Code §15: https://www.asa.org.uk/type/non_broadcast/code_section/15.html
