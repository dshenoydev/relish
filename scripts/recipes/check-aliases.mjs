// Checks the recipe aliases against every article body and against the recipe bank itself.
// Usage: node scripts/recipes/check-aliases.mjs
// Prints, per phrase, how many articles and how many text hits it links; fails (exit 1) if a bank recipe has no alias,
// an alias points at a missing recipe, or a recipe file is missing a name, steps or ingredients.
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { RECIPE_ALIASES, RECIPE_SOURCE, RECIPE_FLAGS } from "../../src/recipes/aliases.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const bankDir = join(root, "src", "recipes", "bank");
const contentDir = join(root, "src", "articles", "content");
let failed = 0;
const fail = (m) => { failed++; console.log("FAIL", m); };

const bank = new Map();
for (const f of readdirSync(bankDir).filter((x) => x.endsWith(".json"))) {
  const r = JSON.parse(readFileSync(join(bankDir, f), "utf8"));
  bank.set(r.id, r);
  if (!r.name || !Array.isArray(r.steps) || !r.steps.length || !Array.isArray(r.ingredients) || !r.ingredients.length)
    fail(`${r.id}: missing name, steps or ingredients`);
  if (!existsSync(join(root, "public", "recipes", "thumbs", `${r.id}.webp`))) fail(`${r.id}: no thumbnail webp`);
}
for (const [id] of RECIPE_ALIASES) if (!bank.has(id)) fail(`alias points at missing recipe ${id}`);
for (const id of bank.keys()) if (!RECIPE_ALIASES.some(([x]) => x === id)) fail(`recipe ${id} has no alias`);

const re = new RegExp(RECIPE_SOURCE, RECIPE_FLAGS);
const strings = (v, out = []) => {
  if (typeof v === "string") out.push(v);
  else if (Array.isArray(v)) v.forEach((x) => strings(x, out));
  else if (v && typeof v === "object") Object.values(v).forEach((x) => strings(x, out));
  return out;
};
const perPhrase = new Map();
const articlesFor = new Map();
let articlesWithAny = 0;
for (const f of readdirSync(contentDir).filter((x) => x.endsWith(".json"))) {
  const slug = f.slice(0, -5);
  const a = JSON.parse(readFileSync(join(contentDir, f), "utf8"));
  let any = false;
  for (const s of strings(a)) {
    for (const m of s.matchAll(re)) {
      any = true;
      const k = m[0].toLowerCase();
      perPhrase.set(k, (perPhrase.get(k) || 0) + 1);
      if (!articlesFor.has(k)) articlesFor.set(k, new Set());
      articlesFor.get(k).add(slug);
    }
  }
  if (any) articlesWithAny++;
}
console.log(`articles linking at least one recipe: ${articlesWithAny}`);
for (const [k, n] of [...perPhrase].sort((a, b) => b[1] - a[1])) {
  console.log(`  ${String(n).padStart(3)} hits  ${String(articlesFor.get(k).size).padStart(2)} articles  "${k}"  -> ${[...articlesFor.get(k)].slice(0, 4).join(", ")}`);
}
console.log(failed ? `${failed} problem(s)` : "ok: aliases match the bank; every recipe has an alias, steps, ingredients and a thumbnail");
process.exit(failed ? 1 : 0);
