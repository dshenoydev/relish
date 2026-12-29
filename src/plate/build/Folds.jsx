// The plate builder's folds (docs/plate-builder.md): nutrition, recipe, shopping list, saved plates, sources.
// Shared by the single plate (BuildPage) and the rotation planner.
import { useState } from "react";
import { Link } from "react-router-dom";
import { FOODS, NUTRIENTS, SOURCE, ATWATER, food, totals, itemEnergy, gramsOf, describe, niceGrams } from "./lib.js";
import { FoodIcon } from "./Workbench.jsx";
import ShopExport from "../../shop/ShopExport.jsx";
import { ExportButtons } from "../../articles/Takeaway.jsx";
import "../../articles/reader.css";
import { storeOf } from "../../articles/go/match.js";
import { labelChecks, checkLine } from "../../lib/labelCheck.js";

const fmt = (x, d = 0) => (Number.isFinite(x) ? x.toLocaleString(undefined, { maximumFractionDigits: d, minimumFractionDigits: 0 }) : "—");

export function Nutrition({ plate, t, showEnergy }) {
  if (!plate.items.length) return <p className="bp-note">Nothing on the plate yet.</p>;
  const rows = Object.entries(NUTRIENTS).filter(([k]) => showEnergy || k !== "energy");
  const byFood = plate.items.filter((it) => food(it.k)).map((it) => ({ it, f: food(it.k), g: gramsOf(food(it.k), it.q, it.unit), e: itemEnergy(it) })).sort((a, b) => b.e - a.e);
  const max = Math.max(...byFood.map((x) => x.e), 1);
  return (
    <div className="bp-nut">
      <table className="bp-table">
        <caption className="rl-sr">Nutrients on this plate</caption>
        <tbody>
          {rows.map(([k, n]) => (
            <tr key={k}>
              <th scope="row">{n.label}</th>
              <td>{fmt(t[k], t[k] < 10 ? 1 : 0)} {n.unit}{!t.known[k] && <span className="bp-unk" title="No published number for at least one food on the plate"> *</span>}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {rows.some(([k]) => !t.known[k]) && <p className="bp-note">* The food table has no number for this nutrient in at least one food here, so the real amount may be higher.</p>}
      {showEnergy && (
        <>
          <h3 className="bp-h3">Where the energy comes from</h3>
          <ul className="bp-bars">
            {byFood.map(({ it, f, g, e }) => (
              <li key={it.id}>
                <span className="bp-bar-l">{f.name} <small>{describe(f, it)}, {fmt(g)} g</small></span>
                <span className="bp-bar"><i style={{ width: `${(e / max) * 100}%` }} /></span>
                <span className="bp-bar-v">{fmt(e)} kcal</span>
              </li>
            ))}
          </ul>
        </>
      )}
      <p className="bp-note">The ring splits energy into carbs, protein and fat with the general factors of 4, 4 and 9 kcal per gram
        (<a href={ATWATER.ref.url} target="_blank" rel="noreferrer">FAO 2003</a>); the kcal total is USDA's own figure for each food.</p>
    </div>
  );
}

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

const recipeCheck = (rec) => checkLine(labelChecks([...rec.ingredients.map((x) => x.name), ...rec.steps]));

// The written-out recipe as something to take away. No `items`: a notes app gets the whole recipe, not only names.
function recipePayload(rec, serves, name) {
  const title = `${name}: recipe for ${serves} ${serves === 1 ? "plate" : "plates"}`;
  const need = rec.ingredients.map((x) => `${x.amount} ${x.name.toLowerCase()} (${niceGrams(x.grams)})`);
  const check = recipeCheck(rec);
  const text = [title, "", ...(check ? [check, ""] : []), "You need:", ...need.map((x) => `- [ ] ${x}`), "", "Method:", ...rec.steps.map((s, i) => `${i + 1}. ${s}`)].join("\n");
  const html = `<h1>${esc(title)}</h1>${check ? `<p>${esc(check)}</p>` : ""}<h2>You need</h2><ul>${need.map((x) => `<li>${esc(x)}</li>`).join("")}</ul><h2>Method</h2><ol>${rec.steps.map((s) => `<li>${esc(s)}</li>`).join("")}</ol>`;
  return { title, text, markdown: `# ${text}`, html, printHtml: `<!doctype html><meta charset="utf-8"><title>${esc(title)}</title><body>${html}</body>`, slug: "relish-recipe" };
}

export function Recipe({ rec, serves, setServes, name = "Relish plate" }) {
  if (!rec.ingredients.length) return <p className="bp-note">Nothing on the plate yet.</p>;
  return (
    <div className="bp-rec">
      <div className="bp-serves">
        <span>Makes</span>
        <button type="button" className="bp-step" onClick={() => setServes(Math.max(1, serves - 1))} aria-label="Fewer plates">−</button>
        <b>{serves}</b>
        <button type="button" className="bp-step" onClick={() => setServes(Math.min(12, serves + 1))} aria-label="More plates">+</button>
        <span>{serves === 1 ? "plate" : "plates"}</span>
      </div>
      {recipeCheck(rec) && <p className="bp-note">{recipeCheck(rec)}</p>}
      <h3 className="bp-h3">Ingredients</h3>
      <ul className="bp-ing">{rec.ingredients.map((x, i) => <li key={i}><FoodIcon k={x.k} size={24} /><span><b>{x.amount}</b> {x.name.toLowerCase()} <small>({niceGrams(x.grams)})</small></span></li>)}</ul>
      <h3 className="bp-h3">Method</h3>
      <ol className="bp-steps">{rec.steps.map((s, i) => <li key={i}>{s}</li>)}</ol>
      <p className="bp-note">Amounts per plate are the ones you set; the nutrition above is for one plate.</p>
      <ExportButtons ids={["share", "copy", "notes", "notion", "print", "md"]} getPayload={() => recipePayload(rec, serves, name)} labels={{ copy: "Copy recipe", share: "Share…" }} first={3} />
    </div>
  );
}

// Two shopping stops. storeOf guesses from the food's name; the reader can move any line, kept on this device.
const STOPS = [["desi", "Indian or South Asian store"], ["any", "Any supermarket"], ["world", "Specialist or international store"]];
const STOP_KEY = "relish-shop-stops-v1";
const readMoved = () => { try { return JSON.parse(localStorage.getItem(STOP_KEY)) || {}; } catch { return {}; } };

export function Shopping({ shop, serves, title }) {
  const [moved, setMoved] = useState(readMoved);
  if (!shop.length) return <p className="bp-note">Nothing on the plate yet.</p>;
  const stopOf = (l) => moved[l.key] || storeOf(l.name);
  const move = (l) => {
    const n = { ...moved, [l.key]: stopOf(l) === "desi" ? "any" : "desi" };
    setMoved(n);
    try { localStorage.setItem(STOP_KEY, JSON.stringify(n)); } catch { /* blocked */ }
  };
  const lines = shop.flatMap((g) => g.lines);
  const stops = STOPS.map(([id, name]) => ({ id, name, lines: lines.filter((l) => stopOf(l) === id) })).filter((s) => s.lines.length);
  const items = stops.flatMap((s) => s.lines.map((l) => ({ name: l.name, qty: Math.round(l.g), unit: "g", label: l.label, stop: s.name })));
  return (
    <div className="bp-shop">
      <p className="bp-note">For {serves} {serves === 1 ? "plate" : "plates"}. Cooked rice, dal, pasta and grains are listed as the dry weight to buy.</p>
      <p className="bp-note">The store is a guess from each food's name.</p>
      {stops.map((s) => (
        <div key={s.id} className="bp-aisle">
          <h3 className="bp-h3">{s.name}</h3>
          <ul>{s.lines.map((l) => (
            <li key={l.key} className="bp-stop-line">
              <label><input type="checkbox" /> <span>{l.name}</span> <b>{l.label}</b></label>
              <button type="button" className="bp-link" onClick={() => move(l)} aria-label={`Move ${l.name} to ${s.id === "desi" ? "Any supermarket" : "Indian or South Asian store"}`}>
                {s.id === "desi" ? "to supermarket" : "to Indian store"}
              </button>
            </li>
          ))}</ul>
        </div>
      ))}
      <p className="bp-note">Dry weights are worked out from USDA's energy per 100 g of the cooked and the dry food (cooking adds or loses water, not
        energy), so they are close, not exact.</p>
      <ShopExport items={items} title={title || `Relish shopping list for ${serves} ${serves === 1 ? "plate" : "plates"}`} />
    </div>
  );
}

export function Saved({ list, onOpen, onDelete }) {
  if (!list.length) return <p className="bp-note">No saved plates yet. Saved plates stay in this browser{" "}
    and, if you <Link to="/account">sign in</Link>, on your account.</p>;
  return (
    <ul className="bp-saved">
      {list.map((p) => {
        const t = totals(p.items);
        return (
          <li key={p.id}>
            <button type="button" className="bp-saved-open" onClick={() => onOpen(p)}>
              <span className="bp-saved-icons">{p.items.slice(0, 4).map((it) => <FoodIcon key={it.id} k={it.k} size={26} />)}</span>
              <span className="bp-saved-t">{p.name}<small>{p.items.length} foods · {fmt(t.protein)} g protein · {fmt(t.fiber, 1)} g fibre</small></span>
            </button>
            <button type="button" className="bp-link" onClick={() => onDelete(p.id)} aria-label={`Delete ${p.name}`}>Delete</button>
          </li>
        );
      })}
    </ul>
  );
}

export function How() {
  return (
    <div className="bp-how">
      <p><b>Every food is a USDA record.</b> Nutrients per 100 g come from{" "}
        <a href={SOURCE.url} target="_blank" rel="noreferrer">{SOURCE.name}</a>; each food links to its own record. So do the weights of a cup,
        a spoon and a piece: USDA weighed them (for example, 1 cup of cooked white rice = 158 g). Cups and spoons are US measures
        (1 cup = 236.6 ml, 1 tbsp = 14.8 ml).</p>
      <p><b>It is an estimate for one plate.</b> Real portions, recipes, brands and cooking change the numbers, and a body's needs change
        from day to day. This page never adds plates into a day, sets a target or keeps a record of what you ate, and you can switch the
        energy number off.</p>
      <p className="bp-safe">If counting food is starting to feel heavy, or takes up a lot of your thoughts, put the numbers down and read{" "}
        <Link to="/articles/recovery-first">Recovery first</Link>; talking to a doctor or an eating-disorder helpline helps.</p>
      <p><b>Speaking to the page</b> uses your browser's own speech recognition (in Chrome, Google's speech service; in Safari, Apple's). Relish
        only receives the words, and keeps nothing on a server. Shared links carry the plate in the part of the address after “#”,
        which browsers do not send to any server.</p>
      <p><b>{FOODS.length} foods so far.</b></p>
    </div>
  );
}
