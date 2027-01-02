// "Cook with me" on a Cook step in the article's plan, without opening the "Let's go" sheet first. It cooks the dish the
// step names when one of our recipes with steps matches it; otherwise the closest recipe with steps, labelled as closest.
// The recipe comes only from data/recipes.json (through cookPick in match.js); the cook-along shows its own allergen
// and label lines, which are not changed here.
import { useMemo } from "react";
import CookAlong from "./CookAlong.jsx";
import { useGoData } from "./Recipe.jsx";
import { cookPick } from "./match.js";

/** props: step (the typed Cook step from data/steps.json), text (the sentence the reader sees). */
export default function CookHere({ step, text }) {
  const data = useGoData();
  const pick = useMemo(() => (data && !data.failed ? cookPick({ dish: (step.d || [])[0] || "", text }, data.recipes) : null), [data, step, text]);
  if (!pick) return null;
  return (
    <div className="go-cookhere">
      {pick.closest && <p className="go-closest" role="note">Closest recipe: <b>{pick.recipe.name}</b>. No recipe of ours matches this step exactly.</p>}
      <CookAlong key={pick.recipe.id} recipe={pick.recipe} />
    </div>
  );
}
