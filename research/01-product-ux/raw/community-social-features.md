---
title: Community and social features for an evidence-first health site — what to build, what to refuse
queen: 01-product-ux
worker: community-social-features
date: 2026-09-23
topic_tags: [comments, moderation, ask-the-dietitian, community-platforms, UGC, FTC-endorsements, Section-230, MHMDA, retention, eating-disorder-safety]
meta_level: double-meta
relish_relevance: high
confidence: medium
sources_count: 16
---

## Summary (5 sentences max)
Newsrooms that closed comments (NPR 2016, Popular Science 2013, Reuters, Vice) did so because a tiny cohort produced most volume (NPR: 4,300 users wrote 67% of comments), moderation cost blew budgets, and — for science specifically — uncivil comments measurably distort how readers perceive the article [1][2]. The Guardian's analysis of 70M comments found abuse concentrates on women and writers of colour, which is exactly Relish's byline roster [3]. The NYT keeps comments only by spending 14 moderators plus a Jigsaw ML model, and its best community product is NYT Cooking's *Notes* — structured, practical, editor-curated contributions that improve the recipe [4][5]. Legally, testimonials are treated as the advertiser's own health claims under the 2023 FTC Endorsement Guides, the 2024 fake-reviews rule adds $51,744-per-violation penalties, Washington's MHMDA treats nutrition inferences as health data with a private right of action, and RDs answering individual questions across state lines drift into licensed practice [6][7][8][9]. The right v1 is therefore no comments, a question inbox that feeds an editorial Q&A column, FTC-clean testimonials, and a small paid client space on Circle later.

## Key findings (bulleted, each with an inline source [n])
- **Why comments die.** NPR: July 2016 had 491,000 comments from 19,400 people; 4,300 accounts (~0.06% of audience) produced 67% of comments; costs exceeded budget 2× in some months [1]. Popular Science: "comments can be bad for science" — citing the "nasty effect" research (Anderson et al.) where uncivil comments polarised readers' risk perception of an article [2]. Reuters and Vice pushed discussion to social platforms where communities self-police [2].
- **Abuse is not evenly distributed.** Guardian/Goldsmiths analysis of 70M comments: articles by women and people of colour drew disproportionately more blocked comments; of the 10 most-abused regular writers, 8 were women and 2 Black men [3]. Relish's contributors are an Indian woman founder, a South Asian RD, a Black strength coach and a Chinese scientist.
- **What working comments cost.** NYT: 14 moderators reviewing ~12,000 comments/day; Moderator (built with Jigsaw Perspective, trained on 16M hand-moderated comments) let them go from 10% to most articles; "NYT Picks" curation is the value layer [4].
- **The best UGC in food media is not comments.** NYT Cooking Notes are practical annotations (swaps, timing, equipment) displayed by helpfulness, and editors use them to fix recipes; The Ringer called it "the best comment section on the internet" precisely because it is task-scoped [5].
- **Testimonials are claims.** FTC 2023 Endorsement Guides: health claims made through testimonials must be substantiated as if the advertiser made them; "results not typical" disclaimers no longer save an atypical result; the FTC warned 12 health influencers in Nov 2023 [6]. 2024 Consumer Reviews and Testimonials Rule (effective Oct 21 2024): bans fake/AI/insider reviews, suppression of negatives, incentivised sentiment; $51,744 per violation [7]. The homepage's "Priya, 34 / Marcus, 41 / Devi, 28" quotes are currently fictional and would need to be replaced or labelled as illustrative.
- **Health data and inference.** Washington MHMDA: "consumer health data" includes inferences from nutrition/wellness browsing; applies to any business touching one Washington resident's data; private right of action, statutory damages up to $25,000 [8]. A "what wrecks your week" answer stored anywhere identifiable is in scope; localStorage-only, never transmitted, is the safe boundary.
- **Section 230** protects hosting third-party content but not the site's own conduct or design choices; a site that edits, curates into articles, or answers questions itself owns that content [9].
- **RD scope.** CDR/Academy: telehealth nutrition care must comply with licensure where the *client* is located; general nutrition education is broadly permitted, individualised MNT is licensed practice in many states [10]. An "Ask the dietitian" column stays on the education side only if answers are generalised, de-identified, and carry a "this is not individual advice" frame that is actually true.
- **Safe messaging.** NEDA community guidelines remove specific weights, BMIs, measurements, calories, and content glorifying thinness or weight stigma; recovery-positive language required [11]. Any UGC surface on a nutrition site inherits this policy or becomes a pro-ana vector.
- **Retention drivers.** Chartbeat: readers who visit 2 pages are 2.75× likelier to return [12]; time-of-day habit strongly predicts return [13]; newsletters remain the primary loyalty loop for editorial sites (Reuters DNR: trust and direct access, not comments, drive loyalty) [14]. No newsroom evidence found that comments themselves raise loyalty.
- **Platforms for a small paid cohort.** Circle $49–199/mo (custom domain at $89); Skool flat $99/mo with gamification/leaderboards baked in (a poor fit for eating-related communities); Mighty Networks $79–354/mo + transaction fees; Discord/Slack free but no paywall, weak discoverability, chaotic threads [15].

## What Relish should do with this (concrete: feature, article, data, policy, or process)
1. **No comments on articles or diet pages (policy, decision).** State it on `/standards`: "We don't run comments. Here's why, and here's where to send questions." Cite the NPR/Guardian data in the older-sister voice.
2. **Question inbox → Q&A column (S/M).** A single form ("Ask Relish") via Tally/Formspree or a Cloudflare Pages Function to email; fields: question, track, "may we publish this, anonymised?" checkbox, state of residence (to keep RD answers general). Triage rule: anything individual/medical gets a templated reply pointing to a licensed provider; patterns become a monthly "You asked" article by Anjali/Marcus/Lin. This is Examine's and Consumer Lab's content engine.
3. **Reader Notes on protocols and recipes, not opinions (M, later).** If UGC ever ships, scope it like NYT Cooking Notes: structured fields (swap / timing / "worked for me because…"), pre-moderated, helpfulness-sorted, NEDA-filtered (regex + human), no numbers for weight/calories. Requires a backend and a moderator budget; not v1.
4. **Testimonials made FTC-clean (S).** Replace fictional quotes with either (a) real, consented, dated quotes with typical-result framing and no outcome numbers unless substantiated, or (b) clearly labelled "Illustrative — not a real reader" until real ones exist. Add an endorsement policy line to `/standards`.
5. **Coaching-client space (M, decision + budget).** Once ≥10 paying clients: a private Circle space (custom domain plan) with weekly check-in thread per person, coach office hours, and a code of conduct adopting NEDA guidelines; no leaderboards, no streaks, no public weigh-ins. Discord as fallback only if budget is zero.
6. **Ask-the-dietitian guardrails (policy):** answers generalised, no diagnosis, no supplements, a one-line scope statement written by Anjali that matches her licence; questions from states with strict licensure answered only as education.
7. **Retention loop without community (S):** newsletter with a fixed send time (habit), "what changed since you last read" changelog on articles, saved-reading list in localStorage, and monthly "You asked" — all of which need only the email pipeline.

## Adjacent-field connections (what other domain does this touch?)
- 06 growth-email-community: the newsletter is the real community product; ESP choice and cadence.
- 10 business-strategy-legal: FTC endorsement policy, MHMDA, RD licensure, terms for any UGC.
- 05 equity-culture-identity: abuse patterns target exactly Relish's bylines; moderation is a safety issue for contributors, not just readers.
- 04 content-editorial: the Q&A column format and correction policy.
- Double-meta: "older sister" intimacy scales through *answered questions in public*, not through chat rooms — parasocial closeness is created by the editor speaking to one reader's question on behalf of many.

## Open questions / what we could not verify
- The Anderson et al. "nasty effect" study details were not fetched in this pass; cited via Popular Science's own explanation.
- NYT Cooking's exact Notes ranking mechanism (helpful votes vs. editor picks) is not documented publicly.
- State-by-state RD licensure map for general nutrition education was not compiled; Massachusetts specifics need checking before the column launches.
- Whether MHMDA applies to localStorage-only data never sent to a server has no case law; treat as low risk but document.
- Circle/Skool/Mighty pricing is from 2025–2026 comparison posts and changes often.

## Sources
[1] NPR Public Editor, NPR website to get rid of comments — https://www.npr.org/sections/publiceditor/2016/08/17/489516952/npr-website-to-get-rid-of-comments — (2016, org statement)
[2] Popular Science, Why we're shutting off our comments — https://www.popsci.com/science/article/2013-09/why-were-shutting-our-comments/ ; Nieman Lab, What happened after 7 news sites got rid of reader comments https://www.niemanlab.org/2015/09/what-happened-after-7-news-sites-got-rid-of-reader-comments/ — (2013/2015)
[3] Gardiner et al., The dark side of Guardian comments — https://www.theguardian.com/technology/2016/apr/12/the-dark-side-of-guardian-comments ; Goldsmiths record http://research.gold.ac.uk/18476/ — (2016, data analysis of 70M comments)
[4] Nieman Lab, NYT aims to open most articles to comments with Moderator/Jigsaw — https://www.niemanlab.org/2017/06/the-new-york-times-with-a-little-help-from-automation-is-aiming-to-open-up-most-articles-to-comments/ ; Digiday, How NYT moderates 12,000 comments a day https://digiday.com/media/new-york-times-moderates-12000-comments-day/ — (2017)
[5] The Ringer, How NYT Cooking became the best comment section on the internet — https://www.theringer.com/2019/02/07/food/nytcooking-comment-section — (2019, feature)
[6] FTC, Guides Concerning the Use of Endorsements and Testimonials (Federal Register) — https://www.federalregister.gov/documents/2023/07/26/2023-14795/guides-concerning-the-use-of-endorsements-and-testimonials-in-advertising ; FTC Health Products Compliance Guidance https://www.ftc.gov/business-guidance/resources/health-products-compliance-guidance — (2023, regulation)
[7] FTC, Final rule banning fake reviews and testimonials — https://www.ftc.gov/news-events/news/press-releases/2024/08/federal-trade-commission-announces-final-rule-banning-fake-reviews-testimonials — (2024, regulation)
[8] IAPP, Washington's My Health My Data Act overview — https://iapp.org/resources/article/washington-my-health-my-data-act-overview ; Lokker, what website operators must know https://lokker.com/privacy-law/washington-my-health-my-data — (2023–2025, legal)
[9] Congressional Research Service, Section 230: an overview — https://www.congress.gov/crs-product/R46751 — (2024, government)
[10] CDR, Delivery of nutrition-related services using telehealth — https://www.cdrnet.org/vault/2459/web/30%20Practice%20Tips-Delivery%20of%20Nutrition-Related%20Services%20Using%20Telehealth_December%202022.pdf ; Revised 2024 Scope and Standards of Practice for the RDN https://www.cdrnet.org/vault/2459/web//Scope%20Standards%20of%20Practice%202024%20RDN_FINAL.pdf — (2022/2024, professional guidance)
[11] NEDA, Social media community guidelines — https://www.nationaleatingdisorders.org/social-media-guidelines/ ; NEDA guest blogger guidelines (2025) — (org policy)
[12] Chartbeat, Readers who visit 2 pages are 2.75× likelier to return — https://chartbeat.com/resources/general/increase-return-visits-news-sites/ — (industry data)
[13] Contently, How time of day predicts return visits — https://contently.com/2014/03/14/its-10-pm-do-you-know-where-your-audience-is-how-time-of-day-predicts-return-visits/ — (2014, industry data)
[14] Reuters Institute Digital News Report 2025 — https://reutersinstitute.politics.ox.ac.uk/digital-news-report/2025 — (2025, survey)
[15] Circle compare page https://circle.so/compare ; Ruzuku, Skool vs Mighty Networks https://www.ruzuku.com/learn/articles/skool-vs-mighty-networks ; adtools buyer's guide https://adtools.org/buyers-guide/circle-vs-mighty-networks-vs-skool-vs-buddyboss-community-platforms-buyer-s-guide — (2025–2026, vendor/comparison)
[16] KQED, No comment! Why more news sites are dumping comment sections — https://www.kqed.org/lowdown/29720/no-comment-why-a-growing-number-of-news-sites-are-dumping-their-comment-sections — (2016, explainer)
