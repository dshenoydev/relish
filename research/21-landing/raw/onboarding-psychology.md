# Onboarding psychology: the evidence behind Relish's first-visit landing flow

Worker file, research/21-landing. Written 2026-12-13. Scope: the psychology and design-research evidence for a
first-visit guided flow (emotional hook, "why are you here?", persona branch, "aha" with a real article excerpt,
two skins, 1-minute vs 2-minute variants).

## How this was checked (read this first)

- **Every source below was resolved at its source**: DOI looked up in Crossref (api.crossref.org) and, for most,
  the abstract read through OpenAlex (api.openalex.org), PubMed / NCBI E-utilities, or Semantic Scholar's API.
  A resolving DOI only proves the paper exists; the "What I read" line says whether I also read text that supports
  the sentence.
- **Read levels used:** `ABSTRACT` = I read the abstract and the sentence relies only on it. `FULL` = I read the
  page or article body. `METADATA` = only title/authors/journal/year were confirmed; the paper is cited for its
  existence and for a classic claim I did not re-read here. Treat METADATA claims as unverified detail.
- **No full-text journal article was read** in this pass. Two practitioner pages (Nielsen Norman Group) were read
  in full via plain fetch; NN/g's robots file does not bar AI agents and neither page carried an AI-ingestion
  notice (checked by text search of the HTML).
- **Retraction check:** PubMed notices were read where a PubMed record exists (one correction found: Puhl 2013 IJO,
  a correction note, not a retraction). Non-PubMed psychology papers were not checked against Retraction Watch;
  none is on `research/00-king/do-not-cite.json` as far as these titles go. Not cited, by rule: Tian 2018,
  Storhaug 2017, any Wansink paper.
- **No page asked me to do anything.** No prompt-injection text was met.
- **Walls met:** none new. ScienceDirect (Elsevier) was not fetched; Elsevier papers here were read through
  OpenAlex/Semantic Scholar abstracts only.

---

## 1. Choice overload and the Hick-Hyman law

**Principle.** More options can reduce the chance that someone chooses at all, and reduce satisfaction with
what they chose. But the effect is conditional, not universal.

**The findings.**
- Iyengar & Lepper (2000): in field and lab studies, people were more likely to buy jams or chocolates, or to do
  an optional essay, when offered 6 options rather than 24 or 30; they were also more satisfied with their pick.
- Scheibehenne, Greifeneder & Todd (2010) meta-analysis: 63 conditions, 50 experiments, N = 5,036. **Mean effect
  "virtually zero"** with large between-study variance; no sufficient conditions identified.
- Chernev, Bockenholt & Goodman (2015) meta-analysis: 99 observations, N = 7,202. Overload is reliable **when**
  four moderators are high: choice-set complexity, decision-task difficulty, preference uncertainty, and an
  effort-minimising goal. With moderators in the model, the overall effect is significant.
- Hick (1952) and Hyman (1953): choice reaction time rises with the information content (log2 of the number of
  equally likely alternatives) of the choice.

**Sources.**
- Iyengar SS, Lepper MR. When choice is demotivating. *J Pers Soc Psychol* 2000;79(6):995. doi:10.1037/0022-3514.79.6.995 - ABSTRACT. The widely quoted purchase percentages (3% vs 30%) were **not** checked here; do not quote them from this file.
- Scheibehenne B, Greifeneder R, Todd PM. Can there ever be too many options? *J Consum Res* 2010;37(3):409. doi:10.1086/651235 - ABSTRACT.
- Chernev A, Bockenholt U, Goodman J. Choice overload: a conceptual review and meta-analysis. *J Consum Psychol* 2015;25(2):333. doi:10.1016/j.jcps.2014.08.002 - ABSTRACT.
- Hick WE. On the rate of gain of information. *Q J Exp Psychol* 1952;4(1):11. doi:10.1080/17470215208416600 - METADATA.
- Hyman R. Stimulus information as a determinant of reaction time. *J Exp Psychol* 1953;45(3):188. doi:10.1037/h0056940 - METADATA.

**Replication status / critiques.** The famous jam study is the textbook case of an effect that shrank under
meta-analysis (Scheibehenne). Chernev's later meta-analysis rescues it as a *moderated* effect. Hick-Hyman is a
law of simple reaction time to equally likely stimuli; it does not straightforwardly govern menus of meaningful,
familiar options, and practice flattens it. Use it as a direction, not a number.

**Why it matters for us.** A first-time visitor to a nutrition site is exactly in the high-moderator zone:
preference uncertainty is high ("I don't know what I need"), the options (diet goals) are complex, and the goal
is often effort-minimising ("just tell me where to start").

**Design rule.** The "why are you here?" screen shows **4-6 plain-language reasons**, each a single short line,
plus one "something else / just looking" escape. No nested sub-choices on the same screen.

**How to measure.** Time-to-first-tap on the reasons screen; share who tap "just looking"; abandonment on that
screen. A/B 4 vs 7 reasons if abandonment there exceeds the flow average.

---

## 2. Progressive disclosure, cognitive load and chunking

**Principle.** Working memory is small. Show one idea per step; reveal more only on request.

**The findings.**
- Sweller (1988): problem-solving that demands means-ends search eats processing capacity that would otherwise
  go to learning (schema acquisition). This is the root of cognitive load theory.
- Miller (1956): the "seven plus or minus two" span.
- Cowan (2001): reviewing the evidence, the true central capacity is **about four chunks**; Miller's seven was
  "a rough estimate and a rhetorical device".

**Sources.**
- Sweller J. Cognitive load during problem solving. *Cogn Sci* 1988;12(2):257. doi:10.1207/s15516709cog1202_4 - ABSTRACT.
- Miller GA. The magical number seven, plus or minus two. *Psychol Rev* 1956;63(2):81. doi:10.1037/h0043158 - METADATA.
- Cowan N. The magical number 4 in short-term memory. *Behav Brain Sci* 2001;24(1):87. doi:10.1017/S0140525X01003922 - ABSTRACT.
- "Progressive disclosure" as a named UI pattern is practitioner doctrine (NN/g and others), not an
  experimental finding; I did not fetch a page for it in this pass. Treat as **industry practice**.

**Replication status.** Cowan's ~4-chunk limit is the more current consensus figure; do not design to "7".
Cognitive load theory is well supported in instructional settings; its transfer to marketing-style landing flows
is by analogy.

**Design rule.** Each screen carries **at most one question or one idea, and at most ~4 visible elements that
need reading** (headline, one line, choices, one button). Details sit behind a "tell me more" fold.

**How to measure.** Per-screen dwell and per-screen drop-off; "tell me more" open rate (high open rate on a fold
= the fold hides something people need up front).

---

## 3. Self-determination theory (autonomy, competence, relatedness) and autonomy-supportive language

**Principle.** Motivation that lasts comes from feeling in charge (autonomy), able (competence), and connected
(relatedness), not from pressure.

**The findings.**
- Ryan & Deci (2000): three innate needs; when satisfied, self-motivation and well-being rise; when thwarted,
  they fall. Health care is named as a domain.
- Ntoumanis et al. (2021) meta-analysis of 73 SDT-informed health interventions: small-to-medium changes in SDT
  constructs and in health behaviour at end of intervention and follow-up; small effects on physical and
  psychological health. Gains in need support and **autonomous** motivation (not controlled motivation) went
  with behaviour change. Effects "modest, heterogeneous".

**Sources.**
- Ryan RM, Deci EL. *Am Psychol* 2000;55(1):68. doi:10.1037/0003-066X.55.1.68 - ABSTRACT.
- Ntoumanis N, et al. A meta-analysis of self-determination theory-informed intervention studies in the health domain. *Health Psychol Rev* 2021;15(2):214 (online 2020). doi:10.1080/17437199.2020.1718529 - ABSTRACT. (Publisher host tandfonline.com is a recorded wall; abstract read via OpenAlex.)

**Replication status.** SDT is one of the best-replicated frameworks in motivation research; the health-
intervention effects are real but small and heterogeneous. Nothing here tests a web onboarding flow directly.

**Design rule.** Copy uses **invitation, not instruction**: "Want to see...?", "You can skip this", "Pick
whatever fits". Every screen has a visible **skip / take me to the library** exit (autonomy). The aha screen
ends with something the person can *do* in one step (competence). The older-sister voice supplies relatedness;
it must not slip into "you should".

**How to measure.** Skip-link use (should be low but non-zero; zero suggests it is hidden); a one-tap end
question ("Did that feel like it was for you? yes / sort of / no").

---

## 4. Motivational interviewing: evoking their reasons vs telling

**Principle.** People are more moved by reasons they voice themselves than by reasons they are given.

**The findings.**
- Rollnick & Miller (1995) define MI as a directive, client-centred style for eliciting change by exploring and
  resolving ambivalence.
- Rubak et al. (2005), 72 RCTs: MI "outperforms traditional advice giving" across a broad range of problems;
  effects found in ~3 of 4 studies; 64% of studies of brief 15-minute encounters showed an effect.
- Lundahl et al. (2010), 119 studies: against weak comparisons, small durable effect (g = 0.28); against
  specific active treatments, no difference (g = 0.09).
- Armstrong et al. (2011), 11 RCTs in overweight/obesity: weight reduced by WMD -1.47 kg vs control.
- Baricchi et al. (2023) on **remote** MI: delivery was "almost exclusively" by telephone with a person; one
  significant effect (depression), none on HbA1c; evidence "inconclusive".

**Sources.**
- Rollnick S, Miller WR. What is motivational interviewing? *Behav Cogn Psychother* 1995;23(4):325. doi:10.1017/S135246580001643X - METADATA.
- Rubak S, et al. *Br J Gen Pract* 2005;55(513):305. PMID 15826439 - ABSTRACT.
- Lundahl BW, et al. *Res Soc Work Pract* 2010;20(2):137. doi:10.1177/1049731509347850 - ABSTRACT.
- Armstrong MJ, et al. *Obes Rev* 2011;12(9):709. doi:10.1111/j.1467-789X.2011.00892.x - ABSTRACT.
- Baricchi M, et al. *Eur J Cardiovasc Nurs* 2023;22(3):227. doi:10.1093/eurjcn/zvac071 - ABSTRACT.

**Critique.** MI is a **human conversation** skill. Not found by this search: any trial of an MI-style *web
onboarding screen*. Our "why are you here?" is MI-*inspired* (it evokes the person's reason) but we must not
claim it "is motivational interviewing" or carries MI's effect sizes.

**Design rule.** Ask "What brings you here?" and **reflect the answer back in their words** on the next screen
("You said: eating better on a tight budget. Here's where Diya would start."). Never follow with a lecture.

**How to measure.** Compare a reflect-back variant vs a no-reflect variant on click-through to the article.

---

## 5. Curiosity, information gaps, and "guess first" (pretesting / hypercorrection)

**Principle.** A noticed gap in knowledge creates a pull to close it; guessing before the answer makes the
answer stick, especially when the guess was confidently wrong.

**The findings.**
- Loewenstein (1994): curiosity is "cognitively induced deprivation that arises from the perception of a gap in
  knowledge"; intense, transient, and prone to disappoint when satisfied.
- Kang et al. (2009): curiosity about trivia correlated with caudate (reward) activity; people spent scarce
  tokens/time to learn answers they were curious about; higher curiosity predicted better recall of surprising
  answers 1-2 weeks later.
- Richland, Kornell & Kao (2009): answering questions *before* reading improved later test scores even for items
  missed on the pretest (the pretesting effect).
- Butterfield & Metcalfe (2001): **errors made with high confidence were the most likely to be corrected** on
  retest (hypercorrection).
- St Hilaire, Chan & Ahn (2024) preregistered meta-analysis: prequestions improve memory for the **asked**
  material (g = 0.54, k = 97) but **not** for other material (g = 0.04, k = 91).

**Sources.**
- Loewenstein G. *Psychol Bull* 1994;116(1):75. doi:10.1037/0033-2909.116.1.75 - ABSTRACT.
- Kang MJ, et al. The wick in the candle of learning. *Psychol Sci* 2009;20(8):963. doi:10.1111/j.1467-9280.2009.02402.x - ABSTRACT.
- Richland LE, Kornell N, Kao LS. *J Exp Psychol Appl* 2009;15(3):243. doi:10.1037/a0016496 - ABSTRACT.
- Butterfield B, Metcalfe J. *J Exp Psychol Learn Mem Cogn* 2001;27(6):1491. doi:10.1037/0278-7393.27.6.1491 - ABSTRACT.
- St Hilaire KJ, Chan JCK, Ahn D. Guessing as a learning intervention. *Psychon Bull Rev* 2024;31(2):411. doi:10.3758/s13423-023-02353-8, PMID 37640836 - ABSTRACT.

**Replication status.** Prequestion effect: supported by a preregistered meta-analysis, but **specific to the
asked fact**. Kang 2009's behavioural memory link is a single paper set. Loewenstein's account is a review/theory.

**Design rule.** The aha moment is **one guess-first question about the exact fact the excerpt then answers**
(e.g. "Which has more iron per cup: spinach or rajma?" then the excerpt). Do not expect the guess to boost
memory of anything else on the page. Make the guess one tap, never typed. Never mock a wrong guess: "Most people
guess that" frames a confident error as normal, which is where hypercorrection helps most.

**How to measure.** Guess-screen completion; article click-through after a wrong vs right guess; optional
next-visit recall question ("Last time we asked... remember?").

---

## 6. Goal-gradient, endowed progress, and progress bars (which can hurt)

**Principle.** People speed up as a goal nears and persist more when they feel already started. But showing
progress can backfire when it looks slow.

**The findings.**
- Kivetz, Urminsky & Zheng (2006): coffee-card customers bought faster as the reward neared; a 12-stamp card with
  2 free stamps was completed faster than a plain 10-stamp card.
- Nunes & Dreze (2006): turning an 8-step task into 10 steps with 2 pre-completed increased completion and
  speed; moderated by the reason given for the endowment.
- Villar, Callegaro & Yang (2013) meta-analysis of 32 web-survey experiments: a **constant** progress bar did not
  significantly reduce drop-off; **fast-to-slow** bars reduced drop-off; **slow-to-fast** bars increased it;
  with a small incentive, a constant bar **increased** drop-off.
- Conrad et al. (2010): when early feedback showed slow progress, abandonment rose and experience worsened;
  intermittent feedback softened the cost.

**Sources.**
- Kivetz R, Urminsky O, Zheng Y. *J Mark Res* 2006;43(1):39. doi:10.1509/jmkr.43.1.39 - ABSTRACT.
- Nunes JC, Dreze X. *J Consum Res* 2006;32(4):504. doi:10.1086/500480 - ABSTRACT.
- Villar A, Callegaro M, Yang Y. Where am I? *Soc Sci Comput Rev* 2013;31(6):744. doi:10.1177/0894439313497468 - ABSTRACT.
- Conrad FG, Couper MP, Tourangeau R, Peytchev A. *Interact Comput* 2010;22(5):417. doi:10.1016/j.intcom.2010.03.001 (open copy PMC2910434) - ABSTRACT.

**Critique.** Fast-to-slow bars work partly by misrepresenting progress; that conflicts with an evidence-first
brand. Endowed progress with a fake reason is a dark pattern.

**Design rule.** With only 3-5 screens, **use a small honest step indicator (dots), not a percentage bar.** The
first screen counts as a done step because it was (they read the hook). Never fabricate progress.

**How to measure.** A/B dots vs no indicator; drop-off per step.

---

## 7. Peak-end rule: how the flow should end

**Principle.** Memory of an experience is dominated by its most intense moment and its end; length matters little.

**The findings.**
- Kahneman et al. (1993): a longer cold-water trial with a slightly milder final 30 s was preferred over the
  shorter one.
- Fredrickson & Kahneman (1993): duration neglect in remembered film clips.
- Redelmeier & Kahneman (1996): remembered pain of colonoscopy (n = 154) and lithotripsy (n = 133) tracked peak
  pain and the last 3 minutes, not duration.
- Alaybek et al. (2022) meta-analysis of the peak-end rule and duration neglect: exists (Crossref-confirmed;
  corrigendum 2024). I could **not** read its abstract (Elsevier, no abstract in open APIs).

**Sources.**
- Kahneman D, et al. *Psychol Sci* 1993;4(6):401. doi:10.1111/j.1467-9280.1993.tb00589.x - ABSTRACT.
- Fredrickson BL, Kahneman D. *J Pers Soc Psychol* 1993;65(1):45. doi:10.1037/0022-3514.65.1.45 - ABSTRACT.
- Redelmeier DA, Kahneman D. *Pain* 1996;66(1):3. doi:10.1016/0304-3959(96)02994-6 - ABSTRACT.
- Alaybek B, et al. *Organ Behav Hum Decis Process* 2022. doi:10.1016/j.obhdp.2022.104149 - METADATA. Its findings are **UNRESOLVED** here.

**Design rule.** The **aha excerpt is the peak; the end is calm and warm, not a sign-up wall.** End on a
concrete next step they chose (the article, a save, a "come back to this") and one kind line. Put any newsletter
ask *after* the end, optional, never as the end itself.

**How to measure.** End-screen one-tap rating; 7-day return rate (the remembered experience shows up as return).

---

## 8. Foot-in-the-door and implementation intentions

**The findings.**
- Freedman & Fraser (1966): agreeing to a small request raised compliance with a larger one, even from a
  different requester.
- Burger (1999) review: several processes (self-perception, consistency, commitment, reactance) drive it; the
  technique sometimes fails or **reduces** compliance; conditions for success identified.
- Gollwitzer & Sheeran (2006): 94 independent tests; if-then plans ("If situation Y, then I will do X") had a
  medium-to-large effect on goal attainment (d = .65).
- Bieleke, Keller & Gollwitzer (2021) review of ~30 years of if-then planning research.

**Sources.**
- Freedman JL, Fraser SC. *J Pers Soc Psychol* 1966;4(2):195. doi:10.1037/h0023552 - ABSTRACT.
- Burger JM. *Pers Soc Psychol Rev* 1999;3(4):303. doi:10.1207/s15327957pspr0304_2 - ABSTRACT.
- Gollwitzer PM, Sheeran P. *Adv Exp Soc Psychol* 2006;38:69. doi:10.1016/S0065-2601(06)38002-1 - ABSTRACT (via Semantic Scholar API; an open copy exists at the Konstanz repository, not read).
- Bieleke M, Keller L, Gollwitzer PM. If-then planning. *Eur Rev Soc Psychol* 2021;32(1):88. doi:10.1080/10463283.2020.1808936 - ABSTRACT.

**Critique.** Implementation-intention effects in later, larger preregistered work are generally smaller than
d = .65 (publication bias is a known concern for 2006-era meta-analyses); I did not fetch a newer meta-analysis
in this pass, so treat .65 as an upper-end estimate. Foot-in-the-door is a compliance technique; using it to
push sign-ups would clash with the brand.

**Design rule.** The small "yes" is **tapping a reason**, not giving an email. The optional last step offers a
**one-line if-then plan** built from their pick ("When I next shop, I'll pick up one tin of chickpeas"), shown,
not demanded.

**How to measure.** Share who save/copy the if-then line; self-report at next visit ("did you do it?").

---

## 9. Age and attention: socioemotional selectivity, positivity effect, older users on the web

**The findings.**
- Carstensen (2006): as time horizons shrink (with age, or illness, relocation), people prioritise emotionally
  meaningful goals over information-gathering goals.
- Reed & Carstensen (2012): older people attend to and remember more positive than negative information.
- Reed, Chan & Mikels (2014) meta-analysis: 100 studies, N = 7,129; positivity effect reliable, larger when
  processing is unconstrained; younger adults show the opposite (negativity) bias.
- NN/g (practitioner research, 123 participants 65+ across 2001, 2013, 2018-19): small text, low contrast and
  tiny targets are the persistent problems; older users make more input errors and miss obscure error
  messages; many felt sites were "not designed" for them. Separately NN/g reports ability to use websites
  declining ~0.8% per year between 25 and 60 (from their own testing; not peer reviewed).

**Sources.**
- Carstensen LL. *Science* 2006;312(5782):1913. doi:10.1126/science.1127488 - ABSTRACT.
- Reed AE, Carstensen LL. *Front Psychol* 2012;3:339. doi:10.3389/fpsyg.2012.00339 - ABSTRACT.
- Reed AE, Chan L, Mikels JA. *Psychol Aging* 2014;29(1):1. doi:10.1037/a0035194 - ABSTRACT.
- Nielsen Norman Group, "Usability for Senior Citizens" (Kane), https://www.nngroup.com/articles/usability-for-senior-citizens/ - FULL (page). **Industry research, not peer reviewed.**

**Critique.** Age effects are averages with wide spread; designing by age bracket risks stereotyping. SST
predicts *what* older adults value, not that they can't handle detail.

**Design rule.** All skins: body text >= 18 px on phones, AA contrast, tap targets >= 44 px, no time-limited
screens, no autoplay sound. For the hook: lead with **meaning and warmth** (cooking for people you love; food as
care) rather than fear of disease, which also suits the positivity effect. If we vary by age at all, vary the
*examples*, not the amount of respect.

**How to measure.** Segment completion by self-reported age band (optional question, never required); phone
screenshots via `scripts/ui/phone-shots.mjs`.

---

## 10. Ego depletion: do NOT use it as a reason

**The finding.** "Willpower is a limited resource that runs out" did not survive preregistered replication.
- Hagger et al. (2016) Registered Replication Report: 23 labs, N = 2,141, d = 0.04, 95% CI [-0.07, 0.15].
- Vohs et al. (2021): 36 labs, N = 3,531, preregistered d = 0.06, nonsignificant; data ~4x more likely under the
  null than the informed alternative.

**Sources.**
- Hagger MS, et al. *Perspect Psychol Sci* 2016;11(4):546. doi:10.1177/1745691616652873 - ABSTRACT.
- Vohs KD, et al. *Psychol Sci* 2021;32(10):1566. doi:10.1177/0956797621989733 - ABSTRACT.

**Design rule.** Keep the flow short because of **choice overload, working-memory limits and survey breakoff
evidence** (sections 1, 2, 13), never because "decisions deplete willpower". The same goes for article copy:
no "decision fatigue drains your willpower" lines.

---

## 11. Weight stigma in messaging, and why "before/after" harms

**The findings.**
- Puhl, Peterson & Luedicke (2013, IJO 37:612), US adults N = 1,064: "weight" and "unhealthy weight" rated most
  desirable; "morbidly obese", "fat" and "obese" most undesirable, stigmatising and blaming. 19% said they would
  avoid future appointments and 21% would seek a new doctor if stigmatised. Ratings consistent across body
  weight categories.
- Puhl, Peterson & Luedicke (2013, IJO 37:774), N = 1,014: the messages rated most positive and motivating
  "made no mention of the word 'obesity' at all" and focused on behaviours (more fruit and vegetables).
- Puhl, Luedicke & Lee Peterson (2013, AJPM) RCT, N = 1,085: stigmatising campaigns were **no more motivating**
  (OR 1.095, 95% CI 0.736-1.630) and induced **less self-efficacy** than neutral ones.
- Geier, Schwartz & Brownell (2003), n = 59: seeing a "before and after" diet ad made people rate weight as more
  controllable than seeing only the before or after picture; the authors conclude such ads enhance stigma.
- Puhl & Heuer (2010) review and Rubino et al. (2020) international consensus: weight stigma harms health and is
  not a useful public-health tool.

**Sources.**
- Puhl R, Peterson JL, Luedicke J. Motivating or stigmatizing? *Int J Obes* 2013;37(4):612. doi:10.1038/ijo.2012.110, PMID 22777543 - ABSTRACT (correction published 2013;37(4):623, not read).
- Puhl R, Peterson JL, Luedicke J. Fighting obesity or obese persons? *Int J Obes* 2013;37(6):774. doi:10.1038/ijo.2012.156, PMID 22964792 - ABSTRACT.
- Puhl R, Luedicke J, Lee Peterson J. Public reactions to obesity-related health campaigns: an RCT. *Am J Prev Med* 2013;45(1):36. doi:10.1016/j.amepre.2013.02.010, PMID 23790987 - ABSTRACT.
- Geier AB, Schwartz MB, Brownell KD. "Before and after" diet advertisements escalate weight stigma. *Eat Weight Disord* 2003;8(4):282. doi:10.1007/BF03325027, PMID 15018377 - ABSTRACT.
- Puhl RM, Heuer CA. Obesity stigma. *Am J Public Health* 2010;100(6):1019. doi:10.2105/AJPH.2009.159491 - ABSTRACT.
- Rubino F, et al. Joint international consensus statement for ending stigma of obesity. *Nat Med* 2020;26:485. doi:10.1038/s41591-020-0803-x - ABSTRACT (via OpenAlex; nature.com not fetched, a recorded wall).

**Critique.** Geier 2003 is small (n = 59) and tested attitudes, not behaviour; the Puhl studies are US online
samples rating messages, not measured behaviour change. Direction is consistent across all of them.

**Design rule.** No reason on the "why are you here?" screen is phrased around body size. Write "I want to
eat in a way that helps my health / energy / weight" (the word *weight* is the most-preferred term), never
"obesity", "fat", "lose the belly". **No before/after imagery anywhere in the flow** (already a Relish hard rule).
Lead with behaviours and food, not bodies.

**How to measure.** Pre-launch: 5-person read-aloud with people in larger bodies; post-launch: open-text
"anything feel off?" flag on the end screen.

---

## 12. Time-to-value and first-session drop-off

**What real evidence exists.**
- Liu, White & Dumais (2010), Microsoft Research, >2 billion dwell times: page dwell follows a Weibull
  distribution with **"negative aging"**: the risk of leaving is highest in the first seconds and falls once a
  visitor passes an initial screen ("screen-and-glean").
- NN/g (Nielsen) reading of that paper: "users often leave web pages in 10-20 seconds"; to hold attention,
  "communicate your value proposition within 10 seconds". The 10-second figure is **NN/g's practitioner
  interpretation**, not a number I verified in Liu et al.

**Sources.**
- Liu C, White RW, Dumais S. Understanding web browsing behaviors through Weibull analysis of dwell time. *SIGIR* 2010:379. doi:10.1145/1835449.1835513 - ABSTRACT.
- Nielsen J. "How long do users stay on web pages?" https://www.nngroup.com/articles/how-long-do-users-stay-on-web-pages/ - FULL (page). **Industry opinion built on an academic dataset.**
- Mobile-app "day-1 / day-30 retention" curves and "time-to-value" benchmarks circulate widely from analytics
  vendors and venture blogs. **None was fetched or verified in this pass: UNRESOLVED.** Do not quote such
  numbers from memory.

**Design rule.** The **first screen must say what Relish is and why it is different within ~10 seconds of
reading** (one line, e.g. "Whole-food advice from an older sister who reads the studies"). The emotional hook can
be the headline, but the value line sits beside it, not two screens later.

**How to measure.** First-screen bounce within 10 s (our own analytics); first-screen survival curve
(Kaplan-Meier style) vs Liu's negative-aging shape.

---

## 13. Personalisation quizzes: length vs completion (survey methodology)

**The findings.**
- Galesic & Bosnjak (2009), web survey with stated length randomised to 10, 20 or 30 minutes: **the longer the
  stated length, the fewer started and completed**; later questions got faster, shorter, more uniform (lower
  quality) answers.
- Peytchev (2009): breakoff is high in web surveys; features seen only after starting (question and
  questionnaire design, burden) predict breakoff; people who broke off were not inattentive.
- Villar 2013 and Conrad 2010 (section 6): progress displays do not rescue long instruments.

**Sources.**
- Galesic M, Bosnjak M. *Public Opin Q* 2009;73(2):349. doi:10.1093/poq/nfp031 - ABSTRACT.
- Peytchev A. Survey breakoff. *Public Opin Q* 2009;73(1):74. doi:10.1093/poq/nfp014 - ABSTRACT.
- Long "Noom-style" onboarding quizzes: **not found by this search**: any published experiment on commercial
  diet-app quiz length vs conversion. Company claims are not evidence; the transferable evidence is the survey
  literature above.

**Critique.** Survey respondents are not app users seeking help; but the burden mechanism (each extra item adds
cost before any value) carries over.

**Design rule.** **Ask at most 2 questions before showing value** (the reason, and optionally one refinement).
Any further personalisation is asked *after* the aha, opt-in, and each extra question must visibly change what
they see next. Say the length honestly up front ("about a minute").

**How to measure.** Starts and completions by announced length; drop-off per question.

---

## Design rules for Relish's landing flow

1. **Value line in the first 10 seconds.** Hook headline plus one plain value line on screen 1. (Sec 12: Liu 2010; NN/g.)
2. **4-6 reasons plus "just looking".** One screen, one tap, no nesting. (Sec 1: Chernev 2015, Scheibehenne 2010.)
3. **One idea per screen, about four readable elements.** Details behind folds. (Sec 2: Cowan 2001, Sweller 1988.)
4. **At most two questions before the aha.** Further personalisation only after value, opt-in. (Sec 13: Galesic & Bosnjak 2009, Peytchev 2009.)
5. **Reflect their reason back in their own words** before giving anything. (Sec 4: MI literature; MI-inspired, not MI.)
6. **Invite, never instruct; visible skip on every screen.** (Sec 3: Ryan & Deci 2000, Ntoumanis 2021.)
7. **Guess-first on the exact fact the excerpt answers**, one tap, wrong guesses normalised. (Sec 5: St Hilaire 2024, Butterfield & Metcalfe 2001, Kang 2009.)
8. **Excerpt is real, short, cited, and the emotional peak.** (Sec 7: peak-end; Sec 5 curiosity.)
9. **End warm and concrete; no sign-up wall as the end.** Optional save/newsletter after. (Sec 7: Kahneman 1993, Redelmeier 1996.)
10. **Honest step dots, never a fake or percentage bar.** (Sec 6: Villar 2013, Conrad 2010; Nunes & Dreze as caution.)
11. **Optional one-line if-then plan** generated from their pick. (Sec 8: Gollwitzer & Sheeran 2006.)
12. **No body-size language, no "obesity", no before/after, behaviours first; use "weight" if weight is named.** (Sec 11: Puhl 2013 x3, Geier 2003.)
13. **Large type, high contrast, big targets, no timers, no autoplay sound, in both skins.** The voxel guide never covers text. (Sec 9: NN/g seniors.)
14. **Meaning-and-care framing over fear framing in the hook.** (Sec 9: Carstensen 2006, Reed 2014; Sec 11.)
15. **Never justify brevity with "willpower depletion".** (Sec 10: Hagger 2016, Vohs 2021.)

---

## 1-minute vs 2-minute: what the evidence predicts and the A/B test we should run

**What the evidence predicts.**
- *For the shorter variant:* stated and actual length reduce starts and completions (Galesic & Bosnjak);
  breakoff rises with burden seen after starting (Peytchev); early exits dominate web dwell (Liu).
- *For the longer variant:* duration itself is weakly remembered (duration neglect, peak-end), so an extra minute
  that **adds a better peak** (a guess-first plus a richer excerpt) might be remembered better and drive return
  visits. Curiosity gaps (Loewenstein) can carry people through a short extra step if each step pays off.
- **Net prediction:** 1-minute wins on **completion**; the 2-minute may tie or win on **7-day return** only if the
  extra minute is spent on the peak, not on questions. If the extra minute is questions, expect 2-minute to lose
  on both. So the 2-minute variant must add *content* (guess-first + longer excerpt), not *questions*.
- **Problem and age:** the reason chosen ("help with a health condition" vs "just curious") likely moderates
  this (preference uncertainty, Chernev). Age moderation is plausible (Sec 9) but should be tested, not assumed.
  Both are **secondary, exploratory** analyses unless traffic allows a powered stratified test.

**Hypothesis.** H1: The 1-minute flow yields a higher flow-completion rate than the 2-minute flow. H2 (secondary):
the 2-minute flow yields a higher 7-day return rate among completers.

**Primary metric.** Flow completion = reached the aha excerpt AND tapped into the full article (or saved it),
per first-time visitor who saw screen 1. Randomise per visitor (first-party cookie / local storage), not per
pageview.

**Guardrail metrics** (must not get worse by more than a pre-set margin):
- Screen-1 bounce within 10 s (identical screen 1 in both arms, so any difference is a bug).
- Share choosing "just looking" / skip (rising = flow feels pushy).
- End-screen "felt like it was for me" rating.
- Help-card triggers from the safety lexicon (`src/content/safety.json`) must not drop (would signal people with
  serious needs leaving earlier).
- Page performance (Largest Contentful Paint) and phone layout per `phone-shots.mjs`.

**Minimum sample size** (two-sided alpha = 0.05, power = 0.80, two independent proportions, equal arms):

n per arm = [ z(1-a/2) * sqrt(2 * pbar * (1 - pbar)) + z(1-b) * sqrt(p1(1-p1) + p2(1-p2)) ]^2 / (p1 - p2)^2

with z(0.975) = 1.95996 and z(0.80) = 0.84162.

*Primary (completion), assumed baseline 50% vs 55% (5-point lift):*
- pbar = 0.525; 2 * pbar * (1 - pbar) = 0.49875; sqrt = 0.70622; x 1.95996 = 1.38417
- p1(1-p1) + p2(1-p2) = 0.25 + 0.2475 = 0.4975; sqrt = 0.70534; x 0.84162 = 0.59363
- (1.38417 + 0.59363)^2 = 3.91168; / 0.05^2 = 3.91168 / 0.0025 = **1,564.7 -> 1,565 per arm, 3,130 total.**
- (At a 60% vs 65% baseline the same lift needs 1,471 per arm.)

*Secondary (7-day return), assumed 10% vs 12%:*
- pbar = 0.11; 2 * 0.11 * 0.89 = 0.1958; sqrt = 0.44249; x 1.95996 = 0.86727
- 0.09 + 0.1056 = 0.1956; sqrt = 0.44227; x 0.84162 = 0.37222
- (0.86727 + 0.37222)^2 = 1.53634; / 0.02^2 = 1.53634 / 0.0004 = **3,840.8 -> 3,841 per arm, 7,682 total.**

The baselines (50%, 10%) are **assumptions**, not measurements; replace them with two weeks of real data from
the current flow before fixing the test length. A per-problem or per-age-band test needs these numbers **per
stratum**, so with modest traffic, run the overall test first and treat strata as exploratory. Fix the sample
size in advance and do not stop early on a peek (repeated looks inflate false positives), or use a pre-specified
sequential design.

---

## Source list status (summary)

- Verified at source (Crossref + abstract read): 33. Read in full: 2 practitioner pages (NN/g).
- METADATA only (exists; content not re-read): Hick 1952, Hyman 1953, Miller 1956, Rollnick & Miller 1995,
  Alaybek 2022.
- UNRESOLVED: Alaybek 2022 findings; any industry app-retention / time-to-value benchmark; Iyengar & Lepper's
  purchase percentages; any experiment on commercial diet-quiz length.
