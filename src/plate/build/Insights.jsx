// "Your 4 weeks": the insights view of the plan (docs/plate-builder.md "Insights").
// Design rationale. Trackers like Cronometer show one bar per nutrient against a min/max target, coloured green when
// met: they tell you THAT a nutrient is low but not WHICH food carried it or WHAT to change. MyFitnessPal leads with
// totals; the EAT-Lancet and Harvard plates show proportions but no nutrients. Here the week's plate breaks apart
// into nutrient "jars": each jar is stacked from the actual foods that filled it (so the reader sees that their iron
// is mostly dal), sorted lowest first, with a line at the reference amount and the lowest three glowing softly. Tap a
// jar to see your sources, the foods that usually carry it, and placed ideas ("Day B · Lunch, 3× a week: swap 1 cup
// chickpeas → 1 cup edamame, +X µg folate a week") that apply from a chosen week on, so that week's recipe and
// shopping list change with it. Macros are grams week by week, never energy totals (CLAUDE.md: no calorie counters).
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { W } from "../../ui/world.jsx";
import { food, citeOf, describe } from "./lib.js";
import { WEEKS } from "./plan.js";
import { FoodIcon } from "./Workbench.jsx";
import {
  NUTRIENTS, MACROS, adequacy, lowestFirst, macrosByWeek, platesIn, homeDays, outDays, typicalSources, suggest, describeSuggestion,
  applySuggestion, allowedDiets, nutrientUnit,
} from "./suggest.js";
import { usePlanState } from "../../atlas/planner/planStore";
import { computeTargets } from "../../atlas/planner/engine";
import { planner, resolvePlannerRefs, gapNotes, PATTERNS } from "../../atlas/planner/plannerData";
import "./insights.css";

const fmt = (x, d = 0) => (Number.isFinite(x) ? x.toLocaleString(undefined, { maximumFractionDigits: d }) : "—");
const nice = (x) => fmt(x, x < 10 ? 1 : 0);
const lower = (l) => l.replace(/^(?!Vitamin)\w/, (c) => c.toLowerCase());
const REF_IDS = {
  calcium: ["ods-calcium"], iron: ["ods-iron"], magnesium: ["ods-magnesium"], potassium: ["ods-potassium"], zinc: ["ods-zinc"],
  vitaminA: ["ods-vita"], vitaminC: ["ods-vitc"], folate: ["ods-folate"], vitaminB12: ["ods-b12"], vitaminD: ["ods-vitd"],
};
const refsFor = (k) => resolvePlannerRefs(k === "protein" ? planner?.baseline?.proteinGPerKg?.refs : k === "fiber" ? planner?.baseline?.fiberRefs : k === "sodium" ? planner?.baseline?.sodiumRefs : REF_IDS[k]);
const reduceMotion = () => typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;
const COLORS = 8;

export default function Insights({ plan, setPlan, showEnergy }) {
  void showEnergy; // energy never appears here, whatever the plate setting
  const [s] = usePlanState();
  const profile = useMemo(() => ({ sex: s.sex, age: s.age, weightKg: s.weightKg, heightCm: s.heightCm, goal: s.goal, pattern: s.pattern, prototypes: Object.entries(s.on || {}).map(([id, v]) => ({ id, ...v })) }), [s]);
  const t = useMemo(() => (planner ? computeTargets(planner, profile) : null), [profile]);
  const daily = t?.targets || {};
  const [view, setView] = useState("micro");
  const [week, setWeek] = useState("all");
  const [open, setOpen] = useState(null);
  const [undo, setUndo] = useState(null);
  const weeks = week === "all" ? [0, 1, 2, 3] : [week];
  const rows = useMemo(() => lowestFirst(adequacy(plan, weeks, daily)), [plan, week, daily]); // eslint-disable-line react-hooks/exhaustive-deps
  const days = homeDays(plan, weeks), out = outDays(plan, weeks);
  const hasFood = platesIn(plan, [0, 1, 2, 3]).length > 0;
  // one colour per food, stable across jars
  const colorOf = useMemo(() => {
    const order = [];
    for (const r of rows) for (const f of r.foods.slice(0, 4)) if (!order.includes(f.k)) order.push(f.k);
    return (k) => { const i = order.indexOf(k); return i < 0 ? "var(--in-other)" : `var(--in-c${i % COLORS})`; };
  }, [rows]);

  // FLIP: the week's plate breaks apart into the jars
  const plateRef = useRef(null);
  const jarsRef = useRef(null);
  const origins = useRef(null);
  const toggle = (v) => {
    if (v === view) return;
    if (v === "micro" && plateRef.current) {
      origins.current = new Map([...plateRef.current.querySelectorAll("[data-flip]")].map((el) => [el.dataset.flip, el.getBoundingClientRect()]));
    }
    setView(v);
  };
  useLayoutEffect(() => {
    if (view !== "micro" || !origins.current || !jarsRef.current || reduceMotion()) { origins.current = null; return; }
    const from = origins.current;
    origins.current = null;
    [...jarsRef.current.querySelectorAll("[data-flip]")].forEach((el, i) => {
      const o = from.get(el.dataset.flip);
      if (!o || !el.animate) return;
      const r = el.getBoundingClientRect();
      const dx = o.left + o.width / 2 - (r.left + r.width / 2), dy = o.top + o.height / 2 - (r.top + r.height / 2);
      el.animate([{ transform: `translate(${dx}px, ${dy}px) scale(.6)`, opacity: 0.2 }, { transform: "none", opacity: 1 }],
        { duration: 650, delay: (i % 24) * 18, easing: "cubic-bezier(.2,.9,.3,1.05)", fill: "backwards" });
    });
  }, [view]);

  useEffect(() => { if (!undo) return; const tm = setTimeout(() => setUndo(null), 8000); return () => clearTimeout(tm); }, [undo]);
  const apply = (sug, fromWeek) => {
    const prev = plan;
    setPlan((p) => applySuggestion(p, sug, fromWeek));
    const d = describeSuggestion(sug);
    setUndo({ prev, text: `${d.where}: ${d.what}, from week ${fromWeek + 1}. That week's recipes and shopping list now include it.` });
  };

  if (!hasFood) return <p className="bp-note"><W real="Add food to a prep day to see your 4 weeks here." cozy="Fill a prep day and your month shows up here!" /></p>;
  const pattern = (PATTERNS.find(([k]) => k === s.pattern) || [])[1] || "Everything";
  const openRow = rows.find((r) => r.k === open);

  return (
    <section className="in" aria-label="Your 4 weeks">
      <div className="in-bar">
        <div className="rl-tabs in-tabs" role="tablist" aria-label="View">
          <button type="button" role="tab" aria-selected={view === "macro"} onClick={() => toggle("macro")}>Macros</button>
          <button type="button" role="tab" aria-selected={view === "micro"} onClick={() => toggle("micro")}><W real="Vitamins & minerals" cozy="Vitamins & minerals" /></button>
        </div>
        <div className="in-weeks" role="group" aria-label="Weeks">
          {[0, 1, 2, 3].map((w) => <button key={w} type="button" aria-pressed={week === w} onClick={() => setWeek(w)}>W{w + 1}</button>)}
          <button type="button" aria-pressed={week === "all"} onClick={() => setWeek("all")}>All 4</button>
        </div>
      </div>
      <p className="in-who">
        {days} {days === 1 ? "day" : "days"} of home cooking{out ? `, ${out} eating out (not counted)` : ""}. Compared with the reference amounts for a{" "}
        {s.sex === "male" ? "man" : "woman"} of {s.age} who eats {pattern.toLowerCase()} (<Link to="/plate">change</Link>).
      </p>

      {view === "macro" ? (
        <MacroView plan={plan} weeks={weeks} plateRef={plateRef} />
      ) : (
        <div className="in-jars" ref={jarsRef} role="list" aria-label="Nutrients, lowest first">
          {rows.map((r, i) => (
            <Jar key={r.k} r={r} rank={i} colorOf={colorOf} open={open === r.k} onOpen={() => setOpen(open === r.k ? null : r.k)} />
          ))}
        </div>
      )}

      {view === "micro" && openRow && (
        <Detail key={openRow.k + week} r={openRow} plan={plan} weeks={weeks} daily={daily} t={t} pattern={s.pattern} colorOf={colorOf}
          defaultWeek={week === "all" ? 1 : Math.min(3, week + 1)} onApply={apply} onClose={() => setOpen(null)} />
      )}
      {undo && (
        <p className="in-undo" role="status">{undo.text}{" "}
          <button type="button" className="bp-link" onClick={() => { setPlan(undo.prev); setUndo(null); }}>Undo</button>
        </p>
      )}
    </section>
  );
}

// ---------------------------------------------------------------- macros: week by week, grams only
function MacroView({ plan, weeks, plateRef }) {
  const byWeek = useMemo(() => macrosByWeek(plan), [plan]);
  const max = Math.max(1, ...byWeek.map((w) => (w.days ? (w.protein + w.carbs + w.fat) / w.days : 0)));
  // the week's foods on one plate (the origin of the break-apart animation)
  const foods = useMemo(() => {
    const m = new Map();
    for (const { plate, times } of platesIn(plan, weeks)) for (const it of plate.items) m.set(it.k, (m.get(it.k) || 0) + times);
    return [...m].sort((a, b) => b[1] - a[1]).slice(0, 18);
  }, [plan, weeks]);
  return (
    <div className="in-macro">
      <div className="in-plate" ref={plateRef} aria-hidden="true">
        {foods.map(([k], i) => {
          const a = (i * 137.5 * Math.PI) / 180, r = i ? 0.16 + 0.26 * Math.sqrt(i / foods.length) : 0;
          return <span key={k} className="in-plate-food" data-flip={k} style={{ left: `${50 + r * 100 * Math.cos(a)}%`, top: `${50 + r * 100 * Math.sin(a)}%` }}><FoodIcon k={k} size={30} /></span>;
        })}
      </div>
      <div className="in-weekbars" role="table" aria-label="Average grams a day, by week">
        {byWeek.map((w) => {
          const per = (k) => (w.days ? w[k] / w.days : 0);
          const sum = per("protein") + per("carbs") + per("fat");
          const on = weeks.includes(w.week);
          return (
            <div key={w.week} className={"in-wk" + (on ? " is-on" : "")} role="row">
              <span className="in-wk-col" role="cell" aria-label={`Week ${w.week + 1}: ${fmt(per("carbs"))} g carbs, ${fmt(per("protein"))} g protein, ${fmt(per("fat"))} g fat, ${fmt(per("fiber"), 1)} g fibre a day`}>
                <span className="in-wk-stack" style={{ height: `${(sum / max) * 100}%` }}>
                  {["fat", "protein", "carbs"].map((k) => <i key={k} className={`in-m-${k}`} style={{ flexGrow: per(k) || 0.0001 }} />)}
                </span>
              </span>
              <b role="cell">W{w.week + 1}</b>
              <small role="cell">{w.days ? `${fmt(per("protein"))} g protein · ${fmt(per("fiber"), 1)} g fibre` : "no home days"}</small>
            </div>
          );
        })}
      </div>
      <ul className="in-legend">
        {MACROS.filter(([k]) => k !== "fiber").map(([k, l]) => <li key={k}><i className={`in-m-${k}`} />{l}</li>)}
        <li className="in-legend-note">Average grams a day at home; the height is the day's carbs + protein + fat.</li>
      </ul>
    </div>
  );
}

// ---------------------------------------------------------------- one nutrient jar
function Jar({ r, rank, colorOf, open, onOpen }) {
  const limit = r.kind === "limit";
  const pct = r.pct;
  const SCALE = 1.5;                                   // the jar holds up to 150% of the reference
  const fill = pct == null ? 0 : Math.min(pct, SCALE) / SCALE;
  const low = !limit && pct != null && rank < 3 && pct < 1;
  const top = r.foods.slice(0, 4), rest = r.foods.slice(4).reduce((a, f) => a + f.share, 0);
  return (
    <div role="listitem" className="in-jar-wrap">
      <button type="button" className={"in-jar" + (low ? " is-low" : "") + (limit ? " is-limit" : "") + (open ? " is-open" : "")} onClick={onOpen} aria-expanded={open}
        aria-label={`${r.label}: ${pct == null ? "no reference amount" : `${Math.round(pct * 100)}% of the reference${limit ? " limit" : ""}`}. Show foods and ideas.`}>
        <span className="in-jar-glass">
          {pct != null && <span className="in-jar-line" style={{ bottom: `${100 / SCALE}%` }} aria-hidden="true" />}
          <span className="in-jar-fill" style={{ height: `${fill * 100}%` }}>
            {rest > 0.001 && <i className="in-chunk is-rest" style={{ flexGrow: rest }} />}
            {[...top].reverse().map((f) => (
              <i key={f.k} className="in-chunk" data-flip={f.k} style={{ flexGrow: f.share, background: colorOf(f.k) }}>
                {f.share > 0.28 && fill > 0.25 && <FoodIcon k={f.k} size={18} />}
              </i>
            ))}
          </span>
        </span>
        <span className="in-jar-name">{r.label}</span>
        <span className="in-jar-pct">{pct == null ? "—" : `${Math.round(pct * 100)}%`}{limit ? <small> of limit</small> : null}</span>
      </button>
    </div>
  );
}

// ---------------------------------------------------------------- tap a jar
function Detail({ r, plan, weeks, daily, t, pattern, colorOf, defaultWeek, onApply, onClose }) {
  const [fromWeek, setFromWeek] = useState(defaultWeek);
  const limit = r.kind === "limit";
  const allow = useMemo(() => allowedDiets(plan, pattern), [plan, pattern]);
  const sources = useMemo(() => typicalSources(r.k, { limit: 6, allow }), [r.k, allow]);
  const basisWeek = weeks.length === 1 ? weeks[0] : 0;
  const ideas = useMemo(() => (limit ? [] : suggest(plan, r.k, { week: basisWeek, daily, pattern, limit: 4 })), [plan, r.k, basisWeek, daily, pattern, limit]);
  const notes = t ? gapNotes(t, r.k) : [];
  const refs = refsFor(r.k);
  const unit = nutrientUnit(r.k);
  const perDay = r.days ? r.total / r.days : 0;
  return (
    <div className="in-detail" role="region" aria-label={`${r.label} in your plan`}>
      <div className="in-d-head">
        <h3>{r.label}</h3>
        <button type="button" className="bp-link" onClick={onClose}>Close</button>
      </div>
      <p className="in-d-sum">
        About <b>{nice(perDay)} {unit}</b> a day at home{daily[r.k] != null ? <> against a reference {limit ? "limit" : "amount"} of <b>{nice(daily[r.k])} {unit}</b></> : <> (no reference amount)</>}
        {refs.length > 0 && <> · <span className="in-refs">{refs.map((x, i) => <a key={x.id} href={x.url} target="_blank" rel="noreferrer" title={x.title}>{i ? ", " : ""}{x.publisher || x.title}</a>)}</span></>}
        {r.pct != null && !limit && r.pct < 1 && <> · <W real="lowest in your plan" cozy="the one to top up" /></>}
      </p>

      <div className="in-d-cols">
        <div>
          <h4>From your plates</h4>
          {r.foods.length ? (
            <ul className="in-share">
              {r.foods.slice(0, 6).map((f) => (
                <li key={f.k}><FoodIcon k={f.k} size={22} /><span>{food(f.k)?.name}</span>
                  <span className="in-share-bar"><i style={{ width: `${f.share * 100}%`, background: colorOf(f.k) }} /></span><b>{Math.round(f.share * 100)}%</b></li>
              ))}
            </ul>
          ) : <p className="bp-note">None of your plates carry any.</p>}
        </div>
        <div>
          <h4>Usually found in</h4>
          <ul className="in-src">
            {sources.map((x) => {
              const f = food(x.k), c = citeOf(f);
              return <li key={x.k}><FoodIcon k={x.k} size={22} /><span>{describe(f, x)} {f.name.toLowerCase()}</span><b>{nice(x.amount)} {unit}</b>{c && <a href={c.url} target="_blank" rel="noreferrer" className="in-cite">{c.label}</a>}</li>;
            })}
          </ul>
        </div>
      </div>

      {!limit && (
        <div className="in-ideas">
          <h4><W real="Ideas, placed in your plan" cozy="Easy wins for your plan" /></h4>
          {ideas.length ? (
            <>
              <label className="in-from">Apply from{" "}
                <select value={fromWeek} onChange={(e) => setFromWeek(Number(e.target.value))}>
                  {Array.from({ length: WEEKS }, (_, w) => <option key={w} value={w}>week {w + 1}</option>)}
                </select>
              </label>
              <ol className="in-idea-list">
                {ideas.map((sug) => {
                  const d = describeSuggestion(sug);
                  return (
                    <li key={sug.id} className="in-idea">
                      <span className="in-idea-icons" aria-hidden="true">
                        {sug.from && <><FoodIcon k={sug.from.k} size={30} /><span className="in-arrow">→</span></>}
                        {!sug.from && <span className="in-plus">+</span>}
                        <FoodIcon k={sug.to.k} size={30} />
                      </span>
                      <span className="in-idea-t">
                        <small>{d.where}</small>
                        <span>{d.what[0].toUpperCase() + d.what.slice(1)}</span>
                        <small className="in-gain">+{nice(sug.gain)} {unit} {lower(r.label)} a week{sug.gainPct != null ? ` (${Math.round(sug.gainPct * 100)}% of the week's reference)` : ""}
                          {sug.side.length > 0 && <> · also {sug.side.map((x) => `${x.delta > 0 ? "+" : "−"}${nice(Math.abs(x.delta))} ${nutrientUnit(x.k)} ${lower(NUTRIENTS.find(([k]) => k === x.k)?.[1] || x.k)}`).join(", ")}</>}
                        </small>
                      </span>
                      <button type="button" className="rl-btn is-ghost in-apply" onClick={() => onApply(sug, fromWeek)}>
                        <W real={`Use from week ${fromWeek + 1}`} cozy={`Add to week ${fromWeek + 1}`} />
                      </button>
                    </li>
                  );
                })}
              </ol>
              <p className="bp-note">Worked out from your week {basisWeek + 1} meals and USDA values. Earlier weeks stay as they are.</p>
            </>
          ) : (
            <p className="bp-note">No food in Relish's pantry that fits how you eat adds much {lower(r.label)} to these meals.</p>
          )}
          {notes.map((n, i) => (
            <p key={i} className="in-gapnote">{n.text} {resolvePlannerRefs(n.refs).map((x, j) => <a key={x.id} href={x.url} target="_blank" rel="noreferrer">[{j + 1}]</a>)}</p>
          ))}
        </div>
      )}
      {limit && <p className="bp-note">{r.label} is a limit: the foods above carry the most. Cooking with less added salt lowers it most.</p>}
    </div>
  );
}
