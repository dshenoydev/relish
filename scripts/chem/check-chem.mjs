#!/usr/bin/env node
// PubChem property cache for the deep cards, and its check.
//   node scripts/chem/check-chem.mjs            check only (no network)
//   node scripts/chem/check-chem.mjs --fetch    fill in compounds missing from the cache, then check
//   node scripts/chem/check-chem.mjs --fetch --refresh   re-read every compound from PubChem, then check
// The compounds are the "relatives" listed in src/nutrients/deep/*.json that carry a PubChem compound ID (CID, PubChem's
// number for a compound). Each compound gets one request to PubChem's public REST API (pubchem.ncbi.nlm.nih.gov/rest/pug),
// spaced so that no more than 4 requests go out per second (PubChem allows 5). Results are saved to src/chem/pubchem.json,
// which is also the cache: a compound already in it is not asked for again unless --refresh is given.
// A property PubChem does not list is stored as missing and shown as "not in PubChem"; no value is ever made up.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { PROPERTY_KEYS, rowsFor, compoundUrl, NOT_IN_PUBCHEM } from "../../src/chem/rows.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const DEEP_DIR = path.join(ROOT, "src/nutrients/deep");
const OUT = path.join(ROOT, "src/chem/pubchem.json");
const DEEP_CARD = path.join(ROOT, "src/nutrients/deep/DeepCard.jsx");
const TABLE = path.join(ROOT, "src/chem/PubchemTable.jsx");
const SPACING_MS = 250; // 4 requests per second, under PubChem's limit of 5
const TODAY = new Date().toISOString().slice(0, 10);
const args = new Set(process.argv.slice(2));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function citedCids() {
  const map = new Map();
  for (const f of fs.readdirSync(DEEP_DIR).filter((x) => x.endsWith(".json")).sort()) {
    const card = JSON.parse(fs.readFileSync(path.join(DEEP_DIR, f), "utf8"));
    for (const r of card.relatives || []) {
      if (r.pubchemCid == null) continue;
      const cid = Number(r.pubchemCid);
      if (!map.has(cid)) map.set(cid, []);
      map.get(cid).push(`${card.id}: ${r.name}`);
    }
  }
  return map;
}

function loadCache() {
  if (!fs.existsSync(OUT)) return { source: "PubChem (pubchem.ncbi.nlm.nih.gov), public REST API", compounds: {} };
  return JSON.parse(fs.readFileSync(OUT, "utf8"));
}

function saveCache(cache) {
  const sorted = Object.fromEntries(Object.keys(cache.compounds).map(Number).sort((a, b) => a - b).map((k) => [String(k), cache.compounds[String(k)]]));
  const out = { source: cache.source, note: "Written by scripts/chem/check-chem.mjs --fetch from the PubChem REST API. Do not edit by hand.", compounds: sorted };
  fs.writeFileSync(OUT, JSON.stringify(out, null, 2) + "\n", "utf8");
}

let lastRequest = 0;
async function pace() {
  const wait = lastRequest + SPACING_MS - Date.now();
  if (wait > 0) await sleep(wait);
  lastRequest = Date.now();
}

async function fetchCompound(cid) {
  const url = `https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/cid/${cid}/property/${PROPERTY_KEYS.join(",")}/JSON`;
  for (let attempt = 1; attempt <= 4; attempt++) {
    await pace();
    const res = await fetch(url, { headers: { Accept: "application/json", "User-Agent": "relish-site-build/1.0" } });
    if (res.status === 404) return { cid, url: compoundUrl(cid), readDate: TODAY, status: "not-found", properties: {} };
    if (res.status === 429 || res.status === 503) { await sleep(2000 * attempt); continue; }
    if (!res.ok) throw new Error(`PubChem HTTP ${res.status} for CID ${cid}`);
    const json = await res.json();
    const p = json?.PropertyTable?.Properties?.[0] ?? {};
    const properties = {};
    for (const k of PROPERTY_KEYS) {
      const v = p[k];
      if (v !== undefined && v !== null && v !== "") properties[k] = v;
    }
    return { cid, url: compoundUrl(cid), readDate: TODAY, status: "ok", properties };
  }
  throw new Error(`PubChem kept refusing CID ${cid} after retries; try again later`);
}

async function fetchMissing(cids, cache) {
  const todo = [...cids.keys()].filter((c) => args.has("--refresh") || !cache.compounds[String(c)]);
  console.log(`fetch: ${todo.length} of ${cids.size} compounds to read from PubChem`);
  for (const cid of todo) {
    try {
      cache.compounds[String(cid)] = await fetchCompound(cid);
      saveCache(cache); // save after each one so a stop part-way keeps the progress
      console.log(`  ${cid} ${cache.compounds[String(cid)].status}`);
    } catch (e) {
      console.error(`  ${cid} FAILED: ${e.message}`);
    }
  }
}

function check(cids, cache) {
  const errors = [];
  let ok = 0, notFound = 0, rows = 0;
  for (const cid of cids.keys()) {
    const e = cache.compounds[String(cid)];
    if (!e) { errors.push(`CID ${cid}: no cache entry (run with --fetch)`); continue; }
    if (e.cid !== cid) errors.push(`CID ${cid}: entry says cid ${e.cid}`);
    if (!e.url || e.url !== compoundUrl(cid)) errors.push(`CID ${cid}: link missing or wrong`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(e.readDate || "")) errors.push(`CID ${cid}: read date missing or malformed`);
    if (e.status !== "ok" && e.status !== "not-found") { errors.push(`CID ${cid}: bad status ${e.status}`); continue; }
    for (const k of Object.keys(e.properties || {})) {
      if (!PROPERTY_KEYS.includes(k)) errors.push(`CID ${cid}: property ${k} is not a table row`);
    }
    if (e.status === "not-found") notFound++; else ok++;
    for (const r of rowsFor(e)) {
      rows++;
      const raw = e.properties?.[r.key];
      const want = raw === undefined || raw === null || raw === "" ? NOT_IN_PUBCHEM : String(raw);
      if (r.value !== want) errors.push(`CID ${cid} row ${r.key}: shows "${r.value}", cache says "${want}"`);
    }
  }
  const wired = (file, must) => {
    const txt = fs.readFileSync(file, "utf8");
    if (!must.every((m) => txt.includes(m))) errors.push(`${path.relative(ROOT, file)} is missing a required wiring (${must.join(" / ")})`);
  };
  wired(DEEP_CARD, ['from "../../chem/PubchemTable.jsx"', "<PubchemTable cid={r.pubchemCid}"]);
  wired(TABLE, ['from "./pubchem.json"', "sourceLine(entry.readDate)", "compoundUrl(cid)"]);
  console.log(`check: ${cids.size} compounds cited, ${ok} with PubChem values, ${notFound} not in PubChem, ${rows} table rows compared`);
  return errors;
}

const cids = citedCids();
const cache = loadCache();
if (args.has("--fetch")) await fetchMissing(cids, cache);
const fresh = loadCache();
const errors = check(cids, fresh);
if (errors.length) {
  console.error(`FAIL: ${errors.length} problem(s)`);
  for (const e of errors.slice(0, 40)) console.error("  - " + e);
  process.exit(1);
}
console.log("PASS: every property row equals the cached PubChem value, and every entry has an ID, link and read date.");
