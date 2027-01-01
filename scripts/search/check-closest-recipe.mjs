// Ask B118: a dish typed in the sitewide search gives the closest public recipe, or none.
// Run: node scripts/search/check-closest-recipe.mjs
import fs from "node:fs";
import { closestRecipe } from "../../src/search/closest.js";

const R = JSON.parse(fs.readFileSync(new URL("../../src/articles/go/data/recipes.json", import.meta.url), "utf8")).recipes;
// [typed, expected recipe name must include (or null for none), expected level]
const CASES = [
  ["rajma", "Rajma chawal", "same"],
  ["dal", "dal", "close"],
  ["khichdi", "khichdi", "same"],
  ["egg curry", "egg and potato curry", "same"],
  ["pasta", "Pasta con le sarde", "close"],
  ["palak paneer", "Palak paneer", "same"],
  ["chole", "Chole", "same"],
  ["poha", "poha", "same"],
  ["egg bhurji", "Egg bhurji", "same"],
  ["chicken curry", "chicken curry", "same"],
  ["sambar", "Idli", "close"],
  ["dal makhani", null],
  ["biryani", null],
  ["fish curry", null],
  ["qwzx", null],
  ["blorf zibble", null],
  ["asdfgh", null],
  ["iron", null],
];
let bad = 0;
for (const [q, want, level] of CASES) {
  const r = closestRecipe(q, R);
  const got = r ? `${r.hit.recipe.name} [${r.label}]` : "none";
  const ok = want === null ? !r : !!r && r.hit.recipe.name.toLowerCase().includes(want.toLowerCase()) && r.level === level;
  if (!ok) bad++;
  console.log(`${ok ? "ok  " : "FAIL"} ${q.padEnd(14)} -> ${got}`);
}
// the search must read only the public recipes file
const src = fs.readFileSync(new URL("../../src/search/index.js", import.meta.url), "utf8") + fs.readFileSync(new URL("../../src/search/RecipeHit.jsx", import.meta.url), "utf8");
const imports = src.split("\n").filter((l) => /^\s*import\b/.test(l)).join("\n");
const priv = /recipes\/bank|cards\.json|useGoData/.test(imports) || !/go\/data\/recipes\.json/.test(imports);
if (priv) { bad++; console.log("FAIL search code touches the private bank, the card file or useGoData"); } else console.log("ok   search reads only src/articles/go/data/recipes.json");
console.log(bad ? `${bad} failed` : `all ${CASES.length + 1} checks passed`);
process.exit(bad ? 1 : 0);
