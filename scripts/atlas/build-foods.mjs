#!/usr/bin/env node
// Builds the food composition table for the meal planner from two public datasets:
//   USDA FoodData Central, SR Legacy (April 2018 CSV)         -> ids "usda:<fdc_id>"
//   Indian Food Composition Tables 2017 (@ifct2017/compositions) -> ids "ifct:<code>"
//
//   node scripts/atlas/build-foods.mjs --index   writes searchable indexes to research/atlas/plan/
//   node scripts/atlas/build-foods.mjs           compiles src/atlas/data/foods.json for every
//                                                ingredient used in src/atlas/data/recipes-*.json
// Set FOOD_DATA_DIR to the folder holding the unzipped SR Legacy CSVs (sr/...) and the
// ifct/ npm install (defaults to the session scratchpad used when this was built).
// To recreate that folder anywhere (e.g. C:\Temp\relish-food-data):
//   curl -L -o sr.zip https://fdc.nal.usda.gov/fdc-datasets/FoodData_Central_sr_legacy_food_csv_2018-04.zip
//   unzip sr.zip -d sr
//   mkdir ifct && cd ifct && npm init -y && npm install @ifct2017/compositions
// src/atlas/data/foods.json is committed, so the site builds without this step.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const SRC = process.env.FOOD_DATA_DIR || "C:/tb/tmp/1/claude/D--Users-ashenoy00000-PycharmProjects-relish/461e80dd-1756-4b92-9f67-8e0c9ba84977/scratchpad/plan";

// ---------- tiny CSV parser (quoted fields, commas inside quotes) ----------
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

// ---------- nutrient map (atlas key -> USDA nutrient id, unit) ----------
const USDA_N = {
  energy: 1008, protein: 1003, fat: 1004, carbs: 1005, fiber: 1079,
  calcium: 1087, iron: 1089, magnesium: 1090, potassium: 1092, sodium: 1093, zinc: 1095,
  vitaminA: 1106, vitaminC: 1162, folate: 1190, folateTotal: 1177, vitaminB12: 1178, vitaminD: 1114,
  vitaminK: 1185, vitaminB6: 1175, choline: 1180, ala: 1404, epa: 1278, dha: 1272,
  // Some SR Legacy foods (walnuts, flaxseed) report only total 18:3; in plant foods that is almost all ALA.
  pufa183: 1270,
};
export const UNITS = {
  energy: "kcal", protein: "g", fat: "g", carbs: "g", fiber: "g", calcium: "mg", iron: "mg", magnesium: "mg", potassium: "mg",
  sodium: "mg", zinc: "mg", vitaminA: "µg RAE", vitaminC: "mg", folate: "µg", vitaminB12: "µg", vitaminD: "µg", vitaminK: "µg",
  vitaminB6: "mg", choline: "mg", ala: "g", epa: "g", dha: "g",
};

const foodRows = readCSV("food.csv");
const cats = new Map(readCSV("food_category.csv").slice(1).map((r) => [r[0], r[2]]));
const usdaFoods = new Map(foodRows.slice(1).filter((r) => r[0]).map((r) => [r[0], { desc: r[2], cat: cats.get(r[3]) || "" }]));

// ---------- IFCT ----------
const ifctRows = parseCSV(fs.readFileSync(path.join(SRC, "ifct/node_modules/@ifct2017/compositions/index.csv"), "utf8"));
const ifctHead = ifctRows[0].map((h) => h.split("; ").pop());
const ifct = new Map(ifctRows.slice(1).filter((r) => r[0]).map((r) => [r[0], Object.fromEntries(ifctHead.map((h, i) => [h, r[i]]))]));
const num = (v) => { const x = parseFloat(v); return Number.isFinite(x) ? x : null; };

if (process.argv.includes("--index")) {
  const out = path.join(ROOT, "research/atlas/plan");
  fs.mkdirSync(out, { recursive: true });
  const usdaLines = ["id\tdescription\tcategory", ...[...usdaFoods].map(([id, f]) => `usda:${id}\t${f.desc}\t${f.cat}`)];
  fs.writeFileSync(path.join(out, "food-index-usda.tsv"), usdaLines.join("\n"));
  const ifctLines = ["id\tname\tlocal names\tgroup", ...[...ifct].map(([code, f]) => `ifct:${code}\t${f.name}\t${(f.lang || "").replace(/\s+/g, " ").slice(0, 160)}\t${f.grup}`)];
  fs.writeFileSync(path.join(out, "food-index-ifct.tsv"), ifctLines.join("\n"));
  console.log(`indexes: ${usdaFoods.size} USDA foods, ${ifct.size} IFCT foods -> research/atlas/plan/`);
  process.exit(0);
}

// ---------- compile only the foods the recipes use ----------
const DATA = path.join(ROOT, "src/atlas/data");
const used = new Set();
for (const f of fs.readdirSync(DATA).filter((x) => x.startsWith("recipes-") && x.endsWith(".json"))) {
  const d = JSON.parse(fs.readFileSync(path.join(DATA, f), "utf8"));
  for (const r of d.recipes || []) for (const ing of r.ingredients || []) used.add(ing.food);
}
// Part 4: foods used by the regional complements, the bare-minimum templates and the price list.
const readIf = (f) => (fs.existsSync(path.join(DATA, f)) ? JSON.parse(fs.readFileSync(path.join(DATA, f), "utf8")) : null);
const reg = readIf("regions.json");
for (const c of reg?.complementFoods || []) used.add(c.food);
for (const r of reg?.regions || []) for (const c of r.complements || []) for (const f of c.foods || []) used.add(f);
for (const t of readIf("minimum.json")?.templates || []) for (const c of t.components || []) used.add(c.food);
for (const p of readIf("cost.json")?.prices || []) used.add(p.food);
for (const p of readIf("groceries.json")?.prices || []) used.add(p.food);
for (const s of readIf("shorts.json")?.shorts || []) for (const ing of s.ingredients || []) used.add(ing.food);
for (const id of [...used]) if (!/^(usda|ifct):/.test(id || "")) used.delete(id);
const usdaIds = new Set([...used].filter((u) => u.startsWith("usda:")).map((u) => u.slice(5)));
const wantN = new Map(Object.entries(USDA_N).map(([k, id]) => [String(id), k]));
const usdaVals = new Map();
// food_nutrient.csv is large; stream it line by line
const fnText = fs.readFileSync(path.join(srDir, "food_nutrient.csv"), "utf8").split("\n");
for (let i = 1; i < fnText.length; i++) {
  const line = fnText[i];
  if (!line) continue;
  const parts = line.split(",").map((x) => x.replace(/^"|"$/g, "").replace(/\r$/, ""));
  const [, fdc, nid, amount] = parts;
  if (!usdaIds.has(fdc) || !wantN.has(nid)) continue;
  const o = usdaVals.get(fdc) || {};
  o[wantN.get(nid)] = Number(amount);
  usdaVals.set(fdc, o);
}

const foods = {};
const missing = [];
for (const id of [...used].sort()) {
  if (id.startsWith("usda:")) {
    const fdc = id.slice(5);
    const meta = usdaFoods.get(fdc);
    const v = usdaVals.get(fdc);
    if (!meta || !v) { missing.push(id); continue; }
    if (v.folate == null && v.folateTotal != null) v.folate = v.folateTotal;
    delete v.folateTotal;
    if (v.ala == null && v.pufa183 != null) { v.ala = v.pufa183; v.alaFromTotal183 = true; }
    delete v.pufa183;
    foods[id] = { name: meta.desc, source: "USDA FoodData Central SR Legacy", url: `https://fdc.nal.usda.gov/food-details/${fdc}/nutrients`, per100g: v };
  } else if (id.startsWith("ifct:")) {
    const f = ifct.get(id.slice(5));
    if (!f) { missing.push(id); continue; }
    const kj = num(f.enerc);
    // The @ifct2017/compositions CSV stores EVERY nutrient in grams per 100 g (ragi ca = 0.364 -> 364 mg;
    // spinach cartb = 0.002605 -> 2605 µg; egg f22d6n3 = 0.0757 g DHA). Convert to the atlas units.
    const mg = (x) => { const y = num(x); return y == null ? null : Math.round(y * 1e5) / 100; };      // g -> mg, 2 dp
    const ug = (x) => { const y = num(x); return y == null ? null : Math.round(y * 1e7) / 10; };       // g -> µg, 1 dp
    const retol = ug(f.retol) || 0, cartb = ug(f.cartb) || 0;
    // IFCT lists ergocalciferol in many plant foods (ragi 41 µg/100 g) that is not credible as dietary vitamin D;
    // count IFCT vitamin D only for animal foods and mushrooms.
    const animal = /Egg|Milk|Fish|Poultry|Meat|Mushroom|Marine|Shellfish/i.test(f.grup || "");
    const v = {
      energy: kj != null ? Math.round((kj / 4.184) * 10) / 10 : null,
      protein: num(f.protcnt), fat: num(f.fatce), carbs: num(f.choavldf), fiber: num(f.fibtg),
      calcium: mg(f.ca), iron: mg(f.fe), magnesium: mg(f.mg), potassium: mg(f.k), sodium: mg(f.na), zinc: mg(f.zn),
      vitaminA: retol || cartb ? Math.round((retol + cartb / 12) * 10) / 10 : null,
      vitaminC: mg(f.vitc), folate: ug(f.folsum),
      vitaminD: animal ? (ug(f.ergcal) || 0) + (ug(f.chocal) || 0) || null : null,
      vitaminK: ug(f.vitk1), vitaminB6: mg(f.vitb6c),
      // fatty acids are already g/100 g
      ala: num(f.f18d3n3), epa: num(f.f20d5n3), dha: num(f.f22d6n3),
    };
    for (const k of Object.keys(v)) if (v[k] == null) delete v[k];
    foods[id] = { name: f.name, local: ((f.lang || "").match(/(?:^|;\s*)H\. ([^;]+)/)?.[1] || "").trim() || undefined, source: "Indian Food Composition Tables 2017 (ICMR-NIN)", url: "https://www.nin.res.in/ebooks/IFCT2017.pdf", per100g: v };
  } else missing.push(id);
}

fs.writeFileSync(path.join(DATA, "foods.json"), JSON.stringify({ units: UNITS, foods }, null, 1));
console.log(`foods.json: ${Object.keys(foods).length} foods compiled from ${used.size} referenced`);
if (missing.length) { console.log("MISSING ids:\n  " + missing.join("\n  ")); process.exitCode = 1; }
