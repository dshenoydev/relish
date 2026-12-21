#!/usr/bin/env node
// Exhaustive scan for terms with no plain-words definition: every capital-letter string (acronym, gene, code),
// every unit written after a number, and every chemistry or enzyme-looking word, across the built pages (dist/)
// and the JSON the pages render. A term counts as defined when the glossary (or its science extension) has it as a
// term or alias, or when a glossary entry's short text spells it out as "<Expansion> (ACR)" is NOT enough: a term
// is defined only when it is a glossary term or alias, so it opens in place.
// Words in scripts/glossary/not-terms.txt are ordinary English and are skipped.
//   node scripts/glossary/find-undefined.mjs [--list] [--max N]    (exit 1 when undefined > N, default 0)
import fs from "node:fs";
import path from "node:path";

const arg = (f) => process.argv.includes(f);
const read = (p) => JSON.parse(fs.readFileSync(p, "utf8"));
const entries = [...read("src/content/glossary.json").entries,
  ...(fs.existsSync("src/glossary/science.json") ? read("src/glossary/science.json").entries : [])];
const extra = fs.existsSync("src/glossary/science.json") ? read("src/glossary/science.json").extra : {};
for (const e of entries) if (extra[e.id]) e.aliases = [...(e.aliases || []), ...extra[e.id]];
const known = new Set(entries.flatMap((e) => [e.term, ...(e.aliases || [])]).map((s) => s.toLowerCase()));
const notTerms = new Set(fs.existsSync("scripts/glossary/not-terms.txt")
  ? fs.readFileSync("scripts/glossary/not-terms.txt", "utf8").split(/\r?\n/).map((l) => l.trim().toLowerCase()).filter((l) => l && !l.startsWith("#"))
  : []);

const walk = (d) => (fs.existsSync(d) ? fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)])) : []);
const SKIPKEY = /^(url|href|id|slug|file|licence|doi|pmid|pmcid|image|imagePage|src|quote|passages|sources|source|refs|title|venue|authors|query|searched|alt|thumb|credit|page)$/i;
const strings = (o, out, k = "") => {
  if (SKIPKEY.test(k)) return;
  if (typeof o === "string") { if (!/^https?:/.test(o)) out.push(o); }
  else if (o && typeof o === "object") for (const [kk, v] of Object.entries(o)) strings(v, out, Array.isArray(o) ? k : kk);
};
const docs = [];
for (const f of walk("dist").filter((f) => f.endsWith(".html"))) {
  const html = fs.readFileSync(f, "utf8");
  const alt = [...html.matchAll(/alt="([^"]*)"/g)].map((m) => m[1]).join("\n");
  docs.push([f, html.replace(/<(script|style|head)\b[\s\S]*?<\/\1>/g, " ").replace(/<[^>]+>/g, " ") + "\n" + alt]);
}
for (const d of ["src/articles/content", "src/nutrients/data", "src/nutrients/deep", "src/atlas/data", "src/content", "src/plate/build", "src/refcards/cards", "src/deepterms", "src/fieldatlas"])
  for (const f of walk(d).filter((f) => f.endsWith(".json") && !/glossary\.json|science\.json|foods|catalog|lexicon|images|atlas-lite|manifest/.test(f))) {
    const out = []; strings(read(f), out); docs.push([f, out.join("\n")]);
  }
for (const e of entries) docs.push(["card:" + e.id, [e.short, e.how || "", e.connotation || "", ...(e.body || [])].join("\n")]);

// candidates: [token, kind]
const ACR = /(?<![\p{L}\p{N}_])([A-Z][A-Z0-9]{1,9})(?![\p{L}\p{N}_])/gu;
// identifiers, not terms: UniProt accessions, ChEMBL ids, study item codes (letter + digits), Roman numerals
const ROMAN = /^(I|V|X|L|C|D|M){2,}$|^(I|II|III|IV|V|VI|VII|VIII|IX|X)$/;
const IDLIKE = /^(CHEMBL\d+|[OPQ][0-9][A-Z0-9]{3}[0-9]|[A-NR-Z][0-9][A-Z][A-Z0-9]{2}[0-9]|[A-Z]\d{1,3}$|[A-Z]{1,4}\d{3,})$/;
const CODE_OK = new Set(["B1", "B2", "B3", "B6", "B9", "B12", "D2", "D3", "K1", "K2", "T3", "T4", "O2", "CO2", "H2O", "A1", "C1", "F2", "H1", "M1", "N2", "U1"]);
const UNIT = /\d[\d.,]*\s?(µg|μg|mcg|mg|kg|g|ml|mL|dL|L|IU|kcal|kJ|mmol|µmol|μmol|nmol|ng|pg|mEq|%|mg\/L|mg\/dL|g\/dL|µg\/dL|mmHg|°C|°F)(?![\p{L}])/gu;
const CHEM = /(?<![\p{L}\p{N}_-])([\p{L}]{4,}(?:ase|ases|ose|oses|ine|ines|ol|ols|ate|ates|ide|ides|ene|enes|ogen|oic acid|oic acids|yl|amine|amines|peptide|peptides))(?![\p{L}\p{N}_-])/giu;

const miss = new Map(); // term -> { n, kind, docs:Set }
let total = 0, undef = 0, docsWith = 0;
const add = (tok, kind, name) => {
  total++;
  const key = tok;
  if (known.has(tok.toLowerCase()) || notTerms.has(tok.toLowerCase())) return;
  undef++;
  const x = miss.get(key) || { n: 0, kind, docs: new Set() };
  x.n++; x.docs.add(name); miss.set(key, x);
};
for (const [name, text] of docs) {
  const before = undef;
  for (const m of text.matchAll(ACR)) {
    const t = m[1];
    if (t.length < 2 || ROMAN.test(t) || IDLIKE.test(t) && !CODE_OK.has(t)) continue;
    add(t, "acronym", name);
  }
  for (const m of text.matchAll(UNIT)) add(m[1].trim(), "unit", name);
  for (const m of text.matchAll(CHEM)) add(m[1], "chem", name);
  if (undef > before) docsWith++;
}

console.log(`undefined: ${miss.size} terms, ${undef} places, on ${docsWith} of ${docs.length} pages and files (glossary has ${known.size} forms; ${total} places scanned)`);
const byKind = {};
for (const [t, x] of miss) byKind[x.kind] = (byKind[x.kind] || 0) + 1;
console.log("by kind: " + Object.entries(byKind).map(([k, v]) => `${k} ${v}`).join(", "));
if (arg("--list")) {
  const rows = [...miss].sort((a, b) => b[1].n - a[1].n);
  console.log(rows.map(([t, x]) => `${x.kind}\t${t}\t${x.n}\t${[...x.docs].slice(0, 3).join(" ")}`).join("\n"));
}
const i = process.argv.indexOf("--max");
process.exit(miss.size > (i > 0 ? +process.argv[i + 1] : 0) ? 1 : 0);
