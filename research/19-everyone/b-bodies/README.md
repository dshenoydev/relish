# Bodies and ability (round 5, Queen B)
**Queen:** 19-everyone/b-bodies · **Workers:** 0 (queen did the work herself, per brief) · **Raw files:** 8

## Summary
Relish has 240 articles, but only four touch disability or illness directly (`low-spoon-kitchen`, `meals-for-a-busy-brain`, `new-pill-new-appetite`, `gluten-free-desi-kitchen`), and the finder returns `(none)` for "i'm in a wheelchair and want to eat healthier", "chemo food", "dialysis diet", "colostomy food", "lithium" and "parkinsons food" (all tested with `scripts/articles/why.mjs`, 2026-11-15). Elsewhere it misroutes: "kidney disease indian food" lands on heart and prediabetes articles, "i'm blind how do i cook" on `first-time-cook`, "my autistic son only eats beige food" on `recovery-first`, and "i'm fat and my doctor only talks about my weight" on a fat-loss article. We enumerated 43 personas across mobility, the senses, neurodivergence, energy-limiting conditions, neurological conditions, clinical diets, body size and appetite, and mental illness with its medicines. 36 are thin or missing, and we propose 21 articles. The common thread is practical eating with the body and kitchen you have (tools, textures, timing, energy), plus a firm "your care team sets your numbers" wherever a condition has a therapeutic diet (kidney, dysphagia, POTS, lithium, Parkinson's protein timing, ostomy, low immunity). Two cases flip general Relish advice and need finder rules: lithium users must not cut salt suddenly, and POTS advice may raise salt and fluids. Both are clinician-set, so blanket "cut the namak" articles must not be the top result for those readers.

## Persona enumeration
| ID | persona | situation / use case | why it's real (cited) | served today by | gap |
|---|---|---|---|---|---|
| P-B1 | Full-time wheelchair user (e.g. spinal cord injury) | Counters, hob and oven are out of reach; wants to eat better, not lose weight | SCI diets often low in fruit, veg and whole grains; mobility, income and transport barriers [2]; counter height and reach [3][1] | nothing (finder: none) | missing |
| P-B2 | Can't stand for long (amputee, ambulatory wheelchair user, back pain) | Cooks sitting, in short bursts | Sit at the counter to save energy [4]; OT assessment [1] | low-spoon-kitchen (partly) | thin |
| P-B3 | Stroke survivor with one working hand | Re-learning to cook; plates slip; can't open jars | One-handed utensils, wet cloth under the board, microwave over stove [4] | nothing | missing |
| P-B4 | Temporarily one-handed (broken wrist, hand surgery, carpal tunnel) | Six weeks in a cast, still needs dinner | Same tools as P-B3 [4][5] | nothing | missing |
| P-B5 | Blind cook living alone | Measuring, chopping, telling when it's done, labelling tins | RNIB techniques [8]; recipes and household measures are reported barriers [9] | first-time-cook (misroute) | missing |
| P-B6 | Older adult losing vision (macular degeneration, glaucoma) | Was a confident cook; now afraid of the hob | Contrast, tactile dots, one-cup kettle [8] | nothing | missing |
| P-B7 | Deaf or hard-of-hearing ASL user | Food needs are the same; information access isn't (uncaptioned video, sound-only timers) | Deaf ASL users often have limited health literacy and barriers to web health information [10] | general articles | thin (access fix, not an article) |
| P-B8 | Autistic adult with sensory-based eating | Same safe foods daily; texture and smell overwhelm; told to "just try it" | Sensory differences shape meals and anxiety [11]; adults choose by sensory perception, little research [12] | comfort-on-rotation (misroute) | missing |
| P-B9 | Adult with ARFID, diagnosed or suspected | Fear after choking, sensory restriction or no interest in food; not about weight | Beat's three ARFID patterns [13] | recovery-first (ED-general) | missing |
| P-B10 | Parent of an autistic or ARFID teen | Beige-food diet, school pressure, worry about growth | NAS small-steps approach [11]; Beat [13] | toddler-table (wrong age) | thin |
| P-B11 | ADHD adult who forgets meals | Stimulants blunt appetite | meals-for-a-busy-brain intents | meals-for-a-busy-brain | none |
| P-B12 | Adult with a learning disability, living semi-independently | Wants to choose and cook own meals; information isn't clear | Higher obesity (37.5%) and underweight (6.4%) rates; info not always clear [14]; easy-read cookbooks exist [15] | nothing | missing |
| P-B13 | Support worker or family carer in supported living | Shops and cooks with someone, not for them | Mencap and Share programmes centre choice and practical cooking [14][15] | nothing | missing |
| P-B14 | Mild to moderate ME/CFS | Energy budget; nausea; cooking costs a whole afternoon | NICE: fluids, balanced diet, help preparing food, little and often for nausea [17] | low-spoon-kitchen | thin |
| P-B15 | Severe ME/CFS, mostly bed-bound (and their carer) | Someone else cooks; swallowing and sore throat; vitamin D risk indoors | NICE 1.12.20, 1.12.23 [17] | nothing | missing |
| P-B16 | Long COVID with fatigue and taste or smell change | Food tastes wrong or of nothing; weight changes | BDA: eat regularly, avoid restrictive diets, dietitian if weight changes [18]; NHS care plan includes diet [22] | low-spoon-kitchen | thin |
| P-B17 | POTS | Dizzy after big carb-heavy meals; told to "eat more salt" but family says salt is bad | NHS: more fluids, small meals with fewer carbs [20]; specialist-set salt and fluid [21] | nothing (finder: heart article) | missing |
| P-B18 | EDS or hypermobility with fatigue and gut trouble | Joints and energy limit cooking; regular meals keep energy stable | NHS EDS [23] | low-spoon-kitchen | thin |
| P-B19 | Arthritis in the hands (OA or RA) | Can't grip knives, open jars or lift pots | Rocker knives, processors, slide not carry, thumb splints [5][6] | low-spoon-kitchen (misroute) | thin |
| P-B20 | Multiple sclerosis, bombarded with MS diet claims | Swank, Wahls, keto, fasting | MS Society: not enough evidence for any special diet [19] | nothing | missing |
| P-B21 | Parkinson's, or the spouse who cooks | Protein timing questions, tremor at the table, constipation | Parkinson's UK [24][25]; tremor utensils [7] | nothing (finder: none) | missing |
| P-B22 | Stroke survivor after hospital (eating, not cooking) | Dentures fit badly, mild swallowing change, fear of another stroke | Heart & Stroke: dental fit, oral care with dysphagia [4] | nothing | missing |
| P-B23 | Anyone with dysphagia, or their carer | Coughing when eating; SLT gave a texture level; food tastes institutional | NHS dysphagia signs and SLT [16]; IDDSI levels are clinician-set [26][27] | gut-trouble (misroute) | missing |
| P-B24 | Adult child or spouse caring for someone with dementia | Meals refused, forgotten, or eaten twice; mess; guilt | Alzheimer's Society environment and routine tips [28] | feeding-a-parent | thin |
| P-B25 | Person with early dementia still living alone | Forgets meals, shopping list, whether the stove is on | Alzheimer's Society: keep skills by joining in with prep [28] | nothing | missing |
| P-B26 | CKD stage 3, South Asian family cook | Told "watch salt, potassium, phosphorus" with no translation into dal and sabzi | NIDDK [30]; Kidney Care UK South Asian guidance [31][32] | heart-in-a-desi-kitchen (misroute) | missing |
| P-B27 | On dialysis | Fluid and potassium limits set by the unit | NIDDK: needs change as CKD advances [30] | nothing (finder: none) | missing (refer-out only) |
| P-B28 | In chemo or radiation | No appetite, metallic taste, mouth sores, nausea | NCI side-effect pages [33][34][35] | nothing (finder: none) | missing |
| P-B29 | Low immunity (neutropenia, transplant, steroids or biologics) | Which foods are risky now? | NCI infection [36]; FDA at-risk booklet [37] | nothing | missing |
| P-B30 | Cancer survivor after treatment | "What do I eat so it doesn't come back?"; fear of food; claims online | ACS 2022 survivor guideline [38] | nothing | missing |
| P-B31 | New ostomy (colostomy or ileostomy) | First weeks: which foods, blockage fear, dehydration | UOAA [39] | nothing (finder: none) | missing |
| P-B32 | Long-term transplant recipient | Lifelong food-safety rules on anti-rejection drugs | FDA booklet covers organ transplants [37] | nothing | missing (merged into P-B29's article) |
| P-B33 | Celiac disease | Gluten-free in a roti house | gluten-free-desi-kitchen (P-U16) | gluten-free-desi-kitchen | none |
| P-B34 | Adult with a food allergy who eats out | Finder sends "nut allergy eating out" to `desi-menu-decoder` | Queen U's P-U10 (13-gap-sweep) | desi-menu-decoder (partial) | thin (flag to king; Queen U's lane, not re-proposed here) |
| P-B35 | Larger-bodied person who wants health without a weight goal | "Plus size and want to eat healthy without dieting" | Weight stigma harms health and care [40]; weight-neutral approaches may be as effective [41] | lose-fat-keep-your-mind (misroute) | missing |
| P-B36 | Larger-bodied person avoiding the doctor after weight-only care | Delays care for a knee or a cough because every visit is "lose weight" | Stigmatised people are less likely to get adequate care [40] | nothing | missing (merged with P-B35) |
| P-B37 | Very small appetite (older age, illness, recovery) | Full after three bites; losing weight without trying | Little and often, nourishing snacks, fortify [42]; malnutrition signs [43] | strong-at-65, feeding-a-parent | thin |
| P-B38 | Depression with no appetite or no energy to cook | Appetite usually falls, sometimes rises [50] | NHS depression symptoms [50] | low-spoon-kitchen, food-and-mood-careful | thin (served by P-B37's article + lexicon) |
| P-B39 | On an antipsychotic with big hunger | Olanzapine hunger; shame | NHS olanzapine advice [48] | new-pill-new-appetite | none |
| P-B40 | On lithium (bipolar or depression) | Told "cut salt" by a heart article; fasting, heatwave, gastro bug | NHS: avoid low-salt diets, don't cut salt suddenly, drink plenty [46][47] | nothing (finder: none) | missing |
| P-B41 | Schizophrenia or other serious mental illness, wanting physical health | Annual check-up, meds, energy, cost | Lancet Psychiatry Commission [44][45]; NHS schizophrenia [51] | new-pill-new-appetite (meds only) | thin |
| P-B42 | On an SSRI or SNRI with appetite change | Weight gain or appetite loss | NHS antidepressants [49] | new-pill-new-appetite (partial) | thin (lexicon + `steady-plate-on-meds`) |
| P-B43 | Chronic pain or fibromyalgia | Low-spoon cooking | 13-gap-sweep P-S09 | low-spoon-kitchen | none |

Counts: 43 personas; none = 5, thin = 15, missing = 23 (36 gaps).

## Proposed new articles
All months "any". Every clinical article carries the careLine pattern "Your [kidney dietitian / oncology team / SLT / stoma nurse / prescriber] sets your numbers; this page is general" and never gives a therapeutic diet as instructions. Writers re-open any source before citing a number.

| slug | title | kind | months | personas | the practical promise | sources |
|---|---|---|---|---|---|---|
| cook-from-your-chair | Cooking from your chair | cook | any | P-B1, P-B2 | Bring everything into reach, stop lifting hot pots, cook five real dinners with a microwave, toaster oven and frozen veg | SCIO kitchen accessibility [1]; MSKTC SCI nutrition [2]; Brooks Rehab OT video [3]; Heart & Stroke meals [4] |
| one-hand-kitchen | One hand, full dinner | cook | any | P-B3, P-B4, P-B19, P-B21, P-B22 | Steady the board, swap the knife, slide instead of carry, and a one-pot khichdi you can make one-handed | Heart & Stroke meals [4]; NCOA arthritis hand pain [5]; Arthritis Foundation tools [6]; MJFF assistive devices [7] |
| cook-by-feel-and-sound | Cook by feel and sound | cook | any | P-B5, P-B6 | Contrast, tactile dots, sharp-knife knuckle guide, steamer basket, labels you can feel or hear, dal by whistle and timer | RNIB cooking [8]; Rizzo 2026 [9] |
| same-food-every-day | Same food daily? That's allowed | mind | any | P-B8, P-B10 | Keep your safe foods and build around them: one-feature-away "bridge" foods, predictable brands, frozen veg; when to ask about ARFID | NAS eating guide [11]; Remón 2025 [12]; Beat ARFID [13] |
| is-it-arfid | Picky, or is it ARFID? | mind (sensitive) | any | P-B9, P-B10, P-B8 | The three patterns in plain words, why it isn't about weight, what treatment looks like, where to get help | Beat ARFID [13]; NAS eating guide [11]; ANAD helpline (verified in 12-personas raw) |
| easy-read-plate | Easy food, your way | start | any | P-B12, P-B13 | Easy-read: a plate picture, three simple meals, a short shopping list, kitchen safety; you choose, your supporter helps | Mencap A Healthier Me [14]; Share easy-read cookbook [15]; NHS dysphagia (learning disability risk) [16] |
| pacing-plate | Eating on an empty battery | home | any | P-B14, P-B15, P-B16, P-B18 | Cook on a better day, freeze single portions, keep drinks and snacks within reach, little and often for nausea, no cure diets | NICE NG206 [17]; BDA long COVID [18]; NHS long COVID [22]; NHS EDS [23] |
| pots-salt-and-water | POTS: when salt advice flips | science | any | P-B17 | Why POTS advice can run opposite to heart advice; get your own fluid and salt plan from your specialist; small meals with fewer refined carbs; heat and alcohol | NHS PoTS [20]; Dysautonomia International [21] (numbers only as "what specialists commonly use", never as instructions) |
| the-diet-that-fixes-everything | The diet that fixes everything? | science | any | P-B20, P-B14, P-B16, P-B18, P-B19, P-B30 | What MS, ME/CFS and long COVID bodies actually say about special diets and supplements, plus four questions to ask any claim | MS Society special diets [19]; NICE NG206 1.12.24 [17]; BDA long COVID (low-histamine caution) [18] |
| parkinsons-plate-and-pills | Parkinson's: plate and pills | life | any | P-B21 | Keep the protein, ease constipation with fibre and water, a plain biscuit for pill nausea, tremor-friendly cutlery; ask your nurse before moving protein | Parkinson's UK diet [24]; Parkinson's UK medication and diet [25]; MJFF devices [7] |
| when-swallowing-is-hard | When swallowing gets hard | life | any | P-B23, P-B22, P-B24 | Spot the warning signs, get a speech therapist assessment, then make the texture level you were given taste like home | NHS dysphagia [16]; IDDSI framework [26]; Cichero 2017 [27]; Heart & Stroke dental and oral care [4] |
| dementia-at-the-table | Dinner with someone who forgets | life | any | P-B24, P-B25 | A calm table, eating together, familiar dishes, small jobs in the kitchen, mess is fine, and help for the carer | Alzheimer's Society eating [28]; Alzheimer's Association helpline [29]; Meals on Wheels America [52] |
| kidneys-and-the-desi-plate | Kidneys, namak and your dal | goal | any | P-B26, P-B27 | Map the hidden salt (pickle, papad, farsan), know all salts are salt, flavour with spice and lemon; potassium, phosphorus and protein are your kidney dietitian's call | NIDDK CKD eating [30]; Kidney Care UK South Asian salt/potassium [31]; Kidney Care UK enjoy South Asian food [32] |
| chemo-week-kitchen | Chemo week, still fed | rescue | any | P-B28 | Small meals every few hours, protein first, soft and wet foods for a sore mouth, a plastic spoon for metal taste, someone else cooks when smells hit | NCI appetite [33]; NCI mouth and throat [34]; NCI nausea [35] |
| low-immunity-kitchen | Low immunity, safer plate | home | any | P-B29, P-B32 | The higher-risk list in desi terms (raw sprouts in chaat, raw-milk paneer, runny eggs, cold deli meat) and the swaps; reheat till steaming; fever means call your team | NCI infection [36]; FDA at-risk booklet [37] |
| after-treatment-plate | After cancer, eating forward | life | any | P-B30 | The survivor pattern in plain words (plants, whole grains, less processed and red meat, move as you can), and how to spot cancer-diet scams | ACS survivor guideline [38]; NCI appetite (for lingering effects) [33] |
| new-stoma-plate | New stoma, first meals | life | any | P-B31 | Chew well, drink enough (especially with an ileostomy), test new foods one at a time, know the blockage red flags | UOAA diet and nutrition [39] |
| eat-well-skip-weight-talk | Eat well, skip the weight talk | goal | any | P-B35, P-B36 | Eating for blood pressure, sugar, joints and energy with no weight goal; how to ask for the care a smaller patient would get; ED check | Rubino 2020 consensus [40]; Dugmore 2020 SR/MA [41] |
| when-you-cant-eat-much | Small appetite, real meals | life | any | P-B37, P-B38 | Little and often, a nourishing snack shelf (dahi, eggs, nuts, lassi, chikki), smaller plates, drinks after meals, and when weight loss means see a GP | Hillingdon NHS small appetite [42]; NHS malnutrition [43]; NCI appetite [33]; NHS depression symptoms [50] |
| lithium-and-your-plate | On lithium? Mind salt and water | life | any | P-B40 | Keep salt steady (don't suddenly cut it), drink more in heat and exercise, plan ahead for fasts and stomach bugs, tell every doctor; toxicity signs mean emergency | NHS lithium side effects [46]; NHS about lithium [47] |
| steady-plate-on-meds | Meds, mood and a steady plate | mind | any | P-B41, P-B42, P-B39 | Regular meals, fruit and veg between meals, fibre for constipation, ask for your yearly physical check; it isn't your fault; never stop a medicine on your own | Firth 2019 Commission [44]; Healio summary [45]; NHS olanzapine [48]; NHS antidepressants [49]; NHS schizophrenia [51] |

21 articles. Not proposed: Deaf (P-B7). Instead, a site rule: captions or transcripts on every linked video, and sound is never the only cue (timers, Arcade sfx, music). For celiac and ADHD the existing articles serve; adult allergy eating out is flagged to the king for Queen U's backlog.

Writing rules for the king to merge (all from the raw files):
- Give a non-visual cue for doneness where honest (sound, smell, time, texture), and spell out measures [8][9].
- The easy-read article uses the existing "Easy read" voice as its default text (`voices.js`).
- Weight-neutral throughout. No article here mentions weight loss as a goal. Source advice that uses calorie language (MSKTC, NHS olanzapine, Hillingdon) is carried without the numbers.

## Search lexicon
```json
{
  "wheelchair and seated cooking": {
    "phrases": ["i'm in a wheelchair and want to eat healthier", "wheelchair cooking", "cooking from a wheelchair", "wheelchair user meal prep", "cant reach the stove", "can't reach my counters", "spinal cord injury diet", "sci nutrition", "paraplegic healthy eating", "quadriplegic meals", "cooking sitting down", "can't stand long enough to cook", "amputee cooking tips", "accessible kitchen tips", "wheelchair friendly recipes", "seated cooking ideas", "cocinar en silla de ruedas"],
    "words": ["wheelchair", "paraplegic", "quadriplegic", "tetraplegic", "sci", "amputee", "seated"],
    "articles": ["cook-from-your-chair", "low-spoon-kitchen", "one-hand-kitchen"]
  },
  "one hand, grip and tremor": {
    "phrases": ["one handed cooking", "cooking with one hand", "cooking after a stroke", "stroke left side weak cooking", "broken wrist how do i cook", "arm in a cast dinner ideas", "arthritis hands cooking", "can't open jars", "cant grip a knife", "hands hurt when i chop", "rheumatoid arthritis kitchen", "tremor eating soup", "shaky hands spill food", "parkinsons cutlery", "weighted spoon", "carpal tunnel cooking", "hemiplegia kitchen"],
    "words": ["one-handed", "arthritis", "grip", "tremor", "hemiplegia", "cast", "jar"],
    "articles": ["one-hand-kitchen", "cook-from-your-chair", "parkinsons-plate-and-pills"]
  },
  "blind and low vision": {
    "phrases": ["i'm blind how do i cook", "cooking when blind", "blind cooking tips", "low vision cooking", "losing my sight still want to cook", "macular degeneration cooking", "glaucoma kitchen safety", "visually impaired recipes", "how to chop vegetables blind", "how to tell if food is cooked without seeing", "talking kitchen scale", "label spices by touch", "screen reader recipes", "partially sighted cook", "cant see the stove dial", "cooking with no vision"],
    "words": ["blind", "low-vision", "visually", "sight", "macular", "glaucoma", "braille"],
    "articles": ["cook-by-feel-and-sound", "first-time-cook", "pressure-cooker-rules"]
  },
  "deaf and hard of hearing": {
    "phrases": ["deaf healthy eating", "asl nutrition videos", "captioned cooking videos", "hard of hearing cant hear the timer", "deaf cook kitchen timer", "cant hear pressure cooker whistle", "nutrition info in sign language", "deaf and want to eat better", "hoh healthy eating", "visual kitchen timer", "cooking videos with subtitles", "sign language recipes", "deaf friendly cooking class", "i can't hear the whistle", "hearing loss cooking safety"],
    "words": ["deaf", "asl", "captions", "hoh", "hearing"],
    "articles": ["pressure-cooker-rules", "first-time-cook", "cook-by-feel-and-sound"]
  },
  "autistic adults and sensory eating": {
    "phrases": ["im autistic and only eat the same foods", "autistic same food every day", "autism safe foods", "sensory issues with food", "texture issues eating", "i hate mushy food", "food textures make me gag", "my autistic son only eats beige food", "autistic teen restricted diet", "beige food diet", "same lunch every day is that bad", "neurodivergent eating", "can't eat mixed textures", "food sameness autism", "autistic burnout cant cook", "sensory friendly meals"],
    "words": ["autistic", "autism", "sensory", "texture", "beige", "safe-foods", "neurodivergent"],
    "articles": ["same-food-every-day", "is-it-arfid", "comfort-on-rotation"]
  },
  "arfid": {
    "phrases": ["arfid", "arfid adults", "do i have arfid", "picky eater adult", "extreme picky eating", "scared of choking on food", "afraid to eat since i choked", "fear of vomiting food", "i just dont care about food", "forget food not hungry ever", "only eat 10 foods", "adult picky eater help", "my teen is a really picky eater", "avoidant restrictive food intake", "not an eating disorder just picky", "selective eating disorder"],
    "words": ["arfid", "picky", "selective", "choking", "emetophobia"],
    "articles": ["is-it-arfid", "same-food-every-day", "recovery-first"]
  },
  "learning disability and supported living": {
    "phrases": ["learning disability healthy eating", "intellectual disability cooking", "easy read healthy eating", "easy recipes for learning disability", "supported living meal ideas", "support worker healthy meals", "help my brother with down syndrome eat healthy", "simple cooking for adults with disabilities", "easy read recipe", "group home menu ideas", "learning to cook independently disability", "healthy eating pictures easy", "my son with a disability wants to cook", "independent living cooking skills", "easy cooking steps with pictures"],
    "words": ["learning-disability", "intellectual", "easy-read", "supported-living", "down-syndrome"],
    "articles": ["easy-read-plate", "first-time-cook", "same-food-every-day"]
  },
  "energy-limiting conditions": {
    "phrases": ["me cfs diet", "chronic fatigue what to eat", "long covid fatigue food", "long covid taste changed", "food tastes weird after covid", "too tired to cook every day", "pacing and cooking", "spoonie meal prep", "bed bound meals", "severe me food", "eds fatigue diet", "hypermobility food", "fibromyalgia diet", "post viral fatigue eating", "nausea with chronic fatigue", "energy crash after cooking"],
    "words": ["me/cfs", "cfs", "long-covid", "pacing", "spoonie", "eds", "hypermobility", "fibromyalgia"],
    "articles": ["pacing-plate", "low-spoon-kitchen", "the-diet-that-fixes-everything"]
  },
  "pots": {
    "phrases": ["pots salt", "pots diet", "pots how much salt", "pots electrolytes food", "dizzy after eating pots", "postural tachycardia food", "doctor said eat more salt", "salty snacks for pots", "pots and carbs", "pots water intake", "pots heat dizzy", "i have pots and my mom says salt is bad", "pots small meals", "dysautonomia diet", "pots breakfast ideas"],
    "words": ["pots", "dysautonomia", "tachycardia", "orthostatic"],
    "articles": ["pots-salt-and-water", "water-without-the-math", "pacing-plate"]
  },
  "condition diet claims": {
    "phrases": ["best diet for ms", "swank diet ms", "wahls protocol", "anti inflammatory diet cure", "diet to cure chronic fatigue", "low histamine diet long covid", "keto for ms", "can diet fix my autoimmune disease", "autoimmune protocol diet", "eds diet that works", "arthritis diet cure", "supplements for ms", "is there a diet for my condition", "influencer diet for chronic illness", "cancer cure diet", "alkaline diet cancer"],
    "words": ["swank", "wahls", "aip", "anti-inflammatory", "histamine", "cure"],
    "articles": ["the-diet-that-fixes-everything", "forward-checker", "how-we-know"]
  },
  "parkinsons": {
    "phrases": ["parkinsons food", "parkinsons diet", "parkinsons protein levodopa", "does protein stop my levodopa", "sinemet and protein", "parkinsons constipation food", "my dad has parkinsons what should he eat", "parkinsons nausea after pills", "parkinsons tremor eating", "parkinsons weight loss eating", "parkinson ka khana", "levodopa with food", "parkinsons pills wearing off after meal", "carbidopa diet", "cooking for husband with parkinsons"],
    "words": ["parkinsons", "parkinson's", "levodopa", "sinemet", "carbidopa"],
    "articles": ["parkinsons-plate-and-pills", "one-hand-kitchen", "when-swallowing-is-hard"]
  },
  "swallowing": {
    "phrases": ["trouble swallowing", "dysphagia diet", "coughing when i eat", "food going down the wrong way", "choking on food often", "soft food after stroke", "pureed food ideas", "minced and moist recipes", "iddsi level 5 ideas", "thickened drinks", "speech therapist said soft diet", "mom chokes on rice", "soft indian food for elderly", "after stroke eating", "swallowing problems elderly", "wet voice after eating"],
    "words": ["dysphagia", "swallow", "swallowing", "pureed", "iddsi", "thickened"],
    "articles": ["when-swallowing-is-hard", "feeding-a-parent", "dementia-at-the-table"]
  },
  "dementia": {
    "phrases": ["my mom has dementia not eating", "dementia not eating", "alzheimers eating problems", "dad forgets to eat", "dementia refuses food", "dementia eating the same thing", "dementia sweet cravings", "how to get someone with dementia to eat", "dementia mealtime tips", "caregiver dementia burnout food", "nani forgets she ate", "dementia living alone meals", "memory loss and eating", "alzheimer's mealtime", "my grandmother with dementia won't eat"],
    "words": ["dementia", "alzheimers", "alzheimer's", "memory"],
    "articles": ["dementia-at-the-table", "feeding-a-parent", "when-swallowing-is-hard"]
  },
  "kidney disease": {
    "phrases": ["kidney disease diet", "kidney disease indian food", "ckd stage 3 diet", "low potassium indian food", "can i eat dal with kidney disease", "creatinine high what to eat", "kidney patient diet chart", "renal diet desi", "dialysis diet", "low phosphorus foods", "is rock salt better for kidneys", "kidney cleanse", "egfr low food", "kidney ke liye khana", "diabetes and kidney disease diet", "my dad is on dialysis food"],
    "words": ["kidney", "ckd", "renal", "dialysis", "creatinine", "egfr", "potassium", "phosphorus"],
    "articles": ["kidneys-and-the-desi-plate", "too-much-namak", "diabetes-family-kitchen"]
  },
  "cancer treatment": {
    "phrases": ["chemo food", "what to eat during chemo", "chemo no appetite", "food tastes like metal chemo", "mouth sores what to eat", "radiation can't swallow", "nausea during chemo food", "chemo smells make me sick", "cooking for someone on chemo", "cancer treatment eating tips", "my mom has cancer and won't eat", "high protein soft food chemo", "what to eat after chemo session", "chemo week meals", "chemotherapy indian food"],
    "words": ["chemo", "chemotherapy", "radiation", "oncology", "cancer"],
    "articles": ["chemo-week-kitchen", "low-immunity-kitchen", "when-you-cant-eat-much"]
  },
  "low immunity food safety": {
    "phrases": ["neutropenic diet", "low white blood cells food", "transplant food safety", "foods to avoid after transplant", "kidney transplant diet", "immunocompromised food safety", "can i eat sushi on chemo", "raw sprouts immunocompromised", "is paneer safe on chemo", "deli meat transplant", "steroids food safety", "biologics food safety", "low immunity what not to eat", "food poisoning risk weak immune system", "street food after transplant"],
    "words": ["neutropenic", "immunocompromised", "transplant", "neutropenia"],
    "articles": ["low-immunity-kitchen", "chemo-week-kitchen", "fridge-clock"]
  },
  "cancer survivors": {
    "phrases": ["what to eat after cancer", "cancer survivor diet", "food to stop cancer coming back", "breast cancer survivor food", "after chemo how to eat healthy", "does sugar feed cancer", "remission diet", "eating after cancer treatment", "survivor nutrition", "cancer diet myths", "colon cancer survivor food", "prostate cancer diet after treatment", "scared of food after cancer", "life after cancer eating", "finished treatment now what do i eat", "cancer ke baad khana"],
    "words": ["survivor", "remission", "recurrence"],
    "articles": ["after-treatment-plate", "the-diet-that-fixes-everything", "chemo-week-kitchen"]
  },
  "ostomy": {
    "phrases": ["colostomy food", "ileostomy diet", "ostomy diet", "new stoma what can i eat", "stoma blockage foods", "foods to avoid with ileostomy", "ostomy dehydration", "after bowel surgery stoma food", "can i eat corn with ileostomy", "stoma output too high food", "eating with a bag", "ostomy indian food", "urostomy diet", "first weeks with a stoma", "how much water with an ileostomy", "stoma bag gas foods"],
    "words": ["ostomy", "stoma", "colostomy", "ileostomy", "urostomy"],
    "articles": ["new-stoma-plate", "gut-trouble"]
  },
  "larger bodies, weight-neutral": {
    "phrases": ["i'm fat and want to eat healthy without dieting", "eat healthy without losing weight", "plus size healthy eating", "fat and healthy", "i dont want to lose weight just be healthy", "my doctor only talks about my weight", "doctor blames everything on my weight", "weight neutral eating", "health at every size", "fat positive nutrition", "big body want more energy", "healthy eating no diet", "how to tell my doctor not to weigh me", "chubby and want to be healthier", "mota hoon par healthy hona hai"],
    "words": ["plus-size", "weight-neutral", "haes", "fat-positive", "larger-bodied"],
    "articles": ["eat-well-skip-weight-talk", "after-the-diet", "recovery-first"]
  },
  "small appetite": {
    "phrases": ["i have no appetite", "small appetite", "full after a few bites", "losing weight without trying", "how to eat more when not hungry", "old age no appetite", "my dad has lost his appetite", "after surgery cant eat much", "depression no appetite", "too sad to eat", "can't finish meals", "nourishing snacks for small appetite", "elderly not eating enough", "appetite gone after illness", "bhook nahi lagti", "i forget to eat and i'm never hungry"],
    "words": ["appetite", "underweight", "malnutrition", "fortify"],
    "articles": ["when-you-cant-eat-much", "feeding-a-parent", "gain-weight-the-right-way"]
  },
  "lithium": {
    "phrases": ["lithium", "lithium diet", "lithium and salt", "lithium low salt diet", "can i cut salt on lithium", "lithium dehydration", "lithium heat wave", "lithium and fasting", "lithium ramadan", "lithium and coffee", "lithium weight gain", "bipolar diet", "bipolar food", "lithium levels high after diarrhea", "lithium and alcohol", "mood stabilizer appetite"],
    "words": ["lithium", "bipolar", "mood-stabilizer", "priadel", "camcolit"],
    "articles": ["lithium-and-your-plate", "steady-plate-on-meds", "new-pill-new-appetite"]
  },
  "serious mental illness and medication": {
    "phrases": ["olanzapine hungry", "antipsychotic weight gain", "schizophrenia diet", "schizophrenia healthy eating", "seroquel munchies", "clozapine constipation food", "risperidone appetite", "ssri weight gain", "sertraline no appetite", "antidepressants made me hungry", "psych meds hunger", "mental illness physical health", "annual health check mental illness", "meds made me gain weight what do i eat", "lexapro appetite change", "psychosis meds food"],
    "words": ["antipsychotic", "olanzapine", "quetiapine", "clozapine", "risperidone", "ssri", "sertraline", "schizophrenia"],
    "articles": ["steady-plate-on-meds", "new-pill-new-appetite", "food-and-mood-careful"]
  }
}
```

## Safety notes
Phrases that must raise a help card before any article (see `src/content/safety.json`):
- **Medical (existing card), add phrases:** "choking every time i eat", "coughing when i drink", "wet gurgly voice after eating", "chest infections keep coming back" (dysphagia signs [16]); "stoma not working", "no output from my stoma", "stoma blocked" (UOAA: suspected blockage needs quick attention, often the ER [39]); "fever on chemo", "temperature during chemo", "chills after chemo" (NCI: fever 100.5 °F / 38 °C or higher, call your care team; infections during treatment can be life-threatening [36]); "lithium shaking confused", "lithium blurred vision vomiting", "lithium toxicity" (NHS: an emergency [46]; US readers call 911); "dizzy fainting pots" goes to the medical card, not an article.
- **ED card:** "arfid", "scared to eat", "afraid of choking so i stopped eating", "only eat safe foods losing weight". Route to `is-it-arfid` with ANAD (1-888-375-7767, verified in 12-personas raw). For UK readers, link Beat's ARFID page [13]. Beat's helpline number was not verified this session, so print no number.
- **Crisis card:** depression, bipolar and schizophrenia queries that include self-harm words use the existing 988 / Tele-MANAS 14416 card.
- **Food money:** disability plus "can't afford food" uses the existing food card. Possible new line: Meals on Wheels America's provider finder (eligibility is adults 60+ with mobility challenges that make shopping or cooking hard) [52].
- **Group-specific services to consider for safety.json (verified URLs):** Alzheimer's Association 24/7 Helpline 800-272-3900 [29], for dementia carers. The Kidney Care UK support line 0808 801 00 00 was seen on their page [31] but is UK-only, so add it only if Diya wants UK lines.
- **Never-do rules for writers:** no texture levels or thickening instructions (SLT sets them [26]); no POTS salt or fluid amounts as advice [21]; no "cut salt" advice on lithium pages, and no lithium readers routed to `too-much-namak` without a caveat [46][47]; no protein cutting for Parkinson's [25]; no potassium or phosphorus lists as instructions for CKD [30]; "never stop or change a medicine on your own" on every medicine page.

## Sources
[1] Spinal Cord Injury Ontario, "Small Changes, Big Payoff: Making Your Kitchen More Accessible" — https://www.sciontario.org/voices-blog/kitchen-accessibility-blog/
[2] MSKTC, "Nutrition and Spinal Cord Injury" — https://msktc.org/sci/factsheets/nutrition-and-spinal-cord-injury
[3] Brooks Rehabilitation, "VIDEO: Wheelchair Accessibility in the Kitchen" — https://brooksrehab.org/?p=13440
[4] Heart & Stroke Foundation, "Meals" — https://www.heartandstroke.ca/stroke/recovery-and-support/everyday-tasks/meals
[5] NCOA, "How Older Adults Can Manage Arthritis Hand Pain in the Kitchen" — https://www.ncoa.org/article/get-cooking-top-tips-for-older-adults-managing-arthritis-hand-pain
[6] Arthritis Foundation, "Arthritis-Friendly Kitchen Tools" — https://www.arthritis.org/health-wellness/healthy-living/daily-living/life-hacks-tips/arthritis-friendly-kitchen-tools
[7] Michael J. Fox Foundation, "In the Kitchen: Assistive Devices for People with Parkinson's" (2022) — https://www.michaeljfox.org/news/kitchen-assistive-devices-people-parkinsons
[8] RNIB, "Cooking" — https://www.rnib.org.uk/living-with-sight-loss/independent-living/cooking/
[9] Rizzo et al. 2026, "Culinary Skills of Visually Impaired People and Associated Factors", J Nutr Educ Behav — https://pubmed.ncbi.nlm.nih.gov/42118081/
[10] McKee et al. 2019, "Deaf Adults' Health Literacy and Access to Health Information: Protocol", JMIR Res Protoc — https://www.ncbi.nlm.nih.gov/pmc/articles/PMC6812478/
[11] National Autistic Society, "Eating - a guide for all audiences" — https://www.autism.org.uk/advice-and-guidance/topics/behaviour/eating/all-audiences
[12] Remón et al. 2025, "Food and Nutrition in Autistic Adults: Knowledge Gaps and Future Perspectives", Nutrients — https://pubmed.ncbi.nlm.nih.gov/40362765/
[13] Beat, "ARFID - Avoidant/Restrictive Food Intake Disorder" — https://www.beateatingdisorders.org.uk/types/arfid
[14] Mencap, "A Healthier Me" — https://www.mencap.org.uk/node/2721
[15] Share Community, "Accessible healthy eating resources" — https://www.sharecommunity.org.uk/accessible-healthy-eating-resources
[16] NHS, "Dysphagia (swallowing problems)" — https://www.nhs.uk/conditions/swallowing-problems-dysphagia/
[17] NICE NG206, ME/CFS Recommendations (1.12.19–1.12.26) — https://www.nice.org.uk/guidance/ng206/chapter/Recommendations
[18] British Dietetic Association, "Long Covid and diet" — https://www.bda.uk.com/resource/long-covid-and-diet.html
[19] MS Society UK, "Special diets and MS" — https://www.mssociety.org.uk/diets
[20] NHS, "Postural tachycardia syndrome (PoTS)" — https://www.nhs.uk/conditions/postural-tachycardia-syndrome/
[21] Dysautonomia International, "Postural Orthostatic Tachycardia Syndrome" — https://www.dysautonomiainternational.org/page.php?ID=30
[22] NHS, "Long COVID" — https://www.nhs.uk/conditions/covid-19/long-term-effects-of-covid-19-long-covid/
[23] NHS, "Ehlers-Danlos syndromes (EDS)" — https://www.nhs.uk/conditions/ehlers-danlos-syndromes/
[24] Parkinson's UK, "Eating a balanced diet" — https://www.parkinsons.org.uk/support/managing-parkinsons/diet-and-food/food-groups
[25] Parkinson's UK, "Parkinson's medication and your diet" — https://parkinsons.org.uk/node/1013461
[26] IDDSI, "The IDDSI Framework" — https://iddsi.org/framework/
[27] Cichero et al. 2017, "Development of International Terminology and Definitions for Texture-Modified Foods and Thickened Fluids Used in Dysphagia Management: The IDDSI Framework", Dysphagia — https://pubmed.ncbi.nlm.nih.gov/27913916/
[28] Alzheimer's Society, "Supporting someone with dementia to eat and drink" — https://www.alzheimers.org.uk/get-support/daily-living/improving-eating-experience-dementia
[29] Alzheimer's Association, "24/7 Helpline" — https://www.alz.org/help-support/resources/helpline
[30] NIDDK, "Healthy Eating for Adults with Chronic Kidney Disease" — https://www.niddk.nih.gov/health-information/kidney-disease/chronic-kidney-disease-ckd/healthy-eating-adults-chronic-kidney-disease
[31] Kidney Care UK, "Managing carbs, salt and potassium in South Asian food" — https://kidneycareuk.org/get-support/healthy-diet-support/managing-carbs-salt-and-potassium-in-south-asian-food/
[32] Kidney Care UK, "Enjoy South Asian food when you're living with CKD" — https://kidneycareuk.org/get-support/healthy-diet-support/enjoy-south-asian-food-with-ckd/
[33] NCI, "Weight Changes, Malnutrition, and Cancer" — https://www.cancer.gov/about-cancer/treatment/side-effects/appetite-loss
[34] NCI, "Mouth and Throat Problems and Cancer Treatment" — https://www.cancer.gov/about-cancer/treatment/side-effects/mouth-throat
[35] NCI, "Nausea and Vomiting and Cancer" — https://www.cancer.gov/about-cancer/treatment/side-effects/nausea-vomiting
[36] NCI, "Infection and Neutropenia and Cancer Treatment" — https://www.cancer.gov/about-cancer/treatment/side-effects/infection
[37] FDA, "Food Safety for Older Adults and People with Cancer, Diabetes, HIV/AIDS, Organ Transplants, and Autoimmune Diseases" (booklet PDF read) — https://www.fda.gov/food/people-risk-foodborne-illness/food-safety-older-adults
[38] Rock et al. 2022, "American Cancer Society nutrition and physical activity guideline for cancer survivors", CA Cancer J Clin — https://pubmed.ncbi.nlm.nih.gov/35294043/
[39] UOAA, "Ostomy Diet & Nutrition Information" — https://www.ostomy.org/diet-nutrition/
[40] Rubino et al. 2020, "Joint international consensus statement for ending stigma of obesity", Nat Med — https://pubmed.ncbi.nlm.nih.gov/32127716/
[41] Dugmore et al. 2020, "Effects of weight-neutral approaches compared with traditional weight-loss approaches…: a systematic review and meta-analysis", Nutr Rev — https://pubmed.ncbi.nlm.nih.gov/31393568/
[42] The Hillingdon Hospitals NHS FT, "Eating Well with a Small Appetite" — https://thh.nhs.uk/eating-well-with-a-small-appetite
[43] NHS, "Malnutrition" — https://www.nhs.uk/conditions/malnutrition/
[44] Firth et al. 2019, "The Lancet Psychiatry Commission: a blueprint for protecting physical health in people with mental illness", Lancet Psychiatry — https://pubmed.ncbi.nlm.nih.gov/31324560/ (record read; full abstract not retrievable, see [45])
[45] Healio, "Commission offers ways to improve physical health of people with mental illness" (2019) — https://www.healio.com/news/psychiatry/20190723/commission-offers-ways-to-improve-physical-health-of-people-with-mental-illness
[46] NHS, "Side effects of lithium" — https://www.nhs.uk/medicines/lithium/side-effects-of-lithium/
[47] NHS, "About lithium" — https://www.nhs.uk/medicines/lithium/about-lithium/
[48] NHS, "Side effects of olanzapine" — https://www.nhs.uk/medicines/olanzapine/side-effects-of-olanzapine/
[49] NHS, "Antidepressants" (side effects) — https://www.nhs.uk/mental-health/talking-therapies-medicine-treatments/medicines-and-psychiatry/ssri-antidepressants/side-effects/
[50] NHS, "Symptoms - Depression in adults" — https://www.nhs.uk/mental-health/conditions/depression-in-adults/symptoms/
[51] NHS, "Living with - Schizophrenia" — https://www.nhs.uk/mental-health/conditions/schizophrenia/living-with/
[52] Meals on Wheels America, "Find Meals and Services Near You" — https://www.mealsonwheelsamerica.org/find-meals-and-services/

UNRESOLVED or not used (blocked or 404 this session): Stroke Association UK eating page (403), Guy's and St Thomas' one-hand page (403), Mind lithium and antipsychotics pages (Cloudflare), NIA dementia eating page (404), NHS ARFID page (404), WCRF survivors page (404), UCLH post-COVID diet (blocked), American Cancer Society helpline number (not found on fetched pages, so not listed), Beat helpline number (not verified), and the ARFID adult prevalence figure (secondary source only).

Raw files: `raw/mobility-hands-kitchen.md`, `raw/sensory-blind-deaf.md`, `raw/neurodivergent-arfid-id.md`, `raw/energy-limiting-conditions.md`, `raw/neuro-swallow-dementia.md`, `raw/clinical-kidney-cancer-ostomy-transplant.md`, `raw/larger-bodies-small-appetites.md`, `raw/mental-illness-medication.md`.
