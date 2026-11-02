#!/usr/bin/env node
// Builds src/foods/data/<id>.json (one per food) from scripts/foods/anatomy-spec.mjs and USDA FoodData Central.
//
//   node scripts/foods/build-anatomy.mjs            fetch (or reuse the cache), write the data files
//   node scripts/foods/build-anatomy.mjs --refetch  ignore the cache and fetch every FDC entry again
//
// Numbers come from one of two places, and nowhere else:
//   1. FOOD_DATA_DIR set: the unzipped SR Legacy CSVs (same folder layout as scripts/atlas/build-foods.mjs: <dir>/sr/<release>/food.csv,
//      food_nutrient.csv, nutrient.csv).
//   2. Otherwise the FDC API, POST /fdc/v1/foods (FDC_API_KEY, default DEMO_KEY, which is rate-limited but fine for ~25 foods).
// Either way the trimmed source rows (fdcId, description, nutrient id, unit, amount) are saved to research/foods/fdc/<fdcId>.json,
// so scripts/foods/check-anatomy.mjs can trace every number on the page back to a source row. Nothing is ever estimated: a nutrient
// the entry does not report is written as null and shown as "not reported".
// Hotspot positions come from the Blender renders: scripts/foods/blender/ writes <id>-anchors.json, copied to src/foods/anchors/.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { FOODS, NUTRIENTS } from "./anatomy-spec.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const CACHE = path.join(ROOT, "research/foods/fdc");
const OUT = path.join(ROOT, "src/foods/data");
const ANCH = path.join(ROOT, "src/foods/anchors");
const KEY = process.env.FDC_API_KEY || "DEMO_KEY";
const REFETCH = process.argv.includes("--refetch");
fs.mkdirSync(CACHE, { recursive: true });
fs.mkdirSync(OUT, { recursive: true });

const WANT = new Set(Object.values(NUTRIENTS).map((n) => n[0]));
export const fdcUrl = (id) => `https://fdc.nal.usda.gov/food-details/${id}/nutrients`;

// ---------- source 1: local SR Legacy CSV ----------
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
function fromCSV(ids) {
  const dir = process.env.FOOD_DATA_DIR;
  const srRoot = path.join(dir, "sr");
  const srDir = fs.readdirSync(srRoot).map((d) => path.join(srRoot, d)).find((d) => fs.statSync(d).isDirectory());
  const read = (f) => parseCSV(fs.readFileSync(path.join(srDir, f), "utf8"));
  const want = new Set(ids.map(String));
  const foods = new Map(read("food.csv").slice(1).filter((r) => want.has(r[0])).map((r) => [r[0], r[2]]));
  const units = new Map(read("nutrient.csv").slice(1).map((r) => [r[0], [r[1], r[2]]]));
  const out = new Map([...foods].map(([id, desc]) => [id, { fdcId: +id, description: desc, source: `SR Legacy CSV (${path.basename(srDir)})`, nutrients: [] }]));
  for (const r of read("food_nutrient.csv").slice(1)) {
    if (!want.has(r[1]) || !WANT.has(+r[2])) continue;
    const [name, unit] = units.get(r[2]) || ["", ""];
    out.get(r[1]).nutrients.push({ id: +r[2], name, unit, amount: +r[3] });
  }
  return out;
}

// ---------- source 2: FDC API ----------
async function fromAPI(ids) {
  const out = new Map();
  for (let i = 0; i < ids.length; i += 20) {
    const batch = ids.slice(i, i + 20);
    const res = await fetch(`https://api.nal.usda.gov/fdc/v1/foods?api_key=${KEY}`, {
      method: "POST", headers: { "content-type": "application/json" },
      body: JSON.stringify({ fdcIds: batch, format: "full" }),
    });
    if (!res.ok) throw new Error(`FDC API ${res.status}: ${await res.text()}`);
    for (const f of await res.json()) {
      out.set(String(f.fdcId), {
        fdcId: f.fdcId, description: f.description, dataType: f.dataType, publicationDate: f.publicationDate,
        source: "FoodData Central API, /fdc/v1/foods",
        nutrients: (f.foodNutrients || []).filter((n) => n.nutrient && WANT.has(n.nutrient.id) && typeof n.amount === "number")
          .map((n) => ({ id: n.nutrient.id, name: n.nutrient.name, unit: n.nutrient.unitName, amount: n.amount })),
      });
    }
  }
  return out;
}

// ---------- gather ----------
const ids = [...new Set(FOODS.flatMap((f) => [f.whole, ...f.parts.map((p) => p.fdc)]).filter(Boolean))];
const need = ids.filter((id) => REFETCH || !fs.existsSync(path.join(CACHE, `${id}.json`)));
if (need.length) {
  const got = process.env.FOOD_DATA_DIR ? fromCSV(need) : await fromAPI(need);
  for (const id of need) {
    const row = got.get(String(id));
    if (!row) throw new Error(`FDC ${id} not found in the source`);
    row.fetched = new Date().toISOString().slice(0, 10);
    fs.writeFileSync(path.join(CACHE, `${id}.json`), JSON.stringify(row, null, 1) + "\n");
  }
  console.log(`fetched ${need.length} FDC entries -> research/foods/fdc/`);
}
const src = (id) => JSON.parse(fs.readFileSync(path.join(CACHE, `${id}.json`), "utf8"));

function values(id, keys) {
  const s = src(id);
  const per100g = {};
  for (const k of keys) {
    const [nid, unit] = NUTRIENTS[k];
    const row = s.nutrients.find((n) => n.id === nid);
    const norm = (u) => u.replace(" RAE", "").toLowerCase().replace(/^(µg|ug|mcg)$/, "ug");
    if (row && norm(row.unit) !== norm(unit))
      throw new Error(`unit mismatch for ${k} in FDC ${id}: ${row.unit} vs ${unit}`);
    per100g[k] = row ? row.amount : null;
  }
  return { fdc: id, description: s.description, url: fdcUrl(id), per100g };
}

// ---------- write ----------
for (const f of FOODS) {
  const keys = f.show;
  const parts = f.parts.map((p) => {
    const base = { id: p.id, name: p.name, say: p.say, data: p.data };
    if (p.data === "none") return { ...base, noneNote: p.noneNote };
    return { ...base, label: p.label || null, proxyNote: p.proxyNote || null, ...values(p.fdc, keys) };
  });
  const whole = f.whole ? { label: f.wholeLabel || { real: `Whole ${f.name.real.toLowerCase()}`, cozy: `Whole ${f.name.cozy.toLowerCase()}` }, ...values(f.whole, keys) } : null;
  const anchorsFile = path.join(ANCH, `${f.id}.json`);
  const anchors = fs.existsSync(anchorsFile) ? JSON.parse(fs.readFileSync(anchorsFile, "utf8")) : null;
  const doc = {
    id: f.id, name: f.name, kicker: f.kicker, lede: f.lede, view: f.view,
    nutrients: Object.fromEntries(keys.map((k) => [k, { unit: NUTRIENTS[k][1], label: { real: NUTRIENTS[k][2], cozy: NUTRIENTS[k][3] } }])),
    parts, whole,
    images: anchors ? { real: `/foods/${f.id}-real.webp`, cozy: `/foods/${f.id}-cozy.webp`, w: anchors.width, h: anchors.height, anchors: anchors.parts } : null,
    sourceNote: "USDA FoodData Central, SR Legacy (April 2018). Values per 100 g of the part as described in each entry.",
  };
  fs.writeFileSync(path.join(OUT, `${f.id}.json`), JSON.stringify(doc, null, 1) + "\n");
}
console.log(`wrote ${FOODS.length} foods -> src/foods/data/`);
