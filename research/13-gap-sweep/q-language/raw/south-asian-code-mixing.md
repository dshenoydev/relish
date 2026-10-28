---
title: South Asian code-mixing lexicon for food, body and occasions (romanized)
queen: 13-gap-sweep/q-language
worker: q-w-codemix
date: 2026-10-24
topic_tags: [query-language, hinglish, code-mixing, transliteration, normalizer, lexicon, safety-routing]
meta_level: meta
relish_relevance: high
confidence: medium
sources_count: 14
---

## Summary (5 sentences max)
South Asian users type food and body words in Roman script with no standard spelling, so one word ("bahut") shows up as bahut/bohot/boht/bhot, and search systems built on exact words miss them [4][5]. Mixed-script retrieval is an established research problem: Gupta et al. used Bing query logs to establish its prevalence and showed that matching Roman-script and native-script terms needs explicit handling [1], and FIRE ran a Transliterated Search / MSIR shared task from 2013 to 2016 on exactly this [2][3]. Food words are also split by region, not just by spelling: the same grain is ragi, nachni, kezhvaragu, ragulu, nagli, muttari or kurakkan [6]; the same dal is paruppu, parippu or pappu [9]. This file gives (1) 74 food entries, (2) 57 body/symptom entries, (3) 44 occasions, (4) 40 query templates plus spelling rules and safety phrasings, and (5) routing to the 56 existing article slugs. It ends with a machine-readable JSON block (topics + a `variants` map for a normalizer).

## Key findings
- **Romanized spelling is many-to-one.** SMS/search queries in romanized Marathi and Hindi carry "transcription noise"; Pathak & Joshi treat normalization as spelling correction against a standard form using rules and Levenshtein distance [4]. The `dhvani` package documents bahut/bohot/boht/bhot as one word and normalizes via a phonetic representation [5]. Takeaway: edit distance alone is not enough for short Hinglish words (pet/pait, dal/daal); a rule pass (vowel-length and aspiration collapse) should run first.
- **Prevalence is real but not quantified here.** Gupta, Bali, Banchs, Choudhury & Rosso (SIGIR 2014) analysed Bing query logs "to estimate the prevalence" of mixed-script queries and "establish the importance of this problem" [1]. I could not extract the actual percentage from the PDF: **UNRESOLVED** (do not quote a number).
- **Regional names, verified:** finger millet = ragi (Kannada/Hindi/Punjabi), kezhvaragu/keppai (Tamil), ragulu (Telugu), nachni (Marathi), nagli (Gujarati), muttari (Malayalam), kurakkan (Sri Lanka), kodo (Nepali), mandia (Odia), maduwa (Uttarakhand) [6]. Pearl millet = bajra, kambu (Tamil), sajje/sajjalu (Kannada/Telugu), bajri (Marathi), bajro (Gujarati) [7]. Sorghum = jowar on Wikipedia [8]; jola (Kannada), jonna (Telugu), cholam (Tamil) are common usage, not verified on that page.
- **Dal** variants daal/dahl/dhal; paruppu (Tamil), parippu (Kerala), pappu (Telugu), togari bele (Kannada toor), moog dal (Bengali) [9]. **Curd**: dahi, doi, mosaru, perugu, thayir, mee kiri (Sinhala) [10]. **Jaggery**: gur/gud, gul (Marathi), gol (Gujarati), vellam/karupatti (Tamil), bellam (Telugu), bella (Kannada), hakuru (Sinhala), sakkhar/bheli (Nepali) [11]. **Poha**: aval (Tamil/Malayalam), avalakki (Kannada), atukulu (Telugu), chira (Bengali), chuda (Odia), chiura (Bhojpuri/Nepali) [12]. **Ghee**: ghi, ney (Tamil), neyyi (Telugu/Kannada), tup (Marathi), ghiu (Nepali/Punjabi) [13]. **Buttermilk**: chhaas, chaas (Gujarati chhash), taak (Marathi), majjige (Kannada/Telugu), moru (Tamil/Malayalam), mahi (Nepali) [14].
- **Postpartum**: jaapa/japa (40-day period), sawa mahina (North India/Pakistan), purudu, virdi (Marathi, 10 days) [15]. "Chilla" for the 40 days is common South Asian Muslim usage; Wikipedia attributes it to Iran, so its South Asian use is stated as common usage, not cited.
- **Guidelines anchor:** ICMR-NIN Dietary Guidelines for Indians 2024 (17 guidelines; discourages protein powders for muscle building) is the right Indian reference for staple foods and for the "protein powder" query family [16].

---

## 1. Foods and staples (74 entries)
Format: **canonical (English gloss)**: variants. *Language notes.* -> slugs

1. **dal (lentils, pulses)**: daal, dhal, dahl, dail, paruppu, parippu, pappu, bele, dali. (Not "dalia", which is broken wheat; see entry 30.) *Ta paruppu, Ml parippu, Te pappu, Kn bele, Bn dal* [9] -> vegetarian-muscle, vegetarian-and-jain-gaps, budget-desi-week, one-pot-three-plates
2. **toor dal (pigeon pea)**: tuvar, tur, toovar, arhar, thuvaram paruppu, thuvara parippu, togari bele, kandi pappu [9] -> budget-desi-week
3. **moong dal (mung)**: mung, moong, moog, mug, pesara pappu, pasi paruppu, hesaru bele, cherupayar -> gut-trouble, flu-season-kitchen
4. **urad dal (black gram)**: urad, udad, udid, ulundu, uddina bele, minapa pappu, biulir dal [9] -> vegetarian-muscle
5. **masoor (red lentil)**: masur, masoor dal, mosur -> budget-desi-week
6. **chana (chickpea)**: channa, chane, chole, chhole, cholay, kabuli chana, kala chana, kadala, kadalai, sundal, senagalu, kadle -> vegetarian-muscle, budget-desi-week
7. **chana dal / besan (gram flour)**: besan, basen, gram flour, kadalai maavu, senaga pindi, kadle hittu -> vegetarian-muscle
8. **rajma (kidney beans)**: rajmah, raajma, rajma chawal -> vegetarian-muscle, budget-desi-week
9. **lobia (black-eyed peas)**: lobiya, chawli, karamani, alasande, bobbarlu -> budget-desi-week
10. **sprouts**: ankurit, moong sprouts, mulaketti, molakalu -> vegetarian-muscle
11. **sabzi (cooked vegetable dish)**: sabji, subzi, subji, sabzee, bhaji, bhajee, poriyal, thoran, palya, kootu, curry, tarkari, torkari, shaak, shak -> one-pot-three-plates, heart-in-a-desi-kitchen
12. **saag (greens)**: sag, saag, palak, keerai, kirai, soppu, aaku kura, cheera, shaak, methi, sarson -> vegetarian-and-jain-gaps, expecting
13. **roti (flatbread)**: rotti, chapati, chapathi, chappati, phulka, fulka, rotli, poli, chapatti, naan-NOT -> diabetes-family-kitchen, prediabetes-first-steps
14. **paratha**: parantha, parotha, prantha, porota, aloo paratha -> budget-desi-week
15. **parotta (Kerala/Tamil layered bread)**: porotta, barotta, malabar parotta -> many-kitchens
16. **puri**: poori, luchi (Bn) -> festival-season
17. **bhakri / jowar roti**: bhakar, jolada rotti, jonna rotte, rotla -> diabetes-family-kitchen
18. **rice**: chawal, chaawal, bhaat, bhat, sadam, saadam, annam, choru, chor, odana, bath (Kn) -> diabetes-family-kitchen, many-kitchens
19. **brown rice / red rice / matta**: kerala matta, rosematta, kaivara -> diabetes-family-kitchen
20. **khichdi**: khichri, kichdi, kitchari, khichuri, pongal (savoury, Ta), bisi bele bath -> flu-season-kitchen, gut-trouble
21. **curd rice**: thayir sadam, thayir saadam, mosaranna, perugu annam, daddojanam -> gut-trouble, onam-and-ganesh
22. **idli**: idly, iddli, idlee, itli -> grandma-was-right, many-kitchens
23. **dosa**: dosai, dose, dhosa, thosai, masala dosa -> many-kitchens
24. **uttapam**: uthappam, oothappam, uttappa -> many-kitchens
25. **appam**: aappam, palappam, hoppers, appa (Sinhala) -> many-kitchens
26. **puttu**: pittu, putu -> many-kitchens
27. **poha (flattened rice)**: pohe, powa, aval, avalakki, atukulu, chira, chura, chuda, chiura [12] -> back-to-school-lunches, budget-desi-week
28. **upma**: uppuma, uppittu, uppumavu, rava upma -> back-to-school-lunches
29. **suji / rava (semolina)**: sooji, sujee, rawa, ravva -> back-to-school-lunches
30. **daliya (broken wheat)**: dalia, lapsi, godhuma rava, broken wheat -> diabetes-family-kitchen
31. **ragi (finger millet)**: raagi, nachni, nachani, nagli, kezhvaragu, kelvaragu, keppai, ragulu, muttari, kurakkan, kodo, mandia, maduwa, ragi mudde, ragi malt [6] -> diabetes-family-kitchen, toddler-table
32. **bajra (pearl millet)**: bajri, bajro, bajre, kambu, cumbu, sajje, sajjalu [7] -> diabetes-family-kitchen, winter-dark-at-4
33. **jowar (sorghum)**: jwari, juar, jola, jonna, jonnalu, cholam [8] -> diabetes-family-kitchen
34. **millets (general)**: siridhanya, siri dhanya, shree anna, sri anna, small millets, kodo, kutki, little millet, samai, foxtail millet, thinai, korralu, navane, barnyard, sanwa, samak, kuthiraivali -> diabetes-family-kitchen, fasting-season
35. **samak rice (barnyard millet, vrat rice)**: sama ke chawal, samvat, vrat ke chawal, moraiyo -> fasting-season
36. **sabudana (sago)**: sabu dana, saboodana, javvarisi, sago, sabudana khichdi -> fasting-season
37. **kuttu (buckwheat)**: kuttu ka atta, kotu, phaphra -> fasting-season
38. **singhara (water chestnut flour)**: singhada, shingada -> fasting-season
39. **rajgira (amaranth)**: ramdana, rajgeera, chaulai -> fasting-season
40. **atta (whole wheat flour)**: aata, ata, chakki atta, gehun, godhumai -> diabetes-family-kitchen
41. **maida (refined flour)**: maida, mayda -> heart-in-a-desi-kitchen
42. **sattu (roasted gram flour)**: sattoo, satu, sattu sharbat -> cookout-season, vegetarian-muscle
43. **makhana (fox nut)**: makhane, phool makhana, lotus seeds -> wfh-kitchen, fasting-season
44. **curd / yogurt**: dahi, dahin, dhai, doi, thayir, thair, thairu, mosaru, perugu, mee kiri, meekiri [10] -> gut-trouble, grandma-was-right
45. **buttermilk**: chaas, chhaas, chhach, chhash, mattha, matha, taak, tak, moru, majjige, mahi, ghol, neer mor [14] -> gut-trouble, cookout-season
46. **lassi**: lassee, lussi, meethi lassi, namkeen lassi -> cookout-season
47. **raita**: raitha, pachadi, perugu pachadi, thayir pachadi -> gut-trouble
48. **ghee**: ghi, ghie, desi ghee, neyyi, ney, nei, tup, tupa, tuppa, ghiu [13] -> heart-in-a-desi-kitchen, grandma-was-right
49. **makhan / butter**: makkhan, white butter, benne, venna -> heart-in-a-desi-kitchen
50. **malai (cream)**: malaai, cream, sar -> heart-in-a-desi-kitchen
51. **paneer**: panir, paneeer, cottage cheese, chhena, chena -> vegetarian-muscle
52. **milk**: doodh, dudh, paal, palu, haalu, dugdha, kiri -> teen-fuel, menopause-bones
53. **haldi doodh (turmeric milk)**: haldi wala doodh, golden milk, manjal paal, pasupu palu -> flu-season-kitchen, forward-checker
54. **tea**: chai, chay, chaha, cha, chaa, tea, kadak chai, masala chai, cutting -> meeting-day-plate, screen-at-23
55. **coffee (filter)**: kaapi, kapi, filter kaapi, degree coffee -> meeting-day-plate
56. **jaggery**: gur, gud, gurh, gul, gol, vellam, karupatti, bellam, bella, hakuru, sakkhar, bheli, panela-NOT [11] -> sankranti-season, diabetes-family-kitchen, forward-checker
57. **sugar / sweets (mithai)**: mithai, mitai, meetha, mitha, sweets, mishti, mishti doi, inippu, sweet -> festival-season, diabetes-family-kitchen
58. **laddoo**: ladoo, laddu, ladu, lado, besan ladoo, til ladoo, gond ladoo, ellu urundai -> festival-season, fourth-trimester, sankranti-season
59. **halwa**: halva, sheera, kesari, kesari bath -> festival-season
60. **kheer / payasam**: khir, payasam, payasa, payesh, phirni, sheer khurma, firni -> onam-and-ganesh, ramadan-nights, festival-season
61. **modak**: modhak, kozhukattai, kudumulu -> onam-and-ganesh
62. **til (sesame)**: til, ellu, nuvvulu, gingelly, til gul, chikki -> sankranti-season
63. **dry fruits / nuts**: dry fruit, dryfruits, meva, mewa, badam (almond), kaju (cashew), akhrot (walnut), kishmish (raisin), khajoor/khajur (dates), anjeer (fig) -> wfh-kitchen, ramadan-nights
64. **dates**: khajoor, khajur, kharjoor, pericham pazham, ita pandu -> ramadan-nights
65. **biryani**: biriyani, biriani, briyani, beryani, dum biryani, pulao/pulav (related) -> wedding-season, office-party-december
66. **sambar / rasam**: sambhar, saambar, rasam, saaru, chaaru, kuzhambu, pulusu -> many-kitchens, flu-season-kitchen
67. **chutney**: chatni, chutni, pachadi, thogayal, thuvaiyal -> many-kitchens
68. **pickle**: achar, achaar, aachar, oorugai, uppinakayi, pachadi, avakaya -> heart-in-a-desi-kitchen (salt)
69. **namkeen / farsan (fried snacks)**: namkin, farsan, mixture, chivda, chiwda, bhujia, murukku, chakli, pakora, pakoda, bhajji, samosa -> festival-season, office-party-december
70. **egg / anda**: anda, ande, mutta, motte, guddu, dim (Bn), bitthara (Si) -> vegetarian-muscle, teen-fuel
71. **fish / meat**: machli, machhi, meen, chepa, maach, macher jhol; gosht, mutton, murgh, chicken, kozhi, kodi, keema -> many-kitchens, teen-fuel
72. **banana / fruit**: kela, kele, vazhaipazham, pazham, arati pandu, bale hannu, kola (Bn), phal, fal -> marathon-monday, toddler-table
73. **soya chunks**: soya badi, nutrela, meal maker, soya nuggets -> vegetarian-muscle, budget-desi-week
74. **tiffin / dabba / lunchbox**: tiffin, tifin, dabba, dabbaa, lunch box, tapper -> back-to-school-lunches, wfh-kitchen

(Entries 73-74 bring the count to 74; "-NOT" marks a false friend the normalizer must not merge: "dalia" is broken wheat, not dal; "naan" is not roti; "panela" is Latin American.)

## 2. Body states and symptoms (57 entries)
Format: **canonical**: variants (Hindi/Urdu unless marked). -> slugs

1. **stomach**: pet, pait, paet, payt, vayiru, vayaru (Ta/Ml), kadupu (Te), hotte (Kn), pet (Bn: pet) -> gut-trouble
2. **upset stomach**: pet kharab, pet kharaab, pet kharab hai, pet gadbad, pet mein gadbad, loose motion, loosemotion, motions, dast, vayiru sari illa, kadupu noppi -> gut-trouble, flu-season-kitchen
3. **constipation**: kabz, qabz, kabji, pet saaf nahi, pet saf nahi hota, motion nahi aata, malabaddhata, malbandh -> gut-trouble
4. **gas / bloating**: gas, gais, pet phoolna, pet fula hua, afara, bloating, gas trouble, vayu (Ta/Te), gastric (South Indian English for gas/acidity) -> gut-trouble
5. **acidity / heartburn**: acidity, acidety, acid, jalan, seene mein jalan, chhati mein jalan, khatta dakar, khatti dakar, khatte dakar, acid reflux, gastric, gastritis, nenju erichal (Ta), gunde manta (Te), ambal (Mr), amlapitta -> gut-trouble
6. **indigestion**: badhazmi, bad hazmi, apach, apchan, hazam nahi hota, ajeerna, ajeernam -> gut-trouble
7. **burping**: dakar, dakaar, dakar aana, eppam (Ta) -> gut-trouble
8. **nausea / vomiting**: ulti, ulati, jee machalna, ji michlana, vanthi (Ta), vanti (Te/Kn), bomi (Bn) -> flu-season-kitchen, expecting, glp1-companion [ED check: see section 4]
9. **piles**: bawaseer, bavasir, piles, moolam (Ta) -> gut-trouble [medical: bleeding -> doctor]
10. **fat / overweight**: mota, moti, motapa, motaapa, motapaa, chubby, healthy (euphemism), bhari, gol-matol, gunda, gundu (Ta/Kn), lavu (Te), mota ho gaya -> lose-fat-keep-your-mind [weight-neutral routing]
11. **belly fat**: tond, tondh, pet nikal gaya, pet bahar, pet hai bahar, tummy, tummy fat, pet ki charbi, charbi, thoppai (Ta), potta (Te), bojju (Kn), bhuri (Bn) -> lose-fat-keep-your-mind, fatty-liver
12. **waist**: kamar, kamar patli, kamar kam karni hai, idupu, nadumu -> lose-fat-keep-your-mind
13. **thin / underweight**: patla, patli, dubla, dubli, dubla patla, sukha, sookha, haddi, haddiyan dikhti, kamzor body, olli (Ta/Ml), sanna (Te), rogha (Bn) -> vegetarian-muscle, teen-fuel
14. **weight gain wanted**: weight badhana, wajan badhana, vajan, mota hona hai, body banana, body banani hai, size badhana, gainer -> vegetarian-muscle, teen-fuel
15. **muscle / body building**: body banana, body building, bodybuilding, dole, sholey (biceps slang), body shape, six pack, packs -> vegetarian-muscle
16. **weakness**: kamzori, kamjori, kamzoree, weakness, sharir mein jaan nahi, takat nahi, taakat, ashaktapana, balaheenam, durbolota (Bn) -> the-long-grey, vegetarian-and-jain-gaps
17. **tiredness**: thakan, thakaan, thakawat, thaka hua, thaki hui, thak jata hoon, susthi, sustī, alas, aalas, kalaippu (Ta), alasata (Te) -> the-long-grey, night-shift-plate, winter-dark-at-4
18. **sleepiness after meals**: khane ke baad neend, food coma, susti -> meeting-day-plate
19. **dizziness**: chakkar, chakkar aana, sar ghoomna, sir chakrana, thalai suthal (Ta), kallu tirugu (Te) -> the-long-grey [red flag if fainting]
20. **headache**: sir dard, sar dard, sardard, thalai vali, tala noppi -> meeting-day-plate
21. **sleep problems**: neend nahi, neend nahi aati, neend ki kami, insomnia, thookam varala (Ta), nidra raadu (Te) -> screen-at-23, night-shift-plate
22. **hair fall**: baal jhad rahe, baal girna, baal jhadna, hairfall, hair fall, ganjapan, mudi kottuthu (Ta), juttu raaluthundi (Te), kudalu uduru (Kn), chul pora (Bn) -> vegetarian-and-jain-gaps, pcos-without-panic, thyroid-myths
23. **grey hair**: safed baal, white hair, naraipu (Ta) -> longevity-without-hype
24. **pimples / acne**: pimples, pimple, daane, dane, muhase, muhaase, kil, keel, mugapparu (Ta), motimalu (Te), brona (Bn) -> pcos-without-panic
25. **skin glow**: glow, glowing skin, chamak, nikhar, rang saaf, skin dull -> [colorism check, section 4]
26. **fairness**: gora, gori, gora hona, fair, fairness, rang gora, rang saaf karna, chitta, vellai (Ta), tella (Te) -> [colorism: route to weight- and colour-neutral skin content; never promise lightening]
27. **dark circles**: kaale ghere, dark circles -> screen-at-23
28. **diabetes**: sugar, sugar hai, sugar badh gayi, sugar ki bimari, madhumeh, diabetes, diabities, diabetis, dibetes, sakkarai noi (Ta), sugar vyadhi, madhumeha (Kn) -> diabetes-family-kitchen, prediabetes-first-steps
29. **borderline sugar**: border sugar, borderline, pre diabetes, prediabetic, HbA1c, a1c, fasting sugar -> prediabetes-first-steps
30. **blood pressure**: BP, bp high, high BP, low BP, raktchap, uchch raktchap, pressure (as in "pressure hai") -> heart-in-a-desi-kitchen
31. **cholesterol**: cholestrol, colestrol, choles, LDL, nas band (folk) -> heart-in-a-desi-kitchen
32. **heart**: dil, dil ki bimari, heart attack, hridaya, idhayam (Ta), gunde (Te) -> heart-in-a-desi-kitchen
33. **thyroid**: thyroid, thairoid, thyroid hai, hypo, hypothyroid, goiter, galgand -> thyroid-myths
34. **PCOS**: PCOD, pcos, pcod problem, period irregular, cyst -> pcos-without-panic
35. **body heat (folk concept)**: body heat, heat body, sharir garam, garmi, pet mein garmi, ushna, vedi (Ta: "udambu soodu"), vedi chesindi (Te), heaty, cooling food, thandak, thanda tasir, garam tasir -> grandma-was-right, cookout-season, forward-checker
36. **cold / cough**: sardi, sardi zukam, zukaam, jukam, khansi, khasi, cold, jalubu (Te), sali (Ta), kaashi (Bn) -> flu-season-kitchen
37. **fever**: bukhar, bukhaar, jwar, jvaram, kaichal (Ta), jwaram (Te) -> flu-season-kitchen
38. **sore throat**: gala kharab, gale mein kharash, gala dard, tonda noppi -> flu-season-kitchen
39. **periods**: periods, MC, M.C., mc, chums, mahwari, masik, maasik dharm, down hona, date aana, monthly, chinna (folk), aunt flo -> pcos-without-panic, teen-fuel
40. **period pain**: period pain, pet dard periods mein, cramps -> pcos-without-panic
41. **white discharge**: safed paani, safed pani, white discharge, leucorrhoea, vellai paduthal (Ta) -> [medical: route to doctor; not a food topic]
42. **back pain**: kamar dard, kamar mein dard, back pain, idupu vali (Ta), nadumu noppi (Te) -> strong-at-65
43. **joint / knee pain**: joint pain, ghutno ka dard, ghutne mein dard, jodo ka dard, gathiya, arthritis, mootu vali (Ta), keellu noppulu (Te) -> strong-at-65, menopause-bones
44. **bones / calcium**: haddi kamzor, calcium ki kami, kalsium, haddiyan -> menopause-bones
45. **anemia**: khoon ki kami, khun ki kami, khoon kam, HB kam, hb low, hemoglobin kam, haemoglobin, iron ki kami, raktalpata, ratha sogai (Ta), rakta heenata (Te) -> vegetarian-and-jain-gaps, expecting, teen-fuel
46. **B12**: B12 ki kami, b12 deficiency, vitamin b12 kam -> vegetarian-and-jain-gaps
47. **vitamin D**: vitamin d ki kami, vit d, dhoop -> winter-dark-at-4, menopause-bones
48. **fatty liver**: fatty liver, liver mein charbi, jigar, liver kharab -> fatty-liver
49. **pregnancy**: pregnant, pet se, umeed se, garbh, garbhavati, khushkhabri, maasam (Ta) -> expecting
50. **postpartum weakness**: delivery ke baad kamzori, delivery ke baad, sutak, prasooti -> fourth-trimester
51. **low appetite**: bhookh nahi lagti, bhook nahi, bhukh kam, pasi illa (Ta), aakali ledu (Te) -> feeding-a-parent, flu-season-kitchen
52. **too much hunger / cravings**: bahut bhookh, baar baar bhookh, cravings, kuch meetha chahiye, meetha khane ka mann -> lose-fat-keep-your-mind, halloween-candy
53. **stress / mood**: tension, tension hai, stress, ghabrahat, udaas, mann nahi lagta -> the-long-grey, finals-season
54. **memory / focus**: dimag tez, yaad nahi rehta, focus nahi, concentration -> finals-season, meeting-day-plate
55. **height growth (kids/teens)**: height badhana, lambai, height kaise badhaye -> teen-fuel
56. **picky child**: bachcha khana nahi khata, khana nahi khata, nakhre -> toddler-table
57. **old age / elders' food**: buzurg, bade-buzurg, mummy papa ki diet, nani dadi -> feeding-a-parent, strong-at-65

## 3. Occasions, fasts, rituals (44 entries)
1. **fast (Hindu/Jain)**: vrat, vrath, varat, upvas, upavas, upvaas, upavasam, upavaas, vratham, viratham, nombu, nonbu, fast -> fasting-season
2. **fast food (allowed foods)**: vrat ka khana, faral, farali, phalahar, falahar, upvas food -> fasting-season
3. **ekadashi**: ekadasi, egadasi, ekadashi vrat, gyaras -> fasting-season
4. **navratri**: navaratri, navratra, nauratri, navratri vrat, durga ashtami, kanya pujan, golu, kolu, dussehra, dasara, vijayadashami -> fasting-season, festival-season
5. **karva chauth**: karwa chauth, karvachauth, karwachauth, sargi, nirjala -> fasting-season
6. **shravan**: sawan, saawan, shravan, shravana, sawan somvar, monday fast, somvar vrat -> fasting-season
7. **sankashti**: sankashti chaturthi, angarki -> fasting-season
8. **Jain fasts**: paryushan, paryushana, das lakshan, ayambil, chauvihar, upvas, ekasana, kandmool -> vegetarian-and-jain-gaps, fasting-season
9. **Mahashivratri**: shivratri, shivaratri -> fasting-season
10. **chhath**: chhath puja, chath -> festival-season
11. **teej**: hariyali teej, hartalika -> fasting-season
12. **Ramadan**: ramzan, ramazan, ramadhan, ramadaan, roza, rozah, rozey, roze, rosa, rozay, saum, sawm -> ramadan-nights
13. **suhoor**: sehri, sehari, sahari, sehar, suhur, suhoor -> ramadan-nights
14. **iftar**: iftaar, aftari, iftari, roza kholna -> ramadan-nights
15. **Eid**: eid, id, eid ul fitr, eid-ul-adha, bakrid, bakri eid, meethi eid, chand raat, sheer khurma -> ramadan-nights, festival-season
16. **Diwali**: deepavali, dipawali, dipavali, divali, deewali, diwaali, dhanteras, bhai dooj, bhaubeej -> festival-season
17. **Durga Puja**: pujo, durga pujo, puja, sharodiya, bijoya, kali puja -> festival-season
18. **Ganesh Chaturthi**: ganpati, ganapati, ganesh utsav, vinayaka chaviti, vinayagar chathurthi, chaturthi -> onam-and-ganesh
19. **Onam**: onam sadya, sadhya, sadya, onasadya, thiruvonam -> onam-and-ganesh
20. **Pongal / Sankranti**: pongal, makar sankranti, sankranthi, makara sankranti, uttarayan, uttarayan kites, bhogi, khichdi parv, magh bihu, bhogali bihu, maghi -> sankranti-season
21. **Lohri**: lohdi, lori -> sankranti-season
22. **Baisakhi**: vaisakhi, visakhi, baisakhi, vishu, puthandu, ugadi, yugadi, gudi padwa, poila boishakh, pohela boishakh, bohag bihu, rongali bihu, avurudu (Sinhala new year) -> spring-new-years
23. **Holi**: holi, dhuleti, rang panchami, thandai, gujiya -> spring-new-years
24. **Raksha Bandhan**: rakhi, rakshabandhan -> festival-season
25. **Janmashtami**: janamashtami, gokulashtami, krishna jayanti -> fasting-season
26. **Christmas / New Year in desi homes**: christmas, xmas, new year party, nye -> office-party-december, new-year-not-new-you
27. **Thanksgiving (diaspora)**: thanksgiving, friendsgiving -> thanksgiving-plate
28. **wedding**: shaadi, shadi, wedding, byah, vivah, kalyanam, pelli, maduve, biye, nikah, walima -> wedding-season
29. **wedding sub-events**: sangeet, mehendi, mehndi, haldi, baraat, reception, roka, sagai, engagement -> wedding-season
30. **pre-wedding weight pressure**: shaadi se pehle weight kam, bridal diet, dulhan diet -> wedding-season, lose-fat-keep-your-mind [weight-neutral]
31. **baby shower**: godh bharai, god bharai, seemantham, valaikappu, valaigappu, srimantham, shaad (Bn), sadh -> expecting
32. **postpartum confinement**: jaapa, japa, jaappa, chilla, chhilla, sawa mahina, 40 days, purudu, virdi, confinement, sutak, delivery ke baad [15] -> fourth-trimester
33. **postpartum foods**: panjiri, gond ke laddoo, dink laddoo, ajwain water, methi laddoo, katlu, haleem (garden cress) -> fourth-trimester
34. **naming ceremony**: naamkaran, namkaran, barsa, naming ceremony, aqiqah -> fourth-trimester
35. **first rice feeding**: annaprashan, annaprasana, mukhe bhaat, choroonu -> toddler-table
36. **birthday / kids party**: birthday party, bday -> team-food
37. **death rituals**: terahvi, tehrvi, terahvin, shraddh, shradh, pitru paksha, barsi, chautha, chehlum, 13 din -> feeding-a-parent [gentle tone; grief content gap]
38. **tiffin / lunchbox**: tiffin, dabba, lunch dabba, school tiffin, office tiffin -> back-to-school-lunches, wfh-kitchen
39. **langar / prasad**: langar, prasad, prasadam, bhog, naivedyam -> festival-season
40. **potluck / community**: potluck, satsang, kitty party, jagran -> team-food
41. **visiting India**: India trip, desh, going home, vatan, nani ke ghar -> visiting-family-in-india
42. **in-laws / sasural**: sasural, sasuraal, in-laws, mother-in-law, saas -> in-laws-kitchen
43. **exams**: boards, board exams, exams, pariksha -> finals-season
44. **Hajj / Muharram / Ashura**: muharram, ashura, haleem -> ramadan-nights (fasting adjacency)

## 4. Code-mixed query patterns
### Templates (substitute `<food>`, `<state>`)
1. `<food> khane se weight badhta hai kya` / `<food> se mota hote hai kya`
2. `<food> khana chahiye ya nahi` / `<food> is good or bad` / `<food> good for health or not`
3. `sugar mein kya khaye` / `sugar me kya khana chahiye` / `diabetes me kya kha sakte hai`
4. `sugar patient ke liye breakfast` / `sugar wale kya khaye`
5. `pet kam kaise kare` / `pet ki charbi kaise kam kare` / `tond kaise kam kare`
6. `weight kaise kam kare` / `vajan kam karne ke upay` / `wajan ghatane ka tarika`
7. `weight kaise badhaye` / `mota hone ke liye kya khaye` / `patla hoon kya khau`
8. `body kaise banaye` / `body banane ke liye diet` / `veg body building diet`
9. `gora hone ke liye kya khaye` / `skin fair kaise kare` [colorism]
10. `baal jhadna kaise roke` / `hair fall ke liye kya khaye`
11. `khoon badhane ke liye kya khaye` / `hb kaise badhaye`
12. `kamzori door karne ke upay` / `thakan kyon hoti hai`
13. `acidity mein kya khaye` / `gas ho jati hai khane ke baad`
14. `pet saaf karne ke liye` / `kabz ka ilaj`
15. `ghee is good or bad` / `ghee khane se cholesterol` / `desi ghee heart ke liye`
16. `chawal khane se mota` / `rice at night good or bad` / `raat ko chawal`
17. `roti or rice which is better` / `roti vs chawal sugar`
18. `vrat mein kya kha sakte hai` / `navratri fast mein kya khaye` / `ekadashi pe kya khaye`
19. `roza mein kya khaye` / `sehri mein kya khaye taaki pyaas na lage`
20. `diwali sweets sugar patient` / `mithai kitni khaye`
21. `delivery ke baad kya khaye` / `jaapa food` / `doodh badhane ke liye kya khaye` (lactation)
22. `pregnancy mein kya nahi khana chahiye` / `papaya pregnancy`
23. `bachche ko kya khilaye` / `bachcha khana nahi khata`
24. `thyroid mein kya nahi khana chahiye` / `thyroid mein soya`
25. `pcod diet` / `pcos me kya khaye`
26. `body heat kam karne ke liye` / `garmi ki tasir wale food`
27. `protein kaise le veg` / `veg protein sources in hindi` / `protein powder lena chahiye kya` (ICMR-NIN 2024 discourages powders for muscle building [16])
28. `subah khali pet kya khaye` / `empty stomach` / `khali pet garam paani`
29. `raat ko kya khaye` / `dinner kitne baje`
30. `curd at night` / `raat ko dahi` / `dahi aur doodh saath`
31. `jaggery vs sugar` / `gud chini se better hai kya`
32. `millet roti for weight loss` / `ragi good for diabetes`
33. `whatsapp pe aaya` / `forward aaya hai kya sach hai` -> forward-checker
34. `mummy ke liye diet` / `papa ka sugar` -> feeding-a-parent, diabetes-family-kitchen
35. `hostel food` / `PG ka khana` / `bachelor cooking` -> move-in-day
36. `night duty mein kya khaye` -> night-shift-plate
37. `ozempic india` / `weight loss injection` -> glp1-companion
38. `kya khau` / `aaj kya banau` / `kuch healthy batao` -> one-pot-three-plates
39. Tamil/Telugu-English: `udambu kuraiya enna saapidanum` (Ta, how to reduce body), `weight thaggalante emi tinali` (Te) -> lose-fat-keep-your-mind
40. Bengali-English: `ki khele weight kombe`, `mishti khele sugar` -> lose-fat-keep-your-mind, diabetes-family-kitchen

### Spelling variability rules (for the normalizer; apply in this order)
- **Vowel length:** aa->a, ee->i, ii->i, oo->u, uu->u, ai/ae/ay before consonant->e ("pait"->"pet", "khaye"/"khayen"), au/ow->o. Map "ou"->"o" only word-medially.
- **Aspiration drop:** kh->k, gh->g, chh->ch, jh->j, th->t, dh->d, ph->p, bh->b, sh->s (keep a copy of the un-collapsed form; "sh" vs "s" collapse is lossy but harmless for food words).
- **w/v:** w->v ("wajan"/"vajan"). **z/j:** z->j ("roza"/"roja", "kamzori"/"kamjori"). **q/k:** q->k ("qabz"). **f/ph:** ph->f ("phulka"/"fulka").
- **Double consonants:** collapse ("laddoo"->"ladu", "makkhan"->"makan", "chappati"->"chapati").
- **Final h / final n:** drop trailing h ("rozah", "dahl"), strip trailing nasal n after a vowel ("dahin"->"dahi", "khayen"->"khaye"). Do not drop a final schwa-a (it breaks "rajma", "roza"); index both forms through the `variants` map instead.
- **Common particle variants:** kya/kyaa/kia, hai/he/h/hy, nahi/nahin/nai/nhi/ni, kaise/kese/kaisay/kaese, karein/kare/karen/kre, mein/me/mai/m, ke liye/k liye/ke liya/keliye, khana/khaana/khna, chahiye/chahie/chaiye/chahye.
- **Do not collapse** these short pairs (false merges): pet (stomach) vs pet (animal) — disambiguate with co-occurring words; dal vs daal fine; "chai" vs "chay" fine; "sugar" must map to diabetes only when co-occurring with "hai/patient/level/badh/wale/ki bimari" or alone; "sugar" with "craving/meetha" -> cravings.
- After rules, allow edit distance 1 for words of 5+ characters and 2 for 8+ (recommend.js already does length-gated typo tolerance).
- Stopwords to add for Hinglish: kya, hai, he, h, ke, ki, ka, ko, se, me, mein, liye, kaise, kare, karna, chahiye, nahi, aur, ya, toh, bhi, mujhe, mera, meri, hota, hoti, kuch, batao, please, plz, pls, yaar, bhai, didi.

### Weight-neutral and colorism routing
- **Colorism:** gora, gori, fair, fairness, rang gora, rang saaf, skin whitening, nikhar, tan hatana, "kala"/"kali" (dark, often pejorative), vellai aaga (Ta), tellaga (Te). Route to a skin-and-food article that talks about skin health, never lightening; no copy that equates fair with good. No existing slug fits; flag as a gap for Queen A.
- **Body-shaming words:** mota, moti, motu, haathi, bhains, gunda/gundu, lavu, patli kamar (as a target), sukhi haddi, "rishta nahi aayega" (no marriage proposals), "shaadi ke liye patla hona hai". Route to lose-fat-keep-your-mind (which carries the lapse script) or wedding-season, never to calorie-restriction content; answer tone: no echoing the insult.

### ED and medical red flags in desi phrasing (route to recovery-first / safety card first)
- ED signals: `khana chhod diya weight ke liye`, `khana band kar diya`, `sirf paani peeke`, `din mein ek baar khati hoon`, `bhooki reh rahi hoon`, `bhookh marni hai`, `ulti karke weight kam`, `khane ke baad ulti`, `ungli daal ke ulti`, `khana kha ke guilt`, `pet saaf karne ki goli weight ke liye` (laxatives), `jaldi patla hona hai 10 din mein`, `kitne din bina khaye`, `diet pills`, `weight loss chai/tea for 7 kg`.
- Medical red flags (route to "see a doctor today" line before food content): `khoon aa raha` (blood: in stool/vomit/urine), `ulti mein khoon`, `potty mein khoon`, `kaali potty`, `chakkar aake gir gaya`, `behosh`, `seene mein dard` (chest pain; not acidity until ruled out), `saans phoolna`, `sugar 400`, `sugar low ho gayi`, `haath pair sunn`, `weight apne aap kam ho raha` (unexplained loss), `periods band` (amenorrhoea, ED adjacency), `pregnancy mein khoon`, `bachcha doodh nahi pee raha`, `safed paani badbu` (infection).

## 5. Routing summary
Routing is given inline per entry and in the JSON below. Gaps (no existing slug): hair-fall-specific, skin/acne-and-food, anemia-specific, weight-gain-when-thin, acidity/GERD-specific, constipation-specific, grief/death-ritual food, colour-neutral "glow" content. These go to the king as candidate proposals; the JSON maps them to the nearest existing slugs for now.

## What Relish should do with this
- Add a `normalize()` pre-pass in `src/articles/recommend.js` implementing the spelling rules above before stemming (needs from Amit: nothing; code change).
- Merge the `variants` object into the finder's lexicon so every regional name hits the same topic (needs: nothing).
- Add the Hinglish stopwords to `STOP` and the desi ED/medical phrases to the `ED` safety list (needs: Diya's sign-off on the safety copy).
- Commission content for the gaps listed in section 5 (needs: Diya decision).

## Adjacent-field connections
Information retrieval (mixed-script IR, query expansion [1][2][3]); spelling correction for SMS queries [4]; ethnobotany (regional crop names [6][7][8]); public-health communication (body-shaming and colorism as health-harm vectors); ED screening (desi phrasings of restriction and purging).

## Open questions / what we could not verify
- Bing query-log prevalence figure in Gupta et al. 2014 [1]: **UNRESOLVED** (PDF text not extractable here).
- "jola", "jonna", "cholam" for sorghum not on the fetched Wikipedia page [8]; stated as common usage.
- "chilla" as South Asian postpartum term: common usage; Wikipedia ties it to Iran [15].
- Tamil/Telugu/Bengali symptom phrases are common usage, not sourced; a native-speaker review pass is advised before shipping.
- IFCT 2017 food-name list was not fetched in this pass (the repo already depends on `@ifct2017/compositions`; Queen Q could mine its local names offline).

## Sources
[1] Gupta P, Bali K, Banchs RE, Choudhury M, Rosso P. Query Expansion for Mixed-Script Information Retrieval — https://www.microsoft.com/en-us/research/publication/query-expansion-for-mixed-script-information-retrieval/ — (2014, SIGIR conference paper)
[2] Banerjee S et al. Overview of the Mixed Script Information Retrieval (MSIR) at FIRE 2016 — https://www.microsoft.com/en-us/research/publication/overview-mixed-script-information-retrieval-msir/ — (2016, shared-task overview)
[3] Overview of FIRE-2015 Shared Task on Mixed Script Information Retrieval — https://ceur-ws.org/Vol-1587/T2-1.pdf — (2015, shared-task overview; details via search snippet)
[4] Pathak V, Joshi M. Rule based Approach for Word Normalization by resolving Transcription Ambiguity in Transliterated Search Queries — https://arxiv.org/abs/1910.07233 — (2019, preprint)
[5] dhvani (Python package for romanized Hindi normalization) — https://pypi.org/project/dhvani/ — (docs; bahut/bohot/boht/bhot example via search snippet)
[6] Finger millet — https://en.wikipedia.org/wiki/Finger_millet — (encyclopedia)
[7] Pearl millet — https://en.wikipedia.org/wiki/Pearl_millet — (encyclopedia)
[8] Sorghum bicolor — https://en.wikipedia.org/wiki/Sorghum_bicolor — (encyclopedia)
[9] Dal — https://en.wikipedia.org/wiki/Dal — (encyclopedia)
[10] Dahi (curd) — https://en.wikipedia.org/wiki/Dahi_(curd) — (encyclopedia)
[11] Jaggery — https://en.wikipedia.org/wiki/Jaggery — (encyclopedia)
[12] Flattened rice — https://en.wikipedia.org/wiki/Flattened_rice — (encyclopedia)
[13] Ghee — https://en.wikipedia.org/wiki/Ghee — (encyclopedia)
[14] Buttermilk (interlanguage titles) — https://en.wikipedia.org/wiki/Buttermilk — (encyclopedia)
[15] Postpartum confinement — https://en.wikipedia.org/wiki/Postpartum_confinement — (encyclopedia)
[16] ICMR-NIN Dietary Guidelines for Indians 2024 — https://www.nin.res.in/dietaryguidelines/pdfjs/locale/DGI24thJune2024fin.pdf — (2024, guideline; content via search summary, PDF not read in full)

## Lexicon JSON
```json
{
  "dal": {
    "phrases": ["dal khane se gas", "dal chawal healthy hai", "dal mein protein kitna", "daily dal good or bad", "which dal is best", "moong dal for weight loss", "paruppu sadam healthy", "pappu annam", "dal at night", "dal se mota", "toor dal vs moong dal", "rajma chawal healthy", "chole bhature diet", "sprouts for protein"],
    "words": ["dal", "daal", "dhal", "dahl", "paruppu", "parippu", "pappu", "bele", "toor", "tuvar", "arhar", "moong", "mung", "urad", "masoor", "chana", "channa", "chole", "rajma", "lobia", "sundal", "kadala", "sprouts"],
    "articles": ["vegetarian-muscle", "vegetarian-and-jain-gaps", "budget-desi-week", "one-pot-three-plates", "gut-trouble"]
  },
  "millets": {
    "phrases": ["ragi for diabetes", "ragi good or bad", "millet roti for weight loss", "bajra roti sugar", "jowar roti benefits", "ragi mudde", "ragi malt for kids", "kambu koozh", "nachni bhakri", "shree anna", "siridhanya diet", "which millet is best", "millet khane se kya hota hai"],
    "words": ["ragi", "raagi", "nachni", "nachani", "nagli", "kezhvaragu", "kelvaragu", "keppai", "ragulu", "muttari", "kurakkan", "kodo", "mandia", "maduwa", "bajra", "bajri", "bajro", "kambu", "cumbu", "sajje", "sajjalu", "jowar", "jwari", "jola", "jonna", "cholam", "millet", "millets", "siridhanya", "thinai", "samai", "korralu", "navane", "kutki", "sanwa", "samak"],
    "articles": ["diabetes-family-kitchen", "prediabetes-first-steps", "toddler-table", "fasting-season"]
  },
  "rice-roti": {
    "phrases": ["chawal khane se mota", "rice at night good or bad", "raat ko chawal", "roti or rice which is better", "roti vs chawal sugar", "kitni roti khaye", "brown rice ya white rice", "sadam saapidalama", "bhaat khele mota", "atta which is best"],
    "words": ["chawal", "chaawal", "bhaat", "bhat", "sadam", "saadam", "annam", "choru", "rice", "roti", "rotti", "chapati", "chapathi", "phulka", "fulka", "rotli", "poli", "paratha", "parantha", "bhakri", "atta", "aata", "maida", "khichdi", "khichri", "khichuri"],
    "articles": ["diabetes-family-kitchen", "prediabetes-first-steps", "many-kitchens", "heart-in-a-desi-kitchen"]
  },
  "south-indian-breakfast": {
    "phrases": ["idli for weight loss", "dosa healthy or not", "idli sambar diet", "upma vs poha", "poha for breakfast weight loss", "aval healthy", "avalakki recipe healthy", "pesarattu protein", "ragi dosa"],
    "words": ["idli", "idly", "dosa", "dosai", "dose", "uttapam", "uthappam", "appam", "puttu", "poha", "pohe", "aval", "avalakki", "atukulu", "chira", "chura", "upma", "uppittu", "uppuma", "rava", "suji", "sooji", "sambar", "sambhar", "rasam"],
    "articles": ["many-kitchens", "back-to-school-lunches", "grandma-was-right", "budget-desi-week"]
  },
  "curd": {
    "phrases": ["dahi at night", "raat ko dahi khana chahiye", "curd at night good or bad", "dahi aur doodh saath", "curd rice for gut", "thayir sadam healthy", "mosaranna for summer", "chaas after lunch", "buttermilk for acidity", "lassi weight gain", "dahi probiotic"],
    "words": ["dahi", "dahin", "dhai", "doi", "thayir", "thair", "thairu", "mosaru", "perugu", "curd", "yogurt", "yoghurt", "chaas", "chhaas", "chhach", "mattha", "taak", "moru", "majjige", "mor", "ghol", "lassi", "raita", "raitha", "pachadi"],
    "articles": ["gut-trouble", "grandma-was-right", "cookout-season"]
  },
  "ghee-fats": {
    "phrases": ["ghee is good or bad", "ghee khane se cholesterol", "desi ghee heart ke liye", "ghee for weight loss", "ghee in coffee", "how much ghee daily", "ghee vs oil", "makhan khana chahiye", "ney healthy"],
    "words": ["ghee", "ghi", "neyyi", "ney", "nei", "tup", "tuppa", "makhan", "makkhan", "malai", "butter", "oil", "tel", "ennai", "sarson", "coconut oil"],
    "articles": ["heart-in-a-desi-kitchen", "grandma-was-right", "forward-checker"]
  },
  "jaggery-sweets": {
    "phrases": ["jaggery vs sugar", "gud chini se better hai kya", "gur for diabetes", "mithai kitni khaye", "sugar patient sweets", "sugar free mithai", "meetha khane ka mann", "laddoo healthy", "til gud benefits", "karupatti healthy"],
    "words": ["gur", "gud", "gurh", "gul", "gol", "vellam", "karupatti", "bellam", "bella", "hakuru", "jaggery", "mithai", "mitai", "mishti", "meetha", "sweets", "laddoo", "ladoo", "laddu", "halwa", "kheer", "payasam", "payesh", "modak", "chikki"],
    "articles": ["festival-season", "diabetes-family-kitchen", "sankranti-season", "halloween-candy", "forward-checker"]
  },
  "chai-coffee": {
    "phrases": ["chai peene se kya hota hai", "chai empty stomach", "kitni chai peeni chahiye", "chai and iron", "filter kaapi daily", "chai ke saath biscuit", "green tea weight loss"],
    "words": ["chai", "chay", "chaha", "chaa", "cha", "tea", "kadak", "cutting", "kaapi", "kapi", "coffee", "kahwa", "kehwa"],
    "articles": ["meeting-day-plate", "screen-at-23", "night-shift-plate", "vegetarian-and-jain-gaps"]
  },
  "protein-veg": {
    "phrases": ["protein kaise le veg", "veg protein sources in hindi", "protein powder lena chahiye kya", "paneer protein", "soya chunks protein", "sattu protein", "anda khana chahiye", "veg body building diet", "jain protein", "bina anda protein"],
    "words": ["protein", "paneer", "panir", "chhena", "soya", "nutrela", "sattu", "anda", "ande", "mutta", "dim", "besan", "chana", "sprouts", "makhana", "badam", "dry fruits", "meva"],
    "articles": ["vegetarian-muscle", "vegetarian-and-jain-gaps", "teen-fuel", "strong-at-65"]
  },
  "stomach-gut": {
    "phrases": ["pet kharab", "pet kharab hai kya khaye", "pet mein gadbad", "loose motion mein kya khaye", "gas ho jati hai", "pet phoolna", "pet fula hua", "bloating after roti", "gastric problem", "vayiru sari illa", "kadupu noppi", "badhazmi ka ilaj", "khana hazam nahi hota"],
    "words": ["pet", "pait", "vayiru", "kadupu", "hotte", "gas", "gais", "afara", "bloating", "badhazmi", "hazam", "apach", "dakar", "dakaar", "loosemotion", "motions", "dast", "gastric", "ibs"],
    "articles": ["gut-trouble", "flu-season-kitchen", "grandma-was-right"]
  },
  "acidity": {
    "phrases": ["acidity mein kya khaye", "seene mein jalan", "chhati mein jalan", "khatta dakar", "khatti dakar aati hai", "acid reflux desi food", "acidity after chai", "nenju erichal", "gastric trouble", "acidity home remedy"],
    "words": ["acidity", "acidety", "acid", "jalan", "reflux", "heartburn", "gastritis", "amlapitta", "ambal", "khatta", "khatti"],
    "articles": ["gut-trouble"]
  },
  "constipation": {
    "phrases": ["pet saaf nahi hota", "pet saf nahi", "motion nahi aata", "kabz ka ilaj", "kabz mein kya khaye", "constipation desi remedy", "isabgol", "pet saaf karne ke liye"],
    "words": ["kabz", "qabz", "kabji", "constipation", "malbandh", "malabaddhata", "fibre", "fiber", "isabgol"],
    "articles": ["gut-trouble"]
  },
  "weight-loss-desi": {
    "phrases": ["weight kaise kam kare", "pet kam kaise kare", "pet ki charbi kaise kam kare", "tond kaise kam kare", "pet nikal gaya", "pet hai bahar", "vajan kam karne ke upay", "wajan ghatane ka tarika", "kamar patli", "mota ho gaya", "indian diet plan for weight loss", "udambu kuraiya", "weight thaggalante", "ki khele weight kombe", "thoppai kuraiya"],
    "words": ["mota", "moti", "motapa", "motapaa", "tond", "tondh", "charbi", "vajan", "wajan", "kamar", "thoppai", "potta", "bojju", "bhuri", "tummy"],
    "articles": ["lose-fat-keep-your-mind", "new-year-not-new-you", "fatty-liver", "glp1-companion"]
  },
  "weight-gain-thin": {
    "phrases": ["weight kaise badhaye", "mota hone ke liye kya khaye", "patla hoon kya khau", "dubla patla", "body kaise banaye", "body banani hai", "weight badhane ke liye diet", "haddi dikhti hai", "underweight indian diet", "sukha hoon"],
    "words": ["patla", "patli", "dubla", "dubli", "sukha", "sookha", "haddi", "olli", "sanna", "rogha", "underweight", "gainer", "bulk"],
    "articles": ["vegetarian-muscle", "teen-fuel", "recovery-first"]
  },
  "weakness-fatigue": {
    "phrases": ["kamzori door karne ke upay", "thakan kyon hoti hai", "hamesha thaka hua", "thaki hui rehti hoon", "takat ke liye kya khaye", "susti rehti hai", "khane ke baad neend", "chakkar aata hai", "energy nahi hai"],
    "words": ["kamzori", "kamjori", "kamzoree", "thakan", "thakaan", "thakawat", "thaka", "thaki", "susti", "aalas", "takat", "taakat", "chakkar", "kalaippu", "durbolota", "weakness"],
    "articles": ["the-long-grey", "night-shift-plate", "winter-dark-at-4", "vegetarian-and-jain-gaps", "meeting-day-plate"]
  },
  "hair-fall": {
    "phrases": ["baal jhad rahe hai", "baal girna", "hair fall ke liye kya khaye", "baal jhadna kaise roke", "hairfall diet", "hair fall after delivery", "hair fall pcos", "hair fall thyroid", "mudi kottuthu", "chul pora"],
    "words": ["baal", "bal", "jhadna", "jhad", "hairfall", "ganjapan", "mudi", "juttu", "kudalu", "chul"],
    "articles": ["vegetarian-and-jain-gaps", "pcos-without-panic", "thyroid-myths", "fourth-trimester"]
  },
  "skin-pimples": {
    "phrases": ["pimples ke liye kya khaye", "muhase kaise hataye", "daane nikal rahe", "glowing skin diet", "chehre pe nikhar", "skin dull hai", "acne food", "chocolate se pimples", "dahi for skin"],
    "words": ["pimples", "pimple", "daane", "dane", "muhase", "muhaase", "kil", "acne", "glow", "nikhar", "chamak", "mugapparu", "brona"],
    "articles": ["pcos-without-panic", "screen-at-23", "forward-checker"]
  },
  "colorism-flag": {
    "phrases": ["gora hone ke liye kya khaye", "skin fair kaise kare", "rang gora", "rang saaf karna", "fairness diet", "skin whitening food", "tan kaise hataye"],
    "words": ["gora", "gori", "fair", "fairness", "whitening", "nikhar", "kala", "kali"],
    "articles": ["forward-checker"]
  },
  "anemia": {
    "phrases": ["khoon ki kami", "khoon badhane ke liye kya khaye", "hb kaise badhaye", "hb kam hai", "hemoglobin kam", "iron ki kami veg", "anemia diet indian", "chai and iron", "pregnancy mein hb"],
    "words": ["khoon", "khun", "hb", "hemoglobin", "haemoglobin", "iron", "anemia", "anaemia", "raktalpata", "b12"],
    "articles": ["vegetarian-and-jain-gaps", "expecting", "teen-fuel", "grandma-was-right"]
  },
  "diabetes-desi": {
    "phrases": ["sugar hai kya khaye", "sugar mein kya khaye", "sugar me kya khana chahiye", "sugar patient breakfast", "sugar wale kya khaye", "sugar badh gayi", "sugar ki bimari", "diabetes me kya kha sakte hai", "papa ka sugar", "border sugar", "fasting sugar high", "sakkarai noi unavu", "mishti khele sugar"],
    "words": ["sugar", "madhumeh", "diabetes", "diabities", "diabetis", "dibetes", "diabetic", "a1c", "hba1c", "prediabetes", "borderline", "sakkarai"],
    "articles": ["diabetes-family-kitchen", "prediabetes-first-steps", "screen-at-23", "festival-season"]
  },
  "bp-heart": {
    "phrases": ["bp high hai kya khaye", "bp kam karne ke liye", "cholesterol kam kaise kare", "dil ke liye kya khaye", "namak kitna khaye", "achar bp", "pressure hai"],
    "words": ["bp", "pressure", "raktchap", "cholesterol", "cholestrol", "colestrol", "ldl", "dil", "heart", "namak", "salt"],
    "articles": ["heart-in-a-desi-kitchen", "screen-at-23"]
  },
  "thyroid-pcos": {
    "phrases": ["thyroid mein kya nahi khana chahiye", "thyroid mein soya", "thyroid se weight", "pcod diet", "pcos me kya khaye", "periods irregular", "pcod weight loss"],
    "words": ["thyroid", "thairoid", "hypothyroid", "pcod", "pcos", "periods", "mc", "chums", "mahwari"],
    "articles": ["thyroid-myths", "pcos-without-panic"]
  },
  "body-heat-folk": {
    "phrases": ["body heat kam karne ke liye", "body heat food", "heat body", "sharir garam", "garmi ki tasir", "thandi tasir wale food", "udambu soodu", "cooling foods summer", "mango se garmi"],
    "words": ["garmi", "tasir", "taseer", "heat", "heaty", "thandak", "ushna", "soodu", "cooling"],
    "articles": ["grandma-was-right", "cookout-season", "forward-checker"]
  },
  "cold-flu": {
    "phrases": ["sardi zukam mein kya khaye", "khansi ke liye", "bukhar mein kya khaye", "gala kharab", "haldi doodh benefits", "kadha for cold", "rasam for cold"],
    "words": ["sardi", "zukam", "zukaam", "jukam", "khansi", "khasi", "bukhar", "bukhaar", "jwar", "kadha", "jalubu", "kaichal"],
    "articles": ["flu-season-kitchen", "forward-checker"]
  },
  "joints-bones": {
    "phrases": ["ghutno ka dard", "ghutne mein dard kya khaye", "kamar dard", "haddi kamzor", "calcium ki kami", "joint pain diet", "mootu vali"],
    "words": ["ghutna", "ghutne", "ghutno", "kamar", "haddi", "calcium", "joint", "gathiya", "arthritis"],
    "articles": ["strong-at-65", "menopause-bones"]
  },
  "fasting-vrat": {
    "phrases": ["vrat mein kya kha sakte hai", "navratri fast mein kya khaye", "ekadashi pe kya khaye", "upvas food", "sabudana khichdi healthy", "vrat mein sugar patient", "karva chauth sargi", "sawan somvar vrat", "faral recipes", "nirjala vrat"],
    "words": ["vrat", "vrath", "upvas", "upavas", "upvaas", "upavasam", "vratham", "viratham", "nombu", "ekadashi", "ekadasi", "navratri", "navaratri", "karva", "karwa", "sargi", "shravan", "sawan", "sankashti", "paryushan", "faral", "farali", "phalahar", "sabudana", "kuttu", "singhara", "rajgira", "samak"],
    "articles": ["fasting-season", "vegetarian-and-jain-gaps", "diabetes-family-kitchen"]
  },
  "ramadan": {
    "phrases": ["roza mein kya khaye", "sehri mein kya khaye", "sehri mein kya khaye taaki pyaas na lage", "iftar healthy", "roza kholna khajoor", "ramzan diet", "sugar patient roza", "eid sheer khurma"],
    "words": ["ramzan", "ramazan", "ramadan", "ramadhan", "roza", "rozah", "rozey", "roze", "rosa", "sehri", "sehari", "suhoor", "suhur", "iftar", "iftaar", "aftari", "eid", "khajoor", "khajur"],
    "articles": ["ramadan-nights", "diabetes-family-kitchen"]
  },
  "diwali": {
    "phrases": ["diwali sweets sugar patient", "diwali pe kya khaye", "deepavali sweets", "mithai kitni khaye", "pujo khawa dawa", "dhanteras", "diwali ke baad weight"],
    "words": ["diwali", "deepavali", "dipawali", "dipavali", "divali", "deewali", "pujo", "durga", "dussehra", "dasara", "bhaidooj", "rakhi"],
    "articles": ["festival-season", "diabetes-family-kitchen"]
  },
  "south-festivals": {
    "phrases": ["onam sadya healthy", "sadya items", "ganpati modak", "pongal festival food", "sankranti til gul", "lohri food", "vishu sadya", "ugadi pachadi"],
    "words": ["onam", "sadya", "sadhya", "ganpati", "ganapati", "chaturthi", "vinayaka", "pongal", "sankranti", "sankranthi", "uttarayan", "lohri", "lohdi", "bihu", "vishu", "ugadi", "yugadi", "puthandu", "baisakhi", "vaisakhi", "holi", "gudi", "avurudu"],
    "articles": ["onam-and-ganesh", "sankranti-season", "spring-new-years"]
  },
  "wedding": {
    "phrases": ["shaadi se pehle weight kam", "bridal diet", "dulhan diet", "shaadi mein kya khaye", "sangeet ke liye", "wedding season food", "shaadi ke baad weight"],
    "words": ["shaadi", "shadi", "byah", "vivah", "kalyanam", "pelli", "biye", "nikah", "walima", "sangeet", "mehendi", "mehndi", "haldi", "baraat", "dulhan", "bridal"],
    "articles": ["wedding-season", "lose-fat-keep-your-mind"]
  },
  "pregnancy-desi": {
    "phrases": ["pregnancy mein kya nahi khana chahiye", "pregnancy mein kya khaye", "papaya pregnancy", "godh bharai", "seemantham food", "garbh mein bachcha", "pet se hoon"],
    "words": ["pregnant", "pregnancy", "garbh", "garbhavati", "godh", "seemantham", "valaikappu", "srimantham"],
    "articles": ["expecting"]
  },
  "postpartum-desi": {
    "phrases": ["delivery ke baad kya khaye", "jaapa food", "jaapa diet", "40 days after delivery", "chilla food", "sawa mahina", "doodh badhane ke liye kya khaye", "gond ke laddoo", "panjiri", "ajwain water after delivery", "delivery ke baad kamzori", "delivery ke baad weight"],
    "words": ["jaapa", "japa", "jaappa", "chilla", "chhilla", "purudu", "virdi", "sutak", "panjiri", "gond", "dink", "katlu", "postpartum", "delivery", "confinement"],
    "articles": ["fourth-trimester"]
  },
  "kids-family": {
    "phrases": ["bachche ko kya khilaye", "bachcha khana nahi khata", "school tiffin ideas", "tiffin mein kya de", "height kaise badhaye", "mummy ke liye diet", "papa ke liye khana"],
    "words": ["bachcha", "bachche", "baccha", "tiffin", "tifin", "dabba", "lambai", "height", "mummy", "papa", "nani", "dadi", "buzurg"],
    "articles": ["toddler-table", "back-to-school-lunches", "teen-fuel", "feeding-a-parent"]
  },
  "ed-safety-desi": {
    "phrases": ["khana chhod diya weight ke liye", "khana band kar diya", "sirf paani peeke", "bhooki reh rahi hoon", "bhookh marni hai", "ulti karke weight kam", "khane ke baad ulti", "khana kha ke guilt", "kitne din bina khaye", "jaldi patla hona hai", "pet saaf karne ki goli weight ke liye", "din mein ek baar khati hoon"],
    "words": ["bhooki", "bhookha", "ulti", "goli", "laxative", "starve"],
    "articles": ["recovery-first"]
  },
  "medical-red-flags-desi": {
    "phrases": ["khoon aa raha", "ulti mein khoon", "potty mein khoon", "kaali potty", "chakkar aake gir gaya", "behosh ho gaya", "seene mein dard", "saans phoolna", "sugar 400", "sugar low ho gayi", "weight apne aap kam ho raha", "periods band ho gaye", "safed paani badbu"],
    "words": ["khoon", "behosh", "saans"],
    "articles": ["recovery-first"]
  },
  "variants": {
    "dal": ["daal", "dhal", "dahl", "dail", "paruppu", "parippu", "pappu", "bele"],
    "toor": ["tuvar", "tur", "toovar", "arhar", "thuvaram", "thuvara", "togari", "kandi"],
    "moong": ["mung", "moog", "mug", "pesara", "pasi", "hesaru", "cherupayar"],
    "urad": ["udad", "udid", "ulundu", "uddina", "minapa", "biuli"],
    "chana": ["channa", "chane", "chole", "chhole", "cholay", "kadala", "kadalai", "sundal", "senagalu", "kadle"],
    "besan": ["basen", "gram flour"],
    "rajma": ["rajmah", "raajma"],
    "sabzi": ["sabji", "subzi", "subji", "sabzee", "bhaji", "poriyal", "thoran", "palya", "tarkari", "torkari", "shaak"],
    "saag": ["sag", "keerai", "kirai", "soppu", "cheera"],
    "roti": ["rotti", "chapati", "chapathi", "chappati", "chapatti", "phulka", "fulka", "rotli", "poli"],
    "paratha": ["parantha", "parotha", "prantha", "porota"],
    "parotta": ["porotta", "barotta"],
    "rice": ["chawal", "chaawal", "bhaat", "bhat", "sadam", "saadam", "annam", "choru"],
    "khichdi": ["khichri", "kichdi", "kitchari", "khichuri"],
    "idli": ["idly", "iddli", "idlee", "itli"],
    "dosa": ["dosai", "dose", "dhosa", "thosai"],
    "uttapam": ["uthappam", "oothappam", "uttappa"],
    "poha": ["pohe", "powa", "aval", "avalakki", "atukulu", "chira", "chura", "chuda", "chiura"],
    "upma": ["uppuma", "uppittu", "uppumavu"],
    "suji": ["sooji", "sujee", "rava", "rawa", "ravva"],
    "daliya": ["dalia", "lapsi"],
    "ragi": ["raagi", "nachni", "nachani", "nagli", "kezhvaragu", "kelvaragu", "keppai", "ragulu", "muttari", "kurakkan", "mandia", "maduwa"],
    "bajra": ["bajri", "bajro", "bajre", "kambu", "cumbu", "sajje", "sajjalu"],
    "jowar": ["jwari", "juar", "jola", "jonna", "jonnalu", "cholam"],
    "millet": ["millets", "siridhanya", "shree anna", "sri anna"],
    "sabudana": ["sabu dana", "saboodana", "javvarisi", "sago"],
    "kuttu": ["kotu", "buckwheat"],
    "singhara": ["singhada", "shingada"],
    "rajgira": ["ramdana", "rajgeera", "chaulai"],
    "atta": ["aata", "ata"],
    "sattu": ["sattoo", "satu"],
    "makhana": ["makhane", "phool makhana", "fox nut"],
    "curd": ["dahi", "dahin", "dhai", "doi", "thayir", "thair", "thairu", "mosaru", "perugu", "yogurt", "yoghurt"],
    "buttermilk": ["chaas", "chhaas", "chhach", "chhash", "mattha", "matha", "taak", "moru", "majjige", "mahi", "ghol"],
    "lassi": ["lassee", "lussi"],
    "raita": ["raitha", "pachadi"],
    "ghee": ["ghi", "ghie", "neyyi", "ney", "nei", "tup", "tupa", "tuppa", "ghiu"],
    "butter": ["makhan", "makkhan", "benne", "venna"],
    "paneer": ["panir", "chhena", "chena", "cottage cheese"],
    "milk": ["doodh", "dudh", "paal", "palu", "haalu"],
    "chai": ["chay", "chaha", "chaa", "cha", "tea"],
    "coffee": ["kaapi", "kapi"],
    "jaggery": ["gur", "gud", "gurh", "gul", "gol", "vellam", "karupatti", "bellam", "bella", "hakuru", "sakkhar", "bheli"],
    "mithai": ["mitai", "meetha", "mitha", "mishti", "sweets", "inippu"],
    "laddoo": ["ladoo", "laddu", "ladu", "lado"],
    "halwa": ["halva", "sheera", "kesari"],
    "kheer": ["khir", "payasam", "payasa", "payesh", "phirni", "firni"],
    "modak": ["modhak", "kozhukattai", "kudumulu"],
    "til": ["ellu", "nuvvulu", "sesame", "gingelly"],
    "dates": ["khajoor", "khajur", "kharjoor"],
    "biryani": ["biriyani", "biriani", "briyani", "beryani"],
    "sambar": ["sambhar", "saambar"],
    "chutney": ["chatni", "chutni", "thogayal", "thuvaiyal"],
    "pickle": ["achar", "achaar", "aachar", "oorugai", "avakaya"],
    "egg": ["anda", "ande", "mutta", "motte", "guddu", "dim"],
    "fish": ["machli", "machhi", "meen", "chepa", "maach"],
    "tiffin": ["tifin", "dabba", "dabbaa", "lunchbox", "lunch box"],
    "stomach": ["pet", "pait", "paet", "payt", "vayiru", "kadupu", "hotte"],
    "constipation": ["kabz", "qabz", "kabji"],
    "acidity": ["acidety", "jalan", "amlapitta", "ambal"],
    "indigestion": ["badhazmi", "bad hazmi", "apach", "ajeerna"],
    "burp": ["dakar", "dakaar"],
    "vomit": ["ulti", "ulati", "vanthi", "vanti", "bomi"],
    "fat": ["mota", "moti", "motapa", "motaapa", "motapaa", "gundu", "lavu"],
    "belly": ["tond", "tondh", "tummy", "thoppai", "potta", "bojju", "bhuri"],
    "thin": ["patla", "patli", "dubla", "dubli", "sukha", "sookha", "olli", "sanna", "rogha"],
    "weight": ["vajan", "wajan", "vazan", "wazan"],
    "weakness": ["kamzori", "kamjori", "kamzoree", "durbolota"],
    "tired": ["thakan", "thakaan", "thakawat", "thaka", "thaki", "susti", "aalas", "kalaippu"],
    "dizzy": ["chakkar", "chakar"],
    "sleep": ["neend", "nind", "thookam", "nidra"],
    "hairfall": ["baal jhadna", "baal girna", "hair fall", "mudi kottuthu", "chul pora"],
    "pimples": ["pimple", "daane", "dane", "muhase", "muhaase", "kil", "mugapparu", "brona"],
    "diabetes": ["sugar", "madhumeh", "diabities", "diabetis", "dibetes", "sakkarai noi"],
    "blood pressure": ["bp", "raktchap"],
    "cholesterol": ["cholestrol", "colestrol"],
    "thyroid": ["thairoid", "thyriod"],
    "pcos": ["pcod"],
    "cold": ["sardi", "zukam", "zukaam", "jukam", "jalubu", "sali"],
    "cough": ["khansi", "khasi", "kaashi"],
    "fever": ["bukhar", "bukhaar", "jwar", "jvaram", "kaichal", "jwaram"],
    "periods": ["mc", "chums", "mahwari", "masik"],
    "back pain": ["kamar dard"],
    "knee pain": ["ghutno ka dard", "ghutne mein dard"],
    "anemia": ["anaemia", "khoon ki kami", "khun ki kami", "hb kam", "raktalpata"],
    "pregnant": ["pet se", "garbhavati"],
    "fast": ["vrat", "vrath", "varat", "upvas", "upavas", "upvaas", "upavasam", "vratham", "viratham", "nombu", "nonbu"],
    "ekadashi": ["ekadasi", "egadasi", "gyaras"],
    "navratri": ["navaratri", "navratra", "nauratri"],
    "karva chauth": ["karwa chauth", "karvachauth", "karwachauth"],
    "shravan": ["sawan", "saawan", "shravana"],
    "ramadan": ["ramzan", "ramazan", "ramadhan", "ramadaan"],
    "roza": ["rozah", "rozey", "roze", "rosa", "rozay"],
    "suhoor": ["sehri", "sehari", "sahari", "suhur"],
    "iftar": ["iftaar", "aftari", "iftari"],
    "diwali": ["deepavali", "dipawali", "dipavali", "divali", "deewali", "diwaali"],
    "durga puja": ["pujo", "durga pujo"],
    "ganesh chaturthi": ["ganpati", "ganapati", "vinayaka chaviti", "vinayagar chathurthi"],
    "onam": ["onam sadya"],
    "sadya": ["sadhya", "onasadya"],
    "sankranti": ["sankranthi", "makar sankranti", "makara sankranti", "uttarayan"],
    "lohri": ["lohdi", "lori"],
    "baisakhi": ["vaisakhi", "visakhi"],
    "wedding": ["shaadi", "shadi", "byah", "vivah", "kalyanam", "pelli", "maduve", "biye", "nikah"],
    "mehendi": ["mehndi", "mehandi"],
    "baby shower": ["godh bharai", "god bharai", "seemantham", "valaikappu", "valaigappu", "srimantham", "sadh"],
    "postpartum": ["jaapa", "japa", "jaappa", "chilla", "chhilla", "sawa mahina", "purudu", "virdi", "confinement"],
    "naming ceremony": ["naamkaran", "namkaran", "barsa", "aqiqah"],
    "terahvi": ["tehrvi", "terahvin", "shraddh", "shradh"],
    "kya": ["kyaa", "kia"],
    "hai": ["he", "hy"],
    "nahi": ["nahin", "nai", "nhi", "ni"],
    "kaise": ["kese", "kaisay", "kaese"],
    "kare": ["karein", "karen", "kre"],
    "mein": ["me", "mai"],
    "khana": ["khaana", "khna"],
    "chahiye": ["chahie", "chaiye", "chahye"],
    "khaye": ["khayen", "khaayein", "khae"]
  }
}
```
