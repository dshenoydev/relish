#!/usr/bin/env node
// Checks src/certified/course/outline.js against the saved ACEND standard text (checks/course/acend-dpd.txt).
// Fails (exit 1) unless every module has: id, title, requirement, plainWords, section, https url, read date, method;
// the requirement and the title appear in the saved standard; plainWords is at most 60 words, has no number that the
// requirement does not contain, and no capitalised term or all-capital abbreviation that the requirement does not contain.
// Whitespace, hyphen spacing and curly apostrophes are ignored when matching (PDF text extraction adds spaces).
import { readFileSync, existsSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, "../..");
const outlinePath = resolve(root, "src/certified/course/outline.js");
const textPath = resolve("D:/scratch/relish-asks-c/checks/course/acend-dpd.txt");

const fail = [];
const bad = (id, msg) => fail.push(`${id}: ${msg}`);
const norm = (s) => s.replace(/[\u2018\u2019]/g, "'").replace(/\s+/g, "").toLowerCase();

if (!existsSync(textPath)) { console.error(`missing saved standard text: ${textPath}`); process.exit(1); }
const standard = norm(readFileSync(textPath, "utf8"));

const { MODULES, SOURCE } = await import(pathToFileURL(outlinePath).href);
if (!Array.isArray(MODULES) || MODULES.length === 0) { console.error("MODULES is empty or missing"); process.exit(1); }

const seen = new Set();
for (const m of MODULES) {
  const id = m.id || "(no id)";
  for (const k of ["id", "title", "requirement", "plainWords", "section", "url", "read", "method"]) {
    if (!m[k] || typeof m[k] !== "string") bad(id, `missing field ${k}`);
  }
  if (seen.has(m.id)) bad(id, "duplicate id");
  seen.add(m.id);
  if (m.url && !/^https:\/\//.test(m.url)) bad(id, "url is not https");
  if (m.read && !/^\d{4}-\d{2}-\d{2}$/.test(m.read)) bad(id, "read is not YYYY-MM-DD");
  if (m.requirement && !standard.includes(norm(m.requirement))) bad(id, "requirement is not verbatim in saved standard text");
  if (m.title && !standard.includes(norm(m.title))) bad(id, "title is not verbatim in saved standard text");
  if (m.plainWords) {
    const words = m.plainWords.trim().split(/\s+/);
    if (words.length > 60) bad(id, `plainWords has ${words.length} words (max 60)`);
    const req = norm(m.requirement || "");
    for (const n of m.plainWords.match(/\d+(\.\d+)?/g) || []) {
      if (!req.includes(n)) bad(id, `plainWords number "${n}" not in requirement`);
    }
    // Capitalised words that are not the first word of a sentence must come from the requirement.
    const caps = m.plainWords.replace(/[()]/g, " ").split(/\s+/);
    caps.forEach((w, i) => {
      const prev = caps[i - 1] || "";
      const sentenceStart = i === 0 || /[.:!?]$/.test(prev);
      const core = w.replace(/[^A-Za-z]/g, "");
      if (!core || sentenceStart) return;
      if (/^[A-Z]/.test(core) && !req.includes(norm(core))) bad(id, `plainWords term "${core}" not in requirement`);
    });
  }
}

if (!SOURCE || !/^https:\/\//.test(SOURCE.url || "")) bad("SOURCE", "missing https source url");
for (const line of [SOURCE.coverLine, SOURCE.footerLine]) {
  if (!line || !standard.includes(norm(line))) bad("SOURCE", `version line not in saved standard text: "${line}"`);
}

// Every KRDN item printed in the saved standard must have a module (section = "KRDN x.y").
const printed = [...new Set([...readFileSync(textPath, "utf8").matchAll(/KRDN (\d\.\d)/g)].map((m) => m[1]))];
const have = new Set(MODULES.map((m) => m.section).filter((s) => s.startsWith("KRDN ")).map((s) => s.slice(5)));
for (const n of printed) if (!have.has(n)) bad(`KRDN ${n}`, "item is in the standard text but has no module");
for (const n of have) if (!printed.includes(n)) bad(`KRDN ${n}`, "module has no item in the standard text");
const gaps = [];
for (const d of [1, 2, 3, 4, 5]) {
  const nums = printed.filter((n) => n.startsWith(`${d}.`)).map((n) => Number(n.split(".")[1]));
  for (let k = 1; k < Math.max(...nums); k++) if (!nums.includes(k)) gaps.push(`${d}.${k}`);
}
if (gaps.length) console.log(`NOTE: the saved standard text has no ${gaps.map((g) => "KRDN " + g).join(" or ")} (numbering skips); no module is made for it.`);

if (fail.length) {
  console.log(fail.join("\n"));
  console.log(`FAIL: ${fail.length} problem(s) across ${MODULES.length} modules`);
  process.exit(1);
}
console.log(`OK: ${MODULES.length} modules checked against ${textPath}`);
