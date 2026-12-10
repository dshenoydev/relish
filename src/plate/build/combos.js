// Dishes from ingredients and back (docs/plate-builder.md "Combining and splitting"). Foods on the plate that make a
// known dish together sparkle; drag one onto a glowing partner and they merge into that dish. Say a dish name ("dal
// chawal", "shakshuka") and it lands as its usual ingredients, each one editable. A dish's numbers are always the sum
// of its USDA ingredients at the amounts on the plate; the split amounts below are an ordinary home portion, a starting
// point to change, not a claim about anyone's recipe.
//
//   combosOn(items)            -> [{ combo, ids, color }]   dishes the plate can make right now
//   combine(items, match)      -> items with match.ids merged into one dish item (at the first id's spot)
//   splitDish(items, id)       -> items with that dish item replaced by its ingredients
//   comboNamed("dal chawal")   -> combo | null             (exact name or alias)
//   comboItems(combo, times)   -> [{ k, q, unit }]          its usual ingredients
//   buildDish({ name, serves, ing, est, e }) -> registered "dish:…" food (also used by dish.js for recipes)
import { food, gramsOf, defaultAmount, registerFoods, NUTRIENTS, setComboHooks } from "./lib.js";

// need: every group must be on the plate (alternatives split by "|"); also: joins the dish when it's there too.
// split: [key, q, unit] (unit null = the food's usual piece × q).
const GRAIN = "rice|brown-rice", BREAD = "wholewheat-bread|white-bread", EGG = "egg|scrambled-egg|boiled-egg", MILK = "milk|milk-2|soy-milk";
const FRUIT = "apple|banana|orange|mango|grapes|strawberries|blueberries|kiwi|pineapple|papaya|watermelon|pear|peach|pomegranate|guava";
export const COMBOS = [
  { id: "dal-chawal", name: "Dal chawal", e: "🍛", aka: ["dal chawal", "dal rice", "dal bhat", "dal and rice"], need: [GRAIN, "lentils"], also: "ghee|onion|tomato|garlic|ginger|coriander",
    split: [["rice", 1, "cup"], ["lentils", 1, "cup"], ["ghee", 1, "tsp"]] },
  { id: "khichdi", name: "Khichdi", e: "🥣", aka: ["khichdi", "khichri", "kitchari"], need: [GRAIN, "mung"], also: "ghee|ginger|peas|carrot",
    split: [["rice", 0.75, "cup"], ["mung", 0.75, "cup"], ["ghee", 1, "tsp"]] },
  { id: "rajma-chawal", name: "Rajma chawal", e: "🍛", aka: ["rajma chawal", "rajma rice"], need: [GRAIN, "kidney-beans"], also: "onion|tomato|ghee|canola-oil|garlic|ginger",
    split: [["rice", 1, "cup"], ["kidney-beans", 1, "cup"], ["tomato", 1, null], ["onion", 0.5, null], ["canola-oil", 1, "tsp"]] },
  { id: "dal-roti", name: "Dal roti", e: "🫓", aka: ["dal roti", "roti dal", "dal chapati"], need: ["roti|wholewheat-roti", "lentils"], also: "ghee|onion|tomato",
    split: [["wholewheat-roti", 2, null], ["lentils", 1, "cup"], ["ghee", 1, "tsp"]] },
  { id: "chana-masala", name: "Chana masala", e: "🍲", aka: ["chana masala", "chhole", "chickpea curry", "chole masala"], need: ["chickpeas", "tomato|onion"], also: "tomato|onion|garlic|ginger|canola-oil|ghee|coriander",
    split: [["chickpeas", 1, "cup"], ["tomato", 1, null], ["onion", 0.5, null], ["canola-oil", 2, "tsp"]] },
  { id: "aloo-gobi", name: "Aloo gobi", e: "🥘", aka: ["aloo gobi", "aloo gobhi"], need: ["potato", "cauliflower"], also: "onion|tomato|canola-oil|ginger|garlic|coriander",
    split: [["potato", 1, null], ["cauliflower", 1, "cup"], ["onion", 0.5, null], ["canola-oil", 2, "tsp"]] },
  { id: "curd-rice", name: "Curd rice", e: "🍚", aka: ["curd rice", "thayir sadam", "dahi chawal", "yogurt rice"], need: [GRAIN, "yogurt|greek-yogurt"], also: "cucumber|pomegranate|ginger",
    split: [["rice", 1, "cup"], ["yogurt", 0.5, "cup"]] },
  { id: "fried-rice", name: "Egg fried rice", e: "🍳", aka: ["fried rice", "egg fried rice"], need: [GRAIN, EGG], also: "peas|carrot|onion|soy-sauce|canola-oil|garlic",
    split: [["rice", 1, "cup"], ["egg", 1, null], ["peas", 0.25, "cup"], ["carrot", 0.5, null], ["soy-sauce", 1, "tsp"], ["canola-oil", 2, "tsp"]] },
  { id: "rice-beans", name: "Rice and beans", e: "🌯", aka: ["rice and beans", "beans and rice", "arroz con frijoles", "gallo pinto"], need: [GRAIN, "black-beans"], also: "onion|red-pepper|salsa|avocado|olive-oil",
    split: [["rice", 1, "cup"], ["black-beans", 0.75, "cup"], ["onion", 0.25, null], ["salsa", 2, "tbsp"]] },
  { id: "burrito", name: "Bean burrito", e: "🌯", aka: ["burrito", "bean burrito", "burrito bowl"], need: ["flour-tortilla|corn-tortilla", "black-beans|kidney-beans"], also: "rice|cheddar|salsa|avocado|lettuce|onion|red-pepper",
    split: [["flour-tortilla", 1, null], ["black-beans", 0.5, "cup"], ["rice", 0.5, "cup"], ["cheddar", 0.5, "oz"], ["salsa", 2, "tbsp"]] },
  { id: "chicken-rice", name: "Chicken and rice", e: "🍗", aka: ["chicken and rice", "chicken rice", "chicken rice bowl"], need: ["chicken-breast|chicken-thigh", GRAIN], also: "broccoli|soy-sauce|garlic|ginger|olive-oil|canola-oil|green-beans",
    split: [["chicken-breast", 4, "oz"], ["rice", 1, "cup"], ["broccoli", 1, "cup"], ["olive-oil", 1, "tsp"]] },
  { id: "salmon-bowl", name: "Salmon rice bowl", e: "🍣", aka: ["salmon bowl", "salmon rice bowl", "poke bowl", "salmon poke"], need: ["salmon", GRAIN], also: "avocado|cucumber|soy-sauce|seaweed|edamame|sesame",
    split: [["salmon", 3, "oz"], ["rice", 1, "cup"], ["cucumber", 0.5, "cup"], ["avocado", 0.5, null], ["soy-sauce", 1, "tsp"]] },
  { id: "tofu-stir-fry", name: "Tofu stir-fry", e: "🥢", aka: ["tofu stir fry", "tofu stirfry", "stir fried tofu", "stir fry"], need: ["tofu", "broccoli|red-pepper|cabbage|mushrooms|carrot|green-beans"], also: "broccoli|red-pepper|cabbage|mushrooms|carrot|green-beans|soy-sauce|garlic|ginger|rice|noodles|canola-oil|sesame",
    split: [["tofu", 0.5, "cup"], ["broccoli", 1, "cup"], ["red-pepper", 0.5, null], ["soy-sauce", 1, "tbsp"], ["canola-oil", 2, "tsp"]] },
  { id: "miso-soup", name: "Miso soup", e: "🍜", aka: ["miso soup"], need: ["miso", "tofu"], also: "seaweed|onion",
    split: [["miso", 1, "tbsp"], ["tofu", 0.25, "cup"], ["seaweed", 2, "tbsp"], ["water", 1, "cup"]] },
  { id: "pasta-tomato", name: "Pasta al pomodoro", e: "🍝", aka: ["pasta pomodoro", "pasta al pomodoro", "tomato pasta", "spaghetti pomodoro", "pasta with tomato sauce"], need: ["pasta", "tomato"], also: "olive-oil|garlic|parmesan|onion|mozzarella",
    split: [["pasta", 1, "cup"], ["tomato", 2, null], ["olive-oil", 1, "tbsp"], ["garlic", 1, null], ["parmesan", 1, "tbsp"]] },
  { id: "bolognese", name: "Spaghetti bolognese", e: "🍝", aka: ["spaghetti bolognese", "bolognese", "spag bol", "pasta bolognese"], need: ["pasta", "beef-mince|lamb-mince"], also: "tomato|onion|garlic|olive-oil|parmesan|carrot|mushrooms",
    split: [["pasta", 1, "cup"], ["beef-mince", 3, "oz"], ["tomato", 1, null], ["onion", 0.5, null], ["olive-oil", 1, "tsp"]] },
  { id: "mac-cheese", name: "Mac and cheese", e: "🧀", aka: ["mac and cheese", "macaroni cheese", "macaroni and cheese", "mac n cheese"], need: ["pasta", "cheddar"], also: "milk|milk-2|butter",
    split: [["pasta", 1, "cup"], ["cheddar", 1, "oz"], ["milk", 0.25, "cup"], ["butter", 1, "tsp"]] },
  { id: "omelette", name: "Omelette", e: "🍳", aka: ["omelette", "omelet", "masala omelette", "veggie omelette", "vegetable omelette"], need: [EGG, "onion|spinach|mushrooms|red-pepper|cheddar"], also: "onion|spinach|mushrooms|red-pepper|cheddar|tomato|butter|olive-oil|coriander",
    split: [["egg", 2, null], ["onion", 0.25, null], ["spinach", 0.5, "cup"], ["butter", 1, "tsp"]] },
  { id: "shakshuka", name: "Shakshuka", e: "🍳", aka: ["shakshuka", "shakshouka", "eggs in tomato sauce"], need: [EGG, "tomato"], also: "onion|red-pepper|olive-oil|garlic|feta|coriander",
    split: [["egg", 2, null], ["tomato", 2, null], ["onion", 0.5, null], ["red-pepper", 0.5, null], ["olive-oil", 1, "tbsp"]] },
  { id: "eggs-toast", name: "Eggs on toast", e: "🍞", aka: ["eggs on toast", "egg on toast", "egg toast"], need: [EGG, BREAD], also: "butter|avocado|tomato",
    split: [["egg", 2, null], ["wholewheat-bread", 1, null], ["butter", 1, "tsp"]] },
  { id: "avocado-toast", name: "Avocado toast", e: "🥑", aka: ["avocado toast", "avo toast"], need: ["avocado", BREAD], also: "lemon-juice|olive-oil|tomato",
    split: [["wholewheat-bread", 1, null], ["avocado", 0.5, null], ["lemon-juice", 1, "tsp"]] },
  { id: "pb-toast", name: "Peanut butter toast", e: "🥜", aka: ["peanut butter toast", "pb toast", "peanut butter sandwich", "pb and j", "peanut butter and jelly", "peanut butter and jam"], need: ["peanut-butter", BREAD], also: "banana|jam|honey",
    split: [["wholewheat-bread", 2, null], ["peanut-butter", 2, "tbsp"], ["banana", 1, null]] },
  { id: "grilled-cheese", name: "Grilled cheese", e: "🥪", aka: ["grilled cheese", "cheese toastie", "cheese sandwich", "cheese toast"], need: [BREAD, "cheddar|mozzarella"], also: "butter|tomato",
    split: [["white-bread", 2, null], ["cheddar", 1, "oz"], ["butter", 1, "tsp"]] },
  { id: "tuna-sandwich", name: "Tuna sandwich", e: "🥪", aka: ["tuna sandwich", "tuna mayo sandwich", "tuna mayo"], need: ["tuna", BREAD], also: "mayonnaise|lettuce|cucumber|tomato|onion",
    split: [["wholewheat-bread", 2, null], ["tuna", 3, "oz"], ["mayonnaise", 1, "tbsp"], ["lettuce", 0.5, "cup"]] },
  { id: "fish-chips", name: "Fish and chips", e: "🐟", aka: ["fish and chips", "fish n chips", "fish 'n' chips"], need: ["cod|tilapia", "fries"], also: "peas|lemon-juice",
    split: [["cod", 4, "oz"], ["fries", 4, "oz"], ["peas", 0.5, "cup"]] },
  { id: "porridge", name: "Porridge", e: "🥣", aka: ["porridge", "overnight oats", "oats with milk", "oatmeal with milk", "bowl of porridge"], need: ["oats", MILK], also: "banana|blueberries|strawberries|honey|chia|raisins|almonds|walnuts|apple|dates|peanut-butter",
    split: [["oats", 1, "cup"], ["milk", 0.5, "cup"], ["banana", 0.5, null], ["honey", 1, "tsp"]] },
  { id: "parfait", name: "Yogurt parfait", e: "🍨", aka: ["yogurt parfait", "yoghurt parfait", "parfait", "yogurt bowl", "granola bowl"], need: ["yogurt|greek-yogurt", "granola|blueberries|strawberries|banana|mango"], also: "granola|blueberries|strawberries|banana|mango|honey|chia|walnuts|almonds",
    split: [["greek-yogurt", 1, "p:container"], ["granola", 0.25, "cup"], ["blueberries", 0.5, "cup"], ["honey", 1, "tsp"]] },
  { id: "smoothie", name: "Fruit smoothie", e: "🥤", aka: ["smoothie", "fruit smoothie", "banana smoothie", "berry smoothie"], need: ["banana|mango|strawberries|blueberries|pineapple", MILK + "|kefir"], also: "banana|mango|strawberries|blueberries|pineapple|yogurt|greek-yogurt|oats|honey|peanut-butter|spinach|chia",
    split: [["banana", 1, null], ["strawberries", 0.5, "cup"], ["milk", 1, "cup"]] },
  { id: "lassi", name: "Mango lassi", e: "🥭", aka: ["mango lassi", "lassi"], need: ["mango", "yogurt|greek-yogurt"], also: "milk|honey|sugar",
    split: [["mango", 0.5, "cup"], ["yogurt", 0.75, "cup"], ["milk", 0.25, "cup"]] },
  { id: "fruit-salad", name: "Fruit salad", e: "🍓", aka: ["fruit salad", "fruit bowl", "fruit cup"], need: [FRUIT, FRUIT], also: FRUIT + "|lemon-juice|honey",
    split: [["apple", 0.5, null], ["banana", 0.5, null], ["strawberries", 0.5, "cup"], ["grapes", 0.5, "cup"]] },
  { id: "greek-salad", name: "Greek salad", e: "🥗", aka: ["greek salad", "horiatiki"], need: ["tomato", "cucumber", "feta"], also: "onion|olive-oil|red-pepper|lettuce",
    split: [["tomato", 1, null], ["cucumber", 0.5, "cup"], ["feta", 0.25, "cup"], ["onion", 0.25, null], ["olive-oil", 1, "tbsp"]] },
  { id: "kachumber", name: "Kachumber salad", e: "🥗", aka: ["kachumber", "kachumber salad", "kachumbar", "indian salad"], need: ["tomato", "cucumber", "onion"], also: "lemon-juice|coriander",
    split: [["tomato", 1, null], ["cucumber", 0.5, "cup"], ["onion", 0.25, null], ["lemon-juice", 1, "tsp"], ["coriander", 1, "tbsp"]] },
  { id: "green-salad", name: "Green salad", e: "🥗", aka: ["salad", "green salad", "side salad", "garden salad"], need: ["lettuce|spinach|kale", "tomato|cucumber|carrot|red-pepper"], also: "tomato|cucumber|carrot|red-pepper|olive-oil|lemon-juice|avocado|onion|chickpeas|walnuts|sunflower-seeds",
    split: [["lettuce", 1.5, "cup"], ["tomato", 0.5, null], ["cucumber", 0.5, "cup"], ["olive-oil", 1, "tbsp"]] },
];
const BY_ID = new Map(COMBOS.map((c) => [c.id, c]));
const groups = (c) => ({ need: c.need.map((g) => g.split("|")), also: new Set((c.also || "").split("|").filter(Boolean)) });
const normName = (s) => String(s || "").toLowerCase().replace(/[^a-z0-9 ]+/g, " ").replace(/\s+/g, " ").trim();
const NAMES = new Map();
for (const c of COMBOS) for (const n of [c.name, ...c.aka]) NAMES.set(normName(n), c);

export const comboById = (id) => BY_ID.get(id) || null;
/** A combo by its exact name or alias ("dal chawal", "a greek salad" → after the amount is read). */
export const comboNamed = (name) => NAMES.get(normName(name).replace(/^(a|an|the|some|my)\s+/, "")) || null;
/** Multi-word names that contain a joiner ("rice and beans"), so speech doesn't split them in two. */
export const JOINED_NAMES = [...NAMES.keys()].filter((n) => /\b(and|with|n)\b/.test(n));

/** The usual ingredients of a combo, × times: [{ k, q, unit }]. */
export function comboItems(c, times = 1) {
  return c.split.map(([k, q, unit]) => {
    const f = food(k);
    if (!f) return null;
    if (unit) return { k, q: +(q * times).toFixed(3), unit };
    const d = defaultAmount(f);
    return { k, q: +(d.q * q * times).toFixed(3), unit: d.unit };
  }).filter(Boolean);
}

/** Dishes the plate can make now. Each need group takes a different item; `also` items join in. Bigger dishes first;
 *  at most four, each with its own colour (0–3). An item may belong to more than one. */
export function combosOn(items) {
  const plain = items.filter((it) => food(it.k) && !it.k.includes(":"));
  const out = [];
  for (const c of COMBOS) {
    const { need, also } = groups(c);
    const used = new Set();
    let ok = true;
    for (const alts of need) {
      const hit = plain.find((it) => !used.has(it.id) && alts.includes(it.k));
      if (!hit) { ok = false; break; }
      used.add(hit.id);
    }
    if (!ok) continue;
    for (const it of plain) if (!used.has(it.id) && also.has(it.k) && ![...used].some((id) => plain.find((x) => x.id === id)?.k === it.k)) used.add(it.id);
    out.push({ combo: c, ids: items.filter((it) => used.has(it.id)).map((it) => it.id) });
  }
  // a dish that is part of a bigger one on the same foods (green salad inside a greek salad) gives way
  const keep = out.filter((m) => !out.some((o) => o !== m && o.ids.length > m.ids.length && m.ids.every((id) => o.ids.includes(id))));
  return keep.sort((a, b) => b.ids.length - a.ids.length).slice(0, 4).map((m, i) => ({ ...m, color: i }));
}

// ---------- the dish as a food (shared with dish.js) ----------
const DISH_STORE = "relish-dishes-v1";
const KEYS = Object.keys(NUTRIENTS);
const hash = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36); };

/** Build, register and remember a dish food: { name, serves, est, ing: [{ k, q, unit, grams }], e? }. */
export function buildDish(def) {
  const total = def.ing.reduce((a, x) => a + x.grams, 0);
  if (!total) return null;
  const k = "dish:" + hash(def.name + "|" + def.serves + "|" + def.ing.map((x) => `${x.k}*${x.q}*${x.unit}`).join(","));
  if (food(k)) return food(k);
  const n = {}, partial = [];
  for (const key of KEYS) {
    let sum = 0, any = false, missing = false;
    for (const x of def.ing) {
      const v = food(x.k)?.n?.[key];
      if (v == null) { missing = true; continue; }
      any = true; sum += (v * x.grams) / 100;
    }
    n[key] = any ? +((sum / total) * 100).toPrecision(4) : null;
    if (any && missing) partial.push(key);
  }
  const combo = def.combo ? comboById(def.combo) : comboNamed(def.name);
  const rec = {
    k, name: def.name, e: def.e || combo?.e || "🍲", g: "extra", hep: "mixed", aka: [def.name.toLowerCase()], n, ml: null, mlFrom: null,
    p: [["serving", +(total / def.serves).toFixed(1)], ["whole recipe", +total.toFixed(1)]],
    cite: { label: def.est ? "Estimated recipe: ingredients suggested by AI, numbers from USDA/IFCT" : combo && !def.recipe ? "Made on the plate (ingredients from USDA)" : "Your recipe (ingredients from USDA/IFCT)" },
    dish: { serves: def.serves, estimated: !!def.est, partial, ingredients: def.ing, combo: combo?.id || null },
  };
  registerFoods([rec]);
  remember(rec);
  return rec;
}
function remember(rec) {
  try {
    const all = JSON.parse(localStorage.getItem(DISH_STORE) || "{}");
    all[rec.k] = { name: rec.name, serves: rec.dish.serves, est: rec.dish.estimated, ing: rec.dish.ingredients.map((x) => [x.k, x.q, x.unit]), at: Date.now() };
    const keys = Object.keys(all);
    if (keys.length > 60) for (const old of keys.sort((a, b) => all[a].at - all[b].at).slice(0, keys.length - 60)) delete all[old];
    localStorage.setItem(DISH_STORE, JSON.stringify(all));
  } catch { /* private mode or no storage (tests): the dish lives for this visit */ }
}
export const DISH_STORE_KEY = DISH_STORE;

/** The plate amounts of a dish item's ingredients: [{ k, q, unit }] scaled to how much of the dish is on the plate. */
export function dishParts(it) {
  const f = food(it.k);
  const ing = f?.dish?.ingredients;
  if (!ing?.length) return null;
  const total = ing.reduce((a, x) => a + x.grams, 0);
  const share = total ? gramsOf(f, it.q, it.unit) / total : 0;
  return ing.filter((x) => food(x.k)).map((x) => ({ k: x.k, q: +(x.q * share).toFixed(3), unit: x.unit }));
}

// ---------- plate edits ----------
const near = (o, i, n) => {
  if (n < 2) return { x: o.x, y: o.y };
  const a = (i / n) * 2 * Math.PI - Math.PI / 2, r = 0.13;
  return { x: Math.min(0.9, Math.max(0.1, o.x + r * Math.cos(a))), y: Math.min(0.9, Math.max(0.1, o.y + r * Math.sin(a))) };
};
/** Merge match.ids into one dish item placed at `at` (default: the first item's spot). Returns { items, dish, id }. */
export function combine(items, match, { at, id } = {}) {
  const parts = items.filter((it) => match.ids.includes(it.id));
  if (parts.length < 2) return null;
  const ing = parts.map((it) => ({ k: it.k, q: +(+it.q).toFixed(3), unit: it.unit, grams: gramsOf(food(it.k), it.q, it.unit) }));
  const dish = buildDish({ name: match.combo.name, serves: 1, ing, combo: match.combo.id });
  if (!dish) return null;
  const spot = at || { x: parts[0].x, y: parts[0].y };
  const newId = id || "c-" + parts.map((p) => p.id).join("+").slice(0, 40);
  const idx = items.findIndex((it) => it.id === parts[0].id);
  const rest = items.filter((it) => !match.ids.includes(it.id));
  rest.splice(Math.min(idx, rest.length), 0, { id: newId, k: dish.k, q: 1, unit: "p:serving", x: spot.x, y: spot.y });
  return { items: rest, dish, id: newId };
}
/** Replace a dish item by its ingredients, fanned out around where it sat. Returns { items, ids } or null. */
export function splitDish(items, id, { idOf } = {}) {
  const idx = items.findIndex((it) => it.id === id);
  const it = items[idx];
  const parts = it && dishParts(it);
  if (!parts?.length) return null;
  const made = parts.map((p, i) => ({ id: idOf ? idOf(p.k, i) : `${id}-${i}-${p.k}`, ...p, ...near(it, i, parts.length), from: it.k }));
  const out = [...items];
  out.splice(idx, 1, ...made);
  return { items: out, ids: made.map((m) => m.id) };
}

// interpret() (lib.js) reads dish names and "combine / split" through these
setComboHooks({ named: comboNamed, items: comboItems, on: combosOn, combine, split: splitDish, joined: JOINED_NAMES });
