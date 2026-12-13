# Coaching moves: evidence base for the pre-meeting brief generator

Worker file, research/22-mentee-culture. Written 2026-12-13 for Relish (coaching by Diya; a coach, not a
licensed dietitian). Purpose: the building blocks a pre-meeting brief draws on. It will be tested only on
synthetic clients. Machine-readable twin: `blocks.json` in this folder.

## How to read this file

- **Read status of every source is stated.** `abstract` = I read the PubMed or Crossref abstract, not the paper.
  `title` = I confirmed the record exists (identifier resolves, title matches) but read no abstract, so any
  claim about its contents beyond the title is marked as such. `book` = a book I did not open; cited for the
  term it coined only. Nothing here is `full` (no full text was read). Channels: PubMed (via the PubMed
  connector, which uses NCBI E-utilities), Crossref REST API, Semantic Scholar API (one abstract). No walls hit
  except: PMC would not serve the SCOFF paper's full text, and Europe PMC returned a server error for it.
- **A resolving DOI is not a verified claim.** Each row below says what the abstract supports; where I lean on a
  source for more than its abstract says, I say so.
- **Analogies are ours.** Every analogy in this file and in `blocks.json` was written by this worker as a
  teaching aid. None is from a source. They need Diya's voice pass before use.
- **Transfer caveat, applies everywhere.** Most motivational interviewing (MI) process evidence comes from
  alcohol and drug counselling, delivered by psychologists and physicians. Rubak 2005 found MI showed an effect
  in about 80% of studies by psychologists and physicians but 46% by other healthcare providers. A nutrition
  coach is "other". Expect smaller effects than the headline numbers.
- **Do-not-cite list honoured:** no Tian 2018, no Storhaug 2017, no Wansink. Ego depletion is not used anywhere
  (Gollwitzer & Sheeran's abstract mentions "conservation of capability"; I do not lean on that part).

## Terms used below (plain words)

- **MI (motivational interviewing):** a counselling style from Miller and Rollnick in which the helper draws out
  the person's own reasons for change instead of supplying them.
- **Change talk / sustain talk:** in MI, what the client says *for* changing ("I want to have more energy")
  versus *for* staying the same ("I've always eaten like this, it's fine").
- **Discord:** MI's word (3rd edition, 2013, a book I did not open) for friction in the relationship itself
  (arguing, interrupting, "you don't get it"), as opposed to sustain talk, which is about the behaviour.
- **Elicit-provide-elicit (EPE):** ask what the person already knows or wants to know; give information (with
  permission); ask what they make of it. Described in Rollnick, Miller & Butler, *Motivational Interviewing in
  Health Care* (Guilford, 2008) - `book`, not opened, cited for the term only.
- **Implementation intention:** an if-then plan: "If situation Y happens, then I will do X."
- **Teach-back:** the helper asks the person to explain the plan back in their own words, to check the helper
  explained it well (not to test the person).
- **Reactance:** the pushback a person feels when their freedom to choose seems threatened.
- **Autonomy support:** offering choice, giving reasons, and acknowledging the person's view, from
  self-determination theory (SDT).
- **Health literacy:** a person's ability to get, understand and use health information.

---

## 1. Pre-session preparation: what helps

| Move | What the evidence says | Source | Read | Caveat |
|---|---|---|---|---|
| **Up-front agenda setting** (start the session by listing what both people want to cover, then choose) | A literature review of 9 studies found three skills that may make visits both better and more efficient: rapport building, **up-front agenda setting**, and acknowledging social or emotional cues | Mauksch et al. 2008, Arch Intern Med 168:1387, PMID 18625918, [doi:10.1001/archinte.168.13.1387](https://doi.org/10.1001/archinte.168.13.1387) | abstract | Physician visits; only 9 studies; "may enhance" |
| Agenda setting as the fix for "jumping ahead of the patient" | Nurses doing diabetes lifestyle counselling reported lack of counselling skill and time; authors planned to train **agenda setting** to prioritise which behaviour to work on | Jansink et al. 2010, BMC Fam Pract 11:41, PMID 20500841, [doi:10.1186/1471-2296-11-41](https://doi.org/10.1186/1471-2296-11-41) | abstract | Qualitative; describes the problem, does not test the fix |
| **Helping the client prepare** (question lists, coaching before the visit) | Cochrane review, 33 trials, 8,244 patients: small increases in question asking (SMD 0.27) and satisfaction (SMD 0.09); "limited benefits" overall | Kinnersley et al. 2007, Cochrane CD004565, PMID 17636767, [doi:10.1002/14651858.CD004565.pub2](https://doi.org/10.1002/14651858.CD004565.pub2) | abstract | Client-side prep, not coach-side; effects small. Suggests a 2-line "what do you want from today?" prompt to the client before the session is cheap and mildly useful, no more |
| **Pre-visit planning** (the clinician's team reviews the chart and prepares before the visit) | Practice-management article on doing pre-visit planning | Sinsky, Sinsky & Rajcevich 2015, Fam Pract Manag 22(6):34, PMID 26761083 (no DOI in record) | title | No abstract; this is a how-to, not an outcome study. **Not found by PubMed search ("pre-visit planning primary care", 31 hits, 6 read as titles): a trial showing pre-visit planning improves client outcomes.** The brief generator is itself a form of pre-visit planning; its value is an assumption to test, not an established fact |
| **The 5 A's** (Assess, Advise, Agree, Assist, Arrange) | US Preventive Services Task Force work group: no single validated model covers all behaviour counselling, but the 5 A's, adapted from tobacco cessation, is "a workable framework" | Whitlock et al. 2002, Am J Prev Med 22:267, PMID 11988383, [doi:10.1016/s0749-3797(02)00415-4](https://doi.org/10.1016/s0749-3797(02)00415-4) | abstract | A reporting framework, not a tested intervention. For a coach, "Advise" needs care (scope); "Arrange" = the follow-up and, where needed, the referral |
| **Shared decision-making** (choice talk, option talk, decision talk) | Three-step model: introduce that there is a choice; describe options; help the person explore what matters most and decide | Elwyn et al. 2012, J Gen Intern Med 27:1361, PMID 22618581, [doi:10.1007/s11606-012-2077-6](https://doi.org/10.1007/s11606-012-2077-6) | abstract | A model for practice, not an outcome trial. Fits the brief's "offer 2-3 options" slot |
| **MI overall** | Meta-analysis of 72 RCTs: MI beat traditional advice-giving on BMI, cholesterol, blood pressure, alcohol; not significant for cigarettes/day or HbA1c; more than one encounter helps | Rubak et al. 2005, Br J Gen Pract 55:305, PMID 15826439 (PMC1463134) | abstract | See transfer caveat (46% for non-psychologist/physician providers) |
| **Why MI works: the causal chain** | Theory: a relational part (empathy, spirit) and a technical part (drawing out and reinforcing change talk) | Miller & Rose 2009, Am Psychol 64:527, PMID 19739882, [doi:10.1037/a0016830](https://doi.org/10.1037/a0016830) | abstract | Theory paper |
| | Specific therapist behaviours predicted client change talk; change talk predicted drinking outcomes and mediated the link | Moyers et al. 2009, J Consult Clin Psychol 77:1113, PMID 19968387, [doi:10.1037/a0017189](https://doi.org/10.1037/a0017189) | abstract | Alcohol |
| | Meta-analysis (12 studies): **sustain talk predicted worse outcome (r = -.24); change talk alone did not predict outcome** | Magill et al. 2014, J Consult Clin Psychol 82:973, PMID 24841862, [doi:10.1037/a0036833](https://doi.org/10.1037/a0036833) | abstract | Surprise worth knowing: it is less "get them to say yes" and more "don't provoke the case for not changing" |
| | Larger meta-analysis (36 studies, N = 3,025): MI-consistent skill raised change talk (r = .55) **and** sustain talk (r = .40); MI-inconsistent skill raised sustain talk; sustain talk again predicted worse outcome (r = .19); the relational hypothesis was not supported | Magill et al. 2018, J Consult Clin Psychol 86:140, PMID 29265832, [doi:10.1037/ccp0000250](https://doi.org/10.1037/ccp0000250) | abstract | Addiction-heavy |

**What this means for the brief (our synthesis, not a source's claim):** the brief should (a) propose an agenda
menu, not an agenda; (b) flag the client's own words for change last time, so Diya can reflect them back;
(c) list likely sustain-talk topics so she can avoid arguing the other side; (d) end with 2-3 options in
shared-decision form; (e) include an "arrange" line (next check-in, or referral).

---

## 2. Block taxonomy (26 blocks)

Format per block: **description** / *shows up as* (what the client says) / **move** (with source) /
analogy (ours) / opener.

### Mental

**M1 All-or-nothing thinking.** Food rules are binary; one slip = the day is ruined.
*Shows up:* "I was good till Thursday, then I ruined it." "There's no point unless I do it properly."
**Move:** loosen the rule, not the goal: replace "never" rules with ranges and a "good-enough day" definition;
treat the next meal as a fresh start. Evidence: dichotomous thinking prospectively predicted weight regain in
54 women followed 1 year (Byrne, Cooper & Fairburn 2004, Behav Res Ther 42:1341, PMID 15381442,
[doi:10.1016/j.brat.2003.09.004](https://doi.org/10.1016/j.brat.2003.09.004), abstract); eating-specific
dichotomous thinking mediated the link between rigid restraint and regain (Palascha et al. 2015, J Health
Psychol 20:638, PMID 25903250, abstract; replicated in a bariatric sample by Marshall et al. 2024, Obes Surg,
PMID 38443570, abstract). Caveat: observational; shows a risk marker, not that changing the thinking changes
weight.
*Analogy (ours):* a dimmer switch, not a light switch. You don't turn the lights off because you can't have them
at full brightness.
*Opener:* "When a day doesn't go to plan, what happens to the rest of it?"

**M2 Food guilt.** Moral language about food; eating a treat triggers guilt.
*Shows up:* "I was naughty." "I shouldn't have had the mithai."
**Move:** strip moral words; let foods be neutral or enjoyed. Evidence: people who associated chocolate cake with
guilt (vs celebration) reported **lower** perceived control and kept weight off less well over 18 months; no
sign guilt motivated healthier intentions (Kuijer & Boyce 2014, Appetite 74:48, PMID 24275670,
[doi:10.1016/j.appet.2013.11.013](https://doi.org/10.1016/j.appet.2013.11.013), abstract). Caveat: one
cohort, correlational. Also matches Relish's hard rule (no "cheat / guilt-free" language).
*Analogy (ours):* guilt is a smoke alarm that keeps ringing after the toast is in the bin. The noise doesn't put
anything out; it just stops you cooking.
*Opener:* "Which foods come with a side of guilt for you?"

**M3 Fatalism ("it runs in the family").** Belief that genes or destiny decide.
*Shows up:* "Everyone in my family has sugar." "It's in God's hands."
**Move:** **check before assuming.** In a 17-focus-group study of British Bangladeshis, lay people were more
knowledgeable than expected; **clinicians wrongly perceived them as poorly informed and fatalistic**; practical
and structural barriers mattered more, and religious teaching was a resource for prevention (Grace et al.
2008, BMJ 337:a1931, PMID 18984633, [doi:10.1136/bmj.a1931](https://doi.org/10.1136/bmj.a1931), abstract). So
ask about practical barriers first, and ask what their faith or family says about looking after the body.
Caveat: one community, qualitative.
*Analogy (ours):* family history is the weather forecast, not the weather. It tells you to pack an umbrella; it
doesn't make it rain.
*Opener:* "What have you seen happen in your family, and what do you hope goes differently for you?"

**M4 Lapse = relapse ("I've blown it").** A single slip is read as total failure (the "abstinence violation
effect").
*Shows up:* "I had one bad weekend, so I stopped tracking for a month."
**Move:** name lapses as expected; plan the high-risk situations in advance; rehearse the "next step after a
slip". Evidence: Marlatt's relapse-prevention model, which includes identifying high-risk situations,
managing lapses and restructuring how the person perceives the relapse process (Larimer, Palmer & Marlatt
1999, Alcohol Res Health 23:151, PMID 10890810, PMC6760427, abstract). Caveat: developed for alcohol; transfer
to eating is by analogy. Relish's fat-loss copy already carries a lapse-not-relapse script.
*Analogy (ours):* missing your train is not cancelling the journey. You catch the next one.
*Opener:* "Think of the last time things slipped. What got you back on track, if anything did?"

**M5 Emotional / stress eating.** Eating to manage feelings.
*Shows up:* "After a bad day I just want something." "I eat when I'm bored or upset."
**Move:** acknowledge the feeling and reappraise it rather than suppress it; add a non-food option for the same
need. Evidence: in three experiments, **suppressing** negative emotion increased comfort-food intake relative to
reappraisal or spontaneous expression; emotions themselves did not (Evers, Stok & de Ridder 2010, Pers Soc
Psychol Bull 36:792, PMID 20460650, [doi:10.1177/0146167210371383](https://doi.org/10.1177/0146167210371383),
abstract). Caveat: lab taste tests in students. **If eating feels out of control, see referral (SCOFF).**
*Analogy (ours):* pushing a feeling down is like holding a beach ball underwater; the harder you push, the higher
it jumps when your arm gets tired.
*Opener:* "What's usually going on for you right before the snacks you'd most like to change?"

**M6 Low confidence ("I've tried everything").** Past failures have eroded belief in being able.
*Shows up:* "Nothing works for me." "I'm just bad at this."
**Move:** draw out past successes, however small; set the next step at a size they rate as very doable; frame
choices as theirs. Evidence: across 184 data sets, practitioner autonomy support related to need satisfaction
(including feeling competent) and to better health outcomes (Ng et al. 2012, Perspect Psychol Sci 7:325, PMID
26168470, [doi:10.1177/1745691612447309](https://doi.org/10.1177/1745691612447309), abstract). Caveat:
correlational meta-analysis.
*Analogy (ours):* you're not starting a map from blank paper; you already have roads you've driven. We start from
those.
*Opener:* "Tell me about a time, even a short one, when eating felt like it was going well. What was different?"

**M7 Confused by conflicting advice.** Overloaded by internet, family and doctor messages.
*Shows up:* "One video says rice is poison, my aunty says ghee is good, my GP says low fat."
**Move:** elicit what they already believe first (EPE), offer one idea at a time, then teach-back. Evidence: see
Puzzle B (Schillinger 2003; Ha Dinh 2016; Berkman 2011).
*Analogy (ours):* too many satnavs shouting at once; we turn all but one off and check you can see the road.
*Opener:* "What have you heard about food lately that you're not sure whether to believe?"

### Behavioural

**B1 Says yes, doesn't follow through.** Agrees to plans in session; nothing happens.
*Shows up:* "Yes, I'll definitely do that." Next week: "It was a busy week."
**Move:** see Puzzle A. Short form: turn the plan into an if-then tied to an existing cue; make it smaller.
(Gollwitzer & Sheeran 2006; Adriaanse 2011; Lally 2010.)
*Analogy (ours):* "I'll exercise more" is a wish; "when I put the kettle on at 7, I'll do ten squats" is a
train timetable.
*Opener:* "When you picture doing this, when exactly and where does it happen?"

**B2 Late-night eating.** Most food comes late; often after a long gap.
*Shows up:* "I'm fine all day then raid the kitchen at 11."
**Move:** move food earlier (a planned evening meal or snack) and change the late-night cue (where the food is,
what the evening routine is). Evidence for cue-based habit change: habits are triggered by context without a
mediating goal, so changing the cue works better than willpower (Wood & Neal 2007, Psychol Rev 114:843, PMID
17907866, [doi:10.1037/0033-295X.114.4.843](https://doi.org/10.1037/0033-295X.114.4.843), abstract). **Referral
threshold:** night eating syndrome criteria include eating at least 25% of intake after the evening meal and/or
waking to eat at least twice a week, with distress, for 3 months (Allison et al. 2010, Int J Eat Disord 43:241,
PMID 19378289, [doi:10.1002/eat.20693](https://doi.org/10.1002/eat.20693), abstract). A coach does not
diagnose; this pattern with distress means referral.
*Analogy (ours):* the fridge at 11 pm is a doorbell your brain has learnt to answer. Move the doorbell.
*Opener:* "Walk me through a normal evening from getting home to bed."

**B3 Skipping meals, then overeating.** Long gaps (often breakfast and lunch) then a large evening meal.
*Shows up:* "I don't have time to eat at work." "I'm saving myself for dinner."
**Move:** plan meals ahead so the gap has food in it. Evidence: in 40,554 French adults, meal planners had better
diet quality and variety and lower odds of obesity (Ducrot et al. 2017, Int J Behav Nutr Phys Act 14:12, PMID
28153017, [doi:10.1186/s12966-017-0461-7](https://doi.org/10.1186/s12966-017-0461-7), abstract). Caveat:
cross-sectional; no causality, as the authors say.
*Analogy (ours):* driving on an empty tank and then overfilling at the station; little top-ups keep you
smooth.
*Opener:* "What does a weekday look like between waking up and dinner, food-wise?"

**B4 Weekend drift.** Weekdays on track, weekends not.
*Shows up:* "Monday to Friday I'm fine."
**Move:** plan one or two weekend anchors rather than a weekday rulebook. Evidence: in an RCT cohort (n = 48),
people gained weight on weekend days (higher Saturday intake, lower Sunday activity) and weekend eating slowed
weight loss in both diet and exercise arms (Racette et al. 2008, Obesity 16:1826, PMID 18551108,
[doi:10.1038/oby.2008.320](https://doi.org/10.1038/oby.2008.320), abstract). Caveat: small, aged 50-60. Note:
Relish does not do weight graphs; use this to explain the *pattern*, not to weigh anyone.
*Analogy (ours):* rowing hard five days and drifting two; you notice the current only when you stop rowing.
*Opener:* "How do your weekends feel different from your weekdays, food-wise?"

**B5 Trying to cut out rather than add in.** Plans are all subtractions ("no more takeaways").
*Shows up:* "I need to stop eating junk."
**Move:** lead with additions (add a vegetable, add a protein at breakfast) before removals. Evidence:
implementation intentions worked better for **adding** healthy foods (d = .51) than for **reducing** unhealthy
eating (d = .29); some effects may be inflated by weak control groups (Adriaanse et al. 2011, Appetite 56:183,
PMID 21056605, [doi:10.1016/j.appet.2010.10.012](https://doi.org/10.1016/j.appet.2010.10.012), abstract).
*Analogy (ours):* it's easier to pour clean water into a glass than to fish the sand out of it; keep pouring and
the glass clears.
*Opener:* "What's one thing you'd like more of on your plate?"

**B6 No routine to hang a habit on.** Days are irregular; nothing repeats.
*Shows up:* "Every day is different for me."
**Move:** pick the one thing that does repeat (waking, first drink, leaving the house) and hang the new
behaviour on it; expect weeks to months. Evidence: in 82 volunteers repeating a behaviour in the same context
daily, time to near-automatic ranged 18 to 254 days; **missing one day did not materially derail habit
formation** (Lally et al. 2010, Eur J Soc Psychol 40:998, [doi:10.1002/ejsp.674](https://doi.org/10.1002/ejsp.674),
abstract via Crossref). Practical summary for general practice: Gardner, Lally & Wardle 2012, Br J Gen Pract
62:664, PMID 23211256 (title only read).
*Analogy (ours):* a new path across a field: it takes many walks before it shows, and one day off doesn't let the
grass grow back.
*Opener:* "What's one thing you do at the same time every single day?"

**B7 Grazing / mindless snacking.** Eating while working, scrolling, driving.
*Shows up:* "I don't even notice I'm doing it."
**Move:** change the cue and the visibility (snacks out of sight at the desk; eat away from the screen) rather
than relying on remembering. Evidence: Wood & Neal 2007 (above). Caveat: theory/review; we have no
eating-specific trial from this search for desk snacking.
*Analogy (ours):* autopilot flies the plane you've set up; to change the route, reprogram the autopilot, don't
fight the controls every minute.
*Opener:* "Where and when do you notice you eat without really choosing to?"

### Environmental

**E1 Shared kitchen (housemates, hostel, PG).** Little control over what's stocked or when the cooker is free.
*Shows up:* "My flatmates always have biscuits out." "I can't cook when I want."
**Move:** claim one shelf and one cue that's yours; plan foods that need no hob time. Evidence: cue-control
logic from Wood & Neal 2007. Caveat: **not found by this search (PubMed, 2026-12-13): a study of shared kitchens
specifically.**
*Analogy (ours):* you can't redecorate the whole house, but you can arrange your own desk.
*Opener:* "What's your kitchen set-up like, and who else uses it?"

**E2 Cooking for the family / not the cook.** The client is either the cook for everyone, or eats what someone
else cooks.
*Shows up:* "My mother-in-law cooks; I can't change what she makes." "My kids won't eat that."
**Move:** bring the household cook into the plan, or change dishes the whole family already eats. Evidence: in
British Pakistanis and Indians with type 2 diabetes (n = 32), **men often had little input into food
preparation**; authors recommend targeting advice at whoever prepares food, and changing commonly eaten dishes
(lower-fat recipes) rather than avoiding them (Lawton et al. 2008, Ethn Health 13:305, PMID 18701991,
[doi:10.1080/13557850701882910](https://doi.org/10.1080/13557850701882910), abstract).
*Analogy (ours):* if one person steers the car, telling the passenger to turn left won't change the route; talk
to the driver.
*Opener:* "Who decides what's cooked at home, and how do they feel about trying something new?"

**E3 Limited access or tight food money (one supermarket, corner shops).**
*Shows up:* "There's only one shop near me." "Fresh stuff is expensive."
**Move:** build plans from what that shop has (frozen veg, tinned pulses, eggs, dal); **screen gently for food
insecurity** and signpost support. Evidence: a 2-item screen (worried food would run out; food didn't last and
no money for more) had 97% sensitivity and 83% specificity for food insecurity (Hager et al. 2010, Pediatrics
126:e26, PMID 20595453, [doi:10.1542/peds.2009-3146](https://doi.org/10.1542/peds.2009-3146), abstract).
Caveat: validated in US families with young children; wording of the items is from the USDA survey and was not
read in the paper here.
*Analogy (ours):* cooking from the pantry you have, not the one on TV; a good cook is judged by what they do with
what's there.
*Opener:* "Where do you usually shop, and what's easy or hard to get there?"

**E4 Long commute / time poverty.**
*Shows up:* "I leave at 7 and get home at 8."
**Move:** plan meals ahead, batch-cook, and put a portable option in the commute. Evidence: Ducrot et al. 2017
(meal planning; cross-sectional).
*Analogy (ours):* packing the night before a trip; the morning you is grateful.
*Opener:* "What does food look like on your longest day of the week?"

**E5 Shift work / nights.**
*Shows up:* "I work nights three times a week; I don't know when breakfast is."
**Move:** anchor meals to the shift (main meal before the shift, a light planned meal mid-shift, avoid a heavy
meal in the small hours), and prioritise sleep. Evidence: shift workers carry higher metabolic risk, linked
partly to irregular meal timing, circadian disruption and sleep debt; the review closes with dietary guidelines
for shift workers (Lowden et al. 2010, Scand J Work Environ Health 36:150, PMID 20143038,
[doi:10.5271/sjweh.2898](https://doi.org/10.5271/sjweh.2898), abstract). Caveat: narrative review; I did not
read the specific guidelines in the paper, so the move's specifics are general practice, not quoted.
*Analogy (ours):* your body runs on a clock that doesn't read your rota; we feed it at times it can cope with.
*Opener:* "Talk me through what and when you eat on a night shift."

### Cultural / social

**C1 Relatives' weight comments.** Family talks about the client's body ("you've put on", "you look weak").
*Shows up:* "Every family event someone comments on my weight."
**Move:** move the conversation from weight to eating; help the client script a redirect; Relish itself never
uses weight talk. Evidence: in a diverse sample (adolescents n = 2,793; parents n = 3,709), **parent
conversations about weight or size were associated with more dieting, unhealthy weight control and binge
eating; conversations about healthful eating were protective** (Berge et al. 2013, JAMA Pediatr 167:746, PMID
23797808, [doi:10.1001/jamapediatrics.2013.78](https://doi.org/10.1001/jamapediatrics.2013.78), abstract).
Caveat: parents and adolescents, cross-sectional; extending to adult relatives is our inference.
*Analogy (ours):* comments about the scoreboard don't teach anyone how to play; talk about the game.
*Opener:* "How do people in your family talk about food and bodies?"

**C2 Hospitality pressure ("eat more, beta").** Refusing food reads as rude or unloving.
*Shows up:* "If I say no to my aunty she gets offended."
**Move:** don't ask them to refuse culture. Respondents in Lawton 2008 described **a cultural expectation to
share food (commensality)** and tried eating smaller amounts of South Asian foods, which **left them unsatisfied
and is not recommended**; the authors favour adapting recipes over shrinking portions. So: script a gracious
"yes to a little, yes to the sabzi", and work on recipes at home. Evidence: Lawton et al. 2008 (abstract);
eating with friends increases intake (SMD 0.76) but not with strangers (Ruddock et al. 2019, Am J Clin Nutr
110:842, PMID 31435639, [doi:10.1093/ajcn/nqz155](https://doi.org/10.1093/ajcn/nqz155), abstract).
*Analogy (ours):* accepting a gift doesn't mean wearing it every day; you can receive the love and choose how
much.
*Opener:* "When someone offers you seconds, what goes through your mind?"

**C3 Festival seasons (Diwali, Eid, Christmas, wedding season).**
*Shows up:* "November to January is a write-off."
**Move:** aim for maintenance, not progress, in festival weeks; plan in advance which foods matter most to them.
Evidence: in 195 US adults, mean gain over the Thanksgiving-New Year period was 0.37 kg, smaller than commonly
claimed, but **not reversed** over the following months (Yanovski et al. 2000, N Engl J Med 342:861, PMID
10727591, [doi:10.1056/NEJM200003233421206](https://doi.org/10.1056/NEJM200003233421206), abstract). Caveat:
US holidays; **not found by this search: an equivalent study of Diwali or Eid.**
*Analogy (ours):* a festival is a hill on the route; you don't try to sprint up it, you just don't let it turn
into a cliff.
*Opener:* "Which festivals or family events are coming up, and which foods would you never want to miss?"

**C4 Religious fasting (Ramadan, Navratri, ekadashi, Lent).**
*Shows up:* "I'm fasting next month." "We fast every Tuesday."
**Move:** respect the fast; plan the pre-dawn and break-fast meals; **if the client has diabetes or takes
glucose-lowering medicine, refer to their clinician before the fast** (risk stratification and medication
adjustment are clinical tasks). Evidence: IDF-DAR practical guidelines cover risk stratification, nutrition and
medication adjustment for people with diabetes who fast in Ramadan (Hassanein et al. 2017, Diabetes Res Clin
Pract 126:303, PMID 28347497, [doi:10.1016/j.diabres.2017.03.003](https://doi.org/10.1016/j.diabres.2017.03.003),
abstract). Caveat: Ramadan-specific; other fasts differ in length and rules.
*Analogy (ours):* a fast is a long drive; the planning is in the fuel stops either side.
*Opener:* "Do you fast for any religious or family reasons? How do those days usually go?"

**C5 "Our food is the problem."** Client (or past advisers) treat their home cuisine as inherently unhealthy.
*Shows up:* "I know I should stop eating Indian food." "Roti is bad, right?"
**Move:** keep the cuisine, adjust the recipe and the plate. Evidence: Lawton 2008 conclude that the perception
that South Asian foods are necessarily "risky" **needs to be tackled among patients and possibly their
providers**, and that guidelines should work with current food practices (abstract).
*Analogy (ours):* you don't sell the house because one room needs painting.
*Opener:* "Which home dishes would you be most sad to lose?"

**C6 Eating out with friends / social calendar.**
*Shows up:* "Friday is always curry with the boys." "Office lunches."
**Move:** plan the meal in advance (an if-then for the menu), eat slowly, and pick the event that matters.
Evidence: Ruddock et al. 2019 (social facilitation; meal duration and perceived appropriateness may mediate).
*Analogy (ours):* friends are the music; it's easy to keep dancing past when you meant to stop. Decide your last
song before you arrive.
*Opener:* "Which social meals do you look forward to most each week?"

**C7 Modesty and culturally fitting activity.** Gyms or mixed exercise settings don't fit the client's norms.
*Shows up:* "I wouldn't feel comfortable at the gym." "Walking alone isn't done in my area."
**Move:** find the culturally fitting version (women-only sessions, home exercise, walking with family) and use
faith or community as a resource. Evidence: Grace et al. 2008 report a strong desire to comply with cultural
norms, particularly on modesty, and that religious teaching supported prevention (abstract).
*Analogy (ours):* the same song in a different key: the tune (moving your body) stays, the setting changes.
*Opener:* "What kind of movement feels comfortable and right for you and your family?"

---

## 3. The three hard clients, as puzzles

### Puzzle A: "Promises, then doesn't follow through"

*The phenomenon:* the client agrees warmly in session and arrives next week with nothing done. Guess first: is
this low motivation, or something else?

*Answer the evidence points to:* mostly the **intention-behaviour gap**, not low motivation. Wanting is not
planning.

1. **Make the plan an if-then.** Across 94 independent tests, implementation intentions had a medium-to-large
   effect on goal attainment (d = .65), helping people start, and shield goals from distraction (Gollwitzer &
   Sheeran 2006, Adv Exp Soc Psychol 38:69, [doi:10.1016/S0065-2601(06)38002-1](https://doi.org/10.1016/S0065-2601(06)38002-1),
   abstract read via Semantic Scholar). For eating specifically, smaller: d = .51 for adding healthy foods,
   d = .29 for cutting unhealthy ones (Adriaanse et al. 2011, abstract).
2. **Make it smaller and repeated in a fixed context.** Habit strength grows slowly (18-254 days) and one missed
   day does not derail it (Lally et al. 2010, abstract). Habits run off cues, not goals (Wood & Neal 2007).
3. **Check it's their plan, not Diya's.** "Yes" to please the coach is sustain talk in disguise. Explore
   ambivalence: ask for the reasons *not* to change as well as *to* change, and reflect both (MI; Miller & Rose
   2009). Evidence that provoking the case against change predicts worse outcomes: Magill 2014 and 2018.
4. **Stages of change: use the vocabulary lightly, not the stage labels.** Prochaska & DiClemente 1983 (J
   Consult Clin Psychol 51:390, PMID 6863699, title only read) introduced the stages. West 2005 (Addiction
   100:1036, PMID 16042624, [doi:10.1111/j.1360-0443.2005.01139.x](https://doi.org/10.1111/j.1360-0443.2005.01139.x),
   an editorial titled "Time for a change: putting the Transtheoretical (Stages of Change) Model to rest"; title
   only read, its arguments not read here) argued for retiring it. The Cochrane review for weight loss found 3
   trials, low-quality, inconclusive evidence for sustained weight loss (Mastellos et al. 2014, CD008066, PMID
   24500864, [doi:10.1002/14651858.CD008066.pub3](https://doi.org/10.1002/14651858.CD008066.pub3), abstract).
   So the brief should not tag a client "precontemplative"; it should note what they *said*.
5. **Treat the missed week as data, not failure.** Ask what got in the way; turn the obstacle into the next
   if-then (relapse-prevention logic, Larimer 1999).

*Analogy (ours):* a promise without a plan is a seed without soil. The fix is not a bigger seed.

### Puzzle B: "Doesn't get it the usual way; needs several analogies"

*The phenomenon:* the usual explanation doesn't land; the client nods but can't act on it.

1. **Assume the explanation failed, not the person.** Low health literacy is common and is associated with worse
   outcomes, including poorer ability to interpret labels and health messages (Berkman et al. 2011, Ann Intern
   Med 155:97, PMID 21768583, [doi:10.7326/0003-4819-155-2-201107190-00005](https://doi.org/10.7326/0003-4819-155-2-201107190-00005),
   abstract; 96 studies).
2. **Close the loop with teach-back.** Physicians checked understanding of only 12% of new concepts; when they
   did, patients with diabetes and low health literacy were more likely to have better glucose control (OR
   ~9 unadjusted; wide CI 1.1-74.9) (Schillinger et al. 2003, Arch Intern Med 163:83, PMID 12523921,
   [doi:10.1001/archinte.163.1.83](https://doi.org/10.1001/archinte.163.1.83), abstract). A systematic review of
   12 studies found teach-back improved disease knowledge, adherence and self-efficacy, though not always
   significantly (Ha Dinh et al. 2016, JBI Database Syst Rev 14:210, PMID 26878928,
   [doi:10.11124/jbisrir-2016-2296](https://doi.org/10.11124/jbisrir-2016-2296), abstract). Phrase it as testing
   the coach: "I want to check I explained that well; how would you tell your sister?"
3. **Use analogies, and have more than one ready.** Physicians who used more metaphors and analogies got better
   patient ratings of communication (analogies rho = 0.34) (Casarett et al. 2010, J Palliat Med 13:255, PMID
   19922170, [doi:10.1089/jpm.2009.0221](https://doi.org/10.1089/jpm.2009.0221), abstract). Caveat:
   cross-sectional, cancer conversations, ratings not behaviour. **The brief should carry 2-3 analogies per
   concept drawn from the client's own world** (their job, hobby, cooking), since the evidence supports using
   analogies but says nothing about which ones work.
4. **One idea at a time; elicit before you provide (EPE).**
5. **Show, don't only tell:** a photo of a plate, a hand portion, a recipe they cook. (Our suggestion; no source
   gathered for visual aids here.)

*Analogy (ours):* if one key doesn't open the door, you don't push harder; you try the next key on the ring.

### Puzzle C: "Gives the most pushback"

*The phenomenon:* every suggestion meets "yes, but", or open disagreement.

1. **Pushback is partly produced by the helper.** In a randomised trial, a directive-confrontational counselling
   style yielded significantly more client resistance, which predicted worse 1-year outcomes; the more the
   therapist confronted, the more the client drank (r = .65) (Miller, Benefield & Tonigan 1993, J Consult Clin
   Psychol 61:455, PMID 8326047, [doi:10.1037//0022-006x.61.3.455](https://doi.org/10.1037//0022-006x.61.3.455),
   abstract). Sustain talk predicts worse outcomes, and MI-inconsistent moves (confronting, warning, advising
   without permission) raise it (Magill 2014, 2018).
2. **Reactance: a threatened freedom pushes back.** Brehm proposed reactance theory in 1966 (book, not opened;
   date confirmed by Steindl et al. 2015, Z Psychol 223:205, [doi:10.1027/2151-2604/a000222](https://doi.org/10.1027/2151-2604/a000222),
   abstract). Rains 2013 meta-analysis (Hum Commun Res 39:47, [doi:10.1111/j.1468-2958.2012.01443.x](https://doi.org/10.1111/j.1468-2958.2012.01443.x))
   - title only; abstract elided by publisher; not relied on.
3. **Moves:** roll with it (reflect the objection accurately, don't argue); emphasise choice ("it's completely
   your call"); ask permission before advice; offer a menu of options (Elwyn 2012); separate sustain talk (about
   the food) from discord (about the relationship) and repair the latter first (Miller & Rollnick 2013, book,
   not opened). Autonomy support relates to better outcomes (Ng et al. 2012).
4. **Look for the legitimate reason under the pushback** (cost, family, culture, past bad advice; see C5, E2,
   E3, M3). Grace 2008 is a warning that professionals misread such clients.

*Analogy (ours):* pushing a swing door harder only makes it swing back harder; step back and it opens toward you.

---

## 4. Referral triggers for a non-licensed coach

**Scope-of-practice caveat: this list needs legal and clinical review before use.** Rules differ by country
and US state. Relish's earlier workers recorded that `www.mass.gov` regulation pages (268 CMR) and NBHWC scope
pages were walls; that review has not been done. Diya is a coach; nothing here makes her a clinician.

| Trigger | Action | Source |
|---|---|---|
| Two or more "yes" on SCOFF-style questions (making yourself sick when uncomfortably full; worry about losing control over how much you eat; recent loss of more than one stone (6.35 kg) in 3 months; believing yourself fat when others say you're too thin; food dominating your life) | Pause weight or diet goals; refer to GP / eating-disorder service; do not give restriction advice | Morgan, Reid & Lacey 1999, BMJ 319:1467, PMID 10582927, [doi:10.1136/bmj.319.7223.1467](https://doi.org/10.1136/bmj.319.7223.1467). **Title only read; full text not served by PMC or Europe PMC. Question wording and the 2+ threshold are from secondary memory: UNRESOLVED until read in the paper.** |
| Purging, laxative or diuretic misuse, or very restrictive eating | Same as above, promptly | Clinical consensus; no source fetched here |
| Night eating with distress (≥25% of intake after evening meal and/or waking to eat ≥2×/week, ≥3 months) | Refer to GP; coach does not diagnose | Allison et al. 2010 (abstract) |
| Pregnancy, trying to conceive, or breastfeeding | Coaching only alongside the midwife/obstetric team; no energy restriction advice | No source fetched here; standard caution |
| Diabetes on insulin, sulfonylureas or SGLT2 inhibitors, or blood-pressure medicines, and planning a real diet change (especially lower-carb) or a fast | Before the change, the client speaks to their prescriber; the coach never advises on doses | Cucuzzella, Riley & Isaacs 2021, Front Nutr 8:688540, PMID 34434951, [doi:10.3389/fnut.2021.688540](https://doi.org/10.3389/fnut.2021.688540) (abstract: insulin, sulfonylureas, SGLT2 inhibitors, BP drugs and diuretics need the most immediate adjustment to avoid hypoglycaemia and hypotension). Caveat: a consensus/review by advocates of low-carb diets; cited for the safety point only. Fasting: Hassanein 2017 |
| Unexplained weight loss, blood in stool, difficulty swallowing, persistent vomiting, chest pain, fainting | Urgent medical review | No source fetched here; standard red flags |
| Talk of self-harm or suicide | Follow the crisis protocol (Relish `src/content/safety.json`); give crisis line; do not continue coaching that session | Relish safety content; no source fetched here |
| Food insecurity (either Hunger Vital Sign item positive) | Signpost food support; adapt plan to budget | Hager et al. 2010 (abstract) |
| Child or adolescent client | Family and clinician involvement; no weight talk | Berge et al. 2013 informs "no weight talk"; age policy is a Relish decision |
| Kidney disease, coeliac disease, food allergy, or any condition needing a prescribed diet | Refer to a registered dietitian / clinician; coach supports, does not prescribe | Scope principle; no source fetched here |

---

## 5. Audit of negative claims in this file

| Claim | Measure | What it would miss | Status |
|---|---|---|---|
| No trial showing pre-visit planning improves client outcomes | PubMed "pre-visit planning primary care" (31 hits; 6 titles looked at) | Trials under other names (previsit, chart prep, huddle) | "Not found by this search" |
| No study of shared kitchens | No dedicated search run | Everything | "Not found"; weak; search not run |
| No festival-weight study for Diwali/Eid | No dedicated search run | Everything | "Not found"; weak |
| No eating-specific desk-snacking trial | No dedicated search run | Everything | "Not found"; weak |

## 6. Sources by read status

- **Abstract read (40):** Mauksch 2008, Jansink 2010, Kinnersley 2007, Whitlock 2002, Elwyn 2012, Rubak 2005, Miller & Rose 2009, Moyers 2009, Magill 2014, Magill 2018, Miller Benefield Tonigan 1993, Gollwitzer & Sheeran 2006 (via Semantic Scholar), Adriaanse 2011, Lally 2010 (via Crossref), Wood & Neal 2007, Mastellos 2014, Schillinger 2003, Ha Dinh 2016, Berkman 2011, Casarett 2010, Ng 2012, Steindl 2015, Byrne 2004, Palascha 2015, Marshall 2024, Kuijer & Boyce 2014, Larimer 1999, Evers 2010, Lawton 2008, Grace 2008, Ruddock 2019, Yanovski 2000, Racette 2008, Berge 2013, Lowden 2010, Ducrot 2017, Hassanein 2017, Hager 2010, Allison 2010, Cucuzzella 2021.
- **Title/record only:** Sinsky 2015, Gardner 2012, Prochaska & DiClemente 1983, West 2005, Rains 2013, Morgan 1999 (SCOFF).
- **Books, not opened:** Brehm 1966; Rollnick, Miller & Butler 2008; Miller & Rollnick 2013.
- **Also found, not used:** Oh et al. 2021 and 2023 teach-back readmission meta-analyses (heart failure discharge; not relevant to coaching).
