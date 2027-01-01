// Checks the "why this colour" lines (src/colour/colourLines.js, Ask B088).
// Every line must appear word for word as a string value in its named source file (the site's own data).
// Prints counts of colour foods with and without a line. Run: node scripts/colour/check-colour-lines.mjs
import { readFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const mod = await import(pathToFileURL(resolve(root, "src/colour/colourLines.js")).href);
const { COLOUR_LINES, COLOUR_FOODS } = mod;

// every string value inside a JSON document, recursively
function strings(node, out = []) {
  if (typeof node === "string") out.push(node);
  else if (Array.isArray(node)) node.forEach((n) => strings(n, out));
  else if (node && typeof node === "object") Object.values(node).forEach((v) => strings(v, out));
  return out;
}

let failures = 0;
for (const [id, entry] of Object.entries(COLOUR_LINES)) {
  const text = readFileSync(resolve(root, entry.source), "utf8");
  const values = strings(JSON.parse(text.replace(/^\uFEFF/, "")));
  const ok = values.some((v) => v.includes(entry.line));
  if (!ok) failures++;
  console.log(`${ok ? "PASS" : "FAIL"} ${id}: line found verbatim in ${entry.source}`);
}

const withLine = COLOUR_FOODS.filter((id) => COLOUR_LINES[id]);
const withoutLine = COLOUR_FOODS.filter((id) => !COLOUR_LINES[id]);
console.log(`colour foods with a line: ${withLine.length} (${withLine.join(", ") || "none"})`);
console.log(`colour foods without a line: ${withoutLine.length} (${withoutLine.join(", ") || "none"})`);

if (failures) {
  console.log(`FAILED: ${failures} line(s) not found verbatim`);
  process.exit(1);
}
console.log("all colour lines verbatim in site data");
