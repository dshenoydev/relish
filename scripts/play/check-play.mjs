#!/usr/bin/env node
// Arcade checks (docs/play.md):  node scripts/play/check-play.mjs
//  - the atlas extracts in src/play/data are current (build-play-data.mjs --check)
//  - every registry game has a file, a tab, a known photo key, articles that exist, and a two-world CSS if it has CSS
//  - every quote key a game asks for (fromSources("id", [...keys])) exists in src/play/data/sources.json
//  - no game file types a nutrient number next to a unit by hand, or uses banned words
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const rd = (p) => fs.readFileSync(path.join(root, p), "utf8");
const errs = [];
const err = (m) => errs.push(m);

try { execFileSync(process.execPath, [path.join(root, "scripts/play/build-play-data.mjs"), "--check"], { stdio: "pipe" }); }
catch (e) { err(String(e.stdout || e.stderr || e.message).trim()); }

const reg = rd("src/play/registry.js");
const images = JSON.parse(rd("src/play/data/atlas-images.json")).images;
const sources = JSON.parse(rd("src/play/data/sources.json")).sources;
const SRC = Object.fromEntries(sources.map((s) => [s.id, s]));
const entries = [...reg.matchAll(/\{\s*id: "([^"]+)",([\s\S]*?)load: lazy\(\(\) => import\("\.\/games\/([A-Za-z]+)"\)/g)];
if (entries.length < 14) err(`registry: expected at least 14 games, found ${entries.length}`);
const tabs = [...reg.matchAll(/\{ id: "([a-z]+)", label:/g)].map((m) => m[1]);
for (const [, id, body, file] of entries) {
  const f = `src/play/games/${file}.jsx`;
  if (!fs.existsSync(path.join(root, f))) err(`${id}: missing ${f}`);
  const tab = body.match(/tab: "([^"]+)"/)?.[1];
  if (!tab || !tabs.includes(tab)) err(`${id}: tab "${tab}" is not one of ${tabs.join(", ")}`);
  const ph = body.match(/photo: "([^"]+)"/)?.[1];
  if (ph && !images[ph]) err(`${id}: photo "${ph}" is not in the images extract`);
  for (const slug of (body.match(/articles: \[([^\]]*)\]/)?.[1].match(/"([^"]+)"/g) || []).map((s) => s.slice(1, -1)))
    if (!fs.existsSync(path.join(root, `src/articles/content/${slug}.json`))) err(`${id}: article ${slug} does not exist`);
  const css = `src/play/games/${file}.css`;
  if (fs.existsSync(path.join(root, css))) {
    const c = rd(css);
    if (/\[data-world=["']?cozy["']?\]\s+\./.test(c) || /\[data-world=["']?real["']?\]\s+\./.test(c)) err(`${css}: never write [data-world=…] .thing (lens rule)`);
  }
}
const BANNED = /\b(clean eating|cheat meal|cheat day|detox|guilt-free|calorie counter|streak)\b/i;
for (const f of fs.readdirSync(path.join(root, "src/play/games")).filter((x) => x.endsWith(".jsx"))) {
  const s = rd(`src/play/games/${f}`);
  for (const m of s.matchAll(/fromSources\("([^"]+)",\s*\[([^\]]*)\]\)/g)) {
    const s0 = SRC[m[1]];
    if (!s0) { err(`${f}: unknown source ${m[1]}`); continue; }
    for (const k of (m[2].match(/"([^"]+)"/g) || []).map((x) => x.slice(1, -1))) if (!s0.quotes[k]) err(`${f}: ${m[1]} has no quote "${k}"`);
  }
  for (const m of s.matchAll(/Q\["([^"]+)"\]|Q\.([a-zA-Z]+)/g)) {
    const k = m[1] || m[2];
    const owner = /SRC\["([^"]+)"\]\.quotes/.exec(s)?.[1];
    if (owner && !SRC[owner].quotes[k]) err(`${f}: ${owner} has no quote "${k}"`);
  }
  const strings = s.replace(/^\s*\/\/.*$/gm, "");
  if (/["'`][^"'`\n]*\b\d+(\.\d+)?\s?(mg|µg|mcg|kcal)\b[^"'`\n]*["'`]/.test(strings)) err(`${f}: a nutrient number typed by hand in a string`);
  if (BANNED.test(strings.replace(/no streaks?/gi, ""))) err(`${f}: banned wording`);
}
if (errs.length) { console.error(errs.map((e) => "✗ " + e).join("\n")); process.exit(1); }
console.log(`arcade ok: ${entries.length} games, ${sources.length} fetched sources, ${Object.keys(images).length} photos`);
