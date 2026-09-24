---
title: Revenue models and unit economics for a solo-founder evidence-first nutrition site
queen: 10-business-strategy-legal
worker: w2-revenue
date: 2026-09-23
topic_tags: [revenue, membership, coaching, pricing, unit-economics, sponsorship, affiliate, b2b, p&l]
meta_level: base
relish_relevance: high
confidence: medium
sources_count: 18
---

## Summary (5 sentences max)
Relish has six plausible revenue lines; only three are compatible with "no supplements, no conflicts": membership, coaching, and B2B/licensing (plus grants). The current $320/mo coaching price is above the $100–200/mo band that Precision-Nutrition-style coaches charge and only makes sense if it buys roughly 2–3 hours of RD time per month plus async messaging, which at realistic contractor rates ($60–100/hr for a private-practice RD) leaves a healthy 40–55% gross margin. A 12-month base-case P&L for a solo founder plus three part-time contributors reaches break-even around month 9–11 on ~350 members at $8/mo plus 12–15 coaching clients, with total year-1 cash need of roughly $25–35k. Sponsorship and affiliate income are small at Relish's scale (health newsletter CPMs $15–40; Amazon books/kitchen 4.5%) and carry the highest corruption risk, so they should be capped and category-restricted or skipped in year one. The right sequence is email → coaching (cash now) → membership (compounding) → B2B (year 2).

## Key findings (bulleted, each with an inline source [n])
- **Membership anchors.** Examine+ is $19/mo, $180/yr, $799 lifetime, with student/senior discounts up to 50%; Examine cut from $29 to $19 expecting a short-term revenue hit of up to 20% offset by lower churn [1][2]. Peter Attia's membership is $19/mo or $149/yr; Alan Aragon's research review $10/mo [3][4]. A whole-foods library with fewer pages than Examine should launch below $10/mo.
- **Conversion reality.** Substack's guidance says 5–10% free→paid, but the observed median is ~3% and most launches see 0.5–2%; long-tenure free subscribers convert 3–5× better and usually after month 6 [5][6]. Plan on 2–3% of an engaged email list, not 10%.
- **Platform take.** Substack keeps 10% + Stripe 2.9% + $0.30; Memberful is $49/mo + 4.9%; Ghost charges 0% platform fee (Stripe only); Outseta $47/mo + 2% [7][8][9]. On a $8/mo product, a 10% take is material; Ghost- or Stripe-direct on the existing Cloudflare stack is cheapest.
- **RD cost basis.** BLS median wage for dietitians/nutritionists was $73,850 (May 2024), $35.50/hr; 25th–75th percentile $46.6k–$77.5k [10]. Private-practice RDs charge clients far more per hour than they earn salaried; as a 1099 contractor a reasonable Relish rate is $60–100/hr (my estimate, unverified).
- **Coaching price bands.** Successful Precision Nutrition coaches charge $100–200/client/mo, some carrying 50–100 clients; ProCoach software is $99/mo up to 20 clients [11][12]. $320/mo is a premium tier; it must be visibly more human (RD-led, 2 live calls + async) to justify.
- **Coaching unit economics (per client-month):** $320 revenue − Stripe ~$9.60 − RD time 2.5 h × $80 = $200 → ~$110 contribution (34%); with a 1.5-h model → $190 (59%). A single part-time RD at 10 hrs/week supports ~15 clients at 2.5 h each.
- **Sponsorship CPMs.** Health/wellness newsletter sponsorships run ~$15–35 CPM (Paved/beehiiv benchmarks), premium niches to $40–100; a 20k-subscriber newsletter with 60% opens justifies ~$700–800 per primary placement [13][14]. At 3,000 subscribers that is ~$60–100 per send — not worth the trust cost.
- **Affiliate.** Amazon Associates pays 4.5% on Books and Kitchen [15]; FTC requires clear, conspicuous disclosure near the link [16]. At $50 average order that is $2.25/sale; only meaningful at scale, and supplements (the high-commission category) are ruled out by policy.
- **B2B/corporate wellness.** Nutrition programs commonly price at $10–25 PEPM; general wellness platforms $2–12 PEPM; health-coaching add-ons $1–50 PEPM; 83% of large and 56% of small US firms offer wellness programs; median $600/employee well-being incentive (KFF 2025) [17][18]. A 200-employee South Asian-heavy employer at $12 PEPM = $28.8k/yr — one contract equals ~300 members.
- **Auto-renewal law is not optional.** Massachusetts 940 CMR 38.00 (effective Sept 2, 2025) requires cancellation to be as easy as sign-up, in the same medium, and renewal reminders 5–30 days before charge for terms longer than a month [19]. Federal ROSCA still applies after the click-to-cancel rule was vacated (see FTC raw file).

## What Relish should do with this (concrete: feature, article, data, policy, or process)
**Price architecture (proposal):** Free library (all articles readable, all sources visible — the trust layer must never be paywalled) → Member $8/mo or $72/yr (tools: TDEE, meal-plan generator, grocery generator, printable templates, community Q&A, early access) → Coaching $320/mo RD-led, or a $120/mo small-group cohort (8 people, 1 RD, 4 weekly calls) as the accessible tier → B2B $10–15 PEPM. Founding-member pricing ($5/mo locked for life for first 200) uses the anchoring/commitment effect and generates testimonials that are real.

**12-month P&L, base case (solo founder unpaid; 3 contributors as 1099; all figures USD; assumptions explicit):**

| Month | Email list | Members ($8) | Coaching clients ($320) | Revenue | Contributor pay | Tools/infra | Legal/ins (amortised) | Net |
|---|---|---|---|---|---|---|---|---|
| 1–3 (avg) | 400→1,200 | 0 | 2 | 640 | 1,800 | 150 | 450 | −1,760 |
| 4–6 (avg) | 2,500 | 60 | 6 | 2,400 | 2,400 | 200 | 450 | −650 |
| 7–9 (avg) | 4,500 | 180 | 10 | 4,640 | 3,200 | 250 | 450 | +740 |
| 10–12 (avg) | 7,000 | 350 | 14 | 7,280 | 4,000 | 300 | 450 | +2,530 |
| **Year 1 total** | | | | **~44,900** | **~34,200** | **~2,700** | **~5,400** | **~+2,600** |

Assumptions: 2.5–5% of list converts to member by month 12; coaching RD paid $80/hr × 2.5 h/client; writers paid $300–400/article at ~4 articles/mo plus $150 per medical review; tools = Cloudflare/Notion/Resend/Plausible/Stripe; legal = $2,500 one-time (policies + coaching agreement) + insurance ~$1,200/yr (GL + professional + media) + LLC/annual report fees; founder salary $0. **Lean case** (1% conversion, 6 clients): ≈ −$14k. **Upside case** (5% conversion, 20 clients, one $25k B2B pilot in Q4): ≈ +$38k. Cash need to fund the trough: $10–15k base, $25–35k lean. Figures are modelled, not sourced.

**Sequence:** months 0–3 email + coaching waitlist (cash from 2–5 clients funds contributors); months 3–6 launch founding membership; months 6–12 cohort tier + one B2B pilot; never: display ads, supplement affiliates, sponsored articles in year one.

**Hard ethics line for sponsorship (if ever):** no supplements, no diet programs, no GLP-1/telehealth, no CGMs, no food brands whose products the site rates; allowed: kitchen tools, books, cookware, grocery delivery — labeled per FTC and in a public "how we make money" page.

## Adjacent-field connections (what other domain does this touch?)
- 06-growth-email-community: the whole model is a function of list size and engagement; 3% conversion median is the planning constant.
- 03-coaching-behavior-change: cohort tier economics depend on group-coaching efficacy evidence.
- 07-platform-analytics-tech: Stripe + Cloudflare Workers + Ghost-style 0%-take membership; MA 940 CMR 38 cancellation flows are a build requirement.
- 04-content-editorial: contributor pay per article and per review is the largest cost line; editorial cadence is a budget decision.

## Open questions / what we could not verify
- Private-practice RD contractor rates (industry blogs cite $100–200/hr client-facing; no authoritative survey found).
- Whether a diaspora-focused employer B2B pilot is winnable without an established brand.
- Churn for sub-$10 memberships (Examine's post-price-cut churn is not public).
- Massachusetts sales-tax treatment of digital memberships (needs an accountant).

## Sources
[1] Examine Plans & Pricing — https://help.examine.com/help/plans — (2026, docs)
[2] Huge price drop on Examine+ membership — https://www.linkedin.com/pulse/huge-price-drop-examine-membership-examine-com — (2024, company post)
[3] Peter Attia MD membership — https://peterattiamd.com/subscribe/ — (2026, company page)
[4] About AARR — https://alanaragon.com/about-aarr/ — (2026, company page)
[5] What's a realistic conversion rate for paid newsletters? — Simon Owens — https://simonowens.substack.com/p/whats-a-realistic-conversion-rate — (2025, blog)
[6] Substack free to paid conversion rate: what's actually average — https://www.yana-g-y.com/p/substack-free-to-paid-conversion-rate — (2025, blog)
[7] Substack statistics 2025 — https://www.reallygoodbusinessideas.com/p/substack-statistics — (2025, blog)
[8] Ghost vs Memberful — https://ghost.org/vs/memberful/ — (2026, company page)
[9] Outseta pricing — https://www.outseta.com/pricing — (2026, company page)
[10] Dietitians and Nutritionists — BLS Occupational Outlook Handbook — https://www.bls.gov/ooh/healthcare/dietitians-and-nutritionists.htm — (2025, government statistics)
[11] Nutrition coaching: how much money can you really make? — Precision Nutrition — https://www.precisionnutrition.com/nutrition-coaching-how-much-money-can-you-really-make — (company blog)
[12] ProCoach software — Precision Nutrition — https://www.precisionnutrition.com/procoach-nutrition-coaching-software — (2026, company page)
[13] Newsletter sponsorship rates: Paved benchmarks — https://www.paved.com/blog/newsletter-sponsorship-rates/ — (2025, industry data)
[14] How much do newsletter ads cost? — beehiiv — https://www.beehiiv.com/blog/newsletter-sponsorship-cost — (2025, industry blog)
[15] Amazon Associates commission rates by category — https://azonpress.com/amazon-affiliate-commission-rates/ — (2026, blog summarising Amazon rate card)
[16] FTC affiliate disclosure — Termly — https://termly.io/resources/articles/ftc-affiliate-disclosure/ — (2025, legal blog)
[17] Corporate wellness programs cost: 2026 benchmarks — Vantage Fit — https://www.vantagefit.io/en/blog/corporate-wellness-programs-cost/ — (2026, industry blog)
[18] Wellness program costs — WellSteps — https://www.wellsteps.com/blog/2026/04/14/wellness-program-costs-the-numbers-you-need-to-know/ — (2026, industry blog citing KFF 2025)
[19] Massachusetts automatic renewal rules (940 CMR 38.00) — Churnkey — https://churnkey.co/guides/massachusetts-automatic-renewal-law — (2025, legal guide); regulation text: https://www.mass.gov/doc/junk-fee-regulations-940-cmr-3800-0/download
