#!/usr/bin/env node
// Checks the digestion simulator's numbers (/body):
//   node scripts/body/check-rates.mjs          (add --net to also check that every source URL answers)
// 1. every rate in src/body/rates.json is either a finding (sourceLabel + sourceUrl + verbatim quote) or flagged
//    `assumption: true` with a `basis` sentence; values are numbers.
// 2. src/body/sim.js has no numeric literals except unit constants (0, 1, 2, 24, 60, 100): every number it uses comes from
//    rates.json, foods.json or visual.json.
// 3. every rate id used in sim.js, words.js and BodyPage.jsx exists; unused rates are reported.
// 4. words.js (the organ and ledger words) types no numbers: free-standing digits in its strings fail (gene names like
//    SGLT1 are fine); numbers must come in through RATE[...] templates.
// 5. foods.json rows carry an FDC id and URL.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const rd = (p) => fs.readFileSync(path.join(ROOT, p), "utf8");
const errors = [], warns = [];
const rates = JSON.parse(rd("src/body/rates.json")).rates;
const ids = new Set();

for (const r of rates) {
  const where = `rates.json ${r.id || "(no id)"}`;
  if (!r.id) errors.push(`${where}: no id`);
  if (ids.has(r.id)) errors.push(`${where}: duplicate id`);
  ids.add(r.id);
  if (!r.text) errors.push(`${where}: no text`);
  if (r.assumption) {
    if (!r.basis) errors.push(`${where}: assumption without a basis sentence`);
  } else {
    if (!r.sourceLabel || !r.sourceUrl) errors.push(`${where}: finding without sourceLabel/sourceUrl`);
    if (!r.quote) errors.push(`${where}: finding without a verbatim quote`);
    if (r.sourceUrl && !/^https:\/\//.test(r.sourceUrl)) errors.push(`${where}: sourceUrl must be https`);
  }
  for (const k of ["value", "valueMax"]) if (k in r && typeof r[k] !== "number") errors.push(`${where}: ${k} is not a number`);
  if (r.values) for (const [k, v] of Object.entries(r.values)) if (typeof v !== "number") errors.push(`${where}: values.${k} is not a number`);
  if (r.value == null && !r.values && !r.qualitative) warns.push(`${where}: no value and not marked qualitative`);
}

// strip comments and strings so only code is scanned for literals
const code = (src) => src
  .replace(/\/\*[\s\S]*?\*\//g, " ")
  .replace(/\/\/[^\n]*/g, " ")
  .replace(/`(?:\\[\s\S]|\$\{[^}]*\}|[^`\\])*`/g, (m) => " " + (m.match(/\$\{[^}]*\}/g) || []).join(" ") + " ")
  .replace(/"(?:\\.|[^"\\])*"/g, '""')
  .replace(/'(?:\\.|[^'\\])*'/g, "''");

const sim = rd("src/body/sim.js");
const ALLOWED = new Set([0, 1, 2, 24, 60, 100]);
for (const m of code(sim).matchAll(/(?<![\w.$])(\d+(?:\.\d+)?(?:e[+-]?\d+)?)(?![\w$])/gi)) {
  const v = Number(m[1]);
  if (!ALLOWED.has(v)) errors.push(`sim.js: numeric literal ${m[1]} (move it to rates.json, or to visual.json if it is only visual)`);
}

const used = new Set();
const scan = (file) => {
  const src = rd(file);
  const fn = file.endsWith("sim.js") ? /\b(?:rate|span|pickv|get)\(\s*"([^"]+)"/g : /\b(?:rate|span|pickv)\(\s*"([^"]+)"/g;
  for (const m of src.matchAll(fn)) used.add(m[1]);
  for (const m of src.matchAll(/RATE\[\s*"([^"]+)"\s*\]/g)) used.add(m[1]);
  for (const m of src.matchAll(/\bsrc:\s*\[([^\]]*)\]/g)) for (const s of m[1].matchAll(/"([^"]+)"/g)) used.add(s[1]);
  return src;
};
scan("src/body/sim.js"); const words = scan("src/body/words.js"); scan("src/body/BodyPage.jsx");
for (const u of used) if (!ids.has(u)) errors.push(`rate id "${u}" is used in code but missing from rates.json`);
for (const r of rates) if (!used.has(r.id)) warns.push(`rates.json ${r.id}: not used anywhere`);

// words.js: no typed numbers in its strings
for (const m of words.matchAll(/(["`])((?:\\.|(?!\1)[^\\])*)\1/g)) {
  const s = m[2].replace(/\$\{[^}]*\}/g, "");
  const d = s.match(/(?<![A-Za-z\d])\d+(?:[.,]\d+)?/);
  if (d) errors.push(`words.js: typed number "${d[0]}" in "${s.slice(0, 60)}" (use a RATE[...] template)`);
}

const foods = JSON.parse(rd("src/body/foods.json")).foods;
for (const f of foods) if (!f.fdc || !/^https:\/\/fdc\.nal\.usda\.gov\//.test(f.url || "")) errors.push(`foods.json ${f.id}: no FDC id/url`);

if (process.argv.includes("--net")) {
  const urls = [...new Set(rates.filter((r) => r.sourceUrl).map((r) => r.sourceUrl))];
  for (const u of urls) {
    try {
      const res = await fetch(u, { method: "GET", redirect: "follow", headers: { "user-agent": "Mozilla/5.0 relish-check" } });
      if (res.status >= 400) warns.push(`${u}: HTTP ${res.status} (some publishers block scripts; open it by hand)`);
    } catch (e) { warns.push(`${u}: ${e.message}`); }
  }
}

for (const w of warns) console.log("warn  " + w);
for (const e of errors) console.log("ERROR " + e);
console.log(`${rates.length} rates (${rates.filter((r) => r.assumption).length} assumptions), ${used.size} ids used, ${foods.length} foods: ${errors.length} errors, ${warns.length} warnings`);
process.exit(errors.length ? 1 : 0);
