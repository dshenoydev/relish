// Lists every percentage written in the site's content, with where it sits and what cites it.
//   node scripts/sources/list-percentages.mjs [--json out.json]
// One row per figure per string. `refs` = the source links already attached to the nearest object in the data.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const PCT = /\d+(?:[.,]\d+)?(?:\s?(?:-|to|–)\s?\d+(?:[.,]\d+)?)?\s?(?:%|per ?cent\b)/g;
const rows = [];

const walk = (dir, out = []) => {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (/\.(json|jsx?)$/.test(e.name)) out.push(p);
  }
  return out;
};

const add = (file, at, text, refs) => {
  for (const m of text.matchAll(PCT)) rows.push({ file, at, fig: m[0], text, refs });
};

function visit(file, v, at, refs, pageRefs) {
  if (typeof v === "string") { if (!/^https?:/.test(v)) add(file, at, v, refs); return; }
  if (Array.isArray(v)) { v.forEach((x, i) => visit(file, x, `${at}[${i}]`, refs, pageRefs)); return; }
  if (!v || typeof v !== "object") return;
  let own = refs;
  if (Array.isArray(v.refs) && v.refs.every((n) => Number.isInteger(n)) && pageRefs) own = v.refs.map((n) => pageRefs[n - 1]?.url).filter(Boolean);
  else if (typeof v.url === "string") own = [v.url];
  for (const [k, x] of Object.entries(v)) if (k !== "refs") visit(file, x, at ? `${at}.${k}` : k, own, pageRefs);
}

for (const p of walk(path.join(root, "src"))) {
  const file = path.relative(root, p).replace(/\\/g, "/");
  if (file.startsWith("src/atlas/data/") || /\/data\/(cards|steps)\.json$/.test(file)) continue; // atlas feeds the nutrient data; counted there
  if (p.endsWith(".json")) {
    const d = JSON.parse(fs.readFileSync(p, "utf8").replace(/^﻿/, ""));
    visit(file, d, "", [], Array.isArray(d?.refs) && d.refs[0]?.url ? d.refs : null);
  } else {
    fs.readFileSync(p, "utf8").split("\n").forEach((line, i) => {
      // code only: a percentage inside words (quoted or JSX text), not a CSS value or a template
      if (/^\s*(\/\/|\*|\/\*)/.test(line) || /(width|height|top|left|right|bottom|translate|calc|offset|viewBox|gradient|size|transform|radius|x=|y=|cx=|cy=|r=)/i.test(line)) return;
      add(file, `line ${i + 1}`, line.trim(), []);
    });
  }
}

const by = {};
for (const r of rows) {
  const k = r.file.split("/").slice(0, 3).join("/").replace(/\/[^/]+\.json$/, "");
  by[k] = by[k] || { figures: 0, noRef: 0 };
  by[k].figures++;
  if (!r.refs.length) by[k].noRef++;
}
console.table(by);
console.log("total", rows.length, "no attached source", rows.filter((r) => !r.refs.length).length);
const o = process.argv.indexOf("--json");
if (o > 0) fs.writeFileSync(process.argv[o + 1], JSON.stringify(rows, null, 1));
