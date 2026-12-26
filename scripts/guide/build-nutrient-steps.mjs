// The reading guide's steps for every nutrient page (/nutrients/:id), from the nutrient's own data, so every highlighted
// sentence and every bubble line uses the page's own words and numbers.
//   node scripts/guide/build-nutrient-steps.mjs [--check]
// Stops: what it does (the lead), where to get it (the top food), how much (the first row), signs you're short (when the
// page has them), the end of the write-up. A stop whose block a page lacks is skipped by the guide at run time.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { sentences } from "./sentences.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const DATA = path.join(root, "src/nutrients/data");
const OUT = path.join(root, "src/guide/steps/nutrients");
const check = process.argv.includes("--check");
const first = (t) => sentences(t || "")[0] || "";
const lc = (s) => (/^[A-Z][a-z]/.test(s) ? s[0].toLowerCase() + s.slice(1) : s);
const clause = (t) => String(t || "").split(/[;(]/)[0].trim();

let n = 0, bad = [];
if (!check) fs.mkdirSync(OUT, { recursive: true });
for (const f of fs.readdirSync(DATA).filter((x) => x.endsWith(".json")).sort()) {
  const d = JSON.parse(fs.readFileSync(path.join(DATA, f), "utf8"));
  const stops = [];
  if (d.does?.real) stops.push({ id: "does", kind: "does", label: "What it does", chunk: ".np-does", key: ".np-lead",
    say: { real: first(d.does.real), cozy: first(d.does.cozy || d.does.real) }, line: `Why your body needs ${lc(d.name)}.` });
  const top = (d.foods || [])[0];
  if (top) stops.push({ id: "foods", kind: "foods", label: "Where to get it", chunk: 'section[aria-label="Where to get it"]', key: ".np-bar-row",
    say: top.food, line: `Top of the list: ${top.food}, ${top.amount}.` });
  const row = d.need?.rows?.[0];
  if (row) stops.push({ id: "need", kind: "need", label: "How much", chunk: 'section[aria-label="How much"]', key: ".np-need > div",
    say: row.label, line: `${row.label}: ${clause(row.fig?.text || row.text)}.` });
  if (d.risk?.signs || d.risk?.india) stops.push({ id: "risk", kind: "risk", label: "Running short", chunk: 'section[aria-label^="Signs you"]', key: 'section[aria-label^="Signs you"] p',
    say: first(d.risk.signs || d.risk.india), line: d.risk.name ? `When it runs short: ${d.risk.name.split(/ and /)[0]}.` : "Signs you might be running low." });
  stops.push({ id: "end", kind: "end", label: "More", chunk: ".np-end", key: ".np-end", line: "That's the short version. The deep dive is above." });
  // honesty check: every number in a line must be in this nutrient's own data
  const all = JSON.stringify(d);
  for (const s of stops) for (const num of String(s.line).match(/\d+(?:[.,]\d+)*/g) || []) if (!all.includes(num)) bad.push(`${d.id} ${s.id}: number ${num} not in the data`);
  const out = JSON.stringify({ page: `nutrient:${d.id}`, quiet: false, stops }, null, 1) + "\n";
  const file = path.join(OUT, f);
  if (check) { if (!fs.existsSync(file) || fs.readFileSync(file, "utf8") !== out) bad.push(`${d.id}: steps file missing or stale`); }
  else fs.writeFileSync(file, out);
  n++;
}
console.log(`${n} nutrient pages; ${bad.length} problems`);
bad.slice(0, 30).forEach((x) => console.log("  " + x));
process.exit(bad.length ? 1 : 0);
