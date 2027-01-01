// Builds src/research/papers.json: every paper the site already cites, deduplicated, each with the pages that cite it.
// Reads only the site's own citation data (no network, no new facts). A field that the site's data does not carry is
// left out. Papers on the do-not-cite list (research/00-king/do-not-cite.json) are dropped.
//   node scripts/research/build-index.mjs
// Also writes src/research/places.json: the institutions the site's own data names with a city and a map position
// (today only the field atlas, src/fieldatlas/fields.json, whose positions were set by the site at city level).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const rd = (p) => JSON.parse(fs.readFileSync(path.join(ROOT, p), "utf8"));
const ls = (dir) => (fs.existsSync(path.join(ROOT, dir)) ? fs.readdirSync(path.join(ROOT, dir)).filter((f) => f.endsWith(".json")).sort() : []);
const str = (v) => (typeof v === "string" ? v.trim() : typeof v === "number" ? String(v) : "");

// ---- which files, and which page shows each -------------------------------------------------------------------
const nutrientIndex = rd("src/nutrients/data/index.json").nutrients || [];
const NUTRIENT = new Map(nutrientIndex.map((n) => [n.id, n.name]));
const refManifest = rd("src/refcards/manifest.json");
const digestionGlob = fs.readFileSync(path.join(ROOT, "src/digestion/data.js"), "utf8").match(/glob\("\.\/data\/\{([^}]+)\}\.json"/);
const DIGESTION = new Set(digestionGlob ? digestionGlob[1].split(",").map((s) => s.trim()) : []);
const fields = rd("src/fieldatlas/fields.json").fields || [];

const SOURCES = []; // { file, topic, cite: [{path,label}] }
for (const f of ls("src/nutrients/deep")) {
  const id = f.replace(/\.json$/, "");
  if (id === "index" || !NUTRIENT.has(id)) continue;
  SOURCES.push({ file: `src/nutrients/deep/${f}`, topic: "Nutrients", cite: [{ path: `/nutrients/${id}`, label: NUTRIENT.get(id) }] });
}
for (const dir of ["src/nutrients/data", "src/nutrients/pct"]) for (const f of ls(dir)) {
  const id = f.replace(/\.json$/, "");
  if (!NUTRIENT.has(id)) continue;
  SOURCES.push({ file: `${dir}/${f}`, topic: "Nutrients", cite: [{ path: `/nutrients/${id}`, label: NUTRIENT.get(id) }] });
}
for (const id of Object.keys(refManifest.cards || {})) {
  if (!fs.existsSync(path.join(ROOT, `src/refcards/cards/${id}.json`))) continue;
  SOURCES.push({ file: `src/refcards/cards/${id}.json`, topic: "Reference cards", cite: [{ path: `/deep/${id}`, label: `${refManifest.cards[id].term} (reference card)` }] });
}
for (const f of ls("src/articles/content")) {
  const slug = f.replace(/\.json$/, "");
  const j = rd(`src/articles/content/${f}`);
  SOURCES.push({ file: `src/articles/content/${f}`, topic: "Articles", cite: [{ path: `/articles/${slug}`, label: str(j.title) || slug }] });
}
for (const f of ls("src/digestion/data")) {
  if (!DIGESTION.has(f.replace(/\.json$/, ""))) continue;
  SOURCES.push({ file: `src/digestion/data/${f}`, topic: "Digestion", cite: [{ path: "/digestion", label: "Digestion" }] });
}
for (const f of ["deep.json", "pairs.json", "topics.json"]) SOURCES.push({ file: `src/mysteries/${f}`, topic: "Mysteries", cite: [{ path: "/mysteries", label: "Nutrition mysteries" }] });
for (const f of ls("src/mysteries/deep")) SOURCES.push({ file: `src/mysteries/deep/${f}`, topic: "Mysteries", cite: [{ path: "/mysteries", label: "Nutrition mysteries" }] });
SOURCES.push({ file: "src/fieldatlas/fields.json", topic: "Field atlas", cite: [{ path: "/fields", label: "Field atlas" }] });
for (const f of ls("src/atlas/data")) SOURCES.push({ file: `src/atlas/data/${f}`, topic: "Nutrient atlas", cite: [{ path: "/atlas", label: "Nutrient atlas" }] });
for (const food of fs.readdirSync(path.join(ROOT, "src/foods/life"), { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name).sort()) {
  for (const f of ls(`src/foods/life/${food}`)) SOURCES.push({ file: `src/foods/life/${food}/${f}`, topic: "Foods", cite: [{ path: `/foods/${food}`, label: `${food[0].toUpperCase()}${food.slice(1)}: from seed to plate` }] });
}

// ---- do-not-cite ------------------------------------------------------------------------------------------------
const DNC = rd("research/00-king/do-not-cite.json").entries || [];
const DNC_DOI = new Set(DNC.filter((e) => e.doi).map((e) => e.doi.toLowerCase()));
const DNC_TITLE = DNC.filter((e) => !e.doi && e.status !== "author-blocklist" && e.title)
  .map((e) => e.title.replace(/^'+|'+$/g, "").replace(/\s*\(.*$/, "").toLowerCase().replace(/[^a-z0-9 ]/g, "").trim()).filter((t) => t.length > 20);
const norm = (s) => s.toLowerCase().replace(/[^a-z0-9 ]/g, "").replace(/\s+/g, " ").trim();
function banned(p, blob) {
  if (p.doi && DNC_DOI.has(p.doi.toLowerCase())) return "doi on do-not-cite list";
  if (/wansink/i.test(blob)) return "Wansink (author blocklist)";
  if (/enacting rituals to improve self-control/i.test(blob)) return "Tian 2018 (retracted)";
  if (/storhaug/i.test(blob) || /estimates for lactose malabsorption in adults/i.test(blob)) return "Storhaug 2017 (retracted)";
  const t = norm(p.title || "");
  if (DNC_TITLE.some((d) => t.includes(d))) return "title on do-not-cite list";
  return null;
}

// ---- pull paper-like records out of any JSON shape --------------------------------------------------------------
const DOI_RE = /doi\.org\/(10\.\d{4,9}\/[^\s?#"]+)/i;
const PMID_RE = /pubmed\.ncbi\.nlm\.nih\.gov\/(\d{4,9})/i;
const PMC_RE = /(PMC\d{4,9})/;
const cleanDoi = (d) => d.replace(/^https?:\/\/(dx\.)?doi\.org\//i, "").replace(/^doi:\s*/i, "").replace(/[.,;)\]]+$/, "").trim();
function yearOf(o) {
  for (const k of ["year", "published"]) {
    const m = str(o[k]).match(/^(1[6-9]\d\d|20\d\d)\b/);
    if (m) return Number(m[1]);
  }
  // no year field: a printed citation in brackets at the end of the title, e.g. "(Valtin H, Am J Physiol ... 2002;283:R993)",
  // is used only when it holds exactly one year
  const b = str(o.title).match(/\(([^()]*)\)\s*$/);
  const ys = b ? [...new Set(b[1].match(/\b(1[6-9]\d\d|20[0-2]\d)\b/g) || [])] : [];
  return ys.length === 1 ? Number(ys[0]) : undefined;
}
function firstAuthorOf(o) {
  const a = o.authors ?? o.author ?? o.firstAuthor;
  if (Array.isArray(a)) return str(a[0]) || undefined;
  const s = str(a);
  if (!s) {
    // a printed citation that starts "Surname AB, ..." (e.g. digestion journey.json `cite`)
    const m = str(o.cite).match(/^([A-Z][A-Za-z'\u00C0-\u017F-]+(?: [A-Z][A-Za-z'\u00C0-\u017F-]+)? [A-Z]{1,3})[,.]/);
    return m ? m[1] : undefined;
  }
  const fa = s.split(/[;,]| and /)[0].replace(/\bet al\.?$/, "").trim();
  // keep a real printed name only: "authors not stated in the cached text" and the like are notes, not names
  return /^[A-Z\u00C0-\u017F]/.test(fa) && !/\b(not|unknown|unstated|anonymous|record|captured|computed|tools|see)\b/i.test(fa) ? fa : undefined;
}
const NOT_PAPER = /database record|wwPDB|RCSB|computed for this card|tools\/site\.py|this project/i;
let notPaper = 0;
function asPaper(o) {
  const title = str(o.title) || str(o.cite) || str(o.name && o.url ? o.name : "");
  if (!title) return null;
  const url = str(o.url) || str(o.link) || str(o.href);
  let doi = str(o.doi) || str(o.DOI);
  let pmid = str(o.pmid) || str(o.PMID);
  let pmcid = str(o.pmcid) || str(o.PMCID);
  if (!doi && DOI_RE.test(url)) doi = url.match(DOI_RE)[1];
  if (!pmid && PMID_RE.test(url)) pmid = url.match(PMID_RE)[1];
  if (!pmcid && /pmc\.ncbi|europepmc/i.test(url) && PMC_RE.test(url)) pmcid = url.match(PMC_RE)[1];
  doi = doi ? decodeURIComponent(cleanDoi(doi)) : "";
  if (!/^10\.\d{4,9}\//.test(doi)) doi = "";
  if (!/^\d{4,9}$/.test(pmid)) pmid = "";
  if (!/^PMC\d+$/.test(pmcid)) pmcid = "";
  if (!doi && !pmid && !pmcid) return null; // only records that point at a paper
  // database entries (protein structures, compound records) and the site's own computations are cited too, but are not papers
  if (NOT_PAPER.test(str(Array.isArray(o.authors) ? o.authors[0] : o.authors ?? o.author)) || /rcsb\.org|wwpdb\.org|pubchem\./i.test(url)) { notPaper++; return null; }
  const p = { title };
  const y = yearOf(o); if (y) p.year = y;
  const j = str(o.venue) || str(o.journal); if (j) p.journal = j;
  if (doi) p.doi = doi;
  if (pmid) p.pmid = pmid;
  if (pmcid) p.pmcid = pmcid;
  if (url && /^https?:\/\//.test(url)) p.url = url;
  const fa = firstAuthorOf(o); if (fa) p.firstAuthor = fa;
  const inst = str(o.institution) || str(o.affiliation); if (inst) p.institution = inst;
  return p;
}

const papers = [];
const byKey = new Map();
// same paper under different ids (one page gives the PMID, another the PMCID): also join on identical title + year
const tkey = (p) => { const t = norm(p.title.replace(/\s*\([^)]*\)\s*$/, "")); return p.year && t.length > 15 ? `ty:${p.year}:${t}` : null; };
const keysOf = (p) => [p.doi && `doi:${p.doi.toLowerCase()}`, p.pmid && `pmid:${p.pmid}`, p.pmcid && `pmc:${p.pmcid}`, tkey(p)].filter(Boolean);
const dropped = [];
let records = 0;
for (const src of SOURCES) {
  let j;
  try { j = rd(src.file); } catch { continue; }
  const walk = (o) => {
    if (Array.isArray(o)) { o.forEach(walk); return; }
    if (!o || typeof o !== "object") return;
    const p = asPaper(o);
    if (p) {
      records++;
      const why = banned(p, JSON.stringify(o));
      if (why) dropped.push(`${src.file}: ${p.title.slice(0, 70)} (${why})`);
      else {
        const hit = keysOf(p).map((k) => byKey.get(k)).find((x) => x != null);
        let rec;
        if (hit == null) { rec = { ...p, topics: new Set(), citedBy: new Map() }; papers.push(rec); }
        else { rec = papers[hit]; for (const [k, v] of Object.entries(p)) if (rec[k] == null) rec[k] = v; }
        const idx = hit ?? papers.length - 1;
        for (const k of keysOf(rec)) if (!byKey.has(k)) byKey.set(k, idx);
        rec.topics.add(src.topic);
        for (const c of src.cite) if (!rec.citedBy.has(c.path)) rec.citedBy.set(c.path, c.label);
      }
    }
    for (const k in o) if (k !== "passages" && k !== "quotes") walk(o[k]);
  };
  walk(j);
}

// ---- write ------------------------------------------------------------------------------------------------------
const slug = (p) => (p.doi ? `doi-${p.doi}` : p.pmid ? `pmid-${p.pmid}` : `pmc-${p.pmcid}`).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/-+$/, "");
const out = papers.map((p) => {
  const o = { id: slug(p), title: p.title };
  for (const k of ["year", "journal", "doi", "pmid", "pmcid", "url", "firstAuthor", "institution"]) if (p[k] != null) o[k] = p[k];
  // the page rebuilds the plain DOI / PubMed link, so a url that says only that is not stored twice
  if (o.url && ((o.doi && /doi\.org\//i.test(o.url)) || (o.pmid && /pubmed\.ncbi/i.test(o.url)))) delete o.url;
  o.citedBy = [...p.citedBy].map(([path, label]) => ({ path, label }));
  return o;
}).sort((a, b) => (a.year ?? 9999) - (b.year ?? 9999) || a.title.localeCompare(b.title));

const places = [];
for (const f of fields) for (const g of f.snap?.groups || []) {
  if (!g.institution || !g.city || typeof g.lat !== "number" || typeof g.lon !== "number") continue;
  const country = g.city.split(",").pop().trim();
  places.push({ institution: g.institution, city: g.city, country, lat: g.lat, lon: g.lon, topic: g.topic, field: f.name, path: "/fields" });
}

fs.mkdirSync(path.join(ROOT, "src/research"), { recursive: true });
fs.writeFileSync(path.join(ROOT, "src/research/papers.json"), JSON.stringify({ generated: "by scripts/research/build-index.mjs from the site's own citation data; do not edit", papers: out }) + "\n");
fs.writeFileSync(path.join(ROOT, "src/research/places.json"), JSON.stringify({ generated: "by scripts/research/build-index.mjs from src/fieldatlas/fields.json (groups); positions are the field atlas's own, city level", places }) + "\n");

const years = new Set(out.filter((p) => p.year).map((p) => p.year));
const topics = {};
papers.forEach((p) => p.topics.forEach((t) => (topics[t] = (topics[t] || 0) + 1)));
console.log(`files read: ${SOURCES.length}`);
console.log(`citation records found: ${records}`);
console.log(`skipped as database entries or site computations, not papers: ${notPaper}`);
console.log(`papers (deduplicated): ${out.length}`);
console.log(`  with a year: ${out.filter((p) => p.year).length} across ${years.size} years (${Math.min(...years)} to ${Math.max(...years)})`);
console.log(`  with first author: ${out.filter((p) => p.firstAuthor).length}; with journal: ${out.filter((p) => p.journal).length}; with institution: ${out.filter((p) => p.institution).length}`);
console.log(`  by where cited: ${JSON.stringify(topics)}`);
console.log(`dropped (do-not-cite): ${dropped.length}`);
dropped.forEach((d) => console.log(`  - ${d}`));
console.log(`places (institutions with city + position): ${places.length} in ${new Set(places.map((p) => p.country)).size} countries`);
