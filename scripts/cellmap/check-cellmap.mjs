#!/usr/bin/env node
// Checks the one-liver-cell map (/cell/liver): src/cellmap/facts.js and src/cellmap/LiverCell.jsx.
//   node scripts/cellmap/check-cellmap.mjs
// Exits 1 on any failure.
//
// Checks
//   1. every fact has a sourceUrl (https), a readMethod (API, ABSTRACT, FULL, PART, SCAN or SUMMARY) and a verdict (CONFIRMED or PARTLY)
//   2. every fact text appears (case-insensitive) inside the verbatim quote of a verified.json record for the same gene and verdict, or in notes.txt
//   3. no number on the page: in facts.js and LiverCell.jsx, after removing URLs, imports, comments, attribute values,
//      gene-style names (GLUT2, SLC2A2, GSD0...), and the disease name "GSD type 0", the only digits allowed are 703
//   4. the word "biallelic" appears nowhere in those two files (case ignored)
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const P = (...a) => path.join(ROOT, ...a);
const FACTS_FILE = P("src/cellmap/facts.js");
const PAGE_FILE = P("src/cellmap/LiverCell.jsx");
// the fact-check folder sits beside the worktree (D:/scratch/relish-asks-c/checks); override with CELLMAP_CHECKS
const CHECKS = process.env.CELLMAP_CHECKS || path.resolve(ROOT, "../checks/feed-cell");
const VERIFIED = path.join(CHECKS, "verified.json");
const NOTES = path.join(CHECKS, "notes.txt");

const READ = new Set(["API", "ABSTRACT", "FULL", "PART", "SCAN", "SUMMARY"]);
const VERDICT = new Set(["CONFIRMED", "PARTLY"]);
const ALLOWED_DIGITS = new Set(["703"]);

const failures = [];
const fail = (msg) => failures.push(msg);
const norm = (s) => String(s).replace(/\s+/g, " ").trim();

// the verified records: each fact must sit inside the verbatim quote of a record for the same gene and verdict
const VREC = JSON.parse(fs.readFileSync(VERIFIED, "utf8"));
const notesText = norm(fs.readFileSync(NOTES, "utf8"));
const lower = (x) => norm(x).toLowerCase();
const quotesFor = (gene, verdict) => VREC
  .filter((r) => r.symbol === gene && r.verdict === verdict && typeof r.quote === "string")
  .map((r) => lower(r.quote));

const { FACTS } = await import(pathToFileURL(FACTS_FILE).href);
if (!Array.isArray(FACTS) || FACTS.length === 0) fail("facts.js exports no FACTS list");

for (const f of FACTS || []) {
  const id = f.id || "(no id)";
  if (typeof f.sourceUrl !== "string" || !/^https:\/\/\S+$/.test(f.sourceUrl)) fail(`${id}: sourceUrl missing or not https`);
  if (!READ.has(f.readMethod)) fail(`${id}: readMethod "${f.readMethod}" is not one of ${[...READ].join(", ")}`);
  if (!VERDICT.has(f.verdict)) fail(`${id}: verdict "${f.verdict}" is not CONFIRMED or PARTLY`);
  if (typeof f.text !== "string" || !f.text) fail(`${id}: text missing`);
  else {
    const needle = lower(f.text);
    const inQuote = quotesFor(f.gene, f.verdict).some((q) => q.includes(needle));
    if (!inQuote && !lower(notesText).includes(needle)) fail(`${id}: text "${f.text}" is not inside a verified ${f.verdict} quote for ${f.gene}`);
  }
  if (typeof f.text === "string" && /biallelic/i.test(f.text)) fail(`${id}: text contains "biallelic"`);
}

// page-level scans
// Remove what is not page text: URLs, imports, comments, attribute values, JSX expressions, gene-style names.
const stripForScan = (src) => src
  .replace(/^\s*import .*$/gm, " ")
  .replace(/https?:\/\/\S+/g, " ")
  .replace(/(^|\s)\/\/.*$/gm, " ")
  .replace(/=\s*"[^"]*"/g, " ")
  .replace(/=\{[^{}]*\}/g, " ")
  .replace(/[A-Za-z_]*[A-Za-z][0-9][A-Za-z0-9_]*/g, " ")
  .replace(/\btype 0\b/g, " ");

for (const file of [FACTS_FILE, PAGE_FILE]) {
  const rel = path.relative(ROOT, file);
  const raw = fs.readFileSync(file, "utf8");
  if (/biallelic/i.test(raw)) fail(`${rel}: contains the word "biallelic"`);
  const digits = stripForScan(raw).match(/\d+/g) || [];
  for (const d of digits) if (!ALLOWED_DIGITS.has(d)) fail(`${rel}: number "${d}" on the page (only 703 is allowed)`);
}

const facts = FACTS || [];
console.log(`facts checked: ${facts.length}`);
console.log(`verdicts: ${facts.map((f) => f.verdict).join(", ")}`);
console.log(`read methods: ${facts.map((f) => f.readMethod).join(", ")}`);
if (failures.length) {
  console.log(`FAIL (${failures.length})`);
  failures.forEach((m) => console.log("  - " + m));
  process.exit(1);
}
console.log("PASS: all facts sourced, verified text, no stray numbers, no biallelic");
