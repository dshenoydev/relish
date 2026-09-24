---
title: Growth loops for an evidence-first editorial health site — lead magnets, content upgrades, quizzes, referrals, social, partnerships, year-1 benchmarks
queen: 06-growth-email-community
worker: growth-loops
date: 2026-09-23
topic_tags: [list-growth, lead-magnet, content-upgrade, quiz, referral, morning-brew, pinterest, sparkloop, beehiiv-boosts, benchmarks, welcome-series, eeat]
meta_level: double-meta
relish_relevance: high
confidence: medium
sources_count: 15
---

## Summary (5 sentences max)
The homepage already promises a "22-page myth-busting starter guide" that does not exist; making it real is Phase 0, because a lead magnet roughly doubles opt-in rates and the double-opt-in confirmation becomes the delivery moment [1][2]. Generic site-wide opt-in averages ~1.95 % (top decile ~4.8 %) while an article-specific content upgrade moved Backlinko from 0.54 % to 4.82 % and quizzes convert ~40 % of starters to leads [1][3][4]. Referral programs are the loop that built Morning Brew (30 % of subscribers at scale, 80 % of early growth), but they need a base of about a thousand engaged readers and a reward people want — stickers cost $0.25 per acquisition [5]. Paid recommendation networks (beehiiv Boosts ~$1.63 average, SparkLoop $2–7 per confirmed subscriber) are the only reliable *paid* channel for a small editorial list [6][7]. Health/wellness email engagement is above average (opens ~48 %, clicks ~1.5 %, healthy unsubscribes <0.5 %), so the list, once built, retains well [8].

## Key findings (bulleted, each with an inline source [n])
- **Opt-in baselines.** Sumo (vendor data, ~2 bn views): average 1.95 %, bottom quartile 0.8 %, top 10 % 4.77 % [1]. Adding a lead magnet to a popup roughly doubles conversion (mobile 3.8 → 7.7 %; desktop 1.8 → 4.7 %) [1]. Blog visitor → subscriber for a new site realistically lands at 0.5–2 %.
- **Content upgrades.** Backlinko: a post-specific checklist lifted the post's conversion from 0.54 % to 4.82 % (n>4,500), and promoting it at top *and* bottom beat bottom-only by 315 % [3]. Grow & Convert's caveat: upgrades are labour-intensive per post; do them for the 5–10 pages that carry 80 % of traffic.
- **Quizzes.** Interact (80 M leads, vendor data): 40.1 % of quiz starters become leads, stable since 2013; service providers near 50 % [4]. A "Which goal track are you?" quiz whose result is emailed is a natural fit for Lean/Strength/Longevity.
- **Referral loops.** Morning Brew: milestone tiers (3 → premium newsletter, 5 → stickers ≈ $1.25 cost, 10 → Insider community, 15/25/50/100/1,000 escalating), referral accounted for 80 % of growth pre-paid and ~30 % at 1.5–2.5 M [5]. Premature under ~1,000 engaged subscribers (too few sharers, fraud is trivial); a DIY version is a `ref` code in the Notion row + a counter in KV.
- **Paid recommendations.** beehiiv Boosts: $1–15 CPA, $1.63 average in early data, 20 % platform fee; SparkLoop paid recommendations: $2–7 per confirmed referral, 20 % fee [6][7]. Both require the list to live on their platform or via integration — a reason some editorial brands keep a Substack/beehiiv *mirror* for discovery while the canonical list lives elsewhere.
- **Email engagement benchmarks (2025).** Health & fitness open ~47.8 %, click ~1.45 % (MailerLite); all-industry open 43.5 %, click 2.1 %, unsubscribe 0.22 % (up from 0.08 % in 2024); <0.5 % unsub is fine, <0.2 % excellent [8]. Welcome emails open ~51 % (Klaviyo 2025), sequences of 3–6 emails over 7–20 days, engagement decays to ~30–35 % by email 5 [9].
- **Pinterest for food.** Food is the most-searched category on Pinterest (~52 % of ~500 M users search food); still one of the highest-RPM sources though its share of food-blog traffic fell from 6.3 % to 4.0 % 2024→2026 (Pinch of Yum data); pins drive traffic for months [10]. Recipes and myth cards are pinnable; articles are not.
- **SEO and YMYL.** Google's helpful-content/E-E-A-T guidance treats health as YMYL: author credentials, citations and review dates are ranking and trust signals — Relish's RD/CSCS/PhD bylines and "last reviewed" dates are exactly the conversion assets [11].
- **Reddit.** r/nutrition (3 M+) forbids self-promotion, dietary crusading and medical-advice requests; it has a research-sharing template that rewards citation-first posts — participate as a citer, never as a promoter [12].
- **PDF production.** Pandoc → Typst renders Markdown to a typeset PDF in CI for free (GitHub Action or `pandoc --pdf-engine=typst`); host at `/guides/myth-busting-v1.pdf` or R2 [13].

## What Relish should do with this (concrete: feature, article, data, policy, or process)
**Phase 0 (weeks 1–2) — make the promise true.** Write the guide in Markdown from the existing myth cards (each myth: claim, what the evidence says, citations, "what to do instead"); build with Pandoc+Typst in a GitHub Action; deliver the link on `/welcome` after confirmation and in the welcome email. Needs from Amit: nothing but writing time (or a decision to let Claude draft from the myth cards).
**Phase 1 (weeks 2–6) — capture everywhere it earns it.** Content upgrade on the protein article ("protein-per-dollar table, PDF"); printable 6-step protocol on each goal-track page; "Which track?" 5-question quiz → result page + email; inline mid-article form (after the first evidence block), no exit-intent popups (brand taste). Welcome series (5 emails/14 days): guide → how we grade evidence → best-of → track picker → soft coaching mention. Needs: Resend scheduled_at or a Worker for the sequence; a quiz component.
**Phase 2 (months 2–4) — distribution.** Pinterest business account with one pin per recipe and per myth card (vertical 2:3 images); Instagram/TikTok myth-card carousels reusing the site's card design; cross-post each letter to a Substack mirror with Notes, CTA back to the canonical form. Needs: image templates; a Substack account decision.
**Phase 3 (month 4+, ≥1,000 confirmed) — loops.** DIY milestone referral (3 → bonus guide, 10 → recipe deck, 25 → 30-min call with the RD); newsletter swaps with 2–3 RD-run letters; consider $200–500 of beehiiv/SparkLoop budget only if the mirror exists. Needs: reward fulfilment; a budget decision.
**Year-1 targets (organic, one writer, weekly cadence):** 300–800 confirmed by month 6, 1,000–3,000 by month 12; a viral quiz or one strong Pinterest month can double that. Track: opt-in % per page, DOI completion % (aim >70 %), welcome open %, unsub per send, complaint rate.

## Adjacent-field connections (what other domain does this touch?)
- 04-content-editorial: content upgrades are an editorial format, not a marketing bolt-on — plan them at commissioning time.
- 01-product-ux: quiz and `/welcome` page are product surfaces.
- 08-adjacent-fields: Pinterest's evergreen dynamics resemble library catalogues more than social feeds — worth a "recipes as a catalogue" nudge.

## Open questions / what we could not verify
- Most benchmark numbers are vendor-published (Sumo, Interact, Mailchimp, Klaviyo, MailerLite) with unstated selection effects; treat as order-of-magnitude.
- Whether Pinterest's traffic decline reflects algorithm shifts or food-blog saturation; either way it is a supporting channel.
- Morning Brew figures come from founder posts and vendor case studies, not audited data.

## Sources
[1] Sumo email signup benchmarks (1.95 % avg, top 10 % 4.77 %, lead magnet uplift) — https://bdow.com/stories/email-signup-benchmarks/ — (vendor data)
[2] Mailchimp single vs double opt-in study — https://mailchimp.com/help/single-opt-in-vs-double-opt-in/ — (vendor data)
[3] Backlinko, "How to boost conversions by 785 % in one day (the content upgrade)" — https://backlinko.com/increase-conversions — (case study, blog)
[4] Interact Quiz Conversion Rate Report — https://www.tryinteract.com/blog/quiz-conversion-rate-report/ — (2026, vendor data)
[5] Tyler Denk, "How Morning Brew's referral program built an audience of 1.5 million subscribers" — https://medium.com/the-mission/how-morning-brews-referral-program-built-an-audience-of-1-5-million-subscribers-3315482c1aa5 and ReferralRock summary — https://referralrock.com/blog/morning-brew-referral-program/ — (2019–2021, founder post / blog)
[6] beehiiv Boosts FAQ — https://www.beehiiv.com/support/article/14194737991319-faqs-about-grow-and-monetize-boosts — (2026, vendor docs)
[7] SparkLoop paid recommendation budgets — https://help.sparkloop.app/en/articles/7118861-understanding-paid-recommendation-budgets — (2026, vendor docs)
[8] MailerLite email benchmarks 2025 (health & fitness) — https://www.mailerlite.com/blog/compare-your-email-performance-metrics-industry-benchmarks and ActiveCampaign benchmarks — https://www.activecampaign.com/glossary/email-marketing-benchmarks — (2025, vendor reports)
[9] Klaviyo welcome email benchmarks / sequence framework — https://www.klaviyo.com/blog/welcome-email-examples and https://www.digitalapplied.com/blog/welcome-email-onboarding-sequence-2026-framework — (2025–2026, vendor/blog)
[10] Food Blogger Pro, Pinch of Yum traffic trends 2024 vs 2026 — https://www.foodbloggerpro.com/blog/pinch-of-yums-traffic-trends-2024-vs-2026/ — (2026, blog with first-party data)
[11] Google Search Central: creating helpful, reliable, people-first content (E-E-A-T, YMYL) — https://developers.google.com/search/docs/fundamentals/creating-helpful-content — (guideline)
[12] r/nutrition rules (no self-promotion, no medical advice, research template) — https://www.reddit.com/r/nutrition/ — (community rules)
[13] Pandoc + Typst Markdown→PDF — https://neilzone.co.uk/2025/01/using-pandoc-and-typst-to-convert-markdown-into-custom-formatted-pdfs-with-a-sample-template/ and https://github.com/pandoc/pandoc-action-example — (2025, docs/blog)
[14] Grow & Convert, the problem with content upgrades — https://www.growandconvert.com/conversion-rate-optimization/content-upgrade-alternatives/ — (blog)
[15] Viral Loops, Morning Brew milestone referral case study — https://viral-loops.com/blog/millions-of-subscribers-referral-program/ — (vendor case study)
