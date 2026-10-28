#!/usr/bin/env node
// Second-pass validator for the Nutrient Atlas data.
//   node scripts/atlas/validate.mjs            structural checks (fast, offline)
//   node scripts/atlas/validate.mjs --net      + PubChem CID check + every URL fetched
// Writes research/atlas/verification/REPORT.md and links.json. Exit code 1 on any error.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const DATA = path.join(ROOT, "src/atlas/data");
const OUTDIR = path.join(ROOT, "research/atlas/verification");
const NET = process.argv.includes("--net");
const UA = "RelishNutrientAtlas/1.0 (https://github.com/dshenoydev/relish)";
const BROWSER_UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0 Safari/537.36";

const errors = [];
const warns = [];
const E = (f, m) => errors.push(`${f}: ${m}`);
const Wn = (f, m) => warns.push(`${f}: ${m}`);

const BANNED = [/\bdelve/i, /\btapestry/i, /\bcrucial\b/i, /vital role/i, /plays a key role/i, /powerhouse/i, /superfood/i, /\bunlock/i, /game-changer/i, /it'?s important to note/i, /in conclusion/i, /a testament to/i, /!/];
const PLACEHOLDER = /^(tbd|todo|placeholder|unknown|\.\.\.|-|—)$/i; const PLACEHOLDER_CS = /^(N\/A|NA|n\/a)$/;
const BODY = new Set("brain eyes thyroid heart lungs liver stomach gut pancreas kidneys adrenals bones muscle blood skin immune reproductive nerves teeth joints".split(" "));
const TEXT_KEYS = new Set(["oneLiner", "why", "text", "body", "signs", "global", "india", "cause", "consequence", "story", "lesson", "claim", "practical", "system", "portrait", "prediction", "whyMaybe", "whyNotYet", "finding", "role", "effect"]);
const LIMIT = { oneLiner: 22, why: 75 };

const doNotCite = JSON.parse(fs.readFileSync(path.join(ROOT, "research/00-king/do-not-cite.json"), "utf8"));
const dncEntries = Array.isArray(doNotCite) ? doNotCite : doNotCite.entries || doNotCite.items || [];
const dncDois = new Set(dncEntries.map((d) => (d.doi || "").toLowerCase()).filter(Boolean));
const norm = (s) => (s || "").toLowerCase().replace(/[^a-z0-9 ]/g, "").replace(/\s+/g, " ").trim();
// title-only entries (no DOI known): match the first 45 characters of the title
const dncTitles = dncEntries.filter((d) => !d.doi && d.title && !/wansink/i.test(d.title)).map((d) => norm(d.title).slice(0, 45)).filter((t) => t.length > 20);

// walk every value; flag empties and placeholders; lint text
function walk(node, file, where) {
  if (node == null) return E(file, `${where} is null`);
  if (typeof node === "string") {
    if (!node.trim()) return E(file, `${where} is an empty string`);
    if (PLACEHOLDER.test(node.trim()) || PLACEHOLDER_CS.test(node.trim())) return E(file, `${where} is a placeholder ("${node}")`);
    const key = where.split(".").pop().replace(/\[\d+\]$/, "");
    if (TEXT_KEYS.has(key)) {
      for (const b of BANNED) if (b.test(node)) Wn(file, `${where}: banned phrasing ${b}`);
      const words = node.split(/\s+/).length;
      if (LIMIT[key] && words > LIMIT[key]) Wn(file, `${where}: ${words} words (limit ${LIMIT[key]})`);
      else if (words > 170) Wn(file, `${where}: ${words} words`);
    }
    return;
  }
  if (Array.isArray(node)) {
    if (node.length === 0) return E(file, `${where} is an empty array`);
    node.forEach((x, i) => walk(x, file, `${where}[${i}]`));
    return;
  }
  if (typeof node === "object") {
    const keys = Object.keys(node);
    if (keys.length === 0) return E(file, `${where} is an empty object`);
    for (const k of keys) if (!k.startsWith("$")) walk(node[k], file, where ? `${where}.${k}` : k);
  }
}

function checkRefs(refs, file, where) {
  const ids = new Set();
  for (const r of refs || []) {
    if (!r.id || !r.url || !r.title) E(file, `${where}: ref missing id/url/title ${JSON.stringify(r).slice(0, 80)}`);
    if (r.url && !/^https?:\/\//.test(r.url)) E(file, `${where}: bad url ${r.url}`);
    const doi = (r.url || "").match(/10\.\d{4,}\/[^\s?#]+/)?.[0]?.toLowerCase();
    if (doi && dncDois.has(doi)) E(file, `${where}: cites do-not-cite DOI ${doi}`);
    if (dncTitles.some((t) => norm(r.title).includes(t) && !/^retraction/.test(norm(r.title)))) E(file, `${where}: cites a do-not-cite title: ${r.title}`);
    if (/wansink/i.test(r.title || "") || /wansink/i.test(r.authors || "")) E(file, `${where}: Wansink citation`);
    if (!r.authors || !r.expertise) Wn(file, `${where}: ref "${r.id}" lacks ${!r.authors ? "authors" : ""}${!r.authors && !r.expertise ? " and " : ""}${!r.expertise ? "expertise" : ""}`);
    ids.add(r.id);
  }
  return ids;
}
function refUses(node, acc = []) {
  if (Array.isArray(node)) node.forEach((x) => refUses(x, acc));
  else if (node && typeof node === "object") {
    for (const [k, v] of Object.entries(node)) {
      if (k === "refs" && Array.isArray(v) && typeof v[0] === "string") acc.push(...v);
      else if (k !== "refs") refUses(v, acc);
    }
  }
  return acc;
}

const files = fs.readdirSync(DATA).filter((f) => f.endsWith(".json") && !["images.json", "worldbank.json"].includes(f));
const nutrientIds = new Set();
const speciesIds = new Set();
const allUrls = new Map(); // url -> [files]
const cids = [];
const nutrientRefsUsed = new Set();

for (const f of files) {
  let data;
  try { data = JSON.parse(fs.readFileSync(path.join(DATA, f), "utf8")); } catch (e) { E(f, `invalid JSON: ${e.message}`); continue; }
  walk(data, f, "");
  const addUrl = (u) => { if (u) allUrls.set(u, [...(allUrls.get(u) || []), f]); };

  if (f.startsWith("nutrients-")) {
    for (const n of data) {
      const w = `nutrient ${n.id}`;
      for (const k of ["id", "name", "class", "status", "oneLiner", "why", "bodySites", "refs"]) if (!n[k]) E(f, `${w} missing ${k}`);
      if (nutrientIds.has(n.id)) E(f, `${w} duplicate id`);
      nutrientIds.add(n.id);
      (n.bodySites || []).forEach((s) => BODY.has(s) || E(f, `${w} unknown body site "${s}"`));
      if (n.status === "essential" && !n.requirement) E(f, `${w} essential but no requirement`);
      const local = checkRefs(n.refs, f, w);
      for (const id of refUses(n)) if (!local.has(id)) E(f, `${w} uses ref "${id}" that is not in its refs`);
      (n.refs || []).forEach((r) => addUrl(r.url));
      (n.links || []).forEach((l) => addUrl(l.url));
      if (n.pubchemCid) cids.push([n.pubchemCid, n.name, f]);
      (n.concentrators?.species || []).forEach((s) => nutrientRefsUsed.add(`species:${s}:${f}:${n.id}`));
    }
  } else if (f.startsWith("species-")) {
    const list = Array.isArray(data) ? data : data.species || [];
    for (const s of list) {
      const w = `species ${s.id}`;
      for (const k of ["id", "name", "kingdom", "lat", "lon"]) if (s[k] == null) E(f, `${w} missing ${k}`);
      if (!s.nutrients && !s.system && !s.why) E(f, `${w} has neither nutrients nor an evolutionary story`);
      speciesIds.add(s.id);
      const local = checkRefs(s.refs, f, w);
      for (const id of refUses(s)) if (!local.has(id)) E(f, `${w} uses ref "${id}" not in its refs`);
      (s.refs || []).forEach((r) => addUrl(r.url));
      if (!s.refs?.length) Wn(f, `${w} has no refs`);
    }
  } else {
    const local = checkRefs(data.refs, f, "top-level");
    for (const id of refUses(data)) if (!local.has(id)) E(f, `uses ref "${id}" not in top-level refs`);
    (data.refs || []).forEach((r) => addUrl(r.url));
  }
}

// cross-file: part-2 links (cells, pathways, nutrients) must point at real records
{
  const read = (f) => (fs.existsSync(path.join(DATA, f)) ? JSON.parse(fs.readFileSync(path.join(DATA, f), "utf8")) : null);
  const pw = read("pathways.json"), ce = read("cells.json");
  const pwIds = new Set((pw?.pathways || []).map((p) => p.id));
  const ceIds = new Set((ce?.cells || []).map((c) => c.id));
  const checkN = (f, id, w) => { if (id && !nutrientIds.has(id)) Wn(f, `${w}: nutrient "${id}" is not in the index (shown as plain text)`); };
  for (const p of pw?.pathways || []) {
    (p.steps || []).forEach((s) => (s.cofactors || []).forEach((n) => checkN("pathways.json", n, `${p.id} step ${s.n}`)));
    (p.cells || []).forEach((c) => ceIds.size && !ceIds.has(c) && Wn("pathways.json", `${p.id}: cell "${c}" has no record`));
  }
  for (const c of ce?.cells || []) {
    (c.pathways || []).forEach((p) => pwIds.size && !pwIds.has(p.id) && Wn("cells.json", `${c.id}: pathway "${p.id}" has no record`));
    (c.nutrients || []).forEach((n) => checkN("cells.json", n.id, c.id));
  }
  for (const f of files.filter((x) => x.startsWith("cascades-"))) {
    for (const k of read(f)?.cascades || []) {
      checkN(f, k.nutrient, "cascade");
      (k.pathways || []).forEach((p) => pwIds.size && !pwIds.has(p) && Wn(f, `${k.nutrient}: pathway "${p}" has no record`));
      (k.stages || []).forEach((s) => (s.cells || []).forEach((c) => ceIds.size && !ceIds.has(c) && Wn(f, `${k.nutrient}: cell "${c}" has no record`)));
    }
  }
}

// cross-file: species ids referenced by nutrients must exist
for (const u of nutrientRefsUsed) {
  const [, sid, f, nid] = u.split(":");
  if (!speciesIds.has(sid)) Wn(f, `nutrient ${nid} concentrator "${sid}" has no species record (chip will be hidden)`);
}

// ---------- network checks ----------
const linkResults = {};
if (NET) {
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  for (const [cid, name, f] of cids) {
    try {
      let title;
      for (let attempt = 0; attempt < 3 && !title; attempt++) {
        await sleep(400 + attempt * 1500); // PubChem allows ~5 requests/s; stay well under
        const r = await fetch(`https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/cid/${cid}/property/Title/JSON`);
        const j = await r.json().catch(() => null);
        title = j?.PropertyTable?.Properties?.[0]?.Title;
      }
      if (!title) E(f, `pubchemCid ${cid} (${name}) does not resolve`);
      else Wn("pubchem", `${name} → CID ${cid} = "${title}"`);
    } catch (e) { Wn(f, `pubchem check failed for ${cid}: ${e.message}`); }
  }
  const urls = [...allUrls.keys()];
  let i = 0;
  async function worker() {
    while (i < urls.length) {
      const u = urls[i++];
      let status = 0, final = u;
      for (const method of ["HEAD", "GET"]) {
        try {
          const ctl = new AbortController();
          const t = setTimeout(() => ctl.abort(), 20000);
          // Many publishers (FDA, NIH ODS, journals) block non-browser agents; check links the way a reader's browser would.
          const r = await fetch(u, { method, redirect: "follow", signal: ctl.signal, headers: { "user-agent": BROWSER_UA, accept: "text/html,application/pdf,*/*", "accept-language": "en" } });
          clearTimeout(t);
          status = r.status; final = r.url;
          if (r.ok) break;
        } catch (e) { status = status || -1; }
      }
      linkResults[u] = { status, final, files: allUrls.get(u) };
    }
  }
  await Promise.all(Array.from({ length: 10 }, worker));
  // FoodData Central food pages are a JavaScript app that answers 404 to any non-browser client;
  // the id is checked against the SR Legacy index instead (research/atlas/plan/food-index-usda.tsv).
  const fdcIndex = (() => { try { return fs.readFileSync(path.join(ROOT, "research/atlas/plan/food-index-usda.tsv"), "utf8"); } catch { return ""; } })();
  for (const [u, r] of Object.entries(linkResults)) {
    const fdc = u.match(/^https:\/\/fdc\.nal\.usda\.gov\/food-details\/(\d+)\//);
    if (fdc) { if (!fdcIndex.includes(`usda:${fdc[1]}\t`)) E(r.files[0], `FoodData Central id not in SR Legacy index ${u}`); continue; }
    if (r.status === 404 || r.status === 410) E(r.files[0], `dead link (${r.status}) ${u}`);
    else if (r.status < 200 || r.status >= 400) Wn(r.files[0], `link returned ${r.status} (often bot-blocking, verify by hand) ${u}`);
  }
}

// ---------- report ----------
fs.mkdirSync(OUTDIR, { recursive: true });
if (NET) fs.writeFileSync(path.join(OUTDIR, "links.json"), JSON.stringify(linkResults, null, 1));
const ok = Object.values(linkResults).filter((r) => r.status >= 200 && r.status < 400).length;
const md = [
  `# Nutrient Atlas — verification report`,
  ``,
  `Run: ${new Date().toISOString()} · mode: ${NET ? "full (network)" : "structural"}`,
  ``,
  `| Check | Result |`, `|---|---|`,
  `| Data files | ${files.length} |`,
  `| Nutrients | ${nutrientIds.size} |`,
  `| Species | ${speciesIds.size} |`,
  `| Unique URLs | ${allUrls.size} |`,
  NET ? `| URLs reachable (2xx/3xx) | ${ok} / ${Object.keys(linkResults).length} |` : `| URLs reachable | not checked (run with --net) |`,
  `| Errors | ${errors.length} |`,
  `| Warnings | ${warns.length} |`,
  ``,
  `## Errors`, ...(errors.length ? errors.map((e) => `- ${e}`) : ["None."]),
  ``,
  `## Warnings`, ...(warns.length ? warns.map((w) => `- ${w}`) : ["None."]),
].join("\n");
fs.writeFileSync(path.join(OUTDIR, "REPORT.md"), md);
console.log(`nutrients ${nutrientIds.size} · species ${speciesIds.size} · urls ${allUrls.size}${NET ? ` · reachable ${ok}` : ""} · errors ${errors.length} · warnings ${warns.length}`);
errors.slice(0, 40).forEach((e) => console.log("ERR  " + e));
if (errors.length > 40) console.log(`… ${errors.length - 40} more in REPORT.md`);
process.exit(errors.length ? 1 : 0);
