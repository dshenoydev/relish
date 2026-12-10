# Queen I: identity, culture and faith (round 5, something for everyone)
**Queen:** 19-everyone/i-identity · **Workers:** 0 (queen did the work; no subagents per brief) · **Raw files:** 8 · **Date:** 2026-11-15

## Summary
Relish's 240 articles speak fluently to South Asian, Hindu, Jain and Muslim readers, but almost every other heritage and faith falls through: 25 of 79 identity/faith queries run through `why.mjs` returned no article, and 22 more landed somewhere wrong or tone-risky ("soul food healthy" → `dal-smells-off`, "spam musubi" → `the-voice-after-dessert`, "lent fasting" → `forgot-to-defrost`, "collard greens" → `chai-and-coffee-math`). The evidence supports one frame for all of them: heritage diets (African, Latin American, Asian, Indigenous, Middle Eastern) share a plant-forward core, and the risk usually sits in a specific modern overlay (fried food, sugary drinks, salt from packets, cubes and sauces), so the honest message is "keep your food's grammar, change the overlay" rather than "fix your culture". Advice that asks people to drop staples (rice, tortillas) is reported as infeasible and ignored, while each country's own dietary guideline (Mexico, Jamaica, Nigeria, China, Japan, Korea, Philippines, Viet Nam, Iran, Türkiye) already puts its staples on the plate. Faith readers need rules respected ("ask, don't prescribe"), protein and B12/iodine planning on plant-only days, and a hard safety rule for fasting on glucose-lowering medicines. We enumerate 74 personas (70 thin or missing), propose 25 articles, and supply a 24-topic lexicon (422 phrases, including Spanish, Tagalog, AAVE, Yiddish, Amharic, Hawaiian Pidgin and Hinglish) plus two verified language-access additions for `safety.json`.

## Persona enumeration
"Served today by" = the finder's best match or the closest existing slug. Gap: none / thin / missing. Sources [S#] are listed at the end.

| ID | persona | situation / use case | why it's real (cited) | served today by | gap |
|---|---|---|---|---|---|
| P-I1 | Black American adult raised on Sunday soul food | Told soul food is "unhealthy"; wants to keep greens, beans, sweet potatoes | Soul food = African American foodways [S4]; staples nutrient-dense [S5]; African Heritage pyramid [S1] | nothing (finder → dal-smells-off) | missing |
| P-I2 | Black adult with high BP in the family, told "it's genetic" | Wants to know if salt sensitivity is a "race gene" | Racial gap in salt sensitivity disappears at high potassium intakes [S6] | pressure-pill-or-plate (generic) | thin |
| P-I3 | Church cook / repast and fellowship-hall family | Feeds a congregation; diabetes and BP in the pews | Heritage cooking courses run in churches and community centres [S2] | nothing | missing |
| P-I4 | Southern family (Black or white) with a fried holiday table | Diabetes in parents; fried chicken, mac and cheese, sweet tea | Southern pattern (fried, added fats, processed meats, SSBs) HR 1.56 for CHD [S3] | diabetes-family-kitchen (desi-framed) | thin |
| P-I5 | Jamaican / Trinidadian / Haitian household | Rice and peas, provisions, callaloo, plantain | Jamaica's own six-group guide [S7] | nothing | missing |
| P-I6 | Indo-Caribbean (Guyanese, Trinidadian) family | Roti, curry, sugar; diabetes at lower BMI | Indo-Guyanese diabetes 28.7% vs 14.5% white, lower BMI [S9] | screen-at-23 (South Asian framing) | thin |
| P-I7 | West African immigrant parent (Nigerian, Ghanaian) | Jollof, egusi, fufu; kids want "American" food | Nigeria's guide: limit bouillon cubes, salt, sugar [S8]; African heritage pyramid [S1] | new-country-plate (desi-framed) | missing |
| P-I8 | Ethiopian / Eritrean Orthodox faster | ~vegan fast days for weeks; skips breakfast | Fasting cohort lost fat-free mass too [S10] | fasting-season (Hindu vrat) | missing |
| P-I9 | Somali / East African Muslim household | Halal, Ramadan, rice and pasta (baasto) | Ramadan already served; cuisine not | ramadan-nights | thin |
| P-I10 | Rastafari ital cook | Plant-based, salt-free, no iodised salt | Ital: no salt, herbs, plant foods [S11]; vegan iodine note [S12] | nothing | missing |
| P-I11 | Black vegan reclaiming heritage plant foods | Wants protein and B12 handled without "white wellness" framing | Heritage pyramid is plant-based at its base [S1]; vegan B12 [S63] | plant-bowl-math | thin |
| P-I12 | Adult told "you're lactose intolerant because you're Black / Asian / Latino" | Avoids all dairy, worried about calcium | Malabsorption ≠ intolerance; ~a cup of milk tolerated by many [S64][S65] | keep-your-dahi (desi-framed) | thin |
| P-I13 | Mexican-American family told to stop tortillas | Corn tortillas and beans daily | Mexico's guide puts tortillas and beans in the daily plate [S15]; Mexican-heritage diet quality highest in HCHS/SOL [S13] | prediabetes-first-steps (rice/desi) | missing |
| P-I14 | Puerto Rican / Dominican / Cuban household | Arroz con habichuelas, plantain, sofrito, sazón packets | Diet quality varies by heritage (PR 56 vs Mexican 71) [S13]; rice-beans pattern differs by group [S14] | nothing | missing |
| P-I15 | Central American family (Salvadoran, Guatemalan, Honduran) | Pupusas, beans, tortillas, atol | Central American diet quality among the best in HCHS/SOL [S13] | nothing | missing |
| P-I16 | South American family (Colombian, Peruvian, Venezuelan, Brazilian) | Arepas, rice-beans-meat plates | South American plate example in plate-method guidance [S16] | nothing | missing |
| P-I17 | Spanish-preferred reader (abuela, papá) | Searches in Spanish | 39% of Spanish speakers speak English < "very well" [S19] | nothing in Spanish | missing |
| P-I18 | Second-generation Latino young adult | Eats more fast food than parents, wants to keep family food | Fewer US years → fewer burgers/fries/soda [S14] | nothing | missing |
| P-I19 | Latino family with "azúcar" (diabetes) | Tortillas, rice, aguas frescas | Plate method works with tortillas/rice [S16]; language-concordant care better control [S17] | diabetes-family-kitchen (desi) | thin |
| P-I20 | Afro-Latino / Garifuna household | Coconut, cassava, fish, plantain | Shares Caribbean staples [S7][S1] | nothing | missing |
| P-I21 | Chinese immigrant elder told to cut rice | Rice "the most crucial source of energy" | "Cut rice" seen as infeasible and ignored [S23] | prediabetes-first-steps (desi) | thin |
| P-I22 | Chinese family with hot/cold (yin-yang) food beliefs | Advice clashes with balance beliefs and family roles | Frame advice around balance and food rituals [S22] | nothing | missing |
| P-I23 | Korean American: soups, kimchi, noodles | Worried kimchi is "too salty" | Top sodium sources: noodles/dumplings, soups, kimchi [S30] | nothing | missing |
| P-I24 | Japanese American / washoku-curious | "Japanese diet longevity" | Japan's spinning-top guide [S26] | who-lives-longest | thin |
| P-I25 | East Asian adult who flushes with alcohol | ALDH2 flush | Covered in round 4 | the-flush-is-a-signal | none |
| P-I26 | Asian American never screened ("I'm thin") | Normal BMI, family diabetes | Screen at BMI ≥23; BMI 25 misses ~36% [S20] | screen-at-23 (South Asian framing) | thin |
| P-I27 | Taiwanese / Chinese Buddhist vegetarian | Temple vegetarian, mock meats | Tzu Chi cohort HR 0.65 for diabetes [S61] | nothing | missing |
| P-I28 | Filipino American family | Rice, adobo, sinigang, parties; "high blood" | Filipino hypertension 29.4% vs Chinese 15.4% [S21]; Pinggang Pinoy [S28] | nothing (finder: none) | missing |
| P-I29 | Vietnamese American | Pho, bun, fish sauce, rice | Viet Nam guide: low salt, fish, beans [S29]; 57% speak English < very well [S19] | nothing | missing |
| P-I30 | Thai / Lao / Cambodian household | Sticky rice, fermented fish, herbs | Rice- and ferment-centred; shares SE Asian sodium issue [S29][S30] | nothing | missing |
| P-I31 | Indonesian / Malaysian (often halal) | Rice, sambal, rendang | Rice-centred; halal | nothing | missing |
| P-I32 | Hmong family | Rice, fresh greens, freshly killed meat; small apartments, no garden | Hmong focus groups: gardens lost, too much fatty pork [S31] | nothing | missing |
| P-I33 | Arab American (Levantine, Iraqi, Yemeni) | Told their food is "Mediterranean" but diabetes high | Dearborn diabetes 15.5% women, 20.1% men [S32] | nothing (finder → deep-sleep-after-40) | missing |
| P-I34 | Persian / Iranian household | Rice (tahdig), khoresh, Nowruz | Iran's own guide: legumes daily, whole-grain bread [S37] | nothing | missing |
| P-I35 | Turkish household | Lentil soup, olive-oil vegetables, bread, tea and sweets | Türkiye's guide: legumes, whole grains, less animal fat [S38] | nothing | missing |
| P-I36 | North African (Moroccan, Algerian, Egyptian) | Couscous, tagine, foul, bread | Part of the region the Med diet is named for [S35] | nothing | missing |
| P-I37 | MENA reader invisible in data | "Am I white in the stats?" | MENA category added to federal standards 2024 [S34]; "few data exists" [S33] | nothing | missing |
| P-I38 | Chaldean / Assyrian / Coptic Christian | Long Lents, meatless weeks | Orthodox fasting is periodic vegetarian [S52] | nothing | missing |
| P-I39 | Native American family using commodity (FDPIR) foods | Flour, cheese, canned goods; wants traditional foods | Commodity rations replaced traditional food systems [S39][S40] | nothing | missing |
| P-I40 | Urban Native adult reconnecting with traditional foods | Three Sisters, wild rice, bison, salmon | Tribally led Traditional Foods Project [S39] | nothing (finder → back-to-school-lunches) | missing |
| P-I41 | Native reader asking "is frybread bad?" | Frybread at powwows: survival food and celebration | Frybread history [S40] | nothing | missing |
| P-I42 | Alaska Native subsistence eater | Fish, seal oil, berries, store food prices | Traditional fats/fish named in FNIM guide [S43] | nothing | missing |
| P-I43 | First Nations / Métis / Inuit (Canada) | Bannock, game, fish | FNIM guide archived [S43] | nothing | missing |
| P-I44 | Native Hawaiian | Kalo/poi, ulu, fish, plate lunch | Waianae traditional diet lowered BP and cholesterol [S41] | nothing (finder: none) | missing |
| P-I45 | Pacific Islander (Samoan, Tongan, Marshallese, Chamorro) | Feasts, rice, Spam, church | NHPI die of diabetes ~2x US rate [S42] | nothing (finder → the-voice-after-dessert for spam musubi) | missing |
| P-I46 | Appalachian family | Soup beans, cornbread, garden, canning | Appalachian preservation and gardens [S44][S45] | nothing (finder → first-time-cook) | missing |
| P-I47 | Midwest / rural white potluck and casserole family | Hot dish, church potlucks, no gym for 30 miles | Diabetes belt tracks fitness-facility scarcity [S46] | nothing | missing |
| P-I48 | Eastern European household (Polish, Ukrainian, Russian-speaking) | Pickles, cured meats, rye, pierogi | Eastern Europe/Central Asia have the highest salt intakes in WHO Europe [S48] | nothing | missing |
| P-I49 | Russian-speaking elder in the US | Kasha, borscht, sour cream; reads in Russian | Language access gap [S19] | nothing | missing |
| P-I50 | Mixed-heritage household (two cuisines) | Whose food tonight? Kids belong to both | Intercultural couples negotiate food tensions, build a shared identity [S49] | in-laws-kitchen (SA-learning only) | thin |
| P-I51 | Pakistani / Bangladeshi Muslim household | Halal, biryani, Bengali fish and rice | Regional kitchens persona exists (P-H10) | many-kitchens | thin |
| P-I52 | Sri Lankan / Tamil household | Rice and curry, coconut, string hoppers | (P-H10) | many-kitchens | thin |
| P-I53 | Nepali / Bhutanese-Nepali refugee family | Dal bhat, less walking after resettlement | Diabetes 2.29x US after resettlement (n=81) [S50] | many-kitchens | missing |
| P-I54 | Goan / Kerala / Mangalorean Christian | Lent, pork vindaloo, fish curry | Catholic and Orthodox Lent rules [S51][S52] | nothing | missing |
| P-I55 | Parsi / Afghan / Tibetan household | Small communities, distinct cuisines | No source fetched (UNRESOLVED) | many-kitchens | thin |
| P-I56 | Catholic keeping Lent | Meatless Fridays; Ash Wednesday / Good Friday fast | USCCB: exemptions for illness, diabetes, pregnancy [S51] | nothing (finder → forgot-to-defrost) | missing |
| P-I57 | Orthodox Christian (Greek, Russian, Serbian, Romanian) Great Lent | Weeks of no meat, dairy, eggs; fish some days | Sarri: periodic vegetarian with fish [S52] | fasting-season (wrong tradition) | missing |
| P-I58 | Jewish kosher keeper wanting to eat better | Meat/dairy separation, pareve shelf | Kashrut basics [S53][S54] | nothing | missing |
| P-I59 | Yom Kippur faster on diabetes medicines | 25-hour fast, insulin or sulfonylureas | Physician first; some should not fast [S56][S57] | fasting-season (Hindu) | missing |
| P-I60 | Passover week cook | Chametz out; kitniyot by custom | Chametz/kitniyot rules [S55] | nothing | missing |
| P-I61 | Sikh family / langar regular | Vegetarian langar, dal-roti-kheer | Langar: no meat, eggs or animal fat, open to all [S60] | nothing | missing |
| P-I62 | Buddhist vegetarian (any heritage) | Temple meals, mock meats, B12 | Vegetarian diabetes cohort [S61]; B12 [S63] | nothing | missing |
| P-I63 | Seventh-day Adventist | Vegetarian or pesco; often famous for longevity | AHS-2: vegetarians HR 0.88 all-cause [S62] | nothing (finder: none) | missing |
| P-I64 | Latter-day Saint | Word of Wisdom (no coffee/tea/alcohol), fast Sunday | D&C 89 [S59]; LDS fasting with diabetes [S57] | nothing (finder → in-laws-kitchen) | missing |
| P-I65 | Bahá'í in the Fast | 19 days, sunrise to sunset, March | Ages 15–70, exemptions [S58] | fasting-season (wrong tradition) | missing |
| P-I66 | Muslim in Ramadan | Suhoor to iftar | Served | ramadan-nights, fasting-through-the-workday | none |
| P-I67 | Hindu fasting observer | Navratri, ekadashi | Served | fasting-season | none |
| P-I68 | Jain | No roots, before sunset | Served | vegetarian-and-jain-gaps, jain-at-the-work-dinner | none |
| P-I69 | Secular ethical vegan | Vegan for animals or climate; worried about B12, protein | Vegan diets adequate if planned; B12 needs a reliable source [S63] | plant-bowl-math, vegetarian-muscle | thin |
| P-I70 | "My doctor says my culture's food is bad" | Shame, gives up or ignores advice | Advice clashing with staples gets ignored [S23]; perceived bias lowers adherence [S16] | nothing (finder → low-spoon-kitchen) | missing |
| P-I71 | Family that shows love by feeding (non-South-Asian) | Abuela, nonna, bubbe, lola: "eat, eat" | Food beliefs and family roles shape adherence [S22][S24] | no-aunty-im-full (desi-framed) | thin |
| P-I72 | Limited-English reader in any language | Reads Chinese, Vietnamese, Arabic, Tagalog, Spanish | 52–57% of Chinese/Vietnamese speakers < very well English [S19] | nothing | missing |
| P-I73 | Adult child translating health advice for parents | Interprets at appointments, adapts recipes | Language-concordant care linked to better control [S17][S18] | nothing | missing |
| P-I74 | Child of immigrants told at school their lunch "smells" | Wants to keep home food | Heritage diets are plant-forward models [S36] (school angle: Queen T) | back-to-school-lunches | thin |

Counts: 74 personas; none 4, thin 17, missing 53 (gaps = 70).

## Proposed new articles
Each row: `slug | title | kind | months | personas | practical promise | sources`. All sources fetched and read 2026-11-15.

| slug | title (≤6 words) | kind | months | personas | practical promise | 3–6 verified sources |
|---|---|---|---|---|---|---|
| soul-food-roots | Soul food is heritage food | home | any | P-I1, P-I3, P-I4, P-I11 | Keep Sunday dinner; greens, peas and sweet potatoes are the roots; move the fried and sugary overlay to "sometimes"; keep the pot likker | Oldways African Heritage Diet https://oldwayspt.org/traditional-diets/african-heritage-diet · Healthy Soul Food Your Way (eatright) https://www.eatright.org/health/lifestyle/culture-and-traditions/healthy-soul-food-your-way · Tufts, Soul food https://www.nutritionletter.tufts.edu/general-nutrition/soul-food/ · A Taste of African Heritage evaluation https://agris.fao.org/search/en/records/65e0113d0f3e94b9e5dee93d · REGARDS Southern pattern https://pubmed.ncbi.nlm.nih.gov/26260732/ |
| pressure-not-a-race-gene | Blood pressure isn't a race gene | science | any | P-I2, P-I4 | Potassium foods (beans, greens, sweet potato, plantain) plus less packaged salt; "it's genetic" is not the end of the story; How we know | Kurtz 2021 salt sensitivity and potassium https://doi.org/10.1152/ajpheart.00980.2020 · Tufts, Soul food (salt, flavour swaps) https://www.nutritionletter.tufts.edu/general-nutrition/soul-food/ · REGARDS https://pubmed.ncbi.nlm.nih.gov/26260732/ · Oldways African Heritage https://oldwayspt.org/traditional-diets/african-heritage-diet |
| caribbean-pot | Rice and peas, done right | home | any | P-I5, P-I6, P-I20, P-I10 | Build the plate from Jamaica's own six groups (provisions, peas, callaloo, fish); watch the salt in seasoning; Indo-Caribbean screening line | FAO Jamaica guidelines https://www.fao.org/nutrition/education/food-dietary-guidelines/regions/countries/jamaica/en/ · Hosler 2013 Indo-Guyanese diabetes https://www.cdc.gov/pcd/issues/2013/12_0211.htm · Oldways African Heritage https://oldwayspt.org/traditional-diets/african-heritage-diet · Hsu 2015 BMI 23 screening https://diabetesjournals.org/care/article/38/1/150/37769/ |
| jollof-and-greens | Jollof night, West African plate | home | any | P-I7, P-I9 | Keep jollof, egusi, beans and greens; the bouillon cube is the salt; bridge meals for kids | FAO Nigeria guidelines https://www.fao.org/nutrition/education/food-dietary-guidelines/regions/countries/nigeria/en/ · Oldways African Heritage https://oldwayspt.org/traditional-diets/african-heritage-diet · LeBlanc 2024 heritage diets https://doi.org/10.1016/j.advnut.2024.100221 |
| tortilla-stays | Keep the tortillas, build the plate | goal | any | P-I13, P-I15, P-I19 | Corn tortillas and beans daily, half the plate vegetables, water instead of refrescos; what to ask the doctor instead of "stop tortillas" | FAO Mexico guidelines https://www.fao.org/nutrition/education/food-dietary-guidelines/regions/countries/mexico/en/ · HCHS/SOL adherence 2019 https://doi.org/10.1089/heq.2018.0105 · HCHS/SOL patterns 2021 https://doi.org/10.1093/jn/nxab165 · Diabetes Plate Method for Cultural Diets https://www.todaysdietitian.com/the-diabetes-plate-method-for-cultural-diets/ |
| rice-beans-plantain | Rice, beans, plantain: a plate | home | any | P-I14, P-I16, P-I20, P-I18 | Habichuelas and arroz as a protein pair, plantain boiled or baked as often as fried, sofrito for flavour, sazón packets as the salt to watch | HCHS/SOL adherence https://doi.org/10.1089/heq.2018.0105 · HCHS/SOL patterns https://doi.org/10.1093/jn/nxab165 · FAO Jamaica (plantain, tubers, legumes) https://www.fao.org/nutrition/education/food-dietary-guidelines/regions/countries/jamaica/en/ · LeBlanc 2024 https://doi.org/10.1016/j.advnut.2024.100221 |
| ask-in-your-language | Ask for care in your language | start | any | P-I17, P-I72, P-I73, P-I49 | How to ask for an interpreter, bring your real menu, and translate advice for parents; crisis line in Spanish and 240+ languages | Fernandez 2011 DISTANCE https://doi.org/10.1007/s11606-010-1507-6 · Hacker 2012 Cambridge Health Alliance https://doi.org/10.1371/journal.pone.0038507 · Census languages 2022 https://www.census.gov/library/stories/2022/12/languages-we-speak-in-united-states.html · 988 languages FAQ https://988lifeline.org/faq/calling-the-988-lifeline/faq-is-the-988-lifeline-available-in-other-languages-for-non-english-speakers/ · Leung 2014 (translated materials that don't fit) https://europepmc.org/articles/PMC4244415 |
| rice-stays-bowl-changes | Rice stays. The bowl changes. | goal | any | P-I21, P-I26, P-I28, P-I29, P-I30, P-I31, P-I32, P-I53 | Keep rice, change what surrounds it (vegetable half, fish/tofu/egg/beans), screen at BMI 23, frame as balance | Hsu 2015 https://diabetesjournals.org/care/article/38/1/150/37769/ · Leung 2014 https://europepmc.org/articles/PMC4244415 · Chesla 2009 https://doi.org/10.2337/dc09-0278 · FAO China https://www.fao.org/nutrition/education/food-dietary-guidelines/regions/countries/china/en/ · FAO Japan https://www.fao.org/nutrition/education/food-dietary-guidelines/regions/countries/japan/en/ |
| broth-pickle-salt | Broth, pickles, kimchi: the salt | home | any | P-I23, P-I29, P-I30, P-I48, P-I49 | Keep the ferments and soups; lower the salt dose (drink less broth, dilute, fewer packets), add potassium foods | Ko 2019 Korean American sodium sources https://doi.org/10.1177/1043659618785226 · Kwong 2023 WHO Europe salt https://doi.org/10.1017/s136898002200218x · FAO Korea https://www.fao.org/nutrition/education/food-dietary-guidelines/regions/countries/republic-of-korea/en/ · FAO Viet Nam https://www.fao.org/nutrition/education/food-dietary-guidelines/regions/countries/viet-nam/en/ · Kurtz 2021 potassium https://doi.org/10.1152/ajpheart.00980.2020 |
| pinggang-pinoy-party | Pinggang Pinoy at the party | home | any | P-I28 | The Filipino plate from the Philippines' own guide; the party table without shame; why a BP check matters | FAO Philippines https://www.fao.org/nutrition/education/food-dietary-guidelines/regions/countries/philippines/en/ · Perera 2024 Asian subgroups https://doi.org/10.1016/j.amjcard.2024.01.029 · Hsu 2015 https://diabetesjournals.org/care/article/38/1/150/37769/ |
| the-mezze-table | The Middle Eastern table, honestly | home | any | P-I33, P-I34, P-I35, P-I36, P-I37 | Lentils, foul, herbs, olive-oil vegetables are the model; bread volume, sweets with tea and sugary drinks are where risk sits; screen with family history | Jaber 2003 Arab Americans https://doi.org/10.2337/diacare.26.2.308 · FAO Iran https://www.fao.org/nutrition/education/food-dietary-guidelines/regions/countries/iran/en/ · FAO Türkiye https://www.fao.org/nutrition/education/food-dietary-guidelines/regions/countries/turkey/en/ · Burt 2021 via Lehman https://www.lehman.edu/news/2021/Is-the-Med-Diet-Serving-Up-Systemic-Racism.php · CRS on MENA category https://www.everycrsreport.com/reports/IN12304.html |
| three-sisters-table | Corn, beans, squash, and you | home | any | P-I39, P-I40, P-I41, P-I42, P-I43 | Traditional foods as health food, folded into what's on the shelf; frybread as a feast food, told honestly; point to tribal programmes. Needs a Native reviewer | Traditional Foods Project MMWR 2016 https://www.cdc.gov/mmwr/volumes/65/su/su6501a3.htm · Frybread, Encyclopedia of Oklahoma History https://www.okhistory.org/publications/enc/entry?entry=FR023 · Health Canada FNIM guide (archived) https://www.canada.ca/en/health-canada/services/food-nutrition/reports-publications/eating-well-canada-food-guide-first-nations-inuit-metis.html |
| kalo-fish-and-the-feast | Kalo, fish, and the feast | home | any | P-I44, P-I45 | Poi, ulu, fish and greens as the base; the plate lunch and the feast without mockery; get BP and sugar checked and treated | Shintani 1991 Waianae diet https://doi.org/10.1093/ajcn/53.6.1647s · OMH Diabetes and NHPI https://minorityhealth.hhs.gov/diabetes-and-native-hawaiianspacific-islanders · LeBlanc 2024 https://doi.org/10.1016/j.advnut.2024.100221 |
| soup-beans-and-cornbread | Soup beans and cornbread count | home | any | P-I46, P-I47, P-I4 | Beans, greens and garden vegetables are the heritage; fatback and sweet tea are the overlay; potluck tactics; walking where there's no gym | WVPB Appalachian gardens https://wvpublic.org/story/wvpb-news/your-pandemic-era-sourdough-starters-and-victory-gardens-never-went-away-in-appalachia/ · Beverly 2018 meaning of food https://europepmc.org/articles/PMC5813303 · Myers 2017 diabetes belt https://europepmc.org/articles/PMC5269515 · REGARDS https://pubmed.ncbi.nlm.nih.gov/26260732/ |
| two-kitchens-one-table | Two cuisines, one dinner table | home | any | P-I50, P-I74 | Rotate nights, build a "third cuisine", let kids cook both; pairs with in-laws-kitchen | Rogan 2018 intercultural food tensions https://eprints.lancs.ac.uk/id/eprint/125436/ · LeBlanc 2024 https://doi.org/10.1016/j.advnut.2024.100221 · Li-Geng 2020 bicultural resources https://doi.org/10.1089/heq.2019.0087 |
| dal-bhat-new-home | Dal bhat in a new country | start | any | P-I53, P-I55 | Keep dal bhat tarkari; add back the walking the old life built in; screen early | Kadariya 2023 Bhutanese-Nepali https://doi.org/10.7759/cureus.39698 · Hsu 2015 https://diabetesjournals.org/care/article/38/1/150/37769/ · Kim 2007 (resettlement barriers, Hmong) https://www.cdc.gov/pcd/issues/2007/oct/07_0074.htm |
| grow-what-grandma-grew | Grow what your grandmother grew | season | 4,5,6,7,8,9 | P-I32, P-I40, P-I46, P-I47 | Containers on a balcony or porch for the crops of your heritage; a garden is food, movement and family | Dobson 2016 container gardening https://vtechworks.lib.vt.edu/items/f6a1c581-73aa-4d1c-a6f4-8bb800d0dcc2 · Kim 2007 Hmong https://www.cdc.gov/pcd/issues/2007/oct/07_0074.htm · Traditional Foods Project https://www.cdc.gov/mmwr/volumes/65/su/su6501a3.htm · WVPB https://wvpublic.org/story/wvpb-news/your-pandemic-era-sourdough-starters-and-victory-gardens-never-went-away-in-appalachia/ |
| grandmas-food-isnt-the-problem | Grandma's food isn't the problem | mind | any | P-I70, P-I71, P-I22, P-I18 | "Keep the grammar, change the overlay"; scripts for the doctor ("what can I keep?") and for family who feed with love | LeBlanc 2024 https://doi.org/10.1016/j.advnut.2024.100221 · Burt 2021 via Lehman https://www.lehman.edu/news/2021/Is-the-Med-Diet-Serving-Up-Systemic-Racism.php · Chesla 2009 https://doi.org/10.2337/dc09-0278 · Leung 2014 https://europepmc.org/articles/PMC4244415 · Li-Geng 2020 https://doi.org/10.1089/heq.2019.0087 |
| lactose-not-a-verdict | Lactose: a cup, not a verdict | science | any | P-I12, P-I7, P-I21 | Malabsorption ≠ intolerance; try a cup with a meal; yogurt and hard cheese; non-dairy calcium; ancestry isn't a diagnosis. Links milk-and-the-gradient | NIDDK definition & facts https://www.niddk.nih.gov/health-information/digestive-diseases/lactose-intolerance/definition-facts · NIDDK eating, diet, nutrition https://www.niddk.nih.gov/health-information/digestive-diseases/lactose-intolerance/eating-diet-nutrition · MedlinePlus Genetics https://medlineplus.gov/genetics/condition/lactose-intolerance/ |
| lent-and-the-long-fast | Lent, from Fridays to fifty days | festival | 2,3,4,11,12 | P-I56, P-I57, P-I8, P-I38, P-I54 | Protein on meatless days (beans, lentils, shiro, fish where allowed); the rules already exempt illness, diabetes, pregnancy; ask your priest and clinician | USCCB Lent PDF https://www.usccb.org/resources/Fasting-Lent-Info.pdf · Sarri 2003 Greek Orthodox https://doi.org/10.1186/1471-2458-3-16 · Michael/Baye 2023 Ethiopian Orthodox https://doi.org/10.1038/s41598-023-35060-4 · Academy vegetarian position https://doi.org/10.1016/j.jand.2016.09.025 |
| fasting-with-medicines | Fasting for faith, on medicines | festival | any | P-I59, P-I64, P-I65, P-I8 | Pre-fast visit, written plan, which medicines change, when breaking the fast is the faithful choice | Katz 2009 Yom Kippur https://pubmed.ncbi.nlm.nih.gov/20070046/ · NIDDK fasting safely https://www.niddk.nih.gov/health-information/professionals/diabetes-discoveries-practice/fasting-safely-with-diabetes · Bahá'í fast (BWNS) https://news.bahai.org/story/508/ · USCCB exemptions https://www.usccb.org/resources/Fasting-Lent-Info.pdf |
| kosher-kitchen-good-plates | Kosher kitchen, good plates | home | any | P-I58 | A pareve protein shelf (beans, eggs, fish, tofu), fins-and-scales fish twice a week, dairy meals that aren't all bagels | Kashrut 101 https://www.myjewishlearning.com/article/kashrut-101/ · OU What is kosher https://oukosher.org/what-is-kosher/ · Academy vegetarian position (pareve plant protein) https://doi.org/10.1016/j.jand.2016.09.025 |
| passover-week-plate | Passover week, still plenty | festival | 3,4 | P-I60 | Without chametz (and, for many, kitniyot): eggs, fish, dairy, potatoes, vegetables, nuts, fruit; a matzah-heavy week made gentler | Chabad What is chametz https://chabad.org/holidays/passover/pesach_cdo/aid/1742/jewish/What-Is-Chametz.htm · Kashrut 101 https://www.myjewishlearning.com/article/kashrut-101/ · OU What is kosher https://oukosher.org/what-is-kosher/ |
| langar-plate | Langar plate, a full meal | home | any | P-I61 | Dal, roti, sabzi, dahi, kheer: build a complete plate; vegetarian by design so everyone can eat | Significance of Langar (San Jose Gurdwara) https://www.sanjosegurdwara.org/documents/The_Significance_of_Langar.pdf · Academy vegetarian position https://doi.org/10.1016/j.jand.2016.09.025 · (existing dal-chawal refs in src/atlas) |
| faith-vegetarian | Vegetarian by faith, done well | home | any | P-I62, P-I63, P-I27, P-I10, P-I11, P-I69, P-I64 | What Adventist and Buddhist cohorts show (honestly confounded); B12 and iodine via fortified foods and your clinician; protein pairings | Orlich 2013 AHS-2 https://doi.org/10.1001/jamainternmed.2013.6473 · Chiu 2018 Tzu Chi https://doi.org/10.1038/s41387-018-0022-4 · Academy vegetarian position https://doi.org/10.1016/j.jand.2016.09.025 · NHS iodine https://www.nhs.uk/conditions/vitamins-and-minerals/iodine/ · Jamaica Gleaner, ital http://past.jamaica-gleaner.com/article/health/20230712/importance-ital-food-our-culture · D&C 89 https://www.churchofjesuschrist.org/study/scriptures/dc-testament/dc/89?lang=eng |

Writer notes for the king: (1) every heritage article should name variety inside the group ("Jamaican and Haitian kitchens differ as much as Punjabi and Tamil"), cite the community's own guideline, and avoid "Black/Latino/Asian people are at risk" headlines; lead with the food. (2) Weight-neutral: Waianae, Ethiopian fasting and Greek fasting studies also report weight; quote blood pressure, cholesterol, protein and muscle, not weight. (3) `three-sisters-table`, `kalo-fish-and-the-feast`, `soul-food-roots` and the faith pieces need a reader from the community before publishing (needs-from-Amit: recruit paid sensitivity readers, ONE-PAGER proposal #9).

## Search lexicon
```json
{
  "soul-food": {
    "phrases": ["is soul food healthy", "soul food healthy", "soul food diabetes", "healthy soul food recipes", "sunday dinner is heavy", "my grandma greens", "collard greens healthy", "are collard greens good for you", "black eyed peas new years", "cornbread and greens", "mac and cheese every sunday", "how to make soul food healthier", "fried chicken sunday dinner", "pot likker", "sweet potato pie diabetes", "church dinner after service", "repast food", "black family food healthy", "eating healthy as a black woman", "healthy southern cooking", "smothered pork chops healthy", "hoppin john"],
    "words": ["soul", "collards", "collard", "cornbread", "hoppin", "likker", "repast", "chitlins", "okra", "yams"],
    "articles": ["soul-food-roots", "pressure-not-a-race-gene", "soup-beans-and-cornbread", "diabetes-family-kitchen"]
  },
  "blood-pressure-race-myth": {
    "phrases": ["is high blood pressure genetic in black people", "black people salt sensitive", "high blood pressure runs in my family", "salt gene", "slavery salt theory", "why do black people have high blood pressure", "my whole family has pressure", "pressure pills since 30", "potassium foods for blood pressure", "foods that lower blood pressure", "high blood", "high blood ako", "presion alta", "tengo la presion alta", "is it genetic or diet blood pressure", "bp runs in the family"],
    "words": ["pressure", "salt-sensitive", "potassium", "hypertension", "presion"],
    "articles": ["pressure-not-a-race-gene", "pressure-pill-or-plate", "broth-pickle-salt"]
  },
  "caribbean": {
    "phrases": ["is jamaican food healthy", "rice and peas healthy", "caribbean food diabetes", "healthy caribbean recipes", "ackee and saltfish healthy", "callaloo benefits", "provisions yam dasheen", "plantains healthy", "is fried plantain bad", "trini food healthy", "haitian food healthy", "manje ayisyen", "doubles and roti", "guyanese food diabetes", "curry and roti every day", "indo caribbean food", "west indian food healthy", "oxtail healthy", "sugar runs in my family caribbean", "i have sugar"],
    "words": ["jamaican", "trini", "trinidadian", "haitian", "guyanese", "callaloo", "ackee", "plantain", "provisions", "dasheen", "breadfruit"],
    "articles": ["caribbean-pot", "rice-beans-plantain", "screen-at-23", "soul-food-roots"]
  },
  "west-and-east-african": {
    "phrases": ["healthy nigerian food", "is jollof rice healthy", "jollof rice diabetes", "egusi soup healthy", "fufu and diabetes", "ghanaian food healthy", "african food healthy", "is african food fattening", "maggi cubes salt", "bouillon cube high blood pressure", "my kids only want american food", "ethiopian food healthy", "injera healthy", "is teff healthy", "shiro protein", "somali food healthy", "african food in america", "eating african food abroad"],
    "words": ["nigerian", "ghanaian", "jollof", "egusi", "fufu", "banku", "suya", "injera", "teff", "shiro", "maggi", "somali", "eritrean"],
    "articles": ["jollof-and-greens", "lent-and-the-long-fast", "new-country-plate", "soul-food-roots"]
  },
  "latino-plate": {
    "phrases": ["mexican food healthy", "is mexican food healthy", "comida saludable mexicana", "como comer sano", "como comer saludable", "my doctor said stop eating tortillas", "mi doctor dice que no coma tortillas", "are tortillas bad", "tortillas diabetes", "corn or flour tortillas healthier", "arroz con frijoles", "rice and beans enough protein", "are beans healthy", "frijoles saludables", "aguas frescas sugar", "pozole healthy", "pupusas healthy", "arepas healthy", "tengo azucar", "tengo diabetes que puedo comer", "comida latina diabetes", "el arroz engorda", "plato del bien comer", "comida de mi abuela"],
    "words": ["tortilla", "tortillas", "frijoles", "habichuelas", "arroz", "pupusa", "arepa", "pozole", "tamales", "sofrito", "sazon", "azucar", "saludable", "abuela"],
    "articles": ["tortilla-stays", "rice-beans-plantain", "grandmas-food-isnt-the-problem", "ask-in-your-language"]
  },
  "caribbean-latino": {
    "phrases": ["puerto rican food healthy", "dominican food healthy", "cuban food healthy", "arroz con habichuelas", "tostones vs maduros", "mangu healthy", "sazon packets salt", "adobo seasoning sodium", "platanos healthy", "garifuna food", "afro latino food", "comida dominicana saludable", "comida boricua", "rice beans and meat every day", "is white rice and beans healthy"],
    "words": ["boricua", "dominicana", "cubana", "mangu", "tostones", "maduros", "platanos", "garifuna"],
    "articles": ["rice-beans-plantain", "caribbean-pot", "broth-pickle-salt"]
  },
  "rice-centred-kitchens": {
    "phrases": ["is white rice bad asian", "doctor told me to stop eating rice", "can i eat rice with diabetes", "how much rice is ok", "asian diet diabetes", "i'm thin but have diabetes", "skinny asian diabetes", "chinese food healthy", "chinese medicine hot cold foods", "yin yang food", "heaty food", "cooling foods", "korean food diabetes", "bap every meal", "bawal ang kanin", "kanin diabetes", "com trang tieu duong", "hmong food healthy", "sticky rice healthy", "brown rice or white rice"],
    "words": ["rice", "kanin", "bap", "fan", "heaty", "yin", "yang", "hmong", "chinese", "jasmine", "sticky"],
    "articles": ["rice-stays-bowl-changes", "screen-at-23", "grandmas-food-isnt-the-problem", "prediabetes-first-steps"]
  },
  "soups-ferments-salt": {
    "phrases": ["kimchi good for you", "is kimchi too salty", "pho healthy", "pho broth sodium", "ramen every day", "miso soup salt", "fish sauce sodium", "soy sauce high blood pressure", "korean soups salty", "jjigae every day", "instant noodles health", "pickles high blood pressure", "sauerkraut salt", "pierogi healthy", "polish food healthy", "russian food healthy", "borscht healthy", "ukrainian food healthy", "kasha buckwheat healthy", "salo and pickles"],
    "words": ["kimchi", "pho", "ramen", "miso", "jjigae", "broth", "pickles", "sauerkraut", "pierogi", "borscht", "kasha", "buckwheat", "polish", "ukrainian", "russian"],
    "articles": ["broth-pickle-salt", "pressure-not-a-race-gene", "rice-stays-bowl-changes"]
  },
  "filipino": {
    "phrases": ["filipino food healthy", "is filipino food unhealthy", "pinggang pinoy", "adobo healthy", "sinigang healthy", "pancit at parties", "lechon and high blood", "high blood ako", "masustansyang pagkain", "filipino diet high blood pressure", "fil am health", "lola keeps feeding me", "kain na", "spam and rice every morning", "silog breakfast healthy"],
    "words": ["filipino", "pinoy", "adobo", "sinigang", "pancit", "lechon", "lumpia", "silog", "kain", "lola", "tagalog"],
    "articles": ["pinggang-pinoy-party", "rice-stays-bowl-changes", "pressure-not-a-race-gene"]
  },
  "middle-eastern": {
    "phrases": ["middle eastern diet", "is arab food healthy", "lebanese food healthy", "persian food healthy", "persian rice tahdig", "khoresh healthy", "turkish food healthy", "mercimek lentil soup", "moroccan food healthy", "couscous healthy", "is hummus healthy", "foul medames", "shawarma healthy", "too much bread arab food", "tea and sweets every day", "halal healthy food", "iraqi food diabetes", "yemeni food healthy", "egyptian food healthy", "mediterranean but arab"],
    "words": ["arab", "lebanese", "persian", "iranian", "turkish", "moroccan", "egyptian", "iraqi", "yemeni", "syrian", "mezze", "hummus", "tahdig", "khoresh", "couscous", "tagine", "shawarma", "halal"],
    "articles": ["the-mezze-table", "ramadan-nights", "grandmas-food-isnt-the-problem"]
  },
  "native-indigenous": {
    "phrases": ["native american diet", "traditional native foods", "is frybread bad", "frybread history", "indian tacos healthy", "commodity food recipes", "commods recipes", "fdpir box recipes", "rez food healthy", "three sisters garden", "wild rice healthy", "manoomin", "bison meat healthy", "decolonize my diet", "indigenous food sovereignty", "first nations food", "bannock healthy", "alaska native subsistence food", "seal oil health"],
    "words": ["native", "indigenous", "frybread", "commods", "fdpir", "rez", "bison", "manoomin", "bannock", "tribal", "powwow"],
    "articles": ["three-sisters-table", "grow-what-grandma-grew", "grandmas-food-isnt-the-problem"]
  },
  "hawaiian-pacific": {
    "phrases": ["hawaiian food healthy", "is poi healthy", "kalo taro healthy", "plate lunch healthy", "spam musubi", "is spam bad for you", "loco moco", "ono food but healthy", "samoan food healthy", "tongan food diabetes", "marshallese food", "chamorro food", "pacific islander diabetes", "luau food", "breadfruit ulu", "island food feast"],
    "words": ["hawaiian", "poi", "kalo", "ulu", "musubi", "luau", "samoan", "tongan", "marshallese", "chamorro", "spam", "ono"],
    "articles": ["kalo-fish-and-the-feast", "rice-stays-bowl-changes", "broth-pickle-salt"]
  },
  "appalachian-rural": {
    "phrases": ["appalachian cooking healthy", "soup beans and cornbread", "pinto beans healthy", "country cooking healthy", "is cornbread healthy", "fatback in greens", "sweet tea every day", "canning from the garden", "hillbilly food healthy", "midwest casserole healthy", "hot dish recipes healthy", "church potluck diabetes", "no gym in my town", "rural diet diabetes", "farm food"],
    "words": ["appalachian", "holler", "cornbread", "fatback", "casserole", "hotdish", "potluck", "canning", "rural", "country"],
    "articles": ["soup-beans-and-cornbread", "grow-what-grandma-grew", "soul-food-roots"]
  },
  "mixed-heritage": {
    "phrases": ["i'm half korean half mexican what do we cook", "mixed race family food", "two cultures one kitchen", "my partner's food vs mine", "interracial couple cooking", "whose food do we cook", "fusion family dinner", "kids eat both cultures food", "cooking my husband's food", "learning my wife's family recipes", "biracial kid food identity", "two cuisines one table", "blended culture meals", "my in laws hate my cooking", "we fight about what to cook", "half black half asian food", "raising kids with two food cultures"],
    "words": ["mixed", "biracial", "half", "fusion", "intercultural", "interracial"],
    "articles": ["two-kitchens-one-table", "in-laws-kitchen", "grandmas-food-isnt-the-problem"]
  },
  "heritage-shame-and-family": {
    "phrases": ["my mom says my culture food is unhealthy", "my abuela's cooking is unhealthy", "how to eat healthy without giving up my culture", "doctor said my food is bad", "is my culture's food unhealthy", "ethnic food unhealthy", "do i have to give up my food", "my mom won't stop feeding me", "eat eat my child", "ess ess mein kind", "nonna keeps feeding me", "lola keeps feeding me", "abuela me sirve mucho", "family gets offended if i don't eat", "kids made fun of my lunch", "my lunch smells", "stop eating our food"],
    "words": ["culture", "heritage", "abuela", "nonna", "bubbe", "lola", "ethnic", "traditional"],
    "articles": ["grandmas-food-isnt-the-problem", "two-kitchens-one-table", "no-aunty-im-full", "back-to-school-lunches"]
  },
  "lactose-ancestry": {
    "phrases": ["lactose intolerant black", "are all asians lactose intolerant", "lactose intolerant because i'm latino", "can i drink milk if lactose intolerant", "how much milk can i have", "yogurt lactose intolerance", "cheese lactose", "calcium without dairy", "milk makes me bloated", "lactose malabsorption vs intolerance", "genetic test lactose", "dairy and ethnicity", "intolerante a la lactosa", "do i need lactose free milk", "milk gives me gas", "is lactose intolerance genetic", "black people and milk"],
    "words": ["lactose", "lactase", "dairy", "milk", "lactosa"],
    "articles": ["lactose-not-a-verdict", "milk-and-the-gradient", "keep-your-dahi"]
  },
  "language-access": {
    "phrases": ["doctor doesn't speak spanish", "need an interpreter", "interpreter at the doctor", "health information in spanish", "nutrition advice in chinese", "translate for my parents doctor", "my parents don't speak english", "diabetes info in vietnamese", "tagalog health info", "arabic nutrition advice", "informacion de salud en espanol", "necesito interprete", "how to explain diet to my parents", "i translate for my mom at appointments", "health advice in my language"],
    "words": ["interpreter", "translate", "spanish", "espanol", "chinese", "vietnamese", "tagalog", "arabic", "russian", "language"],
    "articles": ["ask-in-your-language", "grandmas-food-isnt-the-problem"]
  },
  "nepali-and-south-asian-subgroups": {
    "phrases": ["nepali food healthy", "dal bhat every day", "bhutanese refugee diabetes", "momo healthy", "pakistani food healthy", "bangladeshi diet", "bengali fish and rice", "sri lankan food", "rice and curry sri lanka", "goan food healthy", "kerala christian food", "parsi food", "afghan food healthy", "tibetan food", "biryani healthy", "dal bhat tarkari"],
    "words": ["nepali", "bhutanese", "momo", "pakistani", "bangladeshi", "bengali", "sri", "lankan", "goan", "parsi", "afghan", "tibetan"],
    "articles": ["dal-bhat-new-home", "many-kitchens", "rice-stays-bowl-changes", "screen-at-23"]
  },
  "christian-lent": {
    "phrases": ["lent fasting", "lent no meat protein", "meatless fridays ideas", "ash wednesday fast rules", "good friday fasting", "great lent vegan", "orthodox fast", "orthodox lent recipes", "nistia food", "ethiopian fasting", "tsom food", "abiy tsom", "coptic fasting", "fasting food ethiopian", "lent with diabetes", "can i skip lent fasting pregnant", "lent fish fridays", "lenten recipes protein"],
    "words": ["lent", "lenten", "orthodox", "coptic", "tsom", "nistia", "ash", "abstinence", "meatless"],
    "articles": ["lent-and-the-long-fast", "fasting-with-medicines", "faith-vegetarian"]
  },
  "faith-fasting-medicines": {
    "phrases": ["yom kippur fast", "yom kippur diabetes", "fasting on insulin", "can i fast with diabetes", "fasting with metformin", "bahai fast", "nineteen day fast", "fast sunday", "mormon fasting sunday", "fast offering fast", "religious fast and medication", "shaky while fasting", "low sugar during fast", "should i break my fast", "ayuno religioso diabetes", "pregnant and fasting for religion"],
    "words": ["yom", "kippur", "bahai", "insulin", "fasting", "sulfonylurea", "fast"],
    "articles": ["fasting-with-medicines", "ramadan-nights", "fasting-season", "lent-and-the-long-fast"]
  },
  "kosher-passover": {
    "phrases": ["kosher healthy", "eating kosher and healthy", "kosher meal ideas", "pareve protein", "meat and dairy separate recipes", "kosher for passover", "passover healthy", "passover meals without matzah overload", "kitniyot", "can i eat rice on passover", "matzah constipation", "seder plate food", "shabbat dinner healthy", "is kosher meat healthier", "kosher vegetarian protein", "bubbe's cooking healthy", "jewish food healthy", "challah every friday"],
    "words": ["kosher", "kashrut", "pareve", "parve", "passover", "pesach", "matzah", "matzo", "kitniyot", "chametz", "shabbat", "seder"],
    "articles": ["kosher-kitchen-good-plates", "passover-week-plate", "fasting-with-medicines"]
  },
  "sikh-langar": {
    "phrases": ["sikh langar", "gurdwara langar healthy", "langar food", "is langar healthy", "langar dal recipe", "sikh vegetarian", "amritdhari diet", "langar khana", "gurudwara food protein", "kada prashad", "sikh diet rules", "seva in the kitchen", "langar every sunday", "is langar enough protein", "gurdwara food diabetes", "punjabi sikh food healthy"],
    "words": ["langar", "gurdwara", "gurudwara", "sikh", "amritdhari", "seva", "prashad"],
    "articles": ["langar-plate", "dal-chawal-full-set", "vegetarian-and-jain-gaps"]
  },
  "faith-vegetarian": {
    "phrases": ["seventh day adventist diet", "adventist vegetarian", "blue zones adventist", "buddhist vegetarian", "temple vegetarian food", "mock meat healthy", "word of wisdom diet", "ital diet", "rasta ital food", "ital no salt", "vegan b12", "i'm vegan for animals", "ethical vegan protein", "vegan iodine", "vegetarian for religion protein", "do vegetarians live longer"],
    "words": ["adventist", "buddhist", "ital", "rasta", "rastafari", "vegan", "mock", "wisdom"],
    "articles": ["faith-vegetarian", "vegetarian-and-jain-gaps", "plant-bowl-math", "who-lives-longest"]
  },
  "heritage-diet-models": {
    "phrases": ["what's the healthiest cuisine", "is the mediterranean diet the only healthy diet", "mediterranean diet but i'm not european", "african heritage diet", "latin american heritage diet", "asian heritage diet", "healthy traditional diets", "which culture eats the healthiest", "my country's food guide", "dietary guidelines for my culture", "japanese diet longevity", "mediterranean diet racist", "is ethnic food healthy", "food guide in my country", "which diet is best for my background", "eat like my ancestors"],
    "words": ["heritage", "mediterranean", "traditional", "pyramid", "guidelines"],
    "articles": ["grandmas-food-isnt-the-problem", "who-lives-longest", "soul-food-roots", "the-mezze-table"]
  }
}
```
Topics: 24. Phrases: 422 (each topic has 15–24). Native-speaker review is still needed for the Tagalog ("bawal ang kanin", "masustansyang pagkain", "kain na"), Vietnamese ("com trang tieu duong"), Amharic transliterations ("tsom", "abiy tsom") and Greek ("nistia") entries. "i have sugar" / "tengo azucar" / "sugar runs in my family" are diabetes idioms (Caribbean, South Asian, Latino English) and must route to diabetes content, not sweets or ED content.

## Safety notes
- **Fasting on glucose-lowering medicines** (Yom Kippur, Bahá'í, LDS fast Sunday, Lent fast days, Ethiopian/Orthodox fasts, Ramadan): phrases "fasting on insulin", "yom kippur diabetes", "can i fast with diabetes", "shaky while fasting", "low sugar during fast", "should i break my fast", "pregnant and fasting", "ayuno con diabetes" → medical card first, then `fasting-with-medicines`. Wording from NIDDK and Katz 2009: see your clinician before the fast; hypoglycaemia is the main risk with insulin and sulfonylureas; dehydration with SGLT-2 inhibitors and diuretics; religious law and church rules themselves exempt people whose health is endangered, plus (Catholic) chronic illness such as diabetes and pregnancy/nursing, and (Bahá'í) the sick, pregnant and nursing.
- **Fasting as cover for restriction**: "lent to lose weight", "great lent weight loss", "fasting for god and to lose weight", "skip meals for lent", "orthodox fast lost weight", "ramadan weight loss", "religious fast eating disorder" → ED check step linking `recovery-first` (ANAD 1-888-375-7767, already in safety.json). Faith articles report blood lipids and protein, never weight change.
- **Crisis in other languages** (verify added to `src/content/safety.json` crisis card): "988: press 2 for Spanish; text AYUDA to 988" and "interpreters in 240+ languages by voice call, 24/7" — both verified on the 988 Lifeline FAQ (https://988lifeline.org/faq/calling-the-988-lifeline/faq-is-the-988-lifeline-available-in-other-languages-for-non-english-speakers/). Spanish crisis phrases to add to the crisis group: "quiero morir", "no quiero vivir", "me quiero matar", "no aguanto mas", "pensamientos suicidas". Tagalog/Vietnamese/Arabic crisis phrases: UNRESOLVED until a native speaker reviews them; do not guess.
- **Food help in Spanish**: "no tengo comida", "necesito comida", "despensa de comida", "banco de comida", "cupones de comida", "estampillas de comida", "no me alcanza para comida" → food-help card, adding "National Hunger Hotline in Spanish: 1-877-8-HAMBRE" (verified on nutrition.gov, https://nutrition.gov/topics/food-security-and-access; hours conflict across sources, so list no hours). Fear of using benefits because of immigration status belongs to Queen R.
- **Vegan / ital in pregnancy**: "vegan pregnant b12", "ital pregnant no salt", "vegan baby" → `expecting` + clinician line (NHS: strict vegans should consider iodine-fortified foods and ask a professional; Academy: vegans need reliable B12). Never name a supplement dose.
- **Raw-protein heritage dishes in pregnancy** (ceviche, poke, sushi, kitfo, kibbeh nayeh, steak tartare): route to `expecting` food-safety content; no new source fetched here.
- **Group-specific services worth adding later (UNRESOLVED, not fetched or blocked)**: StrongHearts Native Helpline, Native youth crisis text lines, Asian-language mental-health lines, NATIFS/Indigenous Food Lab, USDA FDPIR recipe pages (403 this session). Do not list until fetched.

## Sources
All fetched and read 2026-11-15 (PubMed/PMC pages were read through Europe PMC's API when PubMed blocked the fetch).
- [S1] Oldways. African Heritage Diet — https://oldwayspt.org/traditional-diets/african-heritage-diet
- [S2] Impacts of A Taste of African Heritage: A Culinary Heritage Cooking Course. J Nutr Educ Behav 2022 (AGRIS abstract record) — https://agris.fao.org/search/en/records/65e0113d0f3e94b9e5dee93d
- [S3] Shikany JM et al. Southern dietary pattern and acute CHD in REGARDS. Circulation 2015;132:804-14 — https://pubmed.ncbi.nlm.nih.gov/26260732/
- [S4] Moore M, RDN. Healthy Soul Food Your Way. eatright.org — https://www.eatright.org/health/lifestyle/culture-and-traditions/healthy-soul-food-your-way
- [S5] Tufts Health & Nutrition Letter. Soul Food — https://www.nutritionletter.tufts.edu/general-nutrition/soul-food/
- [S6] Kurtz TW et al. No evidence of racial disparities in BP salt sensitivity when potassium intake exceeds US guideline levels. Am J Physiol Heart Circ Physiol 2021 — https://doi.org/10.1152/ajpheart.00980.2020
- [S7] FAO. Food-based dietary guidelines: Jamaica — https://www.fao.org/nutrition/education/food-dietary-guidelines/regions/countries/jamaica/en/
- [S8] FAO. Food-based dietary guidelines: Nigeria — https://www.fao.org/nutrition/education/food-dietary-guidelines/regions/countries/nigeria/en/
- [S9] Hosler AS et al. High Prevalence of Diabetes Among Indo-Guyanese Adults, Schenectady, NY. Prev Chronic Dis 2013 — https://www.cdc.gov/pcd/issues/2013/12_0211.htm
- [S10] Michael A, Baye K et al. Ethiopian orthodox fasting and body composition. Sci Rep 2023 — https://doi.org/10.1038/s41598-023-35060-4
- [S11] Hill K. The importance of ital food in our culture. Jamaica Gleaner 2023 — http://past.jamaica-gleaner.com/article/health/20230712/importance-ital-food-our-culture
- [S12] NHS. Vitamins and minerals: Iodine — https://www.nhs.uk/conditions/vitamins-and-minerals/iodine/
- [S13] How Well Do U.S. Hispanics Adhere to the Dietary Guidelines? HCHS/SOL. Health Equity 2019 — https://doi.org/10.1089/heq.2018.0105
- [S14] Dietary Patterns and Years Living in the US by Hispanic/Latino Heritage, HCHS/SOL. J Nutr 2021 — https://doi.org/10.1093/jn/nxab165
- [S15] FAO. Food-based dietary guidelines: Mexico — https://www.fao.org/nutrition/education/food-dietary-guidelines/regions/countries/mexico/en/
- [S16] Amidor T, RD. The Diabetes Plate Method for Cultural Diets. Today's Dietitian 2023 — https://www.todaysdietitian.com/the-diabetes-plate-method-for-cultural-diets/
- [S17] Fernandez A et al. Language barriers, language concordance and glycemic control among insured Latinos (DISTANCE). J Gen Intern Med 2011 — https://doi.org/10.1007/s11606-010-1507-6
- [S18] Hacker K et al. Exploring the impact of language services on utilization and clinical outcomes for diabetics. PLoS ONE 2012 — https://doi.org/10.1371/journal.pone.0038507
- [S19] US Census Bureau. Languages we speak in the United States (2022) — https://www.census.gov/library/stories/2022/12/languages-we-speak-in-united-states.html
- [S20] Hsu WC et al. BMI cut points to identify at-risk Asian Americans for T2D screening. Diabetes Care 2015 — https://diabetesjournals.org/care/article/38/1/150/37769/
- [S21] Perera S, Zheng Z, Wadhera RK. Cardiovascular health in Asian subpopulations in the US. Am J Cardiol 2024 — https://doi.org/10.1016/j.amjcard.2024.01.029
- [S22] Chesla CA et al. Cultural and family challenges to managing T2D in immigrant Chinese Americans. Diabetes Care 2009 — https://doi.org/10.2337/dc09-0278
- [S23] Leung AYM et al. Health literacy issues in the care of Chinese American immigrants with diabetes. BMJ Open 2014 — https://europepmc.org/articles/PMC4244415
- [S24] Li-Geng T et al. Cultural influences on dietary self-management of T2D in East Asian Americans. Health Equity 2020 — https://doi.org/10.1089/heq.2019.0087
- [S25] FAO. Food-based dietary guidelines: China — https://www.fao.org/nutrition/education/food-dietary-guidelines/regions/countries/china/en/
- [S26] FAO. Food-based dietary guidelines: Japan — https://www.fao.org/nutrition/education/food-dietary-guidelines/regions/countries/japan/en/
- [S27] FAO. Food-based dietary guidelines: Republic of Korea — https://www.fao.org/nutrition/education/food-dietary-guidelines/regions/countries/republic-of-korea/en/
- [S28] FAO. Food-based dietary guidelines: Philippines — https://www.fao.org/nutrition/education/food-dietary-guidelines/regions/countries/philippines/en/
- [S29] FAO. Food-based dietary guidelines: Viet Nam — https://www.fao.org/nutrition/education/food-dietary-guidelines/regions/countries/viet-nam/en/
- [S30] Ko J et al. Food sources of sodium in Korean Americans with T2D. J Transcult Nurs 2019 — https://doi.org/10.1177/1043659618785226
- [S31] Kim LP, Harrison GG, Kagawa-Singer M. Perceptions of diet and physical activity among California Hmong adults and youths. Prev Chronic Dis 2007 — https://www.cdc.gov/pcd/issues/2007/oct/07_0074.htm
- [S32] Jaber LA et al. Epidemiology of diabetes among Arab Americans. Diabetes Care 2003 — https://doi.org/10.2337/diacare.26.2.308
- [S33] Rice VH, Jaber LA. Cardiovascular diseases and diabetes (overview). Ethn Dis 2005;15(S1):S1-18 — https://www.ethndis.org/supplementarchive/files/ethn-15-s1-18.pdf
- [S34] Congressional Research Service. IN12304 (OMB race/ethnicity standards, MENA) — https://www.everycrsreport.com/reports/IN12304.html
- [S35] Lehman College. Is the Med Diet serving up systemic racism? (on Burt, J Crit Dietetics 2021) — https://www.lehman.edu/news/2021/Is-the-Med-Diet-Serving-Up-Systemic-Racism.php
- [S36] LeBlanc KE et al. Beyond the Mediterranean Diet: Latin American, Asian and African heritage diets. Adv Nutr 2024 — https://doi.org/10.1016/j.advnut.2024.100221
- [S37] FAO. Food-based dietary guidelines: Iran — https://www.fao.org/nutrition/education/food-dietary-guidelines/regions/countries/iran/en/
- [S38] FAO. Food-based dietary guidelines: Türkiye — https://www.fao.org/nutrition/education/food-dietary-guidelines/regions/countries/turkey/en/
- [S39] Satterfield D et al. Traditional Foods Project, 2008–2014. MMWR Suppl 2016;65(1) — https://www.cdc.gov/mmwr/volumes/65/su/su6501a3.htm
- [S40] O'Dell L. Fry Bread. Encyclopedia of Oklahoma History and Culture — https://www.okhistory.org/publications/enc/entry?entry=FR023
- [S41] Shintani TT et al. Traditional Hawaiian diet, ad libitum. Am J Clin Nutr 1991 — https://doi.org/10.1093/ajcn/53.6.1647s
- [S42] HHS Office of Minority Health. Diabetes and Native Hawaiians/Pacific Islanders — https://minorityhealth.hhs.gov/diabetes-and-native-hawaiianspacific-islanders
- [S43] Health Canada. Eating Well with Canada's Food Guide – First Nations, Inuit and Métis (2007, archived) — https://www.canada.ca/en/health-canada/services/food-nutrition/reports-publications/eating-well-canada-food-guide-first-nations-inuit-metis.html
- [S44] Ward B. Victory gardens never went away in Appalachia. WV Public Broadcasting 2020 — https://wvpublic.org/story/wvpb-news/your-pandemic-era-sourdough-starters-and-victory-gardens-never-went-away-in-appalachia/
- [S45] Dobson ER. Container gardening and food security in rural Appalachia. Virginia Tech thesis 2016 — https://vtechworks.lib.vt.edu/items/f6a1c581-73aa-4d1c-a6f4-8bb800d0dcc2
- [S46] Myers CA et al. Diabetes prevalence and community factors in the diabetes belt. Obesity 2017 — https://europepmc.org/articles/PMC5269515
- [S47] Beverly EA et al. Meaning of food in people with T2D in Northern Appalachia. Diabetes Spectr 2018 — https://europepmc.org/articles/PMC5813303
- [S48] Kwong EJL et al. Population-level salt intake in the WHO European Region in 2022. Public Health Nutr 2023 — https://doi.org/10.1017/s136898002200218x
- [S49] Rogan D, Piacentini MG, Hopkinson GC. Intercultural household food tensions. Eur J Marketing 2018 — https://eprints.lancs.ac.uk/id/eprint/125436/
- [S50] Kadariya B et al. Diabetes in Nepali-speaking Bhutanese Americans, Greater Harrisburg. Cureus 2023 — https://doi.org/10.7759/cureus.39698
- [S51] USCCB. Lenten Fasting & Abstinence (PDF) — https://www.usccb.org/resources/Fasting-Lent-Info.pdf
- [S52] Sarri KO et al. Greek Orthodox fasting, serum lipids and obesity. BMC Public Health 2003 — https://doi.org/10.1186/1471-2458-3-16
- [S53] My Jewish Learning. Kashrut 101 — https://www.myjewishlearning.com/article/kashrut-101/
- [S54] OU Kosher. What is Kosher? — https://oukosher.org/what-is-kosher/
- [S55] Chabad.org. What Is Chametz? — https://chabad.org/holidays/passover/pesach_cdo/aid/1742/jewish/What-Is-Chametz.htm
- [S56] Katz Y et al. Diabetic patients in the Yom Kippur fast. Harefuah 2009 — https://pubmed.ncbi.nlm.nih.gov/20070046/
- [S57] NIDDK. Fasting safely with diabetes — https://www.niddk.nih.gov/health-information/professionals/diabetes-discoveries-practice/fasting-safely-with-diabetes
- [S58] Bahá'í World News Service. Baha'is begin annual period of fasting — https://news.bahai.org/story/508/
- [S59] Doctrine and Covenants 89 — https://www.churchofjesuschrist.org/study/scriptures/dc-testament/dc/89?lang=eng
- [S60] Sikh Gurdwara San Jose. Significance of Langar — https://www.sanjosegurdwara.org/documents/The_Significance_of_Langar.pdf
- [S61] Chiu THT et al. Vegetarian diet, change in dietary patterns, and diabetes risk. Nutr Diabetes 2018 — https://doi.org/10.1038/s41387-018-0022-4
- [S62] Orlich MJ et al. Vegetarian dietary patterns and mortality in Adventist Health Study 2. JAMA Intern Med 2013 — https://doi.org/10.1001/jamainternmed.2013.6473
- [S63] Melina V et al. Position of the Academy of Nutrition and Dietetics: Vegetarian Diets. J Acad Nutr Diet 2016 — https://doi.org/10.1016/j.jand.2016.09.025
- [S64] NIDDK. Definition & Facts for Lactose Intolerance — https://www.niddk.nih.gov/health-information/digestive-diseases/lactose-intolerance/definition-facts
- [S65] NIDDK. Eating, Diet, & Nutrition for Lactose Intolerance — https://www.niddk.nih.gov/health-information/digestive-diseases/lactose-intolerance/eating-diet-nutrition
- [S66] MedlinePlus Genetics. Lactose intolerance — https://medlineplus.gov/genetics/condition/lactose-intolerance/
- [S67] 988 Lifeline. FAQ: other languages — https://988lifeline.org/faq/calling-the-988-lifeline/faq-is-the-988-lifeline-available-in-other-languages-for-non-english-speakers/
- [S68] Nutrition.gov. Food Security and Access (National Hunger Hotline, incl. 1-877-8-HAMBRE) — https://nutrition.gov/topics/food-security-and-access

UNRESOLVED (located but not readable, do not cite): Kaufman & Hall 2003 (slavery hypertension hypothesis), Lujan & DiCarlo 2018, Smithsonian frybread article, USDA Indigenous Food Sovereignty pages, NATIFS, USCCB HTML Lent page, Census MENA blog, Bahá'í.org Fast page, 2025 African-immigrant diet scoping review, Hmong "20x Thailand" diabetes figure, Chaldean diabetes study, Title VI / ACA 1557 interpreter rights.

Raw files: `raw/black-and-african-diaspora.md`, `raw/latino-heritage-and-language.md`, `raw/east-and-southeast-asian.md`, `raw/middle-east-and-north-africa.md`, `raw/indigenous-and-pacific.md`, `raw/rural-white-european-and-mixed.md`, `raw/faith-fasts-and-food-laws.md`, `raw/heritage-genes-language-and-finder.md`.
