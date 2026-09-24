---
title: Email law and consent for a US health-content newsletter with a global audience (CAN-SPAM, GDPR/PECR, CASL, CCPA, COPPA, health-data statutes)
queen: 06-growth-email-community
worker: email-law
date: 2026-09-23
topic_tags: [can-spam, gdpr, pecr, casl, ccpa, coppa, double-opt-in, consent-records, dpa, health-data, mhmda, privacy-policy]
meta_level: meta
relish_relevance: high
confidence: medium
sources_count: 14
---

*Research summary, not legal advice. Relish should have a lawyer skim the privacy policy before launch.*

## Summary (5 sentences max)
US law (CAN-SPAM) is opt-out based and cheap to satisfy: honest headers, a postal address, a working unsubscribe honoured within 10 business days, penalties up to $53,088 per email [1]. The moment Relish mails anyone in the EU/UK or Canada, the standard flips to *provable prior consent* — GDPR Art. 7 puts the burden of proof on the sender and requires withdrawal to be as easy as signing up [2][3]; CASL requires consent before the first message and fines up to CAD 10 M per violation [4]. Double opt-in is the practical way to meet the burden of proof (established by the German BGH in 2011) and, per Mailchimp's own data, trades ~20–60 % fewer confirmed sign-ups for roughly 70 % higher opens and far fewer bounces [5][6]. Health content adds a second layer: Washington's My Health My Data Act reaches "wellness, nutrition, fitness" inferences by non-HIPAA businesses, so coaching intake data must never flow through the newsletter store [7]. The consent record schema and the deletion process below are the operational answer.

## Key findings (bulleted, each with an inline source [n])
- **CAN-SPAM (16 CFR 316).** Eight duties: no false headers, no deceptive subjects, identify ads, valid physical postal address (PO box or CMRA box is fine), clear opt-out, honour opt-out within 10 business days and keep the mechanism working 30 days after sending, no fee/login to unsubscribe, you are liable for vendors [1]. Opt-in is *not* required. A double-opt-in confirmation email is a *transactional/relationship* message (facilitates a requested transaction) and is outside the commercial rules, provided it carries no marketing [1].
- **GDPR / ePrivacy / UK PECR.** Consent must be freely given, specific, informed, unambiguous, by a clear affirmative act; pre-ticked boxes are invalid (Planet49, CJEU C-673/17, 2019) [8]; controller must be able to *demonstrate* consent and withdrawal must be as easy as giving it [2]. PECR reg. 22: no marketing email to individuals without consent, save the "soft opt-in" for existing customers of similar services (coaching clients, arguably) [3]. Art. 28 requires processor contracts: Resend offers a DPA and relies on SCCs plus EU-US DPF certification [9]; Notion offers a DPA and SCCs (no EU residency mentioned) [10]; Cloudflare has a standard DPA. Scope: Art. 3(2) applies if Relish *targets* EU residents (pricing in EUR, EU-language content, shipping); a US-English site with incidental EU sign-ups is arguably out of scope, but the cost of compliance is low enough that the honest answer is "comply anyway."
- **CASL (Canada).** Consent *before* sending a commercial electronic message; each CEM must identify the sender, give valid contact details (valid ≥60 days) and an unsubscribe mechanism actioned within 10 business days; transactional confirmations are exempt [4]. Implied consent from an inquiry lasts 6 months, from a purchase 2 years. Express consent must be proven by the sender — again, double opt-in.
- **Double opt-in norms.** BGH I ZR 164/09 (2011): single opt-in is not proof of consent; DOI is [5]. OLG Munich once held the confirmation email itself to be advertising — so keep the DOI email content-free (no offers, no "while you wait, read…") [5]. Mailchimp's study: 61 % never completed DOI in one cohort; DOI lists showed +72 % unique opens, +114 % clicks, −48 % bounces, −7 % unsubscribes versus SOI [6]. GetResponse reports 20–30 % faster list growth with SOI [6].
- **Health-data statutes.** Relish is not a HIPAA covered entity. But WA MHMDA (2024, private right of action) defines consumer health data to include information "used to infer" health, wellness or nutrition status, and explicitly reaches wellness apps and nutrition businesses [7]; Nevada SB 370 and Connecticut are similar. Newsletter emails alone (address + interest in nutrition) sit at the edge; a subscriber's stated goal ("Lean") or a quiz answer about weight edges inside. Coaching intake (weight, conditions, medications) is squarely inside and also GDPR Art. 9 special-category data.
- **COPPA (16 CFR 312).** No knowing collection of email from under-13s without verifiable parental consent; a site directed at adults is not covered but "actual knowledge" triggers duties. GDPR Art. 8 sets 13–16 by member state. Practical rule: "16+" in the sign-up copy and delete on notice.
- **CCPA/CPRA.** Applies at $25 M revenue or 100k consumers or 50 % revenue from selling data — Relish is out of scope for years, but the *rights* (know, delete, opt out of sale) are cheap to honour and the privacy policy should say Relish sells no data.
- **Massachusetts.** 201 CMR 17.00 covers name + SSN/driver's licence/financial account — email alone is out of scope; M.G.L. 93A (unfair practices) still applies to deceptive marketing. No comprehensive MA privacy statute as of 2026 (verify annually).

## What Relish should do with this (concrete: feature, article, data, policy, or process)
**Consent record (fields on the Subscribers row)**: `Email`, `Signed up` (ISO UTC), `Source` (page/form id), `Consent text v` (immutable version string of the exact sign-up wording), `IP hash` (SHA-256 with daily salt — still personal data under GDPR, keep 90 days then blank), `UA` (truncated), `Token`, `Confirmed at`, `Unsubscribed at`, `Unsub reason` (optional). Rule: keep `unsubscribed`/`complained`/`bounced` rows *forever* as a suppression list (legitimate interest — the only way to honour "don't email me" is to remember the address); delete `pending` rows after 30 days; honour erasure requests by deleting the row *and* adding the hashed address to a separate suppression set.

**Sign-up copy (v1-2026-09)**: unticked, single-purpose: "Send me the Relish letter and new articles (about weekly). You must be 16 or over. Unsubscribe in one click, any time. See our privacy policy." No bundling with coaching interest.

**DOI email**: subject "Confirm your Relish subscription"; body: one sentence, one button, "If you didn't ask for this, ignore it"; no articles, no offers [5].

**Privacy policy — model paragraphs**
- *What we collect*: "When you subscribe we store your email address, the time and page of sign-up, a hashed form of your IP address, and whether you confirmed. We do not collect health information through the newsletter."
- *Who processes it*: "Cloudflare (hosting, bot protection, cookieless analytics), Notion Labs (subscriber list), Resend (email delivery). Each is bound by a data processing agreement; transfers from the EU rely on Standard Contractual Clauses and, where certified, the EU-US Data Privacy Framework."
- *Legal basis / rights*: "Consent, which you may withdraw with the unsubscribe link. EU/UK residents may request access or deletion at privacy@…; we respond within 30 days. We never sell personal data."
- *Retention*: "Unconfirmed sign-ups are deleted after 30 days. Unsubscribed addresses are kept on a suppression list so we never email you again."
- *Children*: "Relish is for readers 16 and over."
- Cookie banner: not needed — Turnstile is designed to work without cookies and Cloudflare Web Analytics is cookieless; if any tracking pixel is ever added, revisit.

**Deletion/access process (write into `docs/privacy-ops.md`)**: request arrives at privacy@ → verify by replying from the same address → find row in Notion → export row (access) or delete + suppress (erasure) → delete Resend contact and events (Resend retains email content 30 days on free; note in reply) → respond with a short template within 30 days (GDPR) / 45 days (CCPA) → log the request in a "Privacy requests" Notion DB.

**Health specifics**: never put a subscriber's goal track, weight, or condition in a subject line or preheader; keep the coaching intake in a separate store with a separate, explicit consent; do not import coaching clients into the newsletter without their tick (the PECR soft opt-in may cover it in the UK, but explicit is cleaner).

## Adjacent-field connections (what other domain does this touch?)
- 03-coaching-behavior-change: coaching intake is health data — separate consent, separate store, and possibly a HIPAA-style discipline even though HIPAA does not apply.
- 10-business-strategy-legal: privacy policy, terms, and the physical address (a CMRA box in Massachusetts) are shared prerequisites.
- 05-equity-culture-identity: consent copy must be plain-language and readable at an 8th-grade level to be "informed".

## Open questions / what we could not verify
- Whether Notion Labs is currently DPF-certified (the DPF list page could not be fetched; Notion's help page cites SCCs only).
- Whether Massachusetts has enacted a comprehensive privacy law during 2026 (several bills, e.g. SD.2101, were pending).
- The current OLG Munich line on DOI-confirmation-as-advertising after later BGH commentary.

## Sources
[1] FTC CAN-SPAM Act: A Compliance Guide for Business — https://www.ftc.gov/business-guidance/resources/can-spam-act-compliance-guide-business — (2024, guideline)
[2] GDPR Art. 7 Conditions for consent — https://gdpr-info.eu/art-7-gdpr/ — (2016/2018, regulation)
[3] ICO Guide to PECR: electronic mail marketing — https://ico.org.uk/for-organisations/direct-marketing-and-privacy-and-electronic-communications/guide-to-pecr/electronic-and-telephone-marketing/electronic-mail-marketing/ — (2025, guideline)
[4] Canada's Anti-Spam Legislation, S.C. 2010 c. 23 — https://laws-lois.justice.gc.ca/eng/acts/E-1.6/page-1.html — (2014 in force, statute)
[5] BGH I ZR 164/09 "Double-opt-in" (2011) and OLG Munich on confirmation emails — https://iapp.org/news/a/2011-07-01-germany-two-federal-court-of-justice-decisions-on-opt-in-requir and https://www.goldberg.de/en/olg-muenchen-bestaetigungsmail-im-double-opt-in-verfahren-stellt-ohne-einwilligung-unzulaessige-werbung-dar — (2011/2012, case law summaries)
[6] Mailchimp Single vs double opt-in (study of 30k users) — https://mailchimp.com/help/single-opt-in-vs-double-opt-in/ and OptinMonster summary — https://optinmonster.com/double-optin-vs-single-optin-which-one-is-better/ — (vendor data)
[7] Washington My Health My Data Act overview — https://iapp.org/resources/article/washington-my-health-my-data-act-overview and WA AG — https://www.atg.wa.gov/protecting-washingtonians-personal-health-data-and-privacy — (2024, statute/guidance)
[8] Planet49, CJEU C-673/17 — https://www.twobirds.com/en/insights/2019/global/planet49-cjeu-rules-on-cookie-consent — (2019, case law)
[9] Resend Data Processing Addendum (SCCs, DPF) — https://resend.com/legal/dpa — (2026, legal)
[10] Notion GDPR page (DPA, SCCs, subprocessors) — https://www.notion.com/help/gdpr-at-notion — (2026, help center)
[11] Massachusetts dietitian/nutritionist licensure context (M.G.L. c.112 §201) — https://malegislature.gov/Laws/GeneralLaws/PartI/TitleXVI/Chapter112/Section201 — (statute)
[12] FTC Endorsement Guides: what people are asking — https://www.ftc.gov/business-guidance/resources/ftcs-endorsement-guides-what-people-are-asking — (2023, guideline)
[13] Google sender guidelines (unsubscribe within 2 days) — https://support.google.com/a/answer/81126 — (2024, guideline)
[14] Certified Senders Alliance permission rules (DOI in DACH) — https://certified-senders.org/email-directive/2-permission/ — (2024, industry standard)
