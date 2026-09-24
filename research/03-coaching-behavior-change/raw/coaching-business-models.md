---
title: Coaching business models — what nutrition coaching costs, how it is delivered, and what Relish's tier should be
queen: 03-coaching-behavior-change
worker: coaching-biz-models
date: 2026-09-23
topic_tags: [coaching, pricing, unit-economics, subscriptions, GLP-1, MNT, insurance, licensure, massachusetts, practice-management, stripe]
meta_level: meta
relish_relevance: high
confidence: medium
sources_count: 32
---

## Summary (5 sentences max)
Human nutrition coaching in 2026 sells at three price bands: app-with-a-coach at $17–45/mo (Noom, WW Workshops), structured programs at $83–215/mo (Precision Nutrition, Calibrate, Nutrisense), and cash-pay registered-dietitian time at roughly $120–200/hr [1][2][4][5][10][12][13]. GLP-1 telehealth has absorbed "coaching" into a $74–149/mo wrapper around a prescription, which is why WeightWatchers went through Chapter 11 in 2025 and why standalone coaching must now justify its price without a drug [5][7][9]. Coaching is labor-bound: an RD delivering weekly written check-ins plus text access spends ~2–2.5 h/client/month, so Relish's $320/mo tier is a fair market rate for genuine RD time but sits above Calibrate ($199, clinician + 1:1 video) and ~4x Precision Nutrition ($83/mo effective) [2][10]. Massachusetts is a title-protection state: unlicensed people may "furnish information regarding food" if they never hold themselves out as an LDN, but medical nutrition therapy and any "RD coaching" claim require a real licensed provider [29][30]. Recommendation: keep a $320 1:1 RD tier only if a contracted RD/LDN exists, and add a fixed-term cohort tier and an async written-check-in tier that scale coach time better.

## Key findings

**Consumer weight/nutrition programs, priced (all captured Sept 2026 unless noted)**

| Program | Price | Human touch | Model note |
|---|---|---|---|
| Noom Weight | $17.42/mo on 12-mo ($209); $42.25/mo on 4-mo; single month $70 | "Weekly check-ins" with coaches + AI; coach caseloads reported at 100+ (unverified) | GLP-1 pivot: Noom Med $179–299/mo incl. compounded drug; telehealth-only $129/mo [1][32] |
| WW (post-Ch. 11, private since Jun 24 2025) | Core $12/mo intro, Core+ $20/mo, Med+ $74–84/mo + meds; Workshops ~$45/mo | Coach-led 30-min group sessions, weigh-ins | Cut $1.15B of $1.6B debt in 42-day prepack [5][6][7][8] |
| Precision Nutrition Coaching | $997 for 12 months ($97/mo) presale; cohorts open on fixed dates (next Jul 15 2026) | Biweekly video calls, in-app messaging, group calls, private community | Cohort/fixed-term; the lowest price for real human coaching found [2] |
| Calibrate | $199/mo, 3-mo minimum ($597), then monthly | 1:1 video coaching + 20-min clinician visit + insurance navigation | Meds via insurance; 10% weight-loss guarantee [10] |
| Ro Body | $39 first month; $149 monthly; $74/mo prepaid annual | Provider messaging, "coaching" bundled | Medication separate, $149–449/mo [9] |
| Found | $99–149/mo membership; cash all-in $169–359/mo | App coaching + clinician | Compounded meds included in cash tiers [11] |
| Nutrisense | $151–215/mo by term; $39/mo bring-your-own-sensor | RD on every plan; insurance-billed $0 RD video calls "if eligible" | CGM is the product, RD is the moat [4] |
| ZOE (US) | Kit $359–499; membership $24.99 (annual) to $59.99 (monthly) | No human coach; AI "Ziggie" | Not HSA/FSA, no insurer coverage (May 2026 snapshot) [3] |

- **Independent RD cash rates:** initial 60-min consults cluster $100–300, median near $120–150; follow-ups $45–120; Dietitian Success Center members skew ~$150/hr [12][13]. So $320/mo buys ~2–2.5 RD hours at market.
- **Insurance is the real competitor to cash-pay RD time.** Medicare MNT (CPT 97802 initial, 97803 follow-up, 97804 group) is $0 to the patient but only for diabetes, CKD, or kidney transplant within 36 months, capped at 3 h in year one and 2 h/yr after, physician referral required [18][19]. Commercial plans often cover preventive nutrition counseling at $0 (Aetna CPB 0049: up to 6 visits/yr for overweight adults with a CV risk factor) [21][22]. The bipartisan Medical Nutrition Therapy Act (H.R. 6199, Nov 2025; S. 3934, 2026) would extend Medicare MNT to obesity, prediabetes, hypertension, dyslipidemia, cancer, GI disease and more, backed by AND and 60+ organizations; not enacted as of this writing [20]. Out-of-network RDs issue superbills; wellness coaching without a diagnosis is not reimbursable [22].
- **Group/cohort economics.** Lifestyle-medicine shared medical appointments (SMAs) run cohorts up to ~17 patients, 12 weekly sessions of 1–2 h, staffed by a physician plus health coach and sometimes an RD; midday sessions hit 49% attendance vs 42% for early/late slots [14][15]. The point: one coach-hour serves 12–17 people, and a fixed end date converts churn into a completion rate.
- **Subscription retention.** Adapty (16k apps, $3B revenue): 59% survive the first renewal, 45% the second, 37% the third; annual plans are 61% of health & fitness revenue [16]. Wellness apps see 7–10% monthly churn; annual subscribers churn 3–5x less [17]. At 10% monthly churn a $320 subscriber is worth ~$3,200 lifetime; no churn data exists for high-touch RD coaching, and PN's fixed 12-month contract is the industry's answer to that uncertainty [2].
- **Why coaching is labor-bound.** Revenue scales linearly with coach hours; the only levers are ratio (group), asynchrony (written check-ins), and automation (app lessons). Noom's reported 100+ clients/coach is the extreme end [32, unverified].
- **Delivery platforms (monthly, 2026):** Practice Better free Sprout (3 clients), Professional $59–69 (300 clients, group telehealth, packages), Plus $89–99 (unlimited, fixed-date/evergreen programs) [24]; Healthie Core $18–19 (10 clients), Essentials $45–49 (250), Plus $115–129 (automated programs, group telehealth) [23]; SimplePractice $29/$79/$99, $0.39/claim from Oct 1 2026 [25]; Nutrium $15–25, meal-planning focused [26]. All claim HIPAA with BAA, secure messaging, and a client app.
- **Payments:** Stripe 2.9% + 30¢, Billing add-on 0.7%, Tax Basic $0.50/txn [27]; Lemon Squeezy 5% + 50¢ as merchant of record [28]. A MA services business selling to US clients gains little from MoR; Stripe Payment Links or Practice Better payments suffice.
- **Massachusetts scope of practice.** M.G.L. c.112 §§201–210 creates one LDN license (dietitian and nutritionist are the same credential) [30][31]. §206 exempts anyone who does not "hold himself out to be a licensed dietitian/nutritionist" from the chapter when "furnishing information regarding food, food material, or dietary supplements" [29]. LDN requires a bachelor's in a nutrition field, 900 supervised hours, and either the CDR (RD) exam or the CBNS (CNS) exam, so a CNS can be licensed in MA [30]. A "nutrition coach" may sell education and habit coaching but not MNT, diagnosis, or disease treatment.

## What Relish should do with this
1. **Do not market "1:1 RD coaching" until a real RD/LDN is under contract.** Dr. Anjali Mehra is a persona; the site promises RD-delivered "weekly written check-ins, direct text access." In MA that is a title-protection and consumer-protection problem. Needs from Amit: decision to recruit a contract RD or relabel the tier as coaching led by a CSCS/certified coach.
2. **Three-tier structure (proposal):**
   - **Cohort track, $199 per 8-week cohort** (Lean / Strength / Longevity as fixed-date programs, 12–16 people, weekly 60-min group video, shared workbook, community thread). Coach cost ~14 h/cohort; at 14 seats that is ~$2,800 revenue, ~$200/coach-hour, priced above WW Workshops and below Calibrate. Fixed term, so completion rate replaces churn.
   - **Async written coaching, $119/mo** (weekly structured check-in form, coach reply within 48 h, no calls, no text). ~1.5 h coach time/client/mo, ~$80/coach-hour; can be staffed by a PN-L1/NBHWC coach with RD review. Cap 40 clients/coach.
   - **1:1 RD, $320/mo, defined precisely:** 45-min intake, two 30-min video follow-ups/mo, weekly written check-in, text Mon–Fri with 24-h reply. ~2.5 h/mo, ~$128/RD-hour. Cap 30 clients/RD ($9,600/mo per RD is this tier's ceiling). Offer superbills (97802/97803) when a diagnosis exists. Consider a $249 no-text variant.
   Needs from Amit: pricing decision, Stripe account, one coach contract.
3. **Delivery stack:** Practice Better Plus ($89/mo annual) for fixed-date programs, group telehealth, HIPAA messaging, packages, payments; Stripe Payment Links for checkout; the SPA links out, no backend. Needs from Amit: Practice Better + Stripe accounts.
4. **Make the free "build your own guide" the funnel into cohorts** (PN's presale-list pattern: fixed open dates, waitlist, presale pricing) [2]. Needs: the email pipeline another queen owns.
5. **Publish a scope-of-practice page:** what Relish coaching is (education, habit support) and is not (MNT, treatment), citing MA §206, with a referral path to an LDN/physician. Needs nothing.
6. **GLP-1 companion lane:** a "nutrition on GLP-1s" cohort (protein, resistance training, muscle preservation) is where a non-prescribing coach adds value next to Ro/Found/Noom Med. Needs: content only.

## Adjacent-field connections
- Behavior-change science (this queen): SMAs and PN's biweekly cadence encode the same dose-response guess; the evidence review should say what contact frequency actually moves outcomes.
- Legal/compliance: FTC endorsement rules for persona contributors; HIPAA BAA matters only once PHI is collected.
- Product/growth: fixed-date cohorts are a launch-calendar and email-list mechanic, not just pricing.
- Health policy: the MNT Act would make RD time reimbursable for obesity, so an RD tier could become partly insurance-funded.

## Open questions / what we could not verify
- Noom coach caseload (100+): anonymous reviews and competitor blogs only, no primary source [32].
- ZOE's US price page geo-redirects to the UK; US figures are a May 2026 third-party snapshot [3].
- PN's regular (non-presale) price is not shown; only "up to 54% off" [2].
- No published churn or LTV figures for high-touch RD coaching; numbers are app-level [16][17].
- Whether a CNS without a dietetics degree can obtain an MA LDN is not explicit [30].
- Ochsner Eat Fit cohort economics: nothing public; the SMA study reports no billing data [14].
- Professional liability insurance cost for MA nutrition coaches: not researched.

## Sources
[1] Noom Program Cost in 2026 — https://www.noom.com/blog/weight-management/noom-cost/ — (2026, company pricing page)
[2] Precision Nutrition Coaching — https://www.precisionnutrition.com/precision-nutrition-coaching- — (2026, company page)
[3] ZOE Pricing Analysis, HealthRX — https://healthrx.com/brands-zoe/pricing-analysis — (May 2026, third-party review)
[4] Nutrisense CGM Cost — https://www.nutrisense.io/what-is-a-cgm/cost — (2026, company pricing page)
[5] WeightWatchers Plans — https://www.weightwatchers.com/us/plans — (2026, company pricing page)
[6] WeightWatchers Workshops — https://www.weightwatchers.com/us/workshops — (2026, company page)
[7] WeightWatchers files for bankruptcy, CBS News — https://www.cbsnews.com/news/weightwatchers-bankruptcy-ozempic-weight-loss-drugs/ — (2025, news)
[8] WW $1.15B debt cut in 42-day prepack — https://elevenflo.com/blog/ww-international-bankruptcy — (2025, blog analysis)
[9] Ro Weight Loss Pricing — https://ro.co/weight-loss/pricing/ — (2026, company pricing page)
[10] Calibrate Pricing — https://www.joincalibrate.com/pricing — (2026, company pricing page)
[11] Found Weight Loss Cost 2026, Trimi — https://trytrimi.com/blog/found-semaglutide-cost — (2026, third-party review)
[12] How Much Does a Dietitian Cost, Season Health — https://www.seasonhealth.com/blog/how-much-does-a-dietitian-cost — (2024–25, blog)
[13] Dietitian Consulting Fees Pricing Guide, DSC — https://dietitiansuccesscenter.com/blog-pricingguidefordietitianentrepreneurs/ — (2025, industry blog)
[14] Kirbach et al., SLIM virtual shared medical appointment program — https://pmc.ncbi.nlm.nih.gov/articles/PMC11220244/ — (2024, implementation study)
[15] Course on SMAs improves lifestyle medicine competency, Healio — https://www.healio.com/news/primary-care/20251204/course-on-shared-medical-appointments-improves-lifestyle-medicine-competency — (2025, news)
[16] Health & Fitness app subscription benchmarks, Adapty — https://adapty.io/blog/health-fitness-app-subscription-benchmarks/ — (2026, industry report)
[17] Health & Wellness churn benchmarks, RetentionCheck — https://retentioncheck.com/churn-benchmarks/meditation-apps — (2026, blog)
[18] Medical nutrition therapy services, Medicare.gov — https://www.medicare.gov/coverage/medical-nutrition-therapy-services — (2026, government)
[19] CPT 97803 MNT units and Medicare limits, Pabau — https://pabau.com/procedure-codes/cpt-code-97803/ — (2026, billing docs)
[20] H.R. 6199 Medical Nutrition Therapy Act of 2025 — https://www.congress.gov/bill/119th-congress/house-bill/6199/text — (2025, legislation); Senate companion S. 3934 — https://www.congress.gov/bill/119th-congress/senate-bill/3934
[21] Aetna Clinical Policy Bulletin 0049, Nutritional Counseling — http://www.aetna.com/cpb/medical/data/1_99/0049.html — (policy)
[22] Insurance coverage for dietary counseling, Healthie — https://www.gethealthie.com/blog/what-is-covered-navigating-insurance-coverage-for-dietetic-private-practices — (blog/docs)
[23] Healthie Pricing — https://www.gethealthie.com/pricing — (2026, company pricing page)
[24] Practice Better Pricing — https://practicebetter.io/pricing — (2026, company pricing page)
[25] SimplePractice Pricing 2026, CoralEHR — https://www.coralehr.com/blog/simplepractice-price-increase-2026/ — (2026, third-party) and https://www.simplepractice.com/pricing/
[26] Nutrium Review 2026, Promealplan — https://www.promealplan.com/en/blog/nutrium-review-2026 — (2026, blog)
[27] Stripe Pricing — https://stripe.com/pricing — (2026, company pricing page)
[28] Lemon Squeezy Pricing — https://www.lemonsqueezy.com/pricing — (2026, company pricing page)
[29] M.G.L. c.112 §206, exemptions — https://malegislature.gov/Laws/GeneralLaws/PartI/TitleXVI/Chapter112/Section206 — (statute)
[30] Dietitian License in Massachusetts — https://www.dietitianlicense.com/massachusetts — (2026, licensing guide)
[31] Dietitians and Nutritionists Licensing, Mass.gov — https://www.mass.gov/dietitians-and-nutritionists-licensing — (government)
[32] Noom coach caseload claims, Nutrola — https://nutrola.app/en/blog/noom-coach-not-helpful-alternatives — (2026, competitor blog; UNVERIFIED, no primary source)
