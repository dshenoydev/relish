// One part of the plate, opened: every food in it, where it goes in a meal, when people eat it, and what insiders know.
// Claims and quotes live in groups.json (built and quote-checked by scripts/plate/build-groups.mjs); nothing is said
// here that is not in that file. Opened by tapping a section of the plate or one of the buttons under it.
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router-dom";
import Icon from "../../ui/Icon.jsx";
import { useWorld } from "../../ui/world.jsx";
import { GlossaryScope, Glossed } from "../../glossary/glossify";
import foodsData from "./foods.json";
import data from "./groups.json";
import deep from "../../nutrients/deep/index.json";
import { zoneOf } from "./lib.js";

export const GROUP_KEYS = ["veg", "fruit", "grains", "protein", "dairy", "oil", "drink"];
export const groupName = (k) => data.groups[k]?.name || k;
const NUTRIENTS = { veg: ["beta-carotene", "potassium", "magnesium"], fruit: ["potassium", "beta-carotene"], grains: ["magnesium", "phosphorus"], protein: ["phosphorus", "magnesium", "potassium"], dairy: ["calcium", "phosphorus"], oil: ["beta-carotene"], drink: ["sodium", "potassium", "chloride"] };
const LEVEL = { trials: "Several studies", small: "Small trials", one: "One study", observational: "A link, not proof", custom: "Habit, not biology", none: "No good study found" };
const pretty = (id) => id.replace(/^\w/, (c) => c.toUpperCase());
const RANK = { whole: 0, potato: 2, red: 3, processed: 4, sugary: 4 };
const listOf = (zone) => foodsData.foods.filter((f) => !f.k.endsWith("-dry") && zoneOf(f) === zone).sort((a, b) => (RANK[a.hep] || 1) - (RANK[b.hep] || 1) || a.name.localeCompare(b.name));
const TABS = [["foods", "Foods"], ["order", "Order"], ["time", "Time of day"], ["know", "Know-how"]];

const Badge = ({ level }) => <span className={"bp-lv bp-lv-" + level}>{LEVEL[level]}</span>;

function Claim({ id }) {
  const c = data.claims[id];
  const keys = [...new Set(c.quotes.map((q) => q[0]))];
  return (
    <div className="bp-claim">
      <p><Badge level={c.level} /> <Glossed text={c.text} k={"c-" + id} /></p>
      <details>
        <summary>The source, in its own words</summary>
        {keys.map((k) => (
          <figure key={k}>
            {c.quotes.filter((q) => q[0] === k).map((q, i) => <blockquote key={i}>{q[1]}</blockquote>)}
            <figcaption><a href={data.sources[k].url} target="_blank" rel="noopener noreferrer">{data.sources[k].cite}: {data.sources[k].title}</a></figcaption>
          </figure>
        ))}
      </details>
    </div>
  );
}

function Steps({ zone }) {
  return (
    <ol className="bp-steps" aria-label="An order to try">
      {data.order.steps.map(([label, zones], i) => <li key={label} className={zones.split(" ").includes(zone) ? "is-here" : ""}><b>{i < 2 ? i + 1 : "+"}</b>{label}</li>)}
    </ol>
  );
}

export default function Category({ zone, onPick, onClose, onAdd, onPlate, FoodIcon, aside, onAside }) {
  const [look] = useWorld();
  const [tab, setTab] = useState("foods");
  const [added, setAdded] = useState(null);
  const head = useRef(null), body = useRef(null);
  const g = data.groups[zone];
  const list = listOf(zone);
  const nutrients = (NUTRIENTS[zone] || []).filter((n) => deep.includes(n));
  useEffect(() => { head.current?.focus({ preventScroll: true }); setAdded(null); if (body.current) body.current.scrollTop = 0; }, [zone]);
  useEffect(() => { const k = (e) => { if (e.key === "Escape") onClose(); }; window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k); }, [onClose]);
  if (!g) return null;
  return createPortal(
    <section className={"bp-cat bp-cat-" + zone} role="dialog" aria-labelledby="bp-cat-h" data-world={look}>
      <header className="bp-cat-head">
        <div>
          <h2 id="bp-cat-h" ref={head} tabIndex={-1}>{g.name}</h2>
          <p>{`${g.plate} · ${list.length} foods here`}</p>
          {onAside && <button type="button" className="bp-cat-aside" aria-pressed={!!aside} onClick={onAside}>{aside ? "Put this part back on the plate" : "Set this part aside"}</button>}
        </div>
        <button type="button" className="bp-cat-x" onClick={onClose} aria-label="Close"><Icon name="close" size={20} /></button>
      </header>
      <nav className="bp-cat-groups" aria-label="Other parts of the plate">
        {GROUP_KEYS.map((k) => <button key={k} type="button" aria-pressed={k === zone} onClick={() => onPick(k)}>{data.groups[k].name}</button>)}
      </nav>
      <div className="bp-cat-tabs" role="tablist" aria-label={g.name}>
        {TABS.map(([k, label]) => <button key={k} type="button" role="tab" id={"bp-tab-" + k} aria-selected={tab === k} aria-controls="bp-cat-body" onClick={() => setTab(k)}>{label}</button>)}
      </div>
      <div className="bp-cat-body" id="bp-cat-body" role="tabpanel" aria-labelledby={"bp-tab-" + tab} ref={body}>
        <GlossaryScope resetKey={zone + tab}>
          {tab === "foods" && <>
            <ul className="bp-cat-foods" key={zone}>
              {list.map((f, i) => (
                <li key={f.k} style={{ "--i": Math.min(i, 14) }}>
                  <button type="button" className={onPlate.has(f.k) ? "is-on" : ""} onClick={(e) => { onAdd(f.k, e.currentTarget); setAdded(f.name); }} aria-label={`Add ${f.name} to the plate`}>
                    <FoodIcon k={f.k} size={44} />
                    <span>{f.name}</span>
                    <i aria-hidden="true">{onPlate.has(f.k) ? "✓" : "+"}</i>
                  </button>
                </li>
              ))}
            </ul>
            <p className="rl-sr" aria-live="polite">{added ? `${added} added to the plate` : ""}</p>
          </>}
          {tab === "order" && <>
            <p className="bp-cat-lead">{g.order.short} <Badge level={g.order.level} /></p>
            <Steps zone={zone} />
            {g.order.claims.map((id) => <Claim key={id} id={id} />)}
            <details className="bp-cat-more">
              <summary>Everything we read about eating order, and what is missing</summary>
              {data.order.claims.filter((id) => !g.order.claims.includes(id)).map((id) => <Claim key={id} id={id} />)}
              <ul>{data.order.gaps.map((t) => <li key={t}>{t}</li>)}</ul>
              <p className="bp-cat-searched">Searched: {data.searched}</p>
            </details>
          </>}
          {tab === "time" && <>
            <p className="bp-cat-lead">{g.time.short} <Badge level={g.time.level} /></p>
            {g.time.claims.map((id) => <Claim key={id} id={id} />)}
            {!g.time.claims.length && <p>We would rather say that than guess. Eat it when it fits your day.</p>}
            {g.breakfast.length > 0 && <details className="bp-cat-more"><summary>Ways to get it into breakfast</summary><ul>{g.breakfast.map((t) => <li key={t}>{t}</li>)}</ul></details>}
          </>}
          {tab === "know" && <>
            {g.tips.map((t) => <details className="bp-cat-more" key={t.q}><summary>{t.q}</summary>{t.claims.map((id) => <Claim key={id} id={id} />)}</details>)}
            {!g.tips.length && <p>Nothing here yet that we have read closely enough to say.</p>}
          </>}
          {nutrients.length > 0 && (
            <p className="bp-cat-nut"><span>Go deeper on a nutrient:</span> {nutrients.map((n) => <Link key={n} to={"/nutrients/" + n}>{pretty(n)}</Link>)}</p>
          )}
        </GlossaryScope>
      </div>
    </section>, document.body);
}
