# First-visit landing flow: use cases and paths through existing content

Written 2026-12-13 for `research/21-landing`. Reading time: about 20 minutes (`bite`). The machine-readable twin is
`paths.json` in this folder; every slug, excerpt and referral line in both files was copied from
`relish-og/src/articles/content/*.json` (branch `feat/og-cutesy` worktree) and checked by a script: 31 leaves, 0 mismatches
(the script compares each excerpt with the value at its JSON path, checks it is 40 words or fewer, checks every
`/articles/<slug>` target exists, and checks each referral equals the article's `careLine` field character for character).

**The point in one line.** Six tap-able reasons, each with up to five "what's the hard part?" answers, give a fitting
article and one next step to 102 of the 151 audited people, partly serve 16 more, and leave 33 with nothing; most of
those 33 are content gaps, not flow gaps.

## How to read this file

- **The 151 rows** are the personas and use cases in `research/20-first-customer/raw/persona-coverage-audit.md`:
  45 first-customer sub-personas (`FC-01`..`FC-45`: Indian women aged about 40 to 65, mostly in the US, wanting to
  lose 10 to 15 lb), 30 later personas (`LP-01`..`LP-30`), and 76 use cases (`UC-01`..`UC-76`). `devdash/curated/people.md`
  summarises the same 151.
- **The finder** is the existing type-your-reason search box (`src/articles/recommend.js`). It matches typed words
  against hand-written phrase lists (`src/articles/lexicon.json`) and raises a help card (`src/content/safety.json`)
  first when the words match a safety phrase.
- **Safety cards** that exist: `crisis` (suicide and crisis lines), `ed` (eating disorder; the US helpline ANAD,
  the National Association of Anorexia Nervosa and Associated Disorders), `medical` (emergencies only: chest pain,
  fainting, very high sugar readings), `food` (no money for food). There is **no card** for pregnancy, GLP-1 drugs,
  diabetes medicines or a child's weight. For those leaves the flow shows the article's own `careLine` (its
  "when to see someone" sentence) as the referral line, quoted verbatim in `paths.json` under `referral`.
- **GLP-1 drugs** are the injected weight-loss and diabetes medicines (semaglutide, sold as Ozempic or Wegovy;
  tirzepatide, sold as Mounjaro). They copy a gut hormone, glucagon-like peptide 1, that slows the stomach and turns
  appetite down. **PCOS** is polycystic ovary syndrome, a hormone condition with irregular periods and insulin
  resistance. **OB** is an obstetrician. **SNAP** is US food-stamp benefits.
- **Lapse is not relapse.** A *lapse* is one off-plan meal; a *relapse* is giving up the whole plan because of it.
  The house rule is that every fat-loss path must carry this idea and a referral line. Where the leaf's own article
  does not (grep for "laps" returns 0), its next step does; the table says which.

## 1. Level 1: the six reasons, and why these six

| # | Label on the button | id | Rows with a full fit | What it gathers |
|---|---|---|---|---|
| 1 | 🌱 I'd like to lose some weight, without the misery | `weight` | 26 named, and in practice all 45 FC rows (the audit says every one of them wants 10 to 15 lb) | weight, diets, snacks, events, GLP-1 |
| 2 | 💛 My relationship with food feels off | `food-feelings` | 13 | stress eating, guilt, food noise, bingeing, body comments |
| 3 | 🩺 A health number or a diagnosis is worrying me | `health` | 31 | sugar, heart, thyroid and PCOS, iron, "eat better" |
| 4 | 🍲 I'm feeding other people (family, kids, a parent) | `family` | 6 full, 3 partial | the cook's view of the plate |
| 5 | 🌗 My body or my life is changing | `life` | 14 | menopause, pregnancy, ageing, grief, moving |
| 6 | 🥘 I want to eat well day to day (cooking, time, money, fasts) | `everyday` | 22 | cooking skill, time, money, fasts and festivals, strength |

Always visible underneath, in quieter type:

- **"Something else? Type it in your own words"** → the existing finder (its safety phrases still raise the cards).
- **"Just curious. Teach me how you know what's true"** → `how-we-know` (excerpt: "Ask what kind of study it was
  before asking what it found.", `how-we-know.json skim[0]`), next `forward-checker`. It serves UC-60 and UC-61
  (WhatsApp forwards, turmeric and vinegar claims). I made it a quiet link rather than a seventh button because only
  2 of 151 rows need it, and the brief caps the first screen at six.
- **"Skip, just let me look around"** → closes the flow.

**Why these six and not others.**
- *Health number* and *weight* are the two biggest blocks (31 and 26 named rows; weight is really all 45 FC rows).
  The audit's finding that "clinical words thrive, but the core ask fails" is about *typing*: "I want to lose 15
  pounds" goes to the teen article because the bare "15" matches a teen topic. A button cannot misroute, so the
  flow fixes UC-08, UC-32, UC-33, UC-52, UC-55, UC-69 and UC-71 without touching the finder.
- *Relationship with food* is kept separate from *weight* on purpose. If guilt and bingeing sat under "lose weight",
  a person with an eating disorder would be walked through a weight menu first. Separate, they meet the `ed` card
  at once.
- *Feeding other people* names the double-meta gap D-01 in `meta-gaps.md`: she is the cook, not only the eater.
  Few rows say it outright, but it is the frame for most FC rows.
- *Life is changing* gathers events (menopause, a baby, a death, a move) that a person names before any symptom.
- *Everyday* collects the practical asks. Fasts and festivals are here, not under health, because 11 rows (Navratri,
  Karva Chauth, Ramadan, Diwali, Paryushan) come as a calendar event, not as a condition.
- **Rejected:** "I want to get stronger" as a top-level button (4 rows; it fits as a leaf under *everyday*);
  "Fix my gut" from the current popup (UC-49, UC-50 only, and no gut leaf beats the finder for it; it goes to
  "Something else"); "Understand nutrients" (no row asks for it; reachable from `h-doctor`'s next step `/nutrients`).

## 2. Before and between the levels: two optional follow-ups

- **Age, asked once before level 1** ("Which fits you? under 18 / 18-59 / 60+ / skip"):
  - *Under 18*: the whole `weight` reason is hidden. No weight-loss path exists for minors. Teens see teen variants
    (`teen-fuel`, `back-to-school-lunches`), and the finder's `ed` card stays one tap away.
  - *60+*: the `older` wording in each leaf's `variants` is used, and `l-older` moves to the first slot of `life`.
- **After a `weight` leaf is picked: "Anything we should know first?"** (optional chips)
  - "I take insulin or diabetes pills" → show the `diabetes-family-kitchen` careLine above the aha. It warns that
    lows are a real risk (on insulin or a sulfonylurea, a pill that makes the pancreas release insulin, cutting
    carbohydrate can push blood sugar too low). This closes the audit's unsafe rows FC-07 and UC-23.
  - "I've had an eating disorder" → `ed` card and `recovery-first` *instead of* any weight leaf (FC-38).
  - "I'm pregnant or breastfeeding" → no weight leaf; go to `l-baby`.

## 3. Level 2: every leaf

Columns: the hard-part label; the aha (what should click); the article and the verbatim excerpt with its JSON path;
the next step; safety. Every excerpt is 19 words or fewer. "Ref" means the article's careLine is shown as the
referral line (full text in `paths.json`). Minutes is the time on the aha screen.

### 1. 🌱 Weight (adults only)

| id | Hard part | Aha | Article · excerpt · path | Next | Safety, lapse |
|---|---|---|---|---|---|
| w-start | I don't know where to start | You change the shape of dinner, not a number. | `lose-fat-keep-your-mind` · "Build the plate: half sabzi, a quarter protein, a quarter rice or roti." · `skim[1]` | `/plate/build` | Ref (ANAD, registered dietitian). Lapse in article. 1 min |
| w-diets | I've tried every diet and it all came back | Regain is how diets usually end; the fix is structure. | `after-the-diet` · "So if the weight came back, that's the diet's failure rate, not your character." · `sections[0].steps[2].beats[1]` | `lose-fat-keep-your-mind` | Ref (ANAD). Lapse via next step. 1 min |
| w-snacks | Snacks and sweets keep winning | Packets are built to be overeaten; add a real option rather than ban. | `less-junk-no-war` · "Packets are built to be easy to overeat; that's design, not weakness." · `skim[1]` | `one-slip-not-the-day` | Ref (ANAD, 988). Lapse via next step. Late-night variant: `after-dinner-meetha`. 1 min |
| w-event | A wedding or a big family event is coming | A crash diet makes hunger louder; the tailor is the shortcut. | `wedding-season` · "If an outfit needs to fit, that's the tailor's job, not your stomach's." · `sections[0].steps[4].beats[0]` | `aunty-comments` | Ref (ANAD). Lapse in article. 1 min |
| w-glp1 | I'm on a weight-loss injection | The drug turns hunger down, so protein needs a plan. | `glp1-companion` · "Eat protein first, in small meals, and sip fluids all day." · `skim[0]` | `lose-fat-keep-your-mind` | Ref (call your prescriber; ANAD). Lapse via next step. 2 min |
| w-noweight *(quiet line)* | Honestly, I'd rather skip the weight talk | Blood pressure, sugar and energy improve with no weight goal. | `eat-well-skip-weight-talk` · "No weight goal here: eat dal, sabzi, curd and fruit for blood pressure and energy." · `skim[0]` | `/plate/build` | Ref. Not a fat-loss leaf. 1 min |

### 2. 💛 Relationship with food

| id | Hard part | Aha | Article · excerpt · path | Next | Safety |
|---|---|---|---|---|---|
| f-stress | I eat when I'm stressed, sad or lonely | Stress hunger lands hours later: plan the evening. | `after-the-bad-day` · "Your 8 pm chips craving is biology being dramatic, not a character flaw." · `sections[0].steps[3].beats[1]` | `comfort-on-rotation` | Ref (988, Tele-MANAS 14416, India's mental-health line). Tone gap: office-framed. |
| f-guilt | I feel guilty after I eat | Guilt names an act; shame names you. | `the-voice-after-dessert` · "Shame says 'I am bad.' Guilt says 'I did a thing.'" · `sections[0].steps[1].beats[1]` | `one-slip-not-the-day` | Ref (ANAD, 988). |
| f-noise | I think about food all day | Banning a food makes it louder. | `after-the-diet` · "Forbidden food is louder food." · `sections[1].steps[1].beats[1]` | `when-hunger-is-lying` | Ref (ANAD). Home of the popup's "normal around food again" (UC-17, which the finder misses). |
| f-binge | Once I start, I can't stop | Help needs no diagnosis first; treatment is talking, not a diet. | `is-this-binge-eating` · "You don't need every box ticked to deserve help." · `sections[1].steps[3].beats[1]` | `recovery-first` | **`ed` card** first. 2 min |
| f-comments | People comment on my body or my plate | Decide two replies before the party. | `aunty-comments` · "Pick one light reply and one firm reply before the party." · `skim[0]` | `no-aunty-im-full` | Ref (ANAD, 988). Gap when the commenter is her daughter or mother-in-law. |

### 3. 🩺 A health number or diagnosis

| id | Hard part | Aha | Article · excerpt · path | Next | Safety |
|---|---|---|---|---|---|
| h-sugar | Blood sugar: prediabetes or diabetes | Keep the rice, change the order. | `prediabetes-first-steps` · "Eat sabzi and dal first, rice or roti last: same thali, new order." · `skim[0]` | `diabetes-family-kitchen` | Ref (A1c, the 3-month blood-sugar average, of 6.5% or more → clinician). Insulin chip adds the hypo line. 2 min. Variants: `tortilla-stays`, `rice-stays-bowl-changes`, `dal-bhat-new-home`, `metformin-or-the-walk` |
| h-heart | Blood pressure or cholesterol | Salt rides in on the extras; keep one, not four. | `heart-in-a-desi-kitchen` · "Keep one salty extra on the table, and taste before you salt." · `skim[0]` | `/plate/build` | Ref (chest pain → 911). |
| h-hormones | Thyroid or PCOS, and nothing seems to work | The thyroid explains a few pounds, mostly water. | `thyroid-myths` · "The American Thyroid Association says about 5 to 10 pounds of weight gain may be related to the thyroid." · `sections[0].steps[1].beats[0]` | `pcos-without-panic` | Ref (endocrinologist, pharmacist). Under 18: use `pcos-without-panic skim[0]` (no weight words). |
| h-tired | I'm tired all the time, or my iron is low | Chai with a meal blocks iron; move it. | `iron-food-or-tablet` · "So: chai between meals, lemon on the chana." · `sections[1].steps[1].beats[2]` | `more-energy-honestly` | Ref (find the cause; tablets only on advice). |
| h-doctor | My doctor just said "eat better" | Ask which number; each number has one page. | `doctor-said-eat-better` · "Question one: which number made you say that?" · `sections[0].steps[1].beats[0]` | `/nutrients` | Ref. The article itself routes liver, uric acid, iron, thyroid, sugar, heart. |

### 4. 🍲 Feeding other people

| id | Hard part | Aha | Article · excerpt · path | Next | Safety |
|---|---|---|---|---|---|
| fam-diabetes | Someone at home has diabetes | Same pot, different plate. | `diabetes-family-kitchen` · "Change the plate, not the pot: more sabzi and dal, a smaller mound of rice." · `sections[0].steps[1].beats[1]` | `one-pot-three-plates` | Ref (insulin and sulfonylurea lows). |
| fam-kids | My kids are picky or always want snacks | You decide what and when; they decide how much. | `toddler-table` · "you decide what, when and where food is served; your child decides how much, and whether." · `sections[1].steps[0].beats[1]` | `back-to-school-lunches` | Ref (paediatrician). **Child's weight**: no weight path; show "Worried about a child's growth or eating? See your paediatrician." (`one-pot-three-plates` careLine) and go to `change-the-house-gently`. |
| fam-house | I want the whole house to eat better, without a fight | Add before you remove; one dish a week. | `change-the-house-gently` · "Add a dish before you take one away; change one shared dish a week." · `skim[1]` | `/plate/build` | Ref (dietitian before changing a patient's salt or sugar; ANAD). |
| fam-parent | I'm caring for an ageing parent | Cook once, pull a soft low-salt portion; the caregiver needs a plan too. | `feeding-a-parent` · "Cook one base, then pull a soft, low-salt portion for your parent." · `skim[0]` | `strong-at-65` | Ref (Eldercare Locator). Dementia variant: `dementia-at-the-table`. |
| fam-everyone | Everyone at the table wants something different | One dal, plated three ways. | `one-pot-three-plates` · "You are not a short-order cook." · `sections[0].steps[0].beats[2]` | `/diya` | Ref. |

### 5. 🌗 Body or life changing

| id | Hard part | Aha | Article · excerpt · path | Next | Safety |
|---|---|---|---|---|---|
| l-midlife | Midlife and menopause | Falling estrogen changes calcium: curd, ragi and lifting matter more. | `menopause-bones` · "After menopause, falling estrogen means you absorb less calcium and lose more of it." · `sections[0].steps[3].beats[0]` | `women-who-lift` | Ref (bone scan, any bleeding after menopause). Gap: weight, belly, hot flushes. |
| l-baby | I'm pregnant, or there's a new baby at home | A little more food from the second trimester; the OB leads. | `expecting` · "Eat a little more from the second trimester; small, plain meals help nausea." · `skim[1]` | `fourth-trimester` | Ref (OB or midwife leads). Postpartum: `fourth-trimester skim[0]` with its maternal-mental-health hotlines. 2 min |
| l-older | I'm getting older and want to stay strong | More protein, spread out, because the appetite is smaller. | `strong-at-65` · "Spread protein through the day: curd at breakfast, dal at lunch, egg or paneer at tea." · `skim[0]` | `/for/elders` | Ref (eating less without meaning to; swallowing). |
| l-loss | I've lost someone | Small, soft, regular food is the whole goal. | `when-grief-takes-appetite` · "Aim for small, soft, regular food; a few spoons count." · `skim[0]` | `eating-alone-after` | Ref (988, Tele-MANAS). 2 min. Gap: grief overeating. |
| l-move | New country, new city or a new home | Keep the dal and the atta; the drift is in drinks and packets. | `new-country-plate` · "Keep dal with rice or roti, and water or chaas as your drink." · `skim[0]` | `new-city-new-kitchen` | Ref (211). Tone gap: student-framed. |

### 6. 🥘 Day to day

| id | Hard part | Aha | Article · excerpt · path | Next | Safety |
|---|---|---|---|---|---|
| d-cook | I don't really know how to cook | Ten dishes, easiest first. | `first-time-cook` · "Learn ten dishes in order, starting with eggs, rice and dal." · `skim[0]` | `/play` | Ref. |
| d-busy | No time; I end up ordering in | Plant, protein, starch, on repeat. | `easy-default-meals` · "Every meal is a plant, a protein and a starch. Same formula, every time." · `skim[0]` | `/plate/build` | Ref. Shift workers: `night-shift-plate`. |
| d-money | Money for food is tight | Frozen sabzi and dried dal are not second best. | `budget-desi-week` · "Frozen sabzi is not second best." · `sections[1].steps[2].beats[0]` | `last-week-of-the-month` | **`food` card** first. 2 min |
| d-fasts | Fasts and festivals | Keep your fast; add protein; plan medicines first. | `fasting-season` · "Add protein: dahi, paneer, peanuts, rajgira or kuttu with every vrat meal." · `skim[1]` | `festival-season` | Ref (insulin or pills → doctor first; fast as weight control → ANAD). Variants: `ramadan-nights`, `lent-and-the-long-fast`, `fasting-with-medicines`. |
| d-strong | I want to get stronger | Lifting needs a full dinner. | `women-who-lift` · "Lifting needs a full dinner, not a smaller one." · `sections[2].steps[2].beats[1]` | `/active` | Ref. Men: `/for/lifters`, `/for/dads`; 60+: `/for/elders`; teens: `teen-fuel`. |

**Count:** 30 leaves under the six reasons, plus one quiet leaf (`w-noweight`) and the quiet `curious` link.

## 4. Leftovers: asks that fit no leaf, and where they go now

| Ask (row) | Where it goes now | Why no leaf |
|---|---|---|
| Gut: constipation, bloating after dal (UC-49, UC-50) | "Something else" → finder (`gut-trouble` thrives there) | No room under *health*; the finder handles it |
| Allergy, coeliac (gluten damages the gut), vegan, sober-curious, cancer treatment, wheelchair, low vision, ARFID (avoidant/restrictive food intake disorder) (LP-13..15, 19..21, 24, 28) | Finder; most reach a fitting article there (`gluten-free-desi-kitchen`, `chemo-week-kitchen`, `cook-from-your-chair`, `cook-by-feel-and-sound`, `is-it-arfid`, `dry-month-plate`) | Too many small groups for six buttons; the finder already serves them |
| Someone else runs the kitchen: mother-in-law, husband (FC-21, UC-03) | `fam-house` (partial) | Content gap: no article for the woman who doesn't control the pot |
| Daughter polices her food (FC-31) | `f-comments` (partial) | Content gap ("daughter": 0 article files) |
| Hot flushes, knee osteoarthritis (wear of the knee cartilage), hysterectomy, dentures, metal taste (FC-41, UC-13, UC-38, UC-68, UC-47, UC-48) | `l-midlife` / `l-older` partly; others nothing | Content gaps, audit gaps 7 and 15 |
| Chai sugar (UC-06) | nothing | `chai-and-coffee-math` covers caffeine only |
| She eats last, eats the kids' leftovers, tastes while cooking (UC-73..75) | nothing | Content gap (meta-gaps M-02..M-04) |
| "My sugar goes low at night", "I stopped eating for days", "I am sad all the time" (UC-24, UC-66, UC-67) | Finder, which raises no card for these today | **Safety gap**: needs `medical`/`crisis` phrases, not a leaf |
| Native-script queries, WhatsApp-only, "my daughter set this up" (FC-11, FC-14, UC-56, UC-57, UC-59) | nothing in script | Language gap; see §6 |
| Visiting grandparent from India (FC-30) | `l-move` (student frame) | Content gap (M-24) |
| Food names (jalebi, pani puri), Gujarati sweetness, Ayurveda, yoga, trans people on hormones (UC-62, 64, 65, 70, 76, LP-26, LP-29) | Finder misses | Lexicon and content gaps |

## 5. Age and stage variants

- **Teens (under 18): no weight-loss path at all.** The `weight` reason and every `w-*` leaf are hidden. `h-hormones`
  swaps its excerpt for `pcos-without-panic skim[0]` ("No single diet wins for PCOS; dal, roti, sabzi and curd
  qualify."), because the thyroid excerpt mentions pounds of weight. `d-strong` goes to `teen-fuel`; `f-binge` keeps
  the `ed` card first; `l-baby` routes a pregnant teen through the finder (lexicon topic `pregnant-teen`). A parent
  asking about a *child's* weight gets the paediatrician line and `change-the-house-gently`, never a weight article.
  Note: the finder's minor guard leads to slugs `kid-weight-worry` and `before-you-diet-at-15` that do not exist
  (audit LP-07); the flow avoids them.
- **Older adults (60+):** shorter labels and one step: `l-older` first in *life*; the insulin chip is pre-asked for
  *weight* and *health*; `d-strong` points to `/for/elders` and `strong-at-65` ("Chair stands count."); `fam-parent`
  stays the same. Tone gaps to fix in content: `f-stress` (office), `l-move` (campus), `w-event` (no mother-of-the-bride
  version).
- **Pregnant or postpartum:** picking the "pregnant or breastfeeding" chip skips every weight leaf. `l-baby` uses
  `expecting` during pregnancy and `fourth-trimester` after birth; both careLines name the OB or midwife, and the
  postpartum one gives Postpartum Support International (1-800-944-4773) and the National Maternal Mental Health
  Hotline (1-833-852-6262). `d-fasts` already says "pregnant ... plan any fast with your doctor first".

## 6. Coverage table (151 rows)

Method: each audit row was assigned by hand to every leaf whose article appears in that row's "Served by" column or
plainly fits its ask; "partial" means the leaf helps but the row's verdict reason (tone, missing piece) still stands.
This is my judgment, not a test run; a second reader should spot-check it.

**Totals: 102 rows have at least one full fit, 16 have only partial fits, 33 have none.**

| Leaf | Full | Partial | Rows |
|---|---|---|---|
| w-start | 16 | 0 | FC-02, 07, 16, 17, 38 (via the ed chip), 44; LP-01; UC-08, 09, 10, 11, 23, 32, 58, 69, 71 |
| w-diets | 3 | 1 | FC-18, FC-36, UC-18, UC-19~ |
| w-snacks | 2 | 1 | FC-18, FC-34, UC-37~ |
| w-event | 2 | 0 | FC-35, UC-33 |
| w-glp1 | 3 | 0 | FC-09, FC-27, UC-05 |
| w-noweight | 1 | 0 | LP-25 |
| f-stress | 3 | 2 | FC-18, FC-20~, UC-14, UC-15, UC-67~ |
| f-guilt | 1 | 0 | UC-36 |
| f-noise | 3 | 0 | UC-04, UC-16, UC-17 |
| f-binge | 3 | 0 | FC-37, LP-12, UC-07 (LP-07, the teen who wants to diet, is served by the age gate, not this leaf) |
| f-comments | 2 | 2 | UC-34, UC-35, FC-31~, UC-32~ |
| h-sugar | 12 | 3 | FC-01, 02, 10, 13, 22, 39, 43; LP-02, LP-04; UC-01, 25, 27; UC-26~, 28~, 29~ |
| h-heart | 9 | 0 | FC-05, 10, 15, 26, 39; LP-03, LP-05; UC-43, UC-44 |
| h-hormones | 6 | 0 | FC-04, 08, 23, 45; UC-39, UC-40 |
| h-tired | 3 | 0 | FC-05, FC-24, UC-42 |
| h-doctor | 4 | 0 | FC-06, FC-25, LP-23, UC-41 |
| fam-diabetes | 2 | 0 | FC-02, UC-30 |
| fam-kids | 0 | 0 | none of the 151 rows is a parent of young children: the audit did not sample them (a gap in the audit, not proof nobody needs it) |
| fam-house | 0 | 3 | FC-01~, FC-21~, UC-03~ |
| fam-parent | 3 | 0 | FC-12, FC-29, UC-53 |
| fam-everyone | 2 | 0 | FC-29, UC-31 |
| l-midlife | 4 | 5 | FC-03, 24, 28; UC-45; FC-08~, LP-01~, UC-11~, UC-12~, UC-68~ |
| l-baby | 2 | 0 | LP-17, LP-18 |
| l-older | 2 | 2 | FC-03, LP-08, FC-40~, UC-47~ |
| l-loss | 5 | 1 | FC-03, FC-19, LP-27, UC-51, UC-52, FC-20~ |
| l-move | 3 | 0 | FC-13, LP-11, UC-55 |
| d-cook | 2 | 0 | LP-06, LP-11 |
| d-busy | 4 | 0 | FC-17, LP-22, UC-54, UC-72 |
| d-money | 2 | 0 | FC-42, LP-16 |
| d-fasts | 11 | 2 | FC-04, 07, 10, 32, 33, 34; LP-30; UC-02, 20, 21, 22; FC-06~, UC-63~ |
| d-strong | 3 | 1 | FC-44, LP-10, UC-46, LP-09~ |
| curious (quiet) | 2 | 0 | UC-60, UC-61 |

**Rows served by no leaf (33):** FC-11, FC-14, FC-30, FC-41; LP-13, LP-14, LP-15, LP-19, LP-20, LP-21, LP-24, LP-26,
LP-28, LP-29; UC-06, UC-13, UC-24, UC-38, UC-48, UC-49, UC-50, UC-56, UC-57, UC-59, UC-62, UC-64, UC-65, UC-66, UC-70,
UC-73, UC-74, UC-75, UC-76.

Reading the 33:
- **10 are served by the finder, not the flow** (LP-13, 14, 15, 20, 21, 24, 28, UC-49, UC-50 and LP-19 partly): the
  "Something else" link is their path. That is by design.
- **5 are language or tech** (FC-11, FC-14, UC-56, UC-57, UC-59). The flow is the cheapest fix the site has for them:
  translating 6 reason labels and 30 leaf labels into Hindi, Gujarati, Bengali and Tamil is a small, checkable job,
  and tapping a button needs no script support in the finder. The excerpts would still be English until a reviewed
  translation exists.
- **2 are safety routing** (UC-24 low sugar at night, UC-66 not eating for days; UC-67 "sad all the time" is only
  partly served by `f-stress`): these need `medical` and `crisis` phrases in the finder, not leaves.
- **The other 16 are content that does not exist yet**: hot flushes, knees, chai sugar, metal taste, the cook
  who eats last, Gujarati and regional food, Ayurveda, yoga, trans people on hormones, the visiting grandparent.
  They match gaps 3, 7, 10, 11, 13 and 15 in the audit and M-02..M-08, M-13, M-21, M-22, M-24 in `meta-gaps.md`.

## 7. Defaults I took (each reversible in `paths.json`)

- Six reasons, not five: dropping *everyday* would orphan 22 rows, and dropping *life* would hide grief and pregnancy
  behind the finder. To go to five, merge *life* into *health* and *family*.
- Fat-loss leaves whose own article lacks the lapse idea (`w-diets`, `w-snacks`, `w-glp1`) send their next step to an
  article that has it (`lose-fat-keep-your-mind` or `one-slip-not-the-day`). The cleaner fix is one lapse beat in
  `after-the-diet`, `less-junk-no-war` and `glp1-companion`.
- No safety card on `f-stress`, `f-guilt` or `l-loss`: these are common feelings, and a crisis card on every tap would
  read as alarm. Their careLines already carry 988 and Tele-MANAS. The `ed` card shows only on `f-binge`, the `food`
  card only on `d-money`.
- `/diya` (Work with Diya) is used once, as the next step of `fam-everyone`. It is not offered on any medical or
  eating-disorder leaf, because Diya is not named as a licensed dietitian.
- The existing `WhyPopup.jsx` sends "lean out and feel lighter" to `lose-fat-keep-your-mind`, which agrees with
  `w-start`; its "normal around food again" choice should point to `f-noise` instead of the finder, which matches
  nothing for that sentence.
