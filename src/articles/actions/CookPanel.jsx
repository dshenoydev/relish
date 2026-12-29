// Cooking one action in place: the grocery list and the recipe from the site's own recipe set (never a second copy),
// scaled to the pot the reader wants, with allergens, the no-pressure-cooker way and what keeps.
import { useState } from "react";
import { RecipeCard, useGoData } from "../go/Recipe.jsx";
import SourceButton from "../../sources/SourceButton.jsx";

const POTS = [1, 4, 6];
const RAW_BEAN = /rajma|kidney bean/i;
const PRESSURE = /pressure|whistle/i;
const FDA = { title: "Bad Bug Book, 2nd edition: Phytohaemagglutinin (U.S. Food and Drug Administration)", url: "https://www.fda.gov/media/83271/download" };

export default function CookPanel({ id, url }) {
  const data = useGoData();
  const [n, setN] = useState(4);
  const [picked, setPicked] = useState(null);
  if (!data) return <p className="act-panel act-note">Opening the recipe…</p>;
  const all = [].concat(id).map((k) => data.recipes.find((x) => x.id === k)).filter(Boolean);
  const r = all.find((x) => x.id === picked) || all[0];
  if (!r) return <p className="act-panel act-note" role="status">The recipe could not load. Check the connection and try again.</p>;
  // counts written inside an ingredient's name, "eggs (2)" or "(20 g in the dough)", scale with the grams
  const scaleName = (a) => a.replace(/\([^)]*\)/g, (p) => p.replace(/\d+(\.\d+)?/g, (d) => Math.round(d * n * 10) / 10));
  const scaled = { ...r, serves: n, ing: r.ing.map(([a, g, amt]) => [scaleName(a), g ? Math.round(g * n * 10) / 10 : g, amt && n > 1 ? `${amt}, times ${n}` : amt]) };
  const pressure = r.steps.some((s) => PRESSURE.test(s));
  const rajma = r.ing.some(([a]) => RAW_BEAN.test(a) && !/canned|tinned/i.test(a));
  return (
    <div className="act-panel act-cook">
      {all.length > 1 && (
        <div className="act-row" role="group" aria-label="Which dish?">
          {all.map((x) => <button key={x.id} type="button" className="act-btn" aria-pressed={x.id === r.id} onClick={() => setPicked(x.id)}>{x.name}</button>)}
        </div>
      )}
      <div className="act-row" role="group" aria-label="How many servings?">
        <span className="act-day">Servings</span>
        {POTS.map((p) => <button key={p} type="button" className="act-btn" aria-pressed={p === n} onClick={() => setN(p)}>{p}</button>)}
      </div>
      {rajma && <p className="act-warn" role="note"><b>Dried kidney beans: soak at least 5 hours, pour that water away, then boil in fresh water for at least 30 minutes.</b> Undercooked, they can cause severe vomiting and diarrhoea. Never cook them in a slow cooker. <SourceButton src={FDA} n={1} rest="" /></p>}
      {pressure && <p className="act-alt"><b>No pressure cooker?</b> Simmer the {rajma ? "soaked beans, after the hard boil," : "pulses (soaked first if the method says so)"} in a covered pot until they mash easily. Whole beans can take well over an hour; split dal is quicker. Add water as needed.</p>}
      <RecipeCard hit={{ recipe: scaled, strength: "name", why: n > 1 ? `Amounts are for ${n} servings. Use a bigger pot and allow more time.` : "Amounts are for 1 serving." }} url={url} />
    </div>
  );
}
