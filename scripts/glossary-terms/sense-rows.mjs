#!/usr/bin/env node
// Lists every single word that opens a card anywhere on the site, with up to 3 real sentences from different files,
// so a person can judge the sense. Run after build-store.mjs.
//   node scripts/glossary-terms/sense-rows.mjs <out.tsv>
// Columns: word, card id, hits, card term, card short line, sentence 1, sentence 2, sentence 3
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildMatcher } from "../../src/glossary/match.js";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "../..");
const J = (p) => JSON.parse(fs.readFileSync(p, "utf8").replace(/^\uFEFF/, ""));
const { entries } = J(path.join(ROOT, "public/terms/index.json"));
const find = buildMatcher(entries, J(path.join(ROOT, "src/glossary/quiet.json")));
const card = (id) => J(path.join(ROOT, "public/terms/cards", `${id}.json`));
const common = new Set(fs.readFileSync(path.join(HERE, "common-words.txt"), "utf8").split(/\s+/).map((x) => x.toLowerCase()));

const SKIP_KEY = /^(slug|id|src|url|href|kind|art|cue|motif|file|intents|tags|personas|doi|pmid|credit|licence|license|image|page|terms|links|aliases|unresolved|quote|label)$/;
const rows = new Map(); // "word\tid" -> { n, eg: Map(file -> sentence) }
function scan(text, file) {
  for (const h of find(text)) {
    const word = text.slice(h.start, h.end).toLowerCase();
    if (/\s/.test(word)) continue;
    const key = `${word}\t${h.id}`;
    const r = rows.get(key) || { n: 0, eg: new Map() };
    rows.set(key, r);
    r.n++;
    if (!r.eg.has(file) && r.eg.size < 12) {
      const from = Math.max(text.lastIndexOf(". ", h.start) + 1, h.start - 110, 0);
      let to = text.indexOf(". ", h.end);
      to = Math.min(to < 0 ? text.length : to + 1, h.end + 90);
      r.eg.set(file, text.slice(from, to).replace(/\s+/g, " ").trim());
    }
  }
}
const walk = (v, k, file) => {
  if (typeof v === "string") { if (!SKIP_KEY.test(k) && v.length >= 12 && /\s/.test(v)) scan(v, file); }
  else if (Array.isArray(v)) v.forEach((x) => walk(x, k, file));
  else if (v && typeof v === "object") for (const [a, b] of Object.entries(v)) walk(b, a, file);
};
const files = (dir, re, out = []) => {
  for (const d of fs.existsSync(dir) ? fs.readdirSync(dir, { withFileTypes: true }) : []) {
    const p = path.join(dir, d.name);
    if (d.isDirectory()) files(p, re, out); else if (re.test(d.name)) out.push(p);
  }
  return out;
};
const rel = (p) => path.relative(ROOT, p).replace(/\\/g, "/");

// page text kept as data (articles, nutrients, plate, atlas, games, foods...)
for (const p of [...files(path.join(ROOT, "src"), /\.json$/), ...files(path.join(ROOT, "public"), /\.json$/)]) {
  if (/src\/content\/terms\/|public\/terms\/|src\/glossary\/|lexicon\.json$|catalog(-lite)?\.json$/.test(rel(p))) continue;
  try { walk(J(p), "", rel(p)); } catch { /* not JSON we can read */ }
}
// page text written in code: quoted strings and the words between tags
const CODE = [...files(path.join(ROOT, "src"), /\.(jsx?|mjs)$/), ...fs.readdirSync(ROOT).filter((f) => f.endsWith(".jsx")).map((f) => path.join(ROOT, f))];
for (const p of CODE) {
  const src = fs.readFileSync(p, "utf8").replace(/\/\*[\s\S]*?\*\/|^\s*\/\/.*$/gm, " ");
  for (const m of src.matchAll(/"((?:[^"\\\n]|\\.){12,})"|'((?:[^'\\\n]|\\.){12,})'|`((?:[^`\\]|\\.){12,})`|>([^<>{}=;]{12,})</g)) {
    const s = (m[1] || m[2] || m[3] || m[4] || "").replace(/\$\{[^}]*\}/g, " ").trim();
    if (/^[A-Z“"(]?.*[a-z]{2,} [a-z]{2,}/.test(s) && !/[{};=]|^(M|rgb|translate|url\()/.test(s)) scan(s, rel(p));
  }
}
// inside the cards
for (const f of files(path.join(ROOT, "public/terms/cards"), /\.json$/)) walk(J(f), "", rel(f));

// common words that could open but were not met in any text still need a judgement (the gate asks for one)
for (const e of entries) for (const f of e.forms) {
  const w = f.toLowerCase(), key = `${w}\t${e.id}`;
  if (!/[^\p{L}\p{N}]/u.test(w) && !rows.has(key) && [w, w.replace(/s$/, ""), w.replace(/es$/, ""), w.replace(/ies$/, "y")].some((x) => common.has(x))) rows.set(key, { n: 0, eg: new Map() });
}

const clean = (s) => String(s || "").replace(/[\t\r\n]+/g, " ");
const out = [...rows].sort((a, b) => b[1].n - a[1].n).map(([key, r]) => {
  const [word, id] = key.split("\t"), c = card(id);
  const all = [...r.eg.values()], step = Math.max(1, Math.floor(all.length / 3));
  return [word, id, r.n, clean(c.term), clean(c.short).slice(0, 130), ...[0, 1, 2].map((i) => clean(all[i * step] || ""))].join("\t");
});
fs.writeFileSync(path.resolve(process.argv[2] || "sense-rows.tsv"), out.join("\n") + "\n");
console.log(`rows ${out.length}, over 20 hits ${[...rows.values()].filter((r) => r.n > 20).length}, met in text ${[...rows.values()].filter((r) => r.n).length}`);
