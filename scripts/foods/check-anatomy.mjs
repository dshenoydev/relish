#!/usr/bin/env node
// Checks src/foods/data/*.json: every number on a food anatomy page traces to a USDA FoodData Central source row.
//   node scripts/foods/check-anatomy.mjs         offline: against the saved source rows in research/foods/fdc/
//   node scripts/foods/check-anatomy.mjs --net   also re-fetches each FDC entry from the API and compares the saved rows
// Rules:
//   - each part with numbers names an fdc id, the entry's exact description and its FDC page URL; each value equals the
//     source amount for that nutrient (null only when the entry reports no such nutrient)
//   - "proxy" parts carry a proxy note in both worlds; "none" parts carry no numbers and a "not measured" note
//   - words (lede, view, say, notes) contain no digits, so no number can enter except through the data rows
//   - every part has a hotspot anchor inside the image, and both images exist and are under 250 KB
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { FOODS, NUTRIENTS } from "./anatomy-spec.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const DATA = path.join(ROOT, "src/foods/data");
const CACHE = path.join(ROOT, "research/foods/fdc");
const NET = process.argv.includes("--net");
const errs = [], warns = [];
const err = (f, m) => errs.push(`${f}: ${m}`);
const fdcUrl = (id) => `https://fdc.nal.usda.gov/food-details/${id}/nutrients`;

const files = fs.readdirSync(DATA).filter((f) => f.endsWith(".json"));
const specIds = new Set(FOODS.map((f) => f.id));
const seen = new Set();
let numbers = 0;

function checkRow(file, where, row, keys) {
  const srcFile = path.join(CACHE, `${row.fdc}.json`);
  if (!fs.existsSync(srcFile)) return err(file, `${where}: no saved source row for FDC ${row.fdc}`);
  const s = JSON.parse(fs.readFileSync(srcFile, "utf8"));
  if (s.fdcId !== row.fdc) err(file, `${where}: source file id ${s.fdcId} != ${row.fdc}`);
  if (s.description !== row.description) err(file, `${where}: description "${row.description}" != source "${s.description}"`);
  if (row.url !== fdcUrl(row.fdc)) err(file, `${where}: url ${row.url}`);
  for (const k of keys) {
    const nid = NUTRIENTS[k]?.[0];
    if (!nid) { err(file, `${where}: unknown nutrient ${k}`); continue; }
    const src = s.nutrients.find((n) => n.id === nid);
    const v = row.per100g?.[k];
    if (src === undefined) { if (v !== null) err(file, `${where}: ${k} = ${v} but FDC ${row.fdc} reports no nutrient ${nid}`); continue; }
    if (v !== src.amount) err(file, `${where}: ${k} = ${v} but FDC ${row.fdc} nutrient ${nid} = ${src.amount}`);
    else numbers++;
  }
  for (const k of Object.keys(row.per100g || {})) if (!keys.includes(k)) err(file, `${where}: value for ${k} not in the food's nutrient list`);
}

const words = (file, where, pair) => {
  if (!pair) return;
  for (const wd of ["real", "cozy"]) {
    if (typeof pair[wd] !== "string" || !pair[wd].trim()) err(file, `${where}.${wd} missing`);
    else if (/\d/.test(pair[wd])) err(file, `${where}.${wd} contains a digit ("${pair[wd]}"); numbers must come from data rows`);
  }
};

for (const file of files) {
  const d = JSON.parse(fs.readFileSync(path.join(DATA, file), "utf8"));
  seen.add(d.id);
  if (!specIds.has(d.id)) err(file, "not in scripts/foods/anatomy-spec.mjs (regenerate)");
  const keys = Object.keys(d.nutrients || {});
  for (const k of ["name", "kicker", "lede", "view"]) words(file, k, d[k]);
  for (const p of d.parts) {
    const where = `part ${p.id}`;
    words(file, `${where}.name`, p.name); words(file, `${where}.say`, p.say);
    if (p.data === "none") {
      if (p.per100g || p.fdc) err(file, `${where}: "none" part must not carry numbers`);
      words(file, `${where}.noneNote`, p.noneNote);
      continue;
    }
    if (!["measured", "proxy"].includes(p.data)) err(file, `${where}: data kind ${p.data}`);
    if (p.data === "proxy") { words(file, `${where}.proxyNote`, p.proxyNote); if (!/proxy|stand-in/i.test(p.proxyNote?.real + p.proxyNote?.cozy)) err(file, `${where}: proxy note must say it is a proxy`); }
    checkRow(file, where, p, keys);
  }
  if (d.whole) checkRow(file, "whole", d.whole, keys);
  // images + anchors
  if (!d.images) warns.push(`${file}: no images yet (render, copy anchors to src/foods/anchors/, rebuild)`);
  else {
    for (const wd of ["real", "cozy"]) {
      const f = path.join(ROOT, "public", d.images[wd]);
      if (!fs.existsSync(f)) err(file, `missing image ${d.images[wd]}`);
      else if (fs.statSync(f).size > 250 * 1024) err(file, `${d.images[wd]} is ${(fs.statSync(f).size / 1024).toFixed(0)} KB (> 250 KB)`);
    }
    for (const p of d.parts) {
      const a = d.images.anchors?.[p.id];
      if (!a) err(file, `no anchor for part ${p.id}`);
      else if (a.some((x) => !(x > 0.02 && x < 0.98))) err(file, `anchor for ${p.id} outside the image: ${a}`);
    }
  }
}
for (const id of specIds) if (!seen.has(id)) err("spec", `${id} has no data file (run build-anatomy.mjs)`);

if (NET) {
  const ids = fs.readdirSync(CACHE).map((f) => +f.replace(".json", ""));
  const key = process.env.FDC_API_KEY || "DEMO_KEY";
  for (let i = 0; i < ids.length; i += 20) {
    const res = await fetch(`https://api.nal.usda.gov/fdc/v1/foods?api_key=${key}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ fdcIds: ids.slice(i, i + 20), format: "full" }) });
    if (!res.ok) { err("net", `FDC API ${res.status}`); break; }
    for (const f of await res.json()) {
      const s = JSON.parse(fs.readFileSync(path.join(CACHE, `${f.fdcId}.json`), "utf8"));
      if (s.description !== f.description) err("net", `FDC ${f.fdcId} description changed: ${f.description}`);
      for (const n of s.nutrients) {
        const live = f.foodNutrients.find((x) => x.nutrient?.id === n.id);
        if (!live || live.amount !== n.amount) err("net", `FDC ${f.fdcId} nutrient ${n.id}: saved ${n.amount}, live ${live?.amount}`);
      }
    }
  }
}

for (const w of warns) console.log("warn  " + w);
for (const e of errs) console.log("ERROR " + e);
console.log(`${files.length} foods, ${numbers} numbers traced to FDC source rows, ${errs.length} errors, ${warns.length} warnings`);
process.exit(errs.length ? 1 : 0);
