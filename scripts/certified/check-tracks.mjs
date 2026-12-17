// Tracks page data: every quote is word for word in the saved page, every route and claim exists, quiz answers are valid.
//   node scripts/certified/check-tracks.mjs [--cache C:/Temp/relish/cert/txt]
import fs from "node:fs";
import { TRACKS, PEOPLE, VIDEOS, QUIZ, METHOD, PAPERS } from "../../src/certified/tracks.js";
import { TERMS } from "../../src/certified/terms.js";
import { ROUTES, SOURCES } from "../../src/certified/routes.js";
const groups = JSON.parse(fs.readFileSync("src/plate/build/groups.json", "utf8"));
const i = process.argv.indexOf("--cache"), cache = i > 0 ? process.argv[i + 1] : null, bad = [];
const norm = (s) => s.replace(/\s+/g, " ").trim().toLowerCase();
let n = 0;
const quote = (w, [k, q]) => { n++; if (!k.startsWith("PMC") && !SOURCES[k]) return bad.push(`${w}: no source ${k}`);
  if (cache && !norm(fs.readFileSync(`${cache}/${k}.txt`, "utf8")).includes(norm(q))) bad.push(`${w}: not on ${k}: "${q}"`); };
for (const t of TRACKS) {
  t.routes.forEach((r) => ROUTES.some((x) => x.id === r) || bad.push(`${t.id}: no route ${r}`));
  t.people.forEach((p) => PEOPLE[p] || bad.push(`${t.id}: no person ${p}`));
  t.videos.forEach((v) => VIDEOS[v] || bad.push(`${t.id}: no video ${v}`));
  t.lessons.forEach((c) => groups.claims[c] || bad.push(`${t.id}: no claim ${c}`));
  t.facts.forEach((f) => f.q.forEach((q) => quote(t.id + " fact", q))); t.exam_q.forEach((q) => quote(t.id + " exam", q));
  for (const [q, choices, right, , claim] of QUIZ[t.id]) if (!choices[right] || (claim && !groups.claims[claim])) bad.push(`${t.id} quiz: ${q}`);
}
for (const [k, p] of Object.entries(PEOPLE)) { SOURCES[p.page] || bad.push(`${k}: no page`); p.q.forEach((q) => quote(k, q)); if (p.paper && !PAPERS[p.paper]) bad.push(`${k}: no paper`); }
for (const [k, p] of Object.entries(PAPERS)) p.q.forEach((q) => quote(k, q));
METHOD.forEach((m) => m.q.forEach((q) => quote("method", q)));
TERMS.forEach((t) => t.src && !SOURCES[t.src] && bad.push(`term ${t.id}: no source ${t.src}`));
console.log(`tracks: ${TRACKS.length}, ${Object.keys(PEOPLE).length} people entries, ${TERMS.length} terms, ${n} quotes${cache ? " compared with saved pages" : ""}`);
if (bad.length) { console.error(bad.join("\n")); process.exit(1); }
console.log("ok");
