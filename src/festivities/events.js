// The Festivities tab's content, one entry per festival. Only what the research files support is written here:
// meanings and sources come from research/calendar/meaning-*.md and research/lighter/*.md (copied into this folder's
// notes when the page was built, 2026-12-26). Where the research is still missing, the page says so in words
// ("not yet sourced") rather than filling the gap. Dates: src/festivities/calendar.json (festivals.json, with sources).
// Recipe cards: none yet. The relish-recipes folder (D:/scratch/relish-recipes) was not found on this machine.

import { lohri } from "./entries/lohri.js";
import { pongal } from "./entries/pongal.js";
import { makarSankranti } from "./entries/makar-sankranti.js";

export const PAGED = ["diwali", "christmas", "lunar-new-year", "lohri", "pongal", "makar-sankranti"];   // festivals with a page so far; the rest are listed, not yet written

export const EVENTS = {
  lohri,
  pongal,
  "makar-sankranti": makarSankranti,
  diwali: {
    name: "Diwali",
    alsoCalled: "Deepavali, Lakshmi Puja day, Bandi Chhor Divas (Sikh), Tihar (Nepal)",
    oneLine: "Diwali food is food made to leave the house. Sweets and snacks are made in quantity before the festival, offered first to the deity, then carried to relatives and neighbours. The day after, temples stack hundreds of dishes as thanks for the year's harvest.",
    dateNote: "Lunisolar: the new-moon day of Kartika. India gazetted 29 October 2027; Singapore 28 October 2027 (both announced).",
    meanings: [
      { t: "Annakut, the mountain of food", w: "A tiered offering of hundreds of vegetarian dishes, then shared as prasad (blessed food). It begins the new year in parts of north and west India.", v: "Central to Gujarati and Vaishnava practice.", src: "BAPS London temple (within tradition); Hindu American Foundation (within tradition)" },
      { t: "Faral, the Maharashtrian snack set", w: "Chakli, chivda, laddus, karanjya and shankarpali, made collectively before the festival and exchanged between homes. The making is shared and the eating is reciprocal.", v: "Guests are also served puran poli, a sweet flatbread with lentil and jaggery.", src: "Hinduism Today, family interviews (within tradition)" },
      { t: "Mithai, sweets between households", w: "Most families celebrate with sweets and food; the giving is part of the festival's idea of charity and service.", v: "Which sweets is entirely regional. No single list is authoritative.", src: "Hindu American Foundation (within tradition). The tourism ministry page is held: its robots file bars our tools, so it is not cited" },
      { t: "Lakshmi Puja night", w: "Lakshmi, goddess of prosperity, is welcomed into a cleaned, lamp-lit home.", v: "In Bengal the same season is Kali Puja, and Lakshmi is worshipped on the full moon before (Kojagari). The sweet-table night is not the same everywhere.", src: "Hindu American Foundation (within tradition)" },
    ],
    // a menu for a table of 6: the festive main is fried, so it has the lighter version beside it
    menu: {
      serves: 6,
      main: { dish: "Poori (deep-fried wheat puffs) with a vegetable sabzi and dal", lighter: "Poori made with [[soluble-fibre|soluble fibre]] from oat bran in the dough, then fried; the trial found 20% less oil than the plain version.", note: "The 20% figure is from an abstract only (Yadav 2012). The full paper, with the mix used, is not read yet." },
      sides: { dish: "Dal and a vegetable sabzi", lighter: "Not yet sourced for a [[protein|higher-protein]] lighter version." },
      sweet: { dish: "A sweet of your choice from the mithai tradition, usually made with [[added-sugar|sugar]]", lighter: "[[added-sugar|Sugar's]] job in syrup sweets (gulab jamun, jalebi) is being researched; not yet sourced." },
    },
    lighter: [
      { what: "Frying oil", traditional: "Deep-fried in hot oil at 160 to 190 °C.", change: "Oil is mostly absorbed as the food cools, not during frying: the steam in the [[starch|starch]] crust condenses and draws the surface oil into the pores (Ghaitaranpour 2026, full-text review). So oil left on the surface at cooling is the oil that gets in.", evidence: "Mechanism from a full-text review; the size of the effect in a home kitchen is not measured here." },
      { what: "Fat in the oven", traditional: "Deep-fried potato.", change: "An oven at 190 °C with 2.4 g oil per 200 g potato gave about 80% less fat than deep frying (Santos 2018, full text, kitchen-scale, duplicate runs).", evidence: "Potato, one study. Fries took about 21 minutes in an air fryer against 9 when deep-fried (Teruel 2015, abstract)." },
      { what: "Acrylamide", traditional: "Browned, fried [[starch|starch]].", change: "[[acrylamide|Acrylamide]] forms from asparagine and sugar on a hot, dry surface. Air frying and ovens are not automatically lower: it depends on time and browning. Cook to golden, not dark; soaking cut potato first lowered it in one study (Navruz-Varlı 2023, full text).", evidence: "Results disagree in direction across studies." },
      { what: "Spice aroma in tadka", traditional: "Whole spices fried in ghee or oil.", change: "Most spice aroma molecules prefer oil to water (computed log P: cuminaldehyde 2.7, mustard's allyl isothiocyanate 2.4; PubChem). So the fat carries the flavour: a small amount of oil, gently heated, can carry the same aroma. Heat too long and aroma is lost (one seasoning-oil study: best at 160 °C for 15 minutes).", evidence: "The log P values are computed, not measured. The heat study is a Chinese seasoning oil, not a tadka. No tadka trial found." },
    ],
    gaps: [
      "Coming next: how to feel comfortable after a big festive meal, and what [[fibre|fibre]] and pulses do.",
      "South Indian Deepavali (the oil bath, the early-morning sweets) and Tamil and Telugu snack sets are not covered: no source read.",
      "Jain rules (no root vegetables) are not sourced here.",
    ],
    shopping: ["Oat bran (for poori dough)", "Ghee or a neutral oil, measured", "Whole cumin, mustard seed, asafoetida", "Lentils for dal", "Seasonal vegetables for sabzi", "Sweets from a trusted shop, or flour, jaggery and nuts to make your own"],
    timeline: ["Two days before: make the sweets that keep (they taste better after a day).", "The day before: make the dough and the dal; chop the sabzi.", "On the day: fry the poori just before eating; keep the rest warm in a low oven."],
    veg: "Vegetarian throughout; the menu above has no meat. Temple offerings are vegetarian and, in many Vaishnava kitchens, without onion and garlic: that rule is commonly kept, not sourced for every family.",
    hard: "If festival food is hard for you, eat a smaller plate first, and keep the sweet for after the meal, not in place of it. Nothing here is a rule about what you should eat.",
    sources: [
      { n: "BAPS Shri Swaminarayan Mandir, London, Hindu New Year", k: "within tradition", read: "FULL" },
      { n: "Hindu American Foundation, Diwali pages", k: "within tradition", read: "FULL (festival sections)" },
      { n: "Hinduism Today, Diwali Days East & West", k: "within tradition", read: "FULL" },
      { n: "Incredible India, Diwali (Ministry of Tourism): HELD, robots file bars our tools; not cited", k: "held", read: "not used" },
      { n: "Ghaitaranpour et al. 2026, From Deep-Fat Frying to G-Frying (Food Sci Nutr)", k: "review", read: "FULL-T" },
      { n: "Santos et al. 2018, Domestic low-fat frying alternatives (Food Sci Nutr)", k: "lab study", read: "FULL-T" },
      { n: "Yadav et al. 2012, poori with bran", k: "lab study", read: "ABSTRACT only" },
      { n: "Navruz-Varlı et al. 2023, acrylamide in home frying", k: "lab study", read: "FULL-T" },
    ],
  },

  christmas: {
    name: "Christmas",
    alsoCalled: "Nativity of Christ, Natal (Goa), Bada Din (north India)",
    oneLine: "Christmas food is feast-after-fast food. In the older church pattern the weeks before are a fast, so the day is marked by the rich things set aside. In South Asia it is also sweets made to be carried to the neighbours.",
    dateNote: "25 December (Gregorian). Churches on the Julian calendar keep it 13 days later. 2027: a Saturday; US and UK observe a substitute day.",
    meanings: [
      { t: "Christmas cake, and its ancestor the plum pudding", w: "A dense fruit cake; raisins soaked for weeks, in many Mumbai and Goan homes in rum from October. The British pudding began as a plum porridge.", v: "Allahabadi cake uses petha and ghee; Goa's black cake gets colour from dark caramel; Kerala and Tamil Nadu add cashews.", src: "New Lines magazine, Indian Christmas feature (outside: press)" },
      { t: "Kuswar, the sweet plate given away", w: "A platter of small sweets and savouries shared with friends and neighbours of every faith: kormolas and bolinhas in Goa; milk creams and kulkuls in Mumbai.", v: "Karanji is the same pastry offered at Ganesh Chaturthi on the same coast.", src: "New Lines magazine (outside: press)" },
      { t: "The day's main meal, by region", w: "Duck curry with appams in Kerala; pork curry in Nagaland; sorpotel and xacuti in Goa; biryani and kababs in the north. The feast is whatever the region's own festive meal already was.", v: "The editor calls it the indigenisation of Christmas.", src: "New Lines magazine (outside: press)" },
      { t: "The Holy Supper (Eve, Orthodox)", w: "In Ukrainian and some other Orthodox homes, a fasting supper of twelve dishes eaten by candlelight when the first star appears. It is the last meal of the fast, not the feast.", v: "The names of the dishes and their symbolism are not yet read from a church page.", src: "Orthodox Church in America, reflection on the Eve of the Nativity (within tradition); UOC-USA, Carnegie parish news (within tradition)" },
    ],
    menu: {
      serves: 6,
      main: { dish: "A festive main of your region's own choice: biryani, a roast, or a curry", lighter: "Not yet sourced for a lighter version." },
      sides: { dish: "A salad and a dal or vegetable side", lighter: "Not yet sourced." },
      sweet: { dish: "Kuswar: a plate of small sweets to share", lighter: "The sugar's jobs in syrup sweets and in baked cake are being researched; not yet sourced." },
    },
    lighter: [
      { what: "Whole lighter menu", traditional: "Rich main, fried sides, sweets.", change: "Coming soon. We are still reading the evidence for these dishes. The Diwali page already shows how it works for frying oil and sugar.", evidence: "No claim is made on this page until a source is read." },
    ],
    gaps: [
      "The Eve fast rules (fish days, oil days) and the twelve dishes of the Holy Supper are not yet read from a church rule page.",
      "The Kerala 25-day fast (Nativity fast of Syrian Christians) was seen only in a search summary: not on the page.",
    ],
    shopping: ["Dried fruit for the cake, soaked in the rum or juice of your choice", "Ingredients for a plate of small sweets", "Your main's ingredients"],
    timeline: ["Weeks before: soak the fruit.", "Two days before: bake the cake; it keeps.", "The day: make the main and the sides; set out the sweet plate."],
    veg: "Vegetarian and vegan versions of most dishes are straightforward; the Eve supper is traditionally meatless and dairy-free in Orthodox homes.",
    hard: "A festival can be hard. Eat what you want, take the sweet plate home to share, and step away when you need to. Nothing here is a rule.",
    sources: [
      { n: "New Lines magazine, The Many Ways of Celebrating an Indian Christmas (M1)", k: "outside: press", read: "FULL, excerpt" },
      { n: "Orthodox Church in America, Eve of the Nativity reflection (M2)", k: "within tradition", read: "FULL, excerpt" },
      { n: "UOC-USA, Carnegie parish news (M3)", k: "within tradition", read: "FULL, excerpt" },
      { n: "National Trust, Christmas traditions from history (M4)", k: "outside: heritage", read: "FULL, excerpt" },
    ],
  },

  "lunar-new-year": {
    name: "Lunar New Year",
    alsoCalled: "Chinese New Year (Spring Festival), Tet (Vietnam), Seollal (Korea)",
    oneLine: "The food is a set of spoken wishes. In Chinese homes dishes are chosen because their names sound like the thing hoped for. In Korea a white soup marks getting a year older. In Vietnam a wrapped rice cake is an offering to ancestors and the land.",
    dateNote: "Three festivals, not one. 2027: Chinese, Hong Kong, Singapore and Vietnamese New Year 6 February; Korea (Seollal) 7 February. Computed from the lunisolar calendar, so each country can differ by a day.",
    meanings: [
      { t: "The reunion dinner (Chinese New Year's Eve)", w: "The extended family's meal on the eve, usually at the senior generation's home. The meal matters more than any single dish.", v: "Dishes differ by region: hot pot, whole fish, dumplings in the north, rice cakes in the south.", src: "Singapore Roots, Chinese New Year practice (outside: national heritage)" },
      { t: "Yusheng, the raw-fish toss (Singapore, Malaysia)", w: "A salad everyone tosses with chopsticks, saying wishes. Yu (fish) sounds like abundance; each ingredient has a phrase.", v: "A Southeast Asian custom, not a mainland one. The colourful version is recent.", src: "Singapore Roots heritage pages (national heritage body)" },
      { t: "Tteokguk, the rice-cake soup (Korea)", w: "Eaten on the first day, it marks turning a year older. The coin-shaped slices and the long rice-cake rope wish for fortune.", v: "Originally pheasant; today beef or chicken.", src: "korea.net (government); National Folk Museum of Korea (national museum)" },
      { t: "Banh chung (Vietnam, Tet)", w: "A square parcel of glutinous rice, pork and mung beans, boiled about twelve hours. The square stands for the earth, and the legend says the cake was given to the ancestors and the land.", v: "The making, done together over the fire, is the point.", src: "Nhan Dan (state newspaper)" },
    ],
    menu: {
      serves: 6,
      main: { dish: "A reunion-style main: a whole fish, a braise, or dumplings", lighter: "Not yet sourced for a lighter version." },
      sides: { dish: "Greens and a rice dish", lighter: "Not yet sourced." },
      sweet: { dish: "Sticky rice cake, or a fruit dish", lighter: "Sugar's jobs in sticky sweets are being researched; not yet sourced." },
    },
    lighter: [
      { what: "Whole lighter menu", traditional: "Feast of fried and braised dishes.", change: "Coming soon. We are still reading the evidence for these dishes. The Diwali page already shows how it works for frying oil and sugar.", evidence: "No claim is made on this page until a source is read." },
    ],
    gaps: [
      "Buddhist vegetarian first-day rules: not sourced yet.",
      "Nian gao (sticky rice cake): seen only in a search summary; not on the page.",
      "Yusheng's halal and vegetarian versions: not yet sourced.",
    ],
    shopping: ["Glutinous (sticky) rice", "Fish or dumpling fillings for the main", "Greens and mung beans", "Fresh fruit for the table"],
    timeline: ["Days before: soak the rice and mung beans for the banh or cakes.", "The eve: the reunion meal.", "The first day: the soup or the first meal of the year, eaten together."],
    veg: "Vegetarian and vegan versions exist of most dishes; many Buddhist households keep the first day meatless (not yet sourced here).",
    hard: "Family meals can be hard. You can bring a dish, take a short walk, or eat a smaller plate. Nothing here is a rule.",
    sources: [
      { n: "Singapore Roots: yusheng and lo hei (M5); Chinese New Year (M6)", k: "national heritage", read: "FULL, excerpt" },
      { n: "korea.net, tteokguk (M7); National Folk Museum of Korea (M8)", k: "government / national museum", read: "FULL, excerpt" },
      { n: "Nhan Dan, banh chung (M9)", k: "state press", read: "FULL, excerpt" },
      { n: "Hong Kong Observatory, Gregorian-lunar calendar table 2027", k: "official", read: "FULL" },
    ],
  },
};
