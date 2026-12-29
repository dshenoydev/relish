// The first thing on the atlas: a plan already built from a guessed body and week, a few knobs to
// make it yours, and a nutrition bar that nutrients fly into. The Healthy Eating Plate gives a meal
// its shape; the bar is the part beyond the plate, counted against what this body needs.
import { useEffect, useMemo, useRef, useState } from "react";
import "./quickstart.css";
import { BodySlider, heightText, useUnits, weightText } from "../../ui/units.jsx";
import { planner } from "../data";
import { Refs, Evidence, Chip } from "../ui";
import { NUTRIENTS, coverage } from "./engine";
import { PRESETS, usePlanState, usePlanModel, KEY_TO_ID } from "./planStore";
import { PATTERNS, GOALS, gapNotes } from "./PlanBuilder";
import { checkLine, mergeChecks } from "../../lib/labelCheck.js";

const SYMBOL = {
  protein: "Pro", fiber: "Fib", iron: "Fe", calcium: "Ca", folate: "B9", vitaminB12: "B12", vitaminC: "C", vitaminA: "A",
  magnesium: "Mg", potassium: "K", zinc: "Zn", vitaminD: "D", omega3: "ω-3",
};
const TONE = { protein: "macro", fiber: "macro", omega3: "macro", iron: "min", calcium: "min", magnesium: "min", potassium: "min", zinc: "min" };
const FALLBACK = {
  vitaminD: "Few foods carry much vitamin D; most people make theirs in sunlit skin, and fortified foods fill some of the rest.",
  protein: "Turn up the add-ons (curd, eggs, dal, soy, paneer) or lean on the higher-protein dishes when you shuffle.",
  sodium: "The recipes are seasoned for flavour; halving the added salt brings most batches under the limit.",
};
const fmt = (x, d = 0) => (Number.isFinite(x) ? x.toLocaleString(undefined, { maximumFractionDigits: d }) : "—");
const reduceMotion = () => typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

function Knob({ label, value, min, max, unit, onChange }) {
  return (
    <label className="qs-knob">
      <span>{label} <b>{value} {unit}</b></span>
      <input type="range" min={min} max={max} value={value} onChange={(e) => onChange(Number(e.target.value))} />
    </label>
  );
}

function Plate() {
  // Healthy Eating Plate proportions: half vegetables and fruit, a quarter whole grains, a quarter protein.
  return (
    <svg className="qs-plate" viewBox="0 0 120 120" aria-hidden="true">
      <circle cx="60" cy="60" r="56" className="qs-plate-rim" />
      <path d="M60 60 L60 10 A50 50 0 0 0 60 110 Z" className="qs-w-veg" />
      <path d="M60 60 L60 10 A50 50 0 0 1 110 60 Z" className="qs-w-grain" />
      <path d="M60 60 L110 60 A50 50 0 0 1 60 110 Z" className="qs-w-prot" />
      <text x="34" y="63">veg + fruit</text><text x="80" y="42">grains</text><text x="80" y="84">protein</text>
    </svg>
  );
}

/** A column per nutrient, five slots each (one slot = a fifth of the target). Nutrients gather as a
 *  floating cloud above the bar, then arc down one by one into their column and stay there as tokens. */
const SLOTS = 5;
const tokensFor = (r) => (r > 0.02 ? Math.min(SLOTS, Math.ceil(r * SLOTS - 0.05)) : 0);
const easeInOut = (u) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);

function FlyBar({ items, onPick }) {
  const stage = useRef(null), layer = useRef(null), tubes = useRef({});
  const raf = useRef(0), flights = useRef([]), started = useRef(false);
  const landedRef = useRef({});
  const [landed, setLanded] = useState({});
  const [visible, setVisible] = useState(false);
  // the first cloud gets a tall band above the columns; once it has landed the band shrinks to a strip
  const [settled, setSettled] = useState(false);
  const key = items.map((i) => `${i.k}:${tokensFor(i.ratio)}`).join("|");
  const commit = (next) => { landedRef.current = next; setLanded(next); };

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setVisible(true), { threshold: 0.35 });
    if (stage.current) io.observe(stage.current);
    return () => io.disconnect();
  }, []);
  useEffect(() => () => { cancelAnimationFrame(raf.current); flights.current.forEach((f) => f.el.remove()); }, []);

  useEffect(() => {
    if (!visible || !stage.current) return;
    const want = Object.fromEntries(items.map((i) => [i.k, tokensFor(i.ratio)]));
    // anything still in the air is dropped; tokens above the new count leave the column
    flights.current.forEach((f) => f.el.remove());
    flights.current = [];
    commit(Object.fromEntries(items.map((i) => [i.k, Math.min(landedRef.current[i.k] || 0, want[i.k])])));
    if (reduceMotion()) { commit(want); setSettled(true); return; }

    const pending = items.flatMap((it) => Array.from({ length: want[it.k] - Math.min(landedRef.current[it.k] || 0, want[it.k]) }, (_, j) => ({ it, slot: (landedRef.current[it.k] || 0) + j })));
    if (!pending.length) return;
    const first = !started.current;
    started.current = true;

    // the cloud: a loose, jittered grid in the band above the columns
    const sr = stage.current.getBoundingClientRect();
    const band = parseFloat(getComputedStyle(stage.current).paddingTop) - 18;
    const nCols = Math.max(1, Math.ceil(Math.sqrt((pending.length * sr.width) / Math.max(40, band))));
    const nRows = Math.ceil(pending.length / nCols);
    const cells = pending.map((_, i) => i).sort(() => Math.random() - 0.5);
    const now = performance.now();
    const hold = first ? 1500 : 600, stagger = first ? 45 : 70;

    pending.forEach(({ it, slot }, order) => {
      const tube = tubes.current[it.k];
      if (!tube) return;
      const tr = tube.getBoundingClientRect();
      const size = Math.min(24, tr.width - 4);
      const slotH = (tr.height - 8) / SLOTS;
      const cell = cells[order];
      const x0 = ((cell % nCols) + 0.5 + (Math.random() - 0.5) * 0.6) * (sr.width / nCols);
      const y0 = 12 + ((Math.floor(cell / nCols) + 0.5 + (Math.random() - 0.5) * 0.5) * band) / nRows;
      const x2 = tr.left - sr.left + tr.width / 2;
      const y2 = tr.bottom - sr.top - 4 - (slot + 0.5) * slotH;
      const el = document.createElement("span");
      el.className = "qs-p";
      el.style.width = el.style.height = `${size}px`;
      el.style.transform = `translate(${x0}px, ${y0}px) translate(-50%, -50%)`;
      const inner = document.createElement("span");
      inner.className = `qs-p-in qs-p-${TONE[it.k] || "vit"}`;
      inner.style.animationDelay = `${-Math.random() * 2.4}s`;
      inner.textContent = it.sym;
      el.appendChild(inner);
      layer.current.appendChild(el);
      flights.current.push({ el, inner, k: it.k, slot, x0, y0, x2, y2, t0: now + hold + order * stagger, dur: 900 });
    });

    const tick = (t) => {
      let alive = 0;
      for (const f of flights.current) {
        if (f.done) continue;
        const u = (t - f.t0) / f.dur;
        if (u < 0) { alive++; continue; }
        if (u >= 1) {
          f.done = true; f.el.remove();
          commit({ ...landedRef.current, [f.k]: Math.max(landedRef.current[f.k] || 0, f.slot + 1) });
          continue;
        }
        alive++;
        if (!f.flying) { f.flying = true; f.inner.style.animation = "none"; }
        // a quadratic arc: lift a little first, then fall into the slot
        const e = easeInOut(u);
        const cx = (f.x0 + f.x2) / 2, cy = Math.min(f.y0, f.y2) - 40;
        const x = (1 - e) * (1 - e) * f.x0 + 2 * (1 - e) * e * cx + e * e * f.x2;
        const y = (1 - e) * (1 - e) * f.y0 + 2 * (1 - e) * e * cy + e * e * f.y2;
        f.el.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)`;
      }
      flights.current = flights.current.filter((f) => !f.done);
      if (!alive) setSettled(true);
      raf.current = alive ? requestAnimationFrame(tick) : 0;
    };
    cancelAnimationFrame(raf.current);
    raf.current = requestAnimationFrame(tick);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible, key]);

  return (
    <div className={`qs-stage${settled ? " is-settled" : ""}`} ref={stage}>
      <div className="qs-cols" role="list" style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` }}>
        {items.map((it) => (
          <button key={it.k} type="button" role="listitem" onClick={() => onPick(it)}
            className={`qs-col qs-col-${it.ratio >= 1 ? "ok" : it.ratio >= 0.7 ? "near" : "low"}`}
            title={`${it.label}: ${Math.round(it.ratio * 100)}% of your target. Tap to read about it.`}>
            <span className="qs-tube" ref={(el) => { tubes.current[it.k] = el; }}>
              {Array.from({ length: landed[it.k] || 0 }, (_, i) => (
                <span key={i} className={`qs-tok qs-p-${TONE[it.k] || "vit"}`} style={{ "--i": i, opacity: 0.3 + 0.7 * Math.min(1, Math.max(0, it.ratio * SLOTS - i)) }}>{it.sym}</span>
              ))}
              <span className="qs-target" />
            </span>
            <span className="qs-sym">{it.sym}</span>
            <span className="qs-pct">{Math.round(it.ratio * 100)}%</span>
          </button>
        ))}
      </div>
      <div className="qs-layer" ref={layer} aria-hidden="true" />
    </div>
  );
}

export default function QuickStart({ onOpenNutrient, onJump }) {
  const [s, set] = usePlanState();
  const { ready, t, plan, monthAvg } = usePlanModel(s);
  const items = useMemo(() => {
    if (!t) return [];
    const cov = coverage(monthAvg, t);
    return NUTRIENTS.filter(([k, , , kind]) => kind === "target" && cov[k]).map(([k, label]) => ({ k, label, sym: SYMBOL[k] || label.slice(0, 2), ratio: cov[k].ratio, id: KEY_TO_ID[k] }));
  }, [t, monthAvg]);
  if (!ready || !t || !plan) return null;

  const preset = PRESETS.find((p) => JSON.stringify(p.on) === JSON.stringify(s.on));
  const met = items.filter((i) => i.ratio >= 1).length;
  const short = items.filter((i) => i.ratio < 0.7).sort((a, b) => a.ratio - b.ratio).slice(0, 3);
  const close = items.filter((i) => i.ratio >= 0.7 && i.ratio < 1);
  const sodium = coverage(monthAvg, t).sodium;
  const first = plan.batches[0];
  const units = useUnits();
  const pick = (it) => (it.id ? onOpenNutrient(it.id) : onJump("plan"));
  const pattern = PATTERNS.find(([k]) => k === s.pattern)?.[1].toLowerCase();

  return (
    <div className="qs">
      <div className="qs-you">
        <p className="qs-guess">
          <b>Built for a guess at you:</b> a {s.age}-year-old {s.sex === "female" ? "woman" : "man"}, {weightText(s.weightKg, units.weight)}, {heightText(s.heightCm, units.height)},
          eating {pattern}, {preset ? preset.name.replace(/^The /, "the ").toLowerCase() : "your own mix of days"}.
        </p>
        <div className="qs-controls">
          <div className="seg seg-sm">{[["female", "Woman"], ["male", "Man"]].map(([k, l]) => <button key={k} type="button" className={s.sex === k ? "is-active" : ""} onClick={() => set({ sex: k })}>{l}</button>)}</div>
          <Knob label="Age" value={s.age} min={18} max={85} unit="yrs" onChange={(v) => set({ age: v })} />
          <BodySlider kind="weight" className="qs-knob" value={s.weightKg} min={38} max={150} onChange={(v) => set({ weightKg: v })} />
          <BodySlider kind="height" className="qs-knob" value={s.heightCm} min={140} max={205} onChange={(v) => set({ heightCm: v })} />
          <div className="qs-row"><span className="mini-k">Eats</span><div className="chips">{PATTERNS.map(([k, l]) => <Chip key={k} active={s.pattern === k} onClick={() => set({ pattern: k })}>{l}</Chip>)}</div></div>
          <div className="qs-row"><span className="mini-k">Your days</span><div className="chips">{PRESETS.map((p) => <Chip key={p.name} active={preset === p} onClick={() => set({ on: p.on })}>{p.name}</Chip>)}</div></div>
          <div className="qs-row"><span className="mini-k">Goal</span><div className="seg seg-sm">{GOALS.map(([k, l]) => <button key={k} type="button" className={s.goal === k ? "is-active" : ""} onClick={() => set({ goal: k })}>{l}</button>)}</div></div>
        </div>
        <button type="button" className="xlink" onClick={() => onJump("plan")}>Allergies, household, how you cook: Plate VI →</button>
      </div>

      <div className="qs-beyond">
        <figure className="qs-plate-fig">
          <Plate />
          <figcaption>The plate: a meal's shape</figcaption>
        </figure>
        <div className="qs-bar-wrap">
          <div className="qs-bar-head"><b>{met} of {items.length}</b> met on an average day of your month</div>
          <FlyBar items={items} onPick={pick} />
        </div>
      </div>
      <details className="qs-why-fold">
        <summary>Why a bar, not just the plate?</summary>
      <p className="qs-why prose small">
        The Healthy Eating Plate gives a meal its shape: half vegetables and fruit, a quarter whole grains, a quarter protein. Its sections are
        proportions, not amounts, and it names no single vitamin or mineral. <Refs ids={["hsph-plate"]} inline /> So a plate can look right and still
        leave your week short. The bar goes beyond the plate: the same food, counted against what your body needs. Tap any column to read about that nutrient.
      </p>
      </details>

      <div className="qs-insights">
        <h3 className="pb-h">What to do with it</h3>
        <ol>
          {first && (
            <li>
              <b>Cook first, week 1, {first.cookDay}:</b> {first.dishes.map((d) => d.name).join(", ")}{first.addons.length > 0 ? `, plus ${first.addons.map((a) => a.name).join(" and ")} each day` : ""}. {checkLine(mergeChecks([...first.dishes, ...first.addons]))}{" "}
              <button type="button" className="xlink" onClick={() => onJump("plan")}>Recipes and shopping list →</button>
            </li>
          )}
          <li><b>Aim for about {fmt(t.protein)} g of protein and {fmt(t.water, 1)} L of water a day.</b> {t.reasons.find((r) => r.key === "protein")?.text}</li>
          {short.map((it) => {
            const notes = gapNotes(t, it.k);
            return (
              <li key={it.k}>
                <b>{it.label} lands at {Math.round(it.ratio * 100)}%.</b>{" "}
                {notes.length ? notes.slice(0, 2).map((a, i) => <span key={i}>{a.text} <Evidence level={a.evidence} /> <Refs ids={a.refs} inline /> </span>) : (FALLBACK[it.k] || "Its entry in the index lists the everyday foods richest in it.")}{" "}
                <button type="button" className="xlink" onClick={() => pick(it)}>{it.id ? `More on ${it.label.replace(/^(?!Vitamin|Omega)\w/, (c) => c.toLowerCase())} →` : "Adjust the plan →"}</button>
              </li>
            );
          })}
          {close.length > 0 && <li><b>Close:</b> {close.map((i) => `${i.label} ${Math.round(i.ratio * 100)}%`).join(", ")}. Shuffling the menu or turning up the add-ons in Plate VI usually closes these.</li>}
          {sodium && sodium.ratio > 1.05 && <li><b>Sodium runs at {Math.round(sodium.ratio * 100)}% of the general daily limit.</b> {gapNotes(t, "sodium").length ? "Heavy sweaters lose sodium; see the note in Plate VI for your day." : FALLBACK.sodium}</li>}
          {!short.length && !close.length && <li><b>Every tracked nutrient is met</b> on an average day of this month.</li>}
        </ol>
        {planner?.baseline?.exclusions && <p className="prose small qs-excl"><b>Not for everyone.</b> {planner.baseline.exclusions}</p>}
      </div>
    </div>
  );
}
