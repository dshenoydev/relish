// Checks src/research/papers.json and places.json (written by build-index.mjs). Exits 1 on any error.
//   node scripts/research/check-index.mjs
// - every paper has a link (doi, pmid, pmcid or url) and at least one citedBy path that matches a route in src/App.jsx
// - no paper is on the do-not-cite list (research/00-king/do-not-cite.json: DOI, Wansink, Tian 2018, Storhaug 2017)
// - no duplicate ids, DOIs or PMIDs; every place has an institution, a city and numeric coordinates
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const rd = (p) => JSON.parse(fs.readFileSync(path.join(ROOT, p), "utf8"));
const errs = [];
const err = (m) => errs.push(m);

const app = fs.readFileSync(path.join(ROOT, "src/App.jsx"), "utf8");
const routes = [...app.matchAll(/path="([^"]+)"/g)].map((m) => m[1]).filter((r) => r !== "*");
const toRe = (r) => new RegExp("^" + r.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/:[A-Za-z]+/g, "[^/]+") + "/?$");
const ROUTES = routes.map(toRe);
const routed = (p) => ROUTES.some((re) => re.test(p));

const DNC = rd("research/00-king/do-not-cite.json").entries || [];
const DNC_DOI = new Set(DNC.filter((e) => e.doi).map((e) => e.doi.toLowerCase()));

const { papers } = rd("src/research/papers.json");
const ids = new Set(), dois = new Set(), pmids = new Set();
for (const p of papers) {
  const tag = `${p.id} "${String(p.title).slice(0, 60)}"`;
  if (!p.title) err(`${tag}: no title`);
  if (!p.doi && !p.pmid && !p.pmcid && !p.url) err(`${tag}: no link (doi, pmid, pmcid or url)`);
  if (!Array.isArray(p.citedBy) || !p.citedBy.length) err(`${tag}: cited nowhere`);
  else for (const c of p.citedBy) if (!routed(c.path)) err(`${tag}: citedBy ${c.path} matches no route in src/App.jsx`);
  if (p.doi && DNC_DOI.has(p.doi.toLowerCase())) err(`${tag}: DOI on do-not-cite list`);
  const blob = `${p.title} ${p.firstAuthor || ""} ${p.journal || ""}`;
  if (/wansink/i.test(blob)) err(`${tag}: Wansink (do-not-cite)`);
  if (/enacting rituals to improve self-control/i.test(blob)) err(`${tag}: Tian 2018 (do-not-cite)`);
  if (/storhaug|estimates for lactose malabsorption in adults/i.test(blob)) err(`${tag}: Storhaug 2017 (do-not-cite)`);
  if (ids.has(p.id)) err(`${tag}: duplicate id`); ids.add(p.id);
  if (p.doi) { const d = p.doi.toLowerCase(); if (dois.has(d)) err(`${tag}: duplicate DOI ${p.doi}`); dois.add(d); }
  if (p.pmid) { if (pmids.has(p.pmid)) err(`${tag}: duplicate PMID ${p.pmid}`); pmids.add(p.pmid); }
  if (p.year != null && !(Number.isInteger(p.year) && p.year >= 1600 && p.year <= 2100)) err(`${tag}: odd year ${p.year}`);
}

const { places } = rd("src/research/places.json");
for (const g of places) {
  if (!g.institution || !g.city || !g.country) err(`place ${g.institution || "?"}: missing institution, city or country`);
  if (typeof g.lat !== "number" || typeof g.lon !== "number" || Math.abs(g.lat) > 90 || Math.abs(g.lon) > 180) err(`place ${g.institution}: bad coordinates`);
  if (!routed(g.path)) err(`place ${g.institution}: path ${g.path} matches no route`);
}

const years = new Set(papers.filter((p) => p.year).map((p) => p.year));
console.log(`papers: ${papers.length} (${years.size} distinct years); citing pages: ${new Set(papers.flatMap((p) => p.citedBy.map((c) => c.path))).size}; places: ${places.length}`);
if (!app.includes('"/research"')) console.log("note: /research is not wired in src/App.jsx yet (the lead adds it)");
if (errs.length) { errs.slice(0, 50).forEach((e) => console.log("error " + e)); console.log(`${errs.length} error(s)`); process.exit(1); }
console.log("ok: 0 errors");
