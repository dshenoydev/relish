#!/usr/bin/env node
// Grounded (photographic) twins: one openly licensed Wikimedia Commons photo per article (and per home card).
//   node scripts/images/fetch-article-photos.mjs                    articles: queries -> public/articles/real/*.webp
//   node scripts/images/fetch-article-photos.mjs --set home         home cards: public/home/real/*.webp
//   node scripts/images/fetch-article-photos.mjs --only a,b --force refetch some slugs
//   node scripts/images/fetch-article-photos.mjs --sheet            also write contact sheets (C:/Temp/img-work/sheets) to review
// Queries live in scripts/images/<set>-photo-queries.json (a string, {q, skip}, {file}, or {none}). Only CC0 / CC BY /
// CC BY-SA / public-domain files are used (scripts/images/commons.mjs). Downloads Commons' own 1200 px thumbnail (never
// the original) to C:/Temp/img-work, converts with Pillow (scripts/images/to-webp.py: <=1200 px, <=150 KB), deletes the
// temp file. Output: src/articles/art-real.json (or src/home/home-real.json) slug -> {src, alt, w, h, file, licence,
// author, licenceUrl, sourcePage, credit, q}. Re-check licences any time with scripts/images/fetch-licences.mjs.
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { UA, isFree, shortAuthor, liteOf } from "./commons.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const arg = (k) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : null; };
const SET = arg("--set") || "articles";
const ONLY = (arg("--only") || "").split(",").filter(Boolean);
const FORCE = process.argv.includes("--force");
const SHEET = process.argv.includes("--sheet");
const CONF = {
  articles: { queries: "scripts/images/article-photo-queries.json", out: "src/articles/art-real.json", lite: "src/articles/art-real-lite.json", dir: "public/articles/real", url: "/articles/real" },
  home: { queries: "scripts/images/home-photo-queries.json", out: "src/home/home-real.json", dir: "public/home/real", url: "/home/real" },
}[SET];
const WORK = "C:/Temp/img-work";
fs.mkdirSync(WORK, { recursive: true });
fs.mkdirSync(path.join(ROOT, CONF.dir), { recursive: true });
const PY = path.join(ROOT, "scripts/images/to-webp.py");
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const queries = JSON.parse(fs.readFileSync(path.join(ROOT, CONF.queries), "utf8"));
const outFile = path.join(ROOT, CONF.out);
const out = fs.existsSync(outFile) ? JSON.parse(fs.readFileSync(outFile, "utf8")) : {};
const strip = (h) => String(h || "").replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/\s+/g, " ").trim();
const BAD = /\b(logo|map|flag|coat of arms|stamp|poster|banner|icon|screenshot|cartoon|clipart|drawing|painting|advert|nude|naked|bikini)\b/i;

async function api(params) {
  const u = "https://commons.wikimedia.org/w/api.php?" + new URLSearchParams({ action: "query", format: "json", formatversion: "2", ...params });
  for (let t = 0; t < 4; t++) {
    try { const r = await fetch(u, { headers: { "user-agent": UA } }); if (r.ok) return await r.json(); } catch {}
    await sleep(2000 * (t + 1));
  }
  return null;
}
const II = { prop: "imageinfo", iiprop: "url|size|mime|extmetadata", iiurlwidth: "1200" };

async function candidates(spec) {
  if (spec.file) { const j = await api({ titles: spec.file, ...II }); return j?.query?.pages || []; }
  const j = await api({ generator: "search", gsrnamespace: "6", gsrsearch: `${spec.q} filetype:bitmap`, gsrlimit: "25", ...II });
  return (j?.query?.pages || []).sort((a, b) => a.index - b.index);
}

const used = new Set(Object.values(out).map((v) => v.file));
const report = { ok: [], skipped: [], failed: [] };
const slugs = Object.keys(queries).filter((k) => !k.startsWith("//") && (!ONLY.length || ONLY.includes(k)));
for (const slug of slugs) {
  let spec = queries[slug];
  if (typeof spec === "string") spec = { q: spec };
  if (spec.none) { delete out[slug]; report.skipped.push(`${slug}: ${spec.none}`); continue; }
  const sig = spec.file || `${spec.q}#${spec.skip || 0}`;
  const dest = path.join(ROOT, CONF.dir, `${slug}.webp`);
  if (!FORCE && out[slug]?.q === sig && fs.existsSync(dest)) { report.ok.push(slug); continue; }
  if (out[slug]) used.delete(out[slug].file);
  const pages = await candidates(spec);
  const good = pages.filter((p) => {
    const ii = p.imageinfo?.[0]; if (!ii) return false;
    const lic = strip(ii.extmetadata?.LicenseShortName?.value);
    const ratio = ii.width / ii.height;
    return /image\/(jpeg|png|webp)/.test(ii.mime) && (spec.file || (ii.width >= 900 && ratio > 0.62 && ratio < 2.1 && !BAD.test(p.title)))
      && isFree(lic) && ii.thumburl && (spec.file || !used.has(p.title));
  });
  const p = good[spec.skip || 0];
  if (!p) { delete out[slug]; fs.rmSync(dest, { force: true }); report.failed.push(`${slug}: no free photo for "${spec.q || spec.file}"`); continue; }
  const ii = p.imageinfo[0], m = ii.extmetadata || {};
  const tmp = path.join(WORK, `${SET}-${slug}${path.extname(new URL(ii.thumburl).pathname) || ".jpg"}`);
  try {
    const r = await fetch(ii.thumburl, { headers: { "user-agent": UA } });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    fs.writeFileSync(tmp, Buffer.from(await r.arrayBuffer()));
    const [w, h, bytes] = execFileSync("python", ["-E", "-P", PY, tmp, dest, "1200", "150"], { encoding: "utf8" }).trim().split(/\s+/).map(Number);
    const licence = strip(m.LicenseShortName?.value), author = shortAuthor(m.Artist?.value || m.Credit?.value);
    let alt = strip(m.ImageDescription?.value).replace(/^(english|en)\s*:\s*/i, "");
    if (!alt || alt.length < 8 || alt.length > 160) alt = p.title.replace(/^File:/, "").replace(/\.[a-z]+$/i, "").replace(/[_-]+/g, " ").replace(/\s+\d+$/, "").trim();
    if (alt.length > 140) alt = alt.slice(0, 137).replace(/\s+\S*$/, "") + "…";
    out[slug] = { src: `${CONF.url}/${slug}.webp`, alt: `Photo: ${alt}`, w, h, file: p.title, licence, author,
      licenceUrl: strip(m.LicenseUrl?.value), sourcePage: ii.descriptionurl, credit: `Photo: ${author}, ${licence}`, q: sig, bytes };
    used.add(p.title);
    report.ok.push(slug);
    process.stdout.write(`${slug} <- ${p.title} (${licence}, ${Math.round(bytes / 1024)} KB)\n`);
  } catch (e) {
    report.failed.push(`${slug}: ${e.message}`);
  } finally { fs.rmSync(tmp, { force: true }); }
  fs.writeFileSync(outFile, JSON.stringify(Object.fromEntries(Object.entries(out).sort()), null, 1) + "\n");
  await sleep(250);
}
fs.writeFileSync(outFile, JSON.stringify(Object.fromEntries(Object.entries(out).sort()), null, 1) + "\n");
if (CONF.lite) fs.writeFileSync(path.join(ROOT, CONF.lite), JSON.stringify(liteOf(Object.fromEntries(Object.entries(out).sort()))) + "\n");

const total = Object.values(out).reduce((s, v) => s + (v.bytes || 0), 0);
console.log(`\n${SET}: ${Object.keys(out).length} photos (${(total / 1048576).toFixed(1)} MB), ${report.skipped.length} skipped on purpose, ${report.failed.length} failed`);
for (const s of report.skipped) console.log("  skip  " + s);
for (const s of report.failed) console.log("  FAIL  " + s);

if (SHEET) {
  // contact sheets for review: 20 per sheet, slug written under each
  const list = Object.entries(out).filter(([k]) => !ONLY.length || ONLY.includes(k)).map(([k, v]) => `${k}\t${path.join(ROOT, "public", v.src)}`).join("\n");
  const lf = path.join(WORK, `${SET}-list.tsv`); fs.writeFileSync(lf, list);
  execFileSync("python", ["-E", "-P", path.join(ROOT, "scripts/images/contact-sheet.py"), lf, path.join(WORK, "sheets", SET)], { stdio: "inherit" });
}
