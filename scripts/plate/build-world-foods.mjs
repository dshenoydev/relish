#!/usr/bin/env node
// Compiles src/plate/build/world-foods.json: the plate builder's "world pantry", lazy-loaded only when a search misses
// the core list (src/plate/build/world.js). Two public food tables, every number copied, none typed by hand:
//   USDA FNDDS 2021–2023 (FoodData Central "Survey (FNDDS)" CSV, published 2024-10-31): ~5,400 foods as eaten, incl.
//     mixed and world dishes (biryani, dal, idli, dosa, pho, pad thai, sushi, tamales, injera…) WITH USDA portion weights
//     ("1 cup", "1 piece"). Key "fndds:<food code>".
//   IFCT 2017 (Indian Food Composition Tables, ICMR-NIN) via npm @ifct2017/compositions: 528 raw Indian foods with
//     local names. No household measures are published, so IFCT foods are grams only. Key "ifct:<code>".
//
//   FOOD_DATA_DIR=C:/Temp/relish-food-data node scripts/plate/build-world-foods.mjs
// FOOD_DATA_DIR must hold:
//   fndds/x/FoodData_Central_survey_food_csv_2024-10-31/*.csv
//     curl -L -o survey.zip https://fdc.nal.usda.gov/fdc-datasets/FoodData_Central_survey_food_csv_2024-10-31.zip
//     unzip survey.zip -d x
//   ifct/node_modules/@ifct2017/compositions/index.csv
//     mkdir ifct && cd ifct && npm init -y && npm install --ignore-scripts @ifct2017/compositions
// The JSON is committed; the site never needs these inputs.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const SRC = process.env.FOOD_DATA_DIR || "C:/Temp/relish-food-data";
const FN = path.join(SRC, "fndds/x/FoodData_Central_survey_food_csv_2024-10-31");
const OUT = path.join(ROOT, "src/plate/build/world-foods.json");

function parseCSV(text) {
  const rows = [];
  let row = [], cell = "", q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; }
      else cell += c;
    } else if (c === '"') q = true;
    else if (c === ",") { row.push(cell); cell = ""; }
    else if (c === "\n") { row.push(cell.replace(/\r$/, "")); rows.push(row); row = []; cell = ""; }
    else cell += c;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows;
}
const readCSV = (f) => parseCSV(fs.readFileSync(f, "utf8"));

// the same nutrient keys and units as src/plate/build/foods.json (order = the "n" arrays below)
const KEYS = ["energy", "protein", "carbs", "fat", "fiber", "sugars", "satfat", "sodium", "potassium", "calcium", "iron", "magnesium", "zinc", "vitaminC", "folate", "vitaminA", "vitaminB12", "vitaminD"];
// FNDDS food_nutrient.csv uses USDA nutrient NUMBERS (208 = energy kcal, …), checked against its nutrient.csv
const FN_NBR = { energy: 208, protein: 203, carbs: 205, fat: 204, fiber: 291, sugars: 269, satfat: 606, sodium: 307, potassium: 306, calcium: 301, iron: 303, magnesium: 304, zinc: 309, vitaminC: 401, folate: 435, vitaminA: 320, vitaminB12: 418, vitaminD: 328 };
const ML = { cup: 236.588, tbsp: 14.787, tsp: 4.929, "fl oz": 29.574 };
const sig = (x) => (x == null || !Number.isFinite(x) ? null : +(+x).toPrecision(3));

// ---------- FNDDS: WWEIA category -> [lib group, Healthy Eating Plate group, emoji]; omitted codes are left out
const CAT = {};
const set = (codes, v) => codes.forEach((c) => (CAT[c] = v));
set([1002, 1004, 1006, 1008, 1202, 1204, 1206, 1208, 1902], ["dairy", "dairy", "🥛"]);
set([1402], ["extra", "sugary", "🥤"]);
set([1602, 1604], ["dairy", "red", "🧀"]);
set([1820, 1822, 1904], ["dairy", "dairy", "🥛"]);
set([2002, 2004, 2008, 2010], ["protein", "red", "🥩"]);
set([2006], ["protein", "red", "🥩"]);
set([2202, 2204, 2206], ["protein", "protein", "🍗"]);
set([2402], ["protein", "protein", "🐟"]);
set([2404], ["protein", "protein", "🦐"]);
set([2502], ["protein", "protein", "🥚"]);
set([2602, 2604, 2606, 2608], ["protein", "processed", "🥓"]);
set([2802, 2806], ["pulse", "protein", "🫘"]);
set([2804], ["nut", "protein", "🥜"]);
set([3002, 3004, 3006, 3104], ["extra", "mixed", "🍲"]);
set([3102], ["extra", "mixed", "🍛"]);
set([3202], ["extra", "mixed", "🍛"]);
set([3204, 3206], ["extra", "mixed", "🍝"]);
set([3208], ["extra", "mixed", "🥟"]);
set([3402, 3808], ["extra", "mixed", "🍜"]);
set([3404], ["extra", "mixed", "🥘"]);
set([3406], ["extra", "mixed", "🍣"]);
set([3502, 3504, 3506], ["extra", "mixed", "🌮"]);
set([3602], ["extra", "mixed", "🍕"]);
set([3702], ["extra", "mixed", "🍔"]);
set([3703, 3704, 3706, 3720, 3722, 3730, 3740, 3742, 3744], ["extra", "mixed", "🥪"]);
set([3804, 3806], ["extra", "mixed", "🍲"]);
set([4002], ["grain", "refined", "🍚"]);
set([4004], ["grain", "refined", "🍝"]);
set([4202, 4204, 4206, 4208], ["grain", "refined", "🍞"]);
set([4402, 4404], ["grain", "refined", "🥞"]);
set([4602, 4604, 4804], ["grain", "refined", "🥣"]);
set([4802], ["grain", "whole", "🥣"]);
set([5002, 5004, 5008, 5202, 5204, 5402, 5404], ["extra", "extra", "🍘"]);
set([5006], ["grain", "whole", "🍿"]);
set([5502, 5504, 5506], ["extra", "extra", "🍰"]);
set([5702, 5704], ["extra", "extra", "🍫"]);
set([5802, 5804, 5806], ["extra", "extra", "🍨"]);
set([6002], ["fruit", "fruit", "🍎"]); set([6004], ["fruit", "fruit", "🍌"]); set([6006], ["fruit", "fruit", "🍇"]);
set([6008], ["fruit", "fruit", "🍑"]); set([6009], ["fruit", "fruit", "🍓"]); set([6011], ["fruit", "fruit", "🫐"]);
set([6012], ["fruit", "fruit", "🍊"]); set([6014], ["fruit", "fruit", "🍉"]); set([6016], ["fruit", "fruit", "🍇"]);
set([6018], ["fruit", "fruit", "🍈"]); set([6020], ["fruit", "fruit", "🍐"]); set([6022], ["fruit", "fruit", "🍍"]); set([6024], ["fruit", "fruit", "🥭"]);
set([6402], ["veg", "veg", "🍅"]); set([6404], ["veg", "veg", "🥕"]); set([6406], ["veg", "veg", "🎃"]); set([6407], ["veg", "veg", "🥦"]);
set([6409, 6411], ["veg", "veg", "🥬"]); set([6410, 6432], ["veg", "veg", "🥗"]); set([6412], ["veg", "veg", "🫛"]); set([6413], ["veg", "veg", "🥬"]);
set([6414], ["veg", "veg", "🧅"]); set([6416], ["veg", "veg", "🌽"]); set([6418], ["veg", "veg", "🍠"]); set([6420, 6430, 6489], ["veg", "veg", "🥗"]);
set([6802, 6806], ["grain", "potato", "🥔"]); set([6804], ["grain", "potato", "🍟"]);
set([7002, 7004, 7006, 7008], ["fruit", "juice", "🧃"]);
set([7102, 7104, 7106, 7208, 7220], ["extra", "extra", "🥤"]);
set([7202, 7204, 7206], ["extra", "sugary", "🥤"]);
set([7302], ["extra", "drink", "☕"]); set([7304], ["extra", "drink", "🍵"]);
set([7502, 7504, 7506], ["extra", "extra", "🍷"]);
set([7702, 7704, 7802, 7804], ["extra", "drink", "💧"]);
set([8002, 8006, 8008], ["fat", "butter", "🧈"]); set([8004], ["fat", "fat", "🧈"]);
set([8010], ["extra", "extra", "🥚"]); set([8012], ["fat", "fat", "🫒"]);
set([8402, 8404, 8406, 8408, 8410, 8412], ["extra", "extra", "🫙"]);
set([8802, 8804, 8806], ["extra", "extra", "🍯"]);
set([9999], ["extra", "extra", "🍽️"]);
const WHOLE = /\bwhole[ -]?(wheat|grain)|\bbrown rice|\brice, brown|\boat|\bquinoa|\bbulgur|\bbarley|\bmillet|\bbuckwheat|\brye\b|\bwild rice|\bamaranth|\bteff/i;

function fndds() {
  const food = readCSV(path.join(FN, "food.csv")).slice(1).filter((r) => r[0]);
  const code = new Map(readCSV(path.join(FN, "survey_fndds_food.csv")).slice(1).filter((r) => r[0]).map((r) => [r[0], r[1]]));
  const want = new Map();
  for (const [fdc, , desc, cat] of food) {
    const c = CAT[+cat];
    if (!c || !code.has(fdc)) continue;
    want.set(fdc, { desc, cat: +cat, c });
  }
  const nbrKey = new Map(Object.entries(FN_NBR).map(([k, n]) => [String(n), k]));
  const n = new Map([...want.keys()].map((id) => [id, {}]));
  for (const r of readCSV(path.join(FN, "food_nutrient.csv")).slice(1)) {
    const row = n.get(r[1]);
    if (!row) continue;
    const k = nbrKey.get(r[2]);
    if (k && r[3] !== "") row[k] = Number(r[3]);
  }
  const portions = new Map();
  for (const r of readCSV(path.join(FN, "food_portion.csv")).slice(1)) {
    const [, fdc, , , , desc, , grams] = r;
    if (!want.has(fdc) || !(Number(grams) > 0)) continue;
    (portions.get(fdc) || portions.set(fdc, []).get(fdc)).push({ desc, g: Number(grams) });
  }
  const out = [];
  for (const [fdc, w] of want) {
    const nn = n.get(fdc);
    if (!Number.isFinite(nn.energy)) continue;
    let density = null, mlFrom = null;
    const named = [];
    for (const p of portions.get(fdc) || []) {
      const m = /^(\d+(?:\.\d+)?|\d+\/\d+)\s+(.+)$/.exec(p.desc.trim());
      if (!m) continue;
      const amt = m[1].includes("/") ? m[1].split("/").reduce((a, b) => a / b) : +m[1];
      const rest = m[2].trim();
      const v = /^(cups?|tablespoons?|teaspoons?|fl oz)\b/i.exec(rest);
      if (v) {
        const unit = /^cup/i.test(v[1]) ? "cup" : /^table/i.test(v[1]) ? "tbsp" : /^tea/i.test(v[1]) ? "tsp" : "fl oz";
        if (!density || (unit === "cup" && !/cup/.test(mlFrom))) { density = +(p.g / (amt * ML[unit])).toFixed(4); mlFrom = `${amt} ${unit}${rest.replace(v[0], "").trim() ? " (" + rest.replace(v[0], "").replace(/^[,\s]+/, "").replace(/\(.*?\)/g, "").trim() + ")" : ""} = ${p.g} g`.replace(" ()", ""); }
        continue;
      }
      let label = rest.replace(/\(.*?\)|\(.*$/g, "").replace(/,\s*$/, "").replace(/\s+/g, " ").trim();
      if (amt > 1) label = label.replace(/ies$/, "y").replace(/([^s])s$/, "$1");
      if (!label || label.length > 26 || /\b(oz|lb|ounce|pound|package|serving|container, any|quantity)\b/i.test(label) || named.some((x) => x[0] === label)) continue;
      named.push([label, +(p.g / amt).toFixed(1)]);
    }
    let [g, hep, e] = w.c;
    if ((w.cat >= 4002 && w.cat <= 4208) && WHOLE.test(w.desc)) hep = "whole";
    if (/olive oil|canola oil|vegetable oil|sunflower oil|soybean oil|corn oil|peanut oil|oil, /i.test(w.desc) && w.cat === 8012) hep = "oil";
    if (/^Vermicelli, made from soy/i.test(w.desc)) { g = "grain"; hep = "refined"; e = "🍜"; }   // starch noodles, not a protein food
    const code8 = code.get(fdc);
    const name = w.desc.replace(/, NFS$/, "").replace(/\s+/g, " ").trim();
    // search words: the description, and "pho soup" for "Soup, pho, …"
    const parts = w.desc.split(",").map((s) => s.trim().toLowerCase()).filter(Boolean);
    const aka = [...new Set([parts.slice(0, 2).reverse().join(" "), parts[0]])].filter((s) => s && s !== name.toLowerCase()).join("|");
    out.push([`fndds:${code8}`, name, e, g, hep, KEYS.map((k) => sig(nn[k])), density, named.slice(0, 4), aka, mlFrom, +fdc]);
  }
  return out;
}

// ---------- IFCT 2017 (unit handling and the vitamin D rule copied from scripts/atlas/build-foods.mjs)
function ifct() {
  const rows = readCSV(path.join(SRC, "ifct/node_modules/@ifct2017/compositions/index.csv"));
  const head = rows[0].map((h) => h.split("; ").pop());
  const num = (v) => { const x = parseFloat(v); return Number.isFinite(x) ? x : null; };
  const mg = (x) => { const y = num(x); return y == null ? null : y * 1e3; };   // stored as g per 100 g
  const ug = (x) => { const y = num(x); return y == null ? null : y * 1e6; };
  const GROUP = {
    "Cereals and Millets": ["grain", "whole", "🌾"], "Grain Legumes": ["pulse", "protein", "🫘"], "Green Leafy Vegetables": ["veg", "veg", "🥬"],
    "Other Vegetables": ["veg", "veg", "🥒"], Fruits: ["fruit", "fruit", "🍈"], "Roots and Tubers": ["veg", "veg", "🥕"],
    "Condiments and Spices": ["extra", "extra", "🌶️"], "Nuts and Oil Seeds": ["nut", "protein", "🥜"], Sugars: ["extra", "extra", "🍯"],
    Mushrooms: ["veg", "veg", "🍄"], "Miscellaneous Foods": ["extra", "extra", "🍽️"], "Milk and Milk Products": ["dairy", "dairy", "🥛"],
    "Egg and Egg Products": ["protein", "protein", "🥚"], Poultry: ["protein", "protein", "🍗"], "Animal Meat": ["protein", "red", "🥩"],
    "Marine Fish": ["protein", "protein", "🐟"], "Marine Shellfish": ["protein", "protein", "🦐"], "Marine Mollusks": ["protein", "protein", "🦑"],
    "Fresh Water Fish and Shellfish": ["protein", "protein", "🐟"], "Edible Oils and Fats": ["fat", "fat", "🫗"],
  };
  const REFINED = /flakes|puffed|milled|refined|semolina|vermicelli/i;
  const out = [];
  for (const r of rows.slice(1)) {
    if (!r[0]) continue;
    const f = Object.fromEntries(head.map((h, i) => [h, r[i]]));
    const kj = num(f.enerc);
    if (kj == null) continue;
    const animal = /Egg|Milk|Fish|Poultry|Meat|Mushroom|Marine|Shellfish/i.test(f.grup || "");
    const retol = ug(f.retol) || 0, cartb = ug(f.cartb) || 0;
    const v = {
      energy: kj / 4.184, protein: num(f.protcnt), carbs: num(f.choavldf), fat: num(f.fatce), fiber: num(f.fibtg), sugars: num(f.fsugar),
      satfat: num(f.fasat), sodium: mg(f.na), potassium: mg(f.k), calcium: mg(f.ca), iron: mg(f.fe), magnesium: mg(f.mg), zinc: mg(f.zn),
      vitaminC: mg(f.vitc), folate: ug(f.folsum), vitaminA: retol || cartb ? retol + cartb / 12 : null, vitaminB12: null,
      vitaminD: animal ? (ug(f.ergcal) || 0) + (ug(f.chocal) || 0) || null : null,
    };
    let [g, hep, e] = GROUP[f.grup] || ["extra", "extra", "🍽️"];
    if (f.grup === "Cereals and Millets" && REFINED.test(f.name)) hep = "refined";
    if (f.grup === "Cereals and Millets" && /tender/i.test(f.name)) { g = "veg"; hep = "veg"; e = "🌽"; }
    if (f.grup === "Roots and Tubers" && /potato/i.test(f.name) && !/sweet/i.test(f.name)) { g = "grain"; hep = "potato"; e = "🥔"; }
    if (f.grup === "Milk and Milk Products" && /paneer|cheese|khoa/i.test(f.name)) { hep = "red"; e = "🧀"; }
    if (f.grup === "Edible Oils and Fats" && /ghee|butter/i.test(f.name)) { hep = "butter"; e = "🧈"; }
    else if (f.grup === "Edible Oils and Fats" && /oil/i.test(f.name) && !/coconut|palm|vanaspati/i.test(f.name)) hep = "oil";
    // local names: "A. Moricha guti; H. Ramdana; …" -> ["moricha guti", "ramdana", …]
    const local = (f.lang || "").split(";").map((s) => s.replace(/^\s*[A-Z][a-z]*\.\s*/, "").replace(/\.$/, "").trim().toLowerCase()).filter((s) => s && s.length < 40);
    const name = f.name.replace(/\s+/g, " ").trim();
    const aka = [...new Set([...local, name.split(",")[0].toLowerCase()])].join("|");
    out.push([`ifct:${f.code}`, name, e, g, hep, KEYS.map((k) => sig(v[k])), null, [], aka, null]);
  }
  return out;
}

const foods = [...fndds(), ...ifct()];
const json = {
  about: "Generated by scripts/plate/build-world-foods.mjs from USDA FNDDS 2021–2023 and IFCT 2017. Do not edit by hand. foods[i] = [k, name, emoji, group, hep, n (values in `keys` order, per 100 g; null = not reported), ml (g per ml or null), portions [[label, g]], aka ('|'-joined search words), mlFrom, fdc id (FNDDS only)]",
  sources: {
    fndds: { name: "USDA FNDDS 2021–2023 (FoodData Central Survey foods, 2024-10-31 release)", url: "https://fdc.nal.usda.gov/download-datasets" },
    ifct: { name: "Indian Food Composition Tables 2017 (ICMR-NIN)", url: "https://www.nin.res.in/ebooks/IFCT2017.pdf" },
  },
  keys: KEYS,
  foods,
};
fs.writeFileSync(OUT, JSON.stringify(json));
const kb = (fs.statSync(OUT).size / 1024).toFixed(0);
console.log(`${foods.length} world foods (${foods.filter((f) => f[0].startsWith("fndds")).length} FNDDS, ${foods.filter((f) => f[0].startsWith("ifct")).length} IFCT) -> ${path.relative(ROOT, OUT)} (${kb} KB)`);
console.log(`with a cup/spoon weight: ${foods.filter((f) => f[6]).length}; with a named portion: ${foods.filter((f) => f[7].length).length}`);
