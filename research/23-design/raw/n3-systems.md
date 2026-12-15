# N3. Cockpits, streets, calm tools, two languages, sensitive eyes, many doors

Research unit N3 (forced-novelty cycle), written 2026-12-15. It leaves out what W1 to W3 cover (multimedia learning, dark patterns,
infinite scroll, streaks, gamification, app teardowns). The headline choice-overload result is already in
`research/21-landing/raw/onboarding-psychology.md`; section 6 only adds what that file lacks.

## How to read this file

**Read tags.** FULL = I had the whole text and read the passages I rely on (methods and results), not every page. ABSTRACT = abstract
only. SUMMARY = someone else's description (a later review, a search digest). NOT READ = not opened; no number is taken from it.

**Confidence labels on ideas.** Strong = several controlled studies in a similar situation. Moderate = controlled evidence, different
situation. Weak = one small study or field observation. INFERRED = my reasoning; nobody has tested it.

**Statistics words.**
- *Randomised trial*: chance decides who gets which version, so the groups should differ only in that.
- *Stepped-wedge trial*: every unit gets the change, but the order is random; units still waiting act as the comparison.
- *Before-and-after study*: no separate comparison group, so anything else that changed at the time can take the credit.
- *Odds ratio (OR)*: odds in one group divided by odds in the other; 1 means no difference. *Relative risk (RR)*: the same with risks.
- *95% confidence interval (CI)*: the range of true values the data fit. For an OR or RR, a range that includes 1 means "no
  effect" is not ruled out.
- *n*: number of people (or items) studied. *p*: how often chance alone would give a gap this large; small means unlikely.

**The limit on everything here.** Nobody in these studies was browsing a food library for pleasure. These are ideas to test, not proof.

---

## 1. Checklists in aviation and surgery

**Answer.** Good checklists are short groups that match the order of real work, start when the person is free, put the vital item
first, and end with an explicit "complete". The controlled evidence is strong when the list is used in the moment (a simulated
crisis) and mixed when a whole health system is told to adopt one: the same 19-item idea gave large gains in some places and none
in others. The list is not the active ingredient on its own; how it is taken up matters.

**Mechanism.** A list moves the job of remembering from your head to the page. Interruptions break it because your place in the list
is held in short-term memory, which the interruption overwrites. Grouping helps because you then hold "which group", not "which of
76 lines". That is also why Degani and Wiener want the vital item first: the chance of reaching an item falls with each minute in
which something can interrupt.

| Claim | Number | n | Source | Read | What it does not show |
|---|---|---|---|---|---|
| Long single lists get items skipped; split them into groups tied to one system, and separate the groups visually | Some aircraft had up to 76 items before engine start | 42 crews observed from the cockpit spare seat, plus interviews | [Degani & Wiener, NASA report 177549](https://ntrs.nasa.gov/citations/19910017830) | FULL (sections 5 to 7, Appendix A) | Field observation and expert guidelines. They did not test grouped against ungrouped |
| **Write the completion call as the last item**, so people can "move mentally from the checklist to other activities" | Guideline 6 | As above | Same | FULL | Reasoned, not measured |
| Vital items go first, even if that breaks the natural order | Guideline 10 | As above | Same | FULL | Same |
| Crews were told to say "hold" when interrupted, and very rarely did | No count given | Interviews | Same | FULL | People will not mark their own place; the page must do it |
| Crisis checklists in a simulated operating room cut missed life-saving steps | 6% missed with the list, 23% from memory; adjusted RR 0.28 (95% CI 0.18 to 0.42) | 17 teams, 106 scenarios, randomised | [Arriaga 2013](https://doi.org/10.1056/NEJMsa1204720) | ABSTRACT | Simulation, with the list in hand at the moment of need. No patients |
| World Health Organization 19-item surgical list: fewer deaths and complications | Deaths 1.5% to 0.8%; complications 11.0% to 7.0% | 3,733 before, 3,955 after; 8 hospitals | [Haynes 2009](https://doi.org/10.1056/NEJMsa0810119) | ABSTRACT | Before-and-after, no separate comparison group |
| Stepped-wedge randomised trial: fewer complications | 19.9% to 11.5%; deaths 1.6% to 1.0%, not significant overall | 2,212 vs 2,263 procedures; 2 hospitals | [Haugen 2015](https://doi.org/10.1097/SLA.0000000000000716) | ABSTRACT | Only 5 clusters in 2 hospitals |
| **Ontario: required everywhere, no significant gain** | Death OR 0.91 (95% CI 0.80 to 1.03); complications OR 0.97 (0.90 to 1.03) | 101 hospitals; 109,341 and 106,370 procedures | [Urbach 2014](https://doi.org/10.1056/NEJMsa1308261) | ABSTRACT | Three-month windows; whether the list was really used is not in the abstract |
| Michigan checklist-based programme: no gain against comparison hospitals | 30-day death RR 1.03 (95% CI 0.97 to 1.10) | 95 hospitals vs 950; 1,002,241 patients | [Reames 2015](https://doi.org/10.1097/MLR.0000000000000277) | ABSTRACT | A bundle, not the World Health Organization list alone |
| South Carolina: hospitals that **chose** to finish the programme improved against the rest | 22% gap in death trend | 14 hospitals vs 44 | [Haynes 2017](https://doi.org/10.1097/SLA.0000000000002249) | ABSTRACT | Volunteers may have been improving anyway |
| Scotland: fall in deaths linked to the list | 36.6% relative fall (95% CI 17.9 to 55.2) | 6,839,736 surgical admissions | [Ramsay 2020](https://doi.org/10.1002/bjs.11151) | ABSTRACT | Part of a wider national safety programme |
| A tick is not the deed | 16% of ticked items had not been done; another 5% were inaccurate | 98 child trauma cases, 32 tasks | [Kulp 2020](https://doi.org/10.1145/3313831.3376853) | FULL | One centre, emergency setting |

**One idea for Relish: the "complete" call.** End every article, recipe and plan with one fixed line that says the thing is finished
and needs nothing more: "That's all of it. One thing to try: soak the dal tonight." Related reading sits below, closed. Put the one
thing worth keeping first as well as last. On cooking pages, split steps at natural waits (while the onions brown), and let the page
keep the reader's place.
- **Confidence:** INFERRED for reading; Weak for the principle (expert guideline from field observation).
- **Test:** same article with and without the closing line, related links closed in both. Ask one question at the end, "Did you get what
  you came for?" (yes / partly / no), and compare the share of yes. Do not score it on extra page views: a good ending may lower them.
- **Do not** count ticks as behaviour (Kulp), and do not make a checklist compulsory (Ontario against South Carolina is at least
  consistent with willing use mattering; it does not prove it).

## 2. Wayfinding and street design

**Answer.** A tangled layout hurts more than signs can repair. But the number of paths at a junction is a poor measure of difficulty by
itself: clear instructions can make a six-way junction easier than a four-way one. Signs and distinctive landmarks at decision points
reduce errors, though they may not make people faster on harder routes. I found no controlled study of what makes a place feel "safe
to wander".

**Mechanism.** At each junction you match what you see to a picture in your head. Landmarks make that match quick because each place
looks like nowhere else. Similar corridors (or identical cards) make every junction look alike, so you must count turns, which memory
does badly.

| Claim | Number | n | Source | Read | What it does not show |
|---|---|---|---|---|---|
| More complex floor plans mean worse wayfinding. Picture signs gave the fastest travel, **word signs the fewest errors**. Signs in the most complex plans did no better than no signs in the simplest | 5 plans by 3 sign types | Not seen | [O'Neill 1991](https://doi.org/10.1177/0013916591235002) | SUMMARY (search digest of the abstract) | Buildings, not screens. Sample and effect sizes not seen |
| Counting branches alone predicts difficulty less well than adding the person, the instructions and the surroundings; a 6-way junction can be easier than a 4-way one | Not seen | Outdoor study | [Giannopoulos 2014](https://doi.org/10.1007/978-3-319-11593-1_15) | SUMMARY (the publisher's site is a wall) | No threshold for "too many" |
| Distinctive cues and signs at key points reduced errors; adding memory training reduced them further. Speed improved only on the simple route, and people did not roam more widely | Effect sizes not in abstract | 15 care communities, randomised; followed 12 months | [Davis 2025](https://doi.org/10.1093/geront/gnaf052) | ABSTRACT | Older residents, some with memory loss |
| On maps, reference pictures taken **from the angle you arrive at** beat a plain picture of the building front | Not in abstract | 25 students, desktop virtual reality | [Iftikhar 2023](https://doi.org/10.1177/19375867221134590) | ABSTRACT | Small, simulated |
| London's street-sign pilot is widely quoted as saving 16% of journey time | 16% | Not found | Designer and supplier pages, via search | SUMMARY, **do not quote** | The original evaluation was not found |
| Lynch, *The Image of the City*: paths, edges, districts, nodes, landmarks | None taken | - | - | NOT READ | Theory. Use it as vocabulary, not evidence |

**One idea for Relish: signpost in words, landmark in pictures.** Give each of the main sections one large landmark picture that appears
nowhere else and stays at the top of every page inside that section, with a plain-word sign beside it ("You are in: Cooking"). A link
card shows the picture the reader will actually land on, the arrival-angle result.
- **Confidence:** Moderate for word signs and distinctive cues; INFERRED for screens.
- **Test:** land 10 to 15 people deep inside the site from a search link. Ask "Where are you, and how would you get to recipes?" Score
  wrong taps and time, with and without the landmark and sign.

## 3. Calm technology and slow design

**Answer.** Calm technology is mostly an argument, not a finding. The idea is that information should wait at the edge of attention
until wanted. The few controlled tests I could open disagree: one background display carried information at no measurable cost, while
tickers and gauges at the edge of the screen slowed the main task. The best real-life evidence is about timing: grouped notifications
helped, and silence did not.

**Mechanism.** The edge of your vision is tuned to change and movement. A slow change of colour does not trigger a look; a moving
ticker does. So "peripheral" is calm only if it is still or changes very slowly.

| Claim | Number | n | Source | Read | What it does not show |
|---|---|---|---|---|---|
| A slowly changing background told people time and temperature while they did a demanding double task, without hurting it | Recall 97.6% to 100% | 7 | [Levin 2008, thesis](https://uwspace.uwaterloo.ca/handle/10012/4065) | FULL (chapters 4 to 5) | Seven people, taught beforehand what the background meant. The author also says the field offers little evidence for its own claim |
| Moving or changing displays at the screen edge slowed browsing; words or graphics made no difference | p = 0.0005 to 0.0185 against no display | 29 in 4 groups | [Somervell 2001](https://people.cs.vt.edu/mccricks/papers/jsomerve-acmse01.pdf) | FULL | Small. It contradicts an earlier study with the same task, as the authors say. People had to monitor the displays |
| Phone notifications in three batches a day: more attentive and in control, less stress. **None at all: few benefits, more anxiety** | Effect sizes not seen | 237, randomised | [Fitz 2019](https://doi.org/10.1016/j.chb.2019.07.016) | SUMMARY ([university page digest](https://scholars.duke.edu/publication/1402953)) | Self-reported. Phones, not a website |
| A box that printed an old photo at random 4 or 5 times a month: excitement, then a demand for a "print now" button, then acceptance after 4 to 7 months | 3 homes, 14 months | 3 households | [Odom, Photobox chapter](https://summit.sfu.ca/_flysystem/fedora/2024-11/Odom_Longitidinal_BookChapter.pdf) | FULL (Photobox sections) | No comparison group; tiny |
| Weiser and Seely Brown's calm-technology essays | None taken | - | - | NOT READ | An argument, by later authors' accounts |

**Search result, stated narrowly:** no controlled trial showing that a calm or slow *website* improves learning or well-being was
found by these searches. That is not proof that none exists; human-computer interaction papers sit largely in libraries I did not open.

**One idea for Relish: a predictable rhythm, chosen by the reader.** Offer the letter as "Sundays" or "first of the month" and say
so at sign-up, with no "we miss you" messages. On the page, anything at the edge (wind in the garden, music, corner characters) stays
still while the reader is reading, and moves only when touched.
- **Confidence:** Moderate for batching; Weak for stillness at the edge.
- **Test:** let new subscribers choose a rhythm, then compare unsubscribes and the answer to "Right amount?" between rhythms. People
  choose for themselves, so treat this as a signal and not proof.

## 4. Low literacy, second languages and South Asian readers

**Answer.** Plain words help a little; pictures plus words usually help more than either alone; translation helps some people and
puts off others. The strongest single result is a London trial: a form with Bengali printed line by line beside the English raised
correct understanding of the key point from 35% to 60%. But most Hindi-speaking mothers interviewed in Sydney found printed
Hindi **harder** than simple English. Cultural tailoring improves knowledge and reported habits more reliably than it improves blood
tests.

**Mechanism.** Speaking a language and reading its script are separate skills, learned in different places. Someone schooled in English
may dream in Hindi and still sound out Devanagari (the script Hindi is printed in) letter by letter, which uses up the memory needed for
the meaning. Line-by-line pairing avoids the all-or-nothing choice: you read the line you find easy and borrow the other for one
hard word.

| Claim | Number | n | Source | Read | What it does not show |
|---|---|---|---|---|---|
| **Line-by-line English and Bengali consent form beat English only** on the key point | 27/45 (60.0%) vs 16/46 (34.8%); adjusted OR 3.73 (95% CI 1.38 to 10.14) | 91, randomised | [Hibbs 2026](https://doi.org/10.1007/s00520-026-10464-w) | FULL | Healthy volunteers acting as patients, with an interpreter present. People who prefer Bengali or Sylheti (a close relative, mostly spoken) and can read Bengali. The overall score gap was not significant after adjustment |
| **An "easy read" booklet, even translated, mostly failed to deliver its main point** | 19/121 (15.7%) understood what the treatment was for; same for human and machine translation | 121, randomised | Same | FULL | No English-only arm for the booklet |
| Machine translation into Bengali changed meanings | 11 critical errors vs 1 for the professional; scored 51/100 (fail) vs 73/100 | 1 booklet | Same | FULL | One tool (Google Translate), one language |
| Hindi-speaking mothers turned away from Hindi leaflets and preferred **simplified English** with pictures; first-time mothers wanted more detail, experienced mothers less | Theme, not a count | 19, interviews | [Hindi leaflets, Sydney 2021](https://pmc.ncbi.nlm.nih.gov/articles/PMC7825597/) | FULL | Preference, not measured understanding; migrants in one city |
| Plain-language rewriting gives a modest gain | 55% to 63% correct | 951, online, randomised | [Ancker 2018](https://doi.org/10.4338/ACI-2017-06-RA-0111) | ABSTRACT | English medicine instructions. People still missed 41% of questions |
| Pictures with words beat either alone for giving liquid medicine | 5 studies | 962 | [Chan 2016 review](https://doi.org/10.1111/jcpt.12272) | ABSTRACT | Mixed by literacy level; study quality varied |
| Pictograms mostly helped understanding, but too varied to conclude; whether the picture fits the reader's culture may decide | 8 randomised studies | - | [Ferreira-Alfaya 2024 review](https://doi.org/10.1016/j.sapharm.2023.11.007) | ABSTRACT | Medicine packs |
| Punjabi and Chinese asthma patients: best gains in the group that saw both an expert video and a community video | No figures in abstract | 92, randomised | [Poureslami 2012](https://doi.org/10.3109/02770903.2012.682125) | ABSTRACT | Small; every group improved |
| Language changes judgement, not only understanding: illnesses seemed less severe in English than in the mother tongue | 55.9 vs 60.7 on the rating scale, p = 0.005 | 160 Chinese-English bilinguals, randomised | [Hayakawa 2023](https://doi.org/10.1177/13670069211022851) | FULL | Chinese, not South Asian; understanding was not checked |
| Advertising to bilingual people in India: language changed persuasion for multinational brands, not local ones; Hindi read as belonging, English as sophistication | None seen | Not seen | [Krishna & Ahluwalia 2008](https://doi.org/10.1086/592130) | SUMMARY (index page and press digests) | Advertising. Does not measure understanding |
| Culturally suited diabetes teaching improves knowledge and blood sugar | Knowledge +0.4 to 0.5 standard deviations; long-term blood sugar marker (HbA1c) -0.5 points at 6 months, -0.2 at 12 | 33 trials, 7,453 people | [Attridge, Cochrane 2014](https://doi.org/10.1002/14651858.CD006424.pub3) | ABSTRACT | Compared with usual care, so "tailored" and "more attention" are mixed |
| **A large US trial of a culturally adapted lifestyle course for South Asians found no gain over written material on any risk marker**, but better reported diet, activity and confidence | Weight -0.07 kg (95% CI -0.55 to 0.42); HbA1c -0.07 (-0.20 to 0.07) | 549, randomised, 12 months | [SAHELI 2024](https://doi.org/10.1001/jamacardio.2024.2526) | ABSTRACT | The comparison group also got monthly material, so it is not "tailoring against nothing" |
| Its pilot had looked better | Weight -1.5 kg, HbA1c -0.43 at 6 months | 63, randomised | [SAHELI pilot 2016](https://doi.org/10.1186/s12889-015-2401-2) | ABSTRACT | Small and short; the larger trial did not repeat it |
| Review of diabetes teaching tailored for migrant South Asians: most did not lower HbA1c; warns against treating South Asians as one group | 4 studies, 75% not effective | - | [Navodia 2020](https://doi.org/10.1016/j.jcjd.2019.04.010) | ABSTRACT | Four studies |

**Gap.** No trial was found, by these searches, of mixed Hindi-English (or Tamil-English, Bengali-English) health text, nor of Hindi
written in Roman letters, against plain English.

**One idea for Relish: one line in your language, spoken as well as printed.** Keep articles in simple English. Give each article's
**single key line** a pair directly beneath it in Hindi, Tamil, Bengali and so on, chosen once, with a small play button so it can be
heard in a real voice. Use home names for foods throughout (toor dal, ragi, methi). A fluent person writes each line; never
unchecked machine translation.
- **Confidence:** Moderate for the paired line (one good trial, medical setting); Weak for audio (reasoned from the Sydney interviews).
- **Test:** a small randomised check with bilingual parents or grandparents: the same article with English only, or with a paired key line.
  One question, "In your own words, what should you do?" Score right or wrong. The trial above saw a 25-point gap with 91 people;
  expect less here, because most Relish readers read English well.
- **Also worth copying:** test the main point of our own easy version. Easy reading level did not mean the point got through.

## 5. Attention and sensory differences, and our animated intros

**Answer.** Motion is a real physical problem for some readers, not a matter of taste. In a 2026 study, people with vestibular
migraine (migraine that brings dizziness) reported symptoms on 72% of motion-video ratings, against 14% for healthy people. In
another group of such patients, half to four fifths named **scrolling itself** as a trigger. For autistic readers the evidence is
small: unrelated animation did not clearly slow them but felt roughly twice as demanding. For attention-deficit/hyperactivity disorder
(ADHD), the useful clue is control of pace, not a special layout.

**Mechanism.** Balance is worked out by comparing the eyes with the motion sensors in the inner ear. When a large part of the view
slides and the inner ear reports "still", the two disagree. Most brains discount the eyes; in vestibular migraine that discounting
seems to fail, giving dizziness or nausea. So size and travel matter more than mere movement: a big sliding or zooming scene is worse
than a small wobble in one place. (That ranking is INFERRED from the mechanism; I found no test of web animations by size.)

| Claim | Number | n | Source | Read | What it does not show |
|---|---|---|---|---|---|
| Motion videos set off headache, dizziness, nausea or fogginess far more in vestibular migraine | 71.9% vs 13.7% of ratings with any symptom | 17 patients, 19 healthy; 20 videos | [Bourdillon 2026](https://doi.org/10.1097/MAO.0000000000004948) | ABSTRACT | Videos, not web pages; small. **Healthy people were not at zero** |
| Scrolling on a screen named as a trigger | 78.8% in chronic, 47.6% in episodic vestibular migraine | 54 patients | [Chae 2022](https://doi.org/10.3233/VES-210117) | ABSTRACT | Self-report at one clinic; does not give a rate for the public |
| After watching motion, such patients sense their own movement less accurately than healthy people or other migraine patients | Direction only in abstract | Not in abstract | [Bednarczuk 2019](https://doi.org/10.1093/brain/awy355) | ABSTRACT | Laboratory, full field of view |
| A hotel site with layered scrolling (parallax) was rated more fun and more professional, with no better overall experience; 2 people on it felt motion sick | 2 of 43 | 86 in 2 groups | [Frederick, Purdue thesis](https://docs.lib.purdue.edu/cgttheses/27/) and 2015 paper | SUMMARY (search digest; both full copies failed to open) | Too few to estimate a rate. Unselected students, not patients |
| More screen time goes with more migraine or headache | OR 1.60 (95% CI 1.38 to 1.86) | 10 studies, 11,218 | [Gowda 2026 review](https://doi.org/10.1007/s00415-026-14062-y) | ABSTRACT | Association only; signs of small-study bias; not about motion |
| Discomfort from still pictures is predictable: too much contrast at a stripe width of about 3 cycles per degree (roughly, stripes 1 mm wide at phone distance, 35 cm; my conversion) | Pattern held across studies | Several small studies | [Fernandez & Wilkins 2008](https://doi.org/10.1068/p5814) | FULL (introduction and first study) | Rated discomfort in art and photographs, not migraine attacks |
| Unrelated animation on a search task: little difference in time or success, but more effort and irritation for autistic users | Mental demand 40.3 vs 16.1 to 23.1 in the other groups; irritation 37.9 vs 11.2 without animation | 12 autistic, 26 non-autistic | [Uitdenbogerd 2022](https://arxiv.org/abs/2211.11993) | FULL | Authors say the sample is too small for statistics. A spinning logo, not a themed intro |
| In the same project, choosing from a list took longer with animation | 115.4 vs 74.1 seconds | 37 | Same | FULL | Descriptive, no test reported; groups mixed |
| Students with ADHD paused and replayed lesson videos more | No size in abstract | 484 vs 484 matched | [Hassner 2014](https://doi.org/10.1177/1087054712443703) | ABSTRACT | Shows what they do, not that it helps |
| Line spacing, and screen or paper, interact with attention in reading | Direction **not stated** in the abstract | Teenagers with and without ADHD | [Stern & Shalev 2013](https://doi.org/10.1016/j.ridd.2012.08.021) | ABSTRACT | Cannot support "wide spacing helps ADHD" |

**What accommodation was measured to help?** Not found by these searches: any trial of the reduced-motion setting, or of a pause
button, on symptoms. The case for both rests on mechanism and triggers.

**What we have.** Many Relish style files already respect the device's reduced-motion setting (a text search of `src` on
2026-12-15; I did not check each intro). That protects only people who know the setting exists.

**One idea for Relish: a "Still" switch everyone can see, and a way to read without scrolling.**
1. A one-tap "Still" control beside the music switch. It freezes intros on their last frame, remembers the choice, and follows the
   device setting by default.
2. Intros play in a small fixed area, never full-screen sliding or zooming, and never start again on a return visit.
3. A "Next" button that swaps one screen of text for another with no sliding, for those whom scrolling itself upsets.
- **Confidence:** Moderate that motion harms this group; INFERRED that the switch helps; Weak that our intros are strong enough to matter.
- **Test:** ask 5 to 8 people who get migraine or motion sickness to open three intros, rating dizziness, nausea and headache from 0 to 4
  after each, in moving and still versions, in mixed order; stop at the first 2. One clear bad reaction is enough to change an intro.
  Also count how many ordinary visitors choose Still: a high share says the intros are not loved.

## 6. Choice overload and a home page with many doors

**Answer.** The two meta-analyses (studies that pool studies) do not really contradict each other. Averaged over everything, the effect
of more options is about zero (Scheibehenne 2010). Sorted by situation, more options hurt when the options are hard to compare, the
person does not know what they like, and wants to be done quickly (Chernev 2015). The part our earlier file missed: choosing
**which collection to enter** is a different and easier task than choosing **one item** within it, and large collections then attract.
So the door count on the home page is probably not the danger; the wall of similar cards behind a door is.

**Mechanism.** Picking one item means giving up all the others, and each comparison costs effort. Picking a section gives up nothing: you
can come back. Category signs also do some comparing for you, since they tell a newcomer what kinds of thing exist.

| Claim | Number | n | Source | Read | What it does not show |
|---|---|---|---|---|---|
| Average effect near zero, with large variation | "Virtually zero" | 63 conditions, 50 experiments, 5,036 people | [Scheibehenne 2010](https://doi.org/10.1086/651235) | ABSTRACT | No set of conditions was found that reliably produces overload |
| Overload is real once four conditions are counted: complex options, hard task, unsure taste, wish to minimise effort | Sizes not in abstract | 99 observations, 7,202 people | [Chernev 2015](https://doi.org/10.1016/j.jcps.2014.08.002) | ABSTRACT | Mostly product choices. Not web navigation |
| **Choosing a collection: overload less likely, people prefer larger ones. Choosing an item: more difficulty, people prefer smaller ones** | None given | - | [Misuraca 2024 review](https://doi.org/10.3389/fpsyg.2024.1290359), citing Chernev 2006 and 2015 | FULL for the review; the 2006 study NOT READ | Second-hand |
| Seeing a small set first and a larger one later gives less overload and more satisfaction than the reverse | None given | - | Same review, citing Levav 2010 | FULL review; original NOT READ | Second-hand |
| The mere presence of categories raises satisfaction for newcomers, even when the labels carry no information; weaker for people who know the field | Not seen | Not seen | [Mogilner 2008](https://doi.org/10.1086/588698) | SUMMARY (index page digest) | Magazines and coffee. A reason to have groups, not to have empty labels |

(The 2024 review also leans on a paper by an author on our do-not-cite list for its grouping claim. I did not use that claim.)

**One idea for Relish: many doors, three things behind each.** Keep the home page's doors, grouped under a few plain signs. Behind each
door show **three** articles first, chosen to be unlike each other (one quick, one to cook, one to understand), then an honest "all 41",
then the full list. The order small then large is the part with support. Add one "Just pick for me" door for people who want to be done.
- **Confidence:** Moderate that the wall of similar items matters more than the door count; Weak on the number three (a design guess).
- **Test:** show a section page as 3-then-all against all-at-once. Measure the share who open something within a minute, and the "Did
  you get what you came for?" answer. Change the number of doors in a separate test, so the two effects do not mix.

---

## The two ideas nobody else would have brought

1. **The "complete" call, from the cockpit.** The other units ask how to stop pulling people onward. Aviation adds a positive act: the
   last line exists to release the crew's minds. Relish can make "you're done" a designed moment, the same in every article, and judge
   it by satisfaction and not by clicks. INFERRED for reading; cheap and reversible.
2. **Print simple English, speak the mother tongue, pair only the key line.** The usual answer is a language switch that translates the
   whole page. The Sydney interviews suggest printed Hindi can be harder for Hindi speakers than plain English; the London trial
   says that a pair of lines at the key point works and that a whole translated booklet mostly did not land. One line in a
   grandmother's voice is cheaper than 302 translated articles, and may do more.

**A pattern joining them (INFERRED, my reading).** The help that worked tended to sit at a *decision point* (a junction, a crisis step,
the key sentence), not spread evenly over everything. No study here compared the two placements directly.

## What is unsettled

- Whether our animated intros bother anyone. Nothing found tests short decorative web intros on sensitive readers.
- Whether mixed-language or Roman-letter Hindi helps or slows reading. No trial found.
- Why the surgical checklist worked in some systems and not in others. Willing use is the popular reading; I saw no proof here.
- The size and direction of the spacing result for ADHD (Stern & Shalev): full text needed.
- Fitz 2019, O'Neill 1991, Giannopoulos 2014, Krishna 2008 and Mogilner 2008 were read only as digests. Read before quoting publicly.

## Searches run

**PubMed and NCBI E-utilities (about 45 queries).** Useful: surgical checklists; Haynes in South Carolina; Michigan and Scotland; South
Asian tailored lifestyle trials; pictograms and literacy; Punjabi/Hindi ethnic-minority education; Cochrane ethnic-minority diabetes;
vestibular migraine and scrolling; visually induced symptoms against controls; uncomfortable images; ADHD video viewing; Stern and
Shalev; wayfinding experiments; plain-language trials; foreign-language effect; "choice overload" in the title.
**Empty or useless:** Romanised Hindi reading (0, twice); autism web-page visual complexity (0); code-switching health information (1,
off topic); notification batching (0; found by web search); vestibular migraine with digital screen (0); cybersickness with scrolling
in the title (0); photosensitive animated images (0); autism easy-read images (0); surface and deep cultural tailoring (0); map
complexity and wayfinding (0); "prefers reduced motion" (1,515 hits, all about limbs).
**Europe PMC (about 25 queries).** Useful for the Kulp, Davis and Hibbs records and the Sydney full text; repeated 503 errors and timeouts.
"Calm technology" returned 12,872 hits about calming patients.
**OpenAlex.** Two DOI (permanent article link) lookups worked; keyword search refused (429, too many requests), not retried.
**Web search (12).** Degani and Wiener; categorisation effect; O'Neill; Hindi-English advertising; calm technology; notification
batching; animation and autism; decision points; Giannopoulos; Romanised Hindi; parallax sickness; Legible London; bilingual leaflets;
slow technology.

## Walls and stops (one try each)

| Host | What happened |
|---|---|
| `core.ac.uk` (file downloads) | 403 on three files asked for in one go, including Mogilner 2008; not retried |
| `academiccommons.columbia.edu` | robots file bars Claude's crawler; nothing fetched |
| `discovery.ucl.ac.uk` | robots file bars ClaudeBot. One thesis (Conroy Dalton, junction angles) was downloaded in the same command that fetched the robots file, **before I saw the bar. It was not opened or read, and nothing from it is used.** The copy sits in the session scratch folder |
| `link.springer.com`, `sagepub.com`, the *Journal of Consumer Research* site | Known walls or paywalls; not attempted |
| `escholarship.org` | Answered 202 with no robots file (looks like a check page); stopped |
| `preprints.org` | 403 |
| `docs.lib.purdue.edu` | Abstract page opens; thesis file 403 |
| `uxpajournal.org` | The Frederick 2015 file is 404; the article address goes to the journal front page |
| `edoc.unibas.ch`, `hsi.arc.nasa.gov`, `wlv.openrepository.com` | No connection; not a policy bar. So Scheibehenne stayed ABSTRACT |
| Author copy of Fitz 2019 on a personal site | Not opened: the publisher (Elsevier) bars AI reading, and a bar follows the publisher |

No page text addressed to an AI agent was noticed in what was read.
