#!/usr/bin/env node
// Two worlds audit (docs/v2-plan.md "Two worlds"): every entity should have a Grounded (photo / precise diagram) image
// and an Approachable (illustrated) one. Lists the gaps and checks licence completeness; always exits 0 (a report,
// not a gate).   node scripts/ui/check-worlds.mjs [--list]   (--list prints every gap, not just the first few)
//
// Checks
//   articles   catalog slugs without a photo twin (src/articles/art-real.json) and without an illustration (art.js)
//   nutrients  src/nutrients/data/*.json: image.real / image.cozy missing, identical, or cozy still a shared group picture
//   foods      src/foods/data/*.json: images.real / images.cozy missing, identical, or file absent in public/
//   home       the four cards: photo (src/home/home-real.json) + illustration
//   code       <WorldImage> calls passing only one side, or the same expression to both sides
//   licences   images.json entries with a thumb but no licence/author; art-real/home-real entries without licence,
//              author or sourcePage; glossary imageCredit that doesn't match images.json
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const P = (...a) => path.join(ROOT, ...a);
const LIST = process.argv.includes("--list");
const readJ = (f, d = null) => (fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, "utf8")) : d);
const pub = (src) => typeof src === "string" && src.startsWith("/") && fs.existsSync(P("public", src.split("?")[0]));
const rows = [];  // [area, total, ok, gaps[]]
const add = (area, total, gaps) => rows.push([area, total, total - new Set(gaps.map((g) => g.split(":")[0])).size, gaps]);

// ---------- articles ----------
const catalog = readJ(P("src/articles/catalog.json"), []);
const real = readJ(P("src/articles/art-real.json"), {});
const queries = readJ(P("scripts/images/article-photo-queries.json"), {});
const artSrc = fs.readFileSync(P("src/articles/art.js"), "utf8");
const storySrc = fs.existsSync(P("src/story/art.js")) ? fs.readFileSync(P("src/story/art.js"), "utf8") : "";
const scenes = readJ(P("src/articles/scenes.json"), {}), retired = new Set(readJ(P("src/articles/art-retired.json"), []));
const hasScene = (slug) => !!scenes[slug] && pub(`/articles/scene/${slug}.webp`);
const hasArt = (k) => !!k && (new RegExp(`"${k}"\\s*:\\s*\\{[^}]*ready:\\s*true`).test(artSrc) || new RegExp(`["']?${k}["']?\\s*:\\s*\\{[^}]*ready:\\s*true`).test(storySrc));
{
  const gaps = [];
  for (const a of catalog) {
    const r = real[a.slug];
    if (hasScene(a.slug) && (!r || retired.has(a.slug))) { /* the still life serves both worlds */ }
    else if (!r) gaps.push(`${a.slug}: no photo twin${queries[a.slug]?.none ? ` (on purpose: ${queries[a.slug].none})` : ""}`);
    else if (!pub(r.src)) gaps.push(`${a.slug}: photo file missing ${r.src}`);
    if (!hasScene(a.slug)) gaps.push(`${a.slug}: no still life (add a line to scripts/articles/art3d/scenes.txt)`);
  }
  add("articles (photo + illustration)", catalog.length, gaps);
}

// ---------- nutrients ----------
{
  const dir = P("src/nutrients/data");
  const files = fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.endsWith(".json") && f !== "index.json") : [];
  const gaps = [];
  for (const f of files) {
    const n = readJ(path.join(dir, f)); const im = n.image || {}; const id = n.id || f;
    if (!im.real) gaps.push(`${id}: no Grounded image`);
    if (!im.cozy) gaps.push(`${id}: no Approachable image`);
    else if (im.real && im.real.src === im.cozy.src) gaps.push(`${id}: real === cozy`);
    else if (/\/atlas\/garden\/plate-/.test(im.cozy.src)) gaps.push(`${id}: cozy is the shared group picture (${path.basename(im.cozy.src)}), no per-nutrient illustration`);
  }
  add("nutrients", files.length, gaps);
}

// ---------- foods ----------
{
  const dir = P("src/foods/data");
  const files = fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.endsWith(".json")) : [];
  const gaps = [];
  for (const f of files) {
    const d = readJ(path.join(dir, f)); const im = d.images || {}; const id = d.id || f;
    if (!im.real || !pub(im.real)) gaps.push(`${id}: Grounded render missing (${im.real || "none"})`);
    if (!im.cozy || !pub(im.cozy)) gaps.push(`${id}: Approachable render missing (${im.cozy || "none"})`);
    if (im.real && im.real === im.cozy) gaps.push(`${id}: real === cozy`);
  }
  add("foods (both renders)", files.length, gaps);
}

// ---------- home ----------
{
  const hr = readJ(P("src/home/home-real.json"), {});
  const home = fs.existsSync(P("src/home/Home.jsx")) ? fs.readFileSync(P("src/home/Home.jsx"), "utf8") : "";
  const keys = ["read", "nutrients", "plate", "diya"];
  const gaps = [];
  for (const k of keys) if (!hr[k] || !pub(hr[k].src)) gaps.push(`${k}: no Grounded photo`);
  const cozy = [...home.matchAll(/\["\/[a-z]+", "[a-z]+", "([^"]+)"/g)].map((m) => m[1]);
  for (const c of cozy) if (!pub(c)) gaps.push(`${c}: Approachable illustration file missing`);
  add("home cards", keys.length, gaps);
}

// ---------- code: one-sided WorldImage ----------
{
  const gaps = []; let total = 0;
  (function walk(d) {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) { walk(p); continue; }
      if (!/\.jsx$/.test(e.name) || p.endsWith(path.join("ui", "world.jsx"))) continue;
      const src = fs.readFileSync(p, "utf8");
      for (const m of src.matchAll(/<WorldImage\b([\s\S]*?)\/>/g)) {
        total++;
        const attrs = m[1], line = src.slice(0, m.index).split("\n").length, where = `${path.relative(ROOT, p).replace(/\\/g, "/")}:${line}`;
        const r = attrs.match(/\breal=\{([^}]*(?:\{[^}]*\}[^}]*)*)\}/), c = attrs.match(/\bcozy=\{([^}]*(?:\{[^}]*\}[^}]*)*)\}/);
        if (!r || !c) gaps.push(`${where}: only ${r ? "real" : "cozy"} passed`);
        else if (r[1].trim() === c[1].trim()) gaps.push(`${where}: same image for both worlds (${r[1].trim()})`);
      }
    }
  })(P("src"));
  add("WorldImage calls", total, gaps);
}

// ---------- licences ----------
{
  const images = readJ(P("src/atlas/data/images.json"), {});
  const gaps = []; let total = 0;
  for (const [k, v] of Object.entries(images)) {
    if (!v.thumb) continue; total++;
    if (!v.licence || !v.author || !v.sourcePage) gaps.push(`images.json ${k}: licence/author missing (run scripts/images/fetch-licences.mjs)`);
  }
  for (const [name, data] of [["art-real", real], ["home-real", readJ(P("src/home/home-real.json"), {})]]) {
    for (const [k, v] of Object.entries(data)) {
      total++;
      if (!v.licence || !v.author || !v.sourcePage || !v.credit) gaps.push(`${name} ${k}: licence/author/source missing`);
    }
  }
  const gl = readJ(P("src/content/glossary.json"), { entries: [] });
  const byThumb = new Map(Object.values(images).filter((v) => v.thumb).map((v) => [v.thumb, v]));
  for (const e of gl.entries || []) {
    if (!e.image || e.image.startsWith("/")) continue; total++;
    const im = byThumb.get(e.image);
    if (!im) gaps.push(`glossary ${e.id}: remote image not in images.json`);
    else if (e.imageCredit !== im.credit) gaps.push(`glossary ${e.id}: imageCredit "${e.imageCredit}" != "${im.credit}"`);
  }
  const dropped = Object.entries(images).filter(([, v]) => v.dropped);
  add("licences (images with licence + author)", total, gaps);
  if (dropped.length) rows.push(["  dropped as non-free (info)", dropped.length, 0, dropped.map(([k, v]) => `${k}: ${v.dropped}`)]);
}

// ---------- report ----------
const pad = (s, n) => String(s).padEnd(n);
console.log("\nTwo worlds: entities with both a Grounded and an Approachable image\n");
console.log(pad("Area", 44) + pad("Total", 7) + pad("Complete", 10) + "Gaps");
console.log("-".repeat(70));
for (const [area, total, ok, gaps] of rows) console.log(pad(area, 44) + pad(total, 7) + pad(area.includes("(info)") ? "-" : ok, 10) + gaps.length);
for (const [area, , , gaps] of rows) {
  if (!gaps.length) continue;
  console.log(`\n${area.trim()}:`);
  for (const g of LIST ? gaps : gaps.slice(0, 8)) console.log("  " + g);
  if (!LIST && gaps.length > 8) console.log(`  … ${gaps.length - 8} more (--list)`);
}
process.exit(0);
