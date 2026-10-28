---
title: Personas defined by a goal or a health condition
queen: 12-personas
worker: w-goals-conditions
date: 2026-10-23
topic_tags: [personas, goals, conditions, glp1, prediabetes, diabetes, hypertension, ibs, masld, thyroid, eating-disorders, endurance, vegetarian-protein, longevity, pcos, scope-of-practice]
meta_level: base
relish_relevance: high
confidence: medium
sources_count: 30
---

## Summary (5 sentences max)
Sixteen goal- or condition-defined personas, each anchored to fetched primary sources, mapped to what `/story`, `/atlas` and the exports already do, and given a hard scope line for referring out. The strongest-evidence personas, where food alone moves hard outcomes, are prediabetes (DPP −58%, IDPP −28.5% in leaner Asian Indians), early type 2 diabetes (DiRECT remission 46%), blood pressure and LDL (DASH −11.4 mmHg systolic in hypertensives; Portfolio LDL −17%), MASLD (≥10% loss → NASH resolution in 90%) and the GLP-1 user (a four-society advisory gives concrete protein, fibre and nausea guidance). Two personas are defined mainly by what Relish must *not* do: people in eating-disorder recovery and chronic dieters, for whom calorie trackers are implicated (73% of MyFitnessPal users in ED treatment said it contributed). The South Asian lens changes defaults in at least four personas: screen at BMI ≥23 (ADA 2025), "thin" people get prediabetes, vegetarian protein must be planned, and family cooking is the unit of change. The biggest product gap across personas is a condition-aware entry point: today the plan builder asks goal = build/lean/longevity but has no "I have a diagnosis" path, no referral layer, and no "on a GLP-1" switch.

## Key findings

### P-G1 Wants to lose fat without obsessing
- **Situation:** 25–45, has dieted before, wants a few kilos off and less mental noise about food; open to a plan, allergic to tracking.
- **Jobs to be done:** a default plate that is filling at fewer calories without counting; know how much protein keeps them full and keeps muscle; a plan for the wedding/Diwali week; what to do the day after a "bad" day; a shopping list that makes the week automatic.
- **Why it's real (evidence):** Protein beyond ~1.6 g/kg/day gave no further lean-mass gain during resistance training [1], so a target can be a range, not a number to chase. Dieting and unhealthy weight-control behaviours in adolescents predicted *more* weight gain and binge eating five years later (OR for overweight 2.7 girls / 3.2 boys) [22]. Calorie-tracker use is associated with higher eating concern and restraint in college students [23].
- **Relish today:** `/story` hunger chapter (full ≠ fed), meals chapter, treats ("dessert is not a moral event"), shop list; `/atlas` plan builder with goal = lean. Gap: no lapse-is-not-relapse script surfaced in `/story`, no referral line on the lean path, no "event week" module.
- **Onboarding:** arrives from a newsletter or a myth card on social; taps "Full is not the same as fed" → 3-tap plan (sex, pattern, goal = lean) → export the plan to Notion/notes.
- **Scope line:** refer out if they report bingeing with loss of control, compensatory behaviours, or weight-loss goals below a healthy BMI range; show ANAD [26]. No calorie targets on screen.
- **Reached through:** newsletter, Instagram myth cards, workplace wellness talks, South Asian community WhatsApp groups.
- **Validate it:** "What did the last diet you quit ask you to do every day?" "What does a good food day feel like, not weigh?" "When you slip, what do you tell yourself the next morning?"
- **Citable asset to build:** "The no-count plate" one-pager: protein range by body weight [1] + vegetable half + dal/grain quarter, with the lapse script printed on the back.

### P-G2 Wants to build muscle on a vegetarian diet
- **Situation:** 18–40, lacto-vegetarian (often Jain or Hindu household), started lifting, told "you can't build muscle without meat".
- **Jobs to be done:** hit ~1.6 g/kg without whey dependence; which dal/paneer/soy/curd combos per meal; eating enough on a family menu; budget protein list; answer the uncle at dinner.
- **Why it's real (evidence):** Protein beyond ~1.62 g/kg/day added no further fat-free mass in a 49-RCT meta-analysis (n=1,863) [1]. Habitual vegans and omnivores matched at 1.6 g/kg gained the same leg lean mass (1.2 kg each) over 12 weeks of training [2]; note protein was topped up with soy vs whey, so whole-food-only equivalence is inferred, not tested.
- **Relish today:** `/atlas` plan builder with goal = build and vegetarian pattern; pairing chapter. Gap: no per-meal protein view, no Jain (no onion/garlic/root) filter, no "family pot + my add-on" pattern.
- **Onboarding:** from a gym-community link or Reddit; taps plan builder → goal = build, pattern = vegetarian → "show protein per meal" → shopping list to Instacart.
- **Scope line:** kidney disease or reduced eGFR → clinician before raising protein; any steroid/"pre-workout" questions → Relish does not advise (no supplements).
- **Reached through:** college lifting clubs, Indian student associations, gym coaches, YouTube fitness creators with vegetarian audiences.
- **Validate it:** "What did you eat yesterday, and where was the protein?" "Who cooks most of your meals?" "What would you stop doing if it cost you muscle?"
- **Citable asset to build:** "Vegetarian 1.6" table: 30 South Asian dishes with grams of protein per normal serving (computed from `foods.json`, never hand-typed) and a 3-meal template.

### P-G3 Endurance runner / cyclist
- **Situation:** 25–50, training for a half/full marathon or century ride, often also trying to lose weight; South Asian runners' clubs are growing.
- **Jobs to be done:** what to eat before a long run that sits well; carbs without fear; recovery meal from home food; iron for a vegetarian runner; spot under-fuelling.
- **Why it's real (evidence):** The joint AND/DC/ACSM position holds that well-chosen type, amount and timing of food and fluid enhances performance and recovery, and that athletes should be referred to an RD for a personal plan [20]. The 2023 IOC consensus defines REDs as harm to health and performance from low energy availability in female *and* male athletes, with growing evidence for low carbohydrate availability and a mental-health interplay [21].
- **Relish today:** `/atlas` nutrient pages (iron, carbohydrate), timing chapter in `/story`. Gap: no training-day vs rest-day plan, no REDs warning signs, no "fuel the long run" export to `.ics`.
- **Onboarding:** from a running-club newsletter; taps timing chapter → iron page → plan builder with a "training load" knob (to build).
- **Scope line:** missed or irregular periods, recurrent stress fractures, or deliberate weight cutting for performance → sports medicine/RD (REDs CAT2 is a clinician tool [21]).
- **Reached through:** local running clubs, Strava clubs, charity-run teams, cycling shops.
- **Validate it:** "What do you eat in the three hours before a long run?" "Have you tried to lose weight while training?" "Has a coach ever asked about your periods/energy?"
- **Citable asset to build:** "Fuel the long run, desi edition": pre/during/after options (idli, poha, banana, curd rice) with timing, plus a REDs red-flags box.

### P-G4 On a GLP-1 (semaglutide/tirzepatide), worried about muscle and nausea
- **Situation:** 30–65, started a GLP-1 via clinician or telehealth; eating far less, nauseous some days, read that "you lose muscle".
- **Jobs to be done:** protein-first small meals when nothing appeals; what to eat on dose day; constipation from home foods; keep lifting; still eat with family.
- **Why it's real (evidence):** STEP 1: −14.9% body weight at 68 weeks vs −2.4% placebo; nausea and diarrhoea were the most common adverse events, usually transient [13]. The 2025 ACLM/ASN/OMA/TOS advisory cites ~38% of weight lost in STEP 1 as lean mass, suggests 1.2–1.6 g/kg/day protein (or 80–120 g/day), strength training ≥3×/week, small meals every 3–4 h for nausea, gradual whole-food fibre, and screening for disordered eating [12].
- **Relish today:** plan builder (goal = lean), protein and fibre nutrient pages, Ask Relish chat. Gap: no "on a GLP-1" switch that reshapes portions into small protein-dense meals, no nausea menu, no lift reminder.
- **Onboarding:** from search ("what to eat on Ozempic Indian food") or a clinician handout; taps "On a GLP-1?" → small-meal plan → `.ics` reminders for protein meals and lifting days.
- **Scope line:** persistent vomiting, inability to keep fluids down, severe abdominal pain, or fainting → prescriber today; history of a restrictive eating disorder → prescriber/ED specialist (the advisory treats restrictive EDs as a contraindication [12]). Relish never advises on dosing or sourcing.
- **Reached through:** obesity-medicine clinics, telehealth GLP-1 programs (as a neutral food companion), r/Semaglutide-type communities, pharmacists.
- **Validate it:** "What does a nauseous day of eating look like?" "Has anyone told you how much protein to eat?" "What's hardest about family meals on the drug?"
- **Citable asset to build:** the GLP-1 food-first companion card: 10 small protein-dense South Asian mini-meals with grams, the advisory's nausea list, and a 2×/week strength checklist [12].

### P-G5 Coming off a GLP-1 (the off-ramp)
- **Situation:** 30–65, stopping for cost, side effects or supply; afraid of regain.
- **Jobs to be done:** a maintenance plate for returning appetite; how to tell hunger from "food noise"; keep the strength habit; a plan for the first 12 weeks off.
- **Why it's real (evidence):** In the STEP 1 extension, people who stopped semaglutide regained two-thirds of the lost weight by one year (11.6 of 17.3 percentage points) and cardiometabolic gains reverted toward baseline [14]. Animal meta-analysis suggests benefits of weight loss do not persist after regain [27].
- **Relish today:** hunger chapter, plan builder. Gap: no off-ramp module, no maintenance-phase framing.
- **Onboarding:** from the GLP-1 track; taps "Stopping soon?" → hunger-signals checkpoint → 12-week maintenance plan export.
- **Scope line:** any decision to stop, taper or restart belongs to the prescriber; rapid regain with distress or bingeing → clinician/ANAD.
- **Reached through:** same as P-G4; employer plans that stop covering GLP-1s.
- **Validate it:** "Why are you stopping?" "What did your appetite do last time you stopped a diet?" "What habit from the drug months do you want to keep?"
- **Citable asset to build:** "The off-ramp": a 12-week maintenance guide built on the STEP 1 extension curve [14], honest about regain.

### P-G6 Newly diagnosed prediabetes (often "but I'm not overweight")
- **Situation:** 30–55, South Asian, A1c 5.7–6.4%, BMI 23–27, told "watch your rice".
- **Jobs to be done:** what actually lowers risk; swap white rice without abandoning it; walk-after-meals plan; explain it to a parent who cooks; know when to retest.
- **Why it's real (evidence):** DPP: lifestyle (≥7% weight loss, ≥150 min/week activity) cut diabetes incidence 58% vs 31% for metformin [3]. In Asian Indians who were younger and leaner (mean BMI 25.8), lifestyle advice cut risk 28.5% and 3-year incidence in controls was 55% [4]. ADA 2025 recommends testing at BMI ≥23 for people of Asian ancestry with a risk factor, and yearly testing once prediabetic [5]. MASALA finds South Asians have higher insulin resistance even at low BMI [7].
- **Relish today:** gaps chapter, timing chapter, myths (rice), plan builder. Gap: no "I have prediabetes" entry, no waist/BMI-23 explainer, no retest reminder.
- **Onboarding:** from a doctor's portal message → search; taps "Just told I have prediabetes" → 3-tap plan with a glucose-friendly lens → `.ics` yearly-retest reminder [5].
- **Scope line:** A1c ≥6.5% or fasting glucose in the diabetes range, symptoms (thirst, weight loss), or pregnancy → clinician; Relish does not interpret labs beyond stating the ADA thresholds.
- **Reached through:** primary care and CDC-recognised DPP providers, temples/gurdwaras/community health fairs, South Asian physician networks.
- **Validate it:** "What did your doctor tell you to change?" "Who decides what's for dinner at home?" "What would make a walk after dinner actually happen?"
- **Citable asset to build:** "Prediabetes at BMI 23": a one-page explainer with ADA Table 2.5 [5], the DPP/IDPP effect sizes [3][4], and three family-meal swaps.

### P-G7 Type 2 diabetes, managing with family food
- **Situation:** 40–70, on metformin or more; eats from a shared family pot cooked by a spouse or parent.
- **Jobs to be done:** plate order and portion for rice/roti; festival sweets plan; tell the cook what to change; whether remission is possible; meal ideas that the whole family eats.
- **Why it's real (evidence):** DiRECT (UK primary care, diagnosed <6 years): 46% remission at 12 months vs 4% control; remission tracked weight loss (86% of those losing ≥15 kg) [8]. Kerala DPP showed peer-led group sessions (15 sessions, lay leaders) are deliverable in an Indian community setting [30].
- **Relish today:** meals chapter, treats chapter, shopping list. Gap: no family-mode plan (one pot, different plates), no medication-aware caveat.
- **Onboarding:** from a family member's share; taps "Cooking for someone with diabetes" → family plate → share list to the household cook's phone.
- **Scope line:** on insulin or sulfonylureas → any change in carbohydrate intake needs the care team (hypoglycaemia risk); very-low-calorie/total diet replacement (DiRECT used 825–853 kcal/day with medication withdrawal under supervision [8]) is clinician-only, never a Relish plan.
- **Reached through:** diabetes educators, community clinics, adult children (see P-G15).
- **Validate it:** "Who cooks, and do they know what your doctor said?" "What food would you never give up?" "What happens at festivals?"
- **Citable asset to build:** "One pot, two plates": how to serve the same family meal for diabetes-friendly portions, with DiRECT honestly framed [8].

### P-G8 High blood pressure / high cholesterol after a first scare
- **Situation:** 35–65, a reading in the 130s–140s or an LDL flagged at a check-up; sometimes a parent's heart attack.
- **Jobs to be done:** salt in pickles/papad/namkeen; a cholesterol-lowering grocery list; is ghee/coconut oil okay; what to eat while waiting to see if meds are needed.
- **Why it's real (evidence):** DASH lowered BP 5.5/3.0 mmHg overall and 11.4/5.5 mmHg in hypertensives vs control [9]; DASH plus low sodium was 11.5 mmHg lower systolic in hypertensives than control-high-sodium [10]. The Portfolio pattern (nuts, plant protein, viscous fibre, sterols) lowered LDL ~17% with high certainty [11]. ADA treats BP ≥130/80 as a diabetes-screening risk factor [5].
- **Relish today:** `/atlas` sodium/potassium/fibre pages, myths, shopping list. Gap: no BP/LDL lens in the plan builder; Portfolio components (oats, soy, nuts, psyllium-free whole foods) not bundled.
- **Onboarding:** from search after a check-up; taps "My BP/cholesterol came back high" → DASH-Portfolio plan → shopping list.
- **Scope line:** very high readings, chest pain, or symptoms → urgent care; whether to start a statin/antihypertensive is the clinician's decision, and food is framed as alongside, not instead of.
- **Reached through:** primary care, pharmacies with BP kiosks, cardiology follow-ups, South Asian heart-health groups.
- **Validate it:** "What did you change the week after the reading?" "Which salty foods are non-negotiable at home?" "Did anyone suggest a food pattern by name?"
- **Citable asset to build:** "DASH meets the Portfolio, in a desi kitchen": a week of meals with sodium estimates from `foods.json` and the trial numbers [9][10][11].

### P-G9 IBS / gut trouble
- **Situation:** 20–50, bloating and erratic bowels; has cut onion, garlic and dairy on guesswork.
- **Jobs to be done:** know whether low-FODMAP is worth trying; do it with Indian food (hing for onion/garlic); reintroduce instead of restricting forever; keep fibre and protein up.
- **Why it's real (evidence):** In a network meta-analysis of 13 RCTs (n=944), low-FODMAP ranked first for global symptoms (RR not improving 0.67) but most trials were in specialist care and few studied reintroduction [15]. ACG recommends a *limited trial* of low-FODMAP and suggests celiac serology and faecal calprotectin to rule out other disease in diarrhoea-predominant symptoms [16].
- **Relish today:** atlas fibre and microbiome content. Gap: no FODMAP-aware swap list, no "three phases" structure.
- **Onboarding:** from search; taps "My gut is a mess" → scope check (have you been diagnosed?) → reintroduction-first explainer.
- **Scope line:** undiagnosed symptoms → clinician first (celiac and IBD workup per ACG [16]); standard red flags (blood in stool, unintended weight loss, nocturnal symptoms, new onset later in life; not separately sourced here) → clinician; elimination diets should be RD-guided and time-limited.
- **Reached through:** GI clinics, IBS support communities, RD referrals.
- **Validate it:** "What have you cut, and for how long?" "Has a doctor ruled out celiac?" "What food do you miss most?"
- **Citable asset to build:** "Low-FODMAP, Indian kitchen, with an exit": swap list (hing, garlic-infused oil, lactose-free curd) and a reintroduction calendar, citing [15][16].

### P-G10 Fatty liver (MASLD)
- **Situation:** 30–60, ultrasound "incidental fatty liver"; often lean-ish South Asian man; told "lose weight, cut alcohol".
- **Jobs to be done:** how much weight loss matters; what the new name means; foods to prioritise; whether coffee/turmeric "detox" helps (no "detox" language).
- **Why it's real (evidence):** In 293 biopsy-proven NASH patients, ≥10% weight loss gave NASH resolution in 90% and fibrosis regression in 45%; ≥5% gave resolution in 58% [17]. NAFLD/NASH were renamed MASLD/MASH by a 236-panellist multisociety Delphi partly to drop stigmatising language [18].
- **Relish today:** generic lean plan. Gap: no MASLD page; ADA lists MASLD as an insulin-resistance condition for diabetes screening [5], which links this persona to P-G6.
- **Onboarding:** from a radiology report search; taps "Fatty liver" → plain explainer → lean plan with a liver lens.
- **Scope line:** abnormal liver enzymes, fibrosis scores, or any alcohol-use concern → hepatology/primary care; no herbal or "liver cleanse" content.
- **Reached through:** hepatology clinics, primary care, South Asian men's health events.
- **Validate it:** "What did the report say and what were you told?" "How much alcohol is normal in your circle?" "Does 'fatty liver' feel like a diagnosis or a footnote?"
- **Citable asset to build:** "Your liver on 5% and 10%": the Vilar-Gomez dose-response as a single chart [17].

### P-G11 Hypothyroid, "my metabolism is broken"
- **Situation:** 25–60, mostly women, on levothyroxine, weight up, feels nothing works.
- **Jobs to be done:** know how much of the gain is thyroid; whether soy/cabbage are banned; time pills vs breakfast (ask the pharmacist); a non-punitive plan.
- **Why it's real (evidence):** The American Thyroid Association estimates about 5–10 lb of gain is thyroid-related, mostly salt and water, and that treatment returns weight to pre-hypothyroid levels; beyond that, weight follows the same factors as anyone else [19].
- **Relish today:** myths chapter. Gap: no thyroid myth cards (goitrogens, soy) with sourced verdicts.
- **Onboarding:** from a "thyroid diet" search; taps the myth card → ATA explainer → standard plan.
- **Scope line:** dose questions, pregnancy, symptoms despite treatment → endocrinologist/pharmacist. No iodine or "thyroid support" products.
- **Reached through:** women's health creators, PCOS/thyroid groups (overlap with P-G14).
- **Validate it:** "What have you been told to avoid?" "How much weight do you think is the thyroid?" "What would make you trust a food plan again?"
- **Citable asset to build:** "Thyroid and weight, honestly" myth card quoting ATA [19]; goitrogen claims marked UNRESOLVED until a sourced worker checks them.

### P-G12 In eating-disorder recovery (what Relish must NOT do)
- **Situation:** 16–40, in or after treatment for anorexia, bulimia, binge eating or ARFID; may land on Relish via a friend's share.
- **Jobs to be done:** read about food without numbers; find a recovery-safe recipe; be pointed to help without shame.
- **Why it's real (evidence):** ~75% of 105 people diagnosed with an ED used MyFitnessPal and 73% of them felt it contributed to their ED [24]. NEDA's chatbot was taken down in 2023 after giving a person 500–1,000 kcal deficit and 1–2 lb/week advice [25]. ANAD runs a free helpline, 1-888-375-7767, Mon–Fri 9am–9pm CT [26].
- **Relish today:** no calorie counters (good). Risks: plan builder "lean" goal, protein-gram targets, and Ask Relish chat could hand numbers to someone restricting.
- **Onboarding:** *should not be onboarded into a plan.* A visible "in recovery? switch off numbers" toggle hides grams, the lean goal and deficits site-wide and shows ANAD.
- **Scope line:** Relish does not give meal plans, weight goals, or calorie/protein targets to anyone who discloses an ED; the chat must refuse and refer (ANAD [26]); never coach someone in active treatment without their treatment team.
- **Reached through:** not marketed to; safety partnership with ANAD/ED clinicians to review copy.
- **Validate it (with clinicians, not patients first):** "Which words on this page would worry you for a patient?" "What should a site do when someone discloses?" "Would a numbers-off mode be enough?"
- **Citable asset to build:** a public "Recovery-safe mode" policy page and a chat refusal test suite.

### P-G13 Chronic dieter tired of apps
- **Situation:** 30–60, has used five apps and three diets; weight cycled; deleted MyFitnessPal in anger.
- **Jobs to be done:** permission to stop counting; a structure that isn't a diet; one habit at a time; a way to judge a plan without the scale.
- **Why it's real (evidence):** Calorie trackers are associated with higher eating concern and restraint [23] and are perceived as harmful by many in ED treatment [24]. Dieting predicted later weight gain and binge eating in Project EAT [22]. Benefits of weight loss did not persist after regain in an animal meta-analysis; human data are observational and conflicting [27].
- **Relish today:** treats chapter, no-tracking stance, coach prompt. Gap: no "after the diet" landing page; AI-coach prompt should state "no calorie targets".
- **Onboarding:** from a newsletter; taps "Done with diets" → treats/reframe chapter → one-habit plan.
- **Scope line:** binge eating with loss of control or compensatory behaviours → ANAD/clinician [26].
- **Reached through:** newsletter, podcasts on anti-diet themes (vetted for evidence), therapists.
- **Validate it:** "Which app did you quit last and why?" "What did you measure success by?" "What would 'enough' look like?"
- **Citable asset to build:** "After the app": a 4-week non-numeric plan with the lapse script, citing [22][23][24].

### P-G14 PCOS (added)
- **Situation:** 18–40, South Asian woman, irregular cycles, insulin resistance, told "just lose weight".
- **Jobs to be done:** what eating pattern actually matters; protein and fibre at breakfast; screen for diabetes; avoid supplement marketing.
- **Why it's real (evidence):** The 2023 international PCOS guideline contains 254 recommendations and practice points but notes evidence is generally low quality [29]. ADA lists PCOS as a risk factor for diabetes screening [5].
- **Relish today:** atlas life-stage options. Gap: no PCOS page; a heavy supplement-marketing space Relish can counter.
- **Onboarding:** from a creator link; taps "PCOS" → guideline-honest explainer → plan builder.
- **Scope line:** fertility, medication, or disordered-eating signs → gynaecology/endocrinology/ED services.
- **Reached through:** women's-health creators, university health centres.
- **Validate it:** "What were you told to eat?" "What have you bought for PCOS?" "Has anyone checked your glucose?"
- **Citable asset to build:** "PCOS: what the guideline says and doesn't" (needs a worker to read the full guideline's lifestyle chapter; specific diet recommendations UNRESOLVED here).

### P-G15 Adult child managing a parent's condition (added)
- **Situation:** 25–45, in the US; parent in India or at home has diabetes/BP; wants to help without lecturing.
- **Jobs to be done:** send the parent a plan in Hindi/regional language; change the shopping list remotely; explain DASH/DPP to a parent; set reminders.
- **Why it's real (evidence):** Family and cultural factors shape diet and activity in South Asian migrants [7]; lifestyle prevention works in Indian settings [4][30].
- **Relish today:** shopping-list exports (Instacart, Amazon) and `.ics`. Gap: no translation, no "send to parent" format.
- **Onboarding:** from a share; taps "For my parent" → condition → printable/WhatsApp-friendly plan.
- **Scope line:** medication changes, hypoglycaemia, falls → parent's clinician.
- **Reached through:** diaspora groups, WhatsApp, newsletter.
- **Validate it:** "How do you talk to your parent about food?" "Who shops for them?" "What language would they read?"
- **Citable asset to build:** a bilingual one-page "plate for Amma/Papa" PDF.

### P-G16 Longevity optimiser drawn to biohacking
- **Situation:** 30–55, tech-adjacent, CGM-curious, podcast listener, wants "optimal".
- **Jobs to be done:** know which personalisation is proven; a no-supplement longevity plate; when a test is worth it.
- **Why it's real (evidence):** In Food4Me (n=1,269 completers), personalised advice improved diet vs generic advice, but adding phenotype or genotype did not improve it further [28].
- **Relish today:** `/atlas` longevity goal, frontier plates. Gap: no "personalisation honesty" scale.
- **Onboarding:** from a podcast/HN link; taps longevity goal → evidence-grade explainer → plan.
- **Scope line:** off-label drugs, extreme fasting, or abnormal lab interpretation → clinician; no supplements ever.
- **Reached through:** tech newsletters, Hacker News, longevity podcasts (as the sceptical voice).
- **Validate it:** "What have you bought to optimise health?" "What would change your mind about a gadget?" "Which number do you check most?"
- **Citable asset to build:** "Proven / conditional / unproven / theatre" chart for personalisation, anchored on Food4Me [28].

## What Relish should do with this
1. **Add a "What's going on for you?" entry** to `/story` chapter 2 and the plan builder: none / prediabetes / type 2 / BP-cholesterol / fatty liver / IBS / thyroid / PCOS / on a GLP-1 / stopping a GLP-1 / in ED recovery. Each sets a lens and a scope-line card. Needs from Amit: a decision on which conditions ship first (suggest GLP-1, prediabetes, BP).
2. **Recovery-safe mode (numbers-off)** site-wide, plus chat refusal rules in `functions/api/chat.js` for ED disclosure, GLP-1 dosing, insulin carb changes and lab interpretation. Needs: nothing but review by a clinician Diya trusts.
3. **A referral layer**: one JSON of scope lines (from this file) rendered on every condition lens and in exports. Needs: decision to name ANAD as the ED referral (verified helpline [26]).
4. **Four citable assets first:** GLP-1 companion card [12], "Prediabetes at BMI 23" [3][4][5], "DASH meets Portfolio" [9][10][11], "Your liver on 5% and 10%" [17].
5. **Family mode** (one pot, two plates; send to parent). Needs: decision on translation (Hindi first?).

## Adjacent-field connections
Scope-of-practice law (10-business-strategy-legal: never "MNT" without an RD); harm avoidance (03); South Asian cardiometabolic risk (05); GLP-1 frontier (09); chat guardrails (07); aviation-style checklists for the referral layer (08).

## Open questions / what we could not verify
- Whole-food-only vegetarian protein equivalence at 1.6 g/kg (Hevia-Larraín used soy isolate) [2].
- PCOS-specific dietary recommendations (only the guideline summary abstract was read) [29].
- AASLD 2023 practice-guidance weight-loss targets: abstract not available via Europe PMC; not cited. UNRESOLVED.
- Human weight-cycling harm: only an animal meta-analysis was read [27]; human evidence UNRESOLVED.
- Goitrogen/soy and hypothyroidism claims: UNRESOLVED.
- NEDA screening tool page returned 403; not cited.
- IBS red-flag list is standard clinical convention, not separately sourced here.

## Sources
[1] Morton RW et al. A systematic review, meta-analysis and meta-regression of the effect of protein supplementation on resistance training-induced gains in muscle mass and strength in healthy adults. Br J Sports Med — https://doi.org/10.1136/bjsports-2017-097608 — (2018, meta-analysis)
[2] Hevia-Larraín V et al. High-Protein Plant-Based Diet Versus a Protein-Matched Omnivorous Diet to Support Resistance Training Adaptations. Sports Med — https://doi.org/10.1007/s40279-021-01434-9 — (2021, controlled trial)
[3] Knowler WC et al. (DPP Research Group). Reduction in the incidence of type 2 diabetes with lifestyle intervention or metformin. NEJM — https://doi.org/10.1056/NEJMoa012512 — (2002, RCT)
[4] Ramachandran A et al. The Indian Diabetes Prevention Programme (IDPP-1). Diabetologia — https://doi.org/10.1007/s00125-005-0097-z — (2006, RCT)
[5] ADA Professional Practice Committee. 2. Diagnosis and Classification of Diabetes: Standards of Care in Diabetes—2025 (Table 2.5). Diabetes Care — https://pmc.ncbi.nlm.nih.gov/articles/PMC11635041/ — (2025, guideline)
[6] Hsu WC et al. BMI cut points to identify at-risk Asian Americans for type 2 diabetes screening. Diabetes Care — https://pmc.ncbi.nlm.nih.gov/articles/PMC4392932/ — (2015, position/analysis; background only, not cited inline)
[7] Gujral UP, Kanaya AM. Epidemiology of diabetes among South Asians in the United States: lessons from the MASALA study. Ann NY Acad Sci — https://doi.org/10.1111/nyas.14530 — (2021, review)
[8] Lean MEJ et al. Primary care-led weight management for remission of type 2 diabetes (DiRECT). Lancet — https://doi.org/10.1016/S0140-6736(17)33102-1 — (2018, cluster RCT)
[9] Appel LJ et al. A clinical trial of the effects of dietary patterns on blood pressure (DASH). NEJM — https://doi.org/10.1056/NEJM199704173361601 — (1997, RCT)
[10] Sacks FM et al. Effects on blood pressure of reduced dietary sodium and the DASH diet. NEJM — https://doi.org/10.1056/NEJM200101043440101 — (2001, RCT)
[11] Chiavaroli L et al. Portfolio Dietary Pattern and Cardiovascular Disease: systematic review and meta-analysis of controlled trials. Prog Cardiovasc Dis — https://doi.org/10.1016/j.pcad.2018.05.004 — (2018, meta-analysis)
[12] Mozaffarian D et al. Nutritional priorities to support GLP-1 therapy for obesity: joint Advisory from ACLM, ASN, OMA and TOS. Obesity — https://pmc.ncbi.nlm.nih.gov/articles/PMC12304835/ — (2025, consensus advisory)
[13] Wilding JPH et al. Once-Weekly Semaglutide in Adults with Overweight or Obesity (STEP 1). NEJM — https://doi.org/10.1056/NEJMoa2032183 — (2021, RCT)
[14] Wilding JPH et al. Weight regain and cardiometabolic effects after withdrawal of semaglutide: STEP 1 extension. Diabetes Obes Metab — https://doi.org/10.1111/dom.14725 — (2022, RCT extension)
[15] Black CJ, Staudacher HM, Ford AC. Efficacy of a low FODMAP diet in IBS: systematic review and network meta-analysis. Gut — https://doi.org/10.1136/gutjnl-2021-325214 — (2022, network meta-analysis)
[16] Lacy BE et al. ACG Clinical Guideline: Management of Irritable Bowel Syndrome. Am J Gastroenterol — https://doi.org/10.14309/ajg.0000000000001036 — (2021, guideline)
[17] Vilar-Gomez E et al. Weight loss through lifestyle modification significantly reduces features of nonalcoholic steatohepatitis. Gastroenterology — https://doi.org/10.1053/j.gastro.2015.04.005 — (2015, prospective cohort)
[18] Rinella ME et al. A multisociety Delphi consensus statement on new fatty liver disease nomenclature. Hepatology — https://doi.org/10.1097/HEP.0000000000000520 — (2023, consensus)
[19] American Thyroid Association. Thyroid and Weight — https://www.thyroid.org/thyroid-and-weight/ — (accessed 2026, patient guidance)
[20] Thomas DT, Erdman KA, Burke LM. Position of AND, DC and ACSM: Nutrition and Athletic Performance. J Acad Nutr Diet — https://doi.org/10.1016/j.jand.2015.12.006 — (2016, position statement)
[21] Mountjoy M et al. 2023 IOC consensus statement on Relative Energy Deficiency in Sport (REDs). Br J Sports Med — https://doi.org/10.1136/bjsports-2023-106994 — (2023, consensus)
[22] Neumark-Sztainer D et al. Obesity, disordered eating, and eating disorders in a longitudinal study of adolescents (Project EAT). J Am Diet Assoc — https://doi.org/10.1016/j.jada.2006.01.003 — (2006, cohort)
[23] Simpson CC, Mazzeo SE. Calorie counting and fitness tracking technology: associations with eating disorder symptomatology. Eat Behav — https://doi.org/10.1016/j.eatbeh.2017.02.002 — (2017, cross-sectional)
[24] Levinson CA, Fewell L, Brosof LC. My Fitness Pal calorie tracker usage in the eating disorders. Eat Behav — https://doi.org/10.1016/j.eatbeh.2017.08.003 — (2017, cross-sectional clinical)
[25] NPR. Eating disorder helpline takes down chatbot after it gave weight loss advice — https://www.npr.org/2023/06/08/1181131532/eating-disorder-helpline-takes-down-chatbot-after-it-gave-weight-loss-advice — (2023, news)
[26] ANAD. Eating Disorders Helpline — https://anad.org/get-support/eating-disorders-helpline/ — (accessed 2026-10-23, docs)
[27] Thillainadesan S et al. The impact of weight cycling on health outcomes in animal models: systematic review and meta-analysis. Obes Rev — https://doi.org/10.1111/obr.13416 — (2022, animal meta-analysis)
[28] Celis-Morales C et al. Effect of personalized nutrition on health-related behaviour change: Food4Me RCT. Int J Epidemiol — https://doi.org/10.1093/ije/dyw186 — (2017, RCT)
[29] Teede HJ et al. Recommendations from the 2023 international evidence-based guideline for the assessment and management of PCOS. Eur J Endocrinol — https://doi.org/10.1093/ejendo/lvad096 — (2023, guideline; summary abstract only)
[30] Sathish T et al. Cost-effectiveness of a lifestyle intervention in high-risk individuals for diabetes: Kerala Diabetes Prevention Program. BMC Med — https://doi.org/10.1186/s12916-020-01704-9 — (2020, trial-based economic analysis)
