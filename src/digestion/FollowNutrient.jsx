// Follow one nutrient stop by stop. Each stop is a card: its line, its form, the movers (tap one to open its card in
// place), the fraction taken in with its sources, and a labelled diagram of the actors at that stop. A missing part is
// skipped, not shown as an error. The diagram is a diagram: glyph size is on a log scale, nothing is drawn to scale.
import { useState } from "react";
import { Section } from "../foods/life/bits.jsx";
import { Rich } from "../foods/life/Text.jsx";
import { arr, list, text } from "./data.js";
import { Name, Status } from "./bits.jsx";
import StructureViewer from "./StructureViewer.jsx";

const LABEL = { calcium: "Calcium", sodium: "Sodium", potassium: "Potassium", "phosphorus (as inorganic phosphate, pi)": "Phosphate", iron: "Iron", "vitamin-c": "Vitamin C", folate: "Folate", "vitamin-b12": "Vitamin B12", "magnesium (mg2+)": "Magnesium", zinc: "Zinc", iodine: "Iodine", selenium: "Selenium", thiamine: "Thiamine (B1)", riboflavin: "Riboflavin (B2)", niacin: "Niacin (B3)", "vitamin b6": "Vitamin B6", biotin: "Biotin", pantothenate: "Pantothenate (B5)", copper: "Copper", manganese: "Manganese", chromium: "Chromium", molybdenum: "Molybdenum", fluoride: "Fluoride", choline: "Choline" };

/** sources come as a list ({id, title, url}) in one file and as an object ({label, href}) in the others */
function sourceMap(src) {
  const pairs = Array.isArray(src) ? src.map((s) => [s?.id, s]) : src && typeof src === "object" ? Object.entries(src) : [];
  return Object.fromEntries(pairs.filter(([id]) => id).map(([id, s]) => [id, { label: s?.label || s?.title || id, href: s?.href || s?.url || "" }]));
}

/** one follow file read into the shape this view needs; a file with no stops is dropped */
function readFollow(d) {
  if (!d || !arr(d.stops).length) return null;
  const key = String(d.nutrient || d.id || "").toLowerCase();
  return {
    key,
    name: LABEL[key] || (key ? key[0].toUpperCase() + key.slice(1) : "Nutrient"),
    title: d.title || "",
    line: d.line || "",
    sources: sourceMap(d.sources),
    stops: arr(d.stops).filter((s) => s?.id),
  };
}

/** a size in nanometres when the source gave a plain number first; null when it is open, missing or a range object */
export function sizeOf(v) {
  if (typeof v === "number" && v > 0) return v;
  if (typeof v === "string") {
    const m = v.match(/^\s*(\d+(?:\.\d+)?)\s*(?:nm)?(?:\s|$|[;,(])/);
    return m && Number(m[1]) > 0 ? Number(m[1]) : null;
  }
  return null;
}

const clip = (s, n) => (s && s.length > n ? `${s.slice(0, n - 1)}…` : s || "");
const sizeText = (v) => (typeof v === "string" ? v : typeof v === "number" ? `${v} nm` : "not stated");
const ROW = 84;

export default function FollowNutrient({ n, files }) {
  const all = files.map(readFollow).filter(Boolean);
  const [at, setAt] = useState(0);
  if (!all.length) return null;
  const cur = all[Math.min(at, all.length - 1)];
  return (
    <Section id="follow" n={n} title="Follow a nutrient">
      <div className="fn-tabs" role="tablist" aria-label="Nutrient">
        {all.map((f, i) => (
          <button key={f.key} type="button" role="tab" aria-selected={i === at} onClick={() => setAt(i)}>{f.name}</button>
        ))}
      </div>
      <h3 className="lf-h3">{cur.title || `Following the ${cur.name.toLowerCase()}`}</h3>
      {cur.line && <p className="lf-lead"><Rich text={cur.line} /></p>}
      <div className="fn-stops">
        {cur.stops.map((s, i) => <StopCard key={`${cur.key}:${s.id}`} s={s} sources={cur.sources} first={i === 0} />)}
      </div>
    </Section>
  );
}

function StopCard({ s, sources, first }) {
  return (
    <details className="fn-card" open={first}>
      <summary><span className="fn-title">{s.title || s.id}</span> <Status s={s.status} /></summary>
      <div className="fn-body">
        {s.line && <p className="lf-lead"><Rich text={s.line} /></p>}
        {s.form && <p className="fn-form"><b>Form</b> <Rich text={s.form} /></p>}
        <Movers movers={s.movers} />
        <Fraction f={s.fraction} sources={sources} />
        <Scene scene={s.scene} />
      </div>
    </details>
  );
}

/** tap a mover to open its card in place; a mover with no card is plain words */
function Movers({ movers }) {
  const ms = arr(movers).filter((m) => m?.name);
  if (!ms.length) return null;
  return (
    <>
      <h4>Movers</h4>
      <ul className="dg-items fn-movers">
        {ms.map((m, i) => (
          <li key={i}>
            <Name id={m.card || undefined}>{m.name}</Name>
            {m.gene && <span className="fn-gene"> ({m.gene})</span>}
          </li>
        ))}
      </ul>
    </>
  );
}

function Fraction({ f, sources }) {
  if (!f?.text) return null;
  const ids = list(f.src).filter((id) => sources[id]);
  return (
    <div className="fn-fraction">
      <h4>Fraction</h4>
      <p><Status s={f.status} /> <Rich text={text(f.text)} /></p>
      {ids.length > 0 ? (
        <ol className="fn-src">
          {ids.map((id) => {
            const { label, href } = sources[id];
            return <li key={id}>{href ? <a href={href} target="_blank" rel="noreferrer">{label}</a> : label}</li>;
          })}
        </ol>
      ) : <p className="lf-small">No source is given for this fraction.</p>}
    </div>
  );
}

function Scene({ scene }) {
  const actors = arr(scene?.actors).filter((a) => a?.name);
  const events = arr(scene?.events).map(text).filter(Boolean);
  if (!actors.length && !events.length) return null;
  return (
    <div className="fn-scene-wrap">
      <h4>Diagram of this stop</h4>
      {scene.caption && <p><Rich text={text(scene.caption)} /></p>}
      {scene.structure && <figure className="fn-scene fn-structure"><StructureViewer structure={scene.structure} /><figcaption>{scene.structure.caption}</figcaption></figure>}
      {scene.image && <figure className="fn-scene"><img src={scene.image} alt={text(scene.caption) || "Schematic of this stop"} loading="lazy" /><figcaption><b>Schematic</b> from a 3D render. Not to scale: a few copies stand for many, never the real count.</figcaption></figure>}
      {actors.length > 0 && (scene.image ? <details className="lf-drop"><summary>Diagram of the listed actors</summary><SceneDiagram actors={actors} /></details> : <SceneDiagram actors={actors} />)}
      {events.length > 0 && <ol className="fn-events">{events.map((e, i) => <li key={i}><Rich text={e} /></li>)}</ol>}
    </div>
  );
}

function SceneDiagram({ actors }) {
  const H = actors.length * ROW + 6;
  return (
    <figure className="dg-diagram fn-scene">
      <svg viewBox={`0 0 360 ${H}`} role="img" aria-label="Diagram of the actors at this stop, with sizes and counts">
        {actors.map((a, i) => <ActorRow key={i} a={a} y={i * ROW + 4} />)}
      </svg>
      <figcaption><b>Diagram</b> not to scale. Glyph size follows the listed size on a log scale; open sizes are dashed.</figcaption>
      <details className="lf-drop">
        <summary>Full sizes and motion</summary>
        <ul className="dg-items">
          {actors.map((a, i) => (
            <li key={i}><b>{a.name}</b>: {sizeText(a.size_nm)}; {a.count_relative || "count not stated"}; {a.motion || "motion not stated"}</li>
          ))}
        </ul>
      </details>
    </figure>
  );
}

function ActorRow({ a, y }) {
  const size = sizeOf(a.size_nm);
  // log scale over 0.1 to 100 nm, so a 0.2 nm ion and a 15 nm enzyme both stay readable
  const frac = size ? Math.min(1, Math.max(0, (Math.log10(size) + 1) / 3)) : 0;
  const r = size ? 6 + frac * 12 : 8;
  return (
    <g transform={`translate(0 ${y})`}>
      <circle cx="22" cy="30" r={r} className={size ? "fn-glyph" : "fn-glyph is-open"} />
      <text x="48" y="14" className="fn-name">{clip(a.name, 38)}</text>
      <text x="48" y="32" className="fn-meta">size: {clip(sizeText(a.size_nm), 40)}</text>
      <text x="48" y="48" className="fn-meta">count: {clip(text(a.count_relative) || "not stated", 40)}</text>
      <text x="48" y="64" className="fn-meta">{clip(text(a.motion) || "motion not stated", 46)}</text>
    </g>
  );
}
