# W1. Design that teaches and does not overwhelm: what the learning evidence says

Research unit W1, written 2026-12-15. Extends `research/21-landing/raw/onboarding-psychology.md` (choice overload, progressive
disclosure, curiosity, motivation, dwell time), which is not repeated here.

## How to read this file

**Effect size.** The studies use different tests, so results are put on one scale: the gap between two groups divided by the
spread of scores within a group. It is written *d* (Cohen's d) or *g* (Hedges' g, the same idea corrected for small samples).
As a feel for it: 0.2 is small, 0.5 medium, 0.8 large. At 0.3, the average person in the better group beats about 62% of the
other group (my conversion, assuming bell-shaped scores).

**Other terms.**
- *CI*, confidence interval: the range of true values the data are compatible with. A 95% CI that includes 0 means "no effect"
  has not been ruled out. *ns* = not statistically significant.
- *Meta-analysis*: a study that pools many studies. *k* = number of comparisons pooled; *N* = number of people.
- *I²* ("I squared"): share of the variation between studies that is real disagreement and not chance. Above about 75% is high,
  so the average hides large differences.
- *Retention*: recalling what was said. *Comprehension*: understanding it. *Transfer*: using it on a new problem. Transfer is
  the closest to Relish's goal (someone cooks differently).
- *System-paced*: the page moves on by itself. *Learner-paced*: the reader presses or scrolls for the next piece.
- *Working memory*: the few items you can hold in mind at once. Most effects below are about what takes up that space.

**Read tags.** FULL = I had the full paper and read the methods and results passages I rely on (not always every page).
ABSTRACT = abstract only. SUMMARY = someone else's digest (a later paper's description, or a search result). NOT READ = I did not
open it; any number comes from the paper named beside it. A DOI (digital object identifier, the permanent link) that opens is
not proof of support, so the tag is what to trust.

**Confidence labels on the rules.** Strong = several pooled analyses agree and the situation is close to ours. Moderate = pooled
evidence, but in a different situation. Weak = one or two studies, or usability observation. INFERRED = my reasoning from a
mechanism; nobody tested it.

**The limit that applies to everything here.** Most studies tested students, told to learn, tested minutes later. Relish readers
chose to come, can leave, and nobody tests them. Attention and return visits matter more for us than in a laboratory.

---

## 1. Seductive details: do interesting extras hurt, and do our animated intros count?

**Answer.** Yes on average, but the harm is small and shrinking as methods improve: about 0.3 to 0.5 in 2012, about 0.16 in the
newest pooled analysis. It is worst for extras that come first, look relevant but are not, and compete for limited time; it
fades when the extra is clearly marked as separate or placed at the end. No study I found tested a decorative animated page
intro, so whether ours hurt is open, but a purely decorative one sits in the worst-documented position: the beginning.

**Mechanism.** A "seductive detail" is interesting material that does not support the point (the term covers text, pictures,
sounds and animations). Three routes to harm have been proposed: it *distracts* (uses attention), it *disrupts* (breaks the
chain between two ideas), or it *diverts* (wakes up the wrong background knowledge, so the reader files the article under the
wrong heading). Harp and Mayer's experiments favoured diversion, and that is why position matters: an opener chooses the
heading.

| Claim | Effect size | n / studies | Source | Read | What it does not show |
|---|---|---|---|---|---|
| Extras reduce recall of main ideas and problem solving. Highlighting the main ideas, stating objectives and signalling did not fix it. Extras at the **beginning** made it worse; at the **end**, the harm shrank | Not in abstract | 4 experiments | [Harp & Mayer 1998](https://doi.org/10.1037/0022-0663.90.3.414) | ABSTRACT | Text and pictures about lightning, not animation. A later study using the same lightning material did not find the effect (reported in Tislar & Steelman) |
| First pooled estimate of harm | Retention d = 0.30 (99% CI 0.20 to 0.39); transfer d = 0.48 (99% CI 0.34 to 0.61) | 34 studies, N = 3,535; 21 studies, N = 1,634 | [Rey 2012](https://doi.org/10.1016/j.edurev.2012.05.003) | NOT READ; numbers from [Tislar & Steelman 2021](https://doi.org/10.1002/brb3.2322) (FULL) | Of 39 studies, only 11 clearly supported harm, 13 were mixed and 15 did not |
| Harm differs by kind of extra | Text 0.27 retention / 0.65 transfer; **illustrations 0.95 / 0.83**; other kinds 0.10 / 0.18 | Same | Same | Same | "Other" is a mixture. It is not an estimate for animation |
| Second pooled estimate | Retention-only g = −0.37 (95% CI −0.60 to −0.13); studies measuring both g = −0.41 (−0.55 to −0.28); transfer-only not significant | 19 results, N = 2,147; 43 results, N = 4,576; 6 results, N = 798 | [Sundararajan & Adesope 2020](https://doi.org/10.1007/s10648-020-09522-4) | NOT READ; numbers from Tislar & Steelman | Secondary accounts disagree on the count (58 papers vs 42 studies, both with 68 effects). The CI printed for transfer-only is an evident typo in the secondary source, so I do not repeat it |
| Newest pooled estimate, correcting for several results coming from one study | Overall **g = −0.16**; recall −0.17, comprehension −0.19, transfer −0.12; on screens −0.19, on paper no effect | 51 publications | [Wang & Cheng, conference abstract, 2026](https://eera-ecer.de/ecer-programmes/conference/31/contribution/65030) | ABSTRACT | Not yet a full peer-reviewed paper; no CIs given. Abstract is unclear on which years were included |
| With word count and reading level controlled, no consistent harm. Harm appeared only when learning objectives were shown | With objectives: d = 0.67 on core content, 0.72 on transfer, vs no extras | N = 132 | [Tislar & Steelman 2021](https://doi.org/10.1002/brb3.2322) | FULL | Scores were near the top of the scale, which hides differences |
| Extras hurt transfer; a coloured box marking them as a separate topic removed the harm | Harm d = 0.74; repair d = 0.79 | N = 195 | [Wesenberg et al. 2025](https://doi.org/10.1111/bjep.70022) | FULL | One study; authors ask for replication. The extras also raised interest, and interest predicted better scores |
| Harm occurs when readers **believe** the extra is relevant | See paper | N = 247, online | [Bender et al. 2023](https://doi.org/10.1007/s11251-023-09632-w) | ABSTRACT plus introduction | One topic |
| Irrelevant jokes: worse than control on transfer in adults, not in 12-year-olds. Relevant jokes did not hurt, and did not beat control either | Mean gap −8.63 points (95% CI −15.76 to −1.51) in adults | N = 115; N = 151 | [Bender et al. 2026, humour](https://doi.org/10.1111/bjep.70080) | FULL | "Cute and relevant" is safe here, not proven helpful |
| Extras in a video podcast cut free recall; transfer unchanged | g = 1.03, p = .004; gone after adjusting for working memory | N = 62 | [Video podcast study](https://doi.org/10.3390/jintelligence14050074) | ABSTRACT | Very small sample; large effects from small samples usually shrink |
| In a real course, interesting extras raised interest and did no harm to marks | No harm found | One flipped genetics course | [CBE Life Sciences Education](https://doi.org/10.1187/cbe.19-01-0004) | ABSTRACT | Students were graded, so they had reason to filter |
| Decorative pictures raised felt effort but did not change learning | Effort ηp² = 0.13; learning ns | N = 32 | [Decorative picture study, 2024](https://doi.org/10.1007/s00426-024-01939-8) | FULL | Small sample: cannot rule out a small harm. Still pictures |

(ηp², "partial eta squared", is the share of score variation tied to the manipulation.)

**Does decorative animation count?** By definition yes, and animations appear among the materials in this literature
(Tislar & Steelman list them). Motion also pulls the eye before we choose to look, because the edge of the retina is tuned to
movement ([NN/g](https://www.nngroup.com/articles/animation-purpose-ux/), FULL; NN/g is Nielsen Norman Group, a usability
consultancy). So decorative motion should be at least as costly as a decorative still. That step is INFERRED.

### The planned intros are two different things

`prompts.md` asks for intros such as: each vitamin flies in, sized by how much we need; the ones people run short of cower; then
simple foods close the gap. **That is not a seductive detail.** The picture carries the message (amount, shortfall, fix). An
intro of drifting leaves and a waving mascot before the same page is. Judge each one with a single question: *if the reader saw
only the intro, could they state the page's main point?*

### The test that would show intros hurt

- **Arms, assigned at random per visitor:** (A) teaching intro first; (B) no intro, its last frame shown as a labelled still;
  (C) same intro offered at the end as "watch this again in 8 seconds". If any tab has a decorative intro, test it as (D).
- **Primary outcome:** four questions on the *page's* main points, two recall and two "what would you do" (transfer), asked
  right after. Do not ask about the intro itself: people remember the joke and miss the point, and that would look like success.
- **Secondary:** skip rate, seconds until the first content line is visible, leaving within 10 seconds, reaching the end,
  returning within 7 days, and the same quiz on return.
- **Count everyone assigned**, including those who left or skipped. Comparing only finishers hides an intro that drives people
  away.
- **Decide the failure line first.** Proposed: intros fail if the A-minus-B quiz gap is reliably below zero, or if the interval
  cannot exclude a loss of 0.15.
- **Size (my calculation, 80% power, 5% two-sided error):** 175 quiz-takers per arm to detect d = 0.30; about 610 per arm for
  0.16, the newest pooled figure; about 700 per arm for 0.15.
- **If traffic is too low:** show 10 to 15 people either version, then ask "what was this page about?" Wrong headings show up
  quickly, and that is the proposed mechanism. It finds gross failures only.

### Rule for Relish

1. An intro must carry the page's one main point. If it cannot be stated from the intro alone, cut it or move it to the end.
   **Moderate** (position and relevance are from experiments; applying them to intros is INFERRED).
2. Plays once, short, skip always visible, text readable without waiting, still frame under the reduced-motion setting.
   **Moderate** for restraint, **INFERRED** for any exact length.
3. Put fun facts in a visibly separate box labelled as an aside. **Weak** (one good study).
4. Do not rely on "here are today's objectives" to rescue a distracting page. **Moderate** (two studies).

---

## 2. Emotional design and cute characters: how can cuteness help if extras hurt?

**Answer.** Warm colours and faces help learning by about 0.3 to 0.4 **when they are put on the thing being taught**, and the
same cuteness becomes a seductive detail when it arrives as an extra object. A lentil with a face is still one lentil to hold in
mind; a cartoon fox beside the lentil is two things. The gain is more reliable for learning than for liking or mood, which is
the reverse of what people expect.

| Claim | Effect size | n / studies | Source | Read | What it does not show |
|---|---|---|---|---|---|
| Faces and pleasant colours on the content improve learning | Retention 0.39 (95% CI 0.18 to 0.60, k = 18); comprehension 0.32 (0.19 to 0.44, k = 14); transfer 0.33 (0.20 to 0.45, k = 27) | 33 samples, N = 2,924 | [Brom, Stárková & D'Mello 2018](https://doi.org/10.1016/j.edurev.2018.09.004) ([author manuscript](https://artemis.ms.mff.cuni.cz/main/papers/emodesign_manuscript_1rev_180928_FINAL_norev.pdf)) | FULL | Mostly college students and lessons of up to about 30 minutes; only one study tested later. I² = 74% for retention |
| It feels easier, and is slightly more motivating, but barely more *liked* | Difficulty −0.21 (−0.35 to −0.06); motivation 0.26 (0.09 to 0.42); liking 0.11 (0.01 to 0.21); positive mood 0.11 (−0.01 to 0.23, ns) | Same | Same | FULL | The theory says mood drives the gain. The mood result does not support that well |
| Independent pooled analysis agrees | Retention 0.35 (k = 28), transfer 0.27 (k = 38), comprehension 0.29 (k = 16); liking 0.10, motivation 0.15 | 28 articles | [Wong & Adesope 2020](https://doi.org/10.1007/s10648-020-09545-x) | ABSTRACT | Shares many studies with Brom, so not a fully separate check |
| Faces on content, specifically | Retention 0.31 (0.14 to 0.48), comprehension 0.46 (0.27 to 0.64), transfer 0.28 (0.15 to 0.40); stronger for the young and for **still** materials | 33 experiments, 13 articles | [Face meta-analysis 2024](https://doi.org/10.1186/s40561-024-00332-7) | ABSTRACT | Few articles |
| Founding study | Better comprehension and transfer, lower felt difficulty | N = 118 | [Um et al. 2012](https://doi.org/10.1037/a0026609) | ABSTRACT | Students, one lesson |
| Recent null | No learning difference | N = 117 | [PMC13255382](https://pmc.ncbi.nlm.nih.gov/articles/PMC13255382/) | ABSTRACT | One study |
| Recent mixed | Helped only at medium difficulty (ηp² = 0.09) | N = 180 | [PMC11939454](https://pmc.ncbi.nlm.nih.gov/articles/PMC11939454/) | ABSTRACT | One study |
| Mayer & Estrella 2014; Plass et al. 2014 | none taken | none | named in the brief | NOT READ | No open abstract or copy found. Both predate the pooled analyses above |

**The reconciliation, from Brom et al.** They restrict the benefit to changes made on an *existing* content element, leaving the
number of elements unchanged. A character that gives no teaching information "basically acts as a seductive detail". One that
points or looks at the right place can help. They also say gamification (points, badges, leaderboards) is "not (thus far) a
promising emotional design principle", and they warn against gaudy colours.

**The general principle.** Decorate the signal, not the space around it. Good maps do the same: colour the river blue; do not
add a sea monster.

### Rule for Relish

1. Cute mode draws faces and posture **on the food, nutrient or cell being explained**. Never add a bystander. **Strong** for
   the effect, **moderate** for web readers.
2. The expression must mean something: a nutrient cowers *because* people run short of it. **INFERRED** from rule 1.
3. A guide character may stay only if, at that moment, it points to or says something the reader needs. **Moderate.**
4. Use a still face by default. The face effect was stronger in still material. **Weak.**
5. Do not sell the cute look as better *liked*; its measured benefit is learning. Keep both looks and let readers choose.
   **Moderate.**

---

## 3. Segmenting, pacing, signalling: should things appear one at a time?

**Answer.** Yes. Breaking a lesson into meaningful pieces helps by about 0.3 to 0.4, and showing people where to look helps by
about the same. Both automatic and reader-controlled pieces work in the pooled data: automatic pieces improved recall and
transfer, reader-controlled ones improved transfer only. So our stated reason for "nothing on a timer" is wrong, though the
choice itself is still right for reading.

| Claim | Effect size | n / studies | Source | Read | What it does not show |
|---|---|---|---|---|---|
| Pieces beat one continuous flow | Retention d = 0.32 (95% CI 0.20 to 0.43, k = 67); transfer 0.36 (0.24 to 0.48, k = 56); load reduced 0.23 (0.06 to 0.39); **takes longer**, 0.92 (0.20 to 1.64) | 56 investigations, 88 comparisons; N = 6,100 for retention | [Rey et al. 2019](https://doi.org/10.1007/s10648-018-9456-4) ([co-author copy](https://maria-wirzberger.de/wp-content/uploads/2019/01/Rey2019_Article_AMeta-analysisOfTheSegmentingE.pdf)) | FULL | Mostly narrated animations and video, not articles |
| **Automatic** pieces | Retention 0.42 (0.21 to 0.63, k = 32); transfer 0.35 (0.16 to 0.54, k = 30) | Same | Same | FULL | Compared with a continuous version, not with reader-paced |
| **Reader-paced** pieces | Retention 0.19 (−0.04 to 0.45, ns, k = 21); transfer 0.45 (0.24 to 0.66, k = 16) | Same | Same | FULL | Same |
| Gain fades when the material can be replayed | Retention 0.40 if it cannot be repeated; 0.14 (ns) if it can; the difference itself was ns (p = .15) | Same | Same | FULL | Suggestive only. An article can always be re-read, so expect less than 0.3 for us |
| All at once was worst for 11 to 12-year-olds; they found self-paced the most interesting | 10.8 vs about 12.0 to 12.2 points; effect 0.56 to 0.68 | 101 fourth and 107 sixth graders | [Kim et al. 2007](https://doi.org/10.1111/j.1365-2729.2006.00219.x) | FULL | One topic (a bicycle pump) |
| Signals showing where to look | Retention 0.27 (0.08 to 0.46); transfer 0.34 (0.12 to 0.56); load −0.11 (−0.19 to −0.02) | 32 articles, N = 3,597 | [Xie et al. 2017](https://doi.org/10.1371/journal.pone.0183884) | ABSTRACT | Arrows, colour and spotlights in multimedia lessons |
| Schneider et al. 2018, second signalling meta-analysis | none taken | none | [DOI](https://doi.org/10.1016/j.edurev.2017.11.001) | NOT READ | Walled |
| Scroll-driven story vs plain text: comprehension level, experience better | Comprehension about equal; more engagement, less felt load | N = 454, online | [Scrollytelling study 2026](https://arxiv.org/abs/2603.04367) | FULL (parts) | Privacy policies. One short-label format did slightly better on comprehension |

**Mechanism.** A narrated animation is *transient*: the last step vanishes as the next arrives, so you must hold it in mind while
taking in new material. Pieces give a pause to bind one step before the next. Text does not vanish, so part of that problem is
already absent. What remains useful is the cut itself, made at a joint in the meaning.

**On "coherence"** (cut what does not serve the point): this is question 1 seen from the other side.

### Rule for Relish

1. Keep one idea per beat, with earlier beats still visible. **Moderate.**
2. Reader moves it on. Reason to give: reading speeds differ and a timer can outrun a reader, and transfer held up best
   numerically (0.45). Do **not** say that segmenting works only when learner-paced. **Moderate.**
3. Cut at joints in the meaning, not by word count. **Moderate.**
4. Offer "show it all". Beats cost time, and repeat visitors want to find something. **INFERRED.**
5. Inside a short intro, automatic steps are fine, with pause and replay. **Moderate.**
6. One signal per beat. Never mark a phrase that is not the main point: see Gier et al. in question 6. **Moderate.**

---

## 4. Animation versus still pictures

**Answer.** Teaching animations beat stills by about 0.2 to 0.4 on average, but in most individual comparisons there is no
difference, and **next to written text the advantage was small and not reliable**. Animation earns its place when the thing being
taught is itself a change over time.

| Claim | Effect size | n / studies | Source | Read | What it does not show |
|---|---|---|---|---|---|
| Animation vs still, overall | g = 0.23 (95% CI 0.12 to 0.33), I² = 78%. Animation better in 31% of comparisons, still better in 10%, **no difference in 59%** | 50 papers, 140 comparisons, N = 7,036 | [Berney & Bétrancourt 2016](https://doi.org/10.1016/j.compedu.2016.06.005) ([repository](https://archive-ouverte.unige.ch/unige:92234)) | FULL | Only animations that explain. Says nothing about decoration |
| With **written** text | 0.11 (−0.05 to 0.26), **ns**; with narration about 0.32 to 0.34; with no text 0.88 | Same | Same | FULL | Between-study comparison, not a direct test |
| Who controls the pace | Automatic 0.31 (0.18 to 0.44, k = 96); full reader control −0.12 (−0.41 to 0.17) | Same | Same | FULL | Same caveat |
| Subject | Biology 0.20 (0.08 to 0.32); chemistry 0.77; natural phenomena 1.26 | Biology k = 33 | Same | FULL | Small groups outside biology |
| Earlier pooled estimate | d = 0.37 | 26 studies, 76 comparisons | [Höffler & Leutner 2007](https://doi.org/10.1016/j.learninstruc.2007.09.013) | NOT READ; as reported by Berney | Its often-quoted split between decorative and representational animation I could not verify, so I do not give it |
| Equivalent stills did as well as animation; younger children enjoyed animation more | Comprehension ns | 208 children | [Kim et al. 2007](https://doi.org/10.1111/j.1365-2729.2006.00219.x) | FULL | One device |
| The classic warning: many "wins" came from extra information in the animation, and animation is often too fleeting to take in | No pooled number | Review | [Tversky et al. 2002](https://doi.org/10.1006/ijhc.2002.1017) | NOT READ; argument as restated in Kim 2007 (Tversky is a co-author) | Predates most modern web animation |
| Pictures that **draw themselves** beat finished pictures, with narration | Retention ηp² = 0.17, transfer 0.10; lower felt load | N = 133, age about 18, two experiments | [Whiteboard study 2023](https://pmc.ncbi.nlm.nih.gov/articles/PMC9898452/) | FULL | Four-and-a-half minute narrated video, not a silent web page. In experiment 1, adding a story to finished stills lowered recall but raised transfer |

**Principle (Tversky's congruence idea).** The picture should change in the way the thing changes. Dough rising, starch
thickening, a gut cell taking in iron: animate. A list of five iron foods: do not. The same principle makes a line the right
chart for a trend and a poor one for categories.

### Rule for Relish

1. Animate only change over time, movement or cause and effect. Otherwise use a labelled still. **Moderate.**
2. Since our animations sit beside written text, do not claim they teach better. If one matters, try a drawing that builds itself
   with a short optional voice-over, captioned. **Weak** (inferred from the text/narration split plus one study).
3. Finish on a labelled still that holds the whole message. It answers "too fleeting" and serves the reduced-motion setting.
   **INFERRED.**
4. Never loop decoration next to text being read. **Weak** (usability observation plus question 1).

---

## 5. Scrolling, paging, and reading sideways like a book

**Answer.** For complex text, long scrolling reads slightly worse than pages in several studies, especially for people with less
working memory, but the gap is small and the best phone and tablet pooling found no reliable difference. Nobody I could find
tested sideways page-swiping against vertical scrolling on comprehension of a short article. Usability work says sideways is
comfortable on touch and disliked on desktop, so it is an experiment, not a site-wide switch.

| Claim | Effect size | n / studies | Source | Read | What it does not show |
|---|---|---|---|---|---|
| Scrolling lowered understanding of complex topics, more for low working memory | Not in abstract | 2 studies | [Sanchez & Wiley 2009](https://doi.org/10.1177/0018720809352788) | ABSTRACT | Desktop web pages of 2009 |
| Pages tended to give better integrated understanding and more purposeful looking back; scrolling on a tablet felt nicer | Not in abstract | University students; phone or tablet | [Haverkamp et al. 2022](https://doi.org/10.1007/s11145-022-10328-9) | ABSTRACT | A tendency |
| Screen loses to paper more when scrolling is needed | g = −0.25 (95% CI −0.33 to −0.16, k = 37) with scrolling; −0.13 (−0.27 to 0.01, k = 12) without. **Difference between them ns** | Pooled | [Delgado et al. 2018](https://doi.org/10.1016/j.edurev.2018.09.003) | FULL (parts) | Indirect: paper is the reference |
| Handheld devices vs paper: pages or scroll, no difference | Pages −0.11 (−0.26 to 0.04, k = 19); scroll −0.15 (−0.74 to 0.45, k = 5); p = .87 | Pooled | Salmerón et al. 2024, handheld meta-analysis (author manuscript, uv.es) | FULL (parts) | Only 5 scrolling comparisons: very uncertain |
| Newer network analysis: paper's advantage is mostly where scrolling is needed | 0.35 to 0.48 with scrolling; 0.03 to 0.12 without | 56 studies | [Clinton-Lisell, network meta-analysis 2026](https://doi.org/10.1007/s10639-025-13843-8) | ABSTRACT | Conflicts in emphasis with the two rows above |
| Children: click vs scroll made no difference, but **in-text definition links lowered comprehension** | See paper | N = 75, grades 3 to 5 | [Krenca et al. 2024](https://doi.org/10.1111/1467-9817.12468) | ABSTRACT | Children, small sample. Bears on our glossary links |
| Sideways on desktop draws consistently negative reactions; arrows go unnoticed. On touch it is familiar | No statistic | Usability sessions | [NN/g 2014](https://www.nngroup.com/articles/horizontal-scrolling/) | FULL | Observation, and 12 years old |
| When scrolling drives something other than the page ("scrolljacking"), most people were at least mildly disoriented | "Majority" | Usability sessions | [NN/g 2023](https://www.nngroup.com/articles/scrolljacking-101/) | FULL | Small qualitative study. Short, useful versions were tolerated |
| Attention is near the top | 57% of viewing time above the fold (first screenful); 74% in the first two | 120 participants | [NN/g 2018](https://www.nngroup.com/articles/scrolling-and-attention/) | FULL | Looking, not learning; mixed pages |
| Switching between browser pages: vertical cards beat sideways swiping on speed and frustration | No numbers in abstract | One experiment | [Google Research, "Swipe vs. scroll"](https://research.google/pubs/swipe-vs-scroll-web-page-switching-on-mobile-browsers/) | ABSTRACT | Choosing a tab, not reading |

**Why pages might help.** Readers remember *where* on a page something was, and use it to go back. A fixed page gives each idea an
address; a moving column does not. If that is the cause, then what helps is **stable pages, not sideways movement**. Vertical
pages should do just as well, and that is what the test must separate. This is the fork that matters in the "like a book" idea.

### The comparison to run

One article, identical words, pictures and beats. Random assignment, touch phones, three arms:

| Arm | Layout | What it isolates |
|---|---|---|
| V | Ordinary vertical scroll | Today's baseline |
| P | Fixed pages, moved **vertically** | Paging alone (P vs V) |
| H | Fixed pages, moved **sideways**, with page count and the edge of the next page showing | Direction alone (H vs P) |

- **Primary:** four questions that need two parts of the article joined. Simple recall is less likely to show a layout effect.
- **"Where was it?" task:** "find the line about soaking lentils"; time and wrong turns. This tests the mechanism directly.
- **Behaviour:** share reaching the end, going back, time, accidental exits. Sideways swipes from the screen edge can trigger the
  browser's own "back", which would look like quitting, so log it separately.
- **Feeling:** "easy to follow", "want the next one like this", asked after the quiz.
- **Article choice:** a mechanism article with three or more linked steps. An easy list will show nothing.
- **Size:** about 175 per arm for d = 0.30, about 700 per arm for 0.15 (my calculation). Realistic effects are 0.1 to 0.2, so with
  small traffic treat learning as "no disaster seen" and decide on finding, finishing and preference.
- **Desktop:** do not test there first. If offered, use buttons and arrow keys, never a hijacked wheel.
- **Decision:** H ships as an optional "book view" if it loses nothing against V and people choose it again. If P equals H, use P.

### Rule for Relish

1. Vertical stays the default. Sideways is an opt-in view of one article on touch, until tested. **Moderate** for not switching.
2. Any paged view shows "page 3 of 7", the edge of the next page, and buttons as well as swipe. **Weak to moderate.**
3. Long mechanism pieces get fixed sections with headings and a mini-map, whichever direction they move. **Moderate.**
4. Never take over the scroll wheel for long. **Weak** (usability evidence, consistent direction).
5. Put the point in the first screen; an intro must not push it off. **Moderate.**

---

## 6. Highlighting, notes, combining, and coming back later

**Answer.** Marking text yourself helps memory a little and understanding hardly at all; marks placed by the author help both,
about 0.44. The big gains come from pulling an idea back out of your head and from doing so again after a gap. So the cooking
verbs will teach if each one ends in the reader *producing* something, and will only feel productive if they end in storing.

| Claim | Effect size | n / studies | Source | Read | What it does not show |
|---|---|---|---|---|---|
| Reader's own highlighting | Memory 0.36; comprehension 0.20, not a reliable gain | 36 articles, 85 effects | [Ponce, Mayer & Méndez 2022](https://doi.org/10.1007/s10648-021-09654-1) | SUMMARY (abstract as shown in an index record) | CIs not seen |
| Author-provided highlighting | Memory 0.44; comprehension 0.44 | Same | Same | SUMMARY | Assumes the marks are right |
| **Wrong** marks hurt understanding and make readers misjudge how well they understood | Not in abstract | N = 180 | [Gier et al. 2009](https://doi.org/10.3200/GENP.136.3.287-302) | ABSTRACT | Deliberately bad marks |
| Ratings of ten techniques: self-testing and spaced practice **high**; explaining to yourself and mixing topics **moderate**; highlighting, re-reading and summarising **low** | Ratings, not sizes | Review | [Dunlosky et al. 2013](https://doi.org/10.1177/1529100612453266) | ABSTRACT | "Low" means not dependable, not zero |
| The same ten, pooled | Spacing 0.85; self-testing 0.74; self-explanation 0.54; underlining 0.44; summarising 0.44 | 242 studies | [Donoghue & Hattie 2021](https://doi.org/10.3389/feduc.2021.581216) | FULL (parts) | Mostly factual tests soon after. Gains smaller for deep learning (0.26) than surface (0.60). Underlining in primary pupils −0.06 (10 effects) |
| Self-testing in real classrooms | g = 0.50 | 222 studies, 48,478 students | [Yang et al. 2021](https://doi.org/10.1037/bul0000309) | ABSTRACT | Students with a course to pass |
| The best gap grows with how long you want to remember | Joint effect; no single size | 184 articles, 317 experiments | [Cepeda et al. 2006](https://doi.org/10.1037/0033-2909.132.3.354) | ABSTRACT | Word-type recall, not articles |
| Alternating topics helps overall, but not for explanatory text | g = 0.42 overall; text ns; word lists −0.39 | Pooled | [Brunmair & Richter 2019](https://doi.org/10.1037/bul0000209) | ABSTRACT | "Mix" is therefore **not** supported by simple shuffling |
| **Saving** something can make it less accessible later, while freeing room for the next thing | Cost found in 1 of 3 experiments | 3 experiments | [Runge et al. 2020](https://doi.org/10.1007/s00426-020-01341-0) | ABSTRACT | Word lists. A later brain-recording study by the same group (N = 52) found no saving benefit ([2021](https://doi.org/10.1111/ejn.15368), ABSTRACT) |
| Generating words yourself; self-explanation prompts | none taken | none | McCurdy 2020, Bisra 2018 | NOT READ | No open abstract reached |

**Mechanism.** Highlighting is choosing; nothing has to be rebuilt. Answering a question makes the brain reconstruct the idea from
cues, and reconstruction is what strengthens the route back to it. Waiting until it has partly faded makes that work harder and
more useful. Saving does the opposite: it tells the mind the page will remember for you.

### The four verbs, and the one step that makes each teach

| Verb | Plain action | On its own | Add this | Kitchen truth it can teach | Confidence |
|---|---|---|---|---|---|
| **Salt** | Highlight | Small memory gain, weak understanding | Allow about three pinches per article; show the author's marks only **after** the reader chooses, to compare | Salt a little, taste, then decide | Moderate that highlighting alone is weak; INFERRED for the limit and the compare step |
| **Season** | Add a note | Depends on what is written | Prompt: "In your words, why does this work?" or "When would you use this?" Not a blank box | Seasoning changes with what you have | Moderate (self-explanation 0.54) |
| **Mix** | Combine two ideas | Shuffling does not help with text | Ask for the link: "soaked lentils + lemon: what does each one do?" then show the sourced answer | Some things need each other, as oil and vinegar need mustard | INFERRED from self-explanation; not tested directly |
| **Batch** | Save a set | Risk of storing instead of learning | On the next visit, ask one question per saved card *before* showing it; let older cards return after longer gaps | Cook once, eat through the week | Strong for self-testing and spacing; INFERRED for this form |

Each kitchen line needs its own source before it ships. None is sourced here.

### Rule for Relish

1. Build **batch** first. It is the only verb resting on the two best-supported techniques. **Strong** evidence, INFERRED form.
2. Keep author marks and audit them, since a wrong mark does harm. **Moderate.**
3. Never call a highlight "learned". **Moderate.**
4. Return questions are an offer: no streaks, no guilt, always show the right answer with its source. **Moderate** for feedback
   (Donoghue & Hattie, citing Dunlosky); the rest follows our own house rules.
5. Same mechanics in both looks. The cute look changes the icon, not the steps. **INFERRED.**

---

## What contradicts our current design

| # | What we do or plan | What the evidence says | Change | Confidence |
|---|---|---|---|---|
| 1 | An animated intro at the start of every tab and sub-tab | The beginning is the worst place for anything off the point | Keep those that carry the page's point. Move decorative ones to the end or cut. Run the test in question 1 on one tab before extending to sub-tabs | Moderate |
| 2 | `docs/articles-reading.md`: "Mayer's segmenting principle holds only when learner-paced" | Rey 2019 found the reverse on recall: automatic 0.42, reader-paced 0.19 (ns). Both helped transfer | Correct the sentence. Keep reader control, for the reasons in question 3 | Strong |
| 3 | Underlined glossary words inside articles | In children, in-text definition links lowered comprehension | Underline a term once per article, only if the sentence needs it; offer the rest in an end list. Test on and off | Weak |
| 4 | Cute mode as added mascots and garden decoration | Faces help on the content; bystanders act as seductive details | Move the faces onto the food | Strong |
| 5 | Sideways "book" reading as a feature | Any gain likely comes from fixed pages, not direction; desktop users dislike it | Opt-in, one article, three-arm test | Moderate |
| 6 | Salt, season, mix and batch as collecting tools | Storing is weak and can lower recall | Each verb ends with the reader producing something | Moderate |
| 7 | Long scroll-driven scenes (the story) | Enjoyed, comprehension about equal to text; long hijacking disorients | Keep short; always offer the plain-text version | Weak to moderate |
| 8 | `src/atlas/Tour.jsx` moves its stops on a timer | Automatic pieces are fine for learning; the risk is outrunning a reader | Keep the pause; consider starting paused | INFERRED |

**What the evidence supports as it stands:** beats that accumulate, one author mark per step, the still version under reduced
motion, the three-line version at the top, and no streaks or badges.

I checked rows 2 and 8 in the files. The rest come from the project notes and the brief; I did not review the new intros
themselves, and did not find their code on this branch.

## What I could not settle

1. Whether a decorative animated page intro hurts. No study found; only our own test will answer it.
2. Whether sideways page-swiping changes comprehension of a three-minute article on a phone. No study found.
3. Whether any of this lasts. Delayed tests are rare (one study in Brom's 33 samples).
4. Whether pages beat scrolling on phones. The pooled analyses disagree in emphasis and rest on few scrolling comparisons.
5. Höffler & Leutner's decorative-versus-representational split, which is widely quoted. Not verified.

"No study found" means not found by the searches below. They would miss work that uses other words (for example "splash screen",
"onboarding animation", "carousel"), company tests that were never published, and papers behind walls.

## Searches run, including empty ones

| Where | What | Result |
|---|---|---|
| Crossref | 36 title look-ups for named papers | Records found; abstracts often missing (Ponce, Bisra, Cepeda, McCurdy had none) |
| Web search, 11 queries | Seductive details; sideways vs vertical; segmenting (3); emotional design; highlighting (2); Höffler; decorative animation; scroll vs page 2021 to 2025; scrollytelling | Useful for leads and open author copies |
| Europe PMC, 12 queries | Same topics | 7 failed (server errors 500/503). Worked: seductive details 11, emotional design 17, decorative pictures 2, scrolling 13, segmenting 37 (irrelevant) |
| NCBI PubMed Central, 8 queries | Scroll and reading; segmenting; highlighting; decorative animation; spacing or retrieval; teaching agents; generation or notes; self-paced | 4 irrelevant; 86 mostly irrelevant; 7 irrelevant; 5 with one useful; **0; 0; 0**; 3 irrelevant |
| PubMed, 9 further queries | Saving and memory offloading; highlighting; Dunlosky; Cepeda; and similar | Saving 6, offloading 4, highlighting 3 with one useful, Dunlosky 1, Cepeda 2, photo-taking **0** |
| OpenAlex | Keyword search | Refused (429, daily limit). Single-record look-up worked |
| **Empty for our two key questions** | Decorative page intro as the thing tested; sideways swipe vs vertical scroll with comprehension, short text, phone | Nothing |

PubMed and PubMed Central supplied several records above; each has its DOI or PMC link.

## Walls

One try each; nothing read from any of them.

- **Publisher sites not opened (known to bar or block automated reading):** ScienceDirect, SpringerLink, Taylor & Francis, Sage,
  American Psychological Association, Wiley. This is why Rey 2012, Sundararajan & Adesope, Höffler & Leutner, Tversky, Schneider,
  Mayer & Estrella and Plass are NOT READ.
- **403 (refused):** commons.und.edu (network meta-analysis PDF); www.ideals.illinois.edu (its robots file);
  ialab.it.monash.edu (Braganza 2009, multi-column sideways reading: a paper worth getting by hand).
- **Bot check:** fis.leuphana.de. **Bars our crawler in its robots file:** is.mpg.de.
- **Empty page without scripts:** nva.sikt.no (Haverkamp full text), rex.libraries.wsu.edu (Sundararajan thesis).
- **No response:** opus.bibliothek.uni-augsburg.de.
- **Known walls, not tried:** eric.ed.gov, core.ac.uk, escholarship.
- **Copies on ResearchGate, Scribd and wikicap.ulb.be** appeared in searches and were not opened (mirrors).

No page tried to give me instructions.
