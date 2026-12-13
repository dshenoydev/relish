// 365 foods for the daily Relish mark (Amit, 2026-12-13: "a catalog of different icons throughout the 365 days ...
// still on brand with Relish, but it changes, kind of similar to how the Duolingo icon changes").
// One food per day of a non-leap year (29 Feb reuses 28 Feb). Each entry is "name|main colour|second colour".
// The colours paint the mark's eight plate wedges; the shape stays the brand mark (src/icons/daily.js).
// This is a food-of-the-day calendar, not a seasonality or health claim: no "in season", no "good for".
// Months lean on the South Asian kitchen calendar first (winter carrots and sarson, summer mangoes, monsoon corn,
// festival sweets in autumn), then whole foods from everywhere.
const M = [
  // January
  `Gajar (red carrot)|#d9481f|#5f8f3a, Sarson greens|#4f7d2c|#c9b23a, Methi|#5b8c3a|#d8c06a, Amla|#a9c25a|#6c8a2e, Sweet potato|#b8572a|#e7a35c,
   Peanuts (moongphali)|#c98f4a|#7a4a22, Sesame (til)|#e8d8b0|#3b2f25, Jaggery (gur)|#a0611f|#e3a01c, Green peas|#6aa84f|#2f6b2a, Cauliflower|#efe6cf|#5f8f3a,
   Radish (mooli)|#f2efe6|#6aa84f, Bajra|#8a7a55|#d9c79a, Makki (maize)|#e3b23c|#8f6a1f, Spinach (palak)|#2f6b2a|#9cc36a, Orange (santra)|#f08a24|#5f8f3a,
   Guava|#a7c957|#f28482, Kinnow|#f39c32|#6aa84f, Turnip (shalgam)|#e9e0f0|#8e5ea2, Beetroot|#8a1c3c|#4f7d2c, Fenugreek seeds|#c9a227|#7a5a1c,
   Ginger|#d9b26a|#8a6a2a, Garlic|#f1ece0|#b9a6c9, Tilgul|#d8b56a|#a0611f, Ponkh (tender jowar)|#7fb24a|#d8c06a, Strawberry|#e03b3b|#4f7d2c,
   Lotus stem (kamal kakdi)|#e8d6c0|#b58b5a, Chickpea greens|#6aa84f|#c9b23a, Moong dal|#e3c440|#6aa84f, Pink guava|#f28482|#a7c957, Kale|#2f5d3a|#7aa05a, Ber (jujube)|#b5651d|#9cc36a`,
  // February
  `Broccoli|#3f7d3a|#a3c46a, Cabbage|#a8c88a|#e8efd9, Matar paneer peas|#6aa84f|#f1ece0, Grapefruit|#f47c6a|#f6c453, Pomelo|#f6e27a|#f28c7a,
   Spring onion|#6aa84f|#f1ece0, Coriander (dhania)|#3f8f3a|#a3c46a, Leek|#9cc36a|#f1ece0, Black carrot (kanji)|#3b1f3f|#d9481f, Toor dal|#e0a43a|#7a5a1c,
   Urad dal|#2f2a2a|#efe6cf, Raw turmeric|#e08a1e|#a0611f, Celery|#a3c46a|#e8efd9, Bathua|#5b8c3a|#e8d8b0, Ragi|#8a4f3a|#d8b09a,
   Jowar|#e6d8b8|#a0815a, Banana flower|#7a2f4a|#e8c9a0, Raw banana|#7fb24a|#f1e3b0, Pumpkin seeds|#6a8a3a|#e8d8b0, Flaxseed (alsi)|#7a4a22|#d9b26a,
   Dates (khajur)|#6b3a1f|#c98f4a, Apple|#c8323c|#6aa84f, Pear|#c9c94a|#8a6a2a, Kiwi|#7a5a2a|#8fc04a, Tangerine|#f39c32|#3f7d3a,
   Mustard seeds|#3b2f25|#c9a227, Sprouted moong|#9cc36a|#e3c440, Tomato|#e0402a|#4f7d2c`,
  // March
  `Raw mango (kairi)|#8fc04a|#e3c440, Gujiya (Holi)|#e8c89a|#ea9a84, Thandai almonds|#d9b08a|#ea9a84, Palash flower|#f07a1e|#5f8f3a, Green garlic|#7fb24a|#f1ece0,
   Drumstick (moringa)|#5f8f3a|#a3c46a, Jackfruit (kathal)|#a7b83a|#e3b23c, Bitter gourd (karela)|#4f8f2a|#a3c46a, Bottle gourd (lauki)|#a3c46a|#efe6cf, Tinda|#9cc36a|#e8efd9,
   Cucumber|#4f8f3a|#d6ecb0, Watermelon|#e8484a|#3f7d3a, Muskmelon|#f2a65a|#c9c94a, Sugarcane|#9cc36a|#d9c79a, Mint (pudina)|#3f9f5a|#a3e0b0,
   Lemon (nimbu)|#f2d43a|#6aa84f, Curd (dahi)|#f6f2e8|#b9b0a0, Buttermilk (chaas)|#eef0e6|#6aa84f, Sattu|#b89a6a|#6b5a3a, Kokum|#7a1f4a|#d36a8a,
   Neem flower (Ugadi)|#f1ece0|#5f8f3a, Ugadi pachadi|#a0611f|#8fc04a, Puran poli|#e3b23c|#c98f4a, Gudi Padwa shrikhand|#f3e3b0|#e3a01c, Rice flakes (poha)|#f1ece0|#e3c440,
   Peas pulao|#efe6cf|#6aa84f, Hara chana|#6aa84f|#c9b23a, Mulberry (shahtoot)|#4a1f3f|#9cc36a, Phalsa|#5a2a5a|#9a6aa8, Sweet lime (mosambi)|#d8e05a|#6aa84f, Bael|#c9a24a|#8a6a2a`,
  // April
  `Alphonso mango|#f4a62a|#5a8f3c, Ripe jackfruit|#e8b23c|#6a8a3a, Litchi|#e0525a|#f6efe0, Sabja seeds|#2f2a2a|#e8efd9, Cluster beans (gavar)|#6aa84f|#c9c94a,
   Okra (bhindi)|#4f8f3a|#a3c46a, Brinjal (baingan)|#4a2a5a|#6aa84f, Ridge gourd|#6a9a3a|#d6ecb0, Snake gourd|#9cc36a|#e8efd9, Ash gourd|#c9d6b0|#7a9a6a,
   Coconut water|#e8efd9|#6a8a3a, Tender coconut|#7fb24a|#f6f2e8, Toddy palm (nungu)|#f1ece0|#3b2f25, Jamun leaves|#3f7d3a|#4a1f3f, Sitaphal|#9cc36a|#efe6cf,
   Pineapple|#f2c43a|#5f8f3a, Papaya|#f08a3a|#3f7d3a, Cherries|#a01f3a|#5f8f3a, Apricot|#f2a65a|#d9481f, Barley (jau)|#d9c79a|#8a7a55,
   Vishu kani (golden cucumber)|#e3b23c|#6aa84f, Baisakhi wheat|#e3c45a|#a0815a, Aam panna|#c9d65a|#e3a01c, Sol kadhi|#d36a8a|#efe6cf, Bel sharbat|#e0b25a|#8a6a2a,
   Zucchini|#3f7d3a|#c9d68a, Raw papaya|#7fb24a|#e8efd9, Kachri|#c9c94a|#5f8f3a, Purslane (kulfa)|#5f8f3a|#c94a3a, Masoor dal|#e0763a|#f1ece0`,
  // May
  `Kesar mango|#f2a024|#7a9a3a, Langra mango|#c9c94a|#f4a62a, Dasheri mango|#e3c43a|#6aa84f, Badami mango|#f6b23a|#5f8f3a, Totapuri mango|#a7c94a|#f2c43a,
   Banganapalli mango|#f2d24a|#8fa83a, Himsagar mango|#e8c84a|#4f7d2c, Mango lassi|#f4c06a|#f6f2e8, Mango pickle|#c96a1f|#e3a01c, Aamras|#f29a1e|#f6e8c8,
   Jamun|#4a1f4a|#8a5aa8, Karonda|#a01f4a|#6aa84f, Falsa sharbat|#7a2f6a|#efe6cf, Tadgola|#f6f2e8|#5a3a2a, Ice apple|#e8efd9|#6a4a2a,
   Mango leaf toran|#3f7d3a|#e3a01c, Raw mango rice|#e3c440|#8fc04a, Kairi chutney|#9cc36a|#c94a2a, Wood apple|#8a6a2a|#c9a24a, Cashew apple|#f2523a|#e3c440,
   Watermelon seeds|#3b2f25|#e8484a, Rose (gulkand)|#c9305a|#6aa84f, Vetiver (khus)|#6aa84f|#c9b08a, Chironji|#c9a27a|#6a4a2a, Lotus seeds (makhana)|#f6f2e8|#c9b08a,
   Moong sprouts salad|#9cc36a|#e0402a, Kokum sherbet|#8a1f4a|#efe6cf, Plums|#7a1f4a|#c94a6a, Peaches|#f6a07a|#f2c43a, Blueberries|#3f4a8a|#6aa84f, Corn on the cob|#f2c43a|#6aa84f`,
  // June
  `Monsoon corn (bhutta)|#e8b23c|#4f7d2c, Jamun season|#3f1f4a|#7a9a3a, Litchi season|#d84a5a|#3f7d3a, Raw jackfruit curry|#a7b83a|#c98f4a, Colocasia leaves (patra)|#2f6b2a|#a0611f,
   Taro (arbi)|#8a6a5a|#efe6cf, Yam (suran)|#c99a7a|#6a4a2a, Spine gourd (kantola)|#4f8f2a|#c9d65a, Pointed gourd (parwal)|#6aa84f|#e8efd9, Bamboo shoot|#e8d8b0|#8a9a3a,
   Pear (nashpati)|#c9c94a|#a0611f, Peaches (aadu)|#f29a7a|#e3c440, Plums (aloo bukhara)|#6a1f3a|#a3c46a, Cherry tomatoes|#e0402a|#3f7d3a, Bell peppers|#e03a2a|#f2c43a,
   Green chilli|#3f8f2a|#c94a2a, Curry leaves|#2f6b2a|#c9a227, Tamarind|#7a4a22|#c98f4a, Raw banana chips|#e8c86a|#6aa84f, Kerala banana (nendran)|#e8c43a|#7a5a2a,
   Rajma|#8a1f2a|#efe6cf, Chole|#c99a5a|#e0402a, Lobia|#efe6cf|#3b2f25, Kulthi (horse gram)|#8a5a3a|#d9b08a, Moth beans|#a07a4a|#e8d8b0,
   Ginger tea|#c98f4a|#f1ece0, Pakora weather|#e3a01c|#5f8f3a, Ajwain|#8a7a4a|#d8c06a, Fennel (saunf)|#9cc36a|#e8d8b0, Cardamom (elaichi)|#7fb24a|#d9c79a`,
  // July
  `Corn bhutta with lemon|#f2c43a|#9cc36a, Pears|#b8c94a|#8a6a2a, Pomegranate|#c92a3a|#e8c9a0, Custard apple|#8fb05a|#f6f2e8, Mushrooms|#c9b09a|#6a5a4a,
   Kantola|#4f8f2a|#e3c440, Sprouts chaat|#9cc36a|#e0763a, Fox nut (makhana)|#f6f2e8|#d9b08a, Arbi leaves|#2f6b2a|#c9a227, Turai|#6a9a3a|#efe6cf,
   Teasel gourd|#5f8f3a|#d6ecb0, Monsoon greens (rajgira)|#7a2f4a|#6aa84f, Amaranth seeds|#e8d8b0|#c96a6a, Sweet corn soup|#f2d24a|#f6f2e8, Masala chai|#b9773e|#f1ece0,
   Kadha|#7a4a22|#c9a227, Rice kanji|#f6f2e8|#c9b08a, Idli|#f6f2e8|#6aa84f, Dosa|#e3b23c|#f1ece0, Sambar|#e0763a|#6aa84f,
   Rasam|#c94a2a|#3f7d3a, Coconut chutney|#f6f2e8|#6aa84f, Upma|#f1e3b0|#c9a227, Avial|#f1e3b0|#5f8f3a, Thoran|#7fb24a|#f6f2e8,
   Kootu|#e3c440|#6aa84f, Pongal (ven)|#f1e3b0|#a0611f, Lemon rice|#f2d43a|#6aa84f, Curd rice|#f6f2e8|#c94a2a, Banana leaf meal|#3f7d3a|#e3b23c, Ghevar (Teej)|#e3b23c|#f6e8c8`,
  // August
  `Rakhi kheer|#f6eedd|#c9a227, Coconut laddoo|#f6f2e8|#c98f4a, Narali bhaat|#f1e3b0|#a0611f, Onam sadya|#3f7d3a|#e3b23c, Payasam|#e8d0a0|#a0611f,
   Banana chips|#f2d24a|#5f8f3a, Sharkara varatti|#a0611f|#e3b23c, Inji puli|#7a3a1f|#d9b26a, Olan|#efe6cf|#6aa84f, Erissery|#f08a3a|#7a4a22,
   Panjiri (Janmashtami)|#d9b26a|#7a5a2a, Makhan mishri|#f6f2e8|#f2d24a, Dhaniya panjiri|#a0815a|#e8d8b0, Poha chivda|#f2d43a|#5f8f3a, Modak|#f6f2e8|#e3a01c,
   Puran modak|#e3b23c|#f1ece0, Ukadiche modak|#f1ece0|#c98f4a, Karanji|#e8c89a|#c96a3a, Bhindi masala|#4f8f3a|#e0763a, Lauki kofta|#a3c46a|#c94a2a,
   Paneer|#f6f2e8|#e0763a, Kadhi|#f2d24a|#6aa84f, Dhokla|#f2d24a|#3f8f3a, Thepla|#d9b26a|#5b8c3a, Khandvi|#f2d24a|#c94a2a,
   Pomegranate raita|#f6f2e8|#c92a3a, Guava chaat|#a7c957|#c94a2a, Apple (Himachal)|#c8323c|#7fb24a, Walnuts (akhrot)|#a07a4a|#e8d8b0, Pine nuts (chilgoza)|#c9a27a|#6a4a2a, Green apple|#8fc04a|#d8e05a`,
  // September
  `Custard apple season|#9cc36a|#f6f2e8, Sweet potato (shakarkand)|#b8572a|#8a1f3a, Water chestnut (singhara)|#3b2f25|#f6f2e8, Singhara atta|#efe6cf|#6a5a4a, Sabudana|#f6f2e8|#e3c440,
   Rajgira laddoo|#e8d8b0|#a0611f, Kuttu (buckwheat)|#7a5a3a|#d9c79a, Samak rice|#efe6cf|#c9b08a, Navratri fruit plate|#e0402a|#f2c43a, Sweet lime|#d8e05a|#6aa84f,
   Figs (anjeer)|#7a2f4a|#c98f4a, Grapes|#6a2f6a|#9cc36a, Green grapes|#a7c957|#6a8a3a, Poached pears|#c9c94a|#efe6cf, Pomegranate seeds|#b81f3a|#f6f2e8,
   Bajra roti|#8a7a55|#efe6cf, Jowar bhakri|#e6d8b8|#5f8f3a, Ragi mudde|#7a4a3a|#efe6cf, Pumpkin (kaddu)|#e8762a|#6aa84f, Red pumpkin sabzi|#e0763a|#3f7d3a,
   Colocasia (arbi) fry|#a07a5a|#e3a01c, Lotus stem chips|#e3b23c|#efe6cf, Bitter gourd chips|#4f8f2a|#e3a01c, Mixed dal|#e3a01c|#c94a2a, Sundal|#c9a24a|#6aa84f,
   Kosambari|#e3c440|#3f8f3a, Chana dal|#e3c440|#a0611f, Peanut chikki|#a0611f|#e3b23c, Sesame chikki|#d9b26a|#7a4a22, Aloo (potato)|#d9b26a|#7a5a2a`,
  // October
  `Marigold (Dussehra)|#f29a1e|#5f8f3a, Pomegranate (anar)|#c92a3a|#f2c43a, Sweet potato chaat|#b8572a|#9cc36a, Amla murabba|#c9b23a|#7a5a1c, Persimmon|#f2762a|#5f8f3a,
   Apples (kashmiri)|#b8232f|#7fb24a, Walnut season|#8a6a4a|#e8d8b0, Saffron (kesar)|#d9481f|#7a2f6a, Kashmiri chilli|#a8231f|#f2c43a, Haak saag|#2f6b2a|#c94a2a,
   Pumpkin halwa|#e8762a|#f1e3b0, Chana chaat|#c9a24a|#c94a2a, Sundal (Navratri)|#e3c440|#6aa84f, Durga puja bhog khichdi|#e3c440|#6aa84f, Labra|#e0763a|#3f7d3a,
   Mishti doi|#e8c89a|#a0611f, Sandesh|#f6f2e8|#e3c440, Narkel naru|#f6f2e8|#a0611f, Fish curry (maacher jhol)|#e0763a|#f2d24a, Shorshe (mustard)|#e3c440|#5f8f3a,
   Karwa chauth sargi|#e3a01c|#c92a3a, Kheer|#f6eedd|#c98f4a, Pistachio|#9cc36a|#c98f4a, Almonds|#c98f4a|#f6f2e8, Cashews|#f1e3b0|#c98f4a,
   Raisins|#6a2f2a|#c9a24a, Anjeer barfi|#a0611f|#6a2f4a, Dry-fruit mix|#c98f4a|#6aa84f, Beetroot halwa|#8a1c3c|#e3c440, Carrot kheer|#f08a3a|#f6eedd, Pear compote|#c9c94a|#a0611f`,
  // November
  `Diwali diya|#e3a01c|#c92a3a, Rangoli colours|#c9305a|#3f8fa8, Kaju katli|#f1e8d8|#c0c0c0, Besan laddoo|#e3b23c|#a0611f, Chakli|#c98f4a|#7a4a22,
   Shakarpara|#e8c89a|#a0611f, Anarsa|#c98f4a|#f6f2e8, Gujiya (Diwali)|#e8c89a|#a0611f, Mathri|#e8d0a0|#7a5a2a, Chivda|#f2d43a|#c94a2a,
   Annakut|#6aa84f|#e3a01c, Bhai dooj sweets|#ea9a84|#e3b23c, Chhath thekua|#a0611f|#e3b23c, Sugarcane (Chhath)|#9cc36a|#7a2f4a, Bananas (Chhath)|#f2d24a|#6aa84f,
   Gurpurab langar dal|#3b2f25|#e3c440, Kada prasad|#c98f4a|#f6eedd, Sarson da saag|#3f7d3a|#e3b23c, Makki di roti|#e3b23c|#5f8f3a, Mooli paratha|#efe6cf|#a0611f,
   Methi paratha|#5b8c3a|#d9b26a, Gajar halwa|#d9481f|#f6eedd, Undhiyu|#5f8f3a|#8a4a6a, Fresh turmeric pickle|#e08a1e|#f2d43a, Guava season|#a7c957|#f28482,
   Oranges (Nagpur)|#f08a24|#3f7d3a, Kinnow juice|#f39c32|#f6e8c8, Sweet potato roast|#b8572a|#3b2f25, Tilkut|#e8d8b0|#a0611f, Peanut chaat|#c98f4a|#c94a2a`,
  // December
  `Winter carrots|#d9481f|#4f7d2c, Green peas (fresh)|#6aa84f|#d6ecb0, Cauliflower (gobhi)|#efe6cf|#4f7d2c, Spinach saag|#2f6b2a|#efe6cf, Fenugreek (methi)|#5b8c3a|#e3c440,
   Bathua raita|#6aa84f|#f6f2e8, Amla candy|#a9c25a|#e3b23c, Jaggery season|#a0611f|#e3a01c, Gond laddoo|#c98f4a|#7a4a22, Panjiri|#d9b26a|#a0611f,
   Pinni|#a0611f|#e3b23c, Til laddoo|#e8d8b0|#7a4a22, Hot ragi malt|#8a4f3a|#f6eedd, Haldi doodh|#f2c43a|#f6f2e8, Plum cake fruit|#6a2f2a|#e3a01c,
   Christmas oranges|#f08a24|#2f6b2a, Cranberries|#b8232f|#6aa84f, Chestnuts|#7a4a2a|#d9b08a, Clementines|#f39c32|#4f7d2c, Cinnamon (dalchini)|#8a4a22|#e8c89a,
   Cloves (laung)|#5a2a1f|#c98f4a, Star anise|#6a3a2a|#d9b26a, Nutmeg (jaiphal)|#a0611f|#e8d8b0, Black pepper|#2f2a2a|#c94a2a, Sweet potato chaat (winter)|#b8572a|#9cc36a,
   Kashmiri kahwa|#d9b26a|#6aa84f, Nihari spices|#7a2f1f|#e3a01c, Litti chokha|#a0815a|#c94a2a, Sarson ka tel|#e3c440|#7a5a1c, Year-end thali|#e3b23c|#3f7d3a, Relish (the plate)|#76702f|#ea9a84`,
];

export const DAYS = [];
M.forEach((block, m) => {
  for (const raw of block.split(",")) {
    const [name, a, b] = raw.trim().split("|");
    if (name) DAYS.push({ month: m, name, a, b });
  }
});

export const MONTH_LEN = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

// day of a non-leap year, 0..364 (29 Feb -> 28 Feb)
export function dayIndex(date = new Date()) {
  const m = date.getMonth();
  const d = Math.min(date.getDate(), MONTH_LEN[m]);
  return MONTH_LEN.slice(0, m).reduce((x, y) => x + y, 0) + d - 1;
}
