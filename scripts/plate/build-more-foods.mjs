#!/usr/bin/env node
// Compiles src/plate/build/more-foods.json: what the core list and world-foods.json leave out, plus the browse shelves.
//   1. USDA SR Legacy (April 2018): nutrients and weighed portions copied per food. Key "sr:<fdc id>". Baby food, repeat
//      "with salt" rows and the beef/pork/lamb grade-by-grade repeats are left out (counts printed).
//   2. Dishes no table carries (dishes-spec.mjs): every nutrient is the sum of weighed ingredients. Key "rel:<slug>".
//      If ingredients making up 5% or more of the weight have no value for a nutrient, the dish shows it as missing, not 0.
//   3. Diet marks. FNDDS foods: read from USDA's own ingredient list (input_food.csv), all the way down. SR/IFCT: single
//      foods only. Anything with an ingredient we can't see into (bread, sauce, mix, candy) gets NO mark.
//   4. Shelves by cuisine (cuisines.mjs) and scripts/plate/pantry-coverage.json, the coverage table.
//   FOOD_DATA_DIR=C:/Temp/relish-food-data node scripts/plate/build-more-foods.mjs
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { DISHES, ING, ALIAS } from "./dishes-spec.mjs";
import { SHELVES, RULES } from "./cuisines.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const SRC = process.env.FOOD_DATA_DIR || "C:/Temp/relish-food-data";
const SR = path.join(SRC, "sr/FoodData_Central_sr_legacy_food_csv_2018-04");
const FN = path.join(SRC, "fndds/x/FoodData_Central_survey_food_csv_2024-10-31");
const B = path.join(ROOT, "src/plate/build");
const csv = (f) => {
  const t = fs.readFileSync(f, "utf8"), rows = [];
  let row = [], cell = "", q = false;
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (q) { if (c === '"') { if (t[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += c; }
    else if (c === '"') q = true;
    else if (c === ",") { row.push(cell); cell = ""; }
    else if (c === "\n") { row.push(cell.replace(/\r$/, "")); rows.push(row); row = []; cell = ""; }
    else cell += c;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows.slice(1).filter((r) => r[0]);
};
const core = JSON.parse(fs.readFileSync(path.join(B, "foods.json"), "utf8")).foods;
const world = JSON.parse(fs.readFileSync(path.join(B, "world-foods.json"), "utf8"));
const KEYS = world.keys;
const ID = { energy: 1008, protein: 1003, carbs: 1005, fat: 1004, fiber: 1079, sugars: 2000, satfat: 1258, sodium: 1093, potassium: 1092, calcium: 1087, iron: 1089, magnesium: 1090, zinc: 1095, vitaminC: 1162, folate: 1190, vitaminA: 1106, vitaminB12: 1178, vitaminD: 1114 };
const ML = { cup: 236.588, tablespoon: 14.787, tbsp: 14.787, teaspoon: 4.929, tsp: 4.929, "fl oz": 29.574 };
const sig = (x) => (x == null || !Number.isFinite(x) ? null : +(+x).toPrecision(3));

// ---------- diet marks: "v" vegan, "l" vegetarian (dairy, egg or honey), "n" neither, "" can't tell
const strip = (s) => ` ${s.toLowerCase()} `
  .replace(/\(?includes foods for usda's food distribution program\)?/g, " ")
  .replace(/\b(meatless|imitation|vegetarian|vegan|veggie)\b[^,]*/g, " PLANTISH ")
  .replace(/liquid expressed from grated meat and water|coconut meat/g, " plant ")
  .replace(/without (added )?(salt|fat|milk|meat|egg|eggs|cheese)|no (added )?(fat|meat|milk|egg)|fat not added/g, " ")
  .replace(/\b(coconut|soy|almond|rice|oat|cashew|hemp|nut|pea) (milk|cream|yogurt)|soymilk/g, " plantmilk ")
  .replace(/milk, (soy|almond|rice|coconut|oat)|nuts, coconut (milk|cream)/g, " plantmilk ")
  .replace(/\b(peanut|almond|cashew|sesame|sunflower|cocoa|apple|seed|nut|soy|shea) butters?|butter,? ?(beans?|lettuce|squash)|butternut|butterbur|buttercup|butterhead/g, " plantspread ")
  .replace(/eggplants?|cream of (tartar|wheat|rice)|creamed corn|cream style|milkfish/g, (m) => (m === "milkfish" ? " fish " : " plant "))
  .replace(/(kidney|oyster) (beans?|mushrooms?)|mushrooms?, oyster|beans, kidney|beefsteak tomato|beef tomato|goosefoot|chicken ?of the woods|duck potato|hen of the woods|fish ?mint|oyster ?plant|horse ?radish|crab ?apples?|horse ?gram|goose ?berr\w+|lambs? ?quarters|lamb's.?quarters|sea ?weed|turkish|buffalo ?berr\w+|bear ?berr\w+|elder ?berr\w+|pigeon ?peas?|pigeonpeas|cow ?peas?|duck ?weed|hamburger bun/g, " plant ");
const MEAT = /\b(beef|pork|ham|bacon|sausages?|veal|lamb|mutton|goat|venison|deer|elk|moose|caribou|bison|buffalo|bear|boar|rabbit|squirrel|beaver|muskrat|opossum|raccoon|antelope|horse|game meat|meats?|poultry|chicken|turkey|duck|goose|quail|pheasant|squab|pigeon|ostrich|emu|guinea hen|fish\w*|seafood|salmon|tuna|cod|haddock|halibut|tilapia|trout|bass|snapper|mackerel|herring|sardines?|anch\w+|eel|perch|pike|pollock|catfish|carp|whitefish|sheefish|burbot|smelt|shad|roe|caviar|crustaceans?|mollusks?|shrimp|prawns?|crab|lobster|crayfish|clams?|mussels?|oysters?|scallops?|squid|octopus|cuttlefish|conch|snails?|abalone|whelk|sea cucumber|seal|whale|walrus|oopah|frankfurter|bologna|salami|pepperoni|pastrami|bratwurst|chorizo|liver|tripe|tongue|brain|kidneys?|heart|gizzard|giblets|lard|tallow|suet|gelatins?|marshmallows?|steak|broth|stock|bouillon|consomme|worcestershire|frog|turtle|alligator|gravy|pate|jerky|hot dog|animal|drippings|bone)\b/;
const DAIRY = /\b(milk|cheese|butter|cream|yogurt|whey|casein\w*|eggs?|egg whites?|yolks?|mayonnaise|honey|ghee|lactose|custard|kefir|buttermilk|paneer|ice cream|pudding|dulce|margarine|meringue|eggnog)\b/;
const OPAQUE = /\b(bread|breads|rolls?|buns?|cakes?|cookies?|crackers?|cand\w+|commercial\w*|prepared|sauces?|soups?|mix|mixes|margarine|dressings?|snacks?|pies?|pastry|pastries|chocolate|cereals? ready|cereals|bars?|frozen dessert|formula|gravy|tortillas?|doughnuts?|donuts?|bagels?|muffins?|biscuits?|waffles?|pancakes?|restaurant|fast foods?|refried|stuffing|croutons|toppings?|frostings?|syrups?|spread|shortening|beverages?|shake|nfs|ns as|supplement|powder|chips?|puffs|pizza|noodles?|burger|bun|substitute|whiteners?|creamer|desserts?|gum|jell\w*|protein|PLANTISH|fortified|seasoning|hummus|salad|falafel|energy drink|wine|beer|sherbet|egg ?rolls?|tamales?|filled|filling|flavou?red|novelties|meal replacement|toppin\w*)\b/i;
const SAFE = /water|tap|soy sauce|syrups, maple|corn syrup|vinegar|tofu|coffee|tea|olives|cocoa, dry powder|curry powder|garlic powder|onion powder|mustard, prepared|baking powder|chili powder|tomato powder|juice|orange juice|peanut butter|tahini|rice noodles|soybean|shortening, vegetable|shortening.*soybean|oil,/i;
// A mark is only given where the food's USDA category makes it safe: plants as plants, dairy and eggs as vegetarian.
// Brand-name, baked, restaurant, snack and mixed foods get no mark, because their ingredients aren't listed.
const PLANT_CAT = new Set(["Fruits and Fruit Juices", "Vegetables and Vegetable Products", "Legumes and Legume Products", "Nut and Seed Products", "Spices and Herbs", "Cereal Grains and Pasta"]);
const ANIMAL_CAT = new Set(["Poultry Products", "Sausages and Luncheon Meats", "Pork Products", "Beef Products", "Finfish and Shellfish Products", "Lamb, Veal, and Game Products"]);
const BRAND = /\b[A-Z]{4,}\b|'S\b/;
const PLAIN = /^(Sugars?,|Sweeteners, tabletop, (aspartame|sucralose|saccharin)|Syrups, (maple|corn|sorghum|malt|table blends, (cane|corn))|Molasses|Water, (tap|bottled)|Beverages, (water|coffee, (brewed|instant, regular)|tea, (black|green|herb|instant, unsweetened))|Leavening agents|Salt, table|Vinegar|Soy sauce|Sauce, (hoisin|salsa|ready-to-serve, (pepper|salsa))|Cocoa, dry powder|Alcoholic beverage, (wine|beer|distilled)|Oil, (?!industrial)|Shortening, vegetable|Yeast extract spread|Tofu|Baking chocolate, unsweetened)/i;
const NOT_PLAIN = /french fried|fried, crinkle|imitation|prepared from|textured|bacon bits|egg noodles?|noodles, egg|au gratin|scalloped|salad|fresh-refrigerated|breaded|omega-3|^beans, (baked|chili)/i;
const FISH_OIL = /^(Oil, |Fish oil)/;
const srDiet = (desc, cat) => {
  const s = strip(desc), meat = MEAT.test(s);
  if (/PLANTISH/.test(s)) return "";
  if (ANIMAL_CAT.has(cat) || meat) return "n";
  const l = DAIRY.test(s);
  if (cat === "Dairy and Egg Products") return BRAND.test(desc) || OPAQUE.test(s.replace(/powder|spread|syrups?|flavou?red/g, "")) ? "" : "l";
  if (/^Honey$/.test(desc) || /^Butter, (salted|without|stick|light|whipped)/.test(desc) || /^(Butter|Ghee|Butter oil)/.test(desc)) return "l";
  if (PLAIN.test(desc) && !BRAND.test(desc)) return l ? "l" : FISH_OIL.test(desc) && /seal|whale|fish|beluga|oogruk|bear/i.test(desc) ? "n" : "v";
  if (!PLANT_CAT.has(cat) || BRAND.test(desc.replace(/DHA|USDA/g, "")) || NOT_PLAIN.test(desc)) return /egg noodles?|noodles, egg/i.test(desc) ? "l" : "";
  if (OPAQUE.test(s) && !SAFE.test(desc)) return "";
  return l ? "l" : "v";
};
const ifctDiet = (row) => { const [, name, e, g] = row; if (g === "protein") return /^eggs?\b/i.test(name) && !/fish/i.test(name) ? (/country|poultry|quail|duck|hen|egg/i.test(name) ? "l" : "") : "n"; if (g === "dairy" || e === "🧈") return "l"; return /\b(fish|meat|honey)\b/i.test(name) ? "" : "v"; };
const cat = new Map(csv(path.join(SR, "food_category.csv")).map((r) => [r[0], r[2]]));
const srFood = csv(path.join(SR, "food.csv")).map(([fdc, , desc, c]) => ({ fdc, desc, cat: cat.get(c) || "" }));
const srByFdc = new Map(srFood.map((f) => [f.fdc, f]));
const byNdb = new Map(csv(path.join(SR, "sr_legacy_food.csv")).map((r) => [String(+r[1]), srByFdc.get(r[0])]));
const unseen = new Map();
const worst = (a) => (a.includes("n") ? "n" : a.includes("") || !a.length ? "" : a.includes("l") ? "l" : "v");
const fnDesc = new Map(csv(path.join(FN, "food.csv")).map((r) => [r[0], r[2]]));
const inputs = new Map();
for (const r of csv(path.join(FN, "input_food.csv"))) (inputs.get(r[1]) || inputs.set(r[1], []).get(r[1])).push({ fdc: r[2], code: r[5], desc: r[6] });
const fdcByDesc = new Map([...fnDesc].map(([id, d]) => [d, id]));
const memo = new Map();
const dietFndds = (fdc) => {
  if (memo.has(fdc)) return memo.get(fdc);
  memo.set(fdc, "");
  const title = strip(fnDesc.get(fdc) || ""), name = MEAT.test(title) ? "n" : DAIRY.test(title) ? "l" : "v";
  const list = (inputs.get(fdc) || []).map((x) => {
    const sub = x.fdc && inputs.has(x.fdc) ? x.fdc : fdcByDesc.get(x.desc);
    if (sub && sub !== fdc && inputs.has(sub)) return dietFndds(sub);
    const f = byNdb.get(String(+x.code));
    if (f) return srDiet(f.desc, f.cat);
    unseen.set(x.desc, (unseen.get(x.desc) || 0) + 1);      // newer than SR Legacy: no category, so no mark unless it's clearly animal
    return MEAT.test(strip(x.desc)) ? "n" : "";
  });
  let d = worst(list);
  if (name === "n") d = "n";                       // the food's own name says meat or fish
  else if (name === "l" && d === "v") d = "l";
  memo.set(fdc, d);
  return d;
};

// ---------- 1. USDA SR Legacy
const nBy = new Map(srFood.map((f) => [f.fdc, {}]));
const idKey = new Map(Object.entries(ID).map(([k, v]) => [String(v), k]));
for (const r of csv(path.join(SR, "food_nutrient.csv"))) { const k = idKey.get(r[2]); if (k && r[3] !== "" && nBy.has(r[1])) nBy.get(r[1])[k] = +r[3]; }
const unitName = new Map(csv(path.join(SR, "measure_unit.csv")).map((r) => [r[0], r[1]]));
const pBy = new Map();
for (const [, fdc, , amount, unit, desc, mod, g] of csv(path.join(SR, "food_portion.csv"))) if (+g > 0 && +amount > 0) (pBy.get(fdc) || pBy.set(fdc, []).get(fdc)).push({ a: +amount, t: `${unit === "9999" ? "" : unitName.get(unit) || ""} ${mod || desc}`.trim(), g: +g });
const GROUP = {
  "Dairy and Egg Products": ["dairy", "dairy", "🥛"], "Spices and Herbs": ["extra", "extra", "🌿"], "Fats and Oils": ["fat", "fat", "🫒"], "Poultry Products": ["protein", "protein", "🍗"],
  "Soups, Sauces, and Gravies": ["extra", "mixed", "🍲"], "Sausages and Luncheon Meats": ["protein", "processed", "🥓"], "Breakfast Cereals": ["grain", "refined", "🥣"], "Fruits and Fruit Juices": ["fruit", "fruit", "🍈"],
  "Pork Products": ["protein", "red", "🥩"], "Vegetables and Vegetable Products": ["veg", "veg", "🥬"], "Nut and Seed Products": ["nut", "protein", "🥜"], "Beef Products": ["protein", "red", "🥩"], Beverages: ["extra", "extra", "🥤"],
  "Finfish and Shellfish Products": ["protein", "protein", "🐟"], "Legumes and Legume Products": ["pulse", "protein", "🫘"], "Lamb, Veal, and Game Products": ["protein", "red", "🥩"], "Baked Products": ["grain", "refined", "🍞"], Sweets: ["extra", "extra", "🍬"],
  "Cereal Grains and Pasta": ["grain", "refined", "🌾"], "Fast Foods": ["extra", "mixed", "🍔"], "Meals, Entrees, and Side Dishes": ["extra", "mixed", "🍽️"], Snacks: ["extra", "extra", "🍘"],
  "American Indian/Alaska Native Foods": ["extra", "mixed", "🌽"], "Restaurant Foods": ["extra", "mixed", "🍽️"],
};
const WHOLE = /\bwhole[ -]?(wheat|grain)|brown rice|rice, brown|\boats?\b|quinoa|bulgur|barley|millet|buckwheat|\brye\b|wild rice|amaranth|teff|sorghum|spelt|kamut|farro/i;
const coreFdc = new Set(core.map((f) => String(f.fdc)));
const worldNames = new Set(world.foods.map((f) => f[1].toLowerCase()));
const dropped = { baby: 0, salt: 0, grade: 0, dup: 0, noEnergy: 0 };
const srRows = [];
for (const f of srFood) {
  const n = nBy.get(f.fdc), G = GROUP[f.cat];
  if (!G) { dropped.baby++; continue; }
  if (coreFdc.has(f.fdc)) { dropped.dup++; continue; }
  if (n.energy == null) { dropped.noEnergy++; continue; }
  if (/, with salt\b/i.test(f.desc) && !/Salt, /.test(f.desc)) { dropped.salt++; continue; }
  if (/Beef Products|Pork Products|Lamb, Veal/.test(f.cat) && /\b(choice|select|prime)\b|trimmed to 1\/[48]|separable (lean only|fat)|imported|New Zealand|Australian|enhanced/i.test(f.desc)) { dropped.grade++; continue; }
  let name = f.desc.replace(/\s*\(Includes foods for USDA's Food Distribution Program\)/i, "").replace(/, without salt\b/i, "").replace(/\s+/g, " ").trim();
  if (worldNames.has(name.toLowerCase())) { dropped.dup++; continue; }
  let [g, hep, e] = G;
  if (g === "grain" && WHOLE.test(name)) hep = "whole";
  if (/^Egg/.test(name)) { g = "protein"; hep = "protein"; e = "🥚"; }
  if (/^Cheese(?! puffs)/.test(name)) { hep = "red"; e = "🧀"; }
  if (/^Butter(?!bur)/.test(name)) { g = "fat"; hep = "butter"; e = "🧈"; }
  if (/^Oil, /.test(name) && !/coconut|palm|seal|whale/i.test(name)) hep = "oil";
  if (/juice/i.test(name) && g === "fruit") { hep = "juice"; e = "🧃"; }
  if (/^Potato/.test(name) && g === "veg") { g = "grain"; hep = "potato"; e = "🥔"; }
  if (/mushroom/i.test(name) && g === "veg") e = "🍄";
  if (/^(Crustaceans|Mollusks)/.test(name)) e = "🦐";
  if (f.cat.startsWith("American Indian")) {
    if (/^Fish, /.test(name) || (/\b(meat|raw|dried|smoked|cooked)\b/i.test(name) && MEAT.test(strip(name)))) { g = "protein"; hep = "protein"; e = /fish|salmon|whitefish|smelt|herring|pike/i.test(name) ? "🐟" : "🥩"; }
    else if (/berr|fruit|prickly/i.test(name)) { g = "fruit"; hep = "fruit"; e = "🫐"; }
    else if (/squash|greens|leaves|fireweed|willow|sourdock|celery|kelp|cactus|root|chiles/i.test(name)) { g = "veg"; hep = "veg"; e = "🌿"; }
  }
  // foods whose USDA category puts them on the wrong part of the plate (scripts/plate/test-section.mjs checks these)
  const move = (to) => { [g, hep, e] = to; };
  if (g === "pulse" && /soymilk|soy yogurt|soy creamer|\bcreamer\b|tofu yogurt/i.test(name)) move(["dairy", "dairy", "🥛"]);   // like the core soy milk
  if (/cellophane|^Vermicelli, made from soy/i.test(name)) move(["grain", "refined", "🍜"]);                             // starch noodles
  if (/^Carob flour/.test(name)) move(["extra", "extra", "🍫"]);
  if (/^Egg rolls/.test(name)) move(["extra", "mixed", "🥟"]);
  if (/^Egg custards/.test(name)) move(["extra", "extra", "🍮"]);
  if (/^Nuts, coconut water/.test(name)) move(["extra", "drink", "🥥"]);
  if (/^Nuts, coconut (cream|milk)/.test(name)) move(["fat", "fat", "🥥"]);
  // American Indian / Alaska Native entries that are one food, not a dish: off the middle of the plate
  if (f.cat.startsWith("American Indian") && hep === "mixed") {
    if (/^(Octopus|Cockles|Chiton|Ascidians|Oopah|Sea cucumber)|^(Moose|Owl),|^(Sea lion|Seal)[^(]*(liver|kidney|heart)/.test(name)) move(["protein", "protein", "🥩"]);
    else if (/^(Melon|Chokecherries|Plums|Rose Hips)/.test(name)) move(["fruit", "fruit", "🫐"]);
    else if (/^(Lambsquarters|Stinging Nettles|Prairie Turnips|Cattail|Agave|Mouse nuts)/.test(name)) move(["veg", "veg", "🌿"]);
    else if (/^(Pinon Nuts|Hazelnuts)/.test(name)) move(["nut", "protein", "🥜"]);
    else if (/^(Corn|Cornmeal|Mush|Bread|Frybread|Piki|Tennis Bread)\b|^Tortilla, blue/.test(name)) move(["grain", "refined", "🌽"]);
    else if (/^Oil,|blubber|^Sea lion, Steller, fat/.test(name)) move(["fat", "fat", "🫗"]);
    else if (/^Tea,/.test(name)) move(["extra", "drink", "🍵"]);
  }
  let ml = null, mlFrom = null; const p = [];
  for (const x of pBy.get(f.fdc) || []) {
    const m = /^(cup|tablespoon|tbsp|teaspoon|tsp|fl oz)s?\b[\s,]*(.*)$/i.exec(x.t);
    if (m) { if (!ml || (m[1].toLowerCase() === "cup" && !/cup/.test(mlFrom))) { ml = +(x.g / x.a / ML[m[1].toLowerCase()]).toFixed(4); mlFrom = `${x.a} ${x.t} = ${x.g} g`; } continue; }
    const label = x.t.replace(/\(.*?\)|\(.*$/g, "").replace(/\s+/g, " ").replace(/,\s*$/, "").trim();
    if (!label || label.length > 26 || /\b(oz|lb|ounces?|pounds?|package|container|cubic inch)\b/i.test(label) || p.some((y) => y[0] === label)) continue;
    p.push([label, +(x.g / x.a).toFixed(1)]);
  }
  const parts = f.desc.split(",").map((s) => s.trim().toLowerCase());
  const aka = [...new Set([parts.slice(0, 2).reverse().join(" "), parts[0].endsWith("s") ? parts[0] : ""])].filter(Boolean);
  srRows.push({ d: srDiet(f.desc, f.cat), row: [`sr:${f.fdc}`, name, e, g, hep, KEYS.map((k) => sig(n[k])), ml, p.slice(0, 4), aka.join("|"), mlFrom, +f.fdc] });
}

// ---------- 2. dishes from weighed ingredients
const srByDesc = new Map(srFood.map((f) => [f.desc.replace(/\s+/g, " ").trim().toLowerCase(), f]));
const coreDiet = (f) => { const x = srByFdc.get(String(f.fdc)); return x ? srDiet(x.desc, x.cat) : ""; };
const coreBy = new Map(core.map((f) => [f.k, f])), worldBy = new Map(world.foods.map((f) => [f[0], f]));
const srKept = new Map(srRows.map((x) => [x.row[0], x.row]));
const problems = [];
const ingredient = (name) => {
  if (coreBy.has(name)) { const f = coreBy.get(name); return { k: name, label: f.name, n: f.n, d: coreDiet(f) }; }
  if (worldBy.has(name)) { const f = worldBy.get(name); return { k: name, label: f[1], n: Object.fromEntries(KEYS.map((k, i) => [k, f[5][i]])), d: name.startsWith("fndds") ? dietFndds(String(f[10])) : ifctDiet(f) }; }
  const want = ING[name], f = want && srByDesc.get(want.toLowerCase());
  if (!f) { problems.push(`no ingredient "${name}"${want ? ` (${want})` : ""}`); return null; }
  const c = core.find((x) => String(x.fdc) === f.fdc);
  if (!c && !srKept.has(`sr:${f.fdc}`)) {           // filtered out above, but a dish needs it
    const G = GROUP[f.cat]; const row = [`sr:${f.fdc}`, f.desc, G[2], G[0], G[1], KEYS.map((k) => sig(nBy.get(f.fdc)[k])), null, [], "", null, +f.fdc];
    srRows.push({ d: srDiet(f.desc, f.cat), row }); srKept.set(row[0], row);
  }
  return { k: c ? c.k : `sr:${f.fdc}`, label: c ? c.name : f.desc, n: nBy.get(f.fdc), d: srDiet(f.desc, f.cat) };
};
const dishRows = [], dishShelf = new Map();
for (const line of DISHES.trim().split("\n")) {
  const [slug, name, e, shelf, diet, aka, list] = line.split(" | ").length === 7 ? line.split(" | ").map((s) => s.trim()) : line.split("|").map((s) => s.trim());
  const ing = (list || "").split(",").map((s) => { const i = s.trim().lastIndexOf(" "); const f = ingredient(s.trim().slice(0, i)); return f && { ...f, g: +s.trim().slice(i + 1) }; }).filter(Boolean);
  const total = ing.reduce((a, x) => a + x.g, 0);
  if (!list || !(total > 0)) { problems.push(`bad line: ${slug}`); continue; }
  const n = KEYS.map((key) => {
    let sum = 0, lost = 0;
    for (const x of ing) { const v = x.n[key]; if (v == null) { if (x.k !== "water") lost += x.g; } else sum += (v * x.g) / 100; }
    return lost / total >= 0.05 ? null : sig((sum / total) * 100);
  });
  const worstD = worst(ing.map((x) => x.d));
  // the mark typed in the spec must never claim more than the ingredients allow
  if ((diet === "v" && /n|l/.test(worstD)) || (diet === "l" && worstD === "n")) problems.push(`${slug}: marked "${diet}" but ingredients say "${worstD}": ${ing.filter((x) => x.d === "n" || x.d === "l").map((x) => x.label)}`);
  if (diet === "" && worstD !== "n") problems.push(`${slug}: marked as having meat or fish, but none found`);
  dishShelf.set(`rel:${slug}`, shelf);
  dishRows.push({ d: diet || "n", ing: ing.map((x) => [x.k, x.g]), row: [`rel:${slug}`, name, e, "extra", "mixed", n, null, [["serving", total]], aka.split(";").map((s) => s.trim().toLowerCase()).filter(Boolean).join("|"), null, null] });
}

// ---------- 3 + 4. marks and shelves over core + world + this file
const more = [...dishRows, ...srRows];
const all = [
  ...core.map((f) => ({ k: f.k, name: f.name, aka: f.aka.join(" | "), d: coreDiet(f), raw: f.name + " | " + (f.usda || "") })),
  ...world.foods.map((f) => ({ k: f[0], name: f[1], aka: "", d: f[0].startsWith("fndds") ? dietFndds(String(f[10])) : ifctDiet(f), raw: f[1] })),
  ...more.map((x) => ({ k: x.row[0], name: x.row[1], aka: "", d: x.d, raw: x.row[1] })),
];
for (const [k, v] of Object.entries(ALIAS)) if (v && !all.some((f) => f.k === k)) problems.push(`alias for a food that isn't here: ${k} (${v})`);
const base = (s) => s.toLowerCase().replace(/\(.*?\)/g, "").split(",").slice(0, 2).join(",").replace(/\b(raw|cooked|boiled|frozen|canned|dried|fresh|with|no|from|and|plain|nfs|ns)\b.*$/, "").replace(/s\b/g, "").replace(/[^a-z]+/g, " ").trim();
const shelves = {};
const VEG = ["veg-dishes", "Vegan and vegetarian swaps", "🌱"];
const order = [["vegan", VEG[1], VEG[2]], ...SHELVES];
const isMix = (f) => f.k.startsWith("rel:") ? 0 : f.k.includes(":") ? 2 : 1;
for (const [id] of order) {
  const test = id === "vegan" ? (f) => dishShelf.get(f.k) === "vegan" || /\b(tofu|tempeh|seitan|meatless|vegetarian|veggie|vegan|soy ?milk|almond milk|oat milk|coconut milk|rice milk|soybean curd|edamame|hummus|falafel|nut butter|almond butter|cashew butter|yeast extract|textured|plant-based|soyburger|natto|miso|bean burger)\b/i.test(f.name) && f.d !== "n"
    : (f) => (f.k.startsWith("rel:") ? dishShelf.get(f.k) === id || (id === "american" && dishShelf.get(f.k) === "indigenous" && false) : RULES[id].test(f.raw) || (id === "southasia" && f.k.startsWith("ifct:")));
  const seen = new Map();
  for (const f of all.filter(test)) {
    const b = base(f.name) || f.name.toLowerCase(), old = seen.get(b);
    if (!old || isMix(f) < isMix(old) || (isMix(f) === isMix(old) && f.name.length < old.name.length)) seen.set(b, f);
  }
  shelves[id] = [...seen.values()].sort((a, b) => isMix(a) - isMix(b) || a.name.length - b.name.length || a.name.localeCompare(b.name)).map((f) => f.k);
}
const dietOf = new Map(all.map((f) => [f.k, f.d]));
const coverage = order.map(([id, label]) => { const ks = shelves[id], c = (m) => ks.filter((k) => dietOf.get(k) === m).length; return { id, label, foods: ks.length, vegan: c("v"), vegetarian: c("l"), meatOrFish: c("n"), notMarked: c(""), dishesWorkedOut: ks.filter((k) => k.startsWith("rel:")).length }; });
const json = {
  about: "Generated by scripts/plate/build-more-foods.mjs. Do not edit by hand. Rows as in world-foods.json; `ing` = ingredients and grams of rel: dishes; `diet` = keys marked vegan (v) or vegetarian (l); no mark = not known or not vegetarian.",
  sources: { sr: { name: "USDA National Nutrient Database for Standard Reference, Legacy release (April 2018)", url: "https://fdc.nal.usda.gov/download-datasets" } },
  keys: KEYS, foods: more.map((x) => x.row), ing: Object.fromEntries(dishRows.map((x) => [x.row[0], x.ing])),
  alias: Object.fromEntries(Object.entries(ALIAS).filter(([, v]) => v).map(([k, v]) => [k, v.split(";").join("|")])),
  shelves: order.map(([id, label, e]) => ({ id, label, e, foods: shelves[id] })),
  diet: { v: all.filter((f) => f.d === "v").map((f) => f.k).join(" "), l: all.filter((f) => f.d === "l").map((f) => f.k).join(" ") },
};
if (problems.length) { console.error(problems.join("\n")); if (!process.argv.includes("--force")) process.exit(1); }
const outDir = process.env.OUT_DIR || B;
fs.writeFileSync(path.join(outDir, "more-foods.json"), JSON.stringify(json));
fs.writeFileSync(path.join(process.env.OUT_DIR || path.dirname(fileURLToPath(import.meta.url)), "pantry-coverage.json"), JSON.stringify({ total: all.length, core: core.length, fndds: world.foods.filter((f) => f[0].startsWith("fndds")).length, ifct: world.foods.filter((f) => f[0].startsWith("ifct")).length, sr: srRows.length, dishes: dishRows.length, dropped, vegan: all.filter((f) => f.d === "v").length, vegetarian: all.filter((f) => f.d === "l").length, rows: coverage }, null, 1));
console.log(all.length, "foods:", srRows.length, "SR,", dishRows.length, "dishes; left out", JSON.stringify(dropped));
console.table(coverage);
if (process.argv.includes("--unseen")) console.log([...unseen].sort((a, b) => b[1] - a[1]).slice(0, 80));
if (process.argv.includes("--dishes")) for (const x of dishRows) { const g = x.row[7][0][1], v = (i) => Math.round(((x.row[5][i] ?? NaN) * g) / 100); console.log(x.row[1].padEnd(44), `${g} g  ${v(0)} kcal  P${v(1)} C${v(2)} F${v(3)}  Na${v(7)}`, x.row[5].map((y, i) => (y == null ? KEYS[i] : "")).filter(Boolean).join(",")); }
