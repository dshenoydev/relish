#!/usr/bin/env node
// Licence + author for every Wikimedia image the site shows.
//   node scripts/images/fetch-licences.mjs           query Commons, write fields, drop non-free images
//   node scripts/images/fetch-licences.mjs --dry     report only, write nothing
//
// Sources scanned:
//   src/atlas/data/images.json      (atlas snapshots, nutrient Grounded photos, glossary images)
//   src/content/glossary.json       (imageCredit is re-pointed at the images.json credit; check-glossary requires that)
//   src/articles/art-real.json, src/home/home-real.json (photos fetched by fetch-article-photos.mjs; re-verified)
//   any other file under src/ that mentions upload/thumb.wikimedia.org (reported, so nothing slips through)
// For each image: { licence, author, licenceUrl, sourcePage } is stored next to it and `credit` becomes
// "Photo: <author>, <licence>" ("Image: …" for drawings/diagrams). Free = CC0, CC BY, CC BY-SA, public domain.
// A non-free image (fair use, GFDL-only, NC/ND, missing) is dropped: images.json keeps the entry as
// { page, dropped: "<reason>" } (fetch-images.mjs then leaves it alone) and the glossary entry loses its image.
// src/nutrients/data/*.json is generated from images.json by scripts/nutrients/build-nutrients.mjs (npm prebuild).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { fileFromUrl, licencesFor, liteOf } from "./commons.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const P = (...a) => path.join(ROOT, ...a);
const DRY = process.argv.includes("--dry");
const readJ = (f) => JSON.parse(fs.readFileSync(f, "utf8"));
const writeJ = (f, v, sp = 1) => { if (!DRY) fs.writeFileSync(f, JSON.stringify(v, null, sp) + "\n"); };

const IMAGES = P("src/atlas/data/images.json");
const GLOSS = P("src/content/glossary.json");
const REAL_FILES = [P("src/articles/art-real.json"), P("src/home/home-real.json")].filter((f) => fs.existsSync(f));

const isDrawing = (title) => /\.(svg|png|gif)$/i.test(title) && !/photo/i.test(title);
export const credit = (info, title) => `${isDrawing(title || "") ? "Image" : "Photo"}: ${info.author}, ${info.licence}`;

// ---------- collect ----------
const images = readJ(IMAGES);
const files = [];
for (const v of Object.values(images)) { const f = v.thumb && fileFromUrl(v.thumb); if (f) { v._f = f; files.push(f); } }
const realSets = REAL_FILES.map((f) => ({ f, data: readJ(f) }));
for (const s of realSets) for (const v of Object.values(s.data)) { const f = v?.file && { wiki: "commons", title: v.file }; if (f) { v._f = f; files.push(f); } }

// other src files that point at Wikimedia (report only)
const stray = [];
(function walk(d) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) { walk(p); continue; }
    if (!/\.(json|jsx?|mjs|css|md)$/.test(e.name)) continue;
    const rel = path.relative(ROOT, p).replace(/\\/g, "/");
    if (rel === "src/atlas/data/images.json" || rel === "src/content/glossary.json" || rel.startsWith("src/nutrients/data/")) continue;
    const m = fs.readFileSync(p, "utf8").match(/https?:\/\/(?:upload|thumb)\.wikimedia\.org\/[^\s"')]+/g);
    if (m) for (const u of m) { stray.push({ file: rel, url: u }); const f = fileFromUrl(u); if (f) files.push(f); }
  }
})(P("src"));

console.log(`Querying Commons for ${new Set(files.map((f) => f.wiki + "|" + f.title)).size} files…`);
const info = await licencesFor(files);
const get = (f) => info.get(f.wiki + "|" + f.title);

// ---------- images.json ----------
const dropped = [], counts = {};
let kept = 0;
for (const [k, v] of Object.entries(images)) {
  const f = v._f; delete v._f;
  if (!f) continue;
  const x = get(f);
  if (!x || x.missing || !x.free) {
    const why = !x ? "Commons API gave no answer" : x.missing ? "file not found on Commons" : f.wiki === "en" ? `English-Wikipedia-only file (${x.licence || "no licence"}; usually fair use)` : `licence not free: ${x.licence || "none stated"}`;
    if (!x) { console.warn(`  ? ${k}: no API answer, left unchanged`); continue; }
    dropped.push({ where: "images.json", key: k, file: f.title, why });
    images[k] = { page: v.page, dropped: why, file: f.title };
    continue;
  }
  Object.assign(v, { licence: x.licence, author: x.author, licenceUrl: x.licenceUrl, sourcePage: x.sourcePage, credit: credit(x, f.title) });
  counts[x.licence] = (counts[x.licence] || 0) + 1; kept++;
}
writeJ(IMAGES, images);

// ---------- glossary ----------
const gloss = readJ(GLOSS);
const byThumb = new Map(Object.values(images).filter((v) => v.thumb).map((v) => [v.thumb, v]));
const droppedThumb = new Set(dropped.map((d) => d.file));
let gFixed = 0;
for (const e of Array.isArray(gloss) ? gloss : gloss.entries || gloss.terms || []) {
  if (!e.image || e.image.startsWith("/")) continue;
  const im = byThumb.get(e.image);
  if (im) { if (e.imageCredit !== im.credit) { e.imageCredit = im.credit; gFixed++; } continue; }
  const f = fileFromUrl(e.image);
  if (f && (droppedThumb.has(f.title) || !get(f)?.free)) {
    dropped.push({ where: "glossary.json", key: e.id, file: f.title, why: "same file dropped from images.json or not free" });
    delete e.image; delete e.imageCredit; delete e.imagePage;
  }
}
writeJ(GLOSS, gloss, 1);

// ---------- art-real / home-real (re-verify) ----------
for (const s of realSets) {
  for (const [k, v] of Object.entries(s.data)) {
    const f = v?._f; if (!f) continue; delete v._f;
    const x = get(f);
    if (!x || x.missing) continue;
    if (!x.free) { dropped.push({ where: path.basename(s.f), key: k, file: f.title, why: `licence not free: ${x.licence}` }); delete s.data[k]; continue; }
    Object.assign(v, { licence: x.licence, author: x.author, licenceUrl: x.licenceUrl, sourcePage: x.sourcePage, credit: credit(x, f.title) });
  }
  writeJ(s.f, s.data, 1);
  if (s.f.endsWith("art-real.json") && !DRY) fs.writeFileSync(s.f.replace(/\.json$/, "-lite.json"), JSON.stringify(liteOf(s.data)) + "\n");
}

// ---------- report ----------
console.log(`\nimages.json: ${kept} free images with licence + author, ${dropped.filter((d) => d.where === "images.json").length} dropped`);
console.log(`glossary.json: ${gFixed} credits updated`);
console.log("\nLicences:");
for (const [l, n] of Object.entries(counts).sort((a, b) => b[1] - a[1])) console.log(`  ${String(n).padStart(4)}  ${l}`);
if (dropped.length) { console.log("\nDropped (not free or not on Commons):"); for (const d of dropped) console.log(`  ${d.where} · ${d.key} · ${d.file} · ${d.why}`); }
const strayOther = stray.filter((s) => !REAL_FILES.some((f) => path.relative(ROOT, f).replace(/\\/g, "/") === s.file));
if (strayOther.length) { console.log("\nOther files pointing at Wikimedia (check by hand):"); for (const s of strayOther) console.log(`  ${s.file}  ${s.url}`); }
if (DRY) console.log("\n(dry run: nothing written)");
else console.log("\nNext: node scripts/nutrients/build-nutrients.mjs (nutrient pages pick up the new credits)");
