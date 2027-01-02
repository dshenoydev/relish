// The closest recipe for some typed words, shown where the reader is: why it matched, what it contains (allergens,
// every time), what to buy, how to make it, two others to swap to, and ways to take recipe and list along.
// When nothing is close it says so and offers the nearest as "not the same dish".
import { useEffect, useMemo, useState } from "react";
import Icon from "../../ui/Icon.jsx";
import { ExportButtons } from "../Takeaway.jsx";
import ShopExport from "../../shop/ShopExport.jsx";
import { matchRecipes, recipeItems, recipeText, withSteps, ALLERGEN_LABEL } from "./match.js";
import CookAlong from "./CookAlong.jsx";

const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
let DATA = null;
const CARD_BANK = import.meta.glob("./data/cards.json");
/** Recipes and foods load once, only when a tool that needs them opens. */
export function useGoData() {
  const [d, setD] = useState(DATA);
  useEffect(() => {
    if (DATA) return undefined;
    let live = true;
    // the checked-card bank is git-ignored and exists only on a machine that built it (scripts/articles/build-cards-bank.mjs);
    // without the file the glob is empty and the match uses the repository recipes alone
    const cardLoader = CARD_BANK["./data/cards.json"];
    const cards = cardLoader ? cardLoader().then((m) => m.default.recipes).catch(() => []) : Promise.resolve([]);
    Promise.all([import("./data/recipes.json"), import("./data/foods.json"), cards])
      .then(([r, f, c]) => { DATA = { recipes: [...r.default.recipes, ...c], foods: f.default.foods }; if (live) setD(DATA); })
      .catch(() => { if (live) setD({ recipes: [], foods: [], failed: true }); });
    return () => { live = false; };
  }, []);
  return d;
}

export function Allergens({ r }) {
  return (
    <p className="go-allergens" data-allergens>
      <b>Contains</b>
      {r.contains.length
        ? r.contains.map((c) => <span key={c} className="go-alg" data-no-gloss>{ALLERGEN_LABEL[c] || c}</span>)
        : <span className="go-alg is-none" data-no-gloss>none listed in our data (not a guarantee it is free of them)</span>}
      <small>{r.source === "card" ? `From the card's own allergen note${r.allergenNote ? `: “${r.allergenNote}”` : ""}.` : "Listed from the recipe's ingredients."} Brands differ, so check your own packets.</small>
      {r.check?.length > 0 && <small className="go-check"><b>Check the label:</b> {r.check.join("; ")}.</small>}
    </p>
  );
}

/** A checked card's "amounts unverified" note (cards.json recipes only); the cook-along reuses it word for word. */
export function CardNote({ r }) {
  if (r.source !== "card") return null;
  return <p className="go-card-note" role="note"><b>Checked card.</b> Its sources were read as digests, not word for word; {r.unverified ?? "some"} amount{r.unverified === 1 ? "" : "s"} still unverified against the page.</p>;
}

function payload(r, url) {
  const text = recipeText(r, url);
  const md = [`# ${r.name}`, "", ...text.split("\n").slice(2)].join("\n");
  const html = `<h1>${esc(r.name)}</h1><p><b>Contains:</b> ${esc(r.contains.map((c) => ALLERGEN_LABEL[c] || c).join(", ") || "none of the listed allergens")}</p>${r.check?.length ? `<p><b>Check the label:</b> ${esc(r.check.join("; "))}.</p>` : ""}<h2>You need</h2><ul>${r.ing.map(([a, g, amt]) => `<li>${esc(a)}${g ? ` (${g} g)` : amt ? ` (${esc(amt)})` : ""}</li>`).join("")}</ul><h2>Method</h2><ol>${r.steps.map((s) => `<li>${esc(s)}</li>`).join("")}</ol>`;
  const printHtml = `<!doctype html><html><head><meta charset="utf-8"><title>${esc(r.name)}</title><style>body{font:17px/1.55 Georgia,serif;color:#1a1a17;max-width:640px;margin:36px auto;padding:0 20px}h1{font-weight:400;font-size:34px;margin:0 0 8px}h2{font:700 15px/1.3 system-ui;margin:22px 0 6px}li{padding:3px 0}small{color:#666}</style></head><body>${html}<p><small>From Relish${url ? ` · ${esc(url)}` : ""}</small></p></body></html>`;
  return { title: r.name, text, markdown: md, html, printHtml, slug: `relish-${r.id}` };
}

export function RecipeCard({ hit, url, onSwap, others = [], label }) {
  const r = hit.recipe;
  return (
    <article className={`go-recipe${hit.strength === "name" ? "" : " is-weak"}`}>
      <header>
        <p className="go-kicker">{label || (hit.strength === "name" ? "Closest recipe we have" : "Not the same dish, but near")}</p>
        <CardNote r={r} />
        <h4>{r.name}</h4>
        <p className="go-recipe-meta">{r.minutes ? <><Icon name="clock" size={14} /> about {r.minutes} min</> : null}{r.diet ? <span>{r.diet.replace(/-/g, " ")}</span> : null}</p>
      </header>
      <p className="go-why"><Icon name="search" size={14} /> {hit.why}</p>
      <Allergens r={r} />
      <CookAlong key={r.id} recipe={r} />
      <details className="go-fold"><summary>What you need ({r.ing.length})</summary>
        <ul className="go-ing">{r.ing.map(([a, g, amt], n) => <li key={n}><span data-no-gloss>{a}</span>{g ? <span> {g} g</span> : amt ? <span> ({amt})</span> : null}</li>)}</ul>
      </details>
      <details className="go-fold"><summary>How to make it ({r.steps.length} steps)</summary>
        <ol className="go-method">{r.steps.map((s, i) => <li key={i}>{s}</li>)}</ol>
        {r.keeps && <p className="go-fine">{r.keeps}</p>}
      </details>
      <details className="go-fold"><summary>Take the recipe and the list with you</summary>
        <ExportButtons ids={["share", "copy", "notes", "notion", "print", "md"]} getPayload={() => payload(r, url)} labels={{ copy: "Copy recipe and list", share: "Share…" }} first={3} />
        <p className="go-sub">Shopping list for this recipe</p>
        <ShopExport items={recipeItems(r)} title={`Relish list: ${r.name}`} check={r.check} quiet />
      </details>
      {others.length > 0 && (
        <div className="go-others"><p className="go-sub">Or one of these</p>
          {others.map((o) => <button key={o.recipe.id} type="button" className="go-other" onClick={() => onSwap(o)}><span>{o.recipe.name}</span><small>{o.recipe.contains.length ? `Contains ${o.recipe.contains.map((c) => ALLERGEN_LABEL[c] || c).join(", ")}` : "None listed in our data"}</small></button>)}
        </div>
      )}
    </article>
  );
}

/** props: text (the typed words that name a dish), url, closestTo (a Cook step's own sentence: when no recipe matches
 *  `text`, the closest recipe with steps from these words is shown, labelled "Closest recipe"). */
export default function RecipeMatch({ text, url, onPick, closestTo }) {
  const data = useGoData();
  const pool = useMemo(() => (data?.recipes ? withSteps(data.recipes) : []), [data]);
  const found = useMemo(() => (data && text ? matchRecipes(text, pool) : null), [data, text, pool]);
  const near = useMemo(() => (data && closestTo && !found?.best ? matchRecipes(closestTo, pool, { want: 3 }) : null), [data, closestTo, pool, found]);
  const [picked, setPicked] = useState(null);
  useEffect(() => { setPicked(null); }, [text]);
  if (!text) return null;
  if (data?.failed) return <p className="go-fine" role="status">The recipe cards could not load. Check the connection and open the step again.</p>;
  if (!data || !found) return <p className="go-fine">Looking through the recipes…</p>;
  const all = [found.best, ...found.others].filter(Boolean);
  const cur = picked || found.best || null;
  const swap = (o) => { setPicked(o); onPick?.(o.recipe); };
  if (!cur && near && (near.best || near.others.length)) {
    // the step names no recipe we have: the closest one that has steps, labelled as closest (never a made-up dish)
    const c = near.best || near.others[0];
    const more = [near.best, ...near.others].filter((o) => o && o.recipe.id !== c.recipe.id).slice(0, 2);
    return <RecipeCard hit={c} url={url} label="Closest recipe" onSwap={swap} others={more} />;
  }
  if (found.none && !cur) return <p className="go-nomatch" role="status"><b>No recipe of ours matches “{text}”.</b> Your note is saved as you wrote it.</p>;
  if (!cur) return (
    <div className="go-nomatch" role="status">
      <p><b>No close match for “{text}” yet.</b> The nearest we have:</p>
      <div className="go-others">{found.others.map((o) => <button key={o.recipe.id} type="button" className="go-other" onClick={() => swap(o)}><span>{o.recipe.name}</span><small>{o.why}</small></button>)}</div>
    </div>
  );
  return <RecipeCard hit={cur} url={url} onSwap={swap} others={all.filter((o) => o.recipe.id !== cur.recipe.id).slice(0, 2)} />;
}
