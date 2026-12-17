// node scripts/certified/check-certified.mjs [--cache C:/Temp/relish/cert/txt]
// Every number in a step must be in one of its quotes (or listed in `ours`); with --cache every quote must also be word
// for word in the text saved from the official page. Plus banned words, unique ids, and something to do today.
import fs from "node:fs";
import { ROUTES, SOURCES, COUNTRIES, CHECKED } from "../../src/certified/routes.js";

const i = process.argv.indexOf("--cache"), cache = i > 0 ? process.argv[i + 1] : null, bad = [];
const norm = (s) => s.replace(/\s+/g, " ").trim().toLowerCase();
const texts = {};
const text = (k) => (texts[k] ??= norm(fs.readFileSync(`${cache}/${k}.txt`, "utf8")));
const W = { two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, twelve: 12, twenty: 20, "twenty-five": 25, "forty-five": 45, "thirty-six": 36, "seventy-five": 75, fifty: 50 };
const RE = /\d+(?:\.\d+)?|\b(?:seventy-five|thirty-six|forty-five|twenty-five|two|three|four|five|six|seven|eight|nine|ten|twelve|twenty|fifty)\b/g;
const nums = (s) => [...s.toLowerCase().replace(/(\d),(?=\d{3})/g, "$1").matchAll(RE)].map((m) => String(W[m[0]] ?? m[0]));
const BAN = /\b(diya|clean eating|cheat|detox|guilt-free|streak|unlock|journey|simply|just|easy|easily)\b|—/i;
let quotes = 0; const used = new Set();
const quote = (w, [k, q]) => {
  quotes++; used.add(k);
  if (!SOURCES[k]) bad.push(`${w}: no source ${k}`);
  else if (cache && !text(k).includes(norm(q))) bad.push(`${w}: not on ${k}: "${q}"`);
};
for (const r of ROUTES) {
  if (!COUNTRIES.some(([c]) => c === r.country)) bad.push(r.id + ": country");
  const ids = new Set();
  r.time_q.forEach((x) => quote(r.id + " time", x));
  if (!r.time_ours) { const have = new Set(r.time_q.flatMap((x) => nums(x[1]))); for (const n of nums(r.time)) if (!have.has(n)) bad.push(`${r.id} time: ${n} is in no quote`); }
  for (const c of r.costs) {
    if (c[2]) { quote(`${r.id} cost ${c[0]}`, [c[2], c[3]]); if (c[4] !== "ours") for (const n of nums(c[1])) if (!nums(c[3]).includes(n)) bad.push(`${r.id} cost ${c[0]}: ${n} is in no quote`); }
    else if (/[$£₹]\d/.test(c[1])) bad.push(`${r.id} cost ${c[0]}: price without a source`);
  }
  for (const s of r.steps) {
    const w = `${r.id}/${s.id}`;
    if (ids.has(s.id)) bad.push(w + ": duplicate id"); ids.add(s.id);
    if (!(s.min >= 5 && s.min <= 60)) bad.push(w + ": minutes");
    if (s.link) { used.add(s.link); if (!SOURCES[s.link]) bad.push(w + ": link " + s.link); }
    s.q.forEach((x) => quote(w, x));
    const have = new Set([...s.q.flatMap((x) => nums(x[1])), ...(s.ours || [])]);
    const said = [s.t, s.why, s.do, s.real || "", ...(s.ask || []).flat()].join(" ");
    for (const n of nums(said)) if (!have.has(n)) bad.push(`${w}: ${n} is in no quote`);
    if (BAN.test(said)) bad.push(`${w}: word "${said.match(BAN)[0]}"`);
  }
  if (r.steps.filter((s) => !s.real).length < 2) bad.push(r.id + ": needs two steps that finish in one sitting");
}
console.log(`certified: ${ROUTES.length} routes, ${ROUTES.reduce((n, r) => n + r.steps.length, 0)} steps, ${quotes} quotes from ${used.size} pages, read ${CHECKED}${cache ? "; every quote compared with the saved page" : ""}`);
const un = Object.keys(SOURCES).filter((k) => !used.has(k));
if (un.length) console.log("unused sources:", un.join(", "));
if (bad.length) { console.error(bad.join("\n")); process.exit(1); }
console.log("ok");
