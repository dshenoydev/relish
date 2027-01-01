// The recipe card for "Closest recipe we have", opened in place inside the search panel. Its own chunk: the card,
// cook-along and export buttons load only when a reader opens a recipe. Reuses RecipeCard as it is, so allergens,
// the method and "Take the recipe and the list with you" are the same as everywhere else.
import { useState } from "react";
import { RecipeCard } from "../articles/go/Recipe.jsx";
import "../articles/go/go.css";

export default function RecipeHit({ hit, others = [] }) {
  const [cur, setCur] = useState(hit);
  const url = typeof window !== "undefined" ? window.location.href : "";
  const rest = [hit, ...others].filter((o) => o.recipe.id !== cur.recipe.id).slice(0, 2);
  return <div className="ss-recipe"><RecipeCard hit={cur} url={url} onSwap={setCur} others={rest} /></div>;
}
