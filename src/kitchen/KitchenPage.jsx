// "/kitchen" - Diya's food calendar: her meal photos by week, each linked to a recipe that scales to how many people
// you cook for and how hungry they are, with her taste and fusion swaps. Entries live in src/content/kitchen.json
// (placeholder:true = a labelled sample, not a real meal of hers). Nutrients per serving come from the plan builder's
// USDA/IFCT table via recipeNutrients(): never hand-typed. Health rules: no day totals, no targets, no streaks, no
// "you missed a day" - she posts when she likes and the empty days are simply empty.
import { useEffect, useMemo, useState } from "react";
import TopBar from "../ui/TopBar.jsx";
import SiteFooter from "../ui/SiteFooter.jsx";
import { PageHead } from "../ui/Fold.jsx";
import { recipes, foodTable } from "../atlas/planner/plannerData.js";
import { recipeNutrients } from "../atlas/planner/engine.js";
import K from "../content/kitchen.json";
import "./kitchen.css";

const BY_ID = Object.fromEntries(recipes.map((r) => [r.id, r]));
const SLOT = { morning: "Breakfast", midday: "Lunch", evening: "Dinner", snack: "Snack" };
const PORTIONS = [["lighter", 0.75, "Lighter"], ["usual", 1, "Usual"], ["hearty", 1.25, "Hearty"]];
const SHOW = [["protein", "Protein", "g"], ["fiber", "Fibre", "g"], ["iron", "Iron", "mg"], ["calcium", "Calcium", "mg"]];

const day = (s) => new Date(s + "T12:00:00");
function mondayOf(s) { const d = day(s); const k = (d.getDay() + 6) % 7; d.setDate(d.getDate() - k); return d.toISOString().slice(0, 10); }
function addDays(s, n) { const d = day(s); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); }
const fmt = (s, o) => day(s).toLocaleDateString(undefined, o);
const round = (x, u) => (u === "g" ? Math.round(x) : x >= 10 ? Math.round(x) : Math.round(x * 10) / 10);

function weeksOf(entries) {
  const m = new Map();
  for (const e of entries) { const w = mondayOf(e.date); if (!m.has(w)) m.set(w, []); m.get(w).push(e); }
  return [...m.entries()].sort((a, b) => b[0].localeCompare(a[0]));
}

function Recipe({ entry, onClose }) {
  const r = BY_ID[entry.recipe];
  const [people, setPeople] = useState(1);
  const [portion, setPortion] = useState("usual");
  const f = PORTIONS.find((p) => p[0] === portion)[1];
  const per = useMemo(() => (r ? recipeNutrients(r, foodTable) : null), [r]);
  useEffect(() => {
    const k = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [onClose]);
  return (
    <div className="kt-sheet" role="dialog" aria-modal="true" aria-label={r ? r.name : entry.caption} onClick={onClose}>
      <article className="kt-card" onClick={(e) => e.stopPropagation()}>
        <button className="kt-x" onClick={onClose} aria-label="Close">×</button>
        <img src={entry.photo} alt="" className="kt-hero" />
        {entry.placeholder && <p className="kt-sample">Sample entry: not a real meal of Diya's yet.</p>}
        <p className="kt-when">{fmt(entry.date, { weekday: "long", day: "numeric", month: "long" })} · {SLOT[entry.slot] || entry.slot}</p>
        <h2>{r ? r.name : entry.caption}</h2>
        <p className="kt-cap">"{entry.caption}"</p>
        {r ? (<>
          <div className="kt-scale">
            <label>Cooking for
              <span className="kt-step">
                <button onClick={() => setPeople((p) => Math.max(1, p - 1))} aria-label="Fewer people">−</button>
                <b aria-live="polite">{people}</b>
                <button onClick={() => setPeople((p) => Math.min(12, p + 1))} aria-label="More people">+</button>
              </span>
            </label>
            <div className="kt-portion" role="radiogroup" aria-label="Portion size">
              {PORTIONS.map(([id, , label]) => (
                <button key={id} role="radio" aria-checked={portion === id} className={portion === id ? "on" : ""} onClick={() => setPortion(id)}>{label}</button>
              ))}
            </div>
          </div>
          <h3>Ingredients</h3>
          <ul className="kt-ing">
            {r.ingredients.map((i, n) => <li key={n}><b>{Math.round(i.grams * people * f)} g</b> {i.as}</li>)}
          </ul>
          {per && (<>
            <h3>In one {portion === "usual" ? "" : portion + " "}serving</h3>
            <dl className="kt-nut">
              {SHOW.map(([k, label, u]) => <div key={k}><dt>{label}</dt><dd>{round((per[k] || 0) * f, u)} {u}</dd></div>)}
            </dl>
            <p className="kt-src">Worked out from USDA FoodData Central and the Indian Food Composition Tables (IFCT 2017), ingredient by ingredient.</p>
          </>)}
          <h3>Method</h3>
          <ol className="kt-steps">{r.steps.map((s, n) => <li key={n}>{s}</li>)}</ol>
          <p className="kt-meta">About {r.prepMinutes} minutes{r.keeps?.fridgeDays ? ` · keeps ${r.keeps.fridgeDays} days in the fridge` : ""}</p>
        </>) : <p>No recipe linked to this one.</p>}
        {entry.swaps?.length > 0 && (<>
          <h3>Make it yours</h3>
          <ul className="kt-swaps">{entry.swaps.map((s, n) => <li key={n}>{s}</li>)}</ul>
        </>)}
      </article>
    </div>
  );
}

export default function KitchenPage() {
  const entries = K.entries || [];
  const weeks = useMemo(() => weeksOf(entries), [entries]);
  const [open, setOpen] = useState(null);
  const [view, setView] = useState("week");
  useEffect(() => {
    const prev = document.title;
    document.title = "From Diya's kitchen · Relish";
    return () => { document.title = prev; };
  }, []);
  const samples = entries.some((e) => e.placeholder);
  return (
    <div className="rl-page kt-page">
      <TopBar here="/kitchen" />
      <PageHead icon="bowl" kicker={{ real: "From Diya's kitchen", cozy: "What Diya ate" }}
        title={{ real: "Diya's food calendar", cozy: "Peek in Diya's kitchen" }}
        lede={{ real: "What she actually cooks, week by week. Tap a photo for the recipe, scaled to your table.",
          cozy: "Real meals, real weeks. Tap any photo to cook it your way." }} />
      <main className="rl-narrow kt-main">
        {samples && <p className="kt-banner" role="note">These are sample entries while the calendar is being set up. Diya's own photos replace them.</p>}
        <div className="kt-views" role="tablist" aria-label="View">
          {[["week", "By week"], ["all", "All photos"]].map(([id, label]) => (
            <button key={id} role="tab" aria-selected={view === id} className={view === id ? "on" : ""} onClick={() => setView(id)}>{label}</button>
          ))}
        </div>
        {view === "week" ? weeks.map(([mon, list]) => (
          <section key={mon} className="kt-week" aria-label={`Week of ${fmt(mon, { day: "numeric", month: "long" })}`}>
            <h2>Week of {fmt(mon, { day: "numeric", month: "long" })}</h2>
            <div className="kt-days">
              {[0, 1, 2, 3, 4, 5, 6].map((i) => {
                const d = addDays(mon, i);
                const meals = list.filter((e) => e.date === d);
                return (
                  <div key={d} className={"kt-day" + (meals.length ? "" : " empty")}>
                    <span className="kt-dname">{fmt(d, { weekday: "short" })} <small>{fmt(d, { day: "numeric" })}</small></span>
                    {meals.map((e, n) => (
                      <button key={n} className="kt-thumb" onClick={() => setOpen(e)} aria-label={`${SLOT[e.slot] || e.slot}: ${e.caption}`}>
                        <img src={e.photo} alt="" loading="lazy" /><span>{SLOT[e.slot] || e.slot}</span>
                      </button>
                    ))}
                  </div>
                );
              })}
            </div>
          </section>
        )) : (
          <div className="kt-grid">
            {[...entries].sort((a, b) => b.date.localeCompare(a.date)).map((e, n) => (
              <button key={n} className="kt-tile" onClick={() => setOpen(e)}>
                <img src={e.photo} alt="" loading="lazy" />
                <span>{e.caption}</span>
              </button>
            ))}
          </div>
        )}
        <p className="kt-note">She posts when she likes; empty days are just days she didn't post. Nothing here is a target.</p>
      </main>
      {open && <Recipe entry={open} onClose={() => setOpen(null)} />}
      <SiteFooter />
    </div>
  );
}
