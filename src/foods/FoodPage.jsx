// /foods/:id — one food cut open (docs/v2-plan.md "Food anatomy").
//   head            the food's name and one line, in both worlds' words
//   anatomy figure  Blender cross-section (Grounded: Cycles photo-real; Approachable: toon render of the same geometry)
//                   with a tappable label per part; the figure and its labels are one entity (data-group)
//   part panel      what the selected part is, and its richest nutrients per 100 g (or "not measured separately")
//   folds           The parts · Where the nutrients are (a bar chart per nutrient, both worlds) · Sources
// Every number comes from src/foods/data/<id>.json, which scripts/foods/check-anatomy.mjs traces to USDA FDC rows.
import { Suspense, useState } from "react";
import { Link, useParams } from "react-router-dom";
import TopBar from "../ui/TopBar.jsx";
import { PageHead, Fold } from "../ui/Fold.jsx";
import SiteFooter from "../ui/SiteFooter.jsx";
import { W, w, useWords } from "../ui/world.jsx";
import { FOODS, getFood, fmt, dataRows, highlights, placePills } from "./lib.js";
import { Life, hasLife } from "./life/index.js";
import { Word } from "./life/Text.jsx";
import WhyColour from "../colour/WhyColour.jsx";
import "./foods.css";

const STATUS = {
  measured: { real: "Measured by USDA", cozy: "Measured by USDA" },
  proxy: { real: "Proxy (see note)", cozy: "Stand-in (see note)" },
  none: { real: "Not measured separately", cozy: "Not measured on its own" },
};

// A short form a reader can open: its plain meaning comes from the food's own "terms" (data/<id>.json).
function Gloss({ food, text }) {
  const terms = food.terms || {};
  const keys = Object.keys(terms).sort((a, b) => b.length - a.length);
  if (!keys.length || typeof text !== "string") return text;
  const re = new RegExp(`(?<![\\p{L}\\p{N}])(${keys.map((k) => k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})(?![\\p{L}\\p{N}])`, "gu");
  return text.split(re).map((part, i) => (i % 2 ? <Word key={i} word={part} meaning={terms[part]} /> : part));
}
// a {real, cozy} pair (or a plain string) with the short forms in each world made openable
const gl = (food, v) => (v && typeof v === "object"
  ? <W real={<Gloss food={food} text={v.real} />} cozy={<Gloss food={food} text={v.cozy} />} />
  : <Gloss food={food} text={v} />);

function Figure({ food, sel, onSel }) {
  const words = useWords();
  const im = food.images;
  if (!im) return null;
  const { pills, H } = placePills(food);
  const byId = Object.fromEntries(food.parts.map((p) => [p.id, p]));
  const img = (src, alt) => <img src={src} alt={alt} width={im.w} height={im.h} loading="lazy" />;
  return (
    <figure className="fd-fig" data-group="anatomy">
      <div className="fd-stage" style={{ aspectRatio: `${im.w} / ${im.h}` }}>
        <W real={img(im.real, `${food.name.real}, cut open: a photo-real 3D render with each part labelled.`)}
          cozy={img(im.cozy, `${food.name.cozy}, cut open: a cartoon 3D render with each part labelled.`)} />
        <svg className="fd-leaders" viewBox={`0 0 100 ${H}`} preserveAspectRatio="none" aria-hidden="true">
          {pills.map((p) => <line key={p.id} x1={p.x} y1={p.y} x2={p.px} y2={p.py} vectorEffect="non-scaling-stroke" />)}
        </svg>
        {pills.map((p) => (
          <span key={p.id} className="fd-dot" aria-hidden="true" style={{ left: `${p.x}%`, top: `${(p.y / H) * 100}%` }} />
        ))}
        {pills.map((p) => (
          <button key={p.id} type="button" className="fd-pill" aria-pressed={sel === p.id}
            style={{ left: `${p.px}%`, top: `${(p.py / H) * 100}%` }} onClick={() => onSel(p.id)}
            title={words(byId[p.id].say)}>
            {w(byId[p.id].name)}
          </button>
        ))}
      </div>
      <figcaption className="fd-cap">
        {w(food.view)} <span className="rl-credit"><W real="3D render made for Relish in Blender; shapes are illustrative, not to scale." cozy="Drawn in 3D for Relish (shapes are approximate)." /></span>
      </figcaption>
    </figure>
  );
}

function PartPanel({ food, part }) {
  if (!part) return null;
  const hl = highlights(food, part);
  return (
    <section className="fd-panel" aria-live="polite" aria-label="Selected part">
      <h2 className="fd-panel-h">{w(part.name)} <span className={`fd-status fd-status-${part.data}`}>{w(STATUS[part.data])}</span></h2>
      <p className="fd-panel-say">{w(part.say)}</p>
      {part.data === "none" && <p className="fd-note">{w(part.noneNote)}</p>}
      {hl.length > 0 && (
        <>
          <p className="fd-panel-k"><W real="Per 100 g of this part (USDA), where it stands out most:" cozy="In every 100 g of this part, its standouts:" /></p>
          <ul className="fd-chips">
            {hl.map((h) => (
              <li key={h.k} className="fd-chip">
                <span className="fd-chip-v">{fmt(h.v)} {food.nutrients[h.k].unit}</span>
                <span className="fd-chip-n">{w(food.nutrients[h.k].label)}</span>
              </li>
            ))}
          </ul>
        </>
      )}
      {part.data === "proxy" && <p className="fd-note">{w(part.proxyNote)}</p>}
    </section>
  );
}

// one bar chart per nutrient; Grounded = ruled, exact, muted; Approachable = chunky rounded with a "most" badge. Same numbers.
function NutrientChart({ food, k }) {
  const n = food.nutrients[k];
  const rows = dataRows(food).map((r) => ({ ...r, v: r.part.per100g[k] }));
  const max = Math.max(...rows.map((r) => r.v ?? 0));
  const top = rows.filter((r) => !r.whole && r.v != null && r.v === max && max > 0).map((r) => r.key);
  const label = `${n.label.real}, ${n.unit} per 100 g`;
  return (
    <figure className="fd-chart" aria-label={label}>
      <figcaption className="fd-chart-h">{gl(food, n.label)} <span className="fd-chart-u"><W real={<Gloss food={food} text={`${n.unit} per 100 g`} />} cozy={<Gloss food={food} text={`${n.unit} in every 100 g`} />} /></span></figcaption>
      <ul className="fd-bars">
        {rows.map((r) => (
          <li key={r.key} className={"fd-bar-row" + (r.whole ? " is-whole" : "")} title={`${r.name.real}: ${r.v == null ? "not reported" : fmt(r.v) + " " + n.unit}`}>
            <span className="fd-bar-name">{w(r.name)}{top.includes(r.key) && <span className="fd-top"><W real="" cozy="most!" /></span>}</span>
            <span className="fd-bar-track" aria-hidden="true">
              {r.v != null && max > 0 && <span className="fd-bar-fill" style={{ width: `${Math.max(r.v > 0 ? 1.5 : 0, (r.v / max) * 100)}%` }} />}
            </span>
            <span className="fd-bar-v">{r.v == null ? <W real="not reported" cozy="not reported" /> : <Gloss food={food} text={`${fmt(r.v)} ${n.unit}`} />}</span>
          </li>
        ))}
      </ul>
    </figure>
  );
}

function Charts({ food }) {
  const none = food.parts.filter((p) => p.data === "none");
  const proxies = food.parts.filter((p) => p.data === "proxy");
  return (
    <div className="fd-charts">
      <p className="fd-caption"><W real="USDA values per 100 g." cozy="Each part in bars." /></p>
      <p className="fd-note"><W real="Each bar is the USDA value per 100 g of that part, so parts compare like for like; it is not how much of the whole food each part holds."
        cozy="Bars compare equal 100 g scoops of each part (not how much of the food each part makes up)." /></p>
      <div className="fd-chart-grid">
        {Object.keys(food.nutrients).map((k) => <NutrientChart key={k} food={food} k={k} />)}
      </div>
      {proxies.map((p) => <p key={p.id} className="fd-note">{w(p.proxyNote)}</p>)}
      {none.length > 0 && (
        <p className="fd-note"><b><W real="Not measured separately: " cozy="No USDA numbers for: " /></b>
          {none.map((p, i) => <span key={p.id}>{i ? ", " : ""}{w(p.name)}</span>)}.</p>
      )}
    </div>
  );
}

function PartList({ food }) {
  return (
    <ul className="fd-parts">
      {food.parts.map((p) => (
        <li key={p.id}>
          <p className="fd-parts-h">{w(p.name)} <span className={`fd-status fd-status-${p.data}`}>{w(STATUS[p.data])}</span></p>
          <p>{w(p.say)}</p>
          {p.data === "none" ? <p className="fd-note">{w(p.noneNote)}</p>
            : <p className="fd-note"><W real={<Gloss food={food} text={`USDA entry: ${p.description} (FDC ${p.fdc}).`} />} cozy={<Gloss food={food} text={`USDA calls it "${p.description}" (FDC ${p.fdc}).`} />} /></p>}
        </li>
      ))}
    </ul>
  );
}

function Sources({ food }) {
  const rows = [...food.parts.filter((p) => p.fdc), ...(food.whole ? [food.whole] : [])];
  return (
    <div className="fd-src">
      <p><Gloss food={food} text={food.sourceNote} /></p>
      <ol>
        {rows.map((r) => (
          <li key={r.fdc}><a href={r.url} target="_blank" rel="noreferrer">{r.description}</a> <span className="fd-muted"><Gloss food={food} text={`FDC ${r.fdc}`} /></span></li>
        ))}
      </ol>
      <p className="fd-muted"><W real="Images: procedural 3D models rendered in Blender for Relish. They show the arrangement of the parts; sizes and proportions are approximate."
        cozy="The pictures are 3D models we built in Blender. They show where each part sits; sizes are approximate." /></p>
    </div>
  );
}

export default function FoodPage() {
  const { id } = useParams();
  return <FoodView key={id} id={id} />;
}

function FoodView({ id }) {
  const food = getFood(id);
  const first = food?.parts.find((p) => p.per100g)?.id || food?.parts[0]?.id;
  const [sel, setSel] = useState(first);
  if (!food) {
    return (
      <div className="rl-page fd-page">
        <TopBar here="/foods" />
        <PageHead keepLede kicker={{ real: "Food anatomy", cozy: "Inside your food" }} title={{ real: "Not drawn yet", cozy: "We haven't cut this one open yet" }}
          lede={{ real: "This food has no anatomy page yet.", cozy: "Pick one of the foods we have opened up instead." }} />
        <div className="rl-narrow"><Link className="rl-btn" to="/foods"><W real="All foods" cozy="See the foods" /></Link></div>
        <SiteFooter />
      </div>
    );
  }
  const part = food.parts.find((p) => p.id === sel) || food.parts[0];
  const others = FOODS.filter((f) => f.id !== food.id);
  return (
    <div className="rl-page fd-page">
      <TopBar here="/foods" />
      <PageHead keepLede kicker={food.kicker} title={food.name} lede={food.lede} />
      <div className="rl-wrap fd-layout">
        <div className="fd-main">
          <Figure food={food} sel={part.id} onSel={setSel} />
        </div>
        <div className="fd-side">
          <PartPanel food={food} part={part} />
          <div className="fd-folds">
            {/* the title only: the part names are the first thing in the body, so they are not repeated in the summary */}
            <Fold id="parts" icon="leaf" title={{ real: "The parts", cozy: "Meet the parts" }}>
              <WhyColour id={food.id} />
              <PartList food={food} />
            </Fold>
            <Fold id="nutrients" icon="spark" title={{ real: "Where the nutrients are", cozy: "Where the good stuff lives" }}>
              <Charts food={food} />
            </Fold>
            <Fold id="sources" icon="book" title={{ real: "Sources", cozy: "Where the numbers come from" }}
              preview={{ real: "USDA FoodData Central, SR Legacy.", cozy: "All from USDA's food database." }}>
              <Sources food={food} />
            </Fold>
          </div>
        </div>
      </div>
      {hasLife(food.id) && <Suspense fallback={null}><Life id={food.id} /></Suspense>}
      <nav className="rl-wrap fd-more" data-group="more-foods" aria-label="More foods">
        <span className="fd-more-k"><W real="More food anatomy:" cozy="Cut open another:" /></span>
        {others.map((f) => <Link key={f.id} to={`/foods/${f.id}`}>{w(f.name)}</Link>)}
      </nav>
      <SiteFooter />
    </div>
  );
}
