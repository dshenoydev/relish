// Debug the finder: node scripts/articles/why.mjs "my toddler only eats white rice"
// Prints the safety group that fired (and the phrase), the lexicon topics that fired, and the top results.
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1")), "../..");
const read = (f) => fs.readFileSync(path.join(ROOT, f), "utf8");
const src = read("src/articles/recommend.js")
  .replace(/import CATALOG from "\.\/catalog\.json";/, `const CATALOG = ${read("src/articles/catalog.json")};`)
  .replace(/import LEXICON from "\.\/lexicon\.json";/, `const LEXICON = ${read("src/articles/lexicon.json")};`)
  + "\nexport const __debug = { SAFE, stemLine, readQuery, score };";
const tmp = path.join(ROOT, "node_modules", ".cache", "recommend.why.mjs");
fs.mkdirSync(path.dirname(tmp), { recursive: true });
fs.writeFileSync(tmp, src);
const { recommend, __debug } = await import(pathToFileURL(tmp).href);
for (const q of process.argv.slice(2)) {
  const r = recommend(q, { month: 10 });
  const line = ` ${__debug.stemLine(q)} `;
  const hit = (list) => list.find((p) => p && line.includes(` ${p} `));
  console.log(`\n"${q}"\n  safety: ${r.safety || "-"} ${r.safety ? `(${hit(__debug.SAFE[r.safety]) || "pattern/repaired line"})` : ""}`);
  console.log(`  topics: ${r.topics.join(", ") || "-"}`);
  console.log("  scores: " + __debug.score(q, 10).list.slice(0, 5).map((x) => `${x.a.slug} ${x.s.toFixed(1)}${x.anchor ? "" : "~"}`).join(", "));
  console.log(`  best: ${r.best?.slug || "(none)"}  more: ${r.more.map((x) => x.slug).join(", ")}  matched=${r.matched}`);
}
