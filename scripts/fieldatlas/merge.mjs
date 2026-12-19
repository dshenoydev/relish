#!/usr/bin/env node
// Builds src/fieldatlas/fields.json (public: NO personal names) and C:/Temp/relish-atlas/data/people-held.json (names, private)
// from the per-resource records in DATA (default C:/Temp/relish-atlas/data/res-*.json) plus fields.src.json (field wrappers).
//   node scripts/fieldatlas/merge.mjs [DATA_DIR]
import fs from "node:fs"; import path from "node:path";
const DATA = process.argv[2] || "C:/Temp/relish-atlas/data";
const root = path.resolve(import.meta.dirname, "../..");
const src = JSON.parse(fs.readFileSync(path.join(root, "scripts/fieldatlas/fields.src.json"), "utf8"));
const held = {};
const txt = (x) => (typeof x === "string" ? x : x?.text ?? x?.q ?? x?.what ?? x?.claim ?? JSON.stringify(x));
const ids = (x) => { const s = typeof x === "string" ? x : x?.src ?? x?.sourceId ?? ""; return (Array.isArray(s) ? s.join(" ") : String(s)).match(/\bs\d+\b|\bp\d+\w*\b/g) || []; };
const arr = (x) => (Array.isArray(x) ? x : x ? [x] : []);
function resource(file) {
  const r = JSON.parse(fs.readFileSync(path.join(DATA, file), "utf8"));
  const m = r.maintenance || {};
  const rows = {}; for (const [k, v] of Object.entries(m)) if (k !== "source" && v) rows[k] = String(v);
  const orgs = [...new Set(arr(r.people).map((p) => String(p.affiliationAtTime || "").replace(/\s*\(.*$/, "").replace(/;.*$/, "").replace(/, as .*$/, "").replace(/^as abbreviated.*$/, "").trim()).filter((o) => o && !/not stated|not read/i.test(o)))];
  held[r.id] = arr(r.people);
  return {
    id: r.id, name: r.name, url: r.url, oneLine: r.oneLine, whatItIs: r.whatItIs,
    questions: arr(r.questions).map((q) => ({ text: txt(q), src: ids(q) })),
    achievements: arr(r.achievements).map((q) => ({ text: txt(q), src: ids(q) })),
    maintenance: { summary: m.lastRelease || m.versionOrDate || "see rows", rows, src: ids(m.source) },
    orgs, peopleLine: `${arr(r.people).length} people named on the project's own pages, at ${orgs.length} institutions`,
    limits: arr(r.limits).map(txt),
    sources: arr(r.sources).map((s) => ({ id: s.id, title: s.title, url: s.url, readMethod: s.readMethod })),
    notRead: arr(r.notRead).map(txt),
  };
}
const snapOf = (file) => {
  if (!file || !fs.existsSync(path.join(DATA, file))) return undefined;
  const d = JSON.parse(fs.readFileSync(path.join(DATA, file), "utf8"));
  const cite = (x) => ({ title: x.title, journal: x.journal, year: x.year, url: x.doiUrl || (x.pmid ? `https://pubmed.ncbi.nlm.nih.gov/${x.pmid}/` : ""), readMethod: x.readMethod, side: x.side, says: x.says });
  const one = (s) => (s && typeof s === "object" ? cite(s) : null);
  return {
    readNote: d.readMethodNote,
    known: arr(d.known).map((k) => ({ name: k.name, layman: k.layman, mechanism: k.mechanism, source: one(k.source) })),
    unknown: arr(d.unknown).map((u) => ({ area: u.area, why: u.why, sources: arr(u.sources).map(cite) })),
    unexplained: arr(d.unexplained).map((u) => ({ bin: u.bin, title: u.title, observation: u.observation, candidates: arr(u.candidateExplanations).map(txt), evidence: arr(u.evidence).map(cite), test: u.decidingTest })),
    zeitgeist: { summary: d.zeitgeist?.summary, bottlenecks: arr(d.zeitgeist?.bottlenecks).map((b) => ({ name: b.name, claim: b.claim, sources: arr(b.sources).map(cite) })), guess: txt(d.zeitgeist?.amitGuess) },
    papers: { query: d.papersPerYear.query, db: d.papersPerYear.database, run: d.papersPerYear.dateRun, counts: d.papersPerYear.counts, caveats: arr(d.papersPerYear.caveats) },
    groups: arr(d.groups).map((g) => ({ institution: g.institution, city: g.city, lat: g.lat, lon: g.lon, topic: g.topic })),
    coverage: txt(d.coverage?.conclusion),
  };
};
const fields = src.fields.map((f) => ({ ...f, snap: snapOf(f.snapFile), snapFile: undefined, resources: arr(f.files).map((x) => resource(x)).filter(Boolean), files: undefined }));
fs.writeFileSync(path.join(root, "src/fieldatlas/fields.json"), JSON.stringify({ updated: src.updated, fields }, null, 1));
fs.writeFileSync(path.join(DATA, "people-held.json"), JSON.stringify(held, null, 1));
console.log("fields", fields.map((f) => f.id + ":" + f.resources.length).join(" "), "| names held:", Object.values(held).flat().length);
