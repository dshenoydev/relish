// Dishes no public food table carries, worked out from weighed ingredients. Grams are ONE serving as eaten; every nutrient
// is summed from the ingredient's own USDA/IFCT record. The gram split is Relish's estimate of a usual home or restaurant
// recipe, so the site labels each one an estimate and shows the split. Edit here, then run build-more-foods.mjs.
// Ingredient names: a core builder key (rice, onion...), a name in ING, or a full "fndds:..." / "ifct:..." key.
export const ING = { // name -> exact USDA SR Legacy description
  flour: "Wheat flour, white, all-purpose, enriched, bleached", riceflour: "Rice flour, white, unenriched", besan: "Chickpea flour (besan)",
  cornmeal: "Cornmeal, degermed, enriched, yellow", semolina: "Semolina, enriched", salt: "Salt, table", palm: "Oil, palm", gluten: "Vital wheat gluten",
  pork: "Pork, fresh, shoulder, whole, separable lean and fat, cooked, roasted", goat: "Game meat, goat, cooked, roasted",
  fishsauce: "Sauce, fish, ready-to-serve", lime: "Lime juice, raw", cassava: "Cassava, raw", tamarind: "Tamarinds, raw", teff: "Teff, cooked",
  cowpeas: "Cowpeas (blackeyes), immature seeds, cooked, boiled, drained, without salt", melonseed: "Seeds, watermelon seed kernels, dried",
  greenpapaya: "Papayas, raw", sprouts: "Mung beans, mature seeds, sprouted, raw", yam: "Yam, cooked, boiled, drained, or baked, without salt",
  plantainripe: "Plantains, yellow, fried, Latino restaurant", plantaingreen: "Plantains, green, boiled", taroleaf: "Taro leaves, cooked, steamed, without salt",
  moringa: "Drumstick leaves, cooked, boiled, drained, without salt", parsley: "Parsley, fresh", mint: "Spearmint, fresh", collards: "Collards, cooked, boiled, drained, without salt",
  clams: "Mollusks, clam, mixed species, cooked, moist heat", squid: "Mollusks, squid, mixed species, cooked, fried", mackerel: "Fish, mackerel, Atlantic, cooked, dry heat",
  saltcod: "Fish, cod, Atlantic, dried and salted", barley: "Barley, pearled, cooked", brownsugar: "Sugars, brown", greenpepper: "Peppers, sweet, green, raw",
  bun: "Rolls, hamburger or hotdog, plain", baguette: "Bread, french or vienna (includes sourdough)", radish: "Radishes, oriental, raw", sourcream: "Cream, sour, cultured",
  sausage: "Pork sausage, link/patty, cooked, pan-fried", hominy: "Hominy, canned, white", blackolive: "Olives, ripe, canned (small-extra large)", sago: "Tapioca, pearl, dry",
  jaggery: "Sugars, brown", pita: "Bread, pita, white, enriched", drymilk: "Milk, dry, nonfat, regular, without added vitamin A and vitamin D", nori: "Seaweed, laver, raw",
  beanpaste: "Beans, adzuki, mature seeds, canned, sweetened", prawn: "Crustaceans, shrimp, mixed species, cooked, moist heat (may contain additives to retain moisture)",
  groundbeef: "Beef, ground, 80% lean meat / 20% fat, patty, cooked, broiled",
};
// slug | name | emoji | cuisine | diet (v vegan, l vegetarian with dairy or egg, "" neither) | other names | ingredients in grams
export const DISHES = `
jollof-rice | Jollof rice | 🍛 | wafrica | v | jollof; jolof; riz au gras | rice 200, tomato 60, onion 30, red-pepper 25, canola-oil 14, salt 1.5
waakye | Waakye (rice and beans) | 🍛 | wafrica | v | rice and black-eyed beans | rice 160, cowpeas 80, salt 1
egusi-soup | Egusi soup | 🍲 | wafrica | | egusi; melon seed soup | melonseed 35, spinach-cooked 70, goat 50, palm 14, onion 20, tomato 20, water 80, salt 1.5
okra-stew | Okra stew, West African | 🍲 | wafrica | | okra soup; okro soup | okra 110, mackerel 45, tomato 40, palm 12, onion 20, water 60, salt 1.5
suya | Suya (peanut-spiced beef skewer) | 🍢 | wafrica | | chichinga | groundbeef 100, peanuts 12, onion 15, canola-oil 4, salt 1
moi-moi-home | Moi moi (steamed bean pudding) | 🫘 | wafrica | v | moin moin; bean pudding | cowpeas 130, red-pepper 25, onion 20, canola-oil 8, water 20, salt 1
akara | Akara (bean fritters) | 🧆 | wafrica | v | acaraje; koose; bean fritter | cowpeas 100, onion 15, canola-oil 14, salt 1
groundnut-stew | Groundnut stew with chicken | 🍲 | wafrica | | maafe; mafe; peanut stew | chicken-thigh 80, peanut-butter 32, tomato 80, onion 30, sweet-potato 50, canola-oil 6, water 80, salt 1.5
fufu-cassava | Fufu (cassava) | 🍚 | wafrica | v | foufou; eba; garri | cassava 150, water 70
doro-wat | Doro wat (Ethiopian chicken stew) | 🍲 | eafrica | | doro wot; ethiopian chicken | chicken-thigh 100, boiled-egg 50, onion 90, butter 14, water 50, salt 1.5
misir-wat | Misir wat (Ethiopian red lentils) | 🍲 | eafrica | v | mesir wot; ethiopian lentils; berbere lentils | lentils 170, onion 50, tomato 20, canola-oil 12, salt 1.5
shiro | Shiro (Ethiopian chickpea stew) | 🍲 | eafrica | v | shiro wat | besan 35, onion 40, tomato 30, canola-oil 10, water 150, salt 1.5
gomen | Gomen (Ethiopian collard greens) | 🥬 | eafrica | v | ethiopian greens; sukuma wiki | collards 150, onion 30, canola-oil 9, salt 1
injera-teff | Injera, all teff | 🫓 | eafrica | v | teff injera | teff 150
ugali | Ugali (cornmeal) | 🍚 | eafrica | v | sadza; nsima; pap; posho | cornmeal 60, water 190
jerk-chicken | Jerk chicken | 🍗 | caribbean | | jamaican jerk chicken | chicken-thigh 130, onion 10, lime 5, brownsugar 4, canola-oil 4, salt 1.5
callaloo-dish | Callaloo, cooked | 🥬 | caribbean | v | calaloo | taroleaf 130, coconut-milk 25, onion 20, okra 20, canola-oil 4, salt 1
saltfish-stew | Saltfish with tomato and peppers | 🐟 | caribbean | | bacalao guisado; saltfish; bacalhau | cod 90, tomato 50, onion 30, red-pepper 25, canola-oil 10, salt 2
tostones | Tostones (twice-fried green plantain) | 🍌 | caribbean | v | patacones; fried green plantain; tachinos | plantaingreen 100, canola-oil 12, salt 0.6
mofongo | Mofongo (mashed plantain with pork) | 🍌 | caribbean | | mangu | plantaingreen 170, pork 30, olive-oil 12, garlic 4, salt 1.2
shawarma-chicken | Chicken shawarma wrap | 🥙 | mideast | | shawarma; shwarma; doner; döner; kebab wrap | pita 70, chicken-thigh 100, tomato 25, cucumber 25, tahini 14, yogurt 15, olive-oil 5, salt 1.2
baba-ganoush | Baba ganoush | 🍆 | mideast | v | baba ghanoush; moutabal; mutabbal | aubergine 80, tahini 12, lemon-juice 6, olive-oil 6, garlic 1, salt 0.5
labneh | Labneh (strained yogurt) | 🥛 | mideast | l | labaneh; strained yogurt | greek-yogurt 55, olive-oil 4, salt 0.4
kibbeh | Kibbeh (bulgur and lamb) | 🧆 | mideast | | kibbe; quibe; kofta | bulgur 50, lamb-mince 50, onion 12, canola-oil 8, salt 0.8
fattoush | Fattoush (salad with toasted pita) | 🥗 | mideast | v | lebanese salad | lettuce 50, tomato 50, cucumber 50, pita 20, radish 10, parsley 5, olive-oil 12, lemon-juice 8, salt 0.8
tabbouleh-herb | Tabbouleh, mostly parsley | 🥗 | mideast | v | tabouli; tabouleh | parsley 45, tomato 60, bulgur 30, mint 5, olive-oil 12, lemon-juice 12, salt 0.6
mujaddara | Mujaddara (lentils, rice, fried onion) | 🍛 | mideast | v | mejadra; mudardara; lentils and rice | lentils 110, rice 100, onion 45, olive-oil 12, salt 1.2
shakshuka | Shakshuka (eggs in tomato) | 🍳 | mideast | l | shakshouka; eggs in tomato sauce | egg 100, tomato 160, red-pepper 40, onion 30, olive-oil 10, salt 1.2
mansaf | Mansaf (lamb, yogurt sauce, rice) | 🍛 | mideast | | jordanian lamb | lamb-mince 90, rice 160, yogurt 90, almonds 8, ghee 8, salt 1.5
ful-medames | Ful medames (stewed fava beans) | 🫘 | mideast | v | foul; ful; fava beans breakfast | fndds:41102210 180, olive-oil 10, lemon-juice 8, tomato 25, garlic 2, salt 1
halva-sesame | Halva, sesame | 🍬 | mideast | v | halvah; halawa | tahini 18, sugar 17
mapo-tofu | Mapo tofu | 🍲 | eastasia | | ma po tofu | tofu 160, pork 35, canola-oil 10, miso 12, soy-sauce 6, water 40
mapo-tofu-vegan | Mapo tofu, no meat | 🍲 | eastasia | v | vegan mapo tofu | tofu 170, mushrooms 40, canola-oil 10, miso 12, soy-sauce 6, water 40
char-siu | Char siu (roast pork) | 🥩 | eastasia | | bbq pork; chinese roast pork | pork 95, honey 8, soy-sauce 6, sugar 4
kimbap | Kimbap | 🍣 | eastasia | l | gimbap; korean sushi roll | rice 140, nori 4, egg 25, carrot 20, spinach-cooked 20, radish 15, sesame 2, canola-oil 4, salt 1
mochi | Mochi with sweet bean | 🍡 | eastasia | v | daifuku | riceflour 25, water 20, sugar 10, beanpaste 20
dim-sum-siu-mai | Siu mai (dim sum) | 🥟 | eastasia | | dim sum; shumai; shaomai | pork 45, prawn 25, flour 16, canola-oil 2, soy-sauce 3, water 8
bao-pork | Bao, pork filled | 🥟 | eastasia | | baozi; char siu bao; steamed bun; siopao | flour 45, water 24, sugar 6, pork 35, soy-sauce 3, canola-oil 3
tteokbokki-home | Tteokbokki (spicy rice cakes) | 🍲 | eastasia | v | topokki; korean rice cakes | riceflour 90, water 110, sugar 8, cabbage 30, soy-sauce 8, onion 15, canola-oil 3
banh-mi | Banh mi, pork | 🥖 | seasia | | bánh mì; vietnamese sandwich | baguette 90, pork 60, carrot 20, radish 20, cucumber 20, mayonnaise 10, coriander 3, fishsauce 3
banh-mi-tofu | Banh mi, tofu | 🥖 | seasia | v | vegan banh mi | baguette 90, tofu 80, carrot 20, radish 20, cucumber 20, coriander 3, canola-oil 8, soy-sauce 5
rendang | Beef rendang | 🍛 | seasia | | rendang daging | groundbeef 110, coconut-milk 70, onion 25, ginger 4, brownsugar 4, salt 1.2
satay-chicken | Chicken satay with peanut sauce | 🍢 | seasia | | sate; satay | chicken-breast 90, peanut-butter 20, coconut-milk 15, soy-sauce 5, brownsugar 4, canola-oil 3
laksa | Laksa (coconut curry noodle soup) | 🍜 | seasia | | curry laksa | rice-noodles 150, prawn 50, coconut-milk 100, tofu 40, sprouts 30, canola-oil 8, fishsauce 6, water 150
som-tam | Som tam (green papaya salad) | 🥗 | seasia | | papaya salad; thai papaya salad | greenpapaya 110, tomato 30, green-beans 20, peanuts 12, lime 12, fishsauce 9, brownsugar 6
lumpia | Lumpia, fried | 🥟 | seasia | | lumpiang shanghai | flour 22, pork 35, carrot 12, onion 10, canola-oil 10, salt 0.5
nasi-goreng | Nasi goreng | 🍛 | seasia | | indonesian fried rice | rice 200, egg 50, chicken-breast 40, onion 25, soy-sauce 10, canola-oil 12, brownsugar 3
sinigang | Sinigang (sour tamarind soup) | 🍲 | seasia | | filipino sour soup | pork 70, tamarind 8, tomato 40, radish 40, spinach-cooked 30, green-beans 20, fishsauce 8, water 220
tom-yum | Tom yum soup with shrimp | 🍲 | seasia | | tom yam; tom yum goong | prawn 70, mushrooms 50, tomato 30, lime 12, fishsauce 10, water 250
gado-gado | Gado-gado | 🥗 | seasia | l | indonesian peanut salad | tofu 60, boiled-egg 50, potato 60, cabbage 40, green-beans 40, sprouts 25, peanut-butter 25, brownsugar 4, salt 0.8
momo-veg | Momo, vegetable | 🥟 | southasia | v | momos; momo; nepali dumpling; tibetan dumpling | flour 60, water 30, cabbage 60, carrot 25, onion 20, canola-oil 5, salt 1
momo-chicken | Momo, chicken | 🥟 | southasia | | chicken momos | flour 60, water 30, chicken-thigh 70, onion 25, coriander 3, canola-oil 4, salt 1
dhokla | Dhokla | 🧀 | southasia | l | khaman; khaman dhokla | besan 45, yogurt 25, water 45, canola-oil 7, sugar 4, coriander 3, salt 1.2
vada-pav | Vada pav | 🍔 | southasia | v | wada pav; bombay burger | bun 50, potato 75, besan 16, canola-oil 12, onion 8, garlic 2, salt 1
pav-bhaji | Pav bhaji | 🍛 | southasia | l | pao bhaji | bun 90, potato 90, tomato 60, cauliflower 35, peas 25, onion 25, butter 16, salt 1.8
nihari | Nihari | 🍲 | southasia | | nehari | groundbeef 120, flour 8, ghee 12, onion 20, ginger 4, water 120, salt 1.8
haleem | Haleem (meat, wheat and lentils) | 🍲 | southasia | | khichda; halim | goat 60, bulgur 60, lentils 50, onion 20, ghee 10, water 60, salt 1.5
appam | Appam | 🥞 | southasia | v | palappam; hoppers; vellayappam | riceflour 30, coconut-milk 18, water 32, sugar 2, salt 0.4
puttu | Puttu (steamed rice and coconut) | 🍚 | southasia | v | pittu | riceflour 55, fndds:42106000 20, water 45, salt 0.5
khichdi-moong | Khichdi, moong dal | 🍚 | southasia | l | khichuri; kitchari; kichdi | rice 130, mung 90, ghee 7, onion 10, water 60, salt 1.2
thepla | Thepla (methi flatbread) | 🫓 | southasia | l | methi thepla | wholewheat-roti 60, yogurt 8, spinach 10, canola-oil 5, salt 0.3
undhiyu | Undhiyu (Gujarati winter vegetables) | 🥘 | southasia | v | undhiu | potato 45, sweet-potato 45, aubergine 45, green-beans 50, peas 30, besan 10, canola-oil 18, fndds:42106000 8, salt 1.2
litti-chokha | Litti chokha | 🫓 | southasia | l | litti; sattu | wholewheat-roti 90, besan 30, aubergine 70, potato 50, tomato 25, ghee 10, salt 1.2
gulab-jamun | Gulab jamun | 🍡 | southasia | l | gulaab jamun; pantua | drymilk 11, flour 5, ghee 6, sugar 16, water 12
paneer-tikka | Paneer tikka | 🍢 | southasia | l | tandoori paneer | fndds:14110050 90, yogurt 20, greenpepper 30, onion 25, canola-oil 6, lemon-juice 4, salt 1
chole-bhature | Chole bhature | 🍛 | southasia | l | chhole bhature; chana bhatura | chickpeas 150, tomato 50, onion 40, flour 60, yogurt 10, water 25, canola-oil 24, salt 2
bhatura | Bhatura (fried bread) | 🫓 | southasia | l | bhature | flour 50, yogurt 10, water 18, canola-oil 10, salt 0.5
kothu-roti | Kothu roti with egg | 🥘 | southasia | l | kottu; kothu parotta; kottu roti | fndds:51300185 110, egg 50, cabbage 40, onion 30, carrot 20, canola-oil 12, salt 1.2
aloo-bhorta | Aloo bhorta (mashed potato, mustard oil) | 🥔 | southasia | v | bhorta; bharta; aloo bharta; alu bhorta; alu pitika | potato 130, onion 10, canola-oil 7, coriander 2, salt 0.8
macher-jhol | Macher jhol (Bengali fish curry) | 🐟 | southasia | | machher jhol; bengali fish curry | tilapia 110, potato 60, tomato 40, onion 20, canola-oil 12, water 120, salt 1.5
misal-pav | Misal pav | 🍲 | southasia | v | missal pav; usal | mung 130, bun 60, onion 25, tomato 30, canola-oil 14, water 70, salt 1.6
pesarattu | Pesarattu (green gram dosa) | 🥞 | southasia | v | moong dosa; moong chilla; cheela | mung 120, riceflour 8, onion 10, canola-oil 6, salt 0.7
sabudana-khichdi | Sabudana khichdi | 🍚 | southasia | v | sago khichdi; vrat khichdi | sago 50, water 60, potato 50, peanuts 18, canola-oil 8, salt 0.8
ragi-mudde | Ragi mudde (finger millet ball) | 🟤 | southasia | v | ragi ball; ragi sangati; kali | ifct:A010 70, water 140, salt 0.3
moringa-dal | Dal with moringa leaves | 🍲 | southasia | v | drumstick leaf dal; murungai keerai; munagaku pappu; saragwa | lentils 150, moringa 50, onion 20, canola-oil 6, water 50, salt 1.2
curd-rice | Curd rice | 🍚 | southasia | l | thayir sadam; dahi chawal; dahi bhat; mosaranna | rice 150, yogurt 120, canola-oil 4, ginger 2, salt 1
sarson-saag | Sarson ka saag | 🥬 | southasia | l | saag; mustard greens curry | fndds:72122211 160, spinach-cooked 40, ghee 10, onion 20, ginger 3, salt 1.2
elote | Elote (street corn) | 🌽 | latin | l | mexican street corn; esquites; corn on the cob mexican | corn 110, mayonnaise 12, feta 14, lime 5, salt 0.3
feijoada | Feijoada | 🍲 | latin | | brazilian black bean stew | black-beans 170, pork 60, sausage 25, onion 25, canola-oil 5, water 40, salt 1.2
pao-de-queijo | Pão de queijo (cheese bread) | 🧀 | latin | l | pao de queijo; brazilian cheese bread; pan de bono | sago 22, mozzarella 14, egg 8, milk 10, canola-oil 5, salt 0.4
chimichurri | Chimichurri | 🌿 | latin | v | chimi churri | parsley 8, olive-oil 16, garlic 2, lemon-juice 4, salt 0.4
lomo-saltado | Lomo saltado | 🥘 | latin | | peruvian beef stir fry | groundbeef 100, fries 80, tomato 60, onion 50, soy-sauce 10, canola-oil 8
ceviche-fish | Ceviche, fish | 🐟 | latin | | cebiche | tilapia 110, lime 40, onion 25, sweet-potato 50, coriander 4, salt 1
risotto | Risotto with parmesan | 🍚 | europe | l | risotto bianco; mushroom risotto | rice 200, parmesan 15, butter 12, onion 20, olive-oil 5, water 40, salt 1.2
moussaka | Moussaka | 🥘 | europe | | musaka | aubergine 110, lamb-mince 70, tomato 50, milk 60, flour 6, onion 20, olive-oil 12, cheddar 10, salt 1.3
goulash-hu | Goulash, Hungarian | 🍲 | europe | | gulyas; gulasch | groundbeef 100, onion 60, tomato 40, red-pepper 30, potato 60, canola-oil 6, water 120, salt 1.5
schnitzel | Schnitzel (breaded pork) | 🍖 | europe | | wiener schnitzel; tonkatsu; milanesa | pork 100, white-bread 20, egg 12, flour 8, canola-oil 14, salt 1
tzatziki | Tzatziki | 🥒 | europe | l | cacik; greek yogurt dip | greek-yogurt 45, cucumber 25, olive-oil 3, garlic 1, salt 0.3
cacio-e-pepe | Cacio e pepe | 🍝 | europe | l | pasta with cheese and pepper | pasta 200, parmesan 25, butter 8, water 20, salt 0.8
latkes | Latkes (potato pancakes) | 🥔 | jewish | l | latke; potato latke | potato 110, onion 15, egg 14, flour 6, canola-oil 14, salt 0.8
kugel-noodle | Noodle kugel | 🍝 | jewish | l | kugel; lokshen kugel | noodles 100, cottage-cheese 35, egg 25, sourcream 15, sugar 10, butter 6, salt 0.6
babka | Babka, chocolate | 🍞 | jewish | l | chocolate babka | flour 30, butter 11, sugar 9, dark-chocolate 10, egg 7, milk 8, salt 0.3
spam-musubi | Spam musubi | 🍙 | pacific | | musubi | rice 110, fndds:25221810 55, nori 2, soy-sauce 5, sugar 3
kalua-pork | Kalua pork with cabbage | 🥩 | pacific | | kalua pig | pork 110, cabbage 60, salt 1.5
fry-bread | Fry bread | 🫓 | indigenous | l | frybread; bannock; indian taco bread | flour 50, drymilk 3, water 28, canola-oil 12, salt 0.6
blue-corn-mush | Blue corn mush | 🥣 | indigenous | v | taaniil; blue corn porridge | cornmeal 35, water 200
three-sisters-stew | Three sisters stew (corn, beans, squash) | 🍲 | indigenous | v | corn beans and squash | corn 70, kidney-beans 80, fndds:73303010 90, onion 20, tomato 40, canola-oil 5, water 60, salt 1
seitan | Seitan (wheat protein) | 🌾 | vegan | v | wheat meat; wheat gluten; mock duck | gluten 30, water 60, soy-sauce 6, canola-oil 2
scrambled-tofu | Scrambled tofu | 🍳 | vegan | v | tofu scramble; vegan scrambled eggs | tofu 150, onion 20, red-pepper 20, spinach-cooked 20, canola-oil 7, salt 0.8
chickpea-salad | Chickpea salad sandwich | 🥪 | vegan | v | vegan tuna sandwich; chickpea tuna | chickpeas 85, wholewheat-bread 60, tahini 12, lemon-juice 5, onion 8, salt 0.6
lentil-bolognese | Lentil bolognese with pasta | 🍝 | vegan | v | vegan bolognese; lentil ragu | pasta 180, lentils 90, tomato 120, onion 25, carrot 20, olive-oil 8, salt 1.2
burrito-bowl-vegan | Burrito bowl, beans and rice | 🥗 | vegan | v | vegan burrito bowl; buddha bowl; grain bowl | rice 150, black-beans 110, corn 40, salsa 50, avocado 40, lettuce 25, lime 5, salt 0.5
chili-vegan | Chili, beans only | 🍲 | vegan | v | vegan chili; three bean chili; vegetarian chili | kidney-beans 100, black-beans 80, tomato 100, onion 30, red-pepper 30, canola-oil 6, water 50, salt 1.3
jackfruit-bbq | Pulled jackfruit in barbecue sauce | 🥪 | vegan | v | bbq jackfruit; jackfruit sandwich filling | fndds:63131010 100, ketchup 20, brownsugar 5, onion 15, canola-oil 4, salt 0.5
cashew-cheese | Cashew cheese spread | 🧀 | vegan | v | vegan cheese; vegan cream cheese; nut cheese | cashews 20, water 12, lemon-juice 3, salt 0.4
lobster-roll | Lobster roll | 🦞 | american | | maine lobster roll | fndds:26311110 100, bun 45, mayonnaise 14, lemon-juice 3
buffalo-wings | Buffalo wings | 🍗 | american | | hot wings; chicken wings buffalo | fndds:24162130 120, butter 8, salt 1.2
shrimp-and-grits | Shrimp and grits | 🍤 | american | | | prawn 85, cornmeal 35, water 190, cheddar 20, butter 8, bacon 8, salt 0.8
red-beans-rice | Red beans and rice with sausage | 🍛 | american | | louisiana red beans | kidney-beans 140, rice 130, sausage 35, onion 20, greenpepper 15, canola-oil 4, salt 1
hoppin-john | Hoppin' John (black-eyed peas and rice) | 🍛 | american | | hoppin john; hopping john | cowpeas 110, rice 130, bacon 12, onion 20, salt 0.8
collards-veg | Collard greens, no meat | 🥬 | american | v | southern greens vegan | collards 160, onion 20, olive-oil 7, garlic 2, salt 0.8
`;
// everyday names for foods a table already has under an official name
export const ALIAS = {
  "fndds:71505000": "tater tots;tater tot", "fndds:27514030": "philly cheesesteak;philly cheese steak;cheesesteak", "fndds:58128000": "biscuits and gravy;biscuit gravy",
  "sr:173344": "pulled pork;bbq pork;barbecue pork sandwich filling", "fndds:41811890": "impossible burger;beyond burger;plant-based burger;vegan burger;soy burger",
  "fndds:41901010": "veggie burger with bun;vegan burger on bun", "fndds:41810400": "vegan sausage;meatless sausage;plant-based sausage", "fndds:41810600": "vegan chicken;plant-based chicken",
  "fndds:58161510": "dolma;dolmas;dolmades;warak enab;stuffed vine leaves", "fndds:27330170": "dolma with lamb;sarma", "fndds:27516010": "gyro;gyros;doner sandwich",
  "fndds:27430610": "kebab;kabab;shish kebab;lamb kebab;kebap", "fndds:27440130": "chicken kebab;shish taouk;chicken tikka skewer", "fndds:27410250": "beef kebab;seekh kebab",
  "fndds:58112510": "dim sum dumpling;gyoza;jiaozi;potsticker;mandu", "fndds:71701000": "aloo tikki", "sr:172234": "", "fndds:75440400": "bhaji;bhajiya;onion bhaji;pakoda",
};
