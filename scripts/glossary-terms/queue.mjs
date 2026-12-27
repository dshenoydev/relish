#!/usr/bin/env node
// The loop's first step (BRIEF step 2.1): for every page, list the words and phrases that have no card, after taking
// out the reviewed everyday words. Also does the same for the text inside every card (cards reachable from any page).
//   node scripts/glossary-terms/queue.mjs [--dist dist] [--out ../QUEUE.tsv] [--page <route>]
// Reads the pre-rendered pages in dist (run `npm run build` first) plus src/nutrients/data (pages not yet released),
// public/terms (the store) and two word lists in this folder:
//   common-words.txt     generated frequency list (do not edit)
//   not-everyday.txt     reviewed: common in print, but a layperson can still stop at them (pigment, ratio, absorb...)
// Writes QUEUE.tsv (one row per page, worst first, nutrient pages leading; hand-filled columns are kept) and
// out/words-without-card.json ({ route: [[word, count], ...] }, plus "cards": the same for card text).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildMatcher } from "../../src/glossary/match.js";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "../..");
const arg = (n, d) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : d; };
const DIST = path.resolve(ROOT, arg("--dist", "dist"));
const OUT = path.resolve(ROOT, arg("--out", "../QUEUE.tsv"));
const ONLY = arg("--page");
const J = (p) => JSON.parse(fs.readFileSync(p, "utf8"));
const lines = (f) => (fs.existsSync(path.join(HERE, f)) ? fs.readFileSync(path.join(HERE, f), "utf8").split(/\r?\n/).map((x) => x.trim().toLowerCase()).filter((x) => x && !x.startsWith("#")) : []);

const notEveryday = new Set(lines("not-everyday.txt"));
const everyday = new Set([...lines("common-words.txt"), ...lines("allow-words.txt")].filter((w) => !notEveryday.has(w)));
const index = J(path.join(ROOT, "public/terms/index.json")).entries;
const find = buildMatcher(index, J(path.join(ROOT, "src/glossary/quiet.json")));

const stem = (w) => [w, w.replace(/'s$/, ""), w.replace(/s$/, ""), w.replace(/es$/, ""), w.replace(/ies$/, "y"), w.replace(/ed$/, ""), w.replace(/ed$/, "e"), w.replace(/ing$/, ""), w.replace(/ing$/, "e"), w.replace(/ly$/, ""), w.replace(/er$/, ""), w.replace(/est$/, "")];
const isEveryday = (w) => stem(w).some((x) => everyday.has(x)) && !stem(w).some((x) => notEveryday.has(x));

/** text -> { words: total word count, missing: Map(word -> count) } */
function scan(text, into = { words: 0, missing: new Map() }) {
  const hits = find(text);
  let h = 0;
  for (const m of text.matchAll(/[\p{L}][\p{L}\p{N}'’-]*[\p{L}\p{N}]|[\p{L}]/gu)) {
    into.words++;
    while (h < hits.length && hits[h].end <= m.index) h++;
    if (h < hits.length && hits[h].start <= m.index) continue; // inside a word that opens
    const w = m[0].toLowerCase().replace(/’/g, "'");
    if (w.length < 3 || /^\d/.test(w) || isEveryday(w)) continue;
    if (/^[A-Z][a-z]+$/.test(m[0]) && everyday.has(w)) continue;
    into.missing.set(w, (into.missing.get(w) || 0) + 1);
  }
  return into;
}

const strip = (html) => html.replace(/<(script|style|noscript|template)[\s\S]*?<\/\1>/gi, " ").replace(/<[^>]+>/g, " ")
  .replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&nbsp;/g, " ").replace(/\s+/g, " ");
const rootOf = (html) => { const i = html.indexOf('<div id="root">'); return i < 0 ? "" : html.slice(i, html.lastIndexOf("</body>")); };
const SKIP_KEYS = new Set(["id", "url", "href", "doi", "pmid", "image", "src", "slug", "refs", "page", "credit", "licence", "license", "file", "cid", "kind", "read"]);
const strings = (v, out = []) => {
  if (typeof v === "string") { if (!/^(https?:|\/|[a-z0-9-]+$)/.test(v)) out.push(v); }
  else if (Array.isArray(v)) v.forEach((x) => strings(x, out));
  else if (v && typeof v === "object") for (const [k, x] of Object.entries(v)) if (!SKIP_KEYS.has(k)) strings(x, out);
  return out;
};

// ---- pages
const pages = new Map(); // route -> text
const walk = (dir, base = "") => {
  for (const f of fs.readdirSync(dir, { withFileTypes: true })) {
    if (f.isDirectory()) { if (!["assets", "terms", "structures"].includes(f.name)) walk(path.join(dir, f.name), `${base}/${f.name}`); continue; }
    if (!f.name.endsWith(".html")) continue;
    const route = f.name === "index.html" ? base || "/" : `${base}/${f.name.replace(/\.html$/, "")}`;
    const text = strip(rootOf(fs.readFileSync(path.join(dir, f.name), "utf8")));
    if (text.trim().length > 40) pages.set(route, text);
  }
};
walk(DIST);
const nd = path.join(ROOT, "src/nutrients/data");
for (const f of fs.readdirSync(nd).filter((x) => x.endsWith(".json") && x !== "index.json")) {
  const route = `/nutrients/${f.replace(/\.json$/, "")}`;
  pages.set(route, `${pages.get(route) || ""} ${strings(J(path.join(nd, f))).join(" . ")}`);
}
const deep = path.join(ROOT, "src/nutrients/deep");
if (fs.existsSync(deep)) for (const f of fs.readdirSync(deep).filter((x) => x.endsWith(".json"))) {
  const route = `/nutrients/${f.replace(/\.json$/, "")}`;
  if (pages.has(route)) pages.set(route, `${pages.get(route)} ${strings(J(path.join(deep, f))).join(" . ")}`);
}

// ---- cards
const cardDir = path.join(ROOT, "public/terms/cards");
const cardScan = { words: 0, missing: new Map() };
const perCard = {};
for (const f of fs.readdirSync(cardDir)) {
  const c = J(path.join(cardDir, f));
  const text = [c.short, c.why, c.how, c.connotation, c.elsewhere, ...(c.depth?.layers || []).flatMap((l) => [l.skim, ...[].concat(l.body || [])]), ...(c.depth?.notKnown || []).map((n) => n.text)]
    .filter(Boolean).join(" . ").replace(/\[\[[^\]|]+\|([^\]]+)\]\]/g, "").replace(/\[\[[^\]]+\]\]/g, "");
  const one = scan(text);
  cardScan.words += one.words;
  for (const [w, n] of one.missing) cardScan.missing.set(w, (cardScan.missing.get(w) || 0) + n);
  if (one.missing.size) perCard[c.id] = [...one.missing.keys()];
}

// ---- queue
const kindOf = (r) => (r.startsWith("/nutrients/") ? "nutrient" : r.startsWith("/articles/") ? "article" : r.split("/")[1] || "home");
const prev = new Map();
if (fs.existsSync(OUT)) for (const l of fs.readFileSync(OUT, "utf8").split(/\r?\n/).slice(1)) { const c = l.split("\t"); if (c[0]) prev.set(c[0], c); }
const rows = [], detail = {};
for (const [route, text] of pages) {
  if (ONLY && route !== ONLY) continue;
  const s = scan(text);
  const top = [...s.missing].sort((a, b) => b[1] - a[1]);
  detail[route] = top;
  const p = prev.get(route) || [];
  rows.push({ route, kind: kindOf(route), words: s.words, missing: top.length, mentions: top.reduce((n, x) => n + x[1], 0), assumed: p[5] || "", written: p[6] || "", by: p[7] || "", pass: p[8] || "0", date: p[9] || "", status: top.length === 0 && +(p[8] || 0) > 0 ? "clean" : p[10] === "clean" ? "reopened" : p[10] || "todo" });
}
const lead = (r) => (r.route === "/nutrients/beta-carotene" ? 0 : r.kind === "nutrient" ? 1 : 2);
rows.sort((a, b) => lead(a) - lead(b) || b.missing - a.missing);
if (!ONLY) {
  fs.writeFileSync(OUT, ["page\tkind\twords checked\twords without a card\tmentions without a card\tassumed ideas found\tcards written\tchecked by\tpass number\tdate\tstatus",
    ...rows.map((r) => [r.route, r.kind, r.words, r.missing, r.mentions, r.assumed, r.written, r.by, r.pass, r.date, r.status].join("\t"))].join("\n") + "\n");
  fs.mkdirSync(path.join(HERE, "out"), { recursive: true });
  fs.writeFileSync(path.join(HERE, "out/words-without-card.json"), JSON.stringify({ pages: detail, cards: [...cardScan.missing].sort((a, b) => b[1] - a[1]), perCard }));
}
const all = new Map();
for (const t of Object.values(detail)) for (const [w, n] of t) all.set(w, (all.get(w) || 0) + n);
console.log(`${rows.length} pages, ${rows.reduce((n, r) => n + r.words, 0)} words checked, ${all.size} distinct words without a card (${[...all.values()].reduce((a, b) => a + b, 0)} mentions); card text: ${cardScan.words} words, ${cardScan.missing.size} distinct without a card`);
console.log("top:", [...all].sort((a, b) => b[1] - a[1]).slice(0, 60).map(([w, n]) => `${w} ${n}`).join(", "));
if (ONLY) console.log(detail[ONLY]?.map(([w, n]) => `${w} ${n}`).join(", "));
