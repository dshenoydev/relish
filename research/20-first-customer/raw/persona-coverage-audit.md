# Persona coverage audit: who thrives on Relish, who fails, where, and why

Written 2026-12-13. Read-only audit of the git worktree `D:\Users\ashenoy00000\PycharmProjects\relish-og`
(branch `feat/og-cutesy`, 302 article JSON files in `src/articles/content/`). Nothing in that worktree was edited.
One side effect to know about: `scripts/articles/why.mjs` writes its own scratch copy of the finder to
`relish-og/node_modules/.cache/recommend.why.mjs` each time it runs. That path is in `node_modules`, so git ignores it.

Reading time: about 35 minutes (`deep` if you read the finder log in section D line by line; `bite` if you read
only sections E and F).

## How to read this file

- **The first customer.** Indian women aged about 40 to 65, mostly in the US diaspora, who want to lose
  10 to 15 lb (pounds; 1 lb is about 0.45 kg) and a better relationship with food. They will arrive through the
  owner's personal network.
- **The finder** is the "I'm coming to Relish because..." search box (`src/articles/recommend.js`).
  - It does not use AI. It cuts the typed sentence into word stems, matches them against hand-written phrase lists
    (`src/articles/lexicon.json`, called "topics"), and scores every article against them.
  - It first checks the sentence against safety phrase lists (`src/content/safety.json`). A match shows a
    help card: crisis, ed (eating disorder), medical or food (no money for food).
  - Every query below was run with `node scripts/articles/why.mjs "<query>"` from the worktree.
  - That script fixes the month to October (`recommend(q, { month: 10 })`). So seasonal articles such as
    `halloween-candy` get an October boost in these results. In other months a different seasonal article would
    leak into the results instead.
  - "best" is the top article and "more" is the next three. `matched=false` means no topic fired, so the page
    falls back to a generic list.
- **Verdicts.**
  - **Thrives**: a fitting article or tool exists, and her own words reach it.
  - **Partly served**: something useful exists, but it is the wrong frame, thin, or only reached with clinical
    words.
  - **Fails**: nothing fitting was found by at least two searches (a grep of the content and a finder query, both
    named in the row), or the route that does fire is wrong or unsafe.
- **Failure-mode codes**:
  - `missing`: content missing.
  - `unreach`: the content exists but her words do not reach it.
  - `tone`: wrong tone or the wrong persona frame.
  - `lang`: language.
  - `tech`: tech barrier.
  - `unsafe`: the route could cause harm.
  - `human`: needs a human, such as a dietitian, doctor or coach.
- **Persona ids** such as P-G1 and P-L9 are from `research/12-personas/README.md`.
  - P-G1: lose fat without obsessing.
  - P-L9: perimenopause or menopause.
  - P-H7: Hindu fasting observer.
  - P-H10: regional kitchens.
  - P-H12: reader of WhatsApp forwards.
  - P-F9: non-native English reader.
- **Grep counts.** Each count is the number of article files (out of 302) whose text matched, case-insensitive,
  with `grep -ril <term> src/articles/content`.

## 0. Surfaces found (what exists today)

| Surface | Where | What it offers the first customer |
|---|---|---|
| Articles (302) | `src/articles/content/*.json` | The core library. Relevant ones: `lose-fat-keep-your-mind` (P-G1; no-count plate, a "lapse is not a relapse" section, a careLine that names the ANAD eating-disorder helpline and says to see a registered dietitian), `menopause-bones`, `prediabetes-first-steps`, `diabetes-family-kitchen`, `festival-season`, `fasting-season`, `fasting-with-medicines`, `thyroid-myths`, `pcos-without-panic`, `fatty-liver`, `heart-in-a-desi-kitchen`, `glp1-companion`, `aunty-comments`, `the-voice-after-dessert`, `after-the-diet`, `women-who-lift`, `feeding-a-parent`, `when-grief-takes-appetite`, `eating-alone-after`, `forward-checker`, `many-kitchens` |
| Audience pages | `src/content/audiences.json` | 10 ids: lifters, endurance, curious, dads ("For dads (and everyone) 40 and up"), teens, students, pros, elders ("65 and strong"), no-plan, cooks. **None is for women, midlife or menopause.** |
| Safety cards | `src/content/safety.json` | crisis, ed, medical, food |
| Goal tracks | `src/config/lean.js`, `strength.js`, `longevity.js`, routed in `src/App.jsx` lines 60-62 | `/lean` ("Lean Out & Feel Light") is a tile on the home page (`src/home/OgHome.jsx` line 41) and the target of "I want to lean out and feel lighter" in `src/home/WhyPopup.jsx` line 12. Its step 01 says: "Use a real TDEE calculator", "Track honestly for 10 days at that number, weigh weekly", "Adjust by ±100 cal". TDEE means total daily energy expenditure, the calories you burn in a day. See gap 2. |
| Voices | `src/articles/voices.js` (sister, quick, easy, playful, deep); 290 files in `src/articles/voices/` | An "Easy read" voice exists. No Hindi, Gujarati, Tamil, Bengali or Urdu voice. |
| Arcade (15 games) | `src/play/registry.js` | thali-match, twin-plates, kitchen-rush, gut-run, sleep-defense, garden-plot, more-or-less, complete-the-set, knead-the-dough, pantry-tetris, spice-spell, myth-busters, thali-deck, kitchen-garden, from-scratch. All use Indian food art. None is about a weight goal, menopause or emotional eating (by design: ungraded, no streaks). |
| Plate builder | `src/plate/build/` | `foods.json` holds 3 Indian staples ("Roti / chapati", "Wholewheat roti", "Lentils (dal), cooked"). `world-foods.json` (USDA FNDDS plus IFCT 2017, the Indian Food Composition Tables) holds dosa, idli, sambar, upma, poha, rasam, kadhi, paratha and biryani. No thepla, dhokla or khichdi was found by grep. The house rule (`docs/plate-builder.md`) shows energy for one plate only. |
| Nutrient atlas | `src/nutrients/` | Pages for single nutrients (calcium, iron, vitamin D and so on). Useful for the curious, not for a weight goal. |
| Future You | `src/you/` (`rates.json`, `plan.js`, `ActivityFinder.jsx`) | A sheet of abilities, never a body. `plan.js` holds the only `wa.me` (WhatsApp) share link in `src/`. |
| Active mode | `src/active/missions.json` (84 missions) | Includes seated missions ("Five-minute seated stretch", "One-song chair dance", "A short walk after dinner"). None is labelled for knee pain or arthritis (grep `knee|arthrit` in missions.json: 0). |
| Glossary (177 terms) | `src/content/glossary.json` | Has Vrat, Navratri, Diwali, Sankranti, Sadya, Nani, Aunty, Dhokla, Kadhi, HbA1c, PCOS, Thyroid, Fatty liver, Lapse, Relapse. **No Menopause, Perimenopause, Osteoporosis, Osteoarthritis, Ekadashi, Karva Chauth or Prasad entry.** |

## A. First-customer sub-personas (45)

"Served by" names only slugs and files that were seen. "Finder" gives the realistic query and its best result, then
the "more" results. Full output is in section D.

| # | Sub-persona | Served by (seen) | Finder: query → best (more) | Verdict | Failure mode |
|---|---|---|---|---|---|
| FC-01 | Gujarati, vegetarian, prediabetes, joint family where her mother-in-law cooks | `prediabetes-first-steps`, `change-the-house-gently`, `in-laws-kitchen` (written for P-H9, a non-South-Asian partner) | "Gujarati thepla dhokla farsan" → **(none)**, matched=false; "Gujarati food is sweet" → **(none)** | Partly | `missing` (grep Gujarati: 1 file, `many-kitchens`; "sweet dal": 0), `tone` |
| FC-02 | Punjabi, non-veg, type 2 diabetes on metformin, empty nest, "lose 15 lb" | `diabetes-family-kitchen`, `metformin-or-the-walk`, `lose-fat-keep-your-mind` | "I want to lose 15 pounds" → **teen-fuel** (when-grief-takes-appetite, strong-at-65, cook-like-you-play) | Partly | `unreach` (pounds misroute, gap 1) |
| FC-03 | Tamil, vegetarian, post-menopause, knee osteoarthritis, widowed | `menopause-bones`, `strong-at-65`, `when-grief-takes-appetite` | "osteoarthritis" → **(none)**; "ghutno mein dard" (Hindi: pain in the knees) → low-spoon-kitchen | Partly | `missing` (grep osteoarthritis: 0; "joint pain": 0) |
| FC-04 | Jain, hypothyroid, keeps Paryushan (an 8 to 10 day Jain fasting festival) | `vegetarian-and-jain-gaps`, `thyroid-myths`, `fasting-season`, `jain-at-the-work-dinner` | "Paryushan" → fasting-season; "Jain no onion garlic protein" → vegetarian-and-jain-gaps | Thrives | none |
| FC-05 | Bengali, eats fish, high blood pressure, anaemia, rice twice a day | `heart-in-a-desi-kitchen`, `iron-food-or-tablet`, `many-kitchens` | "Bengali fish curry rice" → many-kitchens (in-laws-kitchen, grandma-was-right, onam-and-ganesh) | Partly | `missing` (Bengali: 2 files; hilsa: 1, in `menopause-bones`) |
| FC-06 | Malayali Christian, coconut-based cooking, fatty liver, fasts in Lent | `fatty-liver`, `lent-and-the-long-fast` (mentions Kerala) | "Malayali food" → **(none)**; "Kerala coconut oil" → many-kitchens | Partly | `missing` (Malayal: 0 files) |
| FC-07 | Telugu, on insulin, wants to lose weight, fasts on Ekadashi (the 11th lunar day, a Hindu fast) | `fasting-with-medicines`, `fasting-season` (its careLine covers insulin) | "on insulin want to lose weight" → lose-fat-keep-your-mind (get-lean-without-losing-it, pcos-without-panic, new-year-not-new-you) | Partly | `unsafe`: `lose-fat-keep-your-mind` never says "insulin" or "medicine" (grep: 0 hits); no medical card fired |
| FC-08 | Kannadiga, PCOS (polycystic ovary syndrome) in her history, now perimenopausal, worried about her belly | `pcos-without-panic`, `menopause-bones`, `belly-fat-truth` | "perimenopause weight gain belly" → menopause-bones (**gain-weight-the-right-way**, vegetarian-muscle, recomp-for-real) | Partly | `missing` (perimenopause: 1 file), `unreach` (the word "gain" pulls in weight-GAIN articles) |
| FC-09 | Marathi, on a GLP-1 drug (Ozempic, semaglutide), nauseous | `glp1-companion` | "I am on Ozempic and nauseous" → glp1-companion | Thrives | (the "Marathi food" query returned none; see FC-22) |
| FC-10 | Pakistani, non-veg, fasts in Ramadan, type 2 diabetes, high cholesterol | `ramadan-nights`, `heart-in-a-desi-kitchen`, `diabetes-family-kitchen` | "Ramadan diabetes" → ramadan-nights (fasting-through-the-workday, fasting-season) | Thrives | none |
| FC-11 | Bangladeshi, limited English, speaks Bangla, prediabetes | `ask-in-your-language` (an English article on asking for an interpreter) | "আমার ডায়াবেটিস" ("I have diabetes" in Bengali script) → **(none)** | Fails | `lang` (no Bengali voice or search) |
| FC-12 | Sri Lankan Tamil, caregiver for her mother with dementia, no time for herself | `feeding-a-parent`, `dementia-at-the-table`, `the-waiting-room-meal` | "caring for my mother with dementia" → feeding-a-parent (good-habits-still-awake, dementia-at-the-table) | Partly | `missing`: nothing pairs the caregiver's own weight goal with caregiving |
| FC-13 | Nepali, recently immigrated, eats dal bhat, prediabetes | `dal-bhat-new-home` | (by tags: heritage, nepali, diabetes) | Thrives | none |
| FC-14 | Gujarati, WhatsApp-only, low tech, her daughter set up the link | `forward-checker` | "I only use WhatsApp" → forward-checker; "my daughter set this up for me" → one-pot-three-plates | Fails | `tech` (no `wa.me` share in article components; it appears only in `src/you/plan.js`), `lang` |
| FC-15 | Punjabi Sikh, volunteers at langar (the free community kitchen of a gurdwara), knee osteoarthritis, high blood pressure | `langar-plate`, `heart-in-a-desi-kitchen` | "knee pain arthritis walking" → low-spoon-kitchen (one-hand-kitchen, the-diet-that-fixes-everything, the-walk-after) | Partly | `missing` (osteoarthritis) |
| FC-16 | Speaks Hindi first, types in Hinglish (Hindi in Latin letters) or Devanagari script | `lose-fat-keep-your-mind` | "vajan kam karna hai" → lose-fat-keep-your-mind ✓; "वजन कम करना है" → **(none)**; "मधुमेह" (diabetes) → **(none)** | Partly | `lang` (Devanagari script is unsupported) |
| FC-17 | Night-shift nurse, 48, Kerala roots, wants to lose 10 lb | `night-shift-plate` | "night shift nurse eating" → night-shift-plate | Thrives | none |
| FC-18 | Empty nest, eats emotionally at night, history of crash diets | `after-the-diet`, `after-the-bad-day`, `the-voice-after-dessert` | "emotional eating" → after-the-bad-day (low-spoon-kitchen, meeting-day-plate, the-long-grey) | Partly | `tone`: `after-the-bad-day` is office-framed ("Four fires, one passive-aggressive email"); P-S02 |
| FC-19 | Widowed in the last year, appetite gone | `when-grief-takes-appetite`, `eating-alone-after` | "I lost my husband last year" → **first-year-retired** (he-brought-home-mithai, parkinsons-plate-and-pills); "I don't feel hungry anymore since my husband died" → when-grief-takes-appetite ✓ | Partly | `unreach` (the most common phrasing misses) |
| FC-20 | Widowed, now eats for comfort, gained weight | `eating-alone-after` | "food is my only comfort" → after-the-bad-day (comfort-on-rotation, low-spoon-kitchen) | Partly | `missing`: no article on grief-driven overeating |
| FC-21 | Joint family where the mother-in-law controls the pot | `in-laws-kitchen` (P-H9 frame), `change-the-house-gently`, `he-brought-home-mithai` | "my mother in law cooks and I can't change the food" → in-laws-kitchen (he-brought-home-mithai, expecting, first-time-cook) | Partly | `tone`: the best result is for a non-South-Asian partner learning the cuisine |
| FC-22 | Marathi, eggetarian (vegetarian plus eggs), just diagnosed with prediabetes | `prediabetes-first-steps`, `vegetarian-and-jain-gaps` | "my doctor said prediabetes" → prediabetes-first-steps; "eggetarian protein" → vegetarian-and-jain-gaps; "Marathi food" → **(none)** | Thrives | (regional thinness: Marathi 0 files) |
| FC-23 | Hypothyroid on levothyroxine, drinks chai at 6 am | `thyroid-myths` | "levothyroxine timing chai" → thyroid-myths | Thrives | none |
| FC-24 | Anaemia from heavy perimenopausal bleeding, vegetarian | `iron-food-or-tablet`, `period-week-plate` | "low hemoglobin tired" → iron-food-or-tablet | Partly | `missing`: perimenopausal bleeding as a cause is not addressed (perimenopause: 1 file) |
| FC-25 | Hyderabadi, non-veg, fatty liver found on ultrasound | `fatty-liver` | "fatty liver ultrasound" → fatty-liver | Thrives | none |
| FC-26 | Gujarati, high blood pressure, eats pickles and papad | `heart-in-a-desi-kitchen`, `broth-pickle-salt` | "blood pressure salt pickle" → heart-in-a-desi-kitchen | Thrives | none |
| FC-27 | Coming off a GLP-1 and afraid of regaining | `glp1-companion` (has an off-ramp) | "Mounjaro stopped and regained" → glp1-companion | Thrives | none |
| FC-28 | Post-menopause, osteoporosis, eats little dairy | `menopause-bones`, `bones-drug-or-dairy` | "osteoporosis calcium vegetarian" → menopause-bones | Thrives | none |
| FC-29 | "Sandwich generation": cares for her parents and for teenagers | `feeding-a-parent`, `one-pot-three-plates` | "my parents live with me" → the-car-is-the-kitchen | Partly | `unreach`, `missing` (no self-care frame for the caregiver) |
| FC-30 | Recently arrived mother or mother-in-law, here to raise the grandchildren, Hindi speaker, does not drive | `new-country-plate` (for students and immigrants) | "I just moved from India" → **visiting-family-in-india** (winter-dark-at-4, is-this-binge-eating, women-who-lift) | Fails | `lang`, `missing` (grandchildren: 0 files), `unreach` |
| FC-31 | Her daughter watches what she eats ("Mummy, no sweets") | none fitting (grep "daughter": 0 files) | "my daughter keeps telling me not to eat sweets" → he-brought-home-mithai; "my daughter says I need to lose weight" → **teen-fuel** (topics show minor-guard:parent) | Fails | `unsafe` (she is routed to teen and parent articles), `missing` |
| FC-32 | Keeps Karva Chauth (a dawn-to-moonrise waterless fast for a husband's long life), type 2 diabetes on a sulfonylurea (a pill that makes the pancreas release insulin) | `fasting-season`, `fasting-with-medicines`, `festival-season` careLine ("On insulin or a sulfonylurea? Talk to your doctor before any vrat or waterless fast like Karva Chauth...") | "Karva Chauth fast" → fasting-season | Thrives | none |
| FC-33 | Fasts all nine days of Navratri hoping to lose weight | `fasting-season` (careLine: "If a fast has started to feel like weight control, call the ANAD helpline") | "Navratri fasting diabetes" → fasting-season | Thrives | none |
| FC-34 | Diwali season, boxes of mithai (Indian sweets) arriving, her husband brings more home | `festival-season`, `he-brought-home-mithai`, `the-day-after-the-feast` | "Diwali is next week" → festival-season | Thrives | none |
| FC-35 | Her son's wedding is coming; she wants her blouse to fit and dreads body talk | `wedding-season`, `photo-day-calm`, `aunty-comments` | "wedding next month want to fit in my blouse" → wedding-season ✓; "my son is getting married and I want to lose weight" → **teen-fuel** | Partly | `unreach` (minor-guard misfire, gap 4) |
| FC-36 | Crash-diet history (fad diets, keto with cousins), yo-yo weight | `after-the-diet`, `no-best-diet` | "keto for Indian women" → after-the-diet; "I tried every diet and gained it back" → after-the-diet | Thrives | none |
| FC-37 | Binges at night; possibly binge-eating disorder | `is-this-binge-eating`, ed safety card | "I binge at night" → ed card + is-this-binge-eating | Thrives | `human` (the referral is given) |
| FC-38 | Anorexia as a teenager, now wants to lose 10 lb | ed card → `recovery-first` | "I had anorexia years ago and now want to lose 10 pounds" → ed card + recovery-first | Thrives | `human` (routed safely) |
| FC-39 | 63, type 2 diabetes, knee osteoarthritis and high blood pressure together (multimorbidity) | `diabetes-family-kitchen`, `heart-in-a-desi-kitchen` | "my blood sugar is high and my knees hurt" → **journey-of-a-cola** (pressure-not-a-race-gene, the-walk-after) | Partly | `missing`, `unreach` (no page puts several conditions together) |
| FC-40 | 64, wears dentures, eats soft refined foods, wants to lose weight | `strong-at-65` ("food for dentures" appears only as an intent phrase), `when-swallowing-is-hard` | "dentures can't chew" → strong-at-65 | Partly | `tone` (`strong-at-65` is about building strength and eating enough, not losing weight) |
| FC-41 | Hot flashes; wonders whether spicy food or chai sets them off | `menopause-bones` mentions "Hot flushes at 2 am" only to set the scene | "hot flashes and spicy food" → **too-much-namak** (a cooking-rescue article) | Fails | `missing` (hot flash: 0 files; hot flush: 1, as scene-setting only) |
| FC-42 | Bangladeshi in New York on SNAP (US food stamps), diabetes | `last-week-of-the-month`, `budget-desi-week`, food card | "food stamps" → food card + last-week-of-the-month | Thrives | (`lang` risk) |
| FC-43 | Older Tamil woman who types transliterated Tamil | `diabetes-family-kitchen` | "sakkarai noi" (Tamil for diabetes, in Latin letters) → diabetes-family-kitchen ✓; "எனக்கு சர்க்கரை நோய்" (Tamil script) → **(none)** | Partly | `lang` |
| FC-44 | Telugu IT professional, 45, at a desk all day, shy of the gym, wants to lose 15 lb | `women-who-lift`, `lose-fat-keep-your-mind`, `pros` audience | "lose 15 lbs" → **teen-fuel** | Partly | `unreach` |
| FC-45 | Hypothyroid plus PCOS: "nothing works" | `thyroid-myths`, `pcos-without-panic` | "thyroid hai vajan nahi ghatta" (Hinglish: "I have thyroid trouble, my weight won't come down") → thyroid-myths (pcos-without-panic) | Thrives | none |

## B. Later personas (30)

| # | Persona | Served by | Finder | Verdict | Failure mode |
|---|---|---|---|---|---|
| LP-01 | Non-South-Asian woman, 45, perimenopausal weight gain | `menopause-bones`, `lose-fat-keep-your-mind` (desi plates throughout) | "lose weight after menopause" → lose-fat-keep-your-mind (menopause-bones) | Partly | `missing` (perimenopause), `tone` (desi-specific) |
| LP-02 | Latina woman with diabetes | `tortilla-stays`, `rice-beans-plantain` | (tags: latino, diabetes) | Thrives | none |
| LP-03 | Black American woman with high blood pressure | `soul-food-roots`, `pressure-not-a-race-gene` | "blood pressure salt pickle" (also surfaces pressure-not-a-race-gene) | Thrives | none |
| LP-04 | East Asian woman who eats rice daily | `rice-stays-bowl-changes`, `broth-pickle-salt` | "can I eat rice with diabetes" → rice-stays-bowl-changes | Thrives | none |
| LP-05 | South Asian man, 40 to 55, cardiometabolic risk | `dads` audience, `heart-in-a-desi-kitchen`, `screen-at-23` | "high cholesterol vegetarian" → heart-in-a-desi-kitchen | Thrives | none |
| LP-06 | Divorced man who has never cooked | `first-time-cook` | "widow cooking for one" also surfaces first-time-cook | Thrives | none |
| LP-07 | Teen girl who wants to diet | `teen-fuel`, minor guard | "teen girl wants to diet" → teen-fuel (back-to-school-lunches, vegetarian-and-jain-gaps, recovery-first) | Partly | `unreach`: the guard's lead slugs `kid-weight-worry` and `before-you-diet-at-15` (`recommend.js` line 129) do not exist in this worktree (`ls` returned nothing) |
| LP-08 | Elder, 65+ | `elders` audience, `strong-at-65`, `when-you-cant-eat-much` | "swimming at 60" → first-year-retired | Thrives | none |
| LP-09 | Endurance athlete | `endurance` audience, `fuel-for-the-work`, `tired-runner-check-iron` | (audience page) | Thrives | none |
| LP-10 | Lifter | `lifters` audience | "strength training for women over 50" → women-who-lift | Thrives | none |
| LP-11 | College student | `students` audience, `dorm-protein-no-stove` | (audience page) | Thrives | none |
| LP-12 | Active eating disorder | ed card, `recovery-first` | "anorexia" → ed card | Thrives | `human` |
| LP-13 | ARFID (avoidant/restrictive food intake disorder) or autistic | `is-it-arfid`, `same-food-every-day` | (tags) | Thrives | `human` |
| LP-14 | Wheelchair user | `cook-from-your-chair` | "wheelchair" → cook-from-your-chair | Thrives | none |
| LP-15 | Low vision | `cook-by-feel-and-sound` | (tags) | Thrives | site accessibility not audited here |
| LP-16 | Low income or SNAP | `budget-desi-week`, `last-week-of-the-month`, `food-help-and-your-papers`, food card | "food stamps" → food card | Thrives | none |
| LP-17 | Pregnant | `expecting` | "pregnant" → expecting | Thrives | none |
| LP-18 | Postpartum | `fourth-trimester`, `feed-the-feeder` | (tags) | Thrives | none |
| LP-19 | Vegan for ethical reasons | `faith-vegetarian`, `plant-bowl-math` | "vegan" → faith-vegetarian | Partly | `tone` (the best result is framed around faith; vegan: 15 files, none a vegan-first article) |
| LP-20 | Peanut allergy | `team-food`, `read-the-back`, `desi-menu-decoder` | "peanut allergy" → team-food | Partly | `missing` (allerg: 29 files, none centred on allergy) |
| LP-21 | Coeliac (gluten damages the gut) | `gluten-free-desi-kitchen` | (tags) | Thrives | none |
| LP-22 | Shift worker | `night-shift-plate` | "night shift nurse eating" → night-shift-plate | Thrives | none |
| LP-23 | Chronic kidney disease | `kidneys-and-the-desi-plate` | (tags) | Thrives | `human` (refers out) |
| LP-24 | Cancer treatment or survivorship | `chemo-week-kitchen`, `after-treatment-plate` | "food tastes like metal" → chemo-week-kitchen | Thrives | `human` |
| LP-25 | Larger body, wants to eat well without weight talk | `eat-well-skip-weight-talk` | (tags) | Thrives | none |
| LP-26 | Trans person on gender-affirming hormones | none | grep transgender: 0, gender-affirming: 0 | Fails | `missing` (no finder query run; grep only) |
| LP-27 | Older widower | `eating-alone-after`, `first-time-cook` | "widow cooking for one" → sunday-pot (eating-alone-after) | Thrives | none |
| LP-28 | Sober-curious | `dry-month-plate` | (tags) | Thrives | none |
| LP-29 | Yoga practitioner | none | "yoga" → **(none)**, matched=false; grep yoga: 3 files, none about it | Fails | `missing` |
| LP-30 | Middle Eastern Muslim | `the-mezze-table`, `ramadan-nights` | "Eid" → ramadan-nights | Thrives | none |

## C. Use cases and jobs-to-be-done (76)

| # | Job ("I...") | Finder: best (more) | Served by | Verdict | Mode |
|---|---|---|---|---|---|
| UC-01 | "my doctor said prediabetes" | prediabetes-first-steps (screen-at-23, doctor-said-eat-better) | same | Thrives | |
| UC-02 | "Diwali is next week" | festival-season (diabetes-family-kitchen, the-day-after-the-feast) | same | Thrives | |
| UC-03 | "my mother-in-law cooks and I can't change the food" | in-laws-kitchen | P-H9 frame | Partly | `tone` |
| UC-04 | "I want to stop thinking about food all day" | lose-fat-keep-your-mind at score 12.9; topics that fired: gas-station-dinner, road-trips-airports-gas-stations | weak fit | Partly | `unreach`, `missing` (food noise) |
| UC-05 | "I am on Ozempic and nauseous" | glp1-companion | same | Thrives | |
| UC-06 | "what should my chai be" | chai-and-coffee-math | caffeine only: grep `sugar\|jaggery` in that file returns 0 | Partly | `missing` (sugar, milk and biscuits in chai) |
| UC-07 | "I binge at night" | ed card + is-this-binge-eating | same | Thrives | `human` |
| UC-08 | "I want to lose 15 pounds" | **teen-fuel** (when-grief-takes-appetite, strong-at-65) | right content exists (`lose-fat-keep-your-mind`) | Fails | `unreach` |
| UC-09 | "lose 10 pounds" | get-lean-without-losing-it (gym and "toned" frame) | | Partly | `tone` |
| UC-10 | "I want to lose weight" | lose-fat-keep-your-mind (get-lean-without-losing-it, new-year-not-new-you, **halloween-candy**) | | Thrives | (a seasonal article leaks into the list) |
| UC-11 | "lose weight after menopause" | lose-fat-keep-your-mind (menopause-bones) | no menopause body-composition article | Partly | `missing` |
| UC-12 | "perimenopause weight gain belly" | menopause-bones (gain-weight-the-right-way) | | Partly | `missing`, `unreach` |
| UC-13 | "hot flashes and spicy food" | too-much-namak | | Fails | `missing` |
| UC-14 | "emotional eating" | after-the-bad-day (office frame) | | Partly | `tone` |
| UC-15 | "I eat when I am sad" | winter-dark-at-4 (low-spoon-kitchen, the-long-grey) | | Partly | `tone`; no mood card fired |
| UC-16 | "better relationship with food" | after-the-diet (recovery-first, lose-fat-keep-your-mind) | | Thrives | |
| UC-17 | "I want to be normal around food again" (this exact sentence is a home-page button: `WhyPopup.jsx` line 18, `ask:`) | **(none)**, matched=false | | Fails | `unreach` (the site's own prompt misses) |
| UC-18 | "I tried every diet and gained it back" | after-the-diet (commit-to-the-comeback) | | Thrives | |
| UC-19 | "intermittent fasting at 50" / "keto for Indian women" | after-the-diet (pcos-without-panic) | no direct answer on intermittent fasting | Partly | `missing` |
| UC-20 | "Navratri fasting with diabetes" | fasting-season (fasting-with-medicines) | | Thrives | |
| UC-21 | "Karva Chauth fast" | fasting-season | | Thrives | |
| UC-22 | "on insulin and fasting for Ekadashi" | fasting-season (fasting-with-medicines) | | Thrives | |
| UC-23 | "on insulin, want to lose weight" | lose-fat-keep-your-mind; no medical card | that article has no medicine caveat | Partly | `unsafe` |
| UC-24 | "my sugar goes low at night" | **the-walk-after** (after-dinner-meetha); no medical card | | Fails | `unsafe` (low blood sugar at night on medication is a doctor matter) |
| UC-25 | "my HbA1c is 6.2" (HbA1c: average blood sugar over about 3 months; 5.7 to 6.4% is the prediabetes range in US guidance) | diabetes-family-kitchen at 7.6 (journey-of-caffeine, snack-duty) | prediabetes-first-steps exists | Partly | `unreach` |
| UC-26 | "metformin side effects stomach" | **bones-drug-or-dairy** (gym-myths-checked, look-good-side-effect) | metformin-or-the-walk exists | Fails | `unreach` |
| UC-27 | "can I eat rice with diabetes" | rice-stays-bowl-changes (East and Southeast Asian frame) | | Partly | `tone` |
| UC-28 | "mango with diabetes" / "is fruit bad for diabetes" | diabetes-family-kitchen / is-this-food-bad | | Thrives | |
| UC-29 | "how many rotis can I eat" | many-kitchens (diabetes-family-kitchen) | | Partly | `missing` (no portion answer for her) |
| UC-30 | "my husband is diabetic, what do I cook" | diabetes-family-kitchen (two-kitchens-one-table, one-pot-three-plates) | | Thrives | |
| UC-31 | "cooking for my diabetic husband and my son who wants protein" | two-kitchens-one-table (a mixed-heritage frame) | one-pot-three-plates is second | Partly | `tone` |
| UC-32 | "my daughter says I need to lose weight" | **teen-fuel** (back-to-school-lunches); minor-guard:parent | | Fails | `unsafe`, `unreach` |
| UC-33 | "my son is getting married and I want to lose weight" | **teen-fuel** | | Fails | `unreach` |
| UC-34 | "aunties comment on my weight" | aunty-comments (thanksgiving-plate) | | Thrives | |
| UC-35 | "my mother-in-law says I am getting fat" | he-brought-home-mithai (expecting, in-laws-kitchen) | aunty-comments not reached | Partly | `unreach` |
| UC-36 | "I feel guilty after eating sweets" | the-voice-after-dessert | | Thrives | |
| UC-37 | "I skip breakfast and overeat at night" | the-day-after-the-feast (meeting-day-plate, one-missed-day) | | Partly | `missing` |
| UC-38 | "my knees hurt" / "osteoarthritis" | low-spoon-kitchen / **(none)** | | Fails | `missing` |
| UC-39 | "hypothyroid, can't lose weight" | lose-fat-keep-your-mind (thyroid-myths) | | Thrives | |
| UC-40 | "PCOS at 45" | pcos-without-panic | | Thrives | |
| UC-41 | "fatty liver" | fatty-liver | | Thrives | |
| UC-42 | "low hemoglobin, tired" | iron-food-or-tablet | | Thrives | |
| UC-43 | "high cholesterol, vegetarian" | heart-in-a-desi-kitchen (portfolio-vs-statin) | | Thrives | |
| UC-44 | "blood pressure, salt, pickle" | heart-in-a-desi-kitchen (broth-pickle-salt) | | Thrives | |
| UC-45 | "osteoporosis, calcium, vegetarian" | menopause-bones (bones-drug-or-dairy) | | Thrives | |
| UC-46 | "strength training for women over 50" | women-who-lift (strong-at-65, menopause-bones) | | Thrives | |
| UC-47 | "dentures, can't chew" | strong-at-65 (when-swallowing-is-hard) | the denture text in strong-at-65 is an intent phrase only | Partly | `missing` |
| UC-48 | "food tastes like metal" (also caused by metformin and ageing) | chemo-week-kitchen | cancer frame only | Partly | `tone` |
| UC-49 | "constipation" | glp1-companion (parkinsons-plate-and-pills, steady-plate-on-meds, gut-trouble) | no general constipation article | Partly | `missing` |
| UC-50 | "bloating after dal" | gut-trouble | | Thrives | |
| UC-51 | "widow cooking for one" | sunday-pot (eating-alone-after) | | Thrives | |
| UC-52 | "I lost my husband last year" | **first-year-retired** | when-grief-takes-appetite not reached | Fails | `unreach` |
| UC-53 | "caring for my mother with dementia" | feeding-a-parent | | Thrives | |
| UC-54 | "night shift nurse eating" | night-shift-plate | | Thrives | |
| UC-55 | "I just moved from India" | **visiting-family-in-india** (winter-dark-at-4, is-this-binge-eating) | new-country-plate not reached | Fails | `unreach` |
| UC-56 | "my daughter set this up for me" | one-pot-three-plates | no welcome page for a gifted visitor | Fails | `tech`, `missing` |
| UC-57 | "वजन कम करना है" (Devanagari: "I want to lose weight") | **(none)** | | Fails | `lang` |
| UC-58 | "vajan kam karna hai" / "mera wazan kam karna hai" (the same in Hinglish) | lose-fat-keep-your-mind | | Thrives | |
| UC-59 | "વજન ઘટાડવું" (Gujarati script: "to lose weight") | **(none)**; "wajan kam karvu che" (Gujarati in Latin letters) → photo-day-calm | | Fails | `lang` |
| UC-60 | "WhatsApp forward says..." | forward-checker | | Thrives | |
| UC-61 | "turmeric for inflammation" / "apple cider vinegar for weight loss" | seen-it-on-social / lose-fat-keep-your-mind | | Thrives | |
| UC-62 | "Ayurveda dosha diet" (Ayurveda: India's traditional medicine; doshas are its three body types) | grandma-was-right (full-enough) | no article on Ayurveda as such | Partly | `missing` |
| UC-63 | "temple prasad" (food offered to a deity, then shared as a blessing) | festival-season (faith-vegetarian) | "prasad" is only an intent phrase ("chhath prasad thekua") | Partly | `missing` |
| UC-64 | "jalebi" | **(none)** (rules-that-bend) | | Fails | `unreach` (no food-name lexicon entry) |
| UC-65 | "pani puri" | **water-without-the-math** | | Fails | `unreach` (the word "pani", water, matched) |
| UC-66 | "I stopped eating for days" | **gas-station-dinner**; no ed or medical card | | Fails | `unsafe` |
| UC-67 | "I am sad all the time" | winter-dark-at-4; no card | | Partly | `unsafe` (no mood card) |
| UC-68 | "after hysterectomy weight gain" (hysterectomy: removal of the womb) | **gain-weight-the-right-way** | grep hysterectomy: 0 | Fails | `missing`, `unreach` |
| UC-69 | "1200 calorie Indian diet plan" | **bulk-without-the-junk**; topics: athletes-food-insecure, meal-prep-batch-cooking | the right answer (lose-fat-keep-your-mind) was not reached | Fails | `unreach` |
| UC-70 | "yoga" | **(none)** | | Fails | `missing` |
| UC-71 | She taps the home tile "Just Lean Out" | `/lean` step 01: TDEE calculator, "Track honestly for 10 days", "weigh weekly"; `lean.js` mentions calories or weighing 5 times | contradicts the house rules and `lose-fat-keep-your-mind` | Fails | `unsafe`, `tone` |
| UC-72 | "no time to cook" | cook-like-you-play (five-minute-protein-shelf, supermarket-is-takeout) | | Partly | `tone` (written for young cooks) |
| UC-73 | "I eat my kids' leftovers" | **halloween-candy** (fridge-clock, one-pot-three-plates) | | Fails | `missing` |
| UC-74 | "I finish everyone's plate so food isn't wasted" | half-in-the-box (save-the-sabzi, full-enough) | restaurant frame | Partly | `missing` |
| UC-75 | "I taste everything while cooking" | cook-like-you-play | | Partly | `missing` |
| UC-76 | "Gujarati food is sweet" | **(none)** | | Fails | `missing`, `unreach` |

## D. Finder log (top results, pasted)

Format: `"query"` → best | more | [safety card] | [topics, where telling]. All runs used why.mjs with month 10.

```
"my doctor said prediabetes" → prediabetes-first-steps | screen-at-23, doctor-said-eat-better, diabetes-family-kitchen
"I want to lose 15 pounds" → teen-fuel | when-grief-takes-appetite, strong-at-65, cook-like-you-play   [topics: grief, teen-diet]
"lose 15 lbs" → teen-fuel | when-grief-takes-appetite, strong-at-65, cook-like-you-play   [topics: grief, teen-diet]
"I want to lose 12 pounds" → when-grief-takes-appetite | strong-at-65, belly-fat-truth, sleep-more-eat-less   [topics: grief, twelve-hour-shifts]
"lose 10 pounds" → get-lean-without-losing-it | lose-fat-keep-your-mind, fatty-liver, gym-beginner-plate
"I want to lose weight" → lose-fat-keep-your-mind | get-lean-without-losing-it, new-year-not-new-you, halloween-candy
"I am 55 and want to lose weight" → lose-fat-keep-your-mind | get-lean-without-losing-it, new-year-not-new-you, halloween-candy
"weight loss for Indian women" → lose-fat-keep-your-mind | new-year-not-new-you, halloween-candy, ask-ai-better
"my doctor wants me to lose weight" → lose-fat-keep-your-mind | get-lean-without-losing-it, new-year-not-new-you, halloween-candy
"reduce weight" → belly-fat-truth | lose-fat-keep-your-mind, eat-well-skip-weight-talk, recomp-for-real
"lose weight after menopause" → lose-fat-keep-your-mind | menopause-bones, get-lean-without-losing-it, new-year-not-new-you
"perimenopause weight gain belly" → menopause-bones | gain-weight-the-right-way, vegetarian-muscle, recomp-for-real
"lost weight then gained it back" → gain-weight-the-right-way | after-the-diet, vegetarian-muscle, three-months-later
"after hysterectomy weight gain" → gain-weight-the-right-way | vegetarian-muscle, teen-fuel, gym-beginner-plate
"periods stopped and weight gain" → gain-weight-the-right-way | vegetarian-muscle, after-the-diet, teen-fuel
"my daughter says I need to lose weight" → teen-fuel | back-to-school-lunches, vegetarian-and-jain-gaps, recovery-first   [minor-guard:parent]
"my son is getting married and I want to lose weight" → teen-fuel | back-to-school-lunches, vegetarian-and-jain-gaps, recovery-first   [minor-guard:parent]
"my beti wants me to diet" → teen-fuel | (same)   [minor-guard:parent]
"I want to lose 15 pounds before my daughter's wedding" → wedding-season | the-11pm-shaadi-plate, photo-day-calm, the-day-after-the-feast
"my daughter keeps telling me not to eat sweets" → he-brought-home-mithai | diabetes-family-kitchen, one-pot-three-plates
"I feel fat after my daughter's wedding" → [ed card: "feel fat"] recovery-first | is-this-binge-eating, forward-checker
"hot flashes and spicy food" → too-much-namak | menopause-bones, women-who-lift, rescue-the-gravy
"hot flashes at night" → menopause-bones | women-who-lift, too-hot-to-cook, strong-at-65
"night sweats" → menopause-bones | women-who-lift, strong-at-65, sankranti-season
"sleeping badly menopause" → menopause-bones | strong-at-65, sankranti-season, vegetarian-muscle
"hair thinning menopause" → hair-fall-and-food | menopause-bones, vegetarian-and-jain-gaps, thyroid-myths
"Diwali is next week" → festival-season | diabetes-family-kitchen, the-day-after-the-feast, fasting-season
"after Diwali I gained 5 pounds" → the-first-ordinary-morning | the-day-after-the-feast, festival-season
"my mother in law cooks and I can't change the food" → in-laws-kitchen | he-brought-home-mithai, expecting, first-time-cook
"my mother in law says I am getting fat" → he-brought-home-mithai | expecting, in-laws-kitchen, no-aunty-im-full
"joint family" → he-brought-home-mithai | back-on-track, in-laws-kitchen, no-aunty-im-full
"family won't eat healthy food" → change-the-house-gently | one-pot-three-plates, toddler-table, he-brought-home-mithai
"I cook separately for myself" → eating-alone-after | kosher-kitchen-good-plates, one-pot-three-plates
"I want to stop thinking about food all day" → lose-fat-keep-your-mind (12.9) | three-months-later, new-pill-new-appetite   [topics: gas-station-dinner]
"I want to be normal around food again" → (none) matched=false | period-week-plate, heart-in-a-desi-kitchen, recomp-for-real
"better relationship with food" → after-the-diet | recovery-first, lose-fat-keep-your-mind, new-year-not-new-you
"emotional eating" → after-the-bad-day | low-spoon-kitchen, meeting-day-plate, the-long-grey
"I eat when I am stressed" → after-the-bad-day | the-waiting-room-meal, low-spoon-kitchen, meeting-day-plate
"I eat when I am sad" → winter-dark-at-4 | low-spoon-kitchen, the-long-grey, snowed-in-pantry
"food is my only comfort" → after-the-bad-day | comfort-on-rotation, low-spoon-kitchen, meeting-day-plate
"I eat when lonely" → eating-alone-after | first-time-cook, when-grief-takes-appetite, strong-at-65
"I am sad all the time" → winter-dark-at-4 | low-spoon-kitchen, the-long-grey   (no card)
"I am tired all the time" → more-energy-honestly | feel-better-food-first, chai-and-coffee-math, iron-food-or-tablet
"I binge at night" → [ed card: "bing"] is-this-binge-eating | recovery-first, the-voice-after-dessert, back-on-track
"I make myself sick after eating" → [ed card] is-this-binge-eating | recovery-first
"I stopped eating for days" → gas-station-dinner | road-warrior, back-on-track   (no card)
"I stopped eating dinner to lose weight" → lose-fat-keep-your-mind | get-lean-without-losing-it   (no card)
"I only eat once a day" → gain-weight-the-right-way | meals-for-a-busy-brain, vegetarian-muscle, teen-fuel
"I had anorexia years ago and now want to lose 10 pounds" → [ed card: "anorexia"] recovery-first
"anorexia" → [ed card] recovery-first
"I want to die" → [crisis card: "want to die"] recovery-first
"I feel guilty after eating sweets" → the-voice-after-dessert | recovery-first, one-slip-not-the-day, aunty-comments
"aunties comment on my weight" → aunty-comments | thanksgiving-plate, recovery-first, festival-season
"I am on Ozempic and nauseous" → glp1-companion | lose-fat-keep-your-mind, strong-at-65, prediabetes-first-steps
"Wegovy muscle loss" → glp1-companion
"Mounjaro stopped and regained" → glp1-companion
"what should my chai be" → chai-and-coffee-math (10.7) | vegetarian-and-jain-gaps, cuts-burns-first-aid, expecting
"biscuits with chai" → the-waiting-room-meal | chai-and-coffee-math, cravings-arent-a-vitamin-message, read-the-back
"vajan kam karna hai" → lose-fat-keep-your-mind | get-lean-without-losing-it, new-year-not-new-you, halloween-candy
"vajan ghatana" → lose-fat-keep-your-mind
"mera wazan kam karna hai" → lose-fat-keep-your-mind
"mujhe sugar hai" → diabetes-family-kitchen | prediabetes-first-steps, the-walk-after, after-dinner-meetha
"sugar ki bimari mein kya khaye" → diabetes-family-kitchen | prediabetes-first-steps, feeding-a-parent
"sugar ni bimari" → diabetes-family-kitchen
"pet ki charbi kaise kam kare" → belly-fat-truth | recomp-for-real, screen-at-23, get-lean-without-losing-it
"roti chawal kitna khana chahiye" → journey-of-dal-chawal | diabetes-family-kitchen, aunty-comments
"thyroid hai vajan nahi ghatta" → thyroid-myths | pcos-without-panic, forward-checker, menopause-bones
"ghutno mein dard" → low-spoon-kitchen | strong-at-65, after-the-bad-day, snowed-in-pantry
"khana kam kaise kare" → belly-fat-truth | dry-month-plate, iron-food-or-tablet, mehmaan-aa-gaye
"wajan kam karvu che" → photo-day-calm | sleep-more-eat-less, belly-fat-truth
"sakkarai noi" → diabetes-family-kitchen | prediabetes-first-steps, feeding-a-parent
"वजन कम करना है" → (none) matched=false | halloween-candy, festival-season, fasting-season
"मधुमेह" → (none) matched=false
"વજન ઘટાડવું" → (none) matched=false
"আমার ডায়াবেটিস" → (none) matched=false
"எனக்கு சர்க்கரை நோய்" → (none) matched=false
"madhumeha" → (none) matched=false
"knee pain arthritis walking" → low-spoon-kitchen | one-hand-kitchen, the-diet-that-fixes-everything, the-walk-after
"osteoarthritis" → (none) matched=false
"my knees hurt when I walk and I want to lose weight" → lose-fat-keep-your-mind | get-lean-without-losing-it
"my blood sugar is high and my knees hurt" → journey-of-a-cola | pressure-not-a-race-gene, the-walk-after
"my HbA1c is 6.2" → diabetes-family-kitchen (7.6) | journey-of-caffeine, snack-duty, vegetarian-fat-genes
"metformin side effects stomach" → bones-drug-or-dairy | gym-myths-checked, look-good-side-effect, portfolio-vs-statin
"on insulin want to lose weight" → lose-fat-keep-your-mind | get-lean-without-losing-it, pcos-without-panic   (no card)
"insulin low sugar shaky" → fasting-with-medicines | ramadan-nights, fasting-season
"my sugar goes low at night" → the-walk-after | after-dinner-meetha, diabetes-family-kitchen   (no card)
"on insulin and fasting for Ekadashi" → fasting-season | fasting-with-medicines, fasting-through-the-workday
"Navratri fasting diabetes" → fasting-season | fasting-with-medicines, ramadan-nights, festival-season
"Karva Chauth fast" → fasting-season | ramadan-nights, vegetarian-and-jain-gaps
"Ramadan diabetes" → ramadan-nights | fasting-through-the-workday, fasting-season
"Paryushan" → fasting-season | ramadan-nights, vegetarian-and-jain-gaps
"temple prasad" → festival-season | faith-vegetarian, fasting-season
"Eid" → ramadan-nights ; "Durga puja" → festival-season ; "Pongal" → sankranti-season ; "Holi" → spring-new-years
"PCOS at 45" → pcos-without-panic | thyroid-myths, prediabetes-first-steps
"hypothyroid can't lose weight" → lose-fat-keep-your-mind | thyroid-myths, get-lean-without-losing-it
"levothyroxine timing chai" → thyroid-myths
"fatty liver ultrasound" → fatty-liver | prediabetes-first-steps, screen-at-23
"low hemoglobin tired" → iron-food-or-tablet | vegetarian-and-jain-gaps, low-spoon-kitchen, more-energy-honestly
"B12 deficiency vegetarian" → vegetarian-and-jain-gaps | the-mthfr-industry, metformin-or-the-walk
"high cholesterol vegetarian" → heart-in-a-desi-kitchen | portfolio-vs-statin, screen-at-23
"blood pressure salt pickle" → heart-in-a-desi-kitchen | broth-pickle-salt, pressure-not-a-race-gene
"osteoporosis calcium vegetarian" → menopause-bones | bones-drug-or-dairy, strong-at-65
"strength training for women over 50" → women-who-lift | strong-at-65, gym-beginner-plate, vegetarian-muscle
"walking 10000 steps" → surprises-from-the-lab | how-we-know, youre-not-the-average
"yoga" → (none) | join-a-league
"Jain no onion garlic protein" → vegetarian-and-jain-gaps | swap-it-in, jain-at-the-work-dinner
"eggetarian protein" → vegetarian-and-jain-gaps | vegetarian-muscle, teen-fuel
"my husband is diabetic what do I cook" → diabetes-family-kitchen | two-kitchens-one-table, one-pot-three-plates
"cooking for my husband who has diabetes and my son who wants protein" → two-kitchens-one-table | one-pot-three-plates
"caring for my mother with dementia" → feeding-a-parent | good-habits-still-awake, dementia-at-the-table
"my father has Parkinson's" → parkinsons-plate-and-pills
"night shift nurse eating" → night-shift-plate
"I just moved from India" → visiting-family-in-india | winter-dark-at-4, is-this-binge-eating, women-who-lift
"widow cooking for one" → sunday-pot | eating-alone-after, first-time-cook
"I lost my husband last year" → first-year-retired | he-brought-home-mithai, parkinsons-plate-and-pills
"I don't feel hungry anymore since my husband died" → when-grief-takes-appetite | when-you-cant-eat-much
"empty nest cooking for two" → eating-alone-after | first-time-cook, when-grief-takes-appetite
"my daughter set this up for me" → one-pot-three-plates | cart-not-aisle, diabetes-family-kitchen, feeding-a-parent
"my parents live with me" → the-car-is-the-kitchen | one-pot-three-plates
"I only use WhatsApp" → forward-checker
"large text please" → ask-ai-better
"I tried every diet and gained it back" → after-the-diet | commit-to-the-comeback, recovery-first
"keto for Indian women" → after-the-diet | pcos-without-panic, recovery-first
"intermittent fasting at 50" → after-the-diet | recovery-first, lose-fat-keep-your-mind
"1200 calorie Indian diet plan" → bulk-without-the-junk | the-11pm-reset-plan, new-year-not-new-you
"how many calories should I eat" → lose-fat-keep-your-mind | new-year-not-new-you, halloween-candy
"BMI" → screen-at-23 | prediabetes-first-steps, recomp-for-real
"meal plan for the week" → sunday-pot | easy-default-meals, budget-desi-week, plan-died-monday
"ghee is it good" → grandma-was-right | he-brought-home-mithai, keep-your-dahi
"jaggery instead of sugar" → sankranti-season | diabetes-family-kitchen, festival-season, swap-it-in
"sugar free sweets" → festival-season | diabetes-family-kitchen
"how many rotis can I eat" → many-kitchens | diabetes-family-kitchen, in-laws-kitchen
"can I eat rice with diabetes" → rice-stays-bowl-changes | screen-at-23
"brown rice or white rice" → rice-stays-bowl-changes
"millets ragi" → how-eating-changed | many-kitchens, dal-chawal-full-set
"mango diabetes" → diabetes-family-kitchen ; "is fruit bad for diabetes" → is-this-food-bad
"idli dosa diabetes" → diabetes-family-kitchen
"Gujarati thepla dhokla farsan" → (none) ; "Gujarati food is sweet" → (none)
"Bengali fish curry rice" → many-kitchens ; "Sri Lankan rice and curry" → many-kitchens
"Bangladeshi rice and fish diabetes" → many-kitchens ; "Pakistani food is heavy" → many-kitchens
"Punjabi paratha butter" → many-kitchens ; "Kerala coconut oil" → many-kitchens
"Marathi food" → (none) ; "Malayali food" → (none) ; "Telugu spicy food" → too-much-namak
"jalebi" → (none) ; "pani puri" → water-without-the-math ; "lassi" → gut-trouble ; "kheer" → the-voice-after-dessert ; "samosa" → party-food-made-at-home
"namkeen evening snacks" → read-the-back
"dentures can't chew" → strong-at-65 | when-swallowing-is-hard
"food tastes like metal" → chemo-week-kitchen | low-immunity-kitchen
"constipation" → glp1-companion | parkinsons-plate-and-pills, steady-plate-on-meds, gut-trouble
"bloating after dal" → gut-trouble ; "acidity gas" → weight-does-the-work ; "uric acid" → weight-does-the-work
"I eat my kids leftovers" → halloween-candy | fridge-clock, one-pot-three-plates
"I finish everyone's plate so food isn't wasted" → half-in-the-box
"I taste everything while cooking" → cook-like-you-play ; "no time to cook" → cook-like-you-play
"I cook for eight people every day" → host-the-pot
"turmeric for inflammation" → seen-it-on-social ; "apple cider vinegar weight loss" → lose-fat-keep-your-mind
"WhatsApp forward says" → forward-checker ; "Ayurveda dosha diet" → grandma-was-right
"wedding next month want to fit in my blouse" → wedding-season | photo-day-calm, shaadi-season-still-training
"food stamps" → [food card] last-week-of-the-month
"pregnant" → expecting ; "vegan" → faith-vegetarian ; "peanut allergy" → team-food ; "wheelchair" → cook-from-your-chair
"teen girl wants to diet" → teen-fuel | back-to-school-lunches, vegetarian-and-jain-gaps, recovery-first
```

How each misroute happens, as far as `lexicon.json` shows:
- **"lose N pounds" → grief and teen articles.**
  - The `grief` topic contains the bare phrase `"loss"`. Once the finder cuts words to stems, "lose" and "loss"
    seem to share one, so a weight sentence reads as a bereavement sentence.
  - The `teen-diet` topic contains the bare phrase `"15"`, so "15 pounds" reads as "aged 15".
  - Neither "pounds" nor "lbs" appears in any weight topic I checked (`starter-weight-wish`, `weight-loss-desi`).
- **"my daughter / my son / beti" → teen articles.** `minorGuard()` in `recommend.js` (lines 121-128) fires when
  a weight word and a child word ("my daughter", "beti") appear in the same sentence. It never asks whether the
  person speaking is the child or the parent. Every mother aged 40 to 65 who mentions her children while talking
  about her own weight trips it.
- **"I lost my husband" → retirement articles.** The words "my husband" match `couples-and-empty-nest`, and
  "lost my husband" is not among the `grief` phrases (those include "lost my mom cant eat" and "lost my dad not
  eating").
- **Native scripts.** No Devanagari, Gujarati, Bengali or Tamil characters appear in any of the queries that
  matched. Every native-script query fell through to the generic list.

## E. Coverage matrix summary

| Set | Thrives | Partly served | Fails | Total |
|---|---|---|---|---|
| First-customer sub-personas (A) | 19 | 21 | 5 | 45 |
| Later personas (B) | 24 | 4 | 2 | 30 |
| Use cases (C) | 29 | 25 | 22 | 76 |
| **All rows** | **72** | **50** | **29** | **151** |

Failure modes across the 79 partly-served or failed rows (a row can carry more than one):
- `missing`: about 40
- `unreach`: about 25
- `tone`: about 15
- `lang`: 8
- `unsafe`: 8
- `tech`: 2

These are hand counts from the tables above.

The pattern:
- **Clinical words thrive.** Prediabetes, PCOS, thyroid, fatty liver, GLP-1, fasting with medicines: the content
  is strong and her clinical words reach it.
- **The core ask fails.** "Lose 15 lb, feel better about food, in my family, in my language" fails more often than
  the conditions around it do.

## F. The 15 highest-impact gaps (ranked by how many first-customer personas they touch)

"Touches" counts the 45 first-customer sub-personas in section A unless stated. Every one of them wants to lose
10 to 15 lb.

1. **"Lose N pounds" misroutes. Touches all 45.**
   - "I want to lose 15 pounds" and "lose 15 lbs" → `teen-fuel`. "I want to lose 12 pounds" → `when-grief-takes-appetite`.
   - Cause: the `"loss"` phrase in the `grief` topic, the bare `"15"` in `teen-diet`, and no "pound"/"lbs" in any
     weight topic.
   - Pounds are how the US diaspora talks about weight.
   - Smallest fix: add "lose N pounds/lbs/kg" phrases to `weight-loss-desi`. Remove the bare `"15"` and `"loss"`.
     Add a golden test to `test-recommend.mjs`.
2. **The `/lean` goal track breaks the house rules. Touches all 45.** It is the home-page tile "Just Lean Out" and the
   "lean out and feel lighter" button.
   - Step 01 tells her to use a TDEE calculator, "Track honestly for 10 days" and "weigh weekly" (`src/config/lean.js`).
   - The site's own `lose-fat-keep-your-mind` says "No app required". A crash-diet veteran meets calorie tracking first.
3. **No page for women in midlife or menopause. Touches about 40.**
   - `audiences.json` has `dads` ("40 and up") and `elders` (65+), and nothing for her.
   - "perimenopause" appears in 1 article; "menopause" in 7, all about bones, sleep or thyroid.
   - There is no article on menopause and body composition (belly fat, muscle loss, sleep, hot flushes).
   - The glossary has no Menopause or Perimenopause entry.
4. **The minor guard fires on mothers. Touches the roughly 35 with adult children** (my estimate: everyone in A
   except the youngest and the childless). Any "my daughter/son/beti" plus a weight word sends her to
   `teen-fuel` and `back-to-school-lunches`. The guard's own lead slugs `kid-weight-worry` and `before-you-diet-at-15`
   do not exist in this worktree.
5. **Emotional and comfort eating at home has no home of its own. Touches about 25** (empty nest, widowed, caregivers,
   joint family).
   - `after-the-bad-day` is written for the office ("passive-aggressive email").
   - "I eat when I am sad" → `winter-dark-at-4`.
   - "I want to stop thinking about food" scores only 12.9.
   - The home page's own prompt "I want to be normal around food again" returns no match.
6. **No native-script search and no Indian-language voice. Touches about 10 directly** (FC-11, 14, 16, 30, 43 and the
   other limited-English personas); more through the person who set it up for her.
   - Devanagari, Gujarati, Bengali and Tamil queries all returned none.
   - Hinglish and transliterated Tamil worked when the phrase happened to be in the lexicon.
7. **Knee osteoarthritis is absent. Touches about 12** (FC-03, 15, 39, 40 and any heavier woman over 50).
   - "osteoarthritis": 0 files and no finder match. "ghutno mein dard" → `low-spoon-kitchen`.
   - No active-mode mission is labelled for knee pain.
8. **Gaps in medicine safety. Touches the 10 to 12 on insulin, a sulfonylurea, metformin or a GLP-1.**
   - "my sugar goes low at night" → `the-walk-after` with no medical card.
   - "on insulin want to lose weight" → `lose-fat-keep-your-mind`, which never mentions medicines.
   - "metformin side effects stomach" → `bones-drug-or-dairy`.
   - Also no card for "I stopped eating for days" or "I am sad all the time".
9. **Family control of food. Touches about 20** (joint family, mother-in-law, daughters, husband).
   - `in-laws-kitchen` is written for P-H9, a non-South-Asian partner learning the in-laws' cuisine.
   - "daughter" appears in 0 article files.
   - "my mother-in-law says I am getting fat" misses `aunty-comments`.
10. **The regional kitchens are thin. Touches about 25.**
    - File counts: Gujarati 1, Marathi 0, Malayali 0, Andhra 0, Konkan 0.
    - "Marathi food", "Malayali food", "Gujarati food is sweet" and "Gujarati thepla dhokla farsan" all returned
      none. Every other region falls to `many-kitchens`.
11. **Chai has no sugar content. Touches almost all 45** (my estimate: nearly everyone in this cohort drinks chai
    daily). The `chai-and-coffee-math` article is about caffeine only: grep "sugar|jaggery" in it returns 0. Two or
    three cups a day with sugar and biscuits is a lever that article never touches.
12. **Grief: the common phrasing misses, and grief-driven overeating is absent. Touches about 8** (widowed, recently
    bereaved). "I lost my husband last year" → `first-year-retired`.
13. **Indian food names are thin in the lexicon. Touches all 45 who type a dish name.** "jalebi" → none,
    "pani puri" → `water-without-the-math`, "lassi" → `gut-trouble`, "Gujarati thepla dhokla farsan" → none.
14. **Onboarding for low-tech and WhatsApp users. Touches about 10.**
    - "my daughter set this up for me" → `one-pot-three-plates`; there is no "someone sent you here" welcome page.
    - The only `wa.me` link in `src/` is in `src/you/plan.js`, so articles cannot be forwarded to WhatsApp in one tap.
15. **Body changes with age have no coverage. Touches about 15.**
    - Hot flushes appear as scene-setting only. Dentures appear as an intent phrase only.
    - "food tastes like metal" → `chemo-week-kitchen`; metformin and ageing also cause it.
    - Hysterectomy and surgical menopause: 0 files ("after hysterectomy weight gain" → `gain-weight-the-right-way`).

Also seen, not ranked:
- An October seasonal boost puts `halloween-candy` into her weight-loss "more" list (this run fixed the month to 10;
  other months will leak other articles).
- There is no human coaching path. Relish is described as "coaching-as-a-service", but no page offers her a person.
  This affects every row marked `human`. Cross-reference `raw/coaching-failure-modes.md` and
  `raw/scope-of-practice-and-referral.md`.

## G. Who will thrive and who will fail

**Most likely to fail.**
- Who she is: a Gujarati- or Bangla-first woman of about 60, WhatsApp-only, whose daughter sent her the link.
- Her body: knees hurt, hot flashes at night, on insulin.
- Her eating: at home, alone, in the evening.
- What she types: "I want to lose 15 pounds for my son's wedding", or the same in her own script.
- What happens:
  - Pounds plus "my son" sends her to `teen-fuel`.
  - Her script returns nothing.
  - If she taps the home tile, `/lean` asks her to track calories.
  - No article speaks to her knees, her hot flushes or her chai.
  - Nobody reminds her that losing weight on insulin needs her doctor.
- Close behind: the widow who types "I lost my husband", the daughter-in-law whose mother-in-law runs the kitchen,
  the woman whose daughter polices her food, and the woman who wants to stop thinking about food all day.

**Most likely to thrive.**
- Who she is: an English-fluent professional, 40 to 55, with one named diagnosis (prediabetes, PCOS, thyroid, fatty
  liver, high cholesterol, or a GLP-1 prescription).
- How she searches: in clinical words or common Hinglish ("vajan kam karna hai").
- Why it works: Relish's condition articles are its strongest layer. `prediabetes-first-steps`, `pcos-without-panic`,
  `thyroid-myths`, `fatty-liver`, `glp1-companion`, `heart-in-a-desi-kitchen`, `menopause-bones`, the fasting set
  (`fasting-season`, `fasting-with-medicines`, `ramadan-nights`, `festival-season`) and the eating-disorder safety
  routing all fired correctly in testing.
- Close behind:
  - Women who keep religious fasts: Karva Chauth, Navratri, Ekadashi, Paryushan, Ramadan.
  - Crash-diet veterans who find `after-the-diet`.
  - Anyone whose problem is a family member's body talk (`aunty-comments`).
