// Article text -> React nodes. Dish names from RECIPE_ALIASES become <RecipeLink> (open the recipe in place); every other
// piece of text goes through the glossary (glossify), so glossary terms keep working in the same sentence.
// Only plain strings are split; the glossary and the recipe links never nest inside each other.
import { Fragment } from "react";
import { glossify } from "../glossary/glossify.jsx";
import { RECIPE_SOURCE, RECIPE_FLAGS } from "./aliases.js";
import { RecipeLink, recipeIdFor, hasRecipe } from "./RecipeLink.jsx";

const RE = new RegExp(RECIPE_SOURCE, RECIPE_FLAGS);

export function glossWithRecipes(text, opts = {}) {
  if (typeof text !== "string" || !text) return text;
  const out = [];
  let last = 0;
  RE.lastIndex = 0;
  let n = 0;
  for (let m; (m = RE.exec(text));) {
    const id = recipeIdFor(m[0]);
    if (!id || !hasRecipe(id)) continue;
    if (m.index > last) out.push(...plain(text.slice(last, m.index), opts, `${opts.key || ""}-p${n}`));
    out.push(<RecipeLink key={`r-${m.index}`} id={id}>{m[0]}</RecipeLink>);
    last = m.index + m[0].length;
    n++;
  }
  if (!out.length) return glossify(text, opts);
  if (last < text.length) out.push(...plain(text.slice(last), opts, `${opts.key || ""}-t${n}`));
  return out;
}

function plain(s, opts, key) {
  const g = glossify(s, opts);
  if (Array.isArray(g)) return g.map((x, i) => <Fragment key={`${key}-${i}`}>{x}</Fragment>);
  return [<Fragment key={key}>{g}</Fragment>];
}
