# Scan: our own test (2026-12-30, re-run 2026-12-31)

**Photos.** 40 Indian meal photos from Wikimedia Commons (27 home, 4 restaurant, 9 unsure) and 31 overhead plates from
Nutrition5k (CC BY 4.0, every ingredient weighed). Labelled once, by an AI agent looking at each photo before any model
ran (green, white and tomato chutneys were later marked as not on our list); nobody has checked the labels, and dal / sambar / curry look-alikes are the weakest. Photos were picked to be
readable, so real users' photos will likely do worse. Test photos are not in this repo (credits at the end).

**Model run.** The exact ONNX files a phone would download, run on a rented CPU (Modal), not on a phone. The page ships
`siglip2-q4`: as accurate as the full 372 MB file at 63 MB, and seen to load in Chrome.

**Amounts.** The first run used one depth for each food chosen by eye. Spread foods then missed by a median 58% (held-out
half: 83%). Rice, lettuce and broccoli depths were lowered using half the Nutrition5k plates; on the other half (31 foods)
the median miss was 34% and 29% were within 25%. The table below is all plates after that change. The ranges on the page
were set from these same plates, so "inside the range" is not an independent confirmation. No weighed Indian or home
meals were available: **for Indian food the amounts are untested.**

### Naming a food inside a circle the reader drew (only foods on our list, labeller sure)
| Model | MB | Set | n | first guess right | in first three |
|---|---|---|---|---|---|
| siglip2-fp32 | 371.8 | Indian (Wikimedia Commons) | 90 | 69% | 89% |
| siglip2-fp32 | 371.8 | Nutrition5k (US cafeteria) | 80 | 94% | 98% |
| siglip2-int8 | 94.6 | did not load: [ONNXRuntimeError] : 9 : NOT_IMPLEMENTED : Could not find an implementation for  | | | |
| siglip2-q4 | 63.3 | Indian (Wikimedia Commons) | 90 | 70% | 92% |
| siglip2-q4 | 63.3 | Nutrition5k (US cafeteria) | 80 | 93% | 96% |
| siglip2-q4f16 | 54.6 | Indian (Wikimedia Commons) | 90 | 70% | 92% |
| siglip2-q4f16 | 54.6 | Nutrition5k (US cafeteria) | 80 | 93% | 96% |
| siglip2-bnb4 | 57.6 | Indian (Wikimedia Commons) | 90 | 71% | 88% |
| siglip2-bnb4 | 57.6 | Nutrition5k (US cafeteria) | 80 | 90% | 98% |
| tinyclip8m-fp32 | 94.1 | Indian (Wikimedia Commons) | 90 | 33% | 59% |
| tinyclip8m-fp32 | 94.1 | Nutrition5k (US cafeteria) | 80 | 41% | 74% |
| tinyclip8m-int8 | 24.3 | did not load: [ONNXRuntimeError] : 9 : NOT_IMPLEMENTED : Could not find an implementation for  | | | |

Left out of that table: 58 labelled foods that are not on our list (the model cannot name them) and 38 the labeller was unsure of.

Over **every** labelled food in the Indian photos (156, including those not on our list and those the labeller was
unsure of), `siglip2-q4` named 46% right first and had the right name among three for 65%.
For counted foods the test took the number of pieces from the weighed total, so it does not measure miscounting.

### Per food, siglip2-q4 (both sets)
| Food | n | first guess right | in first three | most often taken for |
|---|---|---|---|---|
| White rice | 14 | 11 | 11 | Khichdi (2) |
| Cauliflower | 13 | 11 | 12 | Grapes (1) |
| Apple | 13 | 13 | 13 |  |
| Roti or chapati | 12 | 12 | 12 |  |
| Tomato | 10 | 9 | 10 | Apple (1) |
| Carrot | 9 | 7 | 8 | Tomato (2) |
| Vegetable curry or sabzi | 9 | 4 | 7 | Sweet chutney (1) |
| Grapes | 8 | 8 | 8 |  |
| Dal | 7 | 4 | 7 | Khichdi (2) |
| Onion | 7 | 3 | 7 | Cucumber salad (2) |
| Curd or yogurt | 5 | 4 | 5 | Curd rice (1) |
| Broccoli | 4 | 3 | 3 | Fish fillet (1) |
| Papad | 4 | 2 | 3 | Idli (1) |
| Paratha | 4 | 2 | 4 | Roti or chapati (2) |
| Dosa | 4 | 4 | 4 |  |
| Cucumber salad | 3 | 3 | 3 |  |
| Pizza | 3 | 3 | 3 |  |
| Leafy salad | 3 | 3 | 3 |  |
| Green beans | 3 | 2 | 3 | Vegetable curry or sabzi (1) |
| Potato sabzi | 3 | 1 | 3 | Sweet chutney (2) |
| Idli | 3 | 3 | 3 |  |
| Rajma (kidney beans) | 3 | 3 | 3 |  |
| Eggplant | 2 | 2 | 2 |  |
| Banana | 2 | 2 | 2 |  |
| Okra (bhindi) | 2 | 2 | 2 |  |
| Khichdi | 2 | 1 | 2 | Vegetable biryani or pulao (1) |
| Medu vada | 2 | 2 | 2 |  |
| Sambar | 2 | 0 | 1 | Sweet chutney (2) |
| Boiled egg | 2 | 2 | 2 |  |
| Curd rice | 2 | 2 | 2 |  |
| Chicken | 1 | 1 | 1 |  |
| Tofu | 1 | 1 | 1 |  |
| Avocado | 1 | 1 | 1 |  |
| Bread | 1 | 1 | 1 |  |
| Orange | 1 | 1 | 1 |  |
| Brown rice | 1 | 1 | 1 |  |
| Palak paneer | 1 | 1 | 1 |  |
| Upma | 1 | 0 | 1 | Idli (1) |
| Cooked greens (saag) | 1 | 1 | 1 |  |
| Chickpeas (chole) | 1 | 1 | 1 |  |

### "Guess the foods for me" (siglip2-q4, no help from the reader)
Threshold 0.1259 chosen on 36 photos; the figures are on the other 35.
| Set | photos | foods there | guesses made | guesses that were right | foods found |
|---|---|---|---|---|---|
| Indian (Wikimedia Commons) | 20 | 52 | 49 | 63% | 60% |
| Nutrition5k (US cafeteria) | 15 | 40 | 36 | 89% | 80% |

### Amounts judged from the photo, against weighed food (Nutrition5k)
The right dish is given, the circle and plate width are the labeller's. This measures the amount maths alone.
| n foods | median error | mean error | within 25% | weighed amount inside the range shown | over / under |
|---|---|---|---|---|---|
| 61 (spread foods) | 34% | 55% | 31% | 84% | 39 / 22 |
| 19 (counted foods) | 18% | 35% | 53% | 89% | 17 / 2 |

Worst ten (the failures):
| photo | food | weighed g | estimated g |
|---|---|---|---|
| images/n5k_dish_1558630072.png | Cauliflower | 51 | 255 |
| images/n5k_dish_1558637932.png | Cauliflower | 49 | 130 |
| images/n5k_dish_1560455090.png | Carrot | 19 | 50 |
| images/n5k_dish_1558459115.png | Grapes | 42 | 105 |
| images/n5k_dish_1558639012.png | Cauliflower | 25 | 60 |
| images/n5k_dish_1566931140.png | Avocado | 57 | 130 |
| images/n5k_dish_1562871363.png | Pizza | 47 | 107 |
| images/n5k_dish_1558640849.png | Cauliflower | 58 | 125 |
| images/n5k_dish_1560455090.png | Chicken | 21 | 45 |
| images/n5k_dish_1558640849.png | Carrot | 26 | 55 |

### What that does to the macros (per plate, same foods, only the amounts wrong)
| Macro | plates | typical weighed g | median miss g | 9 plates in 10 miss by less than |
|---|---|---|---|---|
| Protein | 31 | 2.9 | 0.9 | 6.3 |
| Carbohydrate | 31 | 26.1 | 7.4 | 16.5 |
| Fat | 31 | 0.8 | 0.2 | 3.9 |
| Fibre | 31 | 5.3 | 1.1 | 3.0 |

### A wrong name costs more than a wrong amount: per 100 g, first guess vs truth
| taken for | instead of | times | protein g | carbs g | fat g |
|---|---|---|---|---|---|
| Tomato | Carrot | 2 | -0.1 | -5.7 | -0.0 |
| Cucumber salad | Onion | 2 | -0.5 | -5.7 | +0.0 |
| Roti or chapati | Paratha | 2 | +1.5 | +0.7 | -4.0 |
| Sweet chutney | Potato sabzi | 2 | -1.5 | +40.5 | -0.0 |
| Khichdi | Dal | 2 | -5.3 | -0.8 | -1.7 |
| Sweet chutney | Sambar | 2 | -4.0 | +48.8 | -2.6 |
| Tomato | Onion | 2 | -0.2 | -5.4 | +0.1 |
| Khichdi | White rice | 2 | +0.6 | -9.8 | +2.3 |

One unseen tablespoon of ghee in a dish adds about 13 g of fat that no photo shows.

## Photo credits (test set)
- Rajeeb Dutta, CC BY-SA 4.0: https://commons.wikimedia.org/wiki/File:Vegetarian_thali-MA08.jpg
- Mdsmds0, CC BY-SA 4.0: https://commons.wikimedia.org/wiki/File:Roti-Sabzi-Raita.JPG
- Microrao, CC BY-SA 4.0: https://commons.wikimedia.org/wiki/File:Roti_sabzi.jpg
- Devika, CC BY-SA 2.0: https://commons.wikimedia.org/wiki/File:A_thali_with_daal_roti_bhindi_ki_sabzi_and_mango_pickle.jpg
- Kanikatwl, CC BY-SA 4.0: https://commons.wikimedia.org/wiki/File:Gatte_ki_sabzi_served_with_aamras_and_garlic_chutney.jpg
- AnsLibFan, CC BY-SA 4.0: https://commons.wikimedia.org/wiki/File:Besan_Roti_Served_with_Vegetable_Sabzi.jpg
- Yakshitha, CC BY-SA 4.0: https://commons.wikimedia.org/wiki/File:Roti_with_Palak_Paneer.jpg
- Asastikar, CC BY-SA 4.0: https://commons.wikimedia.org/wiki/File:Wheat_Flour_Theplaa_%26_Potato_Sabzi.jpg
- Dev Jadiya, CC BY-SA 4.0: https://commons.wikimedia.org/wiki/File:North_Indian_lunch_plate_with_paneer_butter_masala,_steamed_basmati_rice,_roasted_papad,_and_salad_in_India_01.jpg
- Dolon Prova, CC BY-SA 4.0: https://commons.wikimedia.org/wiki/File:Vegetable_Khichdi_1.jpg
- Rajeeb (Marajozkee), CC BY-SA 4.0: https://commons.wikimedia.org/wiki/File:Khichuri_platter.jpg
- DineshGowd, CC BY-SA 4.0: https://commons.wikimedia.org/wiki/File:Aloo_Paratha_Curd.jpg
- Tripura.Pidikiti, CC BY-SA 4.0: https://commons.wikimedia.org/wiki/File:Aloo_parata_with_curd.jpg
- Agamani Saha, CC BY-SA 4.0: https://commons.wikimedia.org/wiki/File:Birthday_Feast_on_my_birthday.jpg
- Moheen Reeyad, CC BY-SA 4.0: https://commons.wikimedia.org/wiki/File:Bengali_dishes,_Gagan_Assam_Bengal_Restaurant_(01).jpg
- Priydarshini.R.mujagond, CC BY-SA 4.0: https://commons.wikimedia.org/wiki/File:Avalakki.jpg
- Milind Bhadvankar, CC BY-SA 4.0: https://commons.wikimedia.org/wiki/File:Dadape_Pohe_-_Our_home_at_Pune_-_Maharashtra_-IMG_6847.jpg
- Thamizhpparithi Maari, CC BY-SA 3.0: https://commons.wikimedia.org/wiki/File:A_plate_of_Idly_and_Vadai.JPG
- Harsha K R from Bangalore, India, CC BY-SA 2.0: https://commons.wikimedia.org/wiki/File:Breakfast_South_India.jpg
- Pratik2001, CC BY-SA 4.0: https://commons.wikimedia.org/wiki/File:CameraZOOM-20150614100720279.jpg
- Dharshana Nathan, CC BY-SA 4.0: https://commons.wikimedia.org/wiki/File:Cholam_dosa_with_Mint_chutney_and_Coconut_podi.jpg
- Shruti1493, CC BY-SA 4.0: https://commons.wikimedia.org/wiki/File:Dosa_and_Gravy.jpg
- Hrishikes, CC BY-SA 4.0: https://commons.wikimedia.org/wiki/File:Dosa_homemade.jpg
- Raamsanjay, CC BY-SA 4.0: https://commons.wikimedia.org/wiki/File:Broken_rice_upma_%26_coconut_chutney.jpg
- SaroPrakash, CC BY-SA 4.0: https://commons.wikimedia.org/wiki/File:Half_wheat_veg_upma.jpg
- ManasaRao, CC BY-SA 4.0: https://commons.wikimedia.org/wiki/File:A_traditional_south_Indian_home_cooked_meal.jpg
- SUDHA1200, CC BY-SA 4.0: https://commons.wikimedia.org/wiki/File:Adaiwiththreesidedisheschennai001.jpg
- Forevermou, CC BY-SA 4.0: https://commons.wikimedia.org/wiki/File:Biriayni_with_Firni_and_Mutton_Chaap.jpg
- Tgatwork, CC BY-SA 4.0: https://commons.wikimedia.org/wiki/File:A_North-Indian_Dinner.jpg
- AmanAgrahari01, CC BY-SA 4.0: https://commons.wikimedia.org/wiki/File:Indian_Cuisine_(83)_15.jpg
- watchoutfrme, CC BY-SA 4.0: https://commons.wikimedia.org/wiki/File:Rajma_and_Boondi_Raita.JPG
- Medhi jyoti, CC BY-SA 4.0: https://commons.wikimedia.org/wiki/File:Rajma_Chawal_Thali.jpg
- Suyash Dwivedi, CC BY-SA 4.0: https://commons.wikimedia.org/wiki/File:Curd_rice_in_ICH_Bhopal.jpg
- Marajozkee, CC BY-SA 4.0: https://commons.wikimedia.org/wiki/File:Curd_rice_with_chatni.jpg
- Peeyush 964, CC BY-SA 4.0: https://commons.wikimedia.org/wiki/File:Bihari_thali.jpg
- Dkgohil, CC BY-SA 4.0: https://commons.wikimedia.org/wiki/File:Complete_served_Lunch.jpg
- AmanAgrahari01, CC BY-SA 4.0: https://commons.wikimedia.org/wiki/File:Cuisine_(181)_06.jpg
- Paka matha, CC BY-SA 4.0: https://commons.wikimedia.org/wiki/File:20220109_220000_this_is_a_rural_thali_also_a_dinners.jpg
- Gaurav Dhwaj Khadka, CC BY-SA 4.0: https://commons.wikimedia.org/wiki/File:Aalu_Roti_2.jpg
- Mahi Tatavarty, CC BY-SA 4.0: https://commons.wikimedia.org/wiki/File:%22Desi_Chole_bature%22.jpg
- Nutrition5k (Google Research), CC BY 4.0: https://github.com/google-research-datasets/Nutrition5k
