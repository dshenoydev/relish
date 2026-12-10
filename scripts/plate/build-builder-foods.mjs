#!/usr/bin/env node
// Compiles src/plate/build/foods.json for /plate/build from USDA FoodData Central SR Legacy (April 2018 CSV):
// nutrients per 100 g and the household measures USDA weighed (cup, tbsp, tsp, piece, slice ...) for every food in
// scripts/plate/builder-spec.mjs. The site never hand-types a number: change the spec, rerun this, commit the JSON.
//   FOOD_DATA_DIR=C:/Temp/relish-food-data node scripts/plate/build-builder-foods.mjs
// FOOD_DATA_DIR holds sr/<FoodData_Central_sr_legacy_food_csv_2018-04>/*.csv (recipe in scripts/atlas/build-foods.mjs).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { FOODS, HEP, HEP_DEFAULT } from "./builder-spec.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const SRC = process.env.FOOD_DATA_DIR || "C:/Temp/relish-food-data";
const OUT = path.join(ROOT, "src/plate/build/foods.json");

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
const srDir = fs.readdirSync(path.join(SRC, "sr")).map((d) => path.join(SRC, "sr", d)).find((d) => fs.statSync(d).isDirectory());
const readCSV = (f) => parseCSV(fs.readFileSync(path.join(srDir, f), "utf8"));

// key -> [USDA nutrient id, label, unit]
const NUTRIENTS = {
  energy: [1008, "Energy", "kcal"], protein: [1003, "Protein", "g"], carbs: [1005, "Carbohydrate", "g"], fat: [1004, "Fat", "g"],
  fiber: [1079, "Fibre", "g"], sugars: [2000, "Sugars", "g"], satfat: [1258, "Saturated fat", "g"], sodium: [1093, "Sodium", "mg"],
  potassium: [1092, "Potassium", "mg"], calcium: [1087, "Calcium", "mg"], iron: [1089, "Iron", "mg"], magnesium: [1090, "Magnesium", "mg"],
  zinc: [1095, "Zinc", "mg"], vitaminC: [1162, "Vitamin C", "mg"], folate: [1190, "Folate", "µg DFE"], vitaminA: [1106, "Vitamin A", "µg RAE"],
  vitaminB12: [1178, "Vitamin B12", "µg"], vitaminD: [1114, "Vitamin D", "µg"],
};
const BY_ID = new Map(Object.entries(NUTRIENTS).map(([k, [id]]) => [String(id), k]));

const need = new Set(FOODS.flatMap((f) => [String(f[1]), f[6] ? String(f[6][0]) : null]).filter(Boolean));
const desc = new Map(readCSV("food.csv").slice(1).filter((r) => need.has(r[0])).map((r) => [r[0], r[2]]));
const missing = [...need].filter((id) => !desc.has(id));
if (missing.length) { console.error("not in SR Legacy:", missing.join(", ")); process.exit(1); }

const per100 = new Map([...need].map((id) => [id, {}]));
for (const r of readCSV("food_nutrient.csv").slice(1)) {
  if (!need.has(r[1])) continue;
  const k = BY_ID.get(r[2]);
  if (k && r[3] !== "") per100.get(r[1])[k] = Number(r[3]);
}

// household measures: millilitres per US unit (USDA weighs with US cups and spoons)
const ML = { cup: 236.588, tbsp: 14.787, tsp: 4.929, "fl oz": 29.574, ml: 1 };
const UNIT_ID = { 1000: "cup", 1001: "tbsp", 1002: "tsp", 1004: "ml", 1009: "fl oz" };
const volOf = (unitId, mod) => {
  if (UNIT_ID[unitId]) return UNIT_ID[unitId];
  const m = /^(cup|tbsp|tablespoon|tsp|teaspoon|fl oz)\b/i.exec(mod.trim());
  return m ? ({ tablespoon: "tbsp", teaspoon: "tsp" }[m[1].toLowerCase()] || m[1].toLowerCase()) : null;
};
const SKIP = /\b(oz|lb|package|nlea|serving|pie|head|bunch|melon|roast|quart|bottle|gallon|pint|yield|yields|refuse|can or bottle|drink|cubic|batch|recipe|loaf|stick|pat|packet|box|block|sheets|unit|sprigs)\b/i;
const tidy = (s) => s.replace(/\(.*?\)|\(.*$/g, "").replace(/\s*=.*$/, "").replace(/,\s*$/, "").replace(/\s+/g, " ").trim();

const portions = new Map();
for (const r of readCSV("food_portion.csv").slice(1)) {
  const [, fdc, , amount, unitId, desc2, mod, grams] = r;
  if (!need.has(fdc) || !Number(grams) || !Number(amount)) continue;
  (portions.get(fdc) || portions.set(fdc, []).get(fdc)).push({ amount: Number(amount), unitId, mod: mod || desc2 || "", g: Number(grams) });
}
function measures(fdc) {
  const list = portions.get(fdc) || [];
  // density from the plainest volume measure (prefer a bare "cup" over "cup, chopped")
  const vols = list.map((p) => ({ ...p, vol: volOf(p.unitId, p.mod) })).filter((p) => p.vol);
  vols.sort((a, b) => (a.mod.length - b.mod.length) || (a.vol === "cup" ? -1 : 1));
  const v = vols[0];
  const density = v ? +(v.g / (v.amount * ML[v.vol])).toFixed(4) : null;
  const densityFrom = v ? `${v.amount} ${v.vol}${v.mod && !/^(cup|tbsp|tsp)$/i.test(v.mod.trim()) ? " (" + tidy(v.mod.replace(/^(cup|tbsp|tablespoon|tsp|teaspoon)\b,?\s*/i, "")) + ")" : ""} = ${v.g} g`.replace(" ()", "") : null;
  const named = [];
  for (const p of list) {
    if (volOf(p.unitId, p.mod)) continue;
    // "10 grapes = 49 g" -> one "grape"; "3 flowerets" -> "floweret"
    let label = tidy(p.mod).replace(/\s+,/g, ",");
    if (p.amount > 1) label = label.replace(/ies$/, "y").replace(/([^s])s$/, "$1");
    if (SKIP.test(label) || /not eaten|enchilada/i.test(label)) continue;
    if (!label || label.length > 28 || named.some((n) => n[0] === label)) continue;
    named.push([label, +(p.g / p.amount).toFixed(1)]);
  }
  return { density, densityFrom, named: named.slice(0, 4) };
}

const round = (x) => (x == null ? null : +x.toPrecision(4));
const foods = FOODS.map(([k, fdc, name, e, g, aka, buy]) => {
  const id = String(fdc), n = per100.get(id), m = measures(id);
  if (n.energy == null) throw new Error(`${k}: no energy value`);
  const out = { k, fdc, name, usda: desc.get(id), e, g, hep: HEP[k] || HEP_DEFAULT[g], aka: aka.split(",").map((s) => s.trim()).filter(Boolean),
    n: Object.fromEntries(Object.keys(NUTRIENTS).map((x) => [x, round(n[x])])), ml: m.density, mlFrom: m.densityFrom, p: m.named };
  if (buy) {
    const raw = per100.get(String(buy[0]));
    out.buy = { fdc: buy[0], name: buy[1], usda: desc.get(String(buy[0])), ratio: +(n.energy / raw.energy).toFixed(3) };
  }
  return out;
});

const json = {
  about: "Generated by scripts/plate/build-builder-foods.mjs from USDA FoodData Central SR Legacy. Do not edit by hand.",
  source: { name: "USDA FoodData Central, SR Legacy (April 2018)", url: "https://fdc.nal.usda.gov/", food: "https://fdc.nal.usda.gov/food-details/{fdc}/nutrients" },
  ml: ML,
  nutrients: Object.fromEntries(Object.entries(NUTRIENTS).map(([k, [id, label, unit]]) => [k, { id, label, unit }])),
  foods,
};
fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, JSON.stringify(json));
const noVol = foods.filter((f) => !f.ml).map((f) => f.k), noMeasure = foods.filter((f) => !f.ml && !f.p.length).map((f) => f.k);
console.log(`${foods.length} foods -> ${path.relative(ROOT, OUT)} (${(fs.statSync(OUT).size / 1024).toFixed(0)} KB)`);
console.log(`no cup/spoon weight (grams and pieces only): ${noVol.join(", ") || "none"}`);
if (noMeasure.length) console.log(`grams only: ${noMeasure.join(", ")}`);
