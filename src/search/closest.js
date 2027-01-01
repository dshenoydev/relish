// "Closest recipe we have" for the sitewide search. Pure: runs in the browser and in node tests (scripts/search/).
// Only the public repository recipes (src/articles/go/data/recipes.json) are searched, never the private bank or the
// git-ignored checked-card file. The matcher (src/articles/go/match.js) decides whether anything is close enough: its
// own threshold is that most of the typed dish words are in the dish's name. Below that, nothing is shown.
import { matchRecipes, words } from "../articles/go/match.js";

// The dish's own name: the part before "with" or ":" (what it is), and any name in brackets (what it is called elsewhere).
const heads = (name) => {
  const s = String(name || "");
  const br = [...s.matchAll(/\(([^)]*)\)/g)].map((m) => m[1]);
  const main = s.replace(/\([^)]*\)/g, " ").split(/\s+with\s+|:/i)[0];
  return [main, ...br].map((h) => words(h)).filter((w) => w.length);
};

/**
 * How close, in plain words. "same": the typed words are most of the dish's own name, or name its last word
 * (Indian and English dish names put the dish last: "kanda batata poha", "bajra khichdi").
 */
export function closeness(asked, recipe) {
  const q = new Set(asked);
  const same = heads(recipe.name).some((h) => {
    const hit = h.filter((w) => q.has(w)).length;
    return asked.every((w) => h.includes(w)) && (hit / h.length >= 0.5 || q.has(h[h.length - 1]));
  });
  return same
    ? { level: "same", label: "Same dish" }
    : { level: "close", label: "Close: same main words, not quite the same dish" };
}

/** closestRecipe("rajma", recipes) -> { hit, others, level, label } or null when nothing is close enough. */
export function closestRecipe(text, recipes) {
  const m = matchRecipes(text, recipes);
  if (!m.best) return null;
  const others = m.others.filter((o) => o.strength === "name").slice(0, 2);
  return { hit: m.best, others, ...closeness(m.asked, m.best.recipe) };
}
