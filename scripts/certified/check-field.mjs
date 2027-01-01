// Checks src/certified/field.js (the /certified "why the field needs people" facts and "past mistakes" episodes):
// every item has an https source with a title, publisher, year and read date; no empty strings; no do-not-cite names;
// no banned words, exclamation marks or filler promises. Exit 1 on any problem.
//   node scripts/certified/check-field.mjs
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { FACTS, EPISODES, TAKEAWAY } from "../../src/certified/field.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const dnc = JSON.parse(fs.readFileSync(path.join(ROOT, "research/00-king/do-not-cite.json"), "utf8"));
const bad = [];

// do-not-cite: DOIs (case-insensitive) plus the names the list bans outright
const dois = dnc.entries.map((e) => e.doi).filter(Boolean).map((d) => d.toLowerCase());
const names = [/wansink/i, /\bstorhaug\b/i, /enacting rituals to improve self-control/i];
const BANNED = /\b(delve|tapestry|crucial|vital role|plays a key role|powerhouse|superfood|unlock|journey|game-changer|it's important to note|in conclusion|a testament to|detox|guilt-free|cheat)\b/i;
const PROMISE = /\bno ads\b|\bno supplements\b|\bno pills\b|every (claim|card|fact|number|line)( is)? (cited|sourced|checked)|\bno (shame|guilt|judg(e)?ment|streaks)\b/i;
const EMOJI = /\p{Extended_Pictographic}/u;

function walkStrings(v, where) {
  if (typeof v === "string") {
    if (!v.trim()) bad.push(`${where}: empty string`);
    if (v.includes("!")) bad.push(`${where}: exclamation mark`);
    if (BANNED.test(v)) bad.push(`${where}: banned word "${v.match(BANNED)[0]}"`);
    if (PROMISE.test(v)) bad.push(`${where}: filler promise "${v.match(PROMISE)[0]}"`);
    if (EMOJI.test(v)) bad.push(`${where}: emoji`);
    for (const n of names) if (n.test(v)) bad.push(`${where}: do-not-cite name ${n}`);
    for (const d of dois) if (v.toLowerCase().includes(d)) bad.push(`${where}: do-not-cite DOI ${d}`);
  } else if (Array.isArray(v)) {
    if (!v.length) bad.push(`${where}: empty list`);
    v.forEach((x, i) => walkStrings(x, `${where}[${i}]`));
  } else if (v && typeof v === "object") {
    for (const [k, x] of Object.entries(v)) walkStrings(x, `${where}.${k}`);
  }
}

function checkSource(s, where) {
  if (!s || typeof s !== "object") return bad.push(`${where}: no source`);
  if (typeof s.url !== "string" || !/^https:\/\/[^\s]+\.[^\s]+/.test(s.url)) bad.push(`${where}: url must be https`);
  for (const k of ["title", "publisher", "read", "method"]) if (typeof s[k] !== "string" || !s[k].trim()) bad.push(`${where}: missing ${k}`);
  if (!Number.isInteger(s.year) || s.year < 1700 || s.year > 2100) bad.push(`${where}: bad year`);
  if (typeof s.read === "string" && !/^\d{4}-\d{2}-\d{2}$/.test(s.read)) bad.push(`${where}: read date must be YYYY-MM-DD`);
  if (!["FULL", "ABSTRACT"].includes(s.method)) bad.push(`${where}: method must be FULL or ABSTRACT (SUMMARY and NOT READ cannot be cited)`);
}

if (!Array.isArray(FACTS) || FACTS.length < 1 || FACTS.length > 3) bad.push("FACTS: need 1 to 3 facts");
if (!Array.isArray(EPISODES) || EPISODES.length < 4 || EPISODES.length > 5) bad.push("EPISODES: need 4 or 5 episodes");
const ids = new Set();
for (const f of FACTS) {
  const w = `fact ${f.id}`;
  if (!f.id || ids.has(f.id)) bad.push(`${w}: missing or repeated id`); ids.add(f.id);
  if (typeof f.text !== "string" || !/\d/.test(f.text)) bad.push(`${w}: text must carry its number`);
  if (typeof f.text === "string" && f.text.split(/(?<=\.)\s+(?=[A-Z])/).length > 1) bad.push(`${w}: one sentence only`);
  checkSource(f.source, w);
  walkStrings(f, w);
}
for (const e of EPISODES) {
  const w = `episode ${e.id}`;
  if (!e.id || ids.has(e.id)) bad.push(`${w}: missing or repeated id`); ids.add(e.id);
  if (!e.title || !e.years) bad.push(`${w}: needs title and years`);
  if (!Array.isArray(e.text) || e.text.length < 2 || e.text.length > 3) bad.push(`${w}: 2 or 3 paragraphs`);
  if (!Array.isArray(e.sources) || !e.sources.length) bad.push(`${w}: no source`);
  else e.sources.forEach((s, i) => checkSource(s, `${w} source ${i}`));
  walkStrings(e, w);
}
walkStrings(TAKEAWAY, "takeaway");

console.log(`field: ${FACTS.length} facts, ${EPISODES.length} episodes, ${FACTS.length + EPISODES.reduce((n, e) => n + e.sources.length, 0)} sources`);
if (bad.length) { console.error(bad.join("\n")); process.exit(1); }
console.log("ok");
