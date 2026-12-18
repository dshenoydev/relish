#!/usr/bin/env node
// Imports the deep nutrient cards: C:/Temp/relish-nutrient-cards/deliver/<id>.json -> src/nutrients/deep/<id>.json,
// structure files -> public/nutrients/structures/<id>/. Refuses a card whose citations are not all live sources
// (read FULL or DATABASE) or whose `refs` point to nothing. `held` is dropped: it is never shown.
//   node scripts/nutrients/import-deep.mjs [--from DIR] [id ...]
import fs from "node:fs";
import path from "node:path";
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1")), "../..");
const args = process.argv.slice(2);
const fi = args.indexOf("--from"); const FROM = fi >= 0 ? args.splice(fi, 2)[1] : "C:/Temp/relish-nutrient-cards/deliver";
const OUT = path.join(ROOT, "src/nutrients/deep"), PUB = path.join(ROOT, "public/nutrients/structures");
fs.mkdirSync(OUT, { recursive: true }); fs.mkdirSync(PUB, { recursive: true });
const ids = args.length ? args : fs.readdirSync(FROM).filter((f) => f.endsWith(".json")).map((f) => f.replace(/\.json$/, ""));
let bad = 0;
function walkRefs(o, fn, pathS = "") {
  if (Array.isArray(o)) o.forEach((x, i) => walkRefs(x, fn, pathS + "/" + i));
  else if (o && typeof o === "object") for (const [k, v] of Object.entries(o)) { if (k === "refs" && Array.isArray(v)) fn(v, pathS); else walkRefs(v, fn, pathS + "/" + k); }
}
for (const id of ids) {
  const card = JSON.parse(fs.readFileSync(path.join(FROM, id + ".json"), "utf8"));
  // no independent second read recorded = not ready (the writer drops the file in deliver/ before the checker has run)
  if (!card.check?.by) { bad++; console.log(`REFUSED ${id}: no independent check yet`); continue; }
  const src = new Map(card.sources.map((s) => [s.id, s])); const errs = [];
  walkRefs({ ...card, held: undefined, sources: undefined, check: undefined }, (refs, p) => {
    for (const r of refs) { const [sid, k] = String(r).split(":"); const s = src.get(sid);
      if (!s) errs.push(`${p}: ${r} is not a source`); else if (!s.live) errs.push(`${p}: ${r} cites a non-live source (${s.read})`);
      else if (k != null && !s.passages?.[+k]) errs.push(`${p}: ${r} has no such passage`); }
  });
  if (errs.length) { bad++; console.log(`REFUSED ${id}: ${errs.length} problems`, errs.slice(0, 5)); continue; }
  // a structure file with many atoms all at one point draws as a single dot (seen: the database "ideal" file for
  // beta-carotene): that view is left out. A single ion at the origin is fine.
  const flat = (f) => { if (!f.endsWith(".sdf") || !fs.existsSync(path.join(FROM, f))) return false; const L = fs.readFileSync(path.join(FROM, f), "utf8").split(/\r?\n/), n = +L[3].slice(0, 3);
    return n > 1 && L.slice(4, 4 + n).every((l) => +l.slice(0, 10) === 0 && +l.slice(10, 20) === 0 && +l.slice(20, 30) === 0); };
  const dropped = card.structure.views.filter((v) => flat(v.file));
  if (dropped.length) { card.structure.views = card.structure.views.filter((v) => !dropped.includes(v)); console.log(`  ${id}: left out ${dropped.length} view(s) with no 3D coordinates`); }
  const files = new Set(card.structure.views.map((v) => v.file));
  for (const f of files) { if (!fs.existsSync(path.join(FROM, f))) { bad++; console.log(`REFUSED ${id}: missing ${f}`); files.clear(); break; } }
  if (!files.size) continue;
  for (const f of files) { const dst = path.join(PUB, f.replace(/^structures\//, "")); fs.mkdirSync(path.dirname(dst), { recursive: true }); fs.copyFileSync(path.join(FROM, f), dst); }
  const out = { ...card, held: undefined, sources: card.sources.filter((s) => s.live).map(({ textId, ...s }) => s) };
  for (const v of out.structure.views) v.file = "/nutrients/" + v.file;
  fs.writeFileSync(path.join(OUT, id + ".json"), JSON.stringify(out));
  console.log("ok", id, `${out.sources.length} sources, ${files.size} files`);
}
const have = fs.readdirSync(OUT).filter((f) => f.endsWith(".json") && f !== "index.json").map((f) => f.replace(/\.json$/, "")).sort();
fs.writeFileSync(path.join(OUT, "index.json"), JSON.stringify(have));
console.log(`${have.length} deep cards live, ${bad} refused`);
process.exit(bad ? 1 : 0);
