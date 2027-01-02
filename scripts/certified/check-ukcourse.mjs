#!/usr/bin/env node
// Checks src/certified/ukcourse/outline.js against the saved HCPC standard text (checks/ukcourse/hcpc-source.txt).
// Fails (exit 1) unless every module has: id, title, requirement, plainWords, section, https url, read date, method;
// the requirement and the title appear in the saved standard; plainWords is at most 60 words and adds no number or
// capitalised term that the requirement does not contain. Whitespace and curly apostrophes are ignored when matching.
import { readFileSync, existsSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, "../..");
const outlinePath = resolve(root, "src/certified/ukcourse/outline.js");
const textPath = resolve("D:/scratch/relish-asks-c/checks/ukcourse/hcpc-source.txt");

const fail = [];
const bad = (id, msg) => fail.push(`${id}: ${msg}`);
const norm = (s) => s.replace(/[\u2018\u2019]/g, "'").replace(/\s+/g, "").toLowerCase();

if (!existsSync(textPath)) { console.error(`missing saved standard text: ${textPath}`); process.exit(1); }
const rawStandard = readFileSync(textPath, "utf8");
const standard = norm(rawStandard);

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
for (const line of [SOURCE.coverLine, SOURCE.footerLine, SOURCE.pubLine]) {
  if (!line || !standard.includes(norm(line))) bad("SOURCE", `version line not in saved standard text: "${line}"`);
}

if (fail.length) {
  console.log(fail.join("\n"));
  console.log(`FAIL: ${fail.length} problem(s) across ${MODULES.length} modules`);
  process.exit(1);
}
console.log(`OK: ${MODULES.length} modules checked against ${textPath}`);
