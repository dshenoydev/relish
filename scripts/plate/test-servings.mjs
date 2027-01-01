#!/usr/bin/env node
// "How much is a serving?" data (src/plate/servings.js, ask C210).
//   node scripts/plate/test-servings.mjs
// Checks: every entry has a section, guide, country, text, https url, ISO read date and read method; every plate
// section in the panel has at least one guide; every section key is a real plate section in build/lib.js; no copy
// ties an amount to calories or body weight; no quote is longer than the page gate's 80 words.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const { SERVINGS, SERVING_SECTIONS, servingsFor, readDate } = await import(pathToFileURL(path.join(ROOT, "src/plate/servings.js")).href);
const lib = fs.readFileSync(path.join(ROOT, "src/plate/build/lib.js"), "utf8");

let fail = 0;
const bad = (m) => { fail++; console.log("FAIL", m); };
const METHODS = new Set(["FULL", "PART", "SCAN", "ABSTRACT", "SUMMARY"]);
const keys = new Set(SERVING_SECTIONS.map((s) => s.section));

SERVINGS.forEach((e, i) => {
  const at = `entry ${i} (${e.section}, ${e.country})`;
  for (const k of ["section", "guide", "country", "text", "url", "read", "method"]) if (!e[k] || typeof e[k] !== "string") bad(`${at}: missing ${k}`);
  if (e.url && !/^https:\/\/[^\s]+\.[^\s]+/.test(e.url)) bad(`${at}: url is not https: ${e.url}`);
  if (e.read && !/^\d{4}-\d{2}-\d{2}$/.test(e.read)) bad(`${at}: read date not YYYY-MM-DD: ${e.read}`);
  if (e.method && !METHODS.has(e.method)) bad(`${at}: unknown method ${e.method}`);
  if (!keys.has(e.section)) bad(`${at}: section ${e.section} is not in SERVING_SECTIONS`);
  if (/calori|kcal|kilojoule|body ?weight|per kilogram|\/kg/i.test(e.text + " " + (e.kind || ""))) bad(`${at}: ties an amount to calories or body weight`);
  if (/\byou should eat\b/i.test(e.text)) bad(`${at}: "you should eat" framing`);
  const words = (e.text.match(/\S+/g) || []).length;
  if (words > 80) bad(`${at}: ${words} words, over the 80-word block limit`);
});

// the plate's own sections: the four on the plate, plus dairy and water beside it
for (const need of ["veg", "fruit", "grains", "protein", "dairy", "drink"]) if (!keys.has(need)) bad(`section ${need} missing from the panel`);
for (const { section } of SERVING_SECTIONS) {
  const n = servingsFor(section).length;
  if (n < 1) bad(`section ${section} has no guide`);
  if (!new RegExp(`^\\s+${section}: \\{`, "m").test(lib)) bad(`section ${section} is not a PLATE_ZONES / PLATE_SIDES key in lib.js`);
  console.log(`${section.padEnd(8)} ${n} guide(s): ${servingsFor(section).map((g) => g.country).join(", ")}`);
}
if (readDate("2027-01-01") !== "1 January 2027") bad(`readDate gave ${readDate("2027-01-01")}`);

console.log(fail ? `\n${fail} failure(s)` : `\nOK: ${SERVINGS.length} entries, ${SERVING_SECTIONS.length} sections, every entry sourced and dated.`);
process.exit(fail ? 1 : 0);
