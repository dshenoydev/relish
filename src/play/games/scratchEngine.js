// From Scratch: the engine (pure; no React, no JSON imports, so scripts/play/test-from-scratch.mjs can run it in Node).
//
// API (D = buildData(foodsJson, rdaJson, sourcesJson); every function below is pure)
//  Catalog
//   ELEMENTS: [key]                 the twelve base elements (water, heat, cold, air, soil, seed, sun, salt, time, microbes,
//                                   pressure, smoke). Always in hand, never used up.
//   D.items: [{ key, name, e, kind, aka: [], why?, parts? }]  every discoverable thing, for the inventory and search.
//            kind: "element" | "ingredient" | "intermediate" | "dish" | "tool" | "source"
//   D.item(key) -> { id, name, e, kind, rec?, g?, why?, parts? } | null   (records, "x:" things, "el:", "seed:", "dish:",
//                                   tools and farm sources all resolve)
//   searchItems(D, q, { kinds?, limit? }) -> [item]   fuzzy name/aka search
//   START: { items: [key], tools: [id], sources: [id] }  what a new game has (market + base tools + base farm)
//  Combining two things in the workspace (alchemy-style; time is an element, so it happens at once)
//   combineTwo(D, a, b) -> { key, why, source?: { id, key, quote }, uses: [keys used up], secret? } | null
//   whyNot(D, a, b) -> { why, source? } | null       a sourced "no" for pairs that teach something (dry kidney beans…)
//   COMBOS: [{ a, b, key, why, q? }]                 the table behind combineTwo (order-insensitive)
//  Stations (Overcooked-style): TOOLS [{ id, name, e, station, heat?, pace?, instant?, shelf?, lid?, as?, base, aka }],
//   STATIONS [{ id, name, tools: [id] }] (the stove holds pot, pan, steamer, pressure cooker),
//   pickTool(D, stationOrTool, contents) -> tool id     ("stove" + rice -> "pot")
//   D.recipes: [{ id, tool, needs, opt?, stages?: [[gameMin, outcome]], temp?, now?, real?: [srcId, quoteKey], lesson? }]
//   findRecipe(D, tool, contents) -> { r, times } | null
//   resolve(D, recipe, times, t, { heat, lid, saltLate, inputs }) -> outcome { make?, dish?, back?, label, q?, secret?, w }
//   windows(D, recipe, heat?) -> [{ from, to, w: "under"|"done"|"over"|"fail", label, q? }]  for the timing bar
//   realTime(D, recipe) -> { text, q } | null        the real-life time from a fetched source, shown beside game time
//   nextStageIn(recipe, t, heat) -> game minutes | null
//  Farm: CROPS, GROW, SOURCES (hens, dairy, boat, hive, orchard, mushroom log), bedState, growBed, sourceStart(D, src)
//  Orders and nutrients (unchanged): ORDERS, scoreOrder, targetValue, bestSource, sumParts, basketParts, mixBowl, producible
//  Clock: warp, fmtSpan.  Voice: voiceContext(D, { have?, last? }) -> ctx for scratchVoice.parseCommand.
//
// Rules for numbers (docs/play.md "Truth rules"):
//  - Nutrients come only from the plate builder's table (src/plate/build/foods.json: USDA FoodData Central SR Legacy, per
//    100 g). One portion in this game = 100 g of whatever USDA's record describes (cooked rice, raw tomato…).
//  - Real-world times, temperatures and steps come from src/play/data/sources.json quotes, and are read out of the quote
//    text here (parseRange / parseFirst / parseWords), never typed twice. Anything else (how fast hens lay, how long a pan
//    takes, the game thermometer) is a game rule and the UI says "in this game".
//  - Dry rice, lentils, chickpeas and pasta swell by USDA's own energy balance (foods.json `buy.ratio`, or the dry and
//    cooked records' energy when a record has no ratio).
export const MIN = 1, HOUR = 60, DAY = 1440, WEEK = 7 * DAY, MONTH = 30 * DAY;

export const MACROS = ["protein", "carbs", "fat", "fiber"];
export const MICROS = ["vitaminC", "vitaminA", "iron", "calcium", "folate", "vitaminB12", "potassium", "magnesium", "zinc", "vitaminD"];

/** "Tomato 70-90*" -> [70, 90]; "Garlic 90**" -> [90, 90]; "3 to 4 weeks" -> [3, 4] */
export function parseRange(text) {
  const m = /(\d+(?:\.\d+)?)\s*(?:-|–|to)\s*(\d+(?:\.\d+)?)/.exec(text || "");
  if (m) return [+m[1], +m[2]];
  const one = /(\d+(?:\.\d+)?)/.exec(text || "");
  return one ? [+one[1], +one[1]] : null;
}
/** first number after a phrase in a quote ("Ground meat and sausage — 160" -> 160) */
export const parseFirst = (text) => { const m = /(\d+(?:\.\d+)?)/.exec(text || ""); return m ? +m[1] : null; };
const WORDNUM = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, fifteen: 15, eighteen: 18, twenty: 20, thirty: 30 };
/** parseRange after spelling-out numbers: "six to eighteen months" -> [6, 18] */
export const parseWords = (text) => parseRange(String(text || "").replace(/\b(one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|fifteen|eighteen|twenty|thirty)\b/gi, (w) => String(WORDNUM[w.toLowerCase()])));
/** the number right before a unit word: numBefore("at least 5 hours … at least 30 minutes", "minutes") -> 30 */
export function numBefore(text, unit) {
  const m = new RegExp("(\\d+(?:\\.\\d+)?)\\s*(?:\\(\\d+\\s*\\w+\\)\\s*)?" + unit).exec(text || "");
  return m ? +m[1] : null;
}

// ---------- things: items with no record in the game's food table ----------
// `why` explains the gap on the item's card. `k` overrides the kind the catalog infers from `why`.
export const THINGS = {
  "x:potato": { name: "Potato, raw", e: "🥔", why: "cooked", aka: ["potato", "potatoes", "aloo"] }, "x:sweet-potato": { name: "Sweet potato, raw", e: "🍠", why: "cooked", aka: ["sweet potato", "shakarkandi"] },
  "x:corn": { name: "Corn on the cob, raw", e: "🌽", why: "cooked", aka: ["corn", "corn on the cob", "bhutta"] }, "x:peas": { name: "Pea pods, fresh", e: "🫛", why: "cooked", aka: ["peas", "pea pods", "matar"] },
  "x:green-beans": { name: "Green beans, fresh", e: "🫛", why: "cooked", aka: ["green beans", "beans"] }, "x:broccoli": { name: "Broccoli, raw", e: "🥦", why: "cooked", aka: ["broccoli"] },
  "x:beet": { name: "Beetroot, raw", e: "🟣", why: "cooked", aka: ["beet", "beetroot"] },
  "x:salmon": { name: "Salmon fillet, raw", e: "🐟", why: "cooked", aka: ["salmon", "raw salmon"] }, "x:chicken": { name: "Chicken breast, raw", e: "🍗", why: "cooked", aka: ["chicken", "chicken breast", "raw chicken"] },
  "x:beef": { name: "Beef mince patty, raw", e: "🥩", why: "cooked", aka: ["beef", "burger", "patty", "mince"] },
  "x:wheat": { name: "Wheat berries", e: "🌾", why: "none", aka: ["wheat", "grain", "wheat berries"] }, "x:flour": { name: "Whole-wheat flour", e: "🌾", why: "none", aka: ["flour", "atta"] },
  "x:dough": { name: "Bread dough", e: "🫓", why: "step", aka: ["dough", "bread dough"] }, "x:risen-dough": { name: "Risen dough", e: "🍞", why: "step", aka: ["risen dough"] },
  "x:roti-dough": { name: "Roti dough", e: "🫓", why: "step", aka: ["roti dough", "chapati dough"] },
  "x:salt": { name: "Salt", e: "🧂", why: "none", aka: ["salt", "namak"] }, "x:yeast": { name: "Yeast", e: "🫧", why: "none", aka: ["yeast"] }, "x:tea": { name: "Tea leaves", e: "🍃", why: "none", aka: ["tea leaves", "chai patti"] },
  "x:starter": { name: "A spoon of live yogurt (starter)", e: "🥄", why: "step", aka: ["starter", "culture", "jaman"] },
  "x:hot-milk": { name: "Heated milk", e: "🥛", why: "step", aka: ["hot milk", "heated milk"] }, "x:cool-milk": { name: "Heated milk, cooled", e: "🥛", why: "step", aka: ["cooled milk", "warm milk"] },
  "x:frozen-banana": { name: "Frozen banana", e: "🍌", why: "step", aka: ["frozen banana"] },
  "x:wash": { name: "Fermented sugar water (alcohol, not kept)", e: "🫙", why: "notfood", aka: ["fermented sugar water", "wash"] },
  "x:vinegar": { name: "Vinegar", e: "🫙", why: "none", aka: ["vinegar", "sirka"] }, "x:kraut": { name: "Sauerkraut", e: "🥬", why: "none", aka: ["sauerkraut", "kraut"] },
  "x:curds": { name: "Thin curds and whey", e: "🥣", why: "fail", aka: ["curds and whey"] }, "x:spoiled": { name: "A spoiled batch", e: "🗑️", why: "fail", aka: ["spoiled", "scraps"] },
  "x:burnt": { name: "Something burnt", e: "⚫", why: "fail", aka: ["burnt"] }, "x:scorched": { name: "Scorched milk", e: "🥛", why: "fail", aka: ["scorched milk"] },
  // round 3: elements' first products, kitchen steps, market goods
  "x:boiling-water": { name: "Boiling water", e: "♨️", why: "step", aka: ["boiling water", "hot water"] },
  "x:steam": { name: "Steam", e: "💨", why: "step", aka: ["steam"] },
  "x:ice": { name: "Ice", e: "🧊", why: "step", aka: ["ice", "ice water"] },
  "x:hot-air": { name: "Hot moving air", e: "🌬️", why: "step", aka: ["hot air"] },
  "x:mud": { name: "Wet soil", e: "🟤", why: "step", aka: ["mud", "wet soil"] },
  "x:brine": { name: "Brine (salt water)", e: "🧂", why: "step", aka: ["brine", "salt water"] },
  "x:sweet-water": { name: "Sugar water", e: "🫗", why: "step", aka: ["sugar water", "sweet water"] },
  "x:salted-cabbage": { name: "Salted, packed cabbage", e: "🥬", why: "step", aka: ["salted cabbage"] },
  "x:culturing-milk": { name: "Warm milk with culture", e: "🥛", why: "step", aka: ["cultured milk"] },
  "x:soaked-kidney": { name: "Soaked kidney beans", e: "🫘", why: "step", aka: ["soaked kidney beans", "soaked rajma"] },
  "x:soaked-mung": { name: "Soaked mung beans", e: "🫘", why: "step", aka: ["soaked mung", "soaked moong"] },
  "x:sprouts": { name: "Mung bean sprouts", e: "🌱", why: "none", aka: ["sprouts", "bean sprouts", "moong sprouts"] },
  "x:kernels": { name: "Popcorn kernels", e: "🌽", why: "none", aka: ["popcorn kernels", "kernels", "popping corn"] },
  "x:dry-kernels": { name: "Dried-out kernels (old maids)", e: "🌽", why: "fail", aka: ["old maids", "dry kernels"] },
  "x:frozen-chicken": { name: "Frozen chicken breast", e: "🧊", why: "step", aka: ["frozen chicken"] },
  "x:frozen-beef": { name: "Frozen beef mince patty", e: "🧊", why: "step", aka: ["frozen beef", "frozen burger", "frozen patty"] },
  "x:frozen-salmon": { name: "Frozen salmon fillet", e: "🧊", why: "step", aka: ["frozen salmon", "frozen fish"] },
  "x:chicken-thigh": { name: "Chicken thigh, raw", e: "🍗", why: "cooked", aka: ["chicken thigh", "thigh"] },
  "x:lamb": { name: "Lamb mince, raw", e: "🥩", why: "cooked", aka: ["lamb", "lamb mince", "keema", "mutton"] },
  "x:cod": { name: "Cod fillet, raw", e: "🐟", why: "cooked", aka: ["cod", "white fish"] },
  "x:cauliflower": { name: "Cauliflower, raw", e: "🥦", why: "cooked", aka: ["cauliflower", "gobi"] },
  "x:okra": { name: "Okra, raw", e: "🫛", why: "cooked", aka: ["okra", "bhindi", "lady finger"] },
  "x:aubergine": { name: "Aubergine, raw", e: "🍆", why: "cooked", aka: ["aubergine", "eggplant", "baingan", "brinjal"] },
  "x:lemon": { name: "Lemon", e: "🍋", why: "none", aka: ["lemon", "lemons", "nimbu"] },
  "x:coffee-grounds": { name: "Ground coffee", e: "🫘", why: "none", aka: ["ground coffee", "coffee grounds", "coffee beans"] },
  "x:marinated-chicken": { name: "Marinated chicken, raw", e: "🍗", why: "cooked", aka: ["marinated chicken"] },
  "x:lemon-salmon": { name: "Salmon in lemon, raw", e: "🐟", why: "cooked", aka: ["marinated salmon", "lemon salmon"] },
  "x:ginger-garlic-paste": { name: "Ginger-garlic paste", e: "🧄", why: "step", aka: ["ginger garlic paste", "paste"] },
  "x:tandoori-marinade": { name: "Yogurt, ginger and garlic marinade", e: "🥣", why: "step", aka: ["marinade", "tandoori marinade"] },
  "x:chips-raw": { name: "Cut potato, oiled", e: "🍟", why: "cooked", aka: ["raw chips", "cut potatoes", "potato wedges"] },
  "x:frozen-mango": { name: "Frozen mango", e: "🥭", why: "step", aka: ["frozen mango"] },
  "x:frozen-berries": { name: "Frozen strawberries", e: "🍓", why: "step", aka: ["frozen berries", "frozen strawberries"] },
  "x:dried-apple": { name: "Dried apple rings", e: "🍎", why: "none", aka: ["dried apple", "apple rings", "apple chips"] },
  "x:dried-mango": { name: "Dried mango", e: "🥭", why: "none", aka: ["dried mango"] },
  "x:dried-tomato": { name: "Dried tomatoes", e: "🍅", why: "none", aka: ["dried tomatoes", "sun dried tomatoes"] },
  "x:whipped-cream": { name: "Whipped cream", e: "🍦", why: "step", aka: ["whipped cream"] },
  "x:buttermilk": { name: "Buttermilk (from churning)", e: "🥛", why: "none", aka: ["buttermilk", "chaas"] },
  "x:besan": { name: "Chickpea flour (besan)", e: "🌾", why: "none", aka: ["besan", "gram flour", "chickpea flour"] },
  "x:pickles": { name: "Pickled cucumbers", e: "🥒", why: "none", aka: ["pickles", "pickle", "achaar"] },
  "x:soaked-oats": { name: "Oats soaked in milk", e: "🥣", why: "step", aka: ["soaked oats"] },
  "x:tomato-onion": { name: "Chopped tomato and onion", e: "🍅", why: "step", aka: ["tomato and onion"] },
  "x:fruit-sugar": { name: "Strawberries in sugar", e: "🍓", why: "step", aka: ["sugared strawberries"] },
  "x:pizza-raw": { name: "Pizza, ready to bake", e: "🍕", why: "step", aka: ["raw pizza", "unbaked pizza"] },
  "x:compost": { name: "Compost", e: "🟫", why: "none", aka: ["compost"] },
};
export const THING_WHY = {
  cooked: "USDA's record for this food is the cooked one. Cook it to see its numbers.",
  none: "Not in this game's food table.",
  step: "A step on the way to something else.",
  notfood: "A science step only: in this game it is never kept, only turned into vinegar.",
  fail: "Not a food. It goes in the compost.",
};

// ---------- elements ----------
// Base elements of food. Original set; `water` is also USDA's water record (no nutrients) and salt is the market's salt.
export const ELEMENT_INFO = {
  "water": { name: "Water", e: "💧", aka: ["water", "pani"] },
  "el:fire": { name: "Heat", e: "🔥", aka: ["fire", "heat", "flame"] },
  "el:cold": { name: "Cold", e: "❄️", aka: ["cold", "chill", "frost"] },
  "el:air": { name: "Air", e: "💨", aka: ["air", "wind", "breeze"] },
  "el:soil": { name: "Soil", e: "🟫", aka: ["soil", "earth", "dirt", "mitti"] },
  "el:seed": { name: "Seed", e: "🌰", aka: ["seed", "seeds"] },
  "el:sun": { name: "Sun", e: "☀️", aka: ["sun", "sunlight", "sunshine"] },
  "x:salt": { name: "Salt", e: "🧂", aka: ["salt", "namak"] },
  "el:time": { name: "Time", e: "⏳", aka: ["time", "waiting"] },
  "el:microbes": { name: "Microbes", e: "🦠", aka: ["microbes", "bacteria", "germs", "culture"] },
  "el:pressure": { name: "Pressure", e: "🗜️", aka: ["pressure"] },
  "el:smoke": { name: "Smoke", e: "🌫️", aka: ["smoke", "wood smoke"] },
};
export const ELEMENTS = Object.keys(ELEMENT_INFO);

// ---------- the farm ----------
// crops: `q` = the isu-harvest quote key for days to maturity; `gives` = what you harvest
export const CROPS = [
  { id: "tomato", q: "tomato", gives: "tomato" }, { id: "lettuce", q: "lettuce", gives: "lettuce" },
  { id: "spinach", q: "spinach", gives: "spinach" }, { id: "carrot", q: "carrot", gives: "carrot" },
  { id: "beans", q: "beans", gives: "x:green-beans" }, { id: "peas", q: "peas", gives: "x:peas" },
  { id: "potato", q: "potato", gives: "x:potato" }, { id: "sweet-potato", q: "sweet-potato", gives: "x:sweet-potato" },
  { id: "corn", q: "corn", gives: "x:corn" }, { id: "cucumber", q: "cucumber", gives: "cucumber" },
  { id: "onion", q: "onion", gives: "onion" }, { id: "broccoli", q: "broccoli", gives: "x:broccoli" },
  { id: "cabbage", q: "cabbage", gives: "cabbage" }, { id: "pepper", q: "pepper", gives: "red-pepper" },
  { id: "beet", q: "beet", gives: "x:beet" }, { id: "garlic", q: "garlic", gives: "garlic" },
  { id: "watermelon", q: "watermelon", gives: "watermelon" },
];
const CROP_NAME = { beans: "Green bean", peas: "Pea", "sweet-potato": "Sweet potato", pepper: "Red pepper", beet: "Beetroot" };
export const cropName = (id) => CROP_NAME[id] || id[0].toUpperCase() + id.slice(1).replace(/-/g, " ");
// game rules (not facts): soil dries out three game weeks after watering; a dry bed stops growing; compost doubles the harvest
export const GROW = { dryAfter: 3 * WEEK, compostYield: 2, plainYield: 1 };
// where animal foods (and tree and log foods) come from. Rates are game pacing, not farm data, except the mushroom log's
// first flush, which is read from osu-shiitake ("six to eighteen months"). base: in hand from the start.
export const SOURCES = [
  { id: "hens", name: "Hen house", e: "🐔", gives: "egg", every: DAY, max: 6, base: true, aka: ["hens", "hen house", "henhouse", "coop", "chicken coop"] },
  { id: "dairy", name: "Dairy", e: "🐄", gives: "milk", every: DAY, max: 4, base: true, aka: ["dairy", "cow", "cows"] },
  { id: "boat", name: "Fishing boat", e: "⛵", gives: "x:salmon", every: DAY, max: 2, base: true, aka: ["boat", "fishing", "fishing boat"] },
  { id: "hive", name: "Beehive", e: "🐝", gives: "honey", every: WEEK, max: 2, base: true, aka: ["hive", "beehive", "bees"] },
  { id: "orchard", name: "Orchard tree", e: "🌳", gives: "apple", every: WEEK, max: 6, base: false, aka: ["orchard", "tree", "apple tree"] },
  { id: "mushroom-log", name: "Mushroom log", e: "🪵", gives: "mushrooms", every: WEEK, max: 3, base: false, q: ["osu-shiitake", "first"], aka: ["mushroom log", "log"] },
];
/** game minutes before a source first gives anything (the log waits for its first flush; the rest start at once) */
export function sourceStart(D, src) {
  if (!src.q) return 0;
  const r = parseWords(D.quote(src.q[0], src.q[1]));
  return r ? r[0] * MONTH : 0;
}
// the market: what the farm doesn't grow in this game (free; one portion per tap). Seed packets: "seed:<crop>".
export const MARKET = ["x:wheat", "rice-dry", "lentils-dry", "chickpeas-dry", "oats", "pasta-dry", "peanuts", "sesame", "olive-oil", "sugar",
  "x:salt", "x:yeast", "x:tea", "x:starter", "x:chicken", "x:beef", "mozzarella", "cream", "banana", "strawberries", "mango", "blueberries",
  "lemon-juice", "kale",
  // round 3
  "kidney-beans-dry", "black-beans-dry", "mung-dry", "brown-rice-dry", "quinoa-dry", "millet-dry", "bulgur-dry", "couscous-dry",
  "x:kernels", "x:frozen-chicken", "x:frozen-beef", "x:frozen-salmon", "x:chicken-thigh", "x:lamb", "x:cod",
  "x:cauliflower", "x:okra", "x:aubergine", "x:lemon", "orange", "grapes", "apple", "pomegranate", "x:coffee-grounds", "ginger", "chia", "white-bread",
  ...CROPS.map((c) => "seed:" + c.id)];

// ---------- the kitchen ----------
// pace = game minutes per real second while the tool is busy. Shelf tools wait on their own and the clock speeds up toward
// the next thing that changes. `station` groups tools for the Overcooked-style layout. `base`: in hand at the start; the
// rest are found by combining (pot + steam = steamer). `as`: uses another tool's recipes (greenhouse grows like a bed).
export const TOOLS = [
  { id: "pot", name: "Pot", e: "🍲", heat: true, pace: 2, station: "stove", base: true, aka: ["pot", "saucepan", "pan of water", "stove", "hob", "burner"] },
  { id: "pan", name: "Pan", e: "🍳", heat: true, pace: 1, station: "stove", base: true, aka: ["pan", "frying pan", "skillet", "tawa", "wok"] },
  { id: "oven", name: "Oven", e: "🔥", heat: true, pace: 3, station: "oven", base: true, aka: ["oven"] },
  { id: "kettle", name: "Kettle", e: "🫖", heat: false, pace: 0.5, station: "counter", base: true, aka: ["kettle"] },
  { id: "bowl", name: "Bowl", e: "🥣", instant: true, station: "counter", base: true, aka: ["bowl", "mixing bowl", "plate"] },
  { id: "blender", name: "Blender", e: "🌀", instant: true, station: "counter", base: true, aka: ["blender", "mixer", "food processor"] },
  { id: "mill", name: "Mill", e: "🪨", instant: true, station: "counter", base: true, aka: ["mill", "grinder", "chakki", "flour mill"] },
  { id: "warm", name: "Warm spot (proving, and the counter)", e: "♨️", shelf: true, station: "counter", base: true, aka: ["warm spot", "proving spot", "counter", "countertop", "kitchen counter", "room temperature"] },
  { id: "jar", name: "Fermenting jar", e: "🫙", shelf: true, lid: true, station: "pantry", base: true, aka: ["jar", "fermenting jar", "crock"] },
  { id: "freezer", name: "Freezer", e: "🧊", shelf: true, station: "fridge", base: true, aka: ["freezer"] },
  // round 3
  { id: "steamer", name: "Steamer", e: "♨️", heat: true, pace: 1, station: "stove", base: false, aka: ["steamer", "steam basket", "idli stand"] },
  { id: "pressure", name: "Pressure cooker", e: "🥘", heat: true, pace: 1, station: "stove", base: false, aka: ["pressure cooker", "cooker", "instant pot"] },
  { id: "grill", name: "Grill", e: "🔥", heat: true, pace: 1, station: "grill", base: true, aka: ["grill", "barbecue", "bbq"] },
  { id: "airfryer", name: "Air fryer", e: "🌪️", pace: 1, station: "counter", base: false, aka: ["air fryer", "airfryer"] },
  { id: "popper", name: "Popcorn maker", e: "🍿", pace: 0.25, station: "counter", base: true, aka: ["popcorn maker", "popper", "popcorn machine"] },
  { id: "toaster", name: "Toaster", e: "🍞", pace: 0.25, station: "counter", base: true, aka: ["toaster"] },
  { id: "fridge", name: "Fridge", e: "🧊", shelf: true, station: "fridge", base: true, aka: ["fridge", "refrigerator", "cooler"] },
  { id: "soak", name: "Soaking bowl", e: "🫗", shelf: true, station: "counter", base: true, aka: ["soaking bowl", "basin", "water bowl", "cold water"] },
  { id: "dehydrator", name: "Dehydrator", e: "🌡️", shelf: true, station: "pantry", base: true, aka: ["dehydrator", "dryer", "food dryer"] },
  { id: "sunrack", name: "Sun-drying rack", e: "☀️", shelf: true, station: "farm", base: false, aka: ["sun rack", "drying rack", "sun drying rack"] },
  { id: "smoker", name: "Smoker", e: "🌫️", shelf: true, station: "grill", base: false, aka: ["smoker", "smokehouse"] },
  { id: "mortar", name: "Mortar and pestle", e: "🥣", instant: true, station: "counter", base: true, aka: ["mortar", "pestle", "mortar and pestle", "sil batta", "khal"] },
  { id: "churn", name: "Butter churn", e: "🧈", pace: 1, station: "counter", base: true, aka: ["churn", "butter churn", "shaking jar", "madhani"] },
  { id: "juicer", name: "Juicer", e: "🍹", instant: true, station: "counter", base: true, aka: ["juicer", "press", "squeezer"] },
  { id: "bed", name: "Garden bed", e: "🌱", shelf: true, station: "farm", base: false, aka: ["bed", "beds", "garden bed", "garden", "field", "plot"] },
  { id: "greenhouse", name: "Greenhouse", e: "🏡", shelf: true, station: "farm", base: false, as: "bed", aka: ["greenhouse", "polytunnel"] },
  { id: "compost", name: "Compost heap", e: "♻️", shelf: true, station: "farm", base: false, aka: ["compost heap", "compost bin", "heap"] },
  { id: "sprout-jar", name: "Sprouting jar", e: "🫙", shelf: true, station: "pantry", base: false, aka: ["sprouting jar", "sprout jar", "sprouter"] },
];
export const TOOL = Object.fromEntries(TOOLS.map((t) => [t.id, t]));
export const STATIONS = [
  { id: "stove", name: "Stove", tools: ["pot", "pan", "steamer", "pressure"] },
  { id: "oven", name: "Oven", tools: ["oven"] },
  { id: "grill", name: "Grill", tools: ["grill", "smoker"] },
  { id: "counter", name: "Counter", tools: ["bowl", "blender", "mill", "mortar", "juicer", "kettle", "toaster", "popper", "airfryer", "churn", "soak", "warm"] },
  { id: "fridge", name: "Fridge and freezer", tools: ["fridge", "freezer"] },
  { id: "pantry", name: "Pantry shelf", tools: ["jar", "sprout-jar", "dehydrator"] },
  { id: "farm", name: "Farm", tools: ["bed", "greenhouse", "compost", "sunrack"] },
];
export const HEAT = { low: 0.5, med: 1, high: 1.5 };   // how fast heat moves a pot along, in this game
const heated = (toolId) => !!TOOL[toolId]?.heat;

// outcome: { make: [[id, n]], back?, label, note?, q?: [sourceId, quoteKey], secret?, burnt?, w? }
// stages: [[game minutes, outcome]]; the last stage reached when you take it off wins.
// w (window kind) is inferred by windows(): back -> under, burnt/fail item -> over (fail if nothing good came before).
const back = (label, extra = {}) => ({ back: true, label, ...extra });
const burnt = { make: [["x:burnt", 1]], label: "Burnt. Into the compost.", burnt: true };
const spoil = (label, q, extra = {}) => ({ make: [["x:spoiled", 1]], label, q, ...extra });
const FAIL_ITEMS = new Set(["x:burnt", "x:spoiled", "x:scorched", "x:curds", "x:dry-kernels"]);
export const TOPPINGS = ["strawberries", "blueberries", "mango", "pomegranate"];

export function buildRecipes(D) {
  // portions of cooked food from 1 dry portion: USDA's buy ratio, else the two records' energy (same 100 g basis)
  const swell = (k, dry) => {
    const f = D.food(k);
    const ratio = f?.buy?.ratio || (dry && D.food(dry)?.n?.energy && f?.n?.energy ? f.n.energy / D.food(dry).n.energy : 1);
    return Math.max(1, Math.round(1 / ratio));
  };
  const kraut = parseRange(D.quote("nchfp-kraut", "time"));                          // [3, 4] weeks
  const vin = parseRange(D.quote("ferment-slides", "weeks"));                        // [3, 4] weeks
  const yog = parseRange(D.quote("nchfp-yogurt", "incubate"));                        // [4, 7] hours
  const kb = D.quote("bbb-kidney", "soak-boil");
  const kSoak = numBefore(kb, "hours"), kBoil = numBefore(kb, "minutes");           // 5 hours, 30 minutes
  const thawDay = numBefore(D.quote("msu-thaw", "fridge-time"), "hours") || 24;      // "one day (24 hours)"
  const after = parseRange(D.quote("msu-thaw", "after"));                            // [1, 2] days
  const outMax = numBefore(D.quote("msu-thaw", "dont-out"), "hours");               // 2 hours
  const cold = parseRange(D.quote("msu-thaw", "cold-1lb"));                          // "1 pound: 1 hour" -> [1, 1]
  const marShort = parseRange(D.quote("ill-marinate", "short"));                     // [15, 30] minutes
  const marLong = numBefore(D.quote("ill-marinate", "long"), "hours");              // 24 hours
  const sproutSoak = parseRange(D.quote("unl-sprouts", "soak"));                     // [12, 16] hours
  const sproutDays = parseWords(D.quote("unl-sprouts", "days"));                     // [3, 6] days
  const apple = parseRange(D.quote("psu-apples", "time"));                           // [6, 12] hours
  const grape = parseRange(D.quote("nchfp-dry-fruit", "grapes"));                    // [12, 20] hours
  const butter = numBefore(D.quote("wdairy-butter", "whipped"), "minutes");         // 10
  const butterAll = numBefore(D.quote("wdairy-butter", "total").replace(/^.*Total/, ""), "minutes"); // 15
  const thawed = { "x:frozen-chicken": "x:chicken", "x:frozen-beef": "x:beef", "x:frozen-salmon": "x:salmon" };
  const shortName = (id) => D.item(id).name.split(",")[0].toLowerCase();

  const R = [
    // pot
    { id: "rice", tool: "pot", needs: ["rice-dry"], stages: [[0, back("Still hard. Keep it on.")], [15, { make: [["rice", swell("rice")]], label: "Cooked rice", secret: "swell", note: "swell:rice" }], [35, { make: [["rice", swell("rice")]], label: "Soft and sticky" }], [60, burnt]] },
    { id: "lentils", tool: "pot", needs: ["lentils-dry"], stages: [[0, back("Still hard.")], [25, { make: [["lentils", swell("lentils")]], label: "Cooked lentils", secret: "swell", note: "swell:lentils" }], [70, burnt]] },
    { id: "chana", tool: "pot", needs: ["chickpeas-dry"], stages: [[0, back("Still hard.")], [60, { make: [["chickpeas", swell("chickpeas")]], label: "Cooked chickpeas", note: "swell:chickpeas" }], [150, burnt]] },
    { id: "pasta", tool: "pot", needs: ["pasta-dry"], stages: [[0, back("Still hard.")], [9, { make: [["pasta", swell("pasta")]], label: "Pasta", note: "swell:pasta" }], [20, { make: [["pasta", swell("pasta")]], label: "Soft pasta" }], [45, burnt]] },
    { id: "boil-egg", tool: "pot", needs: ["egg"], stages: [[0, back("Runny inside: not firm yet.", { q: ["fsgov-temps", "eggs"] })], [10, { make: [["boiled-egg", 1]], label: "Hard-boiled egg", q: ["fsgov-temps", "eggs"] }], [25, { make: [["boiled-egg", 1]], label: "Overcooked and rubbery (in this game)", w: "over" }]] },
    { id: "potato", tool: "pot", needs: ["x:potato"], stages: [[0, back("Still hard.")], [20, { make: [["potato", 1]], label: "Boiled potato" }], [50, { make: [["potato", 1]], label: "Falling apart", w: "over" }]] },
    { id: "corn", tool: "pot", needs: ["x:corn"], stages: [[0, back("Still raw.")], [6, { make: [["corn", 1]], label: "Boiled corn" }]] },
    { id: "peas", tool: "pot", needs: ["x:peas"], stages: [[0, back("Still raw.")], [4, { make: [["peas", 1]], label: "Boiled peas" }]] },
    { id: "beans", tool: "pot", needs: ["x:green-beans"], stages: [[0, back("Still raw.")], [6, { make: [["green-beans", 1]], label: "Boiled green beans" }]] },
    { id: "broccoli", tool: "pot", needs: ["x:broccoli"], stages: [[0, back("Still raw.")], [5, { make: [["broccoli", 1]], label: "Boiled broccoli" }], [15, { make: [["broccoli", 1]], label: "Mushy broccoli", w: "over" }]] },
    { id: "beet", tool: "pot", needs: ["x:beet"], stages: [[0, back("Still hard.")], [30, { make: [["beetroot", 1]], label: "Boiled beetroot" }]] },
    { id: "wilt", tool: "pot", needs: ["spinach"], stages: [[0, back("Not wilted yet.")], [2, { make: [["spinach-cooked", 1]], label: "Wilted spinach" }]] },
    { id: "soup", tool: "pot", needs: ["tomato", "onion"], opt: ["garlic"], stages: [[0, back("Not soup yet.")], [20, { make: [["tomato-soup", 2]], label: "Tomato soup", note: "closest" }], [60, burnt]] },
    { id: "jam", tool: "pot", needs: ["strawberries", "sugar"], stages: [[0, back("Not set yet.")], [20, { make: [["jam", 2]], label: "Strawberry jam" }], [50, burnt]] },
    { id: "heat-milk", tool: "pot", needs: ["milk"], stages: [[0, back("Not hot enough yet.")], [12, { make: [["x:hot-milk", 1]], label: "Milk heated and held, as the yogurt method says", q: ["nchfp-yogurt", "heat"] }], [35, { make: [["x:scorched", 1]], label: "Scorched on the bottom", burnt: true }]] },
    // pot, round 3. Kidney beans: soak first, then a real boil for the time the FDA's Bad Bug Book gives.
    { id: "kidney", tool: "pot", needs: ["x:soaked-kidney"], real: ["bbb-kidney", "soak-boil"], minHeat: "med", lowLabel: "Low heat isn't a boil: kidney beans need a full boil", lowQ: ["bbb-kidney", "slow"],
      stages: [[0, back(`Not safe yet: boil for at least ${kBoil} minutes`, { q: ["bbb-kidney", "soak-boil"] })], [kBoil, { make: [["kidney-beans", swell("kidney-beans", "kidney-beans-dry")]], label: "Kidney beans, boiled long enough", secret: "kidney", q: ["bbb-kidney", "destroys"] }], [3 * kBoil, { make: [["kidney-beans", swell("kidney-beans", "kidney-beans-dry")]], label: "Soft and splitting (in this game)", w: "over" }], [5 * kBoil, burnt]] },
    { id: "kidney-dry", tool: "pot", needs: ["kidney-beans-dry"], lesson: true, real: ["bbb-kidney", "soak-boil"],
      stages: [[0, back(`Soak them first: at least ${kSoak} hours in water, then pour that water away`, { q: ["bbb-kidney", "soak-boil"], secret: "kidney-soak" })]] },
    { id: "black-beans", tool: "pot", needs: ["black-beans-dry"], stages: [[0, back("Still hard.")], [60, { make: [["black-beans", swell("black-beans", "black-beans-dry")]], label: "Cooked black beans (in this game, an hour)" }], [150, burnt]] },
    { id: "mung", tool: "pot", needs: ["mung-dry"], stages: [[0, back("Still hard.")], [30, { make: [["mung", swell("mung", "mung-dry")]], label: "Cooked mung beans" }], [80, burnt]] },
    { id: "mung-soaked", tool: "pot", needs: ["x:soaked-mung"], stages: [[0, back("Still firm.")], [15, { make: [["mung", swell("mung", "mung-dry")]], label: "Cooked mung beans (soaked first, so quicker in this game)" }], [60, burnt]] },
    { id: "brown-rice", tool: "pot", needs: ["brown-rice-dry"], stages: [[0, back("Still hard.")], [35, { make: [["brown-rice", swell("brown-rice")]], label: "Cooked brown rice", secret: "swell" }], [80, burnt]] },
    { id: "quinoa", tool: "pot", needs: ["quinoa-dry"], stages: [[0, back("Still crunchy.")], [15, { make: [["quinoa", swell("quinoa", "quinoa-dry")]], label: "Cooked quinoa" }], [45, burnt]] },
    { id: "millet", tool: "pot", needs: ["millet-dry"], stages: [[0, back("Still hard.")], [20, { make: [["millet", swell("millet", "millet-dry")]], label: "Cooked millet" }], [50, burnt]] },
    { id: "bulgur", tool: "pot", needs: ["bulgur-dry"], stages: [[0, back("Still hard.")], [12, { make: [["bulgur", swell("bulgur", "bulgur-dry")]], label: "Cooked bulgur" }], [40, burnt]] },
    { id: "couscous", tool: "pot", needs: ["couscous-dry"], stages: [[0, back("Still dry.")], [5, { make: [["couscous", swell("couscous", "couscous-dry")]], label: "Fluffy couscous" }], [30, burnt]] },
    { id: "pot-popcorn", tool: "pot", needs: ["x:kernels", "olive-oil"], stages: [[0, back("Warming: the drop of water inside isn't steam yet", { q: ["popcorn-board", "drop"] })], [3, { make: [["popcorn", 2]], label: "Popcorn, popped in a lidded pot (numbers: USDA's air-popped record)", secret: "pop", q: ["popcorn-board", "steam"] }], [8, burnt]] },
    { id: "porridge", tool: "pot", needs: ["oats", "milk"], stages: [[0, back("Still thin.")], [5, { dish: { name: "Porridge", e: "🥣", parts: ["oats", "milk"] }, label: "Porridge" }], [20, { dish: { name: "Porridge", e: "🥣", parts: ["oats", "milk"] }, label: "Thick and stuck to the pot (in this game)", w: "over" }]] },
    { id: "pot-sprouts", tool: "pot", needs: ["x:sprouts"], stages: [[0, back("Still raw.", { q: ["unl-sprouts", "risk"] })], [3, { make: [["x:sprouts", 1]], label: "Sprouts, cooked through (no USDA record in this game's table)", secret: "sprouts-cooked", q: ["unl-sprouts", "risk"] }]] },
    // pan
    { id: "scramble", tool: "pan", needs: ["egg"], opt: ["olive-oil"], stages: [[0, back("Still runny.", { q: ["fsgov-temps", "eggs"] })], [2, { make: [["scrambled-egg", 1]], label: "Scrambled egg", q: ["fsgov-temps", "eggs"] }], [8, { make: [["scrambled-egg", 1]], label: "Dry and brown (in this game)", w: "over" }], [15, burnt]] },
    { id: "burger", tool: "pan", needs: ["x:beef"], temp: { tau: 5, q: "ground", make: "beef-mince", pinkName: "Pink in the middle (what many call medium-rare)", doneName: "Browned all the way through", secret: "burger", pinkSecret: "pink-burger" } },
    { id: "salmon-pan", tool: "pan", needs: ["x:salmon"], temp: { tau: 6, q: "fish", make: "salmon", pinkName: "Still translucent in the middle", doneName: "Opaque, and it flakes with a fork", secret: "salmon" } },
    { id: "chicken-pan", tool: "pan", needs: ["x:chicken"], temp: { tau: 8, q: "poultry", make: "chicken-breast", pinkName: "Not cooked through", doneName: "Cooked through", secret: "chicken" } },
    { id: "ghee", tool: "pan", needs: ["butter"], stages: [[0, back("Still melting.")], [20, { make: [["ghee", 1]], label: "Ghee (USDA calls it butter oil)", secret: "ghee" }], [45, burnt]] },
    { id: "roti", tool: "pan", needs: ["x:roti-dough"], stages: [[0, back("Still raw.")], [2, { make: [["wholewheat-roti", 2]], label: "Whole-wheat roti" }], [6, burnt]] },
    { id: "thigh-pan", tool: "pan", needs: ["x:chicken-thigh"], temp: { tau: 9, q: "poultry", make: "chicken-thigh", pinkName: "Not cooked through", doneName: "Cooked through", secret: "chicken" } },
    { id: "lamb-pan", tool: "pan", needs: ["x:lamb"], temp: { tau: 5, q: "ground", make: "lamb-mince", pinkName: "Pink in places", doneName: "Browned all the way through", secret: "burger" } },
    { id: "cod-pan", tool: "pan", needs: ["x:cod"], temp: { tau: 5, q: "fish", make: "cod", pinkName: "Still translucent in the middle", doneName: "Opaque, and it flakes with a fork", secret: "salmon" } },
    { id: "marinated-pan", tool: "pan", needs: ["x:marinated-chicken"], temp: { tau: 8, q: "poultry", make: "chicken-breast", pinkName: "Not cooked through", doneName: "Marinated chicken, cooked through", secret: "marinade" } },
    { id: "lemon-salmon-pan", tool: "pan", needs: ["x:lemon-salmon"], temp: { tau: 6, q: "fish", make: "salmon", pinkName: "Still translucent in the middle", doneName: "Lemony salmon that flakes with a fork", secret: "salmon" } },
    { id: "okra", tool: "pan", needs: ["x:okra"], opt: ["olive-oil"], stages: [[0, back("Still raw.")], [8, { make: [["okra", 1]], label: "Pan-cooked okra" }], [20, burnt]] },
    { id: "aubergine", tool: "pan", needs: ["x:aubergine"], opt: ["olive-oil"], stages: [[0, back("Still firm.")], [10, { make: [["aubergine", 1]], label: "Soft, cooked aubergine" }], [25, burnt]] },
    { id: "pan-popcorn", tool: "pan", needs: ["x:kernels", "olive-oil"], stages: [[0, back("Warming: the drop of water inside isn't steam yet", { q: ["popcorn-board", "drop"] })], [3, { make: [["popcorn", 2]], label: "Popcorn (numbers: USDA's air-popped record)", secret: "pop", q: ["popcorn-board", "steam"] }], [7, burnt]] },
    // oven
    { id: "bake-sp", tool: "oven", needs: ["x:sweet-potato"], stages: [[0, back("Still hard.")], [45, { make: [["sweet-potato", 1]], label: "Baked sweet potato" }], [120, burnt]] },
    { id: "bread", tool: "oven", needs: ["x:risen-dough"], stages: [[0, back("Raw in the middle.")], [35, { make: [["wholewheat-bread", 4]], label: "A risen loaf", secret: "bread", q: ["bakeinfo-yeast", "dies"] }], [70, burnt]] },
    { id: "flat-bread", tool: "oven", needs: ["x:dough"], stages: [[0, back("Raw in the middle.")], [35, { make: [["wholewheat-bread", 3]], label: "A dense, flat loaf: the dough never rose", secret: "flat", q: ["bakeinfo-yeast", "rise"] }], [70, burnt]] },
    { id: "pizza", tool: "oven", needs: ["x:risen-dough", "tomato", "mozzarella"], stages: [[0, back("Raw in the middle.")], [15, { make: [["pizza", 3]], label: "Pizza", note: "closest" }], [35, burnt]] },
    { id: "pizza-ready", tool: "oven", needs: ["x:pizza-raw"], stages: [[0, back("Raw in the middle.")], [15, { make: [["pizza", 3]], label: "Pizza", note: "closest" }], [35, burnt]] },
    { id: "salmon-oven", tool: "oven", needs: ["x:salmon"], temp: { tau: 10, q: "fish", make: "salmon", pinkName: "Still translucent in the middle", doneName: "Opaque, and it flakes with a fork", secret: "salmon" } },
    { id: "chicken-oven", tool: "oven", needs: ["x:chicken"], temp: { tau: 14, q: "poultry", make: "chicken-breast", pinkName: "Not cooked through", doneName: "Roasted through", secret: "chicken" } },
    { id: "marinated-oven", tool: "oven", needs: ["x:marinated-chicken"], temp: { tau: 14, q: "poultry", make: "chicken-breast", pinkName: "Not cooked through", doneName: "Marinated chicken, roasted through", secret: "marinade" } },
    { id: "oven-chips", tool: "oven", needs: ["x:chips-raw"], stages: [[0, back("Pale and soft.")], [30, { make: [["fries", 1]], label: "Oven chips" }], [60, burnt]] },
    { id: "roast-cauli", tool: "oven", needs: ["x:cauliflower"], opt: ["olive-oil"], stages: [[0, back("Still raw.")], [25, { make: [["cauliflower", 1]], label: "Roasted cauliflower (numbers: USDA's cooked record)" }], [60, burnt]] },
    // grill (heat: the same game thermometer as the pan)
    { id: "burger-grill", tool: "grill", needs: ["x:beef"], temp: { tau: 4, q: "ground", make: "beef-mince", pinkName: "Pink in the middle (what many call medium-rare)", doneName: "Grilled all the way through", secret: "burger", pinkSecret: "pink-burger" } },
    { id: "chicken-grill", tool: "grill", needs: ["x:chicken"], temp: { tau: 7, q: "poultry", make: "chicken-breast", pinkName: "Not cooked through", doneName: "Grilled through", secret: "chicken" } },
    { id: "marinated-grill", tool: "grill", needs: ["x:marinated-chicken"], temp: { tau: 7, q: "poultry", make: "chicken-breast", pinkName: "Not cooked through", doneName: "Marinated chicken off the grill, cooked through", secret: "marinade" } },
    { id: "salmon-grill", tool: "grill", needs: ["x:salmon"], temp: { tau: 5, q: "fish", make: "salmon", pinkName: "Still translucent in the middle", doneName: "Grilled until it flakes", secret: "salmon" } },
    { id: "lamb-grill", tool: "grill", needs: ["x:lamb"], temp: { tau: 4, q: "ground", make: "lamb-mince", pinkName: "Pink in places", doneName: "Grilled all the way through", secret: "burger" } },
    { id: "corn-grill", tool: "grill", needs: ["x:corn"], stages: [[0, back("Still raw.")], [10, { make: [["corn", 1]], label: "Charred corn on the cob (numbers: USDA's cooked sweetcorn)" }], [25, burnt]] },
    // steamer
    { id: "steam-broccoli", tool: "steamer", needs: ["x:broccoli"], stages: [[0, back("Still raw.")], [5, { make: [["broccoli", 1]], label: "Steamed broccoli, still green" }], [15, { make: [["broccoli", 1]], label: "Grey and soft (in this game)", w: "over" }]] },
    { id: "steam-beans", tool: "steamer", needs: ["x:green-beans"], stages: [[0, back("Still raw.")], [6, { make: [["green-beans", 1]], label: "Steamed green beans" }], [18, { make: [["green-beans", 1]], label: "Limp (in this game)", w: "over" }]] },
    { id: "steam-peas", tool: "steamer", needs: ["x:peas"], stages: [[0, back("Still raw.")], [4, { make: [["peas", 1]], label: "Steamed peas" }], [15, { make: [["peas", 1]], label: "Wrinkled (in this game)", w: "over" }]] },
    { id: "steam-cauli", tool: "steamer", needs: ["x:cauliflower"], stages: [[0, back("Still raw.")], [8, { make: [["cauliflower", 1]], label: "Steamed cauliflower" }], [25, { make: [["cauliflower", 1]], label: "Waterlogged (in this game)", w: "over" }]] },
    { id: "steam-potato", tool: "steamer", needs: ["x:potato"], stages: [[0, back("Still hard.")], [20, { make: [["potato", 1]], label: "Steamed potato (numbers: USDA's boiled record)" }], [50, { make: [["potato", 1]], label: "Falling apart", w: "over" }]] },
    { id: "steam-cod", tool: "steamer", needs: ["x:cod"], temp: { tau: 6, q: "fish", make: "cod", pinkName: "Still translucent in the middle", doneName: "Steamed until it flakes", secret: "salmon" } },
    // pressure cooker: hotter than a boil, so faster (the game's times are a third or less of the pot's; the reason is sourced)
    { id: "pc-rice", tool: "pressure", needs: ["rice-dry"], real: ["psu-pressure", "psi"], stages: [[0, back("Still hard.")], [5, { make: [["rice", swell("rice")]], label: "Pressure-cooked rice", secret: "pressure", q: ["psu-pressure", "hotter"] }], [20, { make: [["rice", swell("rice")]], label: "Mushy (in this game)", w: "over" }]] },
    { id: "pc-chana", tool: "pressure", needs: ["chickpeas-dry"], real: ["psu-pressure", "psi"], stages: [[0, back("Still hard.")], [30, { make: [["chickpeas", swell("chickpeas")]], label: "Pressure-cooked chickpeas", secret: "pressure", q: ["psu-pressure", "hotter"] }], [70, { make: [["chickpeas", swell("chickpeas")]], label: "Mushy (in this game)", w: "over" }]] },
    { id: "pc-lentils", tool: "pressure", needs: ["lentils-dry"], real: ["psu-pressure", "psi"], stages: [[0, back("Still hard.")], [8, { make: [["lentils", swell("lentils")]], label: "Pressure-cooked dal", secret: "pressure", q: ["psu-pressure", "hotter"] }], [25, { make: [["lentils", swell("lentils")]], label: "Very soft dal (in this game)", w: "over" }]] },
    { id: "pc-black-beans", tool: "pressure", needs: ["black-beans-dry"], real: ["psu-pressure", "psi"], stages: [[0, back("Still hard.")], [25, { make: [["black-beans", swell("black-beans", "black-beans-dry")]], label: "Pressure-cooked black beans", secret: "pressure", q: ["psu-pressure", "hotter"] }], [60, { make: [["black-beans", swell("black-beans", "black-beans-dry")]], label: "Mushy (in this game)", w: "over" }]] },
    { id: "pc-potato", tool: "pressure", needs: ["x:potato"], stages: [[0, back("Still hard.")], [8, { make: [["potato", 1]], label: "Pressure-cooked potato" }], [20, { make: [["potato", 1]], label: "Falling apart", w: "over" }]] },
    // kettle
    { id: "tea", tool: "kettle", needs: ["x:tea"], stages: [[0, back("The water isn't hot yet.")], [4, { make: [["tea", 2]], label: "A pot of tea" }], [12, { make: [["tea", 2]], label: "Stewed and strong (in this game)", w: "over" }]] },
    { id: "coffee", tool: "kettle", needs: ["x:coffee-grounds"], stages: [[0, back("The water isn't hot yet.")], [4, { make: [["coffee", 2]], label: "Brewed coffee" }], [12, { make: [["coffee", 2]], label: "Bitter (in this game)", w: "over" }]] },
    // air fryer: a small oven with a strong fan (game times)
    { id: "af-chips", tool: "airfryer", needs: ["x:chips-raw"], stages: [[0, back("Pale and soft.")], [15, { make: [["fries", 1]], label: "Crisp chips from the air fryer", secret: "air-crisp", q: ["ill-dry", "fan"] }], [30, burnt]] },
    { id: "af-potato", tool: "airfryer", needs: ["x:potato"], lesson: true, stages: [[0, back("Cut it and toss it in a little oil first (in this game, dry potato turns leathery)", { secret: "air-oil" })]] },
    { id: "af-chickpeas", tool: "airfryer", needs: ["chickpeas"], opt: ["olive-oil"], stages: [[0, back("Still soft.")], [12, { make: [["chickpeas", 1]], label: "Crunchy chickpeas (numbers: USDA's cooked chickpeas)" }], [25, burnt]] },
    { id: "af-chicken", tool: "airfryer", needs: ["x:chicken"], temp: { tau: 9, q: "poultry", make: "chicken-breast", pinkName: "Not cooked through", doneName: "Crisp outside, cooked through", secret: "chicken" } },
    { id: "af-salmon", tool: "airfryer", needs: ["x:salmon"], temp: { tau: 6, q: "fish", make: "salmon", pinkName: "Still translucent in the middle", doneName: "Flakes with a fork", secret: "salmon" } },
    // popcorn maker (hot air)
    { id: "popcorn", tool: "popper", needs: ["x:kernels"], real: ["popcorn-board", "steam"], stages: [[0, back("Warming: the drop of water inside isn't steam yet", { q: ["popcorn-board", "drop"] })], [2, { make: [["popcorn", 2]], label: "Popcorn: steam burst the hulls", secret: "pop", q: ["popcorn-board", "burst"] }], [6, { make: [["popcorn", 2]], label: "A few scorched pieces (in this game)", w: "over" }]] },
    { id: "old-maids", tool: "popper", needs: ["x:dry-kernels"], lesson: true, stages: [[0, back("Warming.")], [3, { make: [["x:dry-kernels", 1]], label: "Old maids: too dry to pop", secret: "old-maids", q: ["popcorn-board", "moisture"] }]] },
    // toaster
    { id: "toast", tool: "toaster", needs: ["wholewheat-bread"], stages: [[0, back("Still soft.")], [2, { make: [["wholewheat-bread", 1]], label: "Toast (numbers: USDA's bread record)" }], [5, burnt]] },
    { id: "toast-white", tool: "toaster", needs: ["white-bread"], stages: [[0, back("Still soft.")], [2, { make: [["white-bread", 1]], label: "Toast (numbers: USDA's bread record)" }], [5, burnt]] },
    // blender, mill, bowl, mortar, juicer (instant)
    { id: "tahini", tool: "blender", needs: ["sesame"], now: { make: [["tahini", 1]], label: "Tahini (sesame butter)" } },
    { id: "pb", tool: "blender", needs: ["peanuts"], now: { make: [["peanut-butter", 1]], label: "Peanut butter" } },
    { id: "hummus", tool: "blender", needs: ["chickpeas", "tahini"], opt: ["lemon-juice", "garlic", "olive-oil"], now: { make: [["hummus", "all"]], label: "Hummus", note: "closest" } },
    { id: "softserve", tool: "blender", needs: ["x:frozen-banana"], now: { dish: { name: "Banana soft-serve", e: "🍦", parts: ["banana"] }, label: "Banana soft-serve: it's only banana", secret: "softserve" } },
    { id: "nicecream", tool: "blender", needs: ["x:frozen-mango"], now: { dish: { name: "Mango nice-cream", e: "🍨", parts: ["mango"] }, label: "Mango nice-cream: it's only frozen mango", secret: "softserve" } },
    { id: "berry-froyo", tool: "blender", needs: ["x:frozen-berries", "yogurt"], now: { dish: { name: "Strawberry frozen yogurt", e: "🍨", parts: ["strawberries", "yogurt"] }, label: "Strawberry frozen yogurt, blended", secret: "froyo" } },
    { id: "smoothie", tool: "blender", needs: ["banana", "yogurt"], opt: ["strawberries", "blueberries", "mango", "oats"], now: { dish: { name: "Smoothie", e: "🥤", parts: ["banana", "yogurt"] }, label: "A smoothie" } },
    { id: "lassi", tool: "blender", needs: ["mango", "yogurt"], now: { dish: { name: "Mango lassi", e: "🥭", parts: ["mango", "yogurt"] }, label: "Mango lassi" } },
    { id: "flour", tool: "mill", needs: ["x:wheat"], now: { make: [["x:flour", 1]], label: "Whole-wheat flour", q: ["ifst-gluten", "water"] } },
    { id: "besan", tool: "mill", needs: ["chickpeas-dry"], now: { make: [["x:besan", 1]], label: "Chickpea flour (besan)" } },
    { id: "dough", tool: "bowl", needs: ["x:flour", "x:yeast"], now: { make: [["x:dough", 1]], label: "Kneaded dough", q: ["ifst-gluten", "kneading"] } },
    { id: "roti-dough", tool: "bowl", needs: ["x:flour"], now: { make: [["x:roti-dough", 1]], label: "Roti dough (flour and water)" } },
    { id: "butter", tool: "bowl", needs: ["cream"], now: { make: [["butter", 1]], label: "Whisked until it turned to butter (in this game)" } },
    { id: "cool-milk", tool: "bowl", needs: ["x:hot-milk"], now: { make: [["x:cool-milk", 1]], label: "Cooled in a bowl of cold water", q: ["nchfp-yogurt", "cool"] } },
    { id: "chips-cut", tool: "bowl", needs: ["x:potato", "olive-oil"], now: { make: [["x:chips-raw", 1]], label: "Cut and tossed in a little oil" } },
    { id: "marinade-mix", tool: "bowl", needs: ["x:ginger-garlic-paste", "yogurt"], now: { make: [["x:tandoori-marinade", 1]], label: "A yogurt, ginger and garlic marinade" } },
    { id: "gg-paste", tool: "mortar", needs: ["ginger", "garlic"], now: { make: [["x:ginger-garlic-paste", 1]], label: "Ginger-garlic paste, pounded" } },
    { id: "mortar-tahini", tool: "mortar", needs: ["sesame"], now: { make: [["tahini", 1]], label: "Tahini, ground by hand" } },
    { id: "oj", tool: "juicer", needs: ["orange"], now: { make: [["orange-juice", 1]], label: "Orange juice (the fibre stays behind)" } },
    { id: "lemon", tool: "juicer", needs: ["x:lemon"], now: { make: [["lemon-juice", 1]], label: "Lemon juice" } },
    // churn (busy): cream -> whipped cream -> butter and buttermilk
    { id: "churn", tool: "churn", needs: ["cream"], real: ["wdairy-butter", "total"], stages: [[0, back("Still sloshing cream.")], [butter, { make: [["x:whipped-cream", 1]], label: "Whipped cream: keep going", q: ["wdairy-butter", "whipped"], w: "under" }], [butterAll, { make: [["butter", 1], ["x:buttermilk", 1]], label: "Butter, and buttermilk poured off", secret: "churn", q: ["wdairy-butter", "separate"] }]] },
    { id: "churn-whipped", tool: "churn", needs: ["x:whipped-cream"], stages: [[0, back("Still soft.")], [butterAll - butter, { make: [["butter", 1], ["x:buttermilk", 1]], label: "Butter, and buttermilk poured off", secret: "churn", q: ["wdairy-butter", "separate"] }]] },
    // warm spot (shelf): proving, culturing, and the counter (where thawing and marinating go wrong)
    { id: "yogurt", tool: "warm", needs: ["x:cool-milk", "x:starter"], real: ["nchfp-yogurt", "incubate"], stages: [[0, back("Still liquid.")], [yog[0] * HOUR, { make: [["yogurt", 2]], label: "Set yogurt", secret: "yogurt", q: ["nchfp-yogurt", "incubate"] }], [(yog[1] + 3) * HOUR, { make: [["yogurt", 2]], label: "Tart yogurt, whey separating", q: ["nchfp-yogurt", "overset"], w: "over" }]] },
    { id: "yogurt-cultured", tool: "warm", needs: ["x:culturing-milk"], real: ["nchfp-yogurt", "incubate"], stages: [[0, back("Still liquid.")], [yog[0] * HOUR, { make: [["yogurt", 2]], label: "Set yogurt", secret: "yogurt", q: ["nchfp-yogurt", "incubate"] }], [(yog[1] + 3) * HOUR, { make: [["yogurt", 2]], label: "Tart yogurt, whey separating", q: ["nchfp-yogurt", "overset"], w: "over" }]] },
    { id: "hot-culture", tool: "warm", needs: ["x:hot-milk", "x:starter"], lesson: true, stages: [[0, { make: [["x:spoiled", 1]], label: "The milk was too hot: the culture died", secret: "too-hot", q: ["nchfp-yogurt", "too-hot"] }]] },
    { id: "curds", tool: "warm", needs: ["milk", "x:starter"], lesson: true, stages: [[0, back("Still liquid.")], [yog[0] * HOUR, { make: [["x:curds", 1]], label: "Thin curds and whey: the milk wasn't heated first", secret: "curds", q: ["nchfp-yogurt", "heat-why"] }]] },
    { id: "rise", tool: "warm", needs: ["x:dough"], stages: [[0, back("Not risen yet.")], [HOUR, { make: [["x:risen-dough", 1]], label: "Risen dough", q: ["bakeinfo-yeast", "rise"] }], [5 * HOUR, { make: [["x:dough", 1]], label: "Over-risen and collapsed (in this game)", w: "over" }]] },
    ...Object.keys(thawed).map((f) => ({ id: "counter-thaw-" + f.slice(9), tool: "warm", needs: [f], lesson: true, real: ["msu-thaw", "dont-counter"], stages: [[0, back("Still frozen.")], [outMax * HOUR, spoil("Thawed on the counter: the outside sat in the Danger Zone", ["ill-thaw", "counter"], { secret: "counter-thaw" })]] })),
    { id: "counter-marinade", tool: "warm", needs: ["x:chicken", "yogurt"], lesson: true, stages: [[0, back("Just mixed.")], [outMax * HOUR, spoil("Marinated on the counter: raw meat marinates in the fridge", ["ill-marinate", "fridge"], { secret: "counter-marinade" })]] },
    // fridge (shelf): thaw, marinate, set, strain, chill
    ...Object.entries(thawed).map(([f, to]) => ({ id: "fridge-thaw-" + f.slice(9), tool: "fridge", needs: [f], real: ["msu-thaw", "fridge-time"], stages: [[0, back("Still frozen in the middle.")], [thawDay * HOUR, { make: [[to, 1]], label: `Thawed in the fridge: ${shortName(to)}, still cold`, secret: "thaw-fridge", q: ["msu-thaw", "fridge-time"] }], [thawDay * HOUR + after[1] * DAY, spoil("Kept too long after thawing", ["msu-thaw", "after"], { w: "over" })]] })),
    { id: "marinate", tool: "fridge", needs: ["x:chicken", "yogurt"], opt: ["x:ginger-garlic-paste", "lemon-juice"], real: ["ill-marinate", "long"], stages: [[0, back("Barely flavoured yet.", { q: ["ill-marinate", "long"] })], [2 * HOUR, { make: [["x:marinated-chicken", 1]], label: "Marinated in the fridge", secret: "marinade", q: ["ill-marinate", "fridge"] }], [marLong * HOUR, { make: [["x:marinated-chicken", 1]], label: "Very soft on the outside (in this game)", w: "over" }]] },
    { id: "marinate-tandoori", tool: "fridge", needs: ["x:chicken", "x:tandoori-marinade"], real: ["ill-marinate", "long"], stages: [[0, back("Barely flavoured yet.", { q: ["ill-marinate", "long"] })], [2 * HOUR, { make: [["x:marinated-chicken", 1]], label: "Marinated in the fridge", secret: "marinade", q: ["ill-marinate", "fridge"] }], [marLong * HOUR, { make: [["x:marinated-chicken", 1]], label: "Very soft on the outside (in this game)", w: "over" }]] },
    { id: "marinate-salmon", tool: "fridge", needs: ["x:salmon", "lemon-juice"], real: ["ill-marinate", "short"], stages: [[0, back("Barely flavoured yet.", { q: ["ill-marinate", "short"] })], [marShort[0], { make: [["x:lemon-salmon", 1]], label: "Marinated briefly, as tender fish should be", secret: "marinade-short", q: ["ill-marinate", "short"] }], [marShort[1] * 4, { make: [["x:lemon-salmon", 1]], label: "Mushy at the edges: acid works fast on fish (in this game)", w: "over" }]] },
    { id: "overnight-oats", tool: "fridge", needs: ["oats", "milk"], opt: ["chia", "strawberries", "blueberries", "banana"], stages: [[0, back("Still crunchy.")], [8 * HOUR, { dish: { name: "Overnight oats", e: "🥣", parts: ["oats", "milk"] }, label: "Overnight oats (in this game, eight hours)" }]] },
    { id: "chia-pudding", tool: "fridge", needs: ["chia", "milk"], stages: [[0, back("Still runny.")], [2 * HOUR, { dish: { name: "Chia pudding", e: "🍮", parts: ["chia", "milk"] }, label: "Chia pudding (in this game, two hours)" }]] },
    { id: "strain", tool: "fridge", needs: ["yogurt"], real: ["nchfp-yogurt", "strain"], stages: [[0, back("Whey still dripping.", { q: ["nchfp-yogurt", "strain"] })], [8 * HOUR, { make: [["greek-yogurt", 1]], label: "Strained overnight: thick yogurt (numbers: USDA's nonfat Greek yogurt, closest)", secret: "strain", q: ["nchfp-yogurt", "strain"] }]] },
    { id: "quick-pickle", tool: "fridge", needs: ["cucumber", "x:vinegar"], stages: [[0, back("Just poured.")], [DAY, { make: [["x:pickles", 1]], label: "Quick pickles (in this game, a day)" }]] },
    // soaking bowl (shelf): soak pulses; thaw in cold water
    { id: "soak-kidney", tool: "soak", needs: ["kidney-beans-dry", "water"], real: ["bbb-kidney", "soak-boil"], stages: [[0, back("Soaking.", { q: ["bbb-kidney", "soak-boil"] })], [kSoak * HOUR, { make: [["x:soaked-kidney", 1]], label: `Soaked for ${kSoak} hours: now pour the water away`, secret: "kidney-soak", q: ["bbb-kidney", "soak-boil"] }], [3 * DAY, spoil("Left soaking for days: sour and spoiled (in this game)", null, { w: "over" })]] },
    { id: "soak-mung", tool: "soak", needs: ["mung-dry", "water"], real: ["unl-sprouts", "soak"], stages: [[0, back("Soaking.")], [sproutSoak[0] * HOUR, { make: [["x:soaked-mung", 1]], label: "Soaked mung beans", q: ["unl-sprouts", "soak"] }], [3 * DAY, spoil("Left in water too long", ["unl-sprouts", "spoil"], { w: "over" })]] },
    ...Object.entries(thawed).map(([f, to]) => ({ id: "water-thaw-" + f.slice(9), tool: "soak", needs: [f, "water"], real: ["msu-thaw", "cold-1lb"], stages: [[0, back("Still frozen.", { q: ["msu-thaw", "cold-water"] })], [cold[1] * HOUR, { make: [[to, 1]], label: `Thawed in cold water (changed every half hour): ${shortName(to)}. Cook it now.`, secret: "thaw-water", q: ["msu-thaw", "cook-now"] }], [cold[1] * HOUR + outMax * HOUR, spoil("Thawed, then left sitting out", ["msu-thaw", "cook-now"], { w: "over" })]] })),
    // jar (shelf). lid: "closed" | "open"; `saltFirst` = salt must be in from the start
    { id: "kraut", tool: "jar", needs: ["cabbage", "x:salt"], lid: "closed", saltFirst: true, real: ["nchfp-kraut", "time"], stages: [[0, back("Just packed.")], [3 * DAY, back("Bubbling: fermentation has started.", { q: ["ferment-slides", "bubbles"] })], [kraut[0] * WEEK, { make: [["x:kraut", 1]], label: "Sauerkraut", secret: "salt-first", q: ["nchfp-kraut", "time"] }]] },
    { id: "kraut-packed", tool: "jar", needs: ["x:salted-cabbage"], lid: "closed", real: ["nchfp-kraut", "time"], stages: [[0, back("Just packed.")], [3 * DAY, back("Bubbling: fermentation has started.", { q: ["ferment-slides", "bubbles"] })], [kraut[0] * WEEK, { make: [["x:kraut", 1]], label: "Sauerkraut", secret: "salt-first", q: ["nchfp-kraut", "time"] }]] },
    { id: "no-salt", tool: "jar", needs: ["cabbage"], lid: "closed", lesson: true, real: ["nchfp-kraut", "time"], stages: [[0, back("Just packed.")], [WEEK, { make: [["x:spoiled", 1]], label: "No brine formed: soft and spoiled", secret: "no-salt", q: ["ferment-slides", "brine"] }]] },
    { id: "jar-pickles", tool: "jar", needs: ["cucumber", "x:salt"], lid: "closed", saltFirst: true, stages: [[0, back("Just packed.")], [3 * DAY, back("Bubbling: fermentation has started.", { q: ["ferment-slides", "bubbles"] })], [WEEK, { make: [["x:pickles", 1]], label: "Fermented pickles (in this game, a week)", q: ["ferment-slides", "lab"] }]] },
    ...["sugar", "honey", "strawberries", "mango", "banana", "grapes", "apple", "x:sweet-water"].map((s) => ({ id: "wash-" + s.replace("x:", ""), tool: "jar", needs: s === "x:sweet-water" ? [s, "x:yeast"] : [s, "x:yeast"], lid: "closed", stages: [[0, back("Just mixed.")], [3 * DAY, { make: [["x:wash", 1]], label: "Bubbly: the yeast made alcohol (not kept)", secret: "wash", q: ["bakeinfo-yeast", "partial"] }]] })),
    { id: "vinegar", tool: "jar", needs: ["x:wash"], lid: "open", real: ["ferment-slides", "weeks"], stages: [[0, back("Still alcohol.")], [vin[0] * WEEK, { make: [["x:vinegar", 1]], label: "Vinegar", secret: "vinegar", q: ["ferment-slides", "weeks"] }]] },
    // sprouting jar (shelf)
    { id: "sprouts", tool: "sprout-jar", needs: ["mung-dry"], opt: ["water"], real: ["unl-sprouts", "days"], stages: [[0, back("Soaking.", { q: ["unl-sprouts", "soak"] })], [sproutSoak[1] * HOUR, back("Soaked, drained and rinsed: sprouting now", { q: ["unl-sprouts", "rinse"] })], [sproutDays[0] * DAY, { make: [["x:sprouts", 2]], label: "Sprouts, rinsed two to four times a day. Cook them before eating.", secret: "sprouts", q: ["unl-sprouts", "risk"] }], [(sproutDays[1] + 2) * DAY, spoil("Left too long in a damp jar", ["unl-sprouts", "spoil"], { w: "over" })]] },
    { id: "sprouts-soaked", tool: "sprout-jar", needs: ["x:soaked-mung"], real: ["unl-sprouts", "days"], stages: [[0, back("Rinsed: sprouting now", { q: ["unl-sprouts", "rinse"] })], [sproutDays[0] * DAY, { make: [["x:sprouts", 2]], label: "Sprouts, rinsed two to four times a day. Cook them before eating.", secret: "sprouts", q: ["unl-sprouts", "risk"] }], [(sproutDays[1] + 2) * DAY, spoil("Left too long in a damp jar", ["unl-sprouts", "spoil"], { w: "over" })]] },
    // dehydrator and sun rack (shelf)
    { id: "dry-apple", tool: "dehydrator", needs: ["apple"], real: ["psu-apples", "time"], stages: [[0, back("Still moist.", { q: ["psu-apples", "temp"] })], [apple[0] * HOUR, { make: [["x:dried-apple", 1]], label: "Dried apple rings", secret: "dry", q: ["psu-apples", "time"] }], [apple[1] * 3 * HOUR, { make: [["x:dried-apple", 1]], label: "Brittle (in this game)", w: "over" }]] },
    { id: "raisins", tool: "dehydrator", needs: ["grapes"], real: ["nchfp-dry-fruit", "grapes"], stages: [[0, back("Still juicy.")], [grape[0] * HOUR, { make: [["raisins", 1]], label: "Raisins: grapes with the water dried out", secret: "dry", q: ["nchfp-dry-fruit", "grapes"] }], [grape[1] * 3 * HOUR, { make: [["raisins", 1]], label: "Hard as gravel (in this game)", w: "over" }]] },
    { id: "dry-mango", tool: "dehydrator", needs: ["mango"], stages: [[0, back("Still moist.")], [10 * HOUR, { make: [["x:dried-mango", 1]], label: "Dried mango (in this game, ten hours)" }], [36 * HOUR, { make: [["x:dried-mango", 1]], label: "Brittle (in this game)", w: "over" }]] },
    { id: "dry-tomato", tool: "dehydrator", needs: ["tomato"], stages: [[0, back("Still moist.")], [10 * HOUR, { make: [["x:dried-tomato", 1]], label: "Dried tomatoes (in this game, ten hours)" }], [36 * HOUR, { make: [["x:dried-tomato", 1]], label: "Brittle (in this game)", w: "over" }]] },
    { id: "sun-raisins", tool: "sunrack", needs: ["grapes"], real: ["psu-apples", "sun"], stages: [[0, back("Still juicy.")], [3 * DAY, { make: [["raisins", 1]], label: "Sun-dried raisins (in this game, three sunny days)", secret: "sun-dry", q: ["ill-dry", "sun"] }], [3 * WEEK, spoil("Left out for weeks (in this game)", null, { w: "over" })]] },
    { id: "sun-apple", tool: "sunrack", needs: ["apple"], real: ["psu-apples", "sun"], stages: [[0, back("Still moist.")], [2 * DAY, { make: [["x:dried-apple", 1]], label: "Sun-dried apple (in this game, two sunny days)", secret: "sun-dry", q: ["ill-dry", "sun"] }], [3 * WEEK, spoil("Left out for weeks (in this game)", null, { w: "over" })]] },
    { id: "sun-tomato", tool: "sunrack", needs: ["tomato"], lesson: true, stages: [[0, back("Not this one: sun drying suits fruit, not vegetables", { q: ["ill-dry", "sun"], secret: "sun-veg" })]] },
    // smoker (shelf; holds its own low heat, so it uses the medium curve, slowly)
    { id: "smoke-salmon", tool: "smoker", needs: ["x:salmon"], fixedHeat: "med", temp: { tau: 40, q: "fish", make: "salmon", pinkName: "Still translucent in the middle", doneName: "Hot-smoked salmon that flakes (numbers: USDA's cooked salmon)", secret: "smoke" } },
    { id: "smoke-chicken", tool: "smoker", needs: ["x:chicken"], fixedHeat: "med", temp: { tau: 60, q: "poultry", make: "chicken-breast", pinkName: "Not cooked through", doneName: "Smoked chicken, cooked through", secret: "smoke" } },
    // freezer (shelf)
    { id: "freeze-banana", tool: "freezer", needs: ["banana"], stages: [[0, back("Not frozen yet.")], [3 * HOUR, { make: [["x:frozen-banana", 1]], label: "Frozen banana (in this game, three hours)" }]] },
    { id: "freeze-mango", tool: "freezer", needs: ["mango"], stages: [[0, back("Not frozen yet.")], [3 * HOUR, { make: [["x:frozen-mango", 1]], label: "Frozen mango (in this game, three hours)" }]] },
    { id: "freeze-berries", tool: "freezer", needs: ["strawberries"], stages: [[0, back("Not frozen yet.")], [3 * HOUR, { make: [["x:frozen-berries", 1]], label: "Frozen strawberries (in this game, three hours)" }]] },
    { id: "ice-cream", tool: "freezer", needs: ["cream", "milk", "sugar"], stages: [[0, back("Still liquid.")], [4 * HOUR, { make: [["ice-cream", 3]], label: "Vanilla-style ice cream", note: "closest" }]] },
    { id: "froyo", tool: "freezer", needs: ["yogurt", "strawberries"], stages: [[0, back("Not frozen yet.")], [3 * HOUR, { dish: { name: "Frozen yogurt", e: "🍨", parts: ["yogurt", "strawberries"] }, label: "Frozen yogurt" }]] },
    { id: "lassi-pops", tool: "freezer", needs: ["yogurt", "mango"], stages: [[0, back("Not frozen yet.")], [4 * HOUR, { dish: { name: "Mango yogurt ice pops", e: "🍡", parts: ["yogurt", "mango"] }, label: "Mango yogurt ice pops", secret: "softserve" }]] },
    { id: "ice", tool: "freezer", needs: ["water"], stages: [[0, back("Still water.")], [3 * HOUR, { make: [["x:ice", 1]], label: "Ice (in this game, three hours)" }]] },
    // compost heap (shelf): fails go back to the soil (game time)
    ...[...FAIL_ITEMS].map((f) => ({ id: "compost-" + f.slice(2), tool: "compost", needs: [f], stages: [[0, back("Just added to the heap.")], [8 * WEEK, { make: [["x:compost", 1]], label: "Compost for a bed (in this game, eight weeks)" }]] })),
    // garden beds (the greenhouse uses these too): days to maturity from Iowa State's guide
    ...CROPS.map((c) => {
      const d = parseRange(D.quote("isu-harvest", c.q));
      return { id: "grow-" + c.id, tool: "bed", farm: true, needs: ["seed:" + c.id], opt: ["water", "x:compost"], real: ["isu-harvest", c.q],
        stages: [[0, back("Growing. Keep the soil wet.")], [d[0] * DAY, { make: [[c.gives, 1]], label: `Ready to pick: ${cropName(c.id).toLowerCase()}`, q: ["isu-harvest", c.q] }], [(d[1] + 21) * DAY, spoil("Past its best: left too long in the bed (in this game)", null, { w: "over" })]] };
    }),
  ];
  return R;
}

// ---------- combining two things in the workspace ----------
// [a, b, key, why, q?]. Order doesn't matter. Elements, tools and farm sources are never used up.
// `why` text: plain statements without numbers, or numbers built from a quote (fn(D)), or "(in this game)".
export function buildCombos(D) {
  const st = (k) => safeTemp(D, k);
  const kb = D.quote("bbb-kidney", "soak-boil");
  const kSoak = numBefore(kb, "hours"), kBoil = numBefore(kb, "minutes");
  const C = [
    // elements first
    ["water", "el:fire", "x:boiling-water", "Heat water and it comes to the boil.", ["psu-pressure", "boil"]],
    ["x:boiling-water", "el:fire", "x:steam", "Keep heating boiling water and it turns to steam.", ["psu-pressure", "boil"]],
    ["water", "el:cold", "x:ice", "Cold enough, water freezes into ice."],
    ["el:fire", "el:air", "x:hot-air", "Blow air past heat and you get a stream of hot air: an air fryer, a hot-air popper and a dehydrator all use it.", ["ill-dry", "fan"]],
    ["el:soil", "water", "x:mud", "Wet soil: seeds need it moist."],
    ["el:soil", "el:seed", "bed", "Seeds go into soil: a garden bed. Plant something and keep it watered."],
    ["x:mud", "el:seed", "bed", "A seed in moist soil: a garden bed."],
    ["bed", "el:sun", "greenhouse", "A bed under glass keeps the sun's warmth in (in this game, it grows in any season)."],
    ["bed", "el:time", "orchard", "Given years, a planted seed can become a fruit tree (in this game, the orchard comes grown)."],
    ["orchard", "el:microbes", "mushroom-log", "A log plugged with mushroom spawn: the fungus grows through the wood, then fruits.", ["osu-shiitake", "spawn"]],
    ["el:soil", "x:spoiled", "compost", "Scraps on soil: a compost heap, where failures turn back into something a bed can use (in this game)."],
    ["pot", "x:steam", "steamer", "A pot of boiling water with a basket above it: a steamer."],
    ["pot", "el:pressure", "pressure", "A pot with a locking lid holds the steam in, so the water gets hotter than a boil.", ["psu-pressure", "hotter"]],
    ["oven", "x:hot-air", "airfryer", "A small oven with a strong fan: an air fryer (in this game)."],
    ["grill", "el:smoke", "smoker", "Low heat and wood smoke in a closed box: a smoker (in this game)."],
    ["el:sun", "el:air", "sunrack", "Sun and moving air dry food, where the air is dry and the sun is strong.", ["psu-apples", "sun"]],
    ["jar", "el:seed", "sprout-jar", "A jar, some seeds and rinsing water: a sprouting jar. Use seeds sold for sprouting.", ["unl-sprouts", "buy"]],
    ["water", "x:salt", "x:brine", "Salt dissolved in water: brine."],
    ["water", "sugar", "x:sweet-water", "Sugar dissolved in water."],
    // ferments
    ["x:sweet-water", "x:yeast", "x:wash", "Yeast eats the sugar; shut away from air it makes alcohol and carbon dioxide (not kept in this game).", ["bakeinfo-yeast", "partial"]],
    ["sugar", "x:yeast", "x:wash", "Yeast eats the sugar; shut away from air it makes alcohol and carbon dioxide (not kept in this game).", ["bakeinfo-yeast", "partial"]],
    ["honey", "x:yeast", "x:wash", "Yeast ferments honey's sugars into alcohol (not kept in this game).", ["bakeinfo-yeast", "partial"]],
    ["x:wash", "el:air", "x:vinegar", "Given air, acetic bacteria turn the alcohol into vinegar.", ["ferment-slides", "vinegar"]],
    ["cabbage", "x:salt", "x:salted-cabbage", "Salt pulls the water out of the cabbage and makes the brine.", ["ferment-slides", "brine"]],
    ["cabbage", "x:brine", "x:salted-cabbage", "Cabbage packed under brine.", ["ferment-slides", "brine"]],
    ["x:salted-cabbage", "el:time", "x:kraut", (D) => `Weeks under its own brine and it ferments: ${D.quote("nchfp-kraut", "time")}`, ["nchfp-kraut", "time"]],
    ["x:salted-cabbage", "el:microbes", "x:kraut", "Lactic acid bacteria do the souring.", ["ferment-slides", "lab"]],
    ["milk", "el:fire", "x:hot-milk", "Milk heated and held, the first step for yogurt.", ["nchfp-yogurt", "heat"]],
    ["x:hot-milk", "el:cold", "x:cool-milk", "Cooled quickly to the warmth the culture likes.", ["nchfp-yogurt", "cool"]],
    ["x:hot-milk", "x:ice", "x:cool-milk", "Cooled quickly in ice water.", ["nchfp-yogurt", "cool"]],
    ["x:cool-milk", "x:starter", "x:culturing-milk", "Live culture stirred into warm milk.", ["nchfp-yogurt", "made"]],
    ["x:cool-milk", "yogurt", "x:culturing-milk", "A spoon of live yogurt is the culture for the next batch.", ["nchfp-yogurt", "made"]],
    ["x:culturing-milk", "el:time", "yogurt", (D) => `Kept warm, the bacteria thicken the milk: ${D.quote("nchfp-yogurt", "incubate")}`, ["nchfp-yogurt", "incubate"], "yogurt"],
    ["x:hot-milk", "x:starter", "x:spoiled", "The milk was too hot: the culture died.", ["nchfp-yogurt", "too-hot"], "too-hot"],
    ["milk", "x:starter", "x:curds", "Without heating first, the milk sets as thin curds and whey.", ["nchfp-yogurt", "heat-why"], "curds"],
    // grain, dough, bread
    ["x:wheat", "mill", "x:flour", "Grind the grain and you have flour."],
    ["x:wheat", "el:soil", "bed", "Wheat berries are seeds: sown in soil, they make a field (in this game, a bed)."],
    ["x:flour", "water", "x:roti-dough", "Mixed with water, flour's two proteins join into gluten.", ["ifst-gluten", "water"]],
    ["x:roti-dough", "x:yeast", "x:dough", "Yeast kneaded into the dough.", ["ifst-gluten", "kneading"]],
    ["x:dough", "el:time", "x:risen-dough", "The yeast's carbon dioxide makes the dough rise.", ["bakeinfo-yeast", "rise"]],
    ["x:risen-dough", "el:fire", "wholewheat-bread", "Baked, the yeast dies and the loaf sets.", ["bakeinfo-yeast", "dies"], "bread"],
    ["x:roti-dough", "el:fire", "wholewheat-roti", "Rolled thin and cooked on a hot pan: roti."],
    ["x:risen-dough", "tomato", "x:pizza-raw", "A base with tomato (add cheese, then bake)."],
    ["x:pizza-raw", "mozzarella", "x:pizza-raw", "More cheese on top."],
    ["x:pizza-raw", "el:fire", "pizza", "Baked: pizza (numbers: USDA's thin-crust cheese pizza, closest)."],
    ["chickpeas-dry", "mill", "x:besan", "Ground dry chickpeas: besan."],
    // dairy
    ["cream", "churn", "butter", "Shaken long enough, the fat in cream clumps into butter and the buttermilk separates.", ["wdairy-butter", "separate"], "churn"],
    ["cream", "el:air", "x:whipped-cream", "Beat air into cream and it whips."],
    ["x:whipped-cream", "churn", "butter", "Keep going past whipped cream and it turns to butter.", ["wdairy-butter", "separate"], "churn"],
    ["butter", "el:fire", "ghee", "Melt butter slowly until its water cooks off: ghee (USDA calls it butter oil).", null, "ghee"],
    ["yogurt", "el:cold", "greek-yogurt", "Strained cold overnight, yogurt thickens (numbers: USDA's nonfat Greek yogurt, closest).", ["nchfp-yogurt", "strain"], "strain"],
    // cooking with heat, water and steam
    ["rice-dry", "x:boiling-water", "rice", "Rice swells as it cooks.", null, "swell"],
    ["brown-rice-dry", "x:boiling-water", "brown-rice", "Brown rice swells as it cooks, more slowly than white.", null, "swell"],
    ["lentils-dry", "x:boiling-water", "lentils", "Lentils soften and swell in boiling water.", null, "swell"],
    ["chickpeas-dry", "x:boiling-water", "chickpeas", "Chickpeas soften and swell (in this game, about an hour).", null, "swell"],
    ["pasta-dry", "x:boiling-water", "pasta", "Pasta softens in boiling water."],
    ["quinoa-dry", "x:boiling-water", "quinoa", "Quinoa swells as it cooks."],
    ["millet-dry", "x:boiling-water", "millet", "Millet swells as it cooks."],
    ["bulgur-dry", "x:boiling-water", "bulgur", "Bulgur softens in boiling water."],
    ["couscous-dry", "x:boiling-water", "couscous", "Couscous only needs to soak up hot water."],
    ["black-beans-dry", "x:boiling-water", "black-beans", "Black beans soften with long boiling (in this game, an hour)."],
    ["mung-dry", "x:boiling-water", "mung", "Mung beans soften as they boil."],
    ["kidney-beans-dry", "water", "x:soaked-kidney", (D) => `Soaked at least ${kSoak} hours. Then pour that water away.`, ["bbb-kidney", "soak-boil"], "kidney-soak"],
    ["x:soaked-kidney", "x:boiling-water", "kidney-beans", (D) => `Boiled in fresh water for at least ${kBoil} minutes: that destroys the toxin raw kidney beans carry.`, ["bbb-kidney", "soak-boil"], "kidney"],
    ["mung-dry", "water", "x:soaked-mung", "Soaked in lukewarm water.", ["unl-sprouts", "soak"]],
    ["x:soaked-mung", "el:time", "x:sprouts", "Rinsed and drained a few times a day, they sprout.", ["unl-sprouts", "days"], "sprouts"],
    ["x:soaked-mung", "x:boiling-water", "mung", "Soaked mung beans cook quickly."],
    ["egg", "x:boiling-water", "boiled-egg", "Boiled until the yolk and white are firm.", ["fsgov-temps", "eggs"]],
    ["egg", "el:fire", "scrambled-egg", "Stirred in a hot pan until firm.", ["fsgov-temps", "eggs"]],
    ["x:potato", "x:boiling-water", "potato", "A boiled potato."],
    ["x:sweet-potato", "el:fire", "sweet-potato", "Baked until soft."],
    ["x:corn", "x:boiling-water", "corn", "Boiled corn."],
    ["x:peas", "x:boiling-water", "peas", "Boiled peas."],
    ["x:green-beans", "x:steam", "green-beans", "Steamed green beans."],
    ["x:broccoli", "x:steam", "broccoli", "Steamed broccoli."],
    ["x:cauliflower", "x:steam", "cauliflower", "Steamed cauliflower."],
    ["x:beet", "x:boiling-water", "beetroot", "Boiled beetroot."],
    ["spinach", "el:fire", "spinach-cooked", "Spinach wilts down in the heat."],
    ["x:okra", "el:fire", "okra", "Pan-cooked okra."],
    ["x:aubergine", "el:fire", "aubergine", "Aubergine cooks soft."],
    ["x:beef", "el:fire", "beef-mince", (D) => `Cooked through to ${st("ground")} °F, the minimum for ground meat.`, ["fsgov-temps", "ground"], "burger"],
    ["x:lamb", "el:fire", "lamb-mince", (D) => `Cooked through to ${st("ground")} °F, the minimum for ground meat.`, ["fsgov-temps", "ground"], "burger"],
    ["x:chicken", "el:fire", "chicken-breast", (D) => `Cooked to ${st("poultry")} °F, the minimum for poultry.`, ["fsgov-temps", "poultry"], "chicken"],
    ["x:chicken-thigh", "el:fire", "chicken-thigh", (D) => `Cooked to ${st("poultry")} °F, the minimum for poultry.`, ["fsgov-temps", "poultry"], "chicken"],
    ["x:marinated-chicken", "el:fire", "chicken-breast", (D) => `Marinated chicken, cooked to ${st("poultry")} °F.`, ["fsgov-temps", "poultry"], "marinade"],
    ["x:salmon", "el:fire", "salmon", "Cooked until it flakes with a fork.", ["fsgov-temps", "fish"], "salmon"],
    ["x:lemon-salmon", "el:fire", "salmon", "Lemony salmon, cooked until it flakes.", ["fsgov-temps", "fish"], "salmon"],
    ["x:cod", "el:fire", "cod", "Cooked until it flakes with a fork.", ["fsgov-temps", "fish"], "salmon"],
    ["x:salmon", "el:smoke", "salmon", "Hot-smoked until it flakes (numbers: USDA's cooked salmon).", ["fsgov-temps", "fish"], "smoke"],
    ["x:frozen-chicken", "el:cold", "x:chicken", "Thawed slowly in the fridge.", ["msu-thaw", "fridge-time"], "thaw-fridge"],
    ["x:frozen-beef", "el:cold", "x:beef", "Thawed slowly in the fridge.", ["msu-thaw", "fridge-time"], "thaw-fridge"],
    ["x:frozen-salmon", "el:cold", "x:salmon", "Thawed slowly in the fridge.", ["msu-thaw", "fridge-time"], "thaw-fridge"],
    ["x:frozen-chicken", "water", "x:chicken", "Thawed sealed in cold water, changed every half hour. Cook it right away.", ["msu-thaw", "cold-water"], "thaw-water"],
    ["x:frozen-beef", "water", "x:beef", "Thawed sealed in cold water, changed every half hour. Cook it right away.", ["msu-thaw", "cold-water"], "thaw-water"],
    ["x:frozen-salmon", "water", "x:salmon", "Thawed sealed in cold water, changed every half hour. Cook it right away.", ["msu-thaw", "cold-water"], "thaw-water"],
    ["x:frozen-chicken", "el:time", "x:spoiled", "Left out to thaw, the outside sat in the Danger Zone.", ["ill-thaw", "counter"], "counter-thaw"],
    ["x:frozen-beef", "el:time", "x:spoiled", "Left out to thaw, the outside sat in the Danger Zone.", ["ill-thaw", "counter"], "counter-thaw"],
    ["x:frozen-salmon", "el:time", "x:spoiled", "Left out to thaw, the outside sat in the Danger Zone.", ["ill-thaw", "counter"], "counter-thaw"],
    ["x:chicken", "yogurt", "x:marinated-chicken", "Raw chicken in yogurt: marinate it in the fridge, never on the counter.", ["ill-marinate", "fridge"], "marinade"],
    ["x:chicken", "x:tandoori-marinade", "x:marinated-chicken", "Raw chicken in a spiced yogurt marinade, in the fridge.", ["ill-marinate", "fridge"], "marinade"],
    ["x:salmon", "lemon-juice", "x:lemon-salmon", "A short marinade suits tender fish.", ["ill-marinate", "short"], "marinade-short"],
    ["x:potato", "olive-oil", "x:chips-raw", "Cut and tossed in a little oil."],
    ["x:chips-raw", "x:hot-air", "fries", "Moving hot air crisps the outside.", ["ill-dry", "fan"], "air-crisp"],
    ["x:chips-raw", "el:fire", "fries", "Oven chips."],
    ["x:kernels", "x:hot-air", "popcorn", "The drop of water inside turns to steam and bursts the hull.", ["popcorn-board", "steam"], "pop"],
    ["x:kernels", "el:fire", "popcorn", "The drop of water inside turns to steam and bursts the hull.", ["popcorn-board", "steam"], "pop"],
    ["x:kernels", "el:air", "x:dry-kernels", "Left open to dry air, kernels lose the water they need to pop.", ["popcorn-board", "moisture"], "old-maids"],
    ["x:tea", "x:boiling-water", "tea", "Tea leaves steeped in boiling water."],
    ["x:coffee-grounds", "x:boiling-water", "coffee", "Ground coffee brewed in hot water."],
    ["tomato", "onion", "x:tomato-onion", "Chopped together: the start of a soup or a curry."],
    ["x:tomato-onion", "x:boiling-water", "tomato-soup", "Simmered into soup (numbers: USDA's tomato soup, closest)."],
    ["strawberries", "sugar", "x:fruit-sugar", "Fruit with sugar, ready to cook down."],
    ["x:fruit-sugar", "el:fire", "jam", "Cooked down into jam."],
    ["oats", "milk", "x:soaked-oats", "Oats in milk."],
    ["ginger", "garlic", "x:ginger-garlic-paste", "Pounded together into a paste."],
    ["x:ginger-garlic-paste", "yogurt", "x:tandoori-marinade", "Paste stirred into yogurt: a marinade."],
    ["sesame", "mortar", "tahini", "Ground sesame: tahini."],
    ["sesame", "blender", "tahini", "Ground sesame: tahini."],
    ["peanuts", "blender", "peanut-butter", "Ground peanuts: peanut butter."],
    ["chickpeas", "tahini", "hummus", "Blended chickpeas and tahini: hummus (numbers: USDA's hummus, closest)."],
    ["orange", "juicer", "orange-juice", "Pressed oranges: juice (the fibre stays behind)."],
    ["x:lemon", "juicer", "lemon-juice", "Pressed lemons: juice."],
    // cold, sun and hot air: frozen fruit, healthy ice creams, drying
    ["banana", "el:cold", "x:frozen-banana", "A frozen banana."],
    ["mango", "el:cold", "x:frozen-mango", "Frozen mango."],
    ["strawberries", "el:cold", "x:frozen-berries", "Frozen strawberries."],
    ["grapes", "x:hot-air", "raisins", "Dried grapes are raisins.", ["nchfp-dry-fruit", "grapes"], "dry"],
    ["grapes", "el:sun", "raisins", "Sun-dried grapes are raisins (fruit only: vegetables and meat aren't sun-dried).", ["ill-dry", "sun"], "sun-dry"],
    ["apple", "x:hot-air", "x:dried-apple", "Dried apple rings.", ["psu-apples", "time"], "dry"],
    ["apple", "el:sun", "x:dried-apple", "Sun-dried apple.", ["ill-dry", "sun"], "sun-dry"],
    ["mango", "x:hot-air", "x:dried-mango", "Dried mango."],
    ["tomato", "x:hot-air", "x:dried-tomato", "Dried tomatoes (made in a dehydrator: vegetables aren't sun-dried).", ["ill-dry", "sun"]],
    ["cucumber", "x:brine", "x:pickles", "Cucumbers under brine ferment into pickles (in this game, a week).", ["ferment-slides", "lab"]],
    ["cucumber", "x:vinegar", "x:pickles", "Cucumbers in vinegar: quick pickles."],
  ];
  return C.map(([a, b, key, why, q, secret]) => ({ a, b, key, why: typeof why === "function" ? why(D) : why, q: q || null, secret: secret || null }));
}
// dishes the workspace can name (two things put together); parts are record keys (100 g each)
export const DISHES = {
  "dish:soft-serve": { name: "Banana soft-serve", e: "🍦", parts: ["banana"], sweet: true },
  "dish:nice-cream": { name: "Mango nice-cream", e: "🍨", parts: ["mango"], sweet: true },
  "dish:berry-froyo": { name: "Strawberry frozen yogurt", e: "🍨", parts: ["strawberries", "yogurt"], sweet: true },
  "dish:yogurt-pops": { name: "Mango yogurt ice pops", e: "🍡", parts: ["yogurt", "mango"], sweet: true },
  "dish:porridge": { name: "Porridge", e: "🥣", parts: ["oats", "milk"] },
  "dish:overnight-oats": { name: "Overnight oats", e: "🥣", parts: ["oats", "milk"] },
  "dish:chia-pudding": { name: "Chia pudding", e: "🍮", parts: ["chia", "milk"] },
  "dish:smoothie": { name: "Banana smoothie", e: "🥤", parts: ["banana", "yogurt"] },
  "dish:lassi": { name: "Mango lassi", e: "🥭", parts: ["mango", "yogurt"] },
  "dish:dal-chawal": { name: "Dal chawal", e: "🍛", parts: ["rice", "lentils"] },
  "dish:chole-chawal": { name: "Chole chawal", e: "🍛", parts: ["rice", "chickpeas"] },
  "dish:rajma-chawal": { name: "Rajma chawal", e: "🍛", parts: ["rice", "kidney-beans"] },
  "dish:tomato-pasta": { name: "Tomato pasta", e: "🍝", parts: ["pasta", "tomato"] },
  "dish:egg-toast": { name: "Egg on toast", e: "🍞", parts: ["boiled-egg", "wholewheat-bread"] },
  "dish:yogurt-berries": { name: "Yogurt and berries", e: "🍓", parts: ["yogurt", "strawberries"] },
  "dish:kachumber": { name: "Kachumber", e: "🥗", parts: ["tomato", "cucumber"] },
  "dish:green-salad": { name: "Green salad", e: "🥗", parts: ["lettuce", "cucumber"] },
  "dish:hummus-plate": { name: "Hummus and bread", e: "🫓", parts: ["hummus", "wholewheat-bread"] },
  "dish:pb-toast": { name: "Peanut butter on toast", e: "🍞", parts: ["peanut-butter", "wholewheat-bread"] },
  "dish:roti-dal": { name: "Roti and dal", e: "🫓", parts: ["wholewheat-roti", "lentils"] },
};
const DISH_COMBOS = [
  ["x:frozen-banana", "blender", "dish:soft-serve", "Blended frozen banana turns creamy: it's only banana.", null, "softserve"],
  ["x:frozen-mango", "blender", "dish:nice-cream", "Blended frozen mango: it's only mango.", null, "softserve"],
  ["x:frozen-berries", "yogurt", "dish:berry-froyo", "Frozen strawberries blended into yogurt.", null, "froyo"],
  ["dish:lassi", "el:cold", "dish:yogurt-pops", "Lassi frozen in moulds.", null, "softserve"],
  ["x:soaked-oats", "el:fire", "dish:porridge", "Cooked into porridge."],
  ["x:soaked-oats", "el:cold", "dish:overnight-oats", "Left in the fridge overnight: overnight oats (in this game)."],
  ["chia", "milk", "dish:chia-pudding", "Chia seeds swell in milk into a pudding (in this game, a couple of hours)."],
  ["banana", "yogurt", "dish:smoothie", "Blended: a smoothie."],
  ["mango", "yogurt", "dish:lassi", "Blended: mango lassi."],
  ["rice", "lentils", "dish:dal-chawal", "Dal and rice together."],
  ["rice", "chickpeas", "dish:chole-chawal", "Chole and rice together."],
  ["rice", "kidney-beans", "dish:rajma-chawal", "Rajma and rice together."],
  ["pasta", "tomato", "dish:tomato-pasta", "Pasta with tomato."],
  ["boiled-egg", "wholewheat-bread", "dish:egg-toast", "Egg on toast."],
  ["yogurt", "strawberries", "dish:yogurt-berries", "Yogurt with berries."],
  ["tomato", "cucumber", "dish:kachumber", "Chopped tomato and cucumber: kachumber."],
  ["lettuce", "cucumber", "dish:green-salad", "A green salad."],
  ["hummus", "wholewheat-bread", "dish:hummus-plate", "Hummus with bread."],
  ["peanut-butter", "wholewheat-bread", "dish:pb-toast", "Peanut butter on toast."],
  ["wholewheat-roti", "lentils", "dish:roti-dal", "Roti with dal."],
];
// toppings: any sweet dish + a fruit on top (the "cherry on top" secret)
for (const [k, d] of Object.entries({ ...DISHES })) if (d.sweet) for (const t of TOPPINGS) {
  const key = `${k}+${t}`;
  DISHES[key] = { name: `${d.name} with ${t === "pomegranate" ? "pomegranate seeds" : t} on top`, e: "🍨", parts: [...d.parts, t], topped: true };
  DISH_COMBOS.push([k, t, key, "Fruit on top: sweetness and colour without adding sugar.", null, "on-top"]);
}
// sourced "no"s: pairs that teach something instead of making something
const WHY_NOT = [
  ["kidney-beans-dry", "x:boiling-water", (D) => `Soak them first: at least ${numBefore(D.quote("bbb-kidney", "soak-boil"), "hours")} hours in water, then pour that water away.`, ["bbb-kidney", "soak-boil"]],
  ["kidney-beans-dry", "el:fire", (D) => "Raw or under-cooked kidney beans make people ill. Soak, then boil.", ["bbb-kidney", "raw"]],
  ["tomato", "el:sun", () => "Sun drying suits fruit, not vegetables or meat. Try hot air (a dehydrator) instead.", ["ill-dry", "sun"]],
  ["x:dry-kernels", "x:hot-air", () => "Too dry to pop: the kernel needs its water to make steam.", ["popcorn-board", "moisture"]],
  ["x:dry-kernels", "el:fire", () => "Too dry to pop: the kernel needs its water to make steam.", ["popcorn-board", "moisture"]],
  ["x:wash", "el:time", () => "Vinegar bacteria need air: open the jar to it.", ["ferment-slides", "factors"]],
  ["x:chicken", "el:time", () => "Raw meat doesn't sit out: keep it in the fridge until it cooks.", ["msu-thaw", "dont-out"]],
  ["x:sprouts", "el:time", () => "Sprouts don't keep forever: store them in the fridge and cook them.", ["unl-sprouts", "store"]],
];

// ---------- data context ----------
/** D = buildData(foodsJson, rdaJson, sourcesJson): the lookups the engine and the UI share. */
export function buildData(foodsJson, rdaJson, sourcesJson) {
  const BY = new Map(foodsJson.foods.map((f) => [f.k, f]));
  const SRC = Object.fromEntries(sourcesJson.sources.map((s) => [s.id, s]));
  const D = {
    nutrients: foodsJson.nutrients, source: foodsJson.source, rda: rdaJson, src: SRC,
    food: (k) => BY.get(k) || null,
    quote: (id, key) => SRC[id]?.quotes?.[key] || "",
  };
  D.item = (id) => itemOf(D, id, BY);
  D.recipes = buildRecipes(D);
  D.combos = [...buildCombos(D), ...DISH_COMBOS.map(([a, b, key, why, q, secret]) => ({ a, b, key, why, q: q || null, secret: secret || null }))];
  D.comboMap = new Map(D.combos.map((c) => [pairKey(c.a, c.b), c]));
  D.whyNotMap = new Map(WHY_NOT.map(([a, b, why, q]) => [pairKey(a, b), { why: why(D), q }]));
  D.items = catalog(D);
  D.itemMap = new Map(D.items.map((i) => [i.key, i]));
  return D;
}
const pairKey = (a, b) => (a < b ? a + "|" + b : b + "|" + a);
const SOURCE = Object.fromEntries(SOURCES.map((s) => [s.id, s]));
function itemOf(D, id, BY) {
  if (!id) return null;
  if (ELEMENT_INFO[id] && !BY.get(id)) { const e = ELEMENT_INFO[id]; return { id, name: e.name, e: e.e, kind: "element", rec: null, why: "A base element: always to hand, never used up." }; }
  if (id.startsWith("el:")) { const e = ELEMENT_INFO[id]; return e ? { id, name: e.name, e: e.e, kind: "element", rec: null, why: "A base element: always to hand, never used up." } : null; }
  if (id.startsWith("seed:")) { const c = CROPS.find((x) => x.id === id.slice(5)); return c ? { id, name: `${cropName(c.id)} seeds`, e: "🌱", kind: "ingredient", rec: null, crop: c.id, why: "Plant in a garden bed." } : null; }
  if (id.startsWith("dish:")) { const d = DISHES[id]; return d ? { id, name: d.name, e: d.e, kind: "dish", rec: null, parts: d.parts, dish: d } : null; }
  if (id.startsWith("x:")) {
    const t = THINGS[id]; if (!t) return null;
    const kind = ELEMENT_INFO[id] ? "element" : ["step", "notfood", "fail"].includes(t.why) ? "intermediate" : "ingredient";
    return { id, name: t.name, e: t.e, kind, rec: null, why: THING_WHY[t.why], fail: t.why === "fail" };
  }
  if (TOOL[id]) return { id, name: TOOL[id].name, e: TOOL[id].e, kind: "tool", rec: null, tool: TOOL[id] };
  if (SOURCE[id]) return { id, name: SOURCE[id].name, e: SOURCE[id].e, kind: "source", rec: null, source: SOURCE[id] };
  const f = BY.get(id);
  if (!f) return null;
  return { id, name: f.name, e: f.e, rec: f, g: f.g, kind: id === "water" ? "element" : DISH_RECORDS.has(id) ? "dish" : "ingredient" };
}
const DISH_RECORDS = new Set(["hummus", "tomato-soup", "pizza", "jam", "ice-cream", "tea", "coffee", "popcorn", "fries", "peanut-butter", "tahini", "wholewheat-bread", "wholewheat-roti", "scrambled-egg", "boiled-egg"]);

/** Every key a player can meet: elements, tools, sources, market, recipe and combo inputs and outputs, dishes. */
function catalog(D) {
  const keys = new Set([...ELEMENTS, ...TOOLS.map((t) => t.id), ...SOURCES.map((s) => s.id), ...SOURCES.map((s) => s.gives), ...MARKET, ...CROPS.map((c) => c.gives), ...Object.keys(DISHES)]);
  for (const r of D.recipes) {
    for (const id of [...r.needs, ...(r.opt || [])]) keys.add(id);
    for (const o of outcomesOf(r)) for (const [id] of o.make || []) keys.add(id);
  }
  for (const c of D.combos) { keys.add(c.a); keys.add(c.b); keys.add(c.key); }
  const out = [];
  for (const k of keys) {
    const it = D.item(k); if (!it) continue;
    const aka = [...(it.rec?.aka || []), ...(THINGS[k]?.aka || []), ...(ELEMENT_INFO[k]?.aka || []), ...(TOOL[k]?.aka || []), ...(SOURCE[k]?.aka || [])];
    if (k.startsWith("seed:")) aka.push(`${it.crop} seeds`, `${cropName(it.crop).toLowerCase()} seeds`, `${it.crop} seed`);
    out.push({ key: k, name: it.name, e: it.e, kind: it.kind, aka: [...new Set(aka.map((a) => a.toLowerCase()))], ...(it.why ? { why: it.why } : {}), ...(it.parts ? { parts: it.parts } : {}) });
  }
  return out;
}
const outcomesOf = (r) => [...(r.stages || []).map(([, x]) => x), r.now, r.temp && { make: [[r.temp.make, 1]] }].filter(Boolean);

/** what a new game has in hand */
export const START = {
  items: [...ELEMENTS, ...MARKET],
  tools: TOOLS.filter((t) => t.base).map((t) => t.id),
  sources: SOURCES.filter((s) => s.base).map((s) => s.id),
};
const infinite = (D, k) => { const kind = D.item(k)?.kind; return kind === "element" || kind === "tool" || kind === "source"; };

/** Drop a on b in the workspace. -> { key, why, source?, uses, secret? } | null. Tools and elements stay; the rest is used up. */
export function combineTwo(D, a, b) {
  if (!a || !b) return null;
  const c = D.comboMap.get(pairKey(a, b));
  const done = (key, why, q, secret) => ({ key, why, ...(q ? { source: { id: q[0], key: q[1], quote: D.quote(q[0], q[1]) } } : {}), uses: [a, b].filter((k) => !infinite(D, k)), ...(secret ? { secret } : {}) });
  if (c) return done(c.key, c.why, c.q, c.secret);
  // a tool and an ingredient: an instant station recipe (blender, mill, juicer, mortar, bowl) with just that one input
  const [tool, item] = TOOL[a] ? [a, b] : TOOL[b] ? [b, a] : [null, null];
  if (tool) {
    const r = D.recipes.find((x) => x.tool === tool && x.now && x.needs.length === 1 && x.needs[0] === item);
    if (r && r.now.make) return done(r.now.make[0][0], r.now.label, r.now.q, r.now.secret);
  }
  return null;
}
/** A sourced reason a pair makes nothing (null when there's nothing to teach). */
export function whyNot(D, a, b) {
  const w = D.whyNotMap.get(pairKey(a, b));
  return w ? { why: w.why, ...(w.q ? { source: { id: w.q[0], key: w.q[1], quote: D.quote(w.q[0], w.q[1]) } } : {}) } : null;
}
export const COMBOS_OF = (D) => D.combos;

/** fuzzy search over names and aka: exact > prefix > word > substring */
export function searchItems(D, q, { kinds = null, limit = 24 } = {}) {
  const s = norm(q);
  if (!s) return [];
  const score = (it) => {
    const names = [norm(it.name), ...it.aka.map(norm)];
    let best = 0;
    for (const n of names) {
      if (n === s) best = Math.max(best, 100);
      else if (n.startsWith(s)) best = Math.max(best, 80);
      else if (n.split(" ").some((w) => w.startsWith(s) || singular(w) === singular(s))) best = Math.max(best, 60);
      else if (n.includes(s)) best = Math.max(best, 40);
    }
    return best;
  };
  return D.items.filter((it) => !kinds || kinds.includes(it.kind)).map((it) => [score(it), it]).filter(([sc]) => sc > 0)
    .sort((x, y) => y[0] - x[0] || x[1].name.length - y[1].name.length).slice(0, limit).map(([, it]) => it);
}
const norm = (t) => String(t || "").toLowerCase().replace(/[^a-z0-9 ]+/g, " ").replace(/\s+/g, " ").trim();
const singular = (w) => w.replace(/ies$/, "y").replace(/(oes|ses|ches|shes)$/, (m) => m.slice(0, -2)).replace(/s$/, "");

// named bowls: any two or more foods in the bowl make a dish; these combinations get a name
export const BOWLS = [
  { has: ["lettuce", "tomato", "cucumber"], name: "Green salad", e: "🥗" },
  { has: ["tomato", "cucumber", "onion"], name: "Kachumber", e: "🥗" },
  { has: ["rice", "lentils"], name: "Dal chawal", e: "🍛" },
  { has: ["rice", "chickpeas"], name: "Chole chawal", e: "🍛" },
  { has: ["rice", "kidney-beans"], name: "Rajma chawal", e: "🍛" },
  { has: ["oats", "milk"], name: "Porridge", e: "🥣" },
  { has: ["yogurt", "strawberries"], name: "Yogurt and berries", e: "🍓" },
  { has: ["pasta", "tomato"], name: "Tomato pasta", e: "🍝" },
  { has: ["boiled-egg", "wholewheat-bread"], name: "Egg on toast", e: "🍞" },
];
const SWEET_DISHES = ["Banana soft-serve", "Frozen yogurt", "Ice cream", "Mango nice-cream", "Strawberry frozen yogurt", "Mango yogurt ice pops"];

// ---------- matching ----------
/** "stove" + contents -> the stove tool whose recipe fits ("pot" for rice, "pan" for an egg to scramble…); tool ids pass through. */
export function pickTool(D, stationOrTool, contents = {}) {
  if (TOOL[stationOrTool]) return stationOrTool;
  const st = STATIONS.find((s) => s.id === stationOrTool);
  if (!st) return null;
  for (const t of st.tools) if (findRecipe(D, t, contents)) return t;
  return st.tools[0];
}
/** The recipe for these station contents ({ id: count }) on this tool, and how many batches. */
export function findRecipe(D, tool, contents) {
  const ids = Object.keys(contents).filter((k) => contents[k] > 0);
  if (!ids.length) return null;
  const t = TOOL[tool]?.as || tool;
  let best = null;
  for (const r of D.recipes) {
    if (r.tool !== t) continue;
    if (!r.needs.every((n) => ids.includes(n))) continue;
    if (!ids.every((i) => r.needs.includes(i) || (r.opt || []).includes(i))) continue;
    const times = Math.min(...r.needs.map((n) => contents[n]));
    if (!best || r.needs.length > best.r.needs.length) best = { r, times };
  }
  if (best) return best;
  // the bowl mixes any two or more foods (and toppings onto a sweet dish) into a dish
  if (tool === "bowl" && ids.filter((i) => !i.startsWith("x:")).length >= 2 && ids.every((i) => !i.startsWith("x:"))) return { r: { id: "mix", tool: "bowl", mix: true }, times: 1 };
  return null;
}

// ---------- temperature (the game thermometer: a curve, not physics) ----------
const CAP = { low: 150, med: 200, high: 260 };
export function tempAt(t, heat, tau) { return 40 + (CAP[heat] - 40) * (1 - Math.exp(-t / tau)); }
/** FoodSafety.gov's minimum (°F) for a chart row: the first cell that starts with a number ("Ground meat … — 160") */
export const safeTemp = (D, key) => parseFirst(D.quote("fsgov-temps", key).split(" — ").find((c) => /^\d/.test(c.trim())) || "");
export const isBurnt =(t, heat, tau) => (heat === "high" && t > 4 * tau) || (heat === "med" && t > 9 * tau);

/** What comes out of a station when you take it off after `t` game minutes. Returns an outcome with `make` resolved. */
export function resolve(D, recipe, times, t, { heat = "med", lid = null, saltLate = false, inputs = {} } = {}) {
  const r = recipe;
  if (r.fixedHeat) heat = r.fixedHeat;
  const scale = (o) => ({ ...o, make: (o.make || []).map(([id, n]) => [id, n === "all" ? Object.values(inputs).reduce((a, b) => a + b, 0) : n * times]) });
  if (r.temp) {
    const safe = safeTemp(D, r.temp.q);
    const T = tempAt(t, heat, r.temp.tau);
    const base = { temp: Math.round(T), safe, q: ["fsgov-temps", r.temp.q] };
    if (isBurnt(t, heat, r.temp.tau)) return { ...base, ...scale(burnt), w: "over" };
    if (T < safe) {
      const pink = T >= safe - 25;
      return { ...base, back: true, label: pink ? r.temp.pinkName : "Still raw", secret: pink ? r.temp.pinkSecret : undefined, under: true, w: "under" };
    }
    const fine = T < safe + 20;
    return { ...base, ...scale({ make: [[r.temp.make, 1]], label: fine ? r.temp.doneName : "Well done, and drier", secret: fine ? r.temp.secret : undefined }), w: fine ? "done" : "over" };
  }
  if (r.now) return r.now.dish ? { ...r.now, dish: { ...r.now.dish, parts: Array(times).fill(r.now.dish.parts).flat() }, w: "done" } : { ...scale(r.now), w: "done" };
  if (r.lid && lid && lid !== r.lid) return { make: [["x:spoiled", 1]], label: lid === "open" ? "Left open: other microbes moved in (in this game)" : "Sealed: the vinegar bacteria need air", q: lid === "open" ? ["ferment-slides", "air"] : ["ferment-slides", "factors"], w: "fail" };
  if (r.saltFirst && saltLate) return { make: [["x:spoiled", 1]], label: "Salt went in late: no brine, soft and spoiled", secret: "no-salt", q: ["ferment-slides", "brine"], w: "fail" };
  if (r.minHeat && heated(r.tool) && HEAT[heat] < HEAT[r.minHeat]) return { ...back(r.lowLabel, { q: r.lowQ }), w: "under" };
  const eff = heated(r.tool) ? t * HEAT[heat] : t;
  let o = r.stages[0][1], i0 = 0;
  r.stages.forEach(([at, out], i) => { if (eff >= at) { o = out; i0 = i; } });
  const w = windowKind(r, i0);
  return o.dish ? { ...o, w } : { ...scale(o), w };
}
function windowKind(r, i) {
  const o = r.stages[i][1];
  if (o.w) return o.w;
  if (o.back) return "under";
  const bad = o.burnt || (o.make || []).some(([id]) => FAIL_ITEMS.has(id));
  if (!bad) return "done";
  const goodBefore = r.stages.slice(0, i).some(([, x]) => !x.back && !x.burnt && !(x.make || []).some(([id]) => FAIL_ITEMS.has(id)));
  return goodBefore ? "over" : "fail";
}
/** The timing bar: windows in game minutes at this heat (temp recipes: sampled on the game thermometer). */
export function windows(D, recipe, heat = "med") {
  const r = recipe;
  if (r.fixedHeat) heat = r.fixedHeat;
  if (r.now) return [{ from: 0, to: 0, w: "done", label: r.now.label }];
  if (r.temp) {
    const out = [];
    let cur = null;
    for (let t = 0; t <= 12 * r.temp.tau; t += r.temp.tau / 20) {
      const o = resolve(D, r, 1, t, { heat });
      if (!cur || cur.w !== o.w || cur.label !== o.label) { if (cur) cur.to = t; cur = { from: t, to: Infinity, w: o.w, label: o.label, q: o.q }; out.push(cur); }
    }
    return out;
  }
  const k = heated(r.tool) ? HEAT[heat] : 1;
  if (r.minHeat && k < HEAT[r.minHeat]) return [{ from: 0, to: Infinity, w: "under", label: r.lowLabel, q: r.lowQ }];
  return r.stages.map(([at, o], i) => ({ from: at / k, to: i + 1 < r.stages.length ? r.stages[i + 1][0] / k : Infinity, w: windowKind(r, i), label: o.label, ...(o.q ? { q: o.q } : {}) }));
}
/** The real-life time a fetched source gives for this process: { text, q } (shown beside the game clock) */
export function realTime(D, recipe) {
  if (!recipe?.real) return null;
  const text = D.quote(recipe.real[0], recipe.real[1]);
  return text ? { text, q: recipe.real } : null;
}
/** game minutes until the next stage boundary (for the time warp), or null */
export function nextStageIn(recipe, t, heat = "med") {
  if (!recipe?.stages) return null;
  const k = heated(recipe.tool) ? HEAT[heat] : 1;
  const eff = t * k;
  const nxt = recipe.stages.map(([at]) => at).find((at) => at > eff);
  return nxt == null ? null : (nxt - eff) / k;
}

/** A bowl of foods (records and dishes) mixed into one dish. parts are record keys. */
export function mixBowl(D, contents, dishes) {
  const parts = [];
  for (const [id, n] of Object.entries(contents)) {
    if (id.startsWith("d:")) { const d = dishes[id]; if (d) for (let i = 0; i < n; i++) parts.push(...d.parts); }
    else if (id.startsWith("dish:")) { const d = DISHES[id]; if (d) for (let i = 0; i < n; i++) parts.push(...d.parts); }
    else for (let i = 0; i < n; i++) parts.push(id);
  }
  const keys = new Set(parts);
  const dishName = (id) => (id.startsWith("d:") ? dishes[id]?.name : DISHES[id]?.name);
  const sweet = Object.keys(contents).find((id) => (id.startsWith("d:") || id.startsWith("dish:")) && SWEET_DISHES.includes(dishName(id)));
  const topping = sweet && Object.keys(contents).find((id) => TOPPINGS.includes(id));
  if (sweet && topping) return { name: `${dishName(sweet)} with ${D.item(topping).name.toLowerCase().replace(/, raw$/, "")} on top`, e: "🍨", parts, secret: "on-top" };
  const named = BOWLS.find((b) => b.has.every((h) => keys.has(h)));
  if (named) return { name: named.name, e: named.e, parts };
  const names = [...keys].slice(0, 3).map((k) => D.item(k)?.name.split(",")[0].toLowerCase());
  return { name: "Bowl of " + names.join(", "), e: "🥣", parts };
}

// ---------- nutrients ----------
/** Sum of nutrients for a list of record keys (one 100 g portion each). Things add nothing. */
export function sumParts(D, parts) {
  const t = Object.fromEntries([...MACROS, ...MICROS].map((n) => [n, 0]));
  for (const k of parts) { const f = D.food(k); if (!f) continue; for (const n of Object.keys(t)) t[n] += f.n[n] || 0; }
  return t;
}
/** Expand a basket ({ id: count }, ids are records, "d:" dishes or "dish:" catalog dishes) into record parts. */
export function basketParts(basket, dishes) {
  const parts = [];
  for (const [id, n] of Object.entries(basket)) for (let i = 0; i < n; i++) {
    if (id.startsWith("d:")) parts.push(...(dishes[id]?.parts || []));
    else if (id.startsWith("dish:")) parts.push(...(DISHES[id]?.parts || []));
    else if (!id.includes(":")) parts.push(id);
  }
  return parts;
}

// ---------- mystery orders ----------
// targets: { n, g } a game target in grams; { n, rda: "female_19_50" | "male_19_50", frac } a share of the NIH ODS reference
// intake (from the atlas planner's sourced table). `days` multiplies the reference for a week's basket.
const MEAT = ["chicken-breast", "chicken-thigh", "salmon", "cod", "beef-mince", "lamb-mince", "x:chicken", "x:salmon", "x:beef", "x:cod", "x:lamb", "x:chicken-thigh"];
export const ORDERS = [
  { id: "asha", who: "Asha", e: "👩🏽", title: "A breakfast that keeps her going", max: 3,
    targets: [{ n: "protein", g: 15 }, { n: "fiber", g: 6 }, { n: "vitaminC", rda: "female_19_50", frac: 1 / 3 }] },
  { id: "meera", who: "Meera", e: "👩🏾‍🦱", title: "Iron for a woman of 19 to 50, half a day's worth", max: 3,
    targets: [{ n: "iron", rda: "female_19_50", frac: 1 / 2 }, { n: "vitaminC", rda: "female_19_50", frac: 1 / 3 }] },
  { id: "dev", who: "Dev", e: "🧑🏽", title: "Calcium without dairy, half a day's worth", max: 3, noGroup: ["dairy"],
    targets: [{ n: "calcium", rda: "male_19_50", frac: 1 / 2 }] },
  { id: "priya", who: "Priya", e: "👩🏻", title: "A vegetarian day's B12 (eggs and dairy are fine)", max: 4, noKeys: MEAT,
    targets: [{ n: "vitaminB12", rda: "female_19_50", frac: 1 }] },
  { id: "kai", who: "Kai", e: "🧒🏽", title: "A rainbow lunch: half the plate vegetables and fruit", max: 4, half: true,
    targets: [{ n: "vitaminA", rda: "female_19_50", frac: 1 }, { n: "vitaminC", rda: "female_19_50", frac: 1 }, { n: "fiber", g: 8 }] },
  { id: "sam", who: "Sam", e: "🧔🏽", title: "Feed Sam (a man of 19 to 50) for a week: three portions a day", max: 21, half: true, days: 7,
    targets: [{ n: "vitaminC", rda: "male_19_50", frac: 1 }, { n: "vitaminA", rda: "male_19_50", frac: 1 }, { n: "vitaminB12", rda: "male_19_50", frac: 1 }] },
];
export const targetValue = (D, t, days = 1) => (t.g != null ? t.g : (D.rda[t.rda]?.[t.n] || 0) * t.frac * days);

/** Score a basket against an order: { ok, rows, portions, max, half: {ok, produce, need} | null, banned: [ids] } */
export function scoreOrder(D, order, basket, dishes) {
  const parts = basketParts(basket, dishes);
  const tot = sumParts(D, parts);
  const rows = order.targets.map((t) => { const need = targetValue(D, t, order.days || 1); return { n: t.n, have: tot[t.n], need, ok: tot[t.n] >= need - 1e-9 }; });
  const portions = parts.length;
  // dry grains and pulses are cooked before anyone eats them
  const banned = parts.filter((k) => k.endsWith("-dry") || (order.noKeys || []).includes(k) || (order.noGroup || []).includes(D.food(k)?.g));
  const produce = parts.filter((k) => ["veg", "fruit"].includes(D.food(k)?.g)).length;
  const half = order.half ? { produce, need: Math.ceil(portions / 2), ok: produce * 2 >= portions } : null;
  const ok = portions > 0 && portions <= order.max && rows.every((r) => r.ok) && !banned.length && (!half || half.ok);
  return { ok, rows, portions, max: order.max, half, banned: [...new Set(banned)] };
}

/** The single record (among `pool`) with the most of nutrient n per 100 g: a hint. */
export function bestSource(D, n, pool) {
  return pool.map((k) => D.food(k)).filter(Boolean).sort((a, b) => (b.n[n] || 0) - (a.n[n] || 0))[0] || null;
}

// ---------- the clock ----------
/** Game minutes per real second: busy tools set the pace; otherwise time races toward the next thing that changes
 *  (arriving in about `arriveIn` real seconds), never slower than `floor`. 0 = nothing to wait for. */
export function warp({ busyPace = null, waits = [], arriveIn = 3, floor = 2, ceil = 3 * DAY }) {
  const w = waits.filter((x) => x != null && x > 0);
  const toward = w.length ? Math.min(ceil, Math.max(floor, Math.min(...w) / arriveIn)) : 0;
  if (busyPace != null) return w.length ? Math.min(busyPace, toward) || busyPace : busyPace;
  return toward;
}
/** "2 d 4 h", "35 min" */
export function fmtSpan(min) {
  if (min < 1) return "under a minute";
  if (min < 60) return `${Math.round(min)} min`;
  if (min < DAY) { const h = Math.floor(min / 60), m = Math.round(min % 60); return m && h < 10 ? `${h} h ${m} min` : `${h} h`; }
  if (min < 2 * WEEK) { const d = Math.floor(min / DAY), h = Math.round((min % DAY) / 60); return h ? `${d} d ${h} h` : `${d} d`; }
  if (min < 3 * MONTH) return `${Math.round(min / WEEK)} weeks`;
  return `${Math.round(min / MONTH)} months`;
}
/** Bed state at game time `now`: { pct, ready, dry, growing } */
export function bedState(D, bed, now) {
  const crop = CROPS.find((c) => c.id === bed.crop);
  const days = parseRange(D.quote("isu-harvest", crop.q));
  const need = ((days[0] + days[1]) / 2) * DAY;
  const pct = Math.min(1, bed.grown / need);
  return { crop, days, need, pct, ready: pct >= 1, dry: now - bed.wateredAt > GROW.dryAfter };
}
/** Advance a bed by dt game minutes (it only grows while watered). */
export function growBed(bed, now, dt) {
  const wetFor = Math.max(0, Math.min(dt, bed.wateredAt + GROW.dryAfter - (now - dt)));
  return { ...bed, grown: bed.grown + wetFor };
}

/** Every record the player can end up with (market, farm, harvests, recipe and combo outputs, dish parts), minus dry staples. */
export function producible(D) {
  const made = new Set([...MARKET, ...SOURCES.map((x) => x.gives), ...CROPS.map((c) => c.gives)]);
  for (const r of D.recipes) for (const o of outcomesOf(r)) {
    for (const [id] of o.make || []) made.add(id);
    for (const p of o.dish?.parts || []) made.add(p);
  }
  for (const c of D.combos || []) { made.add(c.key); for (const p of DISHES[c.key]?.parts || []) made.add(p); }
  return [...made].filter((k) => !k.includes(":") && !k.endsWith("-dry") && D.food(k));
}

// ---------- voice ----------
/** The context scratchVoice.parseCommand needs: names and aka for items and tools (stations included), crops, beds.
 *  `have` (keys in hand) are listed first so they win ties; `last` = { item, tool } for "it" / "that". */
export function voiceContext(D, { have = null, last = null, beds = 4 } = {}) {
  const h = new Set(have || []);
  const pick = (it) => ({ key: it.key, name: it.name, aka: it.aka, ...(h.has(it.key) ? { have: true } : {}) });
  let items = D.items.filter((it) => it.kind !== "tool").map(pick);
  if (have) items = [...items.filter((i) => i.have), ...items.filter((i) => !i.have)];
  const tools = [...TOOLS.map((t) => ({ id: t.id, name: t.name, aka: t.aka.filter((a) => a !== "stove") })), ...STATIONS.map((s) => ({ id: s.id, name: s.name, aka: [s.id] })),
    ...SOURCES.map((s) => ({ id: s.id, name: s.name, aka: s.aka }))];
  const crops = CROPS.map((c) => ({ id: c.id, name: cropName(c.id), aka: [c.id, cropName(c.id).toLowerCase(), ...(THINGS[c.gives]?.aka || D.food(c.gives)?.aka || [])] }));
  return { items, tools, crops, beds, last };
}
