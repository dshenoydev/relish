# Cross-queen synthesis — what eleven isolated queens agree on, fight about, and still owe

**Author:** king's cross-reader · **Date:** 2026-09-23 · **Inputs:** `research/01-*/README.md` … `research/11-*/README.md` (eleven READMEs, read in full; no raw files opened) · **Method:** every proposal table, serendipity log, needs-from-Amit column and gaps section was tabulated, then compared pairwise.

Queen short names used below: **01** product-ux · **02** nutrition-science · **03** coaching · **04** editorial · **05** equity-culture · **06** growth-email · **07** platform-tech · **08** adjacent-fields · **09** innovation-frontier · **10** business-legal · **11** claude-meta-system.

A process fact that colours everything: **all eleven queens report that the subagent pool was saturated**, so nearly every raw file was written by the queen directly (09 got three spawned workers; the rest got zero). Every queen self-estimates depth at ~60% of a full worker pass. Convergences below are therefore convergences of eleven *serial* researchers reading the same open web, not of sixty independent workers; that makes the agreements somewhat less surprising and the disagreements somewhat more informative.

---

## 1. CONTRADICTIONS

Every place two or more queens recommend different things. "Better supported" is judged on the sources each queen cites in its README, not on taste.

| # | Topic | Queen A position | Queen B position | Better supported, and why | Recommended resolution for the king |
|---|---|---|---|---|---|
| C1 | **Email service provider** | **01** lists Buttondown / ConvertKit / Resend; **03** lists Resend / Buttondown / Loops; **04** recommends Buttondown (~$9/mo) or Beehiiv free tier for the article-triggered newsletter, welcome sequence and preference centre | **06** designs the entire pipeline around Resend (form → Pages Function → Notion mirror → Resend, Worker cron for digests) and states this is the owner's own stated requirement; **07** and **11** assume Resend (webhook → D1; `/newsletter-send`) | **06** — it cites the owner's requirement, Resend's pricing/limits, the Gmail/Yahoo sender rules, and produces a loop-proof architecture with kill switches. **04**'s point stands, though: Buttondown/Beehiiv give a preference centre, welcome automation and list hygiene for free, which on Resend must be built in a Worker. | Resend, per 06. Treat 04's editorial features (3-email welcome, preference centre, article-triggered send) as *requirements* on 06's Worker, not as a vendor choice. If Amit's build time is the binding constraint, Buttondown is the sanctioned fallback; Beehiiv is not (ads-oriented, conflicts with 10's no-ads stance). |
| C2 | **Prerender framework** | **01** and **04** recommend Vike or vite-react-ssg to prerender the existing Vite SPA; **11**'s whole skeleton (ADR-0001 "vite-react-pages", ADR-0003 "content modules", `/new-article` template, hooks, tests) assumes Vite + React stays | **07** decides for Astro static output with the existing React components as islands, with React Router v7 framework-mode prerender as the sanctioned interim; notes vike is 0.4.x and vite-react-ssg itself points RR7 users to RR7's built-in SSG | **07** — it is the only queen that compared the options, and its reasons (Zod content collections, `reference()` links, first-party Pagefind/sitemap/OG, Cloudflare preset, "content files are framework-agnostic so the cost of being wrong is low") are concrete. **11**'s skeleton is not wrong, just written against the current stack. | Adopt Astro as the target; do the **content schema first** (07 #1 and 11's ADR-0003 both want content-as-data), then the framework. Rewrite 11's ADR-0001/0003 and `/new-article` template for Astro content collections + MDX (which also satisfies 02's `[[cite:DOI]]` syntax). If the king wants a smaller first step, RR7 prerender is the fallback — not Vike. |
| C3 | **Coaching price ladder** | **03**: 8-week cohort $199/seat; async written coaching $119/mo (48-h reply); 1:1 RD $320/mo (intake + 2×30-min video + weekly written + weekday text, 24-h reply), 12-week taper, year-two maintenance tier | **10**: free library → $8/mo member (founding $5 for first 200) → $120/mo 8-person cohort with one RD → $320 RD 1:1 → B2B $10–15 PEPM; break-even ≈ month 9–11 on ~350 members + 14 clients. **05** adds: 2 of 10 coaching slots pay-what-you-can, disclosed. | Both agree on the load-bearing facts ($320 is top-of-market and only defensible as ~2.5 h/mo of a real RD; the persona cannot deliver it). **10** has a P&L; **03** has the delivery spec (dose, taper, reply windows, maintenance tier from the Ramadan regain data). They are complementary, not opposed. The $199/8-wk cohort (≈$100/mo) and $120/mo cohort are within noise. | Adopt 10's ladder (it is the only one with a break-even) with 03's delivery definitions per tier, 03's 12-week taper and maintenance tier, and 05's two sliding-scale slots. The $8 membership is only in 10 — see C13. |
| C4 | **Evidence pip redesign** | **01**: two-axis glyph — certainty pips (GRADE-style 1–5) + effect arrow (Examine-style); page at `/how-we-grade`. **08**: rename the 1–5 pips to legal standards of proof (beyond reasonable doubt → no admissible evidence); page at `/how-we-rate` | **02**: three signals — certainty pips · effect size · "our call", plus an explicit "I / we don't know" state; retire "Mostly vibes"; rate *named outcomes*, never whole diets; publish the vocabulary IPCC-style (confidence and likelihood as separate dials). **05** adds a "who was in this study" chip; **09** adds a supported / plausible-mechanism / unsupported "bridge" verdict for paired claims. | **02** — it surveyed six grading systems and every one separates certainty from effect from recommendation; 01's glyph is a rendering of the same idea and 08's vocabulary is a labelling choice for the certainty axis. 02's "rate outcomes, not diets" is the point the others miss (the homepage currently rates five *diets* 1–5). | One rubric: 02's three signals rendered with 01's glyph, plus 05's population chip. Decide the certainty vocabulary once (GRADE words, IPCC calibrated words, or 08's courtroom words — recommend GRADE/IPCC, keep the courtroom framing for the explainer prose). One page name; the three proposed (`/how-we-grade`, `/how-we-rate`, "How we rate evidence") must collapse to one. Re-cut the homepage diet cards as outcome ratings. |
| C5 | **"30 plants a week"** | **02**: the claim rests on a 41-vs-44-person cross-sectional subgroup; "keep the advice, disclose the evidence" | **09**: the same 85 citizen scientists; the only RCT (Stanford) found *fermented foods*, not fibre, lowered inflammatory proteins; soften the Longevity track line and rewrite step 01 to "plant variety, not a magic number", add ferments to step 03. **08**: ship a diversity counter but label it honestly (American Gut). | The evidence reading is identical (41 + 44 = 85). The difference is prescriptive. **09**'s rewrite is better supported because it cites the one RCT that points elsewhere; 08's honest counter is compatible with either. | Rewrite per 09; keep "30" as an illustration, not a target; if a counter ships (08 #29), its label says where the number came from. Longevity step 01 is a two-line edit. |
| C6 | **Analytics vendor and primitive** | **07**: Cloudflare Web Analytics now (free, no events), Plausible ($9–14/mo) or self-hosted Umami for an event taxonomy; **10** and **03**: "Cloudflare / Plausible", cookieless | **01**: the primitive should be *section dwell* and TL;DR-only exits, not pageviews (museum dwell-time); **08**: track nudge override rate and retire nudges >80% ignored; **06**: open tracking off, click tags on | No vendor disagreement. But 01's and 08's primitives require custom events, which Cloudflare Web Analytics cannot emit — so "CWA only" (10's minimal read) silently forecloses what 01 and 08 want to measure. | CWA on day one (free, no consent banner); Plausible when the first event is needed, with section-dwell (01), nudge-override (08) and email-click (06) in the taxonomy 07 drafts. Never session replay on health pages (07). |
| C7 | **Community platform and trigger** | **01**: private Circle space (~$89/mo) once coaching has ≥10 clients, NEDA-based code of conduct, no gamification. **03**: 12-step facilitation beat CBT on abstinence, so the free peer community may be a bigger asset than coaching; monthly public-commitment thread; quarterly narrative cohorts. **08**: dated 8-week cohorts need a community tool account. | **06**: no community platform until ~1,000 confirmed subscribers; "Ask the RD" answered in the letter *is* the community; then Discourse (open source, own the data), Circle only if paid cohorts exist | These are two different objects. 01/03/08 describe a *client* space that is part of the coaching deliverable (gate: clients). 06 describes a *reader* community (gate: subscribers), and its "make promises true before growing them" trust argument is strong. 03's "community > coaching" claim is the one real tension, and its evidence (AA vs CBT) is about a free, ritualised peer group, not a forum. | Two products, two triggers. Client space when cohorts exist (Practice Better already includes messaging — see C9 — so Circle may be redundant). Reader community at ≥1,000 subs, Discourse. Until then, 03's public-commitment thread and 06's "Ask the RD" both live inside the email. |
| C8 | **Streaks, gamification, "runs"** | **01**, **03**: no streaks, no deposit contracts, no gamification (03: "if ever, with repair/freeze and misses-don't-reset copy"); **01**'s Circle is "no gamification" | **08**: refuse streaks / variable rewards / paid repair / time gates, but *borrow* teach-by-doing onboarding, four-act lessons, no-fail-state, session zero, "the run" (8-week track with visible map, debrief, New Game+); **08** and **04**: retrieval practice + spacing ("remember this" FSRS email, 3-question retrieval quiz) | All agree on the loss-aversion mechanics. The apparent clash is vocabulary: 08's Borrow/Adapt/Refuse list is the only one that distinguishes exploitationware from progression design, and 08/04's retrieval practice is the only "gamification-adjacent" item with high-utility learning evidence. | Adopt 08's Borrow/Adapt/Refuse list as the policy text (01 #11 and 03 #17 become its Refuse column). "No gamification" in 01/03 is read as "no Refuse-column mechanics". Retrieval quizzes are allowed. |
| C9 | **Coaching backend / delivery stack** | **03**: Practice Better Plus (~$89/mo) for programs, HIPAA messaging and payments, Stripe Payment Links, "SPA links out, no backend"; but 03 #13 (alliance check, adaptive escalation) needs Workers + D1. **08**: backend/auth choice "D1/KV or Supabase". | **06**, **07**: everything on Cloudflare (Functions, KV → D1, Workers); **10**: Stripe Checkout, never hold card data. | Three queens (03, 06, 07) land on Cloudflare KV/D1; nobody argues for Supabase. Practice Better is the only proposal that avoids building a client backend at all. | Practice Better + Stripe for the coaching *service* (no client data in Relish's own store, which also shrinks the MHMDA/201 CMR 17 surface 10 and 06 warn about). Cloudflare D1 only for the newsletter/analytics joins 07 wants. Drop Supabase. |
| C10 | **Personas: keep assigning work to them, or retire them** | **01** ("copy review by Anjali/Marcus personas"), **02** ("named methodology owner: Dr. Lin Wei persona", "physician reviewer"), **05** ("persona owner sign-off"), **09** ("Marcus persona sign-off", "Dr. Mehra persona sign-off", "Dr. Lin Wei persona review") continue to route review to the personas as editorial voices | **10**: fictional credentialed personas are a rule violation (16 CFR 465 fake testimonials; §255.3 expert endorsements; state title-protection statutes) and must be removed or replaced with real verified people *before launch* (LEGAL MUST-FIX #3). **08**: same §255.3 flag. **04**: "the single biggest editorial decision Amit must make". **11**: `reviewedBy: null` until a real credentialed reviewer exists. **03**: $320 is unsupportable because the named RD is a persona. | **10** — it cites the rule, the penalty ($51,744 per violation) and the date (Oct 21 2024). 01/02/05/09 are not wrong to want review; they are using "persona sign-off" as shorthand for a reviewer who does not exist. | Every "persona sign-off" in every table is re-read as "sign-off by a real named reviewer, or none". Personas may survive as *pen names for voice* only if no credential is attached; any "RD", "PhD", "CSCS", "MS" claim requires a real verified holder (10's Verified Contributor programme). This is decision D1 below and blocks more proposals than any other single decision. |
| C11 | **Testimonials** | **01**: replace fictional testimonials with consented real quotes *or* "illustrative" labels | **10**, **08**: remove them; fake testimonials are a per-se violation since 16 CFR 465 | **10** — an "illustrative" label does not cure a fabricated consumer review under Part 465. | Remove the three `CommunitySection` quotes now (S effort, no lawyer). Real consented quotes only after real clients exist (10's roadmap months 2–4). |
| C12 | **Homepage quiz / onboarding length** | **01**: a 3-question, localStorage-backed goal picker; never a long funnel; ask for email once, at ~50% scroll, for a real printable; no mobile interstitial | **03**: a 12-question WOOP "build your own guide" (wish, outcome, two obstacles, auto-drafted if-then plans, "day after a bad day") that becomes the email tailoring variable; **06**: "Which track?" quiz whose *result is emailed* (Interact 40% quiz-to-lead) | Different jobs. 01's evidence (Noom's 100-screen sunk-cost funnel) is about pre-content friction; 03's (MCII 2-year RCT) is about a tool the reader chooses to use; 06's is a growth tactic that collides with 01's "email once, for a printable". | Three-question picker on the homepage, no email. Twelve-question WOOP *inside* a chosen track; its printable output is the one thing that justifies the email ask (which satisfies 01's rule and 06's quiz-to-lead loop at once). |
| C13 | **Membership as a revenue line** | **10**: $8/mo membership is the honest, largest revenue line (Examine model); tools gated, library and sources free forever | **03**: revenue is coaching; accountability is social, not financial; no other queen models membership at all (04 and 06 design free lead magnets, 01 designs no paywall) | Only 10 has a P&L, so only 10 can be "supported". But 03's evidence that pressure devices self-select and regress is about deposit contracts, not subscriptions, so it does not contradict membership. | Accept 10's ladder provisionally; flag that *what a member gets* (10 says: TDEE/meal-plan/grocery tools, community, templates) has not been designed by 01 or 07. Gap G-P7. |
| C14 | **Newsletter send day** | **06**: default Sunday 08:00 ET (a stated default, no evidence given) | **03**: Tuesday email as an Alive!-shaped program; the site copy already promises a Tuesday email; **01**: a fixed time-of-day predicts return visits, so the send time is a product decision; **04**: cap at 2 sends/week; **08**: cap automated contact at 2/week | **03/01** — a promise already on the site plus a return-visit finding beats an unstated default. The 2/week cap is a three-queen convergence (04, 06's `MAX_SENDS_PER_DAY`, 08). | Tuesday. Coaching-program emails (03 #2) and the reader newsletter (06) are separate streams; together they must stay under 2/week per reader. |
| C15 | **Content storage format** | **11**: JS content modules now, MDX later (ADR-0003); Notion board sync with "decide if Notion or repo is source of truth" open | **07**: Astro content collections (MDX/JSON) validated by Zod; Notion is a drafting surface imported by script, never fetched at build; **06**: content index is JSON-in-repo, Notion is an owner-facing mirror; **02**: `[[cite:DOI]]` MDX syntax + `citations.json`; **08**: claim graph (YAML now, DB later) | **06/07/11** agree the repo is the source of truth. Format: 07 and 02 both need MDX; 11's "JS modules now" is a stop-gap that would be migrated within weeks under C2. | Repo is the source of truth; Notion is drafting/mirror. Go straight to MDX + frontmatter under Astro. 08's claim-graph fields (claim, provenance, Bluebook-style support signal) become optional frontmatter from day one so the "before ~30 articles" deadline 08 sets is not missed. |
| C16 | **Gating content behind a screen** | **05** #14: SCOFF screen gating Lean-track coaching *and calorie-target content* | **03** #7: ESP + SCOFF gates the coaching intake and deficit prescriptions, not reading; **01**: never put a long quiz before content; **07**: NEDA "no numbers" applies to the *assistant's personalisation*, not to articles with context | **03/07** — screening evidence (SCOFF, ESP) is about who receives a *prescription*; nothing supports screening readers of an article, and 01's friction evidence argues against it. | Gate coaching, calculators and any personalised number; never gate articles. 05's concern is met by 05 #24 (a "who this is written for / what it assumes" box on body-sensitive articles). |
| C17 | **Imagery** | **01**: commissioned photographs of *Diya's kitchen*; no AI food imagery on evidence pages; **04**: original phone photography vs illustration, AI images never or labelled | **08**: illustration policy + a 24-icon South Asian/Western pantry set (illustrator $1.5–3k) and a "kolam" design language; **07**: Cloudflare Images pipeline; **09**: AI-content policy page | 01's photography plan collides with C10 ("who is Diya in photos" is 01's own open question). 08's illustration route has no identity dependency. | Illustration-first (08) until the founder's public identity (D2) is settled; real kitchen photography after. AI imagery: never on evidence pages, labelled elsewhere — 01, 04 and 09 already agree. |
| C18 | **"Ask Relish" — three products, one name** | **01**: a question inbox feeding a monthly "You asked" column (S/M); **06**: "Ask the RD" Notion form answered in the letter (S) | **07**: "Ask Relish" v1 = a citation-grounded Claude chatbot (Worker, Turnstile, AI Gateway, ~$0.025–0.065/query, golden set, guardrails) — L effort, placed in its own "Later" phase; **09**: no LLM-generated meal plans without RD review | 01 and 06 agree and are cheap; 07 itself schedules the chatbot after the platform move and needs a real reviewer for the golden set (blocked by D1). | Ship the human inbox first under one name; reserve the chatbot name for later. 07's guardrail policy (no personalised numbers, refer-out triggers) is written now because it governs the human column too. |
| C19 | **Cohort length** | **03**: 8-week cohort; 12-week taper (weekly → biweekly → monthly); habits take 2–5 months | **08**: "the run" = 8 weeks with session zero and New Game+; **01**: "Week n of ~12"; **10**: 8-person cohort priced monthly | 03 is the only one citing habit-formation timelines; 8 and 12 are both inside its 2–5-month range. | 8-week cohort + 4-week taper = the 12-week arc 01 displays; a named maintenance block after (03's Ramadan-regain argument, seconded by 08 and 09). |
| C20 | **Chatbot / routing model** | **07**: Opus 5 default vs Sonnet 5 / Haiku 4.5 on cost, decision for Amit | **11**: Haiku 4.5 judge, Sonnet 5 chatbot, Opus 5 drafting — but 11 itself notes prompt caching favours one model per route, which conflicts with a cheap judge | Neither costed it; 11 flags the conflict honestly. | Defer; when the chatbot is built, cost both routings against 07's per-query figures. Not launch-critical. |
| C21 | **Sponsored content** | PROTOCOL context and the current trust bar: "sponsored content labeled" (i.e., permitted); **04**: publish "how we make money" *before* the first sponsored post | **10**: no sponsored articles of any kind for at least 12 months; no ads, no supplement or GLP-1 affiliates; revisit only with a firewall policy and category bans | **10** — the corruption-gradient section and the credit-rating/PBS analogies are the strongest argument in the corpus on this point. | Adopt 10's 12-month "no" list; keep 04's disclosure page because it is still needed for membership and coaching revenue. Change the trust-bar line from "sponsored content labeled" to "no sponsored content". |
| C22 | **Font families** | **01**: the Instrument Serif / Newsreader / Manrope stack is "magazine-grade"; self-host subsets, `size-adjust` fallbacks | **07**: cut to two families + mono, self-host; **08**: font licence decision required | Both want self-hosting (three-queen convergence with 01's a11y batch). Family count is taste; 07's is the performance reading. | Self-host; two text faces + mono unless 08's licence check says the third is free to embed. |

---

## 2. CONVERGENCES

Findings that three or more queens reached independently. Ranked by number of queens, then by the strength of the underlying sources (statute/rule > RCT/meta-analysis > guideline/official docs > observational > analogy).

| Rank | Finding | Queens (n) | Strongest source type cited | Confidence |
|---|---|---|---|---|
| 1 | **Fictional credentialed personas and fabricated testimonials are a legal problem, not only a trust problem.** Must be removed or replaced with verified real people before launch; `reviewedBy` stays null until then. | 03, 04, 08, 10, 11, plus 01 (testimonials "are fictional") — **6** | Rule: 16 CFR Part 465 (Oct 2024), FTC §255.3, MA c.112 §206 title protection; Google YMYL/E-E-A-T guidance | Very high |
| 2 | **"Last reviewed" must sit under the article body with a changelog, review triggers and a corrections log; three dates per article.** | 01, 02, 04, 07, 10, 11 — **6** | NHS user testing (01); Google E-E-A-T (07); NewsGuard/Trust Project criteria (10); Retraction Watch via Crossref (02) | Very high |
| 3 | **South Asian positioning is the wedge — the unoccupied quadrant is high-rigor + high-warmth + culturally specific + no products.** Lead with it; do not be "for everyone" first. | 02, 04, 05, 08, 09, 10 — **6** | Competitive audit of 12 players (04); Examine/HealthifyMe analysis (10); MASALA and IFCT/INDB data (05, 02, 09) | High |
| 4 | **Recipes and food data are first-class content; South Asian composition data (IFCT 2017 / INDB 2024) plus cost tiers are a moat nobody else has.** | 02, 04, 05, 07, 08, 09 — **6** | IFCT/INDB datasets (public, open); culinary-medicine RCTs (04); Drewnowski cost-per-nutrient (08) | High |
| 5 | **The evidence pip must be split — certainty separate from effect size and from the recommendation — with a public rubric page.** | 01, 02, 04, 05, 08, 09 — **6** | GRADE, Cochrane, USPSTF, Examine, IPCC guidance (02); Daubert (01, 08) | Very high |
| 6 | **Trust cues must live inside the article (author/reviewer strip, source list, dates, disclosure); nobody opens about pages or reads footers.** | 01, 04, 07, 08, 10 — **5** | Eysenbach; Fogg prominence; NHS footer-date testing; Chartbeat/Sillence | High |
| 7 | **Nutrition browsing and coaching intake are health data: Washington MHMDA (no size threshold), FTC HBNR and MA 201 CMR 17 apply; separate the coaching store, write a WISP, keep goals out of email subject lines.** | 01, 03, 06, 07, 10 — **5** | Statute/regulation | Very high |
| 8 | **Ban moralised food language (clean / cheat / detox / good / bad / guilt-free) in a written style guide enforced at review.** | 03, 04, 05, 08, 09 — **5** | Rozin moralisation; ED-language literature (03); linguistics reading (05) | High |
| 9 | **Retraction hygiene: at least one cited "ritual/self-control" paper (Tian 2018) and one lactose-map meta-analysis are retracted; run a retraction sweep over the corpus and a monthly source recheck.** | 02, 03, 05, 08, 11 — **5** | Retraction notices (primary); Crossref/Retraction Watch feed (02) | Very high |
| 10 | **LLMs must never generate a citation; they may only verify a fetched source against a sentence. Verification is procedural (resolve → read → quote → grade → audit → human).** | 02, 07, 09, 10, 11 — **5** | Controlled fabrication studies (18–55%); PubMed/Crossref live resolution verified (11) | Very high |
| 11 | **Massachusetts is title-protection only (c.112 §206): coach habits and publish, never say "nutritionist/dietitian/MNT" without a licensee; gate by client state; the compact is not live before 2027.** | 02, 03, 05, 08, 10 — **5** | Statute; Del Castillo (11th Cir.) | Very high |
| 12 | **Screen for eating-disorder risk (SCOFF/ESP) before any deficit prescription, and publish refer-out rules using ANAD and 988 (NEDA's helpline is gone).** | 03, 05, 07, 08, 09 — **5** | Jebeile 2019; MFP/ED treatment data; NEDA closure (primary) | High |
| 13 | **Content is data; the repo is the source of truth; Notion is a drafting mirror; typed schema (evidence, reviewer, dates, PMID-keyed citations) before more articles.** | 02, 06, 07, 08, 11 — **5** | Vox Chorus / NYT Scoop history (07); Notion API limits (06, 07) | High |
| 14 | **Email is the only owned channel; build it first, weekly letter, ≤2 sends/week, replies read by a human.** | 03, 04, 05, 06, 08, 10 — **6** (but 05 and 10 as strategy, not design) | Tate 2006 / Alive! RCT (03); AI-Overview traffic collapse (10, 04); inoculation decay (05) | High |
| 15 | **Prerender every route and emit JSON-LD (Article, MedicalWebPage.reviewedBy/lastReviewed, ProfilePage); the SPA is a soft-404 to Google and invisible to AI crawlers.** | 01, 04, 07, 10 — **4** | Google JS-SEO docs; AI-Overview click data | Very high |
| 16 | **Double opt-in, one-click unsubscribe (RFC 8058), SPF/DKIM/DMARC, physical address, 16+ rule — on day one.** | 04, 06, 07, 10 — **4** | Gmail/Yahoo sender requirements; CAN-SPAM; GDPR Art. 7; CASL | Very high |
| 17 | **No streaks, deposit contracts, calorie counters, weight graphs, before/after photos or leaderboards; refuse loss-aversion mechanics.** | 01, 03, 05, 08 — **4** | Deposit-contract regression data (03); MFP/ED data; weight-stigma mortality (05); dark-pattern taxonomy (08) | High |
| 18 | **Cookieless, aggregate analytics only (Cloudflare Web Analytics → Plausible); no session replay on health pages; no banner needed.** | 03, 06, 07, 10 — **4** | PECR / CNIL guidance | High |
| 19 | **Pharmacovigilance is the right model for surveillance: monthly source recheck (02), spam-complaint signal thresholds (06), myth surveillance (08), banned-claims lists (09).** | 02, 06, 08, 09 — **4** | Analogy, but each queen found it independently and each mapped it to a concrete loop | Medium-high (as design pattern) |
| 20 | **Weight-inclusive by default: waist-to-height over BMI, Asian BMI cutoffs (~23), no before/after photos, outcomes beyond weight.** | 01, 03, 05, 09 — **4** | Cohort data on BMI ~23.9 for South Asians (05); Food4Me (09) | High |
| 21 | **GLP-1 era: be the food-first companion, never the prescriber or affiliate; a GLP-1 companion track is the highest-intent new segment.** | 03, 09, 10 — **3** | 2025 four-society advisory (09); WW/Noom outcomes (10) | High |
| 22 | **Lapse ≠ relapse: every track ends with a pre-written bad-week script and if-then plans; check-ins are error-correction (AAR), not compliance tallies.** | 01, 03, 08 — **3** | Implementation-intention meta-analyses (d≈0.65); AAR meta-analysis (03) | High |
| 23 | **Dated cohorts with an ending and a named maintenance block (the Ramadan regain curve as the proof).** | 03, 08, 09 — **3** | Ramadan meta-analyses (~1.2 kg lost, regained in 2–5 weeks) | High |
| 24 | **The courtroom (admissibility vs weight; Daubert; standards of proof) is the cleanest mental model for the evidence UI and for contributor vetting.** | 01, 02, 08 — **3** | Analogy (FRE 702, NAS 2009 forensic report) | Medium (as framing) |
| 25 | **Museum label rules (one big idea, ≤75–100 words, admit uncertainty) should be the myth-card and section-label spec.** | 01, 04, 08 — **3** | Serrell; Smithsonian/V&A guides | Medium |
| 26 | **"How we make money" / independence page and a no-industry-ties rule are brand signals, published before any revenue.** | 01, 04, 10 — **3** | ICMJE/Cochrane COI policy; Lesser 2007 funding-bias data (10) | High |
| 27 | **Human-in-the-loop interlocks on irreversible actions (send, publish, push): dated approval file, dry-run, kill switch; no LLM ever holds a send key.** | 06, 10, 11 — **3** | Design principle; Anthropic docs (11) | High |
| 28 | **WCAG 2.2 AA pass + accessibility statement; the a11y batch is cheap and overdue.** | 01, 07, 10 — **3** | 3,117 ADA web suits in 2025 (10) | High |
| 29 | **Real physician/RD reviewer required for condition-adjacent topics (GLP-1, PCOS, menopause, bloodwork).** | 02, 10, 11 — **3** | Scope/licensure; YMYL | High |
| 30 | **Stay on Cloudflare; no new vendors beyond one analytics tool and one ESP; near-zero recurring cost.** | 02, 03, 06, 07 — **4** | Pricing/limits docs | High |

---

## 3. CROSS-POLLINATION

Every "send to queen X" / "someone should chase" item across all eleven serendipity logs. **Status** is judged from the target queen's README only: *covered* = the target already has it; *partial* = target touches it but not the specific point; *gap* = nobody has it.

| From | To | Item | Status |
|---|---|---|---|
| 01 | 02, 08 | Build the evidence rubric explicitly on Daubert factors (testability, peer review, error rate, general acceptance) | **Covered** — 02's forensic-science triple-meta and 08's standards-of-proof rubric both do this |
| 01 | 04 | Anything separated from the body by a rule is ignored (NHS): audit every trust element incl. the trust bar | **Partial** — 04 has "Reviewed on" + changelog; 10 has the in-article strip; nobody audited the trust bar itself |
| 01 | 05 | Comment abuse lands on women and writers of colour; 05 (not 06) should own moderation policy | **Gap for 05** — 06 wrote the moderation policy; 05 has none. Reassign or accept 06's |
| 01 | 10 | One legal read on MHMDA settles both the analytics choice (07) and the goal picker (01) | **Covered** — 10's policy suite covers MHMDA; 06 independently reached the same |
| 01 | 03 | Negated implementation intentions backfire: audit protocol wording for "I won't eat X" | **Covered** — 03's takeaway 1 ("add" beats "remove", d 0.51 vs 0.29) and proposal 3 |
| 01 | 06 | Time-of-day predicts return visits; the send time is a product decision | **Covered but contradicted** — 06 picked Sunday 08:00 as a default; see C14 |
| 01 | 07 | Section dwell and TL;DR-only exits as the analytics primitive, not pageviews | **Gap** — 07's taxonomy does not include dwell; see C6 |
| 02 | (anyone) | Read the full text of the 2026 ACC/AHA dyslipidemia guideline (Lp(a) "measure at least once"); be first with plain-language coverage | **Gap** |
| 02 | 05, 09 | The Indian Nutrient Databank (recipe-level, open) as product moat and community-contribution story | **Partial** — 05 #5 proposes an IFCT layer (foods, not INDB recipes); 09 does not mention INDB |
| 02 | 04 | "How we recheck sources" (three databases, OpenAlex false-positive window) is itself content | **Partial** — 11 has a weekly citation re-resolve routine; 04 has no such article |
| 02 | 03 | Purcell 2014 (rapid vs gradual loss, same regain) as a "we tell you when folk wisdom is wrong" segment | **Gap** — 03 does not cite Purcell |
| 02 | 10 | Map exactly where the coaching product crosses the MA §206 seam | **Covered** — 10's licensure file and MUST-FIX #4–5 |
| 02 | 09 | "Personalised vs population evidence" explainer (Suez 2022, Zoe marketing) | **Covered** — 09's Personalization Honesty framework |
| 03 | 04 | The 8 MI micro-copy lines as house style | **Partial** — 04 has the moral-neutral rule but not the MI lines |
| 03 | 06 | Chase the Alive! RCT's message architecture for the Tuesday email | **Gap** — 06's welcome series and digest do not use it |
| 03 | all | Tian 2018 "rituals improve self-control" is retracted; cut anywhere it appears | **Covered** — 08 flagged the same paper independently; 05 flagged a second retraction |
| 03 | 05 | Ramadan as a culturally literate maintenance article for South Asian and Muslim readers | **Covered** — 05 #21 religious-practice guides (Ramadan with IDF-DAR tiers); 09 bet #19 |
| 03 | 06 | Is the community layer a bigger asset than the coaching layer? (AA vs CBT) | **Gap / tension** — 06 defers community to 1,000 subs; see C7 |
| 03 | 01, 09 | Test any "boot camp / challenge" language against respect > toughness | **Partial** — 01 refuses dark patterns; 09 does not address the register |
| 03 | 07 | Step-care trigger (extra calls for early non-responders) needs per-client weight data | **Gap** — 07 has no per-client store (and C9 recommends none in Relish's own stack) |
| 03 | 02 | "Add" goals beat "remove" goals: pair with fibre/protein evidence for whole-foods positioning | **Gap** — 02 does not mention it |
| 03 | 10 | Own the MA §206 scope footer, informed-consent language, ANAD/988 resource list | **Covered** — 10 MUST-FIX #4 and #10 |
| 03 | 05 | Intergenerational South Asian households change both ESP screening and if-then plans | **Gap** |
| 04 | 08 | Test whether humour-structured corrections beat plain corrections (no nutrition study exists; cheap A/B) | **Partial** — 08 has the kishōtenketsu template, no humour A/B |
| 04 | 03 | Does inductive (sermon-shaped) framing change behaviour, not only belief? | **Gap** |
| 04 | 05 | The South Asian moral map of food (ghee, rice, "clean") | **Covered** — 05's "name the overlay, defend the grammar" and linguistics triple-meta |
| 04 | 01 | Food skills > cooking skills: the recipe program is a *planning* product (weekly plan + shopping list) | **Gap** — 01's own gaps list says shopping lists and calculators were not researched |
| 04 | 10 | Can a small site credibly self-certify against IFCN's 31 criteria? | **Partial** — 10 benchmarks NewsGuard/Trust Project, not IFCN |
| 04 | 09 | "Design for being quoted" by AI engines (crisp claim sentences, machine-readable grades) | **Gap in 09** — but 10 sent the same idea to 07, where JSON-LD covers the machine-readable half |
| 04 | 05 | India's front-of-pack label fight (FSSAI stalled, Supreme Court ordered) as a diaspora explainer | **Gap** |
| 05 | 04, 02 | "How a fact gets retracted" explainer (Storhaug lactose map, Jan 2025) | **Partial** — 02 has the recheck-page idea; no queen owns the article |
| 05 | 02 | eGFR 2021 race-free equation as a worked example of "cutoffs are choices" | **Gap** |
| 05 | 06 | Allcott 2019 (90% of the diet-quality gap is demand-side) is a growth thesis and a mission statement | **Gap** — 06 has no mission framing; belongs in the one-pager |
| 05 | 06 | OBBB / SNAP milestone dates through 2027 as an editorial calendar | **Gap** |
| 05 | (anyone) | "WIC-eligible South Asian pantry" piece (WIC 2024 added naan, teff, millet, amaranth) | **Gap** |
| 05 | 06, 07 | Inoculation needs boosters → argues for the email pipeline's cadence | **Covered** implicitly by 06's weekly cadence |
| 05 | 10 | Lancet permissions for the Y-Y paradox photo | **Gap** |
| 05 | 03 | PCOS (~11% prevalence in India) is the highest-intent, highest-risk audience; design intake around it | **Gap** — 03's intake gates pregnancy/insulin/bariatric/REDs, not PCOS |
| 05 | brand | Minadeo & Pope's <3% weight-inclusive TikTok finding as a positioning statistic | **Gap** — 10's positioning statement does not use it |
| 06 | 07, 11 | Notion's 2025-09 data-source split: the *data source ID* is the key, not the database | **Partial** — 07 mentions Notion import limits; 11 plans `/editorial-sync`; neither notes the data-source change |
| 06 | 11 | Cloudflare Email Routing + Email Workers make a receive-only agent trivial — the capability to *withhold* | **Partial** — 11 has interlocks on send/push, not this specific negative example |
| 06 | 08 | Recipes as a catalogue with subject headings (Pinterest half-life resembles library retrieval) | **Covered** — 08's Ranganathan facets / FRBR |
| 06 | 01 | The goal-track picker is a growth surface, not only onboarding (Interact 40% quiz-to-lead) | **Partial** — see C12 |
| 06 | 03 | MHMDA reaches "nutrition inferences": coaching intake and newsletter need a joint data map | **Gap** — 03 does not address; 10 covers the law, not the map |
| 07 | 02 | PMID overlap as a *consistency* check: two articles citing the same study with different scores = editorial bug | **Gap** |
| 07 | 01 | The librarian's reference interview → one clarifying turn before the assistant answers; A/B it | **Gap** |
| 07 | 03, 05 | Define the "no numbers" line: articles may publish TDEE/deficit with context, the assistant must not personalise | **Partial** — 03's non-numeric hunger journal and 05's SCOFF gate touch it; no joint line written |
| 07 | 11 | Cloudflare Pages→Workers drift warrants a "platform watch" routine | **Gap** — 11's routine list (newsletter, citations, sweep, deps) omits it |
| 07 | king | Vox Chorus / NYT Scoop line for the one-pager | **King action** |
| 07 | 09 | Prompt caching makes whole-library-in-context experiences cheap ("compare what Relish says about X") | **Gap** |
| 08 | (epidemiology worker) | Ramadan / Lent / Yom Kippur literature for *adherence rates*, not weight | **Partial** — 09 has a Ramadan chronobiology bet; 05 has the guides; nobody pulled adherence rates |
| 08 | (engineering) | Myth surveillance ("nutrivigilance") spike with Google Trends alone | **Gap** |
| 08 | 07 | The claim graph should carry a Bluebook-style support-signal field from day one | **Gap** — 07's schema has `citations[]` but no signal field; see C15 |
| 08 | (design historian) | Verify kolam-as-grid before building a design language on it | **Gap** |
| 08 | king | Sweep every raw file in `research/` for retracted citations before the one-pager | **Gap — king action**; 11's `/research-sweep` could carry it |
| 08 | 06 | Verify Duolingo's own streak-leniency finding from primary materials | **Gap** |
| 08 | 10 | State-by-state practice-exclusivity map (Relish sells nationally) | **Acknowledged gap** — 10's gaps say counsel must verify |
| 09 | 08, 05 | Crop residue burning → Delhi PM2.5 → the food system | **Gap** |
| 09 | 10 (and planetary) | GLP-1 as a food-demand shock: less "weight-loss diet" content, more "eat well on less appetite" | **Partial** — 10 covers the GLP-1 wave's effect on WW/Noom, not the content-positioning consequence |
| 09 | 04, 11 | NIST stool-test replicates as the template for "how to read a test kit" | **Gap** |
| 09 | 10 | FTC/FDA posture on "GLP-1 friendly" food labels (Nestlé Vital Pursuit) | **Gap** |
| 09 | 01 | The supported / plausible / unsupported "honest bridge" as a site-wide card component | **Gap** |
| 09 | 06 | Boston hospital night-shift workforce as a local acquisition channel | **Gap** |
| 09 | 02 | Source MTNR1B and CYP1A2 slow-metaboliser prevalence in South Asians (chai timing, late dinners) | **Gap** |
| 09 | (anyone) | Wildfire smoke and diet: a "what we don't know" page | **Gap** |
| 10 | 01 | Design the in-article trust strip as the primary trust surface (Eysenbach + Fogg) | **Covered** — 01 #2, #3, #4 |
| 10 | 05 | HealthifyMe + Novo Nordisk: the diaspora incumbent is now a drug channel — "the one that isn't selling you Ozempic" | **Gap** |
| 10 | 07 | Structured citations so AI answers attribute Relish rather than absorb it | **Covered** — 07's JSON-LD plan |
| 10 | 03 | Design the coaching product for the 2027 compact world (RD in a compact state) | **Gap** |
| 10 | all | Strictest regime (940 CMR 38 + MHMDA) as the design spec | **Covered** — 06 designs to MHMDA; 07's privacy pack |
| 11 | 04, 05 | MAP-Elites as a content calendar: (track × life-stage × cuisine) grid, commission empty cells | **Partial** — 04 has a linear 12-week calendar; no grid |
| 11 | 10 | Routines act as Amit (GitHub/Gmail): who signed the newsletter? | **Gap** |
| 11 | king | Sequence queens in waves; PROTOCOL v2 with wildcard/devil's-advocate workers | **King action** |
| 11 | 10 | EU AI Act Art. 50 editorial-control exemption makes the review state machine a legal artifact | **Partial** — 10 lists an AI-use statement; does not analyse Art. 50 |
| 11 | king | `/deep-research` already implements adversarial claim voting; use it as the verification tier | **King action** |
| 11 | 07 | Prompt caching favours one model per route, conflicting with a cheap judge; cost both | **Gap** — see C20 |

Summary: 78 items; 17 covered, 19 partial, 38 gaps, 4 king actions. The densest unowned clusters are (a) South-Asian-specific content leads (INDB, WIC pantry, FOP labels, crop burning, MTNR1B/CYP1A2, PCOS intake), (b) analytics primitives (dwell, override rate, per-client step-care data), and (c) legal sub-questions (GLP-1 labels, routine identity, Art. 50, practice-act states, Lancet permissions).

---

## 4. NEEDS-FROM-AMIT — master list

De-duplicated union of every needs-from-Amit column, checklist and must-fix table. Queen in brackets. Items in **bold** block three or more proposals.

### 4a. Accounts to create (or enable)

| # | Account | Queens | Unlocks |
|---|---|---|---|
| A1 | **Resend** (free tier; domain `news.<domain>`; two sending-only keys; webhook) | 03, 06, 07, 08, 11 | Subscribe pipeline, DOI, welcome series, digests, `/newsletter-send`, nudge instrumentation, FSRS email, "email me this list" |
| A2 | **Notion internal integration** (workspace exists) + Subscribers, Campaigns, Privacy-requests, Ask-the-RD databases | 06, 07, 10, 11 | Owner-visible mirror, campaign approval surface, editorial board sync, live article counter |
| A3 | **Cloudflare additions** on the existing account: Turnstile widget, KV namespaces `relish-subs` / `relish-camp`, one Worker (`relish-campaigns`), Email Routing (`hello@`, `privacy@`, `unsub@`), R2 bucket, Cloudflare Access on preview URLs; later D1 and Workers Static Assets | 06, 07, 11 | Everything server-side |
| A4 | **Stripe** (Checkout / Payment Links; never hold card data) | 03, 07, 10 | Coaching tiers, membership, ROSCA-compliant subscription flow |
| A5 | Practice Better Plus (~$89/mo) | 03 | Coaching programs, HIPAA messaging, intake, payments without a Relish backend |
| A6 | Plausible (~$9–14/mo) *or* a VPS for self-hosted Umami | 03, 07, 10 | Event taxonomy, attrition instrumentation, section dwell, nudge override rate |
| A7 | Anthropic Console (API key, spend cap) | 07, 11 | "Ask Relish" chatbot, promptfoo evals in CI, routing policy, LLM-assisted source checks (02, optional) |
| A8 | Google Search Console (+ custom domain) | 04, 07 | Indexing, sitemap, YMYL monitoring |
| A9 | claude.ai Pro/Max login + Claude GitHub App installed on `dshenoydev/relish` | 06, 11 | Cloud routines (weekly letter draft, citation re-resolve, monthly sweep, dep bumps) |
| A10 | GitHub repo admin on `dshenoydev/relish` (Actions enabled, push protection, Renovate, secrets) | 01, 07, 11 | CI (axe/Lighthouse/lychee/citations), push-protection, `NCBI_API_KEY` / `RELISH_CONTACT_EMAIL` secrets |
| A11 | CMRA / PO box for the CAN-SPAM footer address | 04, 06 | Any email send at all |
| A12 | LLC hygiene: registered agent, annual report, EIN, business bank account | 10 | Coaching, membership, insurance |
| A13 | Insurance broker engagement (RD professional liability, LLC general, media/E&O, cyber) | 03 (gap), 10 | First paid client |
| A14 | Community tool — Discourse ($12–199/mo) at ≥1,000 subs; Circle (~$89/mo) only if paid cohorts | 01, 06, 08 | Reader community, client space, dated cohorts |
| A15 | UptimeRobot (free) + a phone number for alerts | 07 | Monitoring, incident playbook |
| A16 | Termageddon ($119/yr) or equivalent policy generator | 10 | Nine policy pages |
| A17 | Optional: Google Postmaster Tools; Pinterest business account; Substack mirror | 04, 06 | Deliverability dashboard; recipe Rich Pins; Phase-2 distribution |
| A18 | Optional: Buttondown ($9/mo) as the ESP fallback if the Resend Worker is not built | 01, 04 | See C1 |

### 4b. API keys / tokens / secrets

| # | Key | Queens | Cost |
|---|---|---|---|
| K1 | NCBI E-utilities API key (+ a contact email for polite pools) | 02, 11 | Free |
| K2 | data.gov / USDA FoodData Central API key | 02, 04 | Free |
| K3 | Notion integration token `ntn_…` + data-source IDs for each DB (post-2025-09 API shape) | 06, 07, 11 | Free |
| K4 | Turnstile site key (public, `VITE_TURNSTILE_SITE_KEY`) + secret | 06, 07 | Free |
| K5 | Resend: two scoped sending-only keys (transactional, campaigns) + webhook signing secret | 06, 07 | Free tier |
| K6 | GitHub fine-grained token (`issues:write`) for the monthly retraction-recheck cron | 02 | Free |
| K7 | Anthropic API key as an Actions secret with a ~$100/mo cap; Console spend cap for the chatbot | 07, 11 | ≤$100/mo evals; ~$0.025–0.065/chatbot query |
| K8 | EPA AirNow API key (AQI banner on Longevity track) | 09 | Free |
| K9 | Optional: Reddit / TikTok API keys (myth surveillance); a grocery-price feed (cost-per-nutrient table) | 08 | Varies |
| K10 | Optional: Pinterest API | 04 | Free |
| K11 | Pages/Worker env: `NOTION_TOKEN`, `NOTION_*_DS_ID`, `TURNSTILE_SECRET`, `RESEND_API_KEY` ×2, `RESEND_WEBHOOK_SECRET`, `SITE_URL`, `DAILY_SALT`, `CONSENT_TEXT_VERSION`, `DRY_RUN`, `MAX_SENDS_PER_DAY`, `MAX_RECIPIENTS_FACTOR`, `ALERT_TO`, `POSTAL_ADDRESS`, `SENDING_ENABLED` (KV flag, default false) | 06 | — |

### 4c. DNS / infra access

| # | Access | Queens |
|---|---|---|
| I1 | **Custom domain**: registrar + DNS (Cloudflare zone) — nothing in 06/07 works on `*.pages.dev` | 04, 06, 07 |
| I2 | Four DNS records: `MX send.<domain>` → SES feedback; `TXT send` SPF; `TXT resend._domainkey` (DNS-only); `TXT _dmarc` p=none → quarantine after 30 clean days | 04, 06 |
| I3 | Cloudflare Pages build settings (framework preset change for Astro; env vars; Production vs Preview with `DRY_RUN=true` on Preview) | 01, 04, 06, 07 |
| I4 | Cloudflare dashboard: enable Web Analytics on the Pages project; later the Pages→Workers move | 07 |
| I5 | Cron trigger enabled on the retraction-recheck Worker | 02 |
| I6 | Confirm Git Bash on PATH for hooks (else PowerShell twins) | 11 |
| I7 | OneDrive `O:\` (already mounted) as the nightly Notion/D1 export target; R2 as the other | 07 |

### 4d. Decisions to make (each a yes/no or A/B)

**Identity and legal (block the most proposals)**

| # | Question | Queens | King's read |
|---|---|---|---|
| **D1** | **Personas: (A) recruit real, verifiable credentialed contributors and retire the fictional credentials, or (B) keep pen-name "voices" with no credential claims and accept `reviewedBy: null` and no medical-review claims?** (A third option — keep fictional RD/PhD bylines — is not legally available.) | 03, 04, 08, 10, 11 (+01, 02, 05, 09 depend on it) | A, phased: B immediately (truth pass), A within 10's months 2–4 |
| **D2** | Is Amit publicly "Diya"? Disclose the founder's real identity on `/about` and in photos? | 01, 10 | Needed before any photography or ProfilePage JSON-LD |
| D3 | Remove the three testimonials and the "438 articles" hero stat this week? | 01, 08, 10 | Yes; no lawyer needed |
| D4 | No sponsored articles, ads, supplement/GLP-1/CGM affiliates for 12 months? | 04, 10 | Yes (10) |
| D5 | Publish the annual revenue-mix numbers? | 10 | Yes |
| D6 | Add a stakeholder / editorial-independence clause to the LLC operating agreement (benefit-corp style)? | 10 | Yes; cheap now |
| D7 | Under-18s, pregnancy, insulin users, bariatric, REDs signs out of coaching scope? | 03, 08 | Yes |
| D8 | Decline paying clients who screen positive (ESP ≥3 / SCOFF ≥2)? | 03, 05 | Yes |
| D9 | Will the (real) RD also be the coach, or is coaching non-RD habit support with a separate RD tier? Contract one real RD/LDN — ideally licensed in a compact state (10)? | 03, 10 | Decide with D1 |
| D10 | Link DTC labs? (02 recommends no affiliates) | 02 | No |
| D11 | Will Relish ever hold money for deposit contracts? | 03 | No |
| D12 | Physician (MD/DO) review required for GLP-1, PCOS, menopause, bloodwork content? | 02 | Yes → recruit (P3) |
| D13 | Never link compounded/telehealth GLP-1 sellers; no "GLP-1 friendly" food affiliates? | 09, 10 | Yes |
| D14 | Which tradition of AI disclosure: `/how-we-write` page + per-article AI line, `reviewedBy: null` until real? | 09, 11 | Yes |

**Platform and product**

| # | Question | Queens | King's read |
|---|---|---|---|
| **D15** | **Astro (A) vs React Router v7 prerender (B) vs Vike (C)?** | 01, 04, 07, 11 | A (C2) |
| D16 | Approve the typed content schema (articles, recipes, contributors, PMID citations, tracks; evidence, reviewer, three dates)? MDX now vs JS modules now? | 02, 07, 08, 11 | Approve; MDX now (C15) |
| D17 | Repo (A) or Notion (B) as editorial source of truth? | 06, 07, 11 | A |
| D18 | Legacy root exports: delete (A) or move to `legacy/` (B) after tagging `v0-design-export`? | 11 | A |
| D19 | Accept the 62-line `CLAUDE.md` + `.claude/rules/` + 5 hooks + permission allowlist? | 11 | Yes |
| D20 | Analytics: CWA only (A), CWA + Plausible (B), CWA + self-hosted Umami (C)? | 03, 07, 10 | A now, B when events are needed (C6) |
| D21 | Open tracking off, click tags on? | 06 | Yes (trust-first) |
| D22 | Turnstile invisible (`interaction-only`) vs visible? | 06 | Invisible |
| D23 | Content index: JSON-in-repo (A) vs Notion Content DB (B)? | 06 | A |
| D24 | Move Pages → Workers Static Assets: now (A) or when cron/queues/D1 are first needed (B)? Workers Paid plan? | 07 | B |
| D25 | Chatbot: build at all in year 1? If so Opus 5 vs Sonnet 5; accept 11's routing policy? | 07, 11 | Defer; human inbox first (C18) |
| D26 | Client-side state (URL/localStorage) vs server store (KV/D1) for WOOP answers, "Your day" tool, reading list? | 03, 08, 09 | Client-side until accounts exist |
| D27 | Form backend for check-ins and "Ask Relish": Tally / Formspree / Pages Function → email / Notion form? | 01, 06 | Notion form (06) since the integration exists |
| **D28** | **Adopt the three-signal evidence rubric (certainty · effect · our call, with "we don't know"); retire "Mostly vibes"; pick the certainty vocabulary (GRADE / IPCC / courtroom); one page name?** | 01, 02, 08 | Yes (C4) |
| D29 | Rate named outcomes, not diets; re-rate the hero cards adding South Asian, West African/Southern, Latin American heritage diets with "fewer studies, not worse"? | 02, 05 | Yes |
| D30 | Replace BMI with waist-to-height (<0.5) in the goal tracks; ancestry-aware BMI overlay? | 05 | Yes |
| D31 | Rename the "Lean" track? | 05 | Decide with D29 |
| D32 | GLP-1 companion: fourth track (A) or Lean branch (B)? | 09 | A (10 and 03 treat it as its own segment) |
| D33 | Does South Asian content lead the site (top-level hub, not a tag)? | 05, 10 | Yes |
| D34 | Recipes in scope for year 1? Original photography (A) vs illustration (B); AI images never (A) or labelled (B)? | 01, 04, 08, 09 | Yes; B until D2; never on evidence pages |
| D35 | Font licence: keep three families or cut to two + mono? | 01, 07, 08 | Two + mono unless licence permits |
| D36 | Accept the 13 wording fixes to `lean.js`, `strength.js`, `longevity.js`, `home-part1.jsx` (fibre harmonised, egg → "Half True", delete "15% of every session")? | 02 | Yes |
| D37 | Approve the 12-week calendar and 50-title backlog; who writes (Amit alone ≈ 25–35 h/wk, or assign voices)? | 04 | Approve; staffing depends on D1 |
| D38 | Approve the update/review policy (Reviewed on + changelog + triggers: new meta-analysis, guideline change, reader flag, 12 months) and a quarterly review-calendar owner? | 01, 04 | Yes |
| D39 | Adopt the anti-dark-pattern policy and do-not-build list (calorie counter, streaks, weight graphs, before/after, leaderboards, confirmshaming, goal dates, countdowns), and 08's Borrow/Adapt/Refuse list as its text? | 01, 03, 08 | Yes (C8) |
| D40 | Adopt one language style guide (banned → preferred table; ancestry-aware never race-essentialist; "pollution/detox" banned; voice checklist as a background skill)? | 03, 04, 05, 09, 11 | Yes — merge into one file |
| D41 | Include IFCT/INDB-derived data with attribution (licence check); publish the curated South Asian subset back to GitHub under an open licence? | 02, 05 | Yes, after the licence check (L3) |
| D42 | Open Food Facts barcode lookup (ODbL, lookup-only)? | 02 | Optional |
| D43 | LLM-assisted "does this source still support this sentence" checks in the monthly cron, and which provider? | 02 | Later |
| D44 | Include a `timing` field on all 18 protocol steps and rewrite Longevity step 01 / step 05? | 09, 02 | Yes |
| D45 | Planetary stance: "co-benefits, never guilt"; no carbon calculator? | 09 | Yes |
| D46 | Home-cuisine selector (localStorage) swapping plate visuals? | 05 | Later |
| D47 | Cloudflare Access on preview URLs once real emails are collected? | 11 | Yes |
| D48 | Disable irrelevant MCP connectors per project (`deniedMcpServers`)? | 11 | Yes |
| D49 | Wave-sequence queens and add wildcard/devil's-advocate workers in PROTOCOL v2? | 11 | King's call |

**Email and growth**

| # | Question | Queens | King's read |
|---|---|---|---|
| D50 | Weekly-only for the first 3 months (A) or per-article too (B)? | 06 | A |
| D51 | Send day/time: Tuesday (site promise, 03) or Sunday 08:00 ET (06 default)? | 01, 03, 06 | Tuesday (C14) |
| D52 | Soften the homepage community copy until Phase 1? | 06 | Yes |
| D53 | Who writes the 22-page myth-busting guide, by when; or approve a Claude draft with human review? | 04, 06 | Decide with D37 |
| D54 | Let a Claude routine draft campaign copy (Notion connector only, never Status)? | 06, 11 | Yes, with 06's scoping |
| D55 | Quiz copy sign-off for "Which track?" → email result (or fold into the WOOP printable per C12)? | 06 | Fold (C12) |
| D56 | Referral rewards at ≥1,000 subs? | 06 | Later |
| D57 | Pinterest / Substack mirror in Phase 2? | 04, 06 | Later |
| D58 | Separate store + consent for coaching intake (health data)? Collect health data in the "Proven-tier" intake at all → privacy policy section? | 06, 09, 10 | Yes; via Practice Better (C9) |

**Coaching and business**

| # | Question | Queens | King's read |
|---|---|---|---|
| **D59** | **Price ladder: free library → $8 member (founding $5 × 200) → ~$120/mo cohort or $199/8-wk → $320 RD 1:1 → B2B PEPM; plus 2/10 pay-what-you-can slots?** | 03, 05, 10 | Yes (C3) |
| D60 | Retire the current $320 copy now (before a real RD exists)? | 03, 10 | Yes |
| D61 | Coaching delivery: Practice Better (A) vs Circle (B) vs custom on D1 (C)? | 01, 03, 08 | A (C9) |
| D62 | Membership at all in year 1, and what a member gets? | 10 | Yes; design the tools (gap) |
| D63 | Community trigger: ≥10 clients (client space) and ≥1,000 subs (reader community)? | 01, 06 | Both (C7) |
| D64 | Nudge tier policy and override-rate instrumentation? | 08 | Yes when Plausible exists |
| D65 | Calibration ledger with a published Brier score (a reputational commitment)? | 08 | Yes, after 12 months of ratings |
| D66 | Advisory board (South Asian endocrinologist/cardiologist, Black RD, Latino RD, ED specialist, food-access org): governance and honoraria? | 05 | Year 2 unless D1 makes it necessary |
| D67 | Translation pilot (Hindi/Gujarati/Tamil/Spanish for top 10 articles)? | 05 | Year 2 |
| D68 | B2B pilot: pursue one employer/clinic at $10–15 PEPM in months 10–12? | 10 | Later |
| D69 | Warm intro for the B2B pilot? | 10 | Later |

### 4e. People to recruit

| # | Who | Queens | Blocks |
|---|---|---|---|
| **P1** | **One real RD/LDN under contract** (ideally licensed in a Dietitian Licensure Compact state) | 03, 10 | $320 tier, cohort tier, "Ask the RD", MNT line |
| **P2** | **Two verified contributors** (CDR / NSCA / ORCID links, ICMJE COI form, public profile) | 10, 04, 11 | E-E-A-T, `reviewedBy`, people pages with `sameAs` |
| P3 | Physician (MD/DO) reviewer for bloodwork, GLP-1, PCOS, menopause | 02 | Longevity step 05, GLP-1 track |
| P4 | Massachusetts health-law / consumer-protection lawyer (one engagement; see 4g) | 02, 03, 06, 08, 10 | Coaching, policies, FTC pass |
| P5 | Insurance broker | 10 | First paid client |
| P6 | Accountant (MA sales tax on digital memberships, nexus) | 10 (gap) | Membership |
| P7 | Illustrator (24-icon pantry set) and/or photographer (real kitchen) | 01, 08 | Imagery |
| P8 | Paid community reviewer panel, 5–8 readers across cuisines | 05 | Culturally tailored content |
| P9 | Sensitivity readers per religious tradition (Ramadan, Lent, Hindu fasts) | 05 | Religious-practice guides |
| P10 | Reader-tester pool of ~20 for recipes | 04 | "Tested by" line |
| P11 | A human to read newsletter and coaching replies (may be Amit) | 03, 06 | Any reply-to send |
| P12 | Contributors of each background for the culture-coded myth series | 05 | 7-article series |
| P13 | Golden-set reviewer for the chatbot | 07 | Chatbot (deferred) |
| P14 | Moderator volunteers (at community launch) | 06 | Discourse |
| P15 | Advisory board (5 seats) and translators / native-language RDs | 05 | Year 2 |
| P16 | A design historian to verify the kolam-grid claim | 08 | Design language |
| P17 | One employer or clinic contact for the B2B pilot | 10 | Months 10–12 |

### 4f. Money to spend

| # | Item | Amount | Queens | When |
|---|---|---|---|---|
| M1 | Lawyer: coaching agreement, informed consent, intake, scope, state list, policy review, FTC pass | **$1,000–2,500** one-off (10) + ~2 h (08) | 08, 10 | Months 0–2 |
| M2 | Insurance bundle (RD professional liability, LLC general, media/E&O, cyber) | **~$1,200–2,000/yr** | 10 | Before first paid client |
| M3 | Policy generator (Termageddon) | $119/yr | 10 | Months 0–2 |
| M4 | Practice Better Plus | ~$89/mo | 03 | At first client |
| M5 | Plausible | $9–14/mo | 07 | When events are needed |
| M6 | Resend | $0 → $20/mo Pro (5k subs × weekly) | 06 | Year 1 free tier suffices |
| M7 | Anthropic API for evals (capped) and later chatbot | ≤$100/mo; ~$0.025–0.065/query | 07, 11 | When CI evals ship |
| M8 | claude.ai Pro/Max (routines) | plan cost | 06, 11 | With routines |
| M9 | Illustrator, 24-icon pantry set | **$1,500–3,000** one-off | 08 | With design language |
| M10 | Photography of a real kitchen | unpriced | 01 | After D2 |
| M11 | Community reviewer panel | $50–100 per review | 05 | Per culturally-tailored article |
| M12 | Advisory-board honoraria; translation pilot | unpriced | 05 | Year 2 |
| M13 | Discourse ($12–199/mo) or Circle (~$89/mo) | see left | 01, 06 | At community trigger |
| M14 | Cloudflare Workers Paid (if needed) | ~$5/mo | 07 | At Pages→Workers move |
| M15 | CMRA / PO box; registered agent; annual report | unpriced | 06, 10 | Months 0–2 |
| M16 | Buttondown fallback ESP | $9/mo | 04 | Only if C1 fallback |
| M17 | Writer time for the 12-week calendar | 25–35 h/week (one writer) | 04 | Ongoing |
| M18 | UptimeRobot, Cloudflare Web Analytics, NCBI, FDC, AirNow, Pagefind, Turnstile, KV | $0 | 02, 06, 07, 09 | — |

### 4g. Legal reviews (one engagement, one checklist)

| # | Review | Queens | Lawyer or self |
|---|---|---|---|
| L1 | Coaching Agreement + informed consent (five elements) + intake screen + scope-of-practice statement (MA §206) + refer-out policy | 02, 03, 08, 10 | Lawyer |
| L2 | State-eligibility list for coaching checkout (practice-act states, Florida telehealth registration) | 08, 10 | Lawyer supplies list |
| L3 | Privacy Policy incl. consumer-health-data section (MHMDA, HBNR), Terms of Use, consent text v1, 16+ rule | 06, 10 | Generator → lawyer review |
| L4 | FTC pass: testimonials, sponsored labels, coaching outcome copy, "honest claims" page | 03, 08, 10 | Lawyer ~2 h |
| L5 | MHMDA read covering analytics, goal picker, quiz answers, coaching intake (joint data map) | 01, 06, 07, 10 | Lawyer glance |
| L6 | WISP under 201 CMR 17.00 (read the official PDF; mass.gov returned 403 to 07) + HBNR breach runbook | 07, 10 | Self, Mass.gov template |
| L7 | Coaching lab policy ("coaches do not order, interpret or diagnose from labs") | 02 | Lawyer glance |
| L8 | IFCT / INDB licence check before merging data; Open Food Facts ODbL exposure | 02, 05 | Self |
| L9 | Font licences for self-hosting | 08 | Self |
| L10 | Lancet permission for the Y-Y paradox photo | 05 | Self |
| L11 | Trademark search for "Relish" in classes 41/44 | 10 (gap) | Lawyer |
| L12 | Sales-tax treatment of digital memberships in MA | 10 (gap) | Accountant |
| L13 | Routines acting under Amit's identity (who signed the newsletter); EU AI Act Art. 50 editorial-control exemption | 11 | Lawyer glance |
| L14 | FTC/FDA posture on "GLP-1 friendly" labels (only if Relish ever comments on products) | 09 | Later |
| L15 | Benefit-corp / stakeholder clause in the operating agreement | 10 | Lawyer, same engagement |

---

## 5. TOP-25 PROPOSALS

Ranked by (leverage × evidence strength) ÷ effort. Leverage counts how many other proposals or queens depend on it; evidence strength follows the convergence table; effort is the queens' own S/M/L. Ids are stable for the one-pager.

| Rank | Id | Proposal (one line) | Queen(s) | Effort | Needs from Amit |
|---|---|---|---|---|---|
| 1 | **K01** | Truth pass on the homepage: remove the three testimonials, the "438 articles" stat, and every fictional credential; ship a thinner honest homepage | 10, 01, 08 | S | D3; nothing else |
| 2 | **K02** | Apply 02's 13 wording fixes, drop the red-wine line, rewrite Longevity step 01 ("plant variety, not a magic number") and step 05 (three-tier bloodwork) | 02, 09 | S | D36, D44; physician reviewer for step 05 (P3) |
| 3 | **K03** | Decide D1 and start the Verified Contributor programme (one real RD, two verified contributors, ICMJE COI form, public profiles) | 10, 04, 11, 03 | M | D1, D2, P1, P2 |
| 4 | **K04** | `CLAUDE.md` + `.claude/rules` + 5 hooks + `/evidence-check` (`resolve.mjs` over PubMed/Crossref) + `/deploy-check` + legacy-cleanup PR | 11 | S–M | D18, D19, I6, K1 |
| 5 | **K05** | Typed content schema in the repo (articles, recipes, contributors, PMID citations, tracks; evidence three-signal fields, reviewer, three dates, optional claim-graph signal field) and move the protein article + tracks into it | 07, 11, 02, 08 | M | D16, D17 |
| 6 | **K06** | Astro migration (static output, React islands, per-page head, JSON-LD Article/MedicalWebPage/ProfilePage, real 404, sitemap, robots, Search Console) | 07, 04, 01, 10 | L | D15, I3, A8 |
| 7 | **K07** | Three-signal evidence rubric + one public "how we rate" page + re-cut homepage cards as outcome ratings (with the population chip) | 02, 01, 08, 05 | M | D28, D29 |
| 8 | **K08** | Reviewed-by block under every article body: reviewer, date, next-review-due, changelog, corrections log, report-an-error, funding line per study | 01, 04, 10, 07 | S | D38 |
| 9 | **K09** | Real subscribe pipeline: Pages Function + Turnstile + KV + Notion mirror + Resend double opt-in + one-click unsubscribe + webhook suppression; make the lead magnet real | 06, 04, 01 | M | A1, A2, A3, A11, K3–K5, I1, I2 |
| 10 | **K10** | Nine policy pages (editorial, how-we-make-money, corrections, contributor/COI, sponsored = none, last-reviewed, privacy incl. health data, terms, accessibility) + `/how-we-write` AI disclosure + `/standards` trust ledger | 10, 04, 01, 11 | M | D4, D5, D14, A16, L3 |
| 11 | **K11** | Coaching legal floor: Coaching Agreement, informed consent, ESP+SCOFF intake with gating, refer-out page (ANAD, 988), scope statement, state gate, insurance | 10, 03, 08, 05 | M | L1, L2, M1, M2, D7, D8, D9 |
| 12 | **K12** | One language style guide (banned → preferred table; ancestry-aware; pollution/detox banned; MI micro-copy lines; voice checklist as background skill) enforced at review | 03, 04, 05, 09, 11 | S | D40 |
| 13 | **K13** | Rewrite the six-step tracks as user-chosen "add" goals, two-week steps with when/where, weekly "most days" check-in, step 06 = relapse-prevention worksheet + bad-week script, `timing` field on every step | 03, 01, 09, 08 | M | Nothing (D44) |
| 14 | **K14** | A11y and hygiene batch: `<nav aria-current>`, skip link, reduced motion, 24 px targets, ≥12 px labels, self-hosted two fonts + mono, `_headers` (HSTS, CSP, immutable assets), accessibility statement, axe in CI | 01, 07, 10 | S | A10, D35 |
| 15 | **K15** | Cloudflare Web Analytics now; Plausible + event taxonomy (section dwell, TL;DR exits, email clicks, nudge override, attrition) when the first event is needed | 07, 01, 03, 08, 10 | S→M | D20, A6 |
| 16 | **K16** | Price ladder and coaching delivery: retire $320 copy; $8 member (founding $5) → cohort → RD 1:1 → B2B; two sliding-scale slots; Practice Better + Stripe Checkout; ROSCA/940 CMR 38 flow | 10, 03, 05 | M | D59–D61, A4, A5 |
| 17 | **K17** | Weekly Tuesday letter (150-word letter from the founder, one question, reply read by a human) via the campaigns Worker with DRY_RUN, kill switch, ledger, ≤2 sends/week; three-email welcome | 06, 04, 03, 08 | L | D50, D51, D54, A9 |
| 18 | **K18** | `citations.json` + `[[cite:DOI]]` + monthly retraction/correction recheck cron → GitHub issue → "sources rechecked" date; retraction sweep over the research corpus first | 02, 11, 08 | M | K1, K6, I5 |
| 19 | **K19** | South Asian heart-and-sugar hub as a top-level section (8–10 articles; waist-to-height; coconut oil, rice dose, B12, anaemia, PCOS; "name the overlay, defend the grammar") | 05, 02, 09, 10 | L | D30, D33, P3 |
| 20 | **K20** | GLP-1 companion track (protein first, fibre ramp, nausea rules, lift 2–3×, labs, exit plan) + "food-first companion" stance page; no telehealth links | 09, 03, 10 | M | D32, D13, P3 |
| 21 | **K21** | Do-not-build policy in the repo (Borrow/Adapt/Refuse list; no streaks, calorie counters, weight graphs, before/after, goal dates, confirmshaming) published as "why we will never give you a streak" | 08, 01, 03, 05 | S | D39 |
| 22 | **K22** | Three-question goal picker (localStorage, `aria-current` chip, section reorder) + front-of-book "new / updated / corrected" strip + 50-word big-idea label per section | 01, 06 | S | Nothing |
| 23 | **K23** | Curated ~2,000-food JSON (FDC + INDB/IFCT) in KV with client-side search, cost-per-serving tiers and SNAP flag; powers the protein calculator, grocery list and an honestly labelled diversity counter | 02, 05, 08, 04 | M | K2, D41, L8 |
| 24 | **K24** | Convert the six homepage myth cards into indexed `/myths/` articles on the truth-first template (museum word budget, technique named, evidence grade, source); first set: red wine, 30 plants, seed oils, alcohol, sweeteners, vitamin D testing | 04, 05, 08, 02, 09 | M | Nothing |
| 25 | **K25** | Pagefind search with facets + build-time related articles (tags + shared PMIDs, which doubles as a consistency check) + reading list | 07, 08, 01 | M | Nothing (after K06) |

Deliberately *not* in the top 25 despite strong evidence: the "Ask Relish" chatbot (07, L, blocked by D1 and by K06), the reader community (06, gated at 1,000 subs), the advisory board and translation pilot (05, year 2), the B2B pilot (10, months 10–12), the calibration ledger (08, needs 12 months of ratings), and the "Your day" timeline tool (09, L).

---

## 6. GAPS the corpus still has

Union of every queen's Gaps section, de-duplicated and clustered. Queen in brackets.

**G-A. Research-process gaps (every queen)**
- All eleven queens ran without (or almost without) workers; self-estimated depth ~60% of plan; 12–20 sources per file instead of 20–25. (01–11)
- Classic texts cited from memory and flagged, not fetched: van Gennep, Turner, Douglas, Ahrens, Pronovost, Mintz, Harris, Griggs, Nuffield ladder, Itan 2010, Hooper 2020, Helms 2014, Garthe 2011, Bellisle 1997, WHO-UMC causality categories. Needs a DOI-resolve pass before anything is published. (02, 05, 08)
- Four of 09's seven files and several of 02's evidence-map rows lean on search summaries; verification pass required. (02, 09)
- No retraction sweep over the research corpus itself has been run. (08)
- Paywalled/blocked primaries: Headspace onboarding, Examine grades and Examine+ price, NCBI docs, one Nature article, mass.gov 201 CMR 17, Contentful/Umami pricing, Serrell word counts. (01, 04, 07, 11)

**G-B. The reader (nobody talked to one)**
- No user testing or interviews with the South Asian diaspora, 30–55. Every finding is transferred from other populations. (01)
- No willingness-to-pay data; P&L conversion assumptions are Substack benchmarks. (10)
- No audit of South Asian YouTube/Instagram dietitian creators — the likely direct competitor set. (04)
- No real churn/LTV for high-touch RD coaching. (03)

**G-C. Product surfaces not designed**
- Site search UX and tag taxonomy (01 flags as the largest unaddressed surface; 07 covers the engine, not the UX; no NN/g/Baymard facet study fetched). (01, 07)
- Recipe pages, calculators (protein-by-bodyweight, fibre), printable shopping lists, weekly planning product. (01, 04)
- What a paying *member* actually gets (tools, templates). (10; not designed by 01/07)
- Internationalisation (Hindi/Gujarati/Tamil; metric/imperial). (01, 05, 07)
- OG-image generation, RSS, newsletter-from-content. (07)
- `/myth`, `/recipe`, `/design-tweak` skills; Playwright baselines on Windows; promptfoo config; Agent SDK vs `claude -p` for a server-side assistant. (11)

**G-D. Technical unknowns**
- No live Lighthouse/CrUX measurement of the deployed site; no computed contrast ratios for tinted chips. (01)
- Astro build time and Pagefind index size not benchmarked on real content; RR7 prerender not prototyped; Astro Notion loaders not evaluated. (07)
- No hands-on test of the Notion or Resend pipeline; version strings unverified; Turnstile's effect on opt-in unmeasured. (06)
- Hooks and skills not installed; `"shell": "bash"` behaviour on Windows untested; routine run caps and connector scoping read from docs only. (06, 11)
- No Workers-Paid cost model without traffic numbers. (07)

**G-E. Legal and business unknowns**
- State-by-state practice-exclusivity list; Florida telehealth registration; CSCS scope in MA; RD licensure map for "Ask the dietitian". (01, 03, 08, 10)
- Massachusetts pending comprehensive privacy legislation; sales tax on digital memberships; trademark search for "Relish". (10)
- Liability insurance cost for a MA coaching LLC; legal status of deposit contracts. (03)
- Grants/foundations for South Asian health-equity content as a fourth revenue line. (10)
- FTC actions on hormone-balancing marketers; platform misinformation policy changes 2025–26. (05)
- Official 201 CMR 17.00 text (403 on fetch). (07)

**G-F. Science content not yet researched**
- Probiotics strain-by-strain; sports-nutrition timing and performance frontier (heat, ketones, bicarbonate); children, pregnancy, older-adult protein/sarcopenia; paediatric topics. (02, 09)
- Hindu festival fasts, Jain nutrition; mustard oil/erucic acid; Lp(a) in South Asians; MASALA Bangladeshi/Pakistani sub-cohorts; multilingual MyPlate and Oldways pyramids; PREDIMED demographics; NICE NG246 wording. (05)
- Soy/hot-flash and dairy/acne meta-analyses conflict; per-gene actionability table needs primary citations; no GLP-1-specific resistance-training RCT until LEAN-PREP (2026–27); EAT-Lancet gram ranges, rice-methane share, US food-waste share; "no hibiscus-under-pollution study" stated, not proven; MTNR1B/CYP1A2 prevalence in South Asians; crop burning. (09)
- 2026 ACC/AHA dyslipidemia guideline full text. (02)

**G-G. Coaching craft**
- AI/LLM coaching evidence and the Tessa precedent. (03)
- Behaviour change for Strength and Longevity goals (all six coaching files are fat-loss-centric). (03)
- Group-facilitation craft; coach hiring criteria. (03)
- ED screening validity in men, older adults, community samples; cultural adaptation of MI and WOOP for South Asian households; intergenerational households and PCOS in intake. (03, 05)

**G-H. Editorial evidence that does not exist yet (cheap A/Bs once analytics exist)**
- Plain-text vs designed email in health; steelman/two-views formats; "jump to recipe" on engagement; humour-structured debunks; self-administered checklists; no-streak vs streak retention; escalating diet pre-commitment. (04, 08)
- The 12-week calendar was not costed in hours beyond 04's estimate; the 22-page guide has no content. (04, 06)
- Postmark/Loops/Buttondown pricing spot-checked only. (04, 06)

**G-I. Design**
- No primary source for Lucky Peach/Kinfolk/Monocle art direction; kolam-as-grid unverified; Y-Y paradox photo permissions. (05, 08)

**G-J. Foreign fields not yet dispatched** (08's list of 20, one line each): military logistics (ration design as minimum viable diet); theatre/dramaturgy (rehearsal as coaching); Alexander's pattern language; urban planning (neighbourhood-localised advice); terminology science (dal/dhal/daal controlled vocabulary — also a search problem in G-C); hospitality operations (mise en place, family meal); agriculture/food systems (seasonality, price volatility); cooking chemistry (McGee, López-Alt — mechanism-level claims); air-quality/exposure science (partly reached by 09); ecology (microbiome diversity analogies); music pedagogy (partly reached by 03); sports analytics (regression to the mean for readers); fashion (capsule pantry); cartography (evidence-pip legend); journalism ethics (corrections, two-source rule — partly reached by 04); actuarial science (population risk communication); open-source governance (semantic versioning for articles, CONTRIBUTING.md); homiletics (partly reached by 04); veterinary nutrition (least-cost ration formulation); disability studies (screen-reader-first evidence labels, texture-modified diets).

---

*End of synthesis. Everything above is derived from the eleven READMEs only; where a README was ambiguous no raw file was consulted, and the ambiguity is recorded as "partial" or as a gap rather than resolved by guesswork.*
