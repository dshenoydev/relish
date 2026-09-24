---
title: Community platforms and moderation for a nutrition audience — what to pick, when, and how to keep health claims honest
queen: 06-growth-email-community
worker: community
date: 2026-09-23
topic_tags: [community, discord, circle, discourse, skool, substack-chat, moderation, health-claims, ugc, office-hours, licensure, ftc-endorsements]
meta_level: base
relish_relevance: medium
confidence: medium
sources_count: 13
---

## Summary (5 sentences max)
Relish's homepage already sells a "community" that does not exist; the honest and sustainable version for a 1–3 person editorial team is *no platform yet* — replies to the letter go to a human inbox, and an async "office hours" form feeds Q&A back into the newsletter. Most creator communities die: over 70 % of Discord servers with 100+ members go inactive within six months, and CMX reports most community teams run with 2–4 moderators and often no full-time staff [1][2]. When the confirmed list passes ~1,000 (the 90-9-1 rule implies ~10 active posters), Discourse (open source; hosted from $100/mo; self-host on a small VPS) suits a citation-first knowledge audience, while Circle ($89–199/mo) suits paid coaching cohorts [3][4]. Geneva was absorbed into Bumble BFF in Sept 2025 and is not a viable choice [5]. Moderation must forbid individualized diet/medical advice (Massachusetts protects the LDN title but does not license "nutrition care", so the risk is liability and trust, not licensure) and follow Discord-style "contradicts medical consensus and likely to cause harm" standards for misinformation [6][7].

## Key findings (bulleted, each with an inline source [n])
- **Platform matrix (Sept 2026 pricing).**
  | Platform | Cost | Own/export | Async vs live | SEO-indexed | Mod tooling | Email/Notion integration | Fit |
  |---|---|---|---|---|---|---|---|
  | Discord | Free | No (export limited) | Live chat | No | AutoMod, bots | Webhooks | Younger, chaotic; dies fast [1] |
  | Discourse hosted | Free tier (limited) / Pro $100 / Business $500 | Yes, full | Async threads | Yes | Excellent (trust levels, flags) | API, webhooks | Best for evidence Q&A [3] |
  | Discourse self-host | ~$6–12/mo VPS | Yes | Async | Yes | Excellent | API | Needs ops time |
  | Circle | Pro $89 / Business $199 (+1–2 % fees) | Export | Both + courses/events | Partial | Good | Zapier/API (Business) | Paid cohorts [4] |
  | Skool | Hobby $9 (10 % fees) / Pro $99 (2.9 %+30c) | Export | Async + courses | No | Basic | Limited | Gamified paid groups [8] |
  | Slack | Free (90-day history) | No | Live | No | Weak | Webhooks | Wrong vibe |
  | Substack Chat | Free with Substack | No | Live-ish | No | Minimal | None | Only if list mirrors on Substack |
  | Reddit (own sub) | Free | No | Async | Yes | AutoMod | None | Audience exists but self-promo taboo |
  | Facebook Groups | Free | No | Async | No | OK | None | Older demo; zero ownership |
  | None (email replies + monthly Zoom) | $0 | n/a | Async | n/a | n/a | Native | **Phase 0** |
- **Why communities die.** 70 %+ of 100+-member Discord servers inactive within six months [1]; CMX: 60 % of 1k–10k-member communities run on 2–4 moderators, 16 % have no full-time staff, scope expands without headcount [2]. Always-on chat demands presence a small team cannot give; scheduled, async rituals (weekly thread, monthly AMA) survive.
- **Health-claim moderation standards.** Discord's policy actions health information that "directly and unequivocally contradicts the most recent consensus reached by the medical community" *and* is likely to cause harm; personal experience is allowed [7]. r/nutrition: no dietary activism, no medical-advice requests, no self-promotion, research-sharing template requiring author/institution/journal [9]. Substack is hands-off, which is why it has a documented health-misinformation problem [10].
- **Licensure and liability.** MA M.G.L. c.112 §§201–210 protects the LDN title; unlicensed people may give nutrition advice but not use the title [6]. The exposure is negligence/consumer-protection, not licensure — hence "educational, not individual clinical advice" language and routing individual questions to the RD contributor.
- **FTC endorsement rules for UGC.** Testimonials and member "results" need disclosure of any material connection (free coaching, affiliate) and cannot imply typical results without substantiation; "results not typical" is insufficient [11]. Before/after photos in a nutrition community are both an FTC and an eating-disorder-safety hazard.
- **Recipe UGC.** Require a licence grant (non-exclusive, perpetual, credited) in the community terms; attribute adaptations; add a food-safety line for canning/fermentation; coaching clients posting recipes are "endorsers" under the FTC guides [11].

## What Relish should do with this (concrete: feature, article, data, policy, or process)
**Phase 0 (now, $0).** Remove or soften the homepage `CommunitySection` claim to "a growing group of readers who write back"; set `reply_to: hello@` and *answer replies*; add an "Ask the RD" Notion form (name optional, no health details field, checkbox "I understand this is general education"); Dr. Mehra answers 3–5 per month in the letter — this is the community and the content at once. Needs from Amit: Notion form; a decision on the homepage copy.
**Phase 1 (≥1,000 confirmed, ~3 h/week available).** Discourse: self-host on a $12 VPS or hosted; categories: Ask the evidence, Cook this, Goal tracks (3), Meta. Rituals: weekly recipe thread (Fri), monthly myth debate, quarterly AMA. Seed with 20 invited coaching clients and repliers. Needs: hosting decision, ~$12–100/mo, a volunteer-mod invitation.
**Phase 2 (paid coaching cohorts exist).** Circle Professional for cohort spaces + events; keep Discourse public. Needs: $89/mo, Stripe.
**Moderation policy (template, publish at /community-rules):**
1. Education, not prescription: no individualized diet or medical advice; "see your RD/physician" for personal questions.
2. Cite or soften: claims about foods/diets link a source or are phrased as experience.
3. No supplement, MLM or affiliate promotion; no product links without mod approval.
4. No before/after photos, calorie-count bragging, or extreme-restriction content; ED resources (NEDA) pinned; crisis content escalates to mods within 24 h.
5. Contributors' answers are educational; the RD holds an LDN but is not your clinician.
6. Respect and privacy: do not post others' health details; consider not posting your own.
7. Misinformation: removed with an explanatory note and a link to the evidence page; repeat → mute.
8. 16+ only.
Enforcement: two volunteer mods plus the RD; keyword AutoMod for supplement brands and "cure"; weekly 30-min mod check-in.

## Adjacent-field connections (what other domain does this touch?)
- 03-coaching-behavior-change: group accountability is a behaviour-change lever; a cohort space is where it lives.
- 05-equity-culture-identity: South Asian and diaspora food threads need cultural moderators, not just clinical ones.
- 10-business-strategy-legal: community terms, licence grant, and the FTC disclosure line.

## Open questions / what we could not verify
- CMX's hours-per-100-members figure could not be located in web-accessible summaries.
- Discourse's "Free plan" scope (page-view limits) is vaguely described on the pricing page.
- Whether Massachusetts bills (e.g. SD.2101) changed nutrition-care licensure in 2026.

## Sources
[1] Discord server inactivity statistic (70 % of 100+ member servers inactive within 6 months) — https://peakbot.pro/blog/how-to-revive-dead-discord-server-2026 — (2026, blog; unaudited)
[2] CMX 2025/2026 Community Industry Report — https://www.cmxhub.com/community-industry-report and 2025 PDF — https://43963373.fs1.hubspotusercontent-na1.net/hubfs/43963373/2025%20CMX%20Community%20Industry%20Report.pdf — (2025–2026, industry survey)
[3] Discourse pricing — https://www.discourse.org/pricing — (2026, pricing page)
[4] Circle pricing — https://circle.so/pricing — (2026, pricing page)
[5] Geneva absorbed into Bumble BFF (Sept 2025) — https://techcrunch.com/2025/09/18/bumble-bffs-revamped-app-is-here-focusing-on-friend-groups-and-community-building/ — (2025, news)
[6] Massachusetts M.G.L. c.112 §201 (LDN definitions) and Mass.gov licensing — https://malegislature.gov/Laws/GeneralLaws/PartI/TitleXVI/Chapter112/Section201 ; https://www.mass.gov/dietitians-and-nutritionists-licensing — (statute/agency)
[7] Discord, Addressing Health Misinformation — https://support.discord.com/hc/en-us/articles/4470228640279-Addressing-Health-Misinformation — (2022, platform policy)
[8] Skool pricing 2026 — https://kourses.com/skool-pricing/ — (2026, blog summarising vendor pricing)
[9] r/nutrition rules — https://www.reddit.com/r/nutrition/ — (community rules)
[10] Substack health-misinformation critique — https://speterdavis.substack.com/p/the-ailing-health-of-the-substack — (2024, essay)
[11] FTC Endorsement Guides: what people are asking — https://www.ftc.gov/business-guidance/resources/ftcs-endorsement-guides-what-people-are-asking — (2023, guideline)
[12] Joan Westenberg, "Why I chose Discourse over Discord" — https://blog.discourse.org/2025/10/on-building-communities-in-public-why-i-chose-discourse-over-discord/ — (2025, blog)
[13] Inbox Collective, why some newsletters run private communities — https://inboxcollective.com/why-some-newsletters-have-private-communities-for-their-subscribers/ — (blog)
