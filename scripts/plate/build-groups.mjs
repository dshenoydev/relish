// The plate's category drawer content: scripts/plate/groups.src.json -> src/plate/build/groups.json.
// With --cache DIR every quote is compared with the saved full text it came from; without it, the built file is checked
// for dangling claim and source ids only.   node scripts/plate/build-groups.mjs --cache C:/Temp/relish/order
import fs from "node:fs";
import path from "node:path";
const ci = process.argv.indexOf("--cache"), CACHE = ci >= 0 ? process.argv[ci + 1] : null;
const src = JSON.parse(fs.readFileSync("scripts/plate/groups.src.json", "utf8"));
const ODS = { "ods-iron": ["ods-Iron.txt", "Iron: fact sheet for health professionals", "NIH Office of Dietary Supplements", "https://ods.od.nih.gov/factsheets/Iron-HealthProfessional/"], "ods-vita": ["ods-VitaminA.txt", "Vitamin A and carotenoids: fact sheet for health professionals", "NIH Office of Dietary Supplements", "https://ods.od.nih.gov/factsheets/VitaminA-HealthProfessional/"] };
const errs = [], used = new Set();
const claimIds = [...src.order.claims, ...Object.values(src.groups).flatMap((g) => [...g.order.claims, ...g.time.claims, ...g.tips.flatMap((t) => t.claims)])];
for (const id of claimIds) { if (!src.claims[id]) errs.push("no claim " + id); else used.add(id); }
for (const id of Object.keys(src.claims)) if (!used.has(id)) errs.push("unused claim " + id);
const keys = [...new Set(Object.values(src.claims).flatMap((c) => c.quotes.map((q) => q[0])))];
let sources = {};
const out = "src/plate/build/groups.json";
if (CACHE) {
  const meta = JSON.parse(fs.readFileSync(path.join(CACHE, "meta.json"), "utf8"));
  const norm = (s) => s.replace(/&gt;/g, ">").replace(/&lt;/g, "<").replace(/&amp;/g, "&").replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16))).replace(/\s+/g, " ");
  const text = {};
  for (const k of keys) {
    if (ODS[k]) { const [f, title, cite, url] = ODS[k]; text[k] = norm(fs.readFileSync(path.join(CACHE, f), "utf8")); sources[k] = { title, cite, url, read: "FULL" }; continue; }
    const m = meta[k]; if (!m?.pmc) { errs.push("no open full text for " + k); continue; }
    const f = path.join(CACHE, m.pmc + ".txt");
    if (!fs.existsSync(f) || fs.statSync(f).size < 9000) { errs.push(`${k}: full text of ${m.pmc} is not in the cache`); continue; }
    text[k] = norm(fs.readFileSync(f, "utf8"));
    sources[k] = { title: m.title, cite: m.cite, url: `https://pmc.ncbi.nlm.nih.gov/articles/${m.pmc}/`, read: "FULL" };
  }
  let n = 0;
  for (const [id, c] of Object.entries(src.claims)) for (const [k, q] of c.quotes) { n++; if (text[k] && !text[k].includes(norm(q))) errs.push(`${id}: quote not found in ${k}: ${q.slice(0, 80)}`); }
  console.log(`${n} quotes compared with ${Object.keys(text).length} saved texts`);
} else sources = JSON.parse(fs.readFileSync(out, "utf8")).sources;
for (const k of keys) if (!sources[k]) errs.push("no source record for " + k);
if (errs.length) { console.log(errs.join("\n")); process.exit(1); }
if (CACHE) fs.writeFileSync(out, JSON.stringify({ ...src, sources }));
console.log(`groups: ${Object.keys(src.groups).length} groups, ${Object.keys(src.claims).length} claims, ${keys.length} sources ok`);
