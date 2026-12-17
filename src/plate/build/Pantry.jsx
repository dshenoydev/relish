import { useEffect, useMemo, useState } from "react";
import { W } from "../../ui/world.jsx";
import { browsePantry } from "./world.js";
import { defaultAmount, describe, itemEnergy } from "./lib.js";
import coverage from "../../../scripts/plate/pantry-coverage.json";
import "./pantry.css";

// Browse every food by cuisine and diet (docs/plate-builder.md "The pantry"). Opens on demand; the tables load with it.
const DIETS = [["", "Everything"], ["l", "Vegetarian"], ["v", "Vegan"]];
const PAGE = 24;
const n0 = (x) => Math.round(x).toLocaleString("en-US");

export default function Pantry({ onPick, onClose, Icon, FoodIcon }) {
  const [shelf, setShelf] = useState("southasia");
  const [diet, setDiet] = useState("");
  const [q, setQ] = useState("");
  const [shown, setShown] = useState(PAGE);
  const [state, setState] = useState({ list: null, total: 0, error: false });
  const [last, setLast] = useState("");
  useEffect(() => {
    let live = true;
    const tm = setTimeout(() => browsePantry({ shelf: q.trim().length > 1 ? "" : shelf, diet, q, limit: shown })
      .then((r) => { if (live) setState({ ...r, error: false }); }, () => { if (live) setState({ list: [], total: 0, error: true }); }), q ? 180 : 0);
    return () => { live = false; clearTimeout(tm); };
  }, [shelf, diet, q, shown]);
  const reset = (fn) => (v) => { fn(v); setShown(PAGE); };
  const pickShelf = reset(setShelf), pickDiet = reset(setDiet), type = reset(setQ);
  const label = useMemo(() => coverage.rows.find((r) => r.id === shelf)?.label, [shelf]);
  const searching = q.trim().length > 1;
  return (
    <section className="pn" aria-label="Browse foods" onKeyDown={(e) => { if (e.key === "Escape") onClose(); }}>
      <div className="pn-top">
        <h3 className="pn-h"><W real="Browse the pantry" cozy="Raid the pantry" /></h3>
        <button type="button" className="pn-close" onClick={onClose} aria-label="Close the pantry"><Icon name="close" size={20} /></button>
      </div>
      <input className="pn-q" type="search" value={q} onChange={(e) => type(e.target.value)} aria-label="Search every food" placeholder={`Search all ${n0(coverage.total)} foods`} />
      <div className="pn-diet" role="group" aria-label="Diet">
        {DIETS.map(([id, t]) => <button key={id} type="button" aria-pressed={diet === id} onClick={() => pickDiet(id)}>{t}</button>)}
      </div>
      <div className="pn-shelves" role="group" aria-label="Cuisine">
        {coverage.rows.map((r) => <button key={r.id} type="button" aria-pressed={!searching && shelf === r.id} onClick={() => { pickShelf(r.id); setQ(""); }}>{r.label}</button>)}
      </div>
      <p className="pn-count" aria-live="polite">
        {last ? <><b>{last}</b> is on your plate. </> : null}
        {!state.list ? "Opening the pantry…" : state.error ? "The food list didn't load. Check your connection, then close and reopen this."
          : state.total ? `${n0(state.total)} ${searching ? `for “${q.trim()}”` : `in ${label}`}` : searching ? `Nothing for “${q.trim()}”${diet ? " with this diet filter. Try Everything." : ". Try a simpler name."}` : "Nothing here with this diet filter."}
      </p>
      {state.list?.length > 0 && (
        <ul className="pn-list">
          {state.list.map(({ f, d }) => {
            const a = defaultAmount(f);
            return (
              <li key={f.k}>
                <button type="button" className="pn-food" onClick={(e) => { onPick(f.k, e.currentTarget); setLast(f.name); }} aria-label={`Add ${f.name}, ${describe(f, a)}`}>
                  <FoodIcon k={f.k} size={34} />
                  <span className="pn-name">{f.name}<small>{describe(f, a)}, {n0(itemEnergy({ k: f.k, ...a }))} kcal{d === "v" ? ", vegan" : d === "l" ? ", vegetarian" : ""}{f.k.startsWith("rel:") ? ", our estimate" : ""}</small></span>
                  <span className="pn-add" aria-hidden="true">+</span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
      {state.list && state.total > state.list.length && <button type="button" className="rl-btn is-ghost" onClick={() => setShown((s) => s + 48)}>Show more</button>}
      <details className="pn-about">
        <summary>Where these foods come from</summary>
        <p>{n0(coverage.total)} foods. {n0(coverage.fndds)} from the USDA survey table (FNDDS 2021–2023), {n0(coverage.sr)} from USDA SR Legacy, {n0(coverage.ifct)} from the Indian Food Composition Tables 2017, {coverage.core} everyday basics from USDA, and {coverage.dishes} dishes no table lists.</p>
        <p>Those {coverage.dishes} dishes are our estimate: we took a usual recipe in grams and added up each ingredient's published numbers. Put one on the plate and split it to see the ingredients.</p>
        <p>We only mark a food vegan or vegetarian when its ingredients can be checked. Bread, sauces and packaged food often can't be, so a missing mark means “check the label”. Some cheese is made with animal rennet. If a table has no number for a nutrient, we say it's missing and never count it as zero.</p>
        <div className="pn-scroll">
          <table>
            <thead><tr><th scope="col">Cuisine</th><th scope="col">Foods</th><th scope="col">Vegan</th><th scope="col">Vegetarian</th><th scope="col">Meat or fish</th><th scope="col">Not marked</th></tr></thead>
            <tbody>{coverage.rows.map((r) => <tr key={r.id}><th scope="row">{r.label}</th><td>{r.foods}</td><td>{r.vegan}</td><td>{r.vegetarian}</td><td>{r.meatOrFish}</td><td>{r.notMarked}</td></tr>)}</tbody>
          </table>
        </div>
        <p>A food can sit in more than one cuisine, and near-identical versions are counted once.</p>
      </details>
    </section>
  );
}
