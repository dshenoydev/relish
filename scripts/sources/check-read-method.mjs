#!/usr/bin/env node
// Audit of the read-method label. A source may say "read: FULL" (the reader sees "We read the whole paper") only when
// the whole text was read, and the record must say where that text is. A FULL source with no evidence is listed.
//   node scripts/sources/check-read-method.mjs            report counts per area, write the list to stdout as JSON
//   node scripts/sources/check-read-method.mjs --strict   exit 1 when any FULL source has no evidence
// Evidence is either a cached text in the record (`textId` plus a file under --cache, at least MIN_CHARS long) or a
// `textChars` count written by scripts/plate/build-groups.mjs when it checked the saved text. Records without either
// are reported; nothing is relabelled here.
import fs from "node:fs";
import path from "node:path";

const args = process.argv.slice(2);
const STRICT = args.includes("--strict");
const ci = args.indexOf("--cache");
const CACHE = ci >= 0 ? args[ci + 1] : "C:/Temp/relish-nutrient-cards/deliver/cache/text";
const MIN_CHARS = 9000; // the same floor scripts/plate/build-groups.mjs uses for a usable full text
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1")), "../..");

const readJson = (f) => JSON.parse(fs.readFileSync(f, "utf8"));
const cached = (textId) => {
  if (!textId) return null;
  const f = path.join(CACHE, `${textId}.txt`);
  return fs.existsSync(f) && fs.statSync(f).size >= MIN_CHARS ? fs.statSync(f).size : null;
};

// one record -> { label: "FULL" | other, evidence: "textId" | "textChars" | null, where }
const check = (rec, where, out) => {
  if (!rec || rec.read !== "FULL") return;
  out.full++;
  if (rec.textChars >= MIN_CHARS) { out.ok++; return; }
  const bytes = cached(rec.textId);
  if (bytes) { out.ok++; return; }
  out.missing.push({ where, id: rec.id || rec.pmcid || rec.url || rec.title?.slice(0, 60), textId: rec.textId || null });
};

const areas = {};
// 1. nutrient deep cards: an array of sources per card
const deepDir = path.join(ROOT, "src/nutrients/deep");
areas.deepCards = { full: 0, ok: 0, missing: [] };
for (const f of fs.readdirSync(deepDir).filter((x) => x.endsWith(".json"))) {
  const card = readJson(path.join(deepDir, f));
  for (const s of card.sources || []) check(s, f, areas.deepCards);
}
// 2. public source registry: an object keyed by an id, one record per source
const pubDir = path.join(ROOT, "public/sources");
areas.publicSources = { full: 0, ok: 0, missing: [] };
for (const f of fs.readdirSync(pubDir).filter((x) => x.endsWith(".json"))) {
  const reg = readJson(path.join(pubDir, f));
  for (const [k, rec] of Object.entries(reg)) check({ id: k, ...rec }, f, areas.publicSources);
}
// 3. plate category drawer sources: a map keyed by source id
const groupsFile = path.join(ROOT, "src/plate/build/groups.json");
areas.plateGroups = { full: 0, ok: 0, missing: [] };
if (fs.existsSync(groupsFile)) {
  const g = readJson(groupsFile);
  for (const [k, rec] of Object.entries(g.sources || {})) check({ id: k, ...rec }, "groups.json", areas.plateGroups);
}

const summary = Object.fromEntries(Object.entries(areas).map(([k, v]) => [k, { FULL: v.full, withEvidence: v.ok, withoutEvidence: v.missing.length }]));
const total = Object.values(summary).reduce((a, s) => a + s.withoutEvidence, 0);
console.log(JSON.stringify({ cache: CACHE, minChars: MIN_CHARS, summary, examples: Object.fromEntries(Object.entries(areas).map(([k, v]) => [k, v.missing.slice(0, 15)])) }, null, 2));
if (STRICT && total > 0) { console.error(`${total} FULL sources have no evidence`); process.exit(1); }
