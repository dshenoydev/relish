# Forced-novelty pass: what seven other fields know about first visits

Written 2026-12-13 by a research worker for the Relish landing flow (`relish-og/src/start/StartFlow.jsx`).
Reading time: about 20 minutes (bite).

The first pass (`onboarding-psychology.md`) covered choice overload, progressive disclosure, self-determination
theory, motivational interviewing, curiosity and pretesting, goal-gradient and progress bars, peak-end,
implementation intentions, age and attention, weight stigma, time-to-value and survey length. None of that is
repeated here. This pass goes into seven fields that pass did not touch: video-game tutorials, museums,
restaurants, clinical intake, picture books and comics, South-Asian and culinary-medicine nutrition programmes,
and dark-pattern research.

## How this was checked (read this first)

- **Every DOI below was resolved** through Crossref (`api.crossref.org`, the registry where publishers record a
  paper's identity), PubMed (the US National Library of Medicine index), OpenAlex or Semantic Scholar (two open
  indexes of papers). Resolving proves the paper exists and has that title. It does NOT prove the paper says what
  I say it says, so each entry also states **what I actually read**:
  - **ABSTRACT** = I read the abstract returned by the index, not the paper.
  - **TITLE** = only the title and authors could be retrieved (the publisher hides the abstract); any claim about
    content is marked as from memory and UNVERIFIED.
  - **BOOK** = existence checked in Open Library (a public book catalogue); content not read in this pass.
- **Practitioner opinion** (designers, chefs, critics) is labelled as such. It is not research.
- Walls met: OpenAlex hit its free daily budget mid-run (two abstracts were then taken from elsewhere or marked
  TITLE). The arXiv PDF of Mathur et al. downloaded but this box could not extract its text in two minutes, so I
  stopped that job; the abstract was read instead. No barred host from `source-channels.md` was touched.
- `StartFlow.jsx` was **being edited by another session while I read it** (a `check` step, a `care` note, `lapse`
  and `referral` lines appeared between my two reads). The dark-pattern checklist judges the version on disk at
  about 19:20 local time on 2026-12-13.
- Not cited, by rule: Wansink, Tian 2018, Storhaug 2017.

Step names used throughout (from the code): **fire** (emotional opening), **contrast** (the fight-vs-home slider,
2-minute version only), **why** (reason), **check** (a safety question some reasons have), **hard** (the hard
part), **guess** (guess-first question, 2-minute only), **aha** (real article excerpt), **end** (one next step,
2-minute only), plus **skins** (calm / playful) and **guide** (Mango, the voxel mango in the playful skin).

---

## 1. Video-game tutorials: teach by doing, and only when the game is hard

**The move.** Games learned long ago that a wall of instructions before play loses people. The craft answer is
"show, don't tell": the first level is built so that the only thing you can do is the thing you need to learn.
The research answer is sharper and less flattering: tutorials help only when the game is complex.

**Evidence.**
- Andersen, O'Rourke, Liu, Snider et al. 2012, "The impact of tutorials on games of varying complexity", CHI
  (the main human-computer-interaction conference). DOI [10.1145/2207676.2207687](https://doi.org/10.1145/2207676.2207687).
  **ABSTRACT.** Eight tutorial designs were tested in three games on over 45,000 players. Tutorials raised play
  time by up to 29% in the most complex game and **did not significantly improve engagement in the two simpler
  games**. The authors' conclusion: tutorials may not be worth it where the mechanics "can be discovered through
  experimentation". Strength: large field experiment, but games, not health sites.
- Cheung, Zimmermann, Nagappan 2014, "The first hour experience: how the initial play can engage (or lose) new
  players", CHI PLAY. DOI [10.1145/2658537.2658540](https://doi.org/10.1145/2658537.2658540). **TITLE only**
  (publisher hides the abstract). Pointer for a later read; no claim rests on it.
- "World 1-1 of Super Mario Bros. teaches jumping with no text" is **practitioner lore**, repeated in many design
  talks; not fetched or verified here.

**Why it works, at the level of the operation.** A tutorial costs attention up front and pays back only if the
player would otherwise fail. In a simple system, trying is cheaper than reading, and the try itself is the
lesson. Our flow is a simple system: tap one of six buttons, drag one slider.

**Concrete change.**
- **guide / contrast:** delete instructions that explain a mechanic the screen already shows. Mango's "Slide me.
  Notice which side feels familiar." can become just "Which side feels familiar?" and the slider thumb can
  animate a short wiggle on arrival so the hand learns it without the words.
- **guess:** already "show don't tell" (you guess, then learn). Keep it free of preface text.
- Do NOT add a "how this works" screen before **fire**. Andersen predicts zero gain for a flow this simple.

**Same principle elsewhere:** good lab protocols put the hazardous step's warning AT the step, not in a
preamble nobody rereads.

---

## 2. Museums: design for the visitor who stops at fewer than half the exhibits

**The move.** Museum evaluators measure attention with a stopwatch and a floor plan. The finding that matters
for us: most visitors are not diligent. They sweep through, stop at a few things, and leave in under 20 minutes
whatever the size of the show. A good exhibit is designed so that the few stops they do make each deliver the
big idea on their own.

**Evidence.**
- Serrell 1997, "Paying attention: the duration and allocation of visitors' time in museum exhibitions",
  *Curator*. DOI [10.1111/j.2151-6952.1997.tb01292.x](https://doi.org/10.1111/j.2151-6952.1997.tb01292.x).
  **ABSTRACT.** 108 exhibitions. Visitors typically spend under 20 minutes regardless of topic or size; **most
  are not "diligent visitors"** (people who stop at more than half the elements); they move at 200-400 square
  feet per minute (her **sweep rate index**, floor area divided by average time); and they spend less time per
  unit area in bigger halls. Strength: large observational dataset; it describes behaviour, it does not test a
  fix.
- Bitgood 2009, "Museum fatigue: a critical review", *Visitor Studies*. DOI
  [10.1080/10645570903203406](https://doi.org/10.1080/10645570903203406). **ABSTRACT** (read via OpenAlex; the
  publisher's own site is on our barred list and was not opened). The key line: two things blamed on "fatigue",
  **object competition** (many things competing for your eye at once) and **information overload**, "appear to
  have little to do with fatigue other than share the pattern of decreased attention". So falling attention is
  often a design problem, not a tired visitor.
- Bitgood 2016 (originally 2013), *Attention and Value: Keys to Understanding Museum Visitors*, Routledge. DOI
  [10.4324/9781315433455](https://doi.org/10.4324/9781315433455). **BOOK, not read.** It sets out his
  attention-value model; I only know its general shape from memory (visitors weigh perceived benefit against
  time and effort), so treat that summary as UNVERIFIED.

**Concrete change.**
- **aha:** Serrell's non-diligent visitor is our "skip after two screens" visitor. Each step should carry the
  whole idea on its own. Today the idea only lands at **aha**, three to six taps in. Add a one-tap door on
  **fire**: "Just show me the one thing", which jumps straight to a default **aha** (the plate-order excerpt).
- **skins / guide:** `FloatField` (the drifting voxel objects) and Mango's speech bubble are exactly Bitgood's
  "object competition". Freeze the float field and hide the bubble on **aha**, so the excerpt is the only thing
  moving on the screen.
- **Measurement:** borrow Serrell's indexes. "Percent diligent" for us = share of visitors who reach **aha**;
  "sweep rate" = steps per second. Both can be computed on the device without analytics.

**Same principle elsewhere:** newspaper "inverted pyramid" writing puts the whole story in the first paragraph
because most readers stop there.

---

## 3. Restaurants: the named welcome and the gift that asks for nothing

**The move.** Hospitality has two rituals we can borrow. (a) A host who says their own name at the start.
(b) A small unexpected gift (the amuse-bouche at the start, the mint with the bill). There is also a warning:
a lot of restaurant design lore turns out not to work when tested.

**Evidence.**
- Garrity & Degelman 1990, "Effect of server introduction on restaurant tipping", *Journal of Applied Social
  Psychology*. DOI [10.1111/j.1559-1816.1990.tb00405.x](https://doi.org/10.1111/j.1559-1816.1990.tb00405.x).
  **ABSTRACT.** 42 two-person parties at a buffet brunch, randomly assigned. Server introducing herself by name:
  tips 23.4% vs 15.0% without. Strength: small (42 tables), one server, one restaurant.
- Strohmetz, Rind, Fisher, Lynn 2002, "Sweetening the till: the use of candy to increase restaurant tipping",
  same journal. DOI [10.1111/j.1559-1816.2002.tb00216.x](https://doi.org/10.1111/j.1559-1816.2002.tb00216.x).
  **ABSTRACT.** Two experiments: a small chocolate with the bill raised tips; tips varied with the amount and
  **the manner** of giving. The authors argue **reciprocity** (we feel we owe someone who gave us something)
  explains it better than good mood.
- Kincaid & Corsun 2003, "Are consultants blowing smoke? An empirical test of the impact of menu layout on item
  sales", *International Journal of Contemporary Hospitality Management*. DOI
  [10.1108/09596110310475685](https://doi.org/10.1108/09596110310475685). **ABSTRACT.** Consultants had long
  claimed menu position drives sales; swapping pages 2 and 3 of a real menu for four months produced **no
  significant change in item sales**. The surprise: a confident industry rule failed its first test.
- Danny Meyer, *Setting the Table* (2006), HarperCollins. **BOOK, practitioner, not read here.** Listed only as
  the classic statement of "hospitality" as how the guest feels, as distinct from technical service.

**The ethics, because reciprocity is a lever.** A gift that is followed by an ask ("now give us your email") turns
reciprocity into a tool against the reader. The honest version gives and asks for nothing.

**Concrete change.**
- **end:** give a small, tangible "amuse-bouche" with no gate: a one-tap save or print of the plate card the
  reader just learned about (the half-sabzi plate, or their path's move). No email field on the same screen.
- **skins:** the playful skin has a named host ("Hi, I'm Mango"). The calm skin has none. Give it a human
  one-line welcome signed by the real owner, e.g. "Diya here. I read the studies so you don't have to." (Diya is
  real and the site is hers; check the wording with her.)
- **why:** Kincaid is a caution against arguing for hours over the ORDER of the six reasons. Test it, or leave it.

**Same principle elsewhere:** open-source projects that ship a working example in the README (a free taste,
nothing asked) get more contributors than ones that start with a sign-up.

---

## 4. Clinical intake and health literacy: close the loop, and beware scripted questions

**The move.** Three tools from the clinic. **Teach-back**: after explaining, the clinician asks the patient to
say it back in their own words, so misunderstanding surfaces before the patient leaves. **Ask Me 3**: a
campaign telling patients to ask three set questions. **Patient decision aids**: structured pages that lay out
options, their benefits and harms, and ask what the person values.

**Evidence.**
- Schillinger et al. 2003, "Closing the loop: physician communication with diabetic patients who have low health
  literacy", *Archives of Internal Medicine*. DOI [10.1001/archinte.163.1.83](https://doi.org/10.1001/archinte.163.1.83).
  PMID 12523921. **ABSTRACT.** Audio of 38 physicians and 74 patients. Physicians checked recall or understanding
  of only 15 of 124 new concepts (12%). When they did, patients were more likely to have good blood sugar
  control (HbA1c, a three-month average of blood glucose; odds ratio 15.15 after adjustment, but with a 95%
  confidence interval of 2.07 to 110.78, i.e. very imprecise). Strength: **observational**; shows association,
  not that teach-back causes better control.
- Galliher et al. 2010, "Patients' question-asking behavior during primary care visits", *Annals of Family
  Medicine*. DOI [10.1370/afm.1055](https://doi.org/10.1370/afm.1055). PMID 20212302. **ABSTRACT.** A randomized
  trial (RCT: patients or practices allocated by chance, the strongest design for cause) in 20 practices, 834
  patients. Ask Me 3 made **no difference** to question-asking (already 92% in both groups) or to adherence. The
  surprise: a famous, widely promoted script did nothing when people were already engaged.
- Elwyn et al. 2006, "Developing a quality criteria framework for patient decision aids", *BMJ*. DOI
  [10.1136/bmj.38926.629329.AE](https://doi.org/10.1136/bmj.38926.629329.AE). **ABSTRACT.** This is the IPDAS
  (International Patient Decision Aid Standards) consensus: 122 people from 14 countries kept 74 of 83 criteria.
  All criteria were kept for balanced presentation of options and for disclosing conflicts of interest; only
  **2 of 5 criteria on using patient stories** survived, and 4 of 6 on plain language.
- Stacey et al. 2024, "Decision aids for people facing health treatment or screening decisions", *Cochrane
  Database of Systematic Reviews* (Cochrane reviews pool every qualifying trial). DOI
  [10.1002/14651858.CD001431.pub6](https://doi.org/10.1002/14651858.CD001431.pub6). PMID 38284415. **ABSTRACT.**
  209 RCTs, 107,698 people. Decision aids raised knowledge (mean +11.9 points out of 100, high certainty),
  improved accuracy of risk perception (risk ratio 1.94), probably raised choices that match the person's own
  values (risk ratio 1.75, moderate certainty), and caused **no difference in decision regret**.

**Concrete change.**
- **end:** add a one-tap teach-back. Not a quiz: "Which will you try at your next meal?" with two phrasings of
  the reader's own **aha** move (e.g. "Dal and sabzi first, rice last" / "Half the plate sabzi"). Choosing one
  is the reader saying it back; the chosen line becomes the saved card from section 3.
- **end (2-minute version):** move from one call to action to two honest options with what each costs in time
  ("Build tonight's plate, 2 minutes" / "Read the 3-minute article"). That is the decision-aid pattern in
  miniature: options, cost, the reader's choice.
- **story slot:** IPDAS was lukewarm on patient stories. When the real story arrives, pair it with a second,
  different outcome or a line on how typical it is, so one vivid case does not stand in for the evidence.
- Do NOT add a generic "3 questions to ask your doctor" block. Galliher's null result says scripts add nothing
  for people who already ask.

**Same principle elsewhere:** aviation read-back (the pilot repeats the controller's instruction) is teach-back
for radio.

---

## 5. Picture books and comics: the page turn is the reveal, the gutter is the reader's work

**The move.** Picture-book makers treat the page turn as the dramatic beat: set up a question on the
right-hand page, answer it overleaf. Comics theorist Scott McCloud calls the reader's act of filling the gap
between two panels **closure**: the gutter (the white space between panels) is where the reader does the work,
and work done by the reader is remembered.

**Evidence.** All **theory and practitioner** sources, not experiments.
- McCloud 1993, *Understanding Comics*, Tundra / Kitchen Sink. **BOOK** (existence checked; argument known from
  the book, not re-read in this pass).
- Bader 1976, *American Picturebooks from Noah's Ark to the Beast Within*, Macmillan. **BOOK, not read.** Often
  quoted on the drama of the turning page; I have not checked the exact wording, so it is not quoted here.
- Sipe 1998, "How picture books work: a semiotically framed theory of text-picture relationships", *Children's
  Literature in Education*. DOI [10.1023/A:1022459009182](https://doi.org/10.1023/A:1022459009182). **TITLE**
  (resolved; abstract not read). Pointer for the idea that words and pictures in a picture book each carry part
  of the meaning.

**Concrete change.**
- **hard -> aha:** treat the tap after **hard** as a page turn. Echo the reader's own hard part in small type at
  the top of **aha** ("You said: I don't know where to start"), then the answer. Setup on one "page", payoff on
  the next.
- **contrast:** the slider is already a gutter: the reader moves between two states. Let a plate image (a plate,
  never a body; "before/after" photos of people are banned by our rules) change across the slider, so the reader
  closes the gap themselves instead of reading two lists.
- **one idea per screen:** each screen should pass the picture-book test: could it be one spread with one line?
  The **aha** screen currently carries a heading, an excerpt, a caption, a care note, a lapse line, a "when to get
  help" drawer and two buttons. Safety lines must stay (they are a hard rule); consider folding the caption into
  the button text.

**Same principle elsewhere:** a good magic trick is built the same way: the setup in plain view, the reveal
after a beat, and the audience's own inference doing the work.

---

## 6. Food-specific: cultural tailoring, culinary medicine, and how Desi cooking videos open

**The move.** Two lessons, one humbling. Cultural tailoring has a surface layer (names, foods, faces, language)
and a deep layer (the family, social and historical forces around eating). And hands-on cooking appears to
change eating more than reading does.

**Evidence.**
- Resnicow et al. 1999, "Cultural sensitivity in public health: defined and demystified", *Ethnicity & Disease*.
  PMID 10355471 (no DOI registered). **ABSTRACT.** Surface structure (people, places, food, language familiar to
  the audience) raises **receptivity**; deep structure (the cultural, social, historical, environmental and
  psychological forces behind the behaviour) conveys **salience**. The authors say effectiveness research was
  still needed.
- Kandula et al. 2015, SAHELI pilot (South Asian Heart Lifestyle Intervention), *BMC Public Health*. DOI
  [10.1186/s12889-015-2401-2](https://doi.org/10.1186/s12889-015-2401-2). **ABSTRACT.** 63 South Asian immigrants in
  Chicago; 6 group classes vs translated print leaflets. No difference in the primary outcomes (activity,
  saturated fat); small weight (-1.5 kg) and HbA1c gains; 100% retention.
- Kandula et al. 2024, the full SAHELI randomized clinical trial, *JAMA Cardiology*. DOI
  [10.1001/jamacardio.2024.2526](https://doi.org/10.1001/jamacardio.2024.2526). PMID 39259546. **ABSTRACT.** 549
  South Asian adults; a 16-week culturally adapted group programme in English, Gujarati, Hindi and Urdu vs
  written materials. **No difference at 12 months** in weight (-0.07 kg), blood pressure, cholesterol or HbA1c;
  small gains in self-reported diet quality, activity and self-efficacy (confidence you can do it). Part was
  delivered by video after March 2020. **This is the surprise of this pass:** a carefully adapted South-Asian
  programme did not beat leaflets on the body numbers. Cultural fit got people in the door and kept them (the
  pilot's 100% retention); it did not by itself change risk factors.
- Stauber, Razavi, Sarris, Harlan, Monlezun 2019/2022, "Multisite medical student-led community culinary medicine
  classes improve patients' diets", *American Journal of Lifestyle Medicine*. DOI
  [10.1177/1559827619893602](https://doi.org/10.1177/1559827619893602). **ABSTRACT.** 1,381 participants in 6-week
  hands-on cooking classes (Tulane's Goldring Center, home of the "Health meets Food" curriculum). More classes
  were associated with better Mediterranean-diet adherence and with being **less likely to believe cooking takes
  too much time** (odds ratio 0.31). Strength: **observational cohort**, no randomized control; despite the title,
  it shows association.
- **Desi cooking shows and YouTube openers.** Many Indian home-cooking videos appear to open on the finished dish
  or a sizzling tadka (spices bloomed in hot oil) before any steps. This is **my practitioner observation, not
  verified in this pass and not research**. UNRESOLVED as evidence.

**Concrete change.**
- **hard (weight and family reasons):** add deep-structure hard parts, not only surface foods. The obvious
  missing one for South-Asian homes: "People keep putting more on my plate" (food as love and hospitality;
  refusing can feel rude). Its **aha** would be a script for accepting graciously and eating in a different
  order, not a refusal.
- **fire:** keep the dal, sabzi, rice and gulab jamun (surface: receptivity). But do not expect them to carry the
  change. SAHELI says culture opens the door; the behaviour still needs a concrete, practised move.
- **end:** make the next step a doing step, which the culinary-medicine cohort points to (it already is
  `/plate/build` for several paths; make it so for every path where a cooking or plate action exists).
- **fire (playful skin):** if the cold-open observation holds, open on the finished plate visual first, words
  second. Cheap to A/B test (compare two versions at random).

**Same principle elsewhere:** in global health, translated malaria leaflets raised awareness, but bed-net use rose
most where nets were handed out and hung on the spot: the doing step, not the message.

---

## 7. Dark patterns: what the flow must never do

**The move.** "Dark patterns" are interface choices that steer people into decisions they would not otherwise
make. Researchers have catalogued them so designers can check against a list.

**Evidence.**
- Mathur, Acar, Friedman, Lucherini et al. 2019, "Dark patterns at scale: findings from a crawl of 11K shopping
  websites", CSCW (computer-supported cooperative work; published in *Proceedings of the ACM on
  Human-Computer Interaction*). DOI [10.1145/3359183](https://doi.org/10.1145/3359183); arXiv 1907.07032.
  **ABSTRACT.** About 53,000 product pages on about 11,000 sites; 1,818 instances of 15 types in 7 categories;
  183 sites deceptive; 22 third-party companies selling dark patterns as ready-made add-ons. The 7 category names
  (sneaking, urgency, misdirection, social proof, scarcity, obstruction, forced action) are **from memory of the
  paper**; the PDF could not be text-extracted on this box, so treat the names as UNVERIFIED.
- Gray, Kou, Battles, Hoggatt, Toombs 2018, "The dark (patterns) side of UX design", CHI. DOI
  [10.1145/3173574.3174108](https://doi.org/10.1145/3173574.3174108). **TITLE** (abstract hidden by the
  publisher). Its five strategies (nagging, obstruction, sneaking, interface interference, forced action) are
  **from memory, UNVERIFIED**.

**Concrete change:** the checklist at the end of this file, judged against the code.

---

## Top 7 moves we would not have found otherwise (ranked)

1. **Design for the non-diligent visitor (museums, Serrell 1997).** Add "Just show me the one thing" on **fire**,
   jumping to a default **aha**; make each step carry the idea alone. Highest rank because it serves the majority
   who will skip.
2. **Close the loop with one-tap teach-back (clinic, Schillinger 2003).** On **end**, the reader picks which phrasing
   of their move they will try at the next meal; that choice becomes their saved card.
3. **Give a gift and ask nothing (restaurants, Strohmetz 2002; ethics from section 7).** A saveable or printable
   plate card on **end**, never on the same screen as an email ask.
4. **Tailor the deep structure, and be humble about the surface (Resnicow 1999; SAHELI 2024 null).** Add the
   "people keep putting more on my plate" hard part; never imply that South-Asian framing alone changes health
   numbers.
5. **Cut the instructions (games, Andersen 2012).** Simple flows gain nothing from tutorials: drop mechanic-explaining
   guide lines; let a wiggling slider teach itself on **contrast**.
6. **Remove object competition at the peak (Bitgood 2009).** Freeze `FloatField` and hide Mango's bubble on **aha**.
7. **End on balanced options, decision-aid style (IPDAS 2006; Cochrane 2024).** Two options with honest time costs on
   **end**; if a story is added, balance it.

Also worth doing, cheaper: a named human welcome in the calm skin (Garrity 1990), and a page-turn echo of the
reader's own hard part at the top of **aha** (picture books).

## Dark-pattern checklist (10 items), judged against `StartFlow.jsx` and `flow.json` as of about 19:20, 2026-12-13

| # | Must not | Verdict | Where in the code |
|---|---|---|---|
| 1 | Obstruct leaving (hard to exit) | **PASS** | "Skip" chip on every step, Escape key closes the overlay, "Just let me look around" on **fire**. |
| 2 | Confirmshame (guilt-trip wording on the decline option) | **PASS** | Decline wording is neutral ("Just let me look around"). |
| 3 | Fake urgency or scarcity (timers, "only today") | **PASS** | None present. |
| 4 | Fake social proof (made-up "most people" claims) | **FAIL (minor)** | On a wrong guess the reveal says **"Most people guess that."** No source shows what most people guess. Fix: "Not quite, and that's the surprising part." Our hard rules ban invented statistics. |
| 5 | Sneak data collection | **PASS, with a note** | Choices are saved only in `localStorage` (`relish.start`), no network call. Add one line saying so ("Remembered on this device only"), since the reader is not told. |
| 6 | Force an action to continue (must answer to proceed) | **PASS** | "Something else: I'll type it", "None of these", and Skip at every step. |
| 7 | Misleading progress indicator | **FAIL (minor)** | The dots are computed from `steps`, which changes once a reason is chosen (the `check` step is added for some reasons, `guess` removed for others), so the dot count can grow mid-flow. Fix: fix the count at the longest path for that length, or drop the dots. |
| 8 | Nag (repeated prompts) | **PASS** | Shown once per device; `?start=0` suppresses it. |
| 9 | Interface interference (visual weight steering the choice) | **PASS, watch** | Forward is a filled button and exit a text link, which is the standard pattern and acceptable while the exit stays visible. Do not shrink or grey the Skip chip later. |
| 10 | Hidden experiment or default that serves the site, not the reader | **PASS** | Random 1- vs 2-minute assignment stays on the device; the reader can switch to the short version at any time and change the skin at any time. |

Two things that are not dark patterns but showed up while checking:
- `flow.json` marks the weight reason `"adultOnly": true`, but `StartFlow.jsx` never reads `adultOnly`, so nothing
  enforces it in this flow. Worth a check against the site's age-band logic.
- Mango's `guide.fire` line promises "A minute or two"; with the 2-minute variant plus `check` and `guess`, time
  it on a phone so the promise holds.

## Source list status

| Source | DOI / ID | Read |
|---|---|---|
| Andersen et al. 2012 CHI | 10.1145/2207676.2207687 | ABSTRACT |
| Cheung et al. 2014 CHI PLAY | 10.1145/2658537.2658540 | TITLE |
| Serrell 1997 Curator | 10.1111/j.2151-6952.1997.tb01292.x | ABSTRACT |
| Bitgood 2009 Visitor Studies | 10.1080/10645570903203406 | ABSTRACT (via OpenAlex) |
| Bitgood 2016 Attention and Value | 10.4324/9781315433455 | BOOK, not read |
| Garrity & Degelman 1990 JASP | 10.1111/j.1559-1816.1990.tb00405.x | ABSTRACT |
| Strohmetz et al. 2002 JASP | 10.1111/j.1559-1816.2002.tb00216.x | ABSTRACT |
| Kincaid & Corsun 2003 IJCHM | 10.1108/09596110310475685 | ABSTRACT |
| Meyer 2006 Setting the Table | book | BOOK, practitioner, not read |
| Schillinger et al. 2003 Arch Intern Med | 10.1001/archinte.163.1.83 | ABSTRACT |
| Galliher et al. 2010 Ann Fam Med | 10.1370/afm.1055 | ABSTRACT |
| Elwyn et al. 2006 BMJ (IPDAS) | 10.1136/bmj.38926.629329.AE | ABSTRACT |
| Stacey et al. 2024 Cochrane | 10.1002/14651858.CD001431.pub6 | ABSTRACT |
| McCloud 1993; Bader 1976 | books | BOOK, not read |
| Sipe 1998 | 10.1023/A:1022459009182 | TITLE |
| Resnicow et al. 1999 Ethn Dis | PMID 10355471 | ABSTRACT |
| Kandula et al. 2015 BMC Public Health | 10.1186/s12889-015-2401-2 | ABSTRACT |
| Kandula et al. 2024 JAMA Cardiol | 10.1001/jamacardio.2024.2526 | ABSTRACT |
| Stauber et al. 2019/2022 Am J Lifestyle Med | 10.1177/1559827619893602 | ABSTRACT |
| Mathur et al. 2019 CSCW | 10.1145/3359183 | ABSTRACT (category names from memory) |
| Gray et al. 2018 CHI | 10.1145/3173574.3174108 | TITLE (strategy names from memory) |
| Desi YouTube cold-open | none | UNRESOLVED (my observation) |

Totals: 23 sources (McCloud and Bader counted separately). 15 read at abstract level, 3 title only, 4 books not read, 1 unresolved observation. No full
texts were read. No identifier failed to resolve.
