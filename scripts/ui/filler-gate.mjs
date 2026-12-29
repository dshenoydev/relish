#!/usr/bin/env node
// Filler gate (no filler text: Amit, 26 Dec 2026). Fails the build on:
//   1. a promise ("no ads", "nothing leaves your browser", "every claim cited") in a place that did not already hold it
//   2. the same sentence twice on one page (pre-rendered pages when a build folder is given, else one component file)
//   3. a blurb shown under a page title without keepLede (PageHead tucks its lede behind an i by itself)
// Accepted cases live in filler-gate.baseline.json. Rewrite it only after reading each new line:
//   node scripts/ui/filler-gate.mjs [distDir] [--update-baseline]
// Idea credit: felipebasurto/unslop-ui (MIT), a published list of interface filler patterns; see docs/filler.md.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const BASE = path.join(ROOT, "scripts/ui/filler-gate.baseline.json");
const args = process.argv.slice(2);
const update = args.includes("--update-baseline");
const dist = args.find((a) => !a.startsWith("--"));

const PROMISES = {
  "no-ads": /\bno ads\b|\bruns no ads\b/i,
  "no-supplements": /\bno supplements\b|\bsells no supplements\b|\bno pills\b/i,
  "stays-private": /nothing you type leaves|leaves your (browser|device|phone)|stays (on|in) (this|your) (device|browser|phone)|searches are yours/i,
  "all-cited": /every (claim|card|fact|number|line)( is)? (cited|sourced|checked)/i,
  "no-shame": /\bno (shame|guilt|judg(e)?ment|streaks)\b/i,
};
// article and fact data is content, not interface promises
const SKIP = /[\\/](content|voices|data|pics|drafts|cards|checkpoints|terms)([\\/]|$)/;

function walk(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out); else out.push(p);
  }
  return out;
}
const rel = (p) => path.relative(ROOT, p).replace(/\\/g, "/");
const noComments = (s) => s.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[\s;{}(,])\/\/[^\n]*/g, "$1");

const found = {}; // key -> count
const add = (key) => { found[key] = (found[key] || 0) + 1; };

for (const file of walk(path.join(ROOT, "src"))) {
  if (!/\.(jsx?|mjs)$/.test(file) || SKIP.test(rel(file).slice(3))) continue;
  const src = noComments(fs.readFileSync(file, "utf8"));
  for (const [name, re] of Object.entries(PROMISES)) {
    for (const _ of src.matchAll(new RegExp(re.source, "gi"))) add(`promise | ${name} | ${rel(file)}`);
  }
  // a paragraph or span of blurb right after a title, outside PageHead
  for (const m of src.matchAll(/<\/h1>\s*(?:\{[^{}<]*&&\s*)?<(?:p|div|span)\s+className=(?:"|\{")([^"]*(?:lede|blurb|subtitle|tagline)[^"]*)"/g)) {
    if (!rel(file).endsWith("ui/Fold.jsx")) add(`heading-blurb | ${m[1]} | ${rel(file)}`);
  }
}

const sentences = (text) => text.split(/(?<=[.!?।])\s+/).map((s) => s.trim()).filter((s) => s.split(/\s+/).length >= 5);
const twice = (list) => { const seen = new Set(), dup = new Set(); for (const s of list) { const k = s.toLowerCase(); if (seen.has(k)) dup.add(k); seen.add(k); } return dup; };

if (dist) {
  for (const file of walk(path.resolve(ROOT, dist)).filter((f) => f.endsWith(".html"))) {
    const html = fs.readFileSync(file, "utf8");
    const at = html.indexOf('<div id="root">');
    if (at < 0) continue;
    const text = html.slice(at).replace(/<(script|style|template|svg)\b[\s\S]*?<\/\1>/g, " ")
      .replace(/<\/?(p|li|h\d|div|section|summary|details|ul|ol|figure|figcaption|header|footer|main|nav|tr|td)\b[^>]*>/g, "\n")
      .replace(/<[^>]+>/g, "").replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, "&");
    const list = text.split("\n").flatMap(sentences);
    const page = path.relative(path.resolve(ROOT, dist), file).replace(/\\/g, "/");
    // nutrient pages release by date and repeat their sourced atlas summary; a new one must not break the build
    if (page.startsWith("nutrients/")) continue;
    for (const s of twice(list)) add(`twice | ${page} | ${s.slice(0, 90)}`);
  }
}

if (update) {
  // without a build folder, keep the page rows already accepted
  const old = fs.existsSync(BASE) ? JSON.parse(fs.readFileSync(BASE, "utf8")) : {};
  if (!dist) for (const [k, v] of Object.entries(old)) if (k.startsWith("twice |")) found[k] = v;
  fs.writeFileSync(BASE, JSON.stringify(Object.fromEntries(Object.entries(found).sort()), null, 1) + "\n");
  console.log(`filler-gate: baseline written, ${Object.keys(found).length} accepted rows`);
  process.exit(0);
}

const accepted = fs.existsSync(BASE) ? JSON.parse(fs.readFileSync(BASE, "utf8")) : {};
const bad = Object.entries(found).filter(([k, n]) => n > (accepted[k] || 0));
if (bad.length) {
  console.error(`filler-gate: ${bad.length} new problem(s). Cut the words, or tuck them behind an i (src/ui/Info.jsx).`);
  for (const [k, n] of bad) console.error(`  ${k}  (${n}, accepted ${accepted[k] || 0})`);
  process.exit(1);
}
console.log(`filler-gate: ok${dist ? "" : " (source only)"}`);
