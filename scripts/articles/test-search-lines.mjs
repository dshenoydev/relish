// Every rotating search-box line must lead somewhere: an article, or a help card.
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL, fileURLToPath } from "node:url";
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const read = (f) => fs.readFileSync(path.join(ROOT, f), "utf8");
const src = read("src/articles/recommend.js")
  .replace(/import CATALOG from "\.\/catalog\.json";/, () => `const CATALOG = ${read("src/articles/catalog.json")};`)
  .replace(/import LEXICON from "\.\/lexicon\.json";/, () => `const LEXICON = ${read("src/articles/lexicon.json")};`);
const tmp = path.join(ROOT, "src/articles/.recommend-lines.tmp.mjs");
fs.writeFileSync(tmp, src);
let empty = 0;
try {
  const { recommend } = await import(pathToFileURL(tmp).href);
  for (const { t } of JSON.parse(read("src/content/searchLines.json")).lines) {
    const r = recommend(t);
    const hit = r.safety ? `help card: ${r.safety}` : r.best?.slug;
    if (!hit) empty++;
    console.log(hit ? "ok   " : "NONE ", t, "->", hit || (r.near ? "close matches only" : "nothing"));
  }
} finally { fs.rmSync(tmp, { force: true }); }
console.log(empty, "lines with no best result");
process.exit(empty ? 1 : 0);
