// Which terms of art appear on the site with no card to open? Scans every page's text (the built HTML in dist/ and the
// text in the JSON the pages render) for the words in vocab.txt, and asks the same matcher the site uses whether that
// word opens a card. A second pass lists science-looking words that are in neither, so the vocabulary can grow.
//   node scripts/glossary/find-unmarked.mjs [--list] [--candidates] [--max N]   (exit 1 when unmarked > N, default 0)
import fs from "node:fs";
import path from "node:path";

const arg = (f) => process.argv.includes(f);
const read = (p) => JSON.parse(fs.readFileSync(p, "utf8"));
const entries = [...read("src/content/glossary.json").entries,
  ...(fs.existsSync("src/glossary/science.json") ? read("src/glossary/science.json").entries : [])];
const extra = fs.existsSync("src/glossary/science.json") ? read("src/glossary/science.json").extra : {};
for (const e of entries) if (extra[e.id]) e.aliases = [...(e.aliases || []), ...extra[e.id]];
const known = new Set(entries.flatMap((e) => [e.term, ...(e.aliases || [])]).map((s) => s.toLowerCase()));
const vocab = fs.readFileSync("scripts/glossary/vocab.txt", "utf8").split(/\r?\n/).filter((l) => l && !l.startsWith("#")).map((l) => l.split("|"));

const walk = (d) => (fs.existsSync(d) ? fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)])) : []);
const SKIPKEY = /^(url|href|id|slug|file|licence|doi|pmid|pmcid|image|imagePage|quote|passages|sources|source|refs|title|venue|authors|query|searched)$/i;
const strings = (o, out, k = "") => { if (SKIPKEY.test(k)) return; if (typeof o === "string") { if (/\s/.test(o) && !/^https?:/.test(o)) out.push(o); }
  else if (o && typeof o === "object") for (const [kk, v] of Object.entries(o)) strings(v, out, Array.isArray(o) ? k : kk); };
const docs = [];
for (const f of walk("dist").filter((f) => f.endsWith(".html"))) docs.push([f, fs.readFileSync(f, "utf8").replace(/<(script|style|head)\b[\s\S]*?<\/\1>/g, " ").replace(/<[^>]+>/g, " ")]);
for (const d of ["src/articles/content", "src/nutrients/data", "src/nutrients/deep", "src/atlas/data", "src/content", "src/plate/build"])
  for (const f of walk(d).filter((f) => f.endsWith(".json") && !/glossary\.json|science\.json|foods|catalog|lexicon|images|atlas-lite/.test(f))) { const out = []; strings(read(f), out); docs.push([f, out.join("\n")]); }
for (const e of entries) docs.push(["card:" + e.id, [e.short, e.how || "", e.connotation || ""].join("\n")]);

const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const forms = new Map(vocab.flatMap((v) => v.map((f) => [f.toLowerCase(), v[0]])));
const re = new RegExp(`(?<![\\p{L}\\p{N}_-])(${[...forms.keys()].sort((a, b) => b.length - a.length).map(esc).join("|")})(?![\\p{L}\\p{N}_-])`, "giu");
const miss = new Map(), present = new Set(); let total = 0, marked = 0, badDocs = 0;
for (const [name, text] of docs) {
  let here = 0;
  for (const m of text.matchAll(re)) {
    const form = m[1].toLowerCase(); present.add(forms.get(form)); total++;
    if (known.has(form)) { marked++; continue; }
    here++; const x = miss.get(forms.get(form)) || { n: 0, forms: new Set(), docs: new Set() }; x.n++; x.forms.add(form); x.docs.add(name); miss.set(forms.get(form), x);
  }
  if (here) badDocs++;
}
console.log(`unmarked: ${miss.size} terms, ${total - marked} places, on ${badDocs} of ${docs.length} pages and files (${present.size} vocabulary terms appear; ${marked} places already open a card)`);
// unreachable: a card whose words appear on no page or other card. dead end: a card with nothing to go on to.
const allForms = entries.flatMap((e) => [e.term, ...(e.aliases || [])].map((f) => [f.toLowerCase(), e.id]));
const owner = new Map(allForms), any = new RegExp(`(?<![\\p{L}\\p{N}_-])(${[...owner.keys()].sort((a, b) => b.length - a.length).map(esc).join("|")})(?![\\p{L}\\p{N}_-])`, "giu");
const seen = new Set();
for (const [name, text] of docs) for (const m of text.matchAll(any)) { const id = owner.get(m[1].toLowerCase()); if (name !== "card:" + id) seen.add(id); }
const lost = entries.filter((e) => !seen.has(e.id));
const dead = entries.filter((e) => !e.figure && !e.image && !(e.links || []).length && ![...[e.short, e.how || "", e.connotation || ""].join(" ").matchAll(any)].some((m) => owner.get(m[1].toLowerCase()) !== e.id));
console.log(`cards: ${entries.length}; unreachable ${lost.length}; with no drawing, picture, link or further term ${dead.length}`);
if (arg("--list")) console.log("unreachable: " + lost.map((e) => e.id).join(" ") + "\ndead ends: " + dead.map((e) => e.id).join(" "));
if (arg("--list")) console.log([...miss].sort((a, b) => b[1].n - a[1].n).map(([t, x]) => `${t} [${[...x.forms].join(", ")}] ${x.n}`).join("\n"));
if (arg("--candidates")) {
  const SCI = /(?:ase|ose|itis|emia|aemia|lysis|genesis|cyte|oxid|phyll|lipid|amine|idine|osis|trophic|philic|phobic|peptid|saccharid)s?$/i, c = new Map();
  for (const [, text] of docs) for (const w of text.match(/\p{L}{6,}/gu) || []) { const k = w.toLowerCase(); if (SCI.test(k) && !forms.has(k) && !known.has(k)) c.set(k, (c.get(k) || 0) + 1); }
  console.log([...c].filter(([, n]) => n >= 4).sort((a, b) => b[1] - a[1]).slice(0, 120).map(([w, n]) => `${w} ${n}`).join(" · "));
}
const i = process.argv.indexOf("--max"); process.exit(miss.size > (i > 0 ? +process.argv[i + 1] : 0) ? 1 : 0);
