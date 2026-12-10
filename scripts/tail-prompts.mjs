// Print the last few session-log rows of prompts.md (and optionally the decisions log),
// so a new session doesn't read the whole ~50 KB file.
//   node scripts/tail-prompts.mjs            last 3 session rows
//   node scripts/tail-prompts.mjs 5          last 5
//   node scripts/tail-prompts.mjs --decisions   also print "## 4. Decisions log"
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const file = fileURLToPath(new URL("../prompts.md", import.meta.url));
const lines = readFileSync(file, "utf8").split(/\r?\n/);
const args = process.argv.slice(2);
const n = Number(args.find((a) => /^\d+$/.test(a)) || 3);

function section(prefix) {
  const start = lines.findIndex((l) => l.startsWith(prefix));
  if (start < 0) return [];
  let end = lines.findIndex((l, i) => i > start && l.startsWith("## "));
  if (end < 0) end = lines.length;
  return lines.slice(start, end);
}

if (args.includes("--decisions")) {
  console.log(section("## 4.").join("\n").trim() + "\n");
}

const log = section("## 6.");
const rows = log.filter((l) => l.startsWith("|"));
const [head, rule, ...body] = rows;
if (!head) {
  console.error("No session-log table found under '## 6.' in prompts.md");
  process.exit(1);
}
console.log(`prompts.md session log, last ${Math.min(n, body.length)} of ${body.length} rows:\n`);
console.log([head, rule, ...body.slice(-n)].join("\n"));
