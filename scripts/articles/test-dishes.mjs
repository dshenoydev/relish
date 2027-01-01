#!/usr/bin/env node
// Dish names in article text -> recipe cards (src/articles/dishes.js). Checks: whole words only, first mention per
// section only, never inside a link or [[term|…]] marker or a blocked (already linked) range, every key maps to a
// recipe with ingredients and steps, no key is also a glossary word (the glossary underline keeps those words).
// Prints how many articles and dishes get at least one link.   node scripts/articles/test-dishes.mjs
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildDishIndex, findDishes, splitDishes, dishWinId, dishOfWin, isDishWin } from "../../src/articles/dishes.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const read = (p) => JSON.parse(fs.readFileSync(path.join(ROOT, p), "utf8"));
const recipes = read("src/articles/go/data/recipes.json").recipes;
// the glossary's word forms (what the article page loads before building the index); those names stay glossary words
const termsFile = path.join(ROOT, "public/terms/index.json");
const forms = fs.existsSync(termsFile) ? JSON.parse(fs.readFileSync(termsFile, "utf8")).entries.flatMap((e) => e.forms || []) : [];
if (!forms.length) console.log("note: public/terms/index.json missing; glossary checks use no words");
const all = buildDishIndex(recipes);
const ix = buildDishIndex(recipes, { exclude: forms });
let fails = 0;
const ok = (cond, msg) => { if (!cond) { fails++; console.error("FAIL", msg); } };
const find = (t, o) => findDishes(t, ix, o).map((h) => h.text);

// a phrase that is a key, taken from the data (never typed here)
const key = (id) => ix.keys.find((k) => k.id === id)?.phrase;
// the unfiltered index for the matcher's own rules; the article index (ix) for reach
const k2 = (id) => all.keys.find((k) => k.id === id)?.phrase;
const rajma = k2("rajma-chawal"), idli = all.keys.find((k) => k.phrase === "idli")?.phrase;
ok(rajma && idli, "expected keys for rajma-chawal and the idli recipe's head");
const findAll = (t, o) => findDishes(t, all, o).map((h) => h.text);

// whole words only, case-insensitive
ok(findAll(`We had ${rajma.toUpperCase()} tonight.`).length === 1, "case-insensitive match");
ok(findAll(`${idli}s and ${idli}-batter and x${idli}`).length === 0, "no match inside a longer word or hyphenated word");
ok(findAll(`Soft ${idli}, then more.`).length === 1, "whole word match followed by punctuation");
// first mention per section only (same Map = same section), and a re-render of the same place still links
const first = new Map();
ok(findDishes(`${rajma} first`, all, { first, where: "s0.0" }).length === 1, "first mention links");
ok(findDishes(`then ${rajma} again`, all, { first, where: "s0.1" }).length === 0, "second mention in the section does not");
ok(findDishes(`${rajma} first`, all, { first, where: "s0.0" }).length === 1, "re-render of the first place still links");
ok(findDishes(`${rajma} in a new section`, all, { first: new Map(), where: "s1.0" }).length === 1, "new section links again");
ok(findAll(`${rajma} and ${rajma}`).length === 1, "two mentions in one sentence link once");
// never inside an existing link, term marker, tag or blocked range
ok(findAll(`see [${rajma}](https://example.org) here`).length === 0, "not inside a markdown link");
ok(findAll(`a [[${idli}|${idli}]] here`).length === 0, "not inside a [[term|…]] marker");
ok(findAll(`<a href="x">${idli}</a>`).length === 1 && findAll(`<img alt="${idli}">`).length === 0, "not inside a tag; text between tags is plain text");
const t = `eat ${idli} now`;
ok(findDishes(t, all, { blocked: [[4, 4 + idli.length]] }).length === 0, "not inside a range the recipe bank links");
// split keeps every character in order
const txt = `Try ${rajma} or ${idli}.`;
const parts = splitDishes(txt, findDishes(txt, all));
ok(parts.map((p) => (typeof p === "string" ? p : p.text)).join("") === txt && parts.filter((p) => typeof p !== "string").length === 2, "split keeps the text");
// window ids
ok(isDishWin(dishWinId("rajma-chawal")) && dishOfWin(dishWinId("rajma-chawal")) === "rajma-chawal" && !isDishWin("in-anda-bhurji-b13"), "window ids");

// every key maps to a recipe with ingredients and steps
for (const k of ix.keys) {
  const r = ix.byId.get(k.id);
  ok(r && r.ing?.length && r.steps?.length && r.name, `key "${k.phrase}" -> ${k.id} has a full recipe`);
}
// no linked name is also a glossary word, and the filter only removed glossary words
const fset = new Set(forms.map((f) => f.toLowerCase().replace(/[\s-]+/g, " ")));
ok(!ix.keys.some((k) => fset.has(k.phrase.replace(/[\s-]+/g, " "))), "a dish name that is a glossary word is skipped");
ok(all.keys.filter((k) => !ix.keys.some((x) => x.phrase === k.phrase)).every((k) => fset.has(k.phrase.replace(/[\s-]+/g, " "))), "only glossary words were filtered");
const kept = all.keys.filter((k) => !ix.keys.some((x) => x.phrase === k.phrase)).map((k) => k.phrase);
console.log(`left to the glossary (${kept.length}): ${kept.join(", ")}`);

// reach over every article (section step text + arc paragraphs, original words), one Map per section
const dir = path.join(ROOT, "src/articles/content");
let arts = 0, links = 0;
const dishes = new Map();
for (const f of fs.readdirSync(dir).filter((x) => x.endsWith(".json"))) {
  const a = JSON.parse(fs.readFileSync(path.join(dir, f), "utf8"));
  const blocks = [
    ...(a.sections || []).map((s, i) => [`s${i}`, (s.steps || []).map((st) => st.text || "")]),
    ...["proof", "why", "women"].map((k) => [`arc-${k}`, [a.arc?.[k]?.text || ""]]),
  ];
  let n = 0;
  for (const [sec, texts] of blocks) {
    const first = new Map();
    texts.forEach((tx, j) => { for (const h of findDishes(tx, ix, { first, where: `${sec}.${j}` })) { n++; dishes.set(h.id, (dishes.get(h.id) || 0) + 1); } });
  }
  if (n) arts++;
  links += n;
}
console.log(`dish index: ${ix.keys.length} names for ${new Set(ix.keys.map((k) => k.id)).size} of ${recipes.length} recipes`);
console.log(`articles with at least one dish link: ${arts}; links: ${links}; dishes linked: ${dishes.size}`);
console.log([...dishes].sort((x, y) => y[1] - x[1]).map(([id, c]) => `${id} ${c}`).join(", "));
if (fails) { console.error(`${fails} failed`); process.exit(1); }
console.log("test-dishes: all passed");
