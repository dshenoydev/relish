# Coaching-as-a-Service & Behavior Change

**Queen:** 03-coaching-behavior-change · **Workers:** 6 · **Raw files:** 6 (≈12,800 words, 175 sources)

## Why this domain matters for Relish

Relish's only paid product is coaching ($320/mo, "Mira Solanki, MS, RD"), and its only retention channel is a Tuesday email that does not exist yet; both live or die on whether people actually change how they eat. The evidence says the active ingredients are unglamorous (contact dose, self-monitoring frequency, if-then plans, a real relationship, a lapse script) while the things the industry sells (a method, a credential, "accountability", text access) are mostly packaging. Getting this domain right also decides whether Relish can run a fat-loss track without harming the people most likely to sign up for one.

## The map

```
BASE — what moves eating behavior
├── Goal-setting science ........................ raw/goal-setting-science.md
│     implementation intentions (d≈0.65), WOOP/MCII (2-yr RCT), process > outcome goals,
│     SDT autonomous motivation, habit timelines (59–66 d median), lapse vs relapse (AVE)
├── Digital behavior-change evidence ............ raw/digital-behavior-change-evidence.md
│     apps/SMS ≈ 1 kg alone; coaching dose (DPP/Look AHEAD/USPSTF ≥12 contacts yr 1);
│     self-monitoring frequency > minutes; JITAI decay; attrition curves; NWCR survivorship
└── Accountability & social mechanisms .......... raw/accountability-and-social-mechanisms.md
      buddies (Wing & Jeffery 66% vs 24% maintained), deposits (big then regress), group > 1:1,
      self-weighing + weekly email loop, streaks and the what-the-hell effect

META — how coaching is produced, delivered, and sold
├── MI & the craft of coaching .................. raw/motivational-interviewing-and-coaching-craft.md
│     MI spirit/OARS/rulers; MI adds ~0 kg over dose-matched programs (Michalopoulou 2022);
│     NBHWC vs RDN scope; session template; cadence taper; text-first outcomes (Omada, Vida, Noom)
└── Coaching business models .................... raw/coaching-business-models.md
      price bands ($17–45 app+coach / $83–215 programs / $120–200 RD-hr); GLP-1 commoditization;
      MNT CPT + Medicare limits; MA LDN title-protection (§206); Practice Better + Stripe stack

DOUBLE-META — the hidden curriculum and the harm surface
├── Harm avoidance / ED / weight-neutral ........ raw/harm-avoidance-eating-disorders-weight-neutral.md
│     ESP+SCOFF intake, refer-out rules, HAES evidence (feel/eat: yes; weight: no), tracking risk,
│     banned→preferred language table, NEDA helpline gone (ANAD, 988)
└── What is sold vs what works .................. (this README, §Hidden curriculum)
      the method is packaging; dose, structure, relationship, and self-monitoring are the product

TRIPLE-META — foreign fields that reframe coaching ....... (this README, §Six foreign fields)
├── Sports coaching: autonomy support → adherence; periodization = the cut has an off-season
├── Music pedagogy: "not how much, it's how" — check-ins are error-correction, not tallies
├── Addiction recovery: free peer community with lapse scripts beats professional CBT on abstinence
├── Psychotherapy alliance: r=.28 (same online); therapist effects > treatment effects
├── Military training: respect beats toughness; structured debriefs add ~20–25%
└── Religious practice: Ramadan = perfect adherence, full regain in 2–5 weeks without a maintenance plan
```

## Top 10 takeaways

1. Goals barely work alone (d≈0.34); an if-then plan roughly doubles the effect, and "add" plans beat "remove" plans for eating (d 0.51 vs 0.29) — [goal-setting-science](raw/goal-setting-science.md).
2. WOOP/MCII has the only 2-year dietary RCT: information-only gains vanished by month 24, the MCII arm held; coached MCII (g 0.47) beats self-administered (g 0.28) — [goal-setting-science](raw/goal-setting-science.md).
3. App- or SMS-only interventions are worth about 1 kg; what produces 2–2.5 kg over control at a year is ≥12 human contacts front-loaded in year one, and regain begins when contact drops — [digital-behavior-change-evidence](raw/digital-behavior-change-evidence.md).
4. MI is a tone, not an active ingredient: across 46 RCTs (n=11,077) it adds −0.18 kg (CI crosses zero) over a dose-matched behavioral program, yet it improves retention and is the correct register for the "older sister" voice — [motivational-interviewing-and-coaching-craft](raw/motivational-interviewing-and-coaching-craft.md).
5. Self-monitoring frequency beats duration (2.4 vs 1.6 logins/day separates ≥5% losers; ~15 min/day suffices), and automated weekly email feedback roughly matched a human counselor at 3 months — [digital-behavior-change-evidence](raw/digital-behavior-change-evidence.md), [accountability-and-social-mechanisms](raw/accountability-and-social-mechanisms.md).
6. The cheapest durable accountability is social, not financial: recruiting a friend took full maintenance from 24% to 66%; deposit contracts produce large short-term loss that regresses after the contract and are accepted by only ~14% — [accountability-and-social-mechanisms](raw/accountability-and-social-mechanisms.md).
7. $320/mo is top-of-market (Calibrate $199 with a clinician; PN ≈$83/mo) and is defensible only as ~2.5 h/mo of a real RD's time with a stated reply window; it is currently unsupportable because the named RD is a persona — [coaching-business-models](raw/coaching-business-models.md).
8. Massachusetts licensure is title-protection only (c.112 §206 exempts "furnishing information regarding food"), so Relish may coach habits and publish, but must not describe non-RD coaching as MNT or use "nutritionist"/"dietitian" — [coaching-business-models](raw/coaching-business-models.md), [motivational-interviewing-and-coaching-craft](raw/motivational-interviewing-and-coaching-craft.md).
9. Structured adult weight-loss programs do not raise ED symptoms on average (Jebeile 2023, adults, 10.1111/obr.13561; Look AHEAD — note Jebeile 2019 is the paediatric review), but tracking apps are implicated by 73% of MFP users in ED treatment, so the hunger journal must be non-numeric, time-boxed, and opt-out — [harm-avoidance-eating-disorders-weight-neutral](raw/harm-avoidance-eating-disorders-weight-neutral.md).
10. Habits take 2–5 months, not 21 days, and a missed day does not reset formation; the single highest-leverage copy change on the site is teaching lapse ≠ relapse with a pre-written attribution script in step 06 — [goal-setting-science](raw/goal-setting-science.md).

## The hidden curriculum of coaching: what is sold vs what works (double-meta)

The coaching market is a $7.6B, ~128,000-practitioner industry with no licensure and competing certifications [H1]. What it sells is a method ("psychology-based", "metabolic", "CGM-guided"), a credential, personal access, and "accountability". What the trials reward is different:

| Sold | What the evidence says is the ingredient | Source |
|---|---|---|
| "Our method" (MI, Noom psychology, etc.) | Dose-matched programs perform the same; MI adds ~0 kg over an intensity-matched comparator | Michalopoulou 2022, in [mi-craft](raw/motivational-interviewing-and-coaching-craft.md) |
| Human expert in the loop | Automated tailored email ≈ human email counselor at 3 mo; the human matters for retention and the hard cases, not the average kilogram | Tate 2006, in [accountability](raw/accountability-and-social-mechanisms.md) |
| Big results | Best commercial programs: WW +2.6%, Jenny Craig +4.9% over control at 12 months; Noom's "77.9% lost weight" is a self-selected cohort of users who logged ≥6 months | Gudzune 2015 [H2]; Chin 2016 [H3] |
| Motivation | Autonomous motivation mediates 3-yr outcomes; it is built by choice architecture and autonomy support, not pep | Silva 2011, in [goal-setting](raw/goal-setting-science.md) |
| Accountability (implied: pressure) | Frequency of self-monitoring and contact; social recruitment; public *behavior* commitments; pressure devices self-select and regress | [digital-evidence](raw/digital-behavior-change-evidence.md), [accountability](raw/accountability-and-social-mechanisms.md) |
| The coach's charisma | In psychotherapy, therapist effects exceed treatment effects, but they run through alliance (goals, tasks, bond), which is measurable and trainable | Wampold & Imel [H4]; Flückiger 2018 [H5] |

Consequence for Relish: sell **dose, structure, a real person, and a lapse plan**, and say so ("we don't have a secret; we have a schedule"). That is both the honest position and a differentiator in a market that must hide its ingredient list to justify price.

## Six foreign fields (triple-meta)

1. **Sports coaching.** Autonomy-supportive coaching predicts athlete persistence and adherence across 102 studies (N=43,675) [T1][T2]; periodization treats a season as blocks with planned recovery. Translation: every protocol step offers a choice, and the Lean track ships with an off-season (12–16 weeks in deficit, then a named maintenance block), which the harm-avoidance file independently recommends.
2. **Music pedagogy / deliberate practice.** Deliberate practice explains 21% of variance in music and 18% in sports, less than claimed [T3]; among advanced pianists, retention was predicted not by minutes or trials but by how quickly errors were identified and corrected [T4]. Translation: the weekly check-in is an error-correction session ("which meal broke, why, what's the fix"), not a compliance tally; logging minutes is the wrong metric.
3. **Addiction recovery.** The 2020 Cochrane review (27 studies, n=10,565) found manualized 12-step facilitation produced higher continuous abstinence than CBT [T5]; peer recovery coaching shows promising but methodologically weak evidence [T6]. Relapse prevention itself (Marlatt) came from this field. Translation: what ports is the sponsor call, the fixed meeting, and the lapse script; what does not port is abstinence (you cannot abstain from eating), so "cheat"/"clean" vocabulary imported from recovery culture is actively harmful here.
4. **Psychotherapy alliance.** Alliance–outcome r=.278 (d≈.58) across 295 studies, and essentially the same for internet-delivered therapy (r=.275); the link is weaker in eating disorders [T7]. Bordin's alliance = agreement on goals, tasks, and bond [T8]. Translation: text-based coaching does not forfeit alliance; measure it (a 3-item WAI-short at week 4) and treat a low score as a routing signal, and screen for ED because alliance helps least there.
5. **Military training.** Recruits' depression and anxiety fell more under drill sergeants rated high on motivation and respect, not toughness [T9]; structured debriefs (after-action reviews) improve performance ~20–25% across 46 studies [T10]. Translation: "boot camp" framing is a marketing register that the evidence rejects; the check-in form should be an AAR (intended / actual / why / next), which is also the MI session template in different clothes.
6. **Religious practice.** Ramadan is a natural experiment in total, community-enforced adherence: ~1.2 kg lost, regained within 2–5 weeks with no maintenance plan [T11][T12]. Religion's self-regulatory power runs through self-monitoring, goal organization, and prescribed routines [T13]; ritual heightens savoring of food [T14]. Caution: the widely cited "rituals improve self-control / reduce calorie intake" paper (Tian et al. 2018) was retracted in 2024 and must not be cited [T15]. Translation: the portable parts are a fixed calendar (Tuesday), shared observance (a dated cohort), and a re-entry rite (what you do the day after a lapse); the Ramadan regain curve is the strongest argument for a maintenance tier.

## Feature / content / data proposals

| # | Proposal | Type | Effort | Needs from Amit | Raw source |
|---|---|---|---|---|---|
| 1 | Build the 12-question "build your own guide" as a WOOP (wish, outcome, 2 obstacles, auto-drafted if-then plans, Q12 "day after a bad day"); it becomes the email tailoring variable | feature | M | Decision: answers client-side (URL state) vs Cloudflare KV/D1 | goal-setting; digital-evidence |
| 2 | Tuesday email as an Alive!-shaped program: weekly for 8 weeks then biweekly, one question per email, pre-filled progress bar, one rewritten obstacle plan, reply-to-check-in read by a human | feature | M | ESP account (Resend/Buttondown/Loops); a human to read replies | goal-setting; digital-evidence; accountability |
| 3 | Rewrite all 6-step protocols as user-chosen process/"add" goals with 2–3 variants per step; steps 01–02 as open goals | content | M | Nothing | goal-setting |
| 4 | Step 06 becomes a relapse-prevention worksheet: 3 high-risk situations, coping response, attribution script, "2–5 months, not 21 days", lapse ≠ relapse | content | S | Nothing | goal-setting; harm-avoidance |
| 5 | Retire the current $320 copy; define tiers: 8-week cohort $199/seat, async written $119/mo (48-h reply), 1:1 RD $320/mo (intake + 2×30-min video + weekly written + weekday text, 24-h reply), tapered 12 wk weekly → biweekly → monthly, plus year-two maintenance | policy/feature | M | Pricing decision; Stripe account; one real RD/LDN contract (persona cannot deliver MNT) | coaching-biz-models; mi-craft; digital-evidence |
| 6 | Delivery stack: Practice Better Plus (~$89/mo) for programs, HIPAA messaging, payments; Stripe Payment Links; SPA links out, no backend | process | S | Practice Better + Stripe accounts | coaching-biz-models |
| 7 | Coaching intake screen: ESP + SCOFF "one stone" item + gating (age <18, pregnancy, insulin, bariatric, REDs signs); ESP ≥3 or SCOFF ≥2 → no deficit, refer | feature/policy | S | Decision that under-18s and listed medical groups are out of scope | harm-avoidance |
| 8 | Published refer-out rules and scope-of-practice page (education/habit support, not MNT; MA §206; ANAD 1-888-375-7767; 988); remove any NEDA helpline reference | content/policy | S | One-time MA legal review; decide whether the RD is also the coach | harm-avoidance; coaching-biz-models |
| 9 | Language style guide (`/style/language.md`): banned → preferred table (clean/cheat/guilt-free/detox/good-bad/willpower → whole foods/planned meal/name the food/…) enforced in article review | policy | S | Nothing | harm-avoidance |
| 10 | Hunger journal redesign: no calories/weights/macros; hunger 1–10, mood, sleep, one sentence; 2-week time box; opt-out line | feature | S | Nothing | harm-avoidance |
| 11 | Honest-claims page for coaching: "~2–2.5 kg more than nothing at 1 yr; ~half of intensive-coaching completers keep 5% at 8 yr; app-only ≈1 kg; ~4 in 10 drop out"; never quote NWCR/Noom cohorts as expected outcomes | content | S | Content sign-off | digital-evidence |
| 12 | Check-in template = AAR + MI rulers (intended / actual / why / next; importance & confidence 0–10 quoted back) and the 8 MI micro-copy lines for email | content/process | S | Nothing | mi-craft; README §5 |
| 13 | Alliance check at week 4 (3-item WAI-short) and adaptive escalation: <4% progress or 2 missed check-ins → extra contact | feature | M | Backend for per-client tracking (Workers + D1) | mi-craft; README §4 |
| 14 | "Bring your person" onboarding line + monthly behavior-based public-commitment thread + quarterly narrative cohorts aligned to the 6 steps | feature | S | Nothing beyond email | accountability |
| 15 | Weigh-in guidance article (daily weighing safe; read weekly averages) and "Why goals fail and plans don't" article (Dr. Lin Wei) | content | S | Nothing | accountability; goal-setting |
| 16 | Instrument attrition from day one (nonusage vs unsubscribe; L vs logarithmic curve); rotate nudge copy on a schedule | data | S | Analytics choice (Cloudflare Web Analytics / Plausible) | digital-evidence |
| 17 | Do NOT build streaks or deposit contracts yet; if ever, with repair/freeze and "misses don't reset" copy | policy | – | Decision on whether Relish ever handles money | accountability |
| 18 | GLP-1 companion cohort ("nutrition on GLP-1s": protein, resistance training, muscle preservation) | content | M | Nothing (content only) | coaching-biz-models |

## Serendipity log

- **MI's null result is Relish's brand thesis.** MI adds no weight over a dose-matched program but improves retention; the "older sister" voice is therefore a retention feature, not decoration. Send queen 04 (editorial) the 8 micro-copy lines as a house style.
- **Automated tailored email ≈ human counselor at 3 months (Tate 2006) and the Alive! RCT.** The Tuesday email can carry real behavior change if it is tailored and asks for a reply. Queen 06 (growth/email) should chase Alive!'s message architecture.
- **The ritual/self-control paper is retracted (2024).** Anything on the site or in other queens' files leaning on "rituals improve self-control" needs to be cut; the ritual-savoring result (Vohs 2013) survives.
- **Ramadan is the cleanest maintenance experiment in the literature**: 100% adherence, full regain in weeks. Queen 05 (equity/culture) could turn this into a culturally literate article for South Asian and Muslim readers, and it justifies a maintenance tier in pricing.
- **12-step facilitation beat CBT on continuous abstinence.** A free peer community with ritual and lapse scripts out-performed professional treatment; queen 06 should consider whether Relish's community layer is a bigger asset than its coaching layer.
- **Alliance is unchanged online (r .275 vs .278) but weakest in eating disorders**, which makes the ED intake screen a business decision, not just an ethics one.
- **Drill sergeants: respect > toughness.** Any "boot camp"/"challenge" product language should be tested against this; send to queen 01 (product/UX) for copy and to queen 09 (innovation) as a counter-trend.
- **JAMA Netw Open 2024 step-care result** (extra calls only for early non-responders) is a cheap adaptive design; queen 07 (platform/analytics) needs to know that the trigger requires per-client weight data.
- **"Add" goals beat "remove" goals.** This is a behavioral argument for whole-foods positioning ("add a plant") that queen 02 (nutrition science) can pair with fiber/protein evidence.
- **NEDA's helpline is dead since June 2023** (chatbot fiasco); any crisis resource list on the site must use ANAD and 988. Queen 10 (legal) should own the MA §206 scope footer and informed-consent language.
- **Family history is an ESP screening item**, and family meals are a top WOOP obstacle; queen 05 should chase how intergenerational South Asian households change both screening and if-then plans.

## Gaps (what we did not get to)

- AI/LLM coaching evidence (Lark's 4.2% appears once; no dedicated worker on chatbot coaching, its harms, or the Tessa precedent as a product-design lesson).
- Strength and Longevity tracks: all six files are fat-loss-centric; behavior change for training adherence and for asymptomatic "longevity" goals is unresearched.
- Group-facilitation craft (how to run a 12-person cohort call well) and coach recruitment/hiring criteria.
- Men, older adults, and community samples: SCOFF and most ED screening evidence are weak there.
- Cultural adaptation of MI and WOOP for South Asian households (queen 05 overlap).
- Real churn/LTV for high-touch RD coaching: nothing public; needs Relish's own data.
- Liability insurance cost for a MA coaching LLC; legal status of deposit contracts (noted but unresearched).
- The Strength-track CSCS persona's scope (what a CSCS may say about nutrition in MA) was not examined.

## README-level sources (queen research; worker sources live in each raw file)

[H1] Health Coaching as a Developing Profession — https://www.acsh.org/news/2025/05/20/health-coaching-developing-profession-49488 — (2025, commentary)
[H2] Gudzune et al., Efficacy of Commercial Weight-Loss Programs: An Updated Systematic Review — https://pure.johnshopkins.edu/en/publications/efficacy-of-commercial-weight-loss-programs-an-updated-systematic-3 — (2015, systematic review, Ann Intern Med)
[H3] Chin et al., Successful weight reduction and maintenance by using a smartphone application — https://www.nature.com/articles/srep34563 — (2016, retrospective cohort; self-selected)
[H4] The misleading Dodo Bird verdict: common vs specific factors — https://www.sciencedirect.com/science/article/abs/pii/S0732118X18301351 — (2019, review; cites Wampold & Imel on therapist > treatment effects)
[H5] Flückiger et al., The alliance in adult psychotherapy: a meta-analytic synthesis — https://pubmed.ncbi.nlm.nih.gov/29792475/ — (2018, meta-analysis, 295 studies)
[T1] Mageau & Vallerand, The coach–athlete relationship: a motivational model — https://selfdeterminationtheory.org/wp-content/uploads/2014/04/2003_MageauVallerand_Coach.pdf — (2003, theory/review)
[T2] Liu et al., Basic psychological need support… in coach–athlete relationships: systematic review and meta-analysis — https://journals.sagepub.com/doi/10.1177/17479541251400621 — (2025, meta-analysis, 102 studies)
[T3] Macnamara, Hambrick & Oswald, Deliberate Practice and Performance… A Meta-Analysis — https://journals.sagepub.com/doi/abs/10.1177/0956797614535810 — (2014, meta-analysis)
[T4] Duke, Simmons & Cash, It's Not How Much; It's How — https://journals.sagepub.com/doi/10.1177/0022429408328851 — (2009, observational study)
[T5] Kelly, Humphreys & Ferri, Alcoholics Anonymous and other 12-step programs for alcohol use disorder — https://www.cochranelibrary.com/cdsr/doi/10.1002/14651858.CD012880.pub2/information — (2020, Cochrane review)
[T6] Bassuk et al., Peer-Delivered Recovery Support Services for Addictions in the United States: A Systematic Review — https://www.semanticscholar.org/paper/0e30d95e197db89372708f70aa6a1cde57345e5c — (2016, systematic review)
[T7] Flückiger et al. 2018 (as H5); ED/substance moderation reported in the same synthesis.
[T8] Bordin working alliance (goals, tasks, bond), summarized in Frontiers in Psychology — https://www.frontiersin.org/journals/psychology/articles/10.3389/fpsyg.2023.1232090/xml — (2023, review)
[T9] Foran & Adler, Trainee Perceptions of Drill Sergeant Qualities During Basic Combat Training — https://www.tandfonline.com/doi/abs/10.1037/mil0000023 — (2013, longitudinal study, Military Psychology)
[T10] Tannenbaum & Cerasoli, Do Team and Individual Debriefs Enhance Performance? A Meta-Analysis — https://pubmed.ncbi.nlm.nih.gov/23516804/ — (2013, meta-analysis, 46 studies)
[T11] Fernando et al., Effect of Ramadan Fasting on Weight and Body Composition… Meta-Analysis — https://www.ncbi.nlm.nih.gov/pmc/articles/PMC6412279/ — (2019, meta-analysis)
[T12] Sadeghirad et al., Islamic fasting and weight loss: a systematic review and meta-analysis — https://pubmed.ncbi.nlm.nih.gov/23182306/ — (2012, meta-analysis)
[T13] McCullough & Willoughby, Religion, Self-Regulation, and Self-Control — https://pages.ucsd.edu/~memccullough/Papers/Relig_self_control_bulletin.pdf — (2009, review, Psychological Bulletin)
[T14] Vohs, Wang, Gino & Norton, Rituals Enhance Consumption — https://journals.sagepub.com/doi/abs/10.1177/0956797613478949 — (2013, experiments)
[T15] Retraction of Tian et al. (2018), Enacting rituals to improve self-control — https://pubmed.ncbi.nlm.nih.gov/38466335/ — (2024, retraction notice, JPSP)
