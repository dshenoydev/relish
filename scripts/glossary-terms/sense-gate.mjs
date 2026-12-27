#!/usr/bin/env node
// Fails the build when a common English word opens a card and nobody has judged that this card is the meaning a
// reader expects. To pass: add a row to senses/*.tsv (see senses.mjs). Run after build-store.mjs.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { readSenses, ruleOf } from "./senses.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const { entries, moved = {} } = JSON.parse(fs.readFileSync(path.join(HERE, "../../public/terms/index.json"), "utf8"));
const common = new Set(fs.readFileSync(path.join(HERE, "common-words.txt"), "utf8").split(/\s+/).map((x) => x.toLowerCase()));
const rows = readSenses(path.join(HERE, "senses"));
rows.forEach((r) => ruleOf(r.decision)); // a typo in a decision fails here
const judged = new Set(rows.map((r) => `${r.word}\t${moved[r.id] || r.id}`));
const singular = (w) => [w, w.replace(/s$/, ""), w.replace(/es$/, ""), w.replace(/ies$/, "y")];

const bad = [];
for (const e of entries) for (const f of e.forms) {
  const w = f.toLowerCase();
  if (/[^\p{L}\p{N}]/u.test(w) || !singular(w).some((x) => common.has(x))) continue;
  if (!judged.has(`${w}\t${e.id}`)) bad.push(`${w}\t${e.id}`);
}
if (bad.length) {
  console.error(`sense-gate: ${bad.length} common word(s) open a card with no judged sense. Add a row for each to scripts/glossary-terms/senses/:`);
  console.error(bad.slice(0, 60).join("\n"));
  process.exit(1);
}
console.log(`sense-gate: ok (${judged.size} judged word/card pairs)`);
