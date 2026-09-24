---
title: Newsletter content design — what gets a health email opened, read, and replied to
queen: 04-content-editorial
worker: newsletter-content-design
date: 2026-09-23
topic_tags: [newsletter, email, subject-lines, deliverability, cadence, welcome-sequence, tooling, unsubscribe]
meta_level: base
relish_relevance: high
confidence: medium
sources_count: 18
---

## Summary (5 sentences max)
Open rates are now a broken metric — Apple Mail Privacy Protection auto-fires pixels for ~46% of clients and inflated measured opens by ~18 points — so Relish should design and judge its email by clicks, replies and recipe-page visits [1][2]. The formats that scale (Morning Brew's editor-voice opener + short chunked sections at a steady 42% unique open rate across 2.5M subscribers; Lenny's single deep piece; The Browser's curated voice) share consistency, a human opener, and one idea per block [3][4]. Health/fitness benchmarks run ~47–49% measured opens and ~1.5–2.5% clicks; welcome emails open at 35–68% and a 3-email series outperforms a single welcome [5][6]. Since Feb 2024, Gmail/Yahoo require SPF+DKIM+DMARC, RFC 8058 one-click unsubscribe and <0.3% spam complaints for bulk senders, and Gmail clips HTML over 102 KB [7][8]. For a no-backend Cloudflare Pages site, Buttondown (from $9/mo, plain-text-friendly) or Beehiiv (free to 2,500) are the pragmatic choices; the design below assumes an article-triggered send with a letter from Diya on top.

## Key findings (bulleted, each with an inline source [n])
- Apple MPP marks mail as opened on preload; a study of 80,000 accounts saw opens jump 18 points post-MPP; up to 50–60% of "opens" can be artificial [1][2]. Track clicks, click-to-open, replies.
- Health & fitness benchmarks (MailerLite 2025): ~47.8–48.9% open, ~1.45% click; overall average click ~2.1% [5]. Clicks above 4% mark strong automation flows [6].
- Morning Brew: witty editor opener, headline/image/body chunks, relentless daily consistency, referral rewards; held 42% unique opens while scaling 500k → 2.5M [3]. Lenny's: one deep piece; growth inflected when Substack recommendations launched in April 2022; ~18k paid of ~377k+ free [4].
- Subject lines: shorter-than-49-characters lifted opens 12.5% in a Return Path retail study; 6–10 words best in a 260M-email analysis; one emoji can help, two reverse it; questions outperform statements by ~10 points in some datasets; personalization lifts opens ~29% and clicks ~41% (Experian) [9][10]. All vendor data, none health-specific.
- Welcome emails: 35.5% open / 3.9% click (Omnisend 2026) to 68.6% open in other sets; a three-email series generates ~90% more conversions than one [6][11].
- Gmail/Yahoo 2024 rules for >5,000/day senders: SPF, DKIM, DMARC; one-click unsubscribe per RFC 8058; honor within 2 days; spam rate <0.3% (ineligible for mitigation above it from June 2024) [7]. Gmail clips at 102 KB of HTML (images excluded) [8].
- Tooling for small publishers: Buttondown from $9/mo at 1,000 subs, free <100, developer-built and plain-text-first; Beehiiv free to 2,500 with unlimited sends, paid from $42/mo; Kit from $33/mo after Sept 2025 repricing; Resend ~$49/mo at 1,000 contacts (API-first, needs your own templates and a Worker) [12][13].
- Substack free-to-paid runs 1–3%, so a Relish list of 5,000 would yield 50–150 paying readers — not a business; the list's job is coaching leads and return visits [14].
- Plain-text vs designed HTML: no rigorous health-specific evidence found; deliverability folklore favors lighter HTML; Gmail clipping and dark-mode rendering are the concrete risks of heavy design [8]. Treat as unverified preference, not evidence.
- CAN-SPAM requires a physical address and a working opt-out honored within 10 business days; GDPR requires consent and easy withdrawal for EU readers [15].

## What Relish should do with this (concrete: feature, article, data, policy, or process)
**Article-triggered email template ("Relish, from Diya") — target 550–700 words, <60 KB HTML:**
1. **Preheader** (≤90 chars): the article's TL;DR first bullet.
2. **Letter from Diya** (120–180 words): why this article, this week; one personal detail; one sentence of doubt or nuance. Style guide: second person, present tense, one joke max, no exclamation marks, ends with a question the reader can reply to.
3. **The article** (hed, dek, evidence pips, 3-bullet TL;DR, "Read the receipts →").
4. **Two related** (title + 12-word reason each).
5. **New recipe to try** (photo, one-line reason to cook tonight, time/cost, link).
6. **One thing we got wrong / updated** (changelog line; rotate; builds trust).
7. **Footer**: "Reply and Diya reads it." · physical address · one-click unsubscribe · "We don't sell supplements. Here's how we make money."
**Subject-line formula:** [specific claim or number] + [plain-language turn]. 6–10 words, no emoji, question or verdict. Ten samples:
- Protein: how much, by bodyweight, no bro-science
- The anabolic window is more of a sliding door
- Lentils are not the villain
- Your liver does the detox. For free.
- Six small meals stoke nothing
- Eggs and cholesterol: test, don't guess
- What changes after 40 (and what doesn't)
- The roti macros Cronometer gets wrong
- Ghee: two of us disagree. Here's the table.
- A $60 billion honor system, explained
**Two sample "letter from Diya" openings:**
- "My mother called on Sunday to ask whether she should be eating more protein. She is 64 and has never once asked me a nutrition question, so I did what any daughter would do and wrote 2,800 words. Here they are."
- "I rewrote the eggs piece three times this week because the honest answer is 'it depends on which third of the population you're in,' and that's a terrible headline. It's a good article, though."
**Welcome sequence (3 emails, days 0/2/6):** (0) who Relish is, how we make money, the one article to start with, ask "what are you trying to fix?" (reply-driven segmentation); (2) Foundations reading order + the label decoder; (6) one recipe + the coaching page, soft.
**Cadence:** article-triggered (≈2/week per calendar) with a hard cap of 2 sends/week; monthly "what we updated" digest.
**Metrics:** click rate, click-to-open, reply count, recipe-page visits, unsubscribe rate per send, spam-complaint rate (<0.1% target), coaching-page visits from email.
**Compliance checklist before first send:** custom domain SPF/DKIM/DMARC (p=quarantine), List-Unsubscribe + List-Unsubscribe-Post headers, physical address, double opt-in, preference center with "articles only / recipes only / everything."
**A/B policy:** test subject lines only when a send exceeds ~2,000 recipients (below that, differences are noise); test one variable per send; log results in a shared sheet.

## Adjacent-field connections (what other domain does this touch?)
- 06-growth-email-community: list growth, referral loops, recommendations.
- 07-platform-analytics-tech: Cloudflare Worker for signup, webhook to ESP, DMARC setup.
- 10-business-strategy-legal: CAN-SPAM/GDPR, sponsorship disclosure in email.
- 03-coaching: reply-driven segmentation feeds coaching intake.

## Open questions / what we could not verify
- No health-specific evidence for plain-text vs designed email. Loops pricing not found. Real Substack/Beehiiv health-category click benchmarks unavailable. Whether an article-triggered irregular cadence hurts deliverability vs a fixed weekly slot (folklore says consistency helps; no controlled data found).

## Sources
[1] How Apple Mail Privacy Protection inflates email open rates — https://www.paubox.com/blog/how-apple-mail-privacy-protection-inflates-email-open-rates — (2024, blog)
[2] Impact of Apple MPP on open rates — beehiiv — https://www.beehiiv.com/blog/apple-mpp-open-rate — (2025, vendor analysis)
[3] How Morning Brew built a newsletter that actually gets opened — https://saasfoundersclub.org/blog/how-morning-brew-built-a-newsletter-that-actually-gets-opened — (2025, case study)
[4] Paid newsletter deep dive: Lenny Rachitsky — https://growthinreverse.com/lennys-paid-newsletter/ — (2025, case study)
[5] MailerLite email marketing benchmarks 2025 — https://www.mailerlite.com/blog/compare-your-email-performance-metrics-industry-benchmarks — (2025, vendor dataset)
[6] Welcome email statistics — Mailmodo — https://www.mailmodo.com/guides/welcome-email-statistics/ — (2026, vendor compilation)
[7] Email sender guidelines FAQ — Gmail Help — https://support.google.com/a/answer/14229414?hl=en — (2024, docs)
[8] How to keep Gmail from clipping your emails — Litmus — https://www.litmus.com/blog/how-to-keep-gmail-from-clipping-your-emails — (2024, docs)
[9] A definitive guide to email subject lines — Orbit Media — https://www.orbitmedia.com/blog/email-subject-lines/ — (2025, compilation)
[10] Subject line tests and tips — Litmus — https://www.litmus.com/blog/subject-line-tests-and-tips — (2024, vendor)
[11] How effective are welcome emails? — Campaign Monitor — https://www.campaignmonitor.com/resources/infographics/how-effective-are-welcome-emails/ — (2023, vendor)
[12] Beehiiv vs Buttondown — https://buttondown.com/alternatives/beehiiv — (2025, vendor comparison)
[13] Best newsletter platforms 2025: 15 ESPs — Paved — https://www.paved.com/blog/best-newsletter-platforms/ — (2025, comparison)
[14] Average paid subscriber conversion rate on Substack — https://www.reallygoodbusinessideas.com/p/substack-average-paid-subscriber-conversion-rate — (2025, analysis)
[15] Gmail and Yahoo bulk sending requirements — Resend — https://resend.com/blog/gmail-and-yahoo-bulk-sending-requirements-for-2024 — (2024, docs)
[16] Deep dive into the Morning Brew newsletter — The Audiencers — https://theaudiencers.com/deep-dive-into-the-morning-brew-newsletter-andy-griffiths/ — (2024, interview)
[17] Apple MPP FAQs — Mailchimp — https://mailchimp.com/help/apple-privacy-faq/ — (2024, docs)
[18] Fitness email marketing statistics — Web Tonic — https://www.webtonic.io/blog/fitness-email-marketing-statistics — (2026, compilation)
