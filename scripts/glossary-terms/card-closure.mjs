#!/usr/bin/env node
// Closure check for word cards: inside each card, does every technical word open another card?
//   node scripts/glossary-terms/card-closure.mjs [--ids a,b,c | --file src/content/terms/85-nutmol-why.json] [--json out.json]
// Reads public/terms/index.json and public/terms/cards/*.json (run build-store.mjs first).
// A "technical word" uses the same rules as crawl-terms.mjs: any index form or technical-seed.txt form, plus any word
// not in common-words.txt / allow-words.txt (with simple endings stripped). It is unresolved when no index form covers it.
// Also reports "see also" ids (card.terms) with no card, and cards with no why.
// Exit 1 when any checked card has an unresolved word or a missing why.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "../..");
const argv = process.argv.slice(2);
const opt = (k) => { const i = argv.indexOf(k); return i < 0 ? null : argv[i + 1]; };
const lines = (p) => { try { return fs.readFileSync(p, "utf8").split(/\r?\n/).map((l) => l.trim().toLowerCase()).filter((l) => l && !l.startsWith("#")); } catch { return []; } };
const readJson = (p) => JSON.parse(fs.readFileSync(p, "utf8").replace(/^\uFEFF/, ""));

const index = readJson(path.join(ROOT, "public/terms/index.json"));
const cardDir = path.join(ROOT, "public/terms/cards");
const formsCarded = new Set();
for (const e of index.entries) for (const f of e.forms) formsCarded.add(f.toLowerCase());
const seed = lines(path.join(HERE, "technical-seed.txt"));
const common = new Set(lines(path.join(HERE, "common-words.txt")));
const allow = new Set(lines(path.join(HERE, "allow-words.txt")));

const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const isAcronym = (s) => s.length <= 6 && /^[A-Za-z0-9-]+$/.test(s) && (s.match(/[A-Z]/g) || []).length >= 2;
const map = new Map();
for (const f of [...index.entries.flatMap((e) => e.forms), ...seed].filter((f) => f && f.length > 1)) {
  const k = f.toLowerCase(); if (!map.has(k)) map.set(k, isAcronym(f) ? f : null); else if (!isAcronym(f)) map.set(k, null);
}
const re = new RegExp(`(?<![\\p{L}\\p{N}_-])(?:${[...map.keys()].sort((a, b) => b.length - a.length).map(esc).join("|")})(?:e?s)?(?![\\p{L}\\p{N}_])`, "giu");
const plain = (w) => {
  if (common.has(w) || allow.has(w)) return true;
  for (const [suf, rep] of [["s", ""], ["es", ""], ["ies", "y"], ["ed", ""], ["ed", "e"], ["ing", ""], ["ing", "e"], ["er", ""], ["ly", ""]]) {
    if (w.length > suf.length + 2 && w.endsWith(suf)) { const s = w.slice(0, -suf.length) + rep; if (common.has(s) || allow.has(s)) return true; }
  }
  return false;
};
const TOKEN = /[\p{L}\p{N}]+(?:[-'’][\p{L}\p{N}]+)*/gu;
// returns the technical words in s that no card covers
function unresolved(s) {
  const out = [];
  let rest = s;
  for (const m of s.matchAll(re)) {
    const low = m[0].toLowerCase();
    const k = [low, low.replace(/s$/, ""), low.replace(/es$/, "")].find((x) => map.has(x));
    const exact = map.get(k);
    if (exact && m[0] !== exact && m[0] !== exact + "s") continue;
    if (!formsCarded.has(k)) out.push(m[0]); // a seed form with no card
    rest = rest.slice(0, m.index) + " ".repeat(m[0].length) + rest.slice(m.index + m[0].length);
  }
  for (const m of rest.matchAll(TOKEN)) {
    if (/n['’]t$/i.test(m[0])) continue;
    let w = m[0].replace(/['’](s|re|ve|ll|d|t|m)$/i, "");
    w = w.replace(/^\d+(?:st|nd|rd|th|s)?$/i, "").replace(/^\d+(?=\p{L}{1,4}$)/u, "");
    if (w.length < 2 || !/\p{L}/u.test(w)) continue;
    const l = w.toLowerCase().replace(/’/g, "'");
    if (allow.has(l)) continue;
    const acronym = /^\p{Lu}{2,}s?$/u.test(w) && !["ok", "uk", "us", "tv"].includes(l);
    if (!acronym && plain(l)) continue;
    const parts = l.split("-");
    if (!acronym && parts.length > 1 && parts.every((p) => /^\d*$/.test(p) || p.length < 2 || plain(p))) continue;
    // a word that has a card but sits right after a hyphen (arginine-glycine) is an opener gap, not a missing card
    if ([l, l.replace(/e?s$/, "")].some((x) => formsCarded.has(x))) continue;
    out.push(w);
  }
  return out;
}

// the text a reader sees on a card (sources and credits are data-no-gloss on the page, so they are left out)
const visible = (c) => [c.short, c.how, c.connotation, c.why, c.elsewhere, c.not, c.example?.text,
  ...(c.depth?.layers || []).flatMap((l) => [l.skim, ...[].concat(l.body || [])])].filter(Boolean).map((s) => String(s).replace(/\[\[[^\]]+\]\]/g, " "));

// --drafts file.json: check draft entries (an array, or {entries}) before they are in the store; prints each entry's
// words that would open no card, and see-also ids with no card. Words that another draft in the same file names as
// its term or alias count as covered (a draft batch may add cards for each other).
if (opt("--drafts")) {
  const d = readJson(path.resolve(opt("--drafts")));
  const list = Array.isArray(d) ? d : d.entries;
  const mine = new Set(list.flatMap((c) => [c.term, ...(c.aliases || [])]).filter(Boolean).map((f) => f.toLowerCase()));
  const ids = new Set(list.map((c) => c.id));
  let bad = 0;
  for (const c of list) {
    const words = [...new Set(visible(c).flatMap(unresolved))].filter((w) => ![w.toLowerCase(), w.toLowerCase().replace(/e?s$/, "")].some((x) => mine.has(x)));
    const deadSee = (c.terms || []).filter((t) => !ids.has(t) && !fs.existsSync(path.join(cardDir, `${t}.json`)));
    const missing = ["why", "not"].filter((k) => !c[k]).concat(c.example?.text ? [] : ["example"]);
    if (words.length || deadSee.length || missing.length) { bad++; console.log(`${c.id}: ${[words.length && `no card for: ${words.join(", ")}`, deadSee.length && `dead see-also: ${deadSee.join(", ")}`, missing.length && `missing: ${missing.join(", ")}`].filter(Boolean).join("; ")}`); }
  }
  console.log(`${list.length} drafts, ${bad} with problems`);
  process.exit(bad ? 1 : 0);
}

let ids;
if (opt("--ids")) ids = opt("--ids").split(",");
else if (opt("--file")) { const d = readJson(path.resolve(ROOT, opt("--file"))); ids = (d.entries || d).map((c) => c.id); }
else ids = fs.readdirSync(cardDir).map((f) => f.replace(/\.json$/, ""));

const report = [];
for (const id of ids) {
  const p = path.join(cardDir, `${id}.json`);
  if (!fs.existsSync(p)) { report.push({ id, missingCard: true }); continue; }
  const c = readJson(p);
  const words = [...new Set(visible(c).flatMap(unresolved))];
  const deadSee = (c.terms || []).filter((t) => !fs.existsSync(path.join(cardDir, `${t}.json`)));
  report.push({ id, kind: c.kind, words, deadSee, why: !!c.why, example: !!c.example, not: !!c.not });
}
const bad = report.filter((r) => r.missingCard || r.words?.length || r.deadSee?.length || !r.why);
if (opt("--json")) fs.writeFileSync(opt("--json"), JSON.stringify(report, null, 1));
const tally = new Map();
for (const r of report) for (const w of r.words || []) tally.set(w.toLowerCase(), (tally.get(w.toLowerCase()) || 0) + 1);
console.log(`${report.length} cards checked: ${report.filter((r) => r.missingCard).length} missing, ${report.filter((r) => r.words?.length).length} with unresolved words (${tally.size} distinct), ${report.filter((r) => r.deadSee?.length).length} with dead see-also, ${report.filter((r) => r.why === false).length} without why`);
if (argv.includes("--verbose")) for (const r of bad) console.log(`${r.id}: ${r.missingCard ? "NO CARD" : [r.words.length && `words ${r.words.join(", ")}`, r.deadSee.length && `dead ${r.deadSee.join(", ")}`, !r.why && "no why"].filter(Boolean).join("; ")}`);
process.exit(bad.length ? 1 : 0);
