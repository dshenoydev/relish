// The sitewide search index, loaded the first time the search opens (its own chunk). Everything is on this device:
// article titles, dek lines and kinds (recommend.search), glossary terms, nutrient pages and food pages. No service.
import { search as searchArticles, KIND_LABEL } from "../articles/recommend.js";
import { ENTRIES } from "../glossary/data.js";
import nutrients from "../nutrients/data/index.json";
import { canSee } from "../nutrients/lib.js";
// the public recipes only (never src/recipes/bank or the git-ignored cards.json): "Closest recipe we have"
import recipeData from "../articles/go/data/recipes.json";
import { closestRecipe } from "./closest.js";

const FOODS = ["egg", "wheat", "apple", "orange", "potato", "rice", "avocado"].map((id) => ({ id, name: id[0].toUpperCase() + id.slice(1) }));
const norm = (s) => String(s || "").toLowerCase();
// 3 = exact, 2 = starts with, 1 = contains; 0 = no match
const rank = (hay, q) => (hay === q ? 3 : hay.startsWith(q) ? 2 : hay.includes(q) ? 1 : 0);

export function find(raw) {
  const q = norm(raw).trim();
  if (q.length < 2) return null;
  const tier = (a) => (norm(a.title).includes(q) ? 0 : norm(a.slug).replace(/-/g, " ").includes(q) ? 1 : 2);
  const articles = searchArticles(q).map((a, i) => ({ a, i })).sort((x, y) => tier(x.a) - tier(y.a) || x.i - y.i).map((x) => x.a).slice(0, 40);
  const terms = ENTRIES.map((e) => {
    const forms = [e.term, ...(e.aliases || [])].map(norm);
    const s = Math.max(...forms.map((f) => rank(f, q)), q.length >= 4 && norm(e.short).includes(q) ? 0.5 : 0);
    return { e, s };
  }).filter((x) => x.s > 0).sort((a, b) => b.s - a.s || a.e.term.length - b.e.term.length).slice(0, 12).map((x) => x.e);
  const nuts = nutrients.nutrients.map((n) => ({ n, s: Math.max(rank(norm(n.name), q), rank(norm(n.symbol), q), rank(norm(n.line?.real), q) ? 0.5 : 0) }))
    .filter((x) => x.s > 0 && canSee(x.n.id)).sort((a, b) => b.s - a.s).slice(0, 8).map((x) => x.n);
  const foods = FOODS.filter((f) => f.name.toLowerCase().includes(q));
  const recipe = q.length >= 3 ? closestRecipe(q, recipeData.recipes) : null;
  return { articles, terms, nuts, foods, recipe, kind: KIND_LABEL };
}
