import { useEffect, useMemo, useState } from "react";
import { planner, recipes, foodTable, has } from "../data";
import { Refs, Evidence, Snapshot, Chip, Fold } from "../ui";
import { NUTRIENTS, computeTargets, buildPlan, coverage } from "./engine";

const INTENSITY = [["light", "Easy"], ["moderate", "Steady"], ["vigorous", "Hard"]];
const PATTERNS = [["omnivore", "Everything"], ["pescatarian", "Pescatarian"], ["eggetarian", "Eggetarian"], ["vegetarian", "Vegetarian"], ["vegan", "Vegan"]];
const EXCLUDES = [["dairy", "No dairy"], ["gluten", "No gluten"], ["nuts", "No nuts"], ["soy", "No soy"], ["sesame", "No sesame"]];
const GOALS = [["maintain", "Hold steady"], ["lean", "Lean out slowly"], ["gain", "Build"]];

const PRESETS = [
  { name: "The weightlifting thinker", on: { strength: { sessions: 3, minutes: 60, intensity: "moderate" }, thinker: { sessions: 5, minutes: 480, intensity: "light" } } },
  { name: "The night-shift runner", on: { "shift-worker": { sessions: 4, minutes: 600, intensity: "light" }, endurance: { sessions: 3, minutes: 45, intensity: "moderate" } } },
  { name: "Summer on the building site", on: { "heat-labour": { sessions: 6, minutes: 420, intensity: "moderate" } } },
  { name: "Walks everywhere, lifts a little", on: { walker: { sessions: 7, minutes: 50, intensity: "moderate" }, strength: { sessions: 2, minutes: 40, intensity: "light" } } },
];

const DEFAULT = {
  sex: "female", age: 32, weightKg: 62, heightCm: 162, goal: "maintain", pattern: "vegetarian", excludes: [], people: 1, seed: 1,
  on: PRESETS[0].on,
};
const KEY = "relish-plan-v1";
function load() {
  try { const v = JSON.parse(localStorage.getItem(KEY) || "null"); return v && typeof v === "object" ? { ...DEFAULT, ...v } : DEFAULT; } catch { return DEFAULT; }
}

const fmt = (x, d = 0) => (Number.isFinite(x) ? x.toLocaleString(undefined, { maximumFractionDigits: d }) : "—");

function Knob({ label, value, min, max, step = 1, unit, onChange }) {
  return (
    <label className="knob">
      <span className="knob-l">{label}<b>{value}{unit ? ` ${unit}` : ""}</b></span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} />
    </label>
  );
}

function PrototypeCard({ def, state, onToggle, onChange }) {
  const on = !!state;
  const longDay = ["thinker", "shift-worker", "heat-labour"].includes(def.id);
  const minutesMax = longDay ? 720 : 180;
  return (
    <article className={`proto${on ? " is-on" : ""}`}>
      <button type="button" className="proto-head" onClick={onToggle} aria-pressed={on}>
        <Snapshot wiki={def.wiki} size={56} alt={def.name} />
        <span className="proto-name">{def.name}</span>
        <span className="proto-sw" aria-hidden="true">{on ? "In" : "Add"}</span>
      </button>
      {on && (
        <div className="proto-knobs">
          {has(def.blurb) && <p className="prose small">{def.blurb}</p>}
          <Knob label={longDay ? "Working days a week" : "Days a week"} value={state.sessions} min={0} max={7} onChange={(v) => onChange({ ...state, sessions: v })} />
          <Knob label={longDay ? "Hours a day" : "Minutes each"} value={longDay ? state.minutes / 60 : state.minutes} min={longDay ? 1 : 10} max={longDay ? 12 : minutesMax} step={longDay ? 0.5 : 5} unit={longDay ? "h" : "min"} onChange={(v) => onChange({ ...state, minutes: longDay ? Math.round(v * 60) : v })} />
          <div className="seg seg-sm">
            {INTENSITY.map(([k, l]) => (<button key={k} type="button" className={state.intensity === k ? "is-active" : ""} onClick={() => onChange({ ...state, intensity: k })}>{l}</button>))}
          </div>
        </div>
      )}
    </article>
  );
}

function Bars({ day, targets }) {
  const cov = coverage(day, targets);
  return (
    <ul className="covbars">
      {NUTRIENTS.filter(([k]) => cov[k]).map(([k, label, unit, kind]) => {
        const r = cov[k].ratio;
        const pct = Math.min(1.5, r) / 1.5 * 100;
        const cls = kind === "limit" ? (r > 1 ? "over" : "ok") : r >= 1 ? "ok" : r >= 0.7 ? "near" : "low";
        return (
          <li key={k} className={`cb cb-${cls}`}>
            <span className="cb-l">{label}</span>
            <span className="cb-track"><span className="cb-fill" style={{ width: `${pct}%` }} /><span className="cb-mark" style={{ left: `${100 / 1.5}%` }} /></span>
            <span className="cb-v">{fmt(n0(day[k]), unit === "g" ? 0 : unit === "µg" ? 1 : 0)} {unit}<em>{kind === "limit" ? " limit" : ""} {Math.round(r * 100)}%</em></span>
          </li>
        );
      })}
    </ul>
  );
}
const n0 = (x) => (Number.isFinite(x) ? x : 0);

// Map the planner's camelCase nutrient keys to the atlas nutrient ids used in adjustments.
const KEY_TO_ID = { vitaminD: "vitamin-d", vitaminB12: "vitamin-b12", omega3: "omega-3-dha", vitaminA: "vitamin-a", vitaminC: "vitamin-c" };
function Gaps({ avg, t }) {
  const cov = coverage(avg, t);
  const low = NUTRIENTS.filter(([k, , , kind]) => cov[k] && (kind === "limit" ? cov[k].ratio > 1.05 : cov[k].ratio < 0.7));
  if (!low.length) return null;
  const adjs = [...(t.pattern?.adjustments || []), ...t.protos.filter((p) => p.sessions > 0).flatMap((p) => p.def.adjustments || [])];
  return (
    <div className="gaps">
      <h4 className="col-h">Where food alone falls short, and what the evidence says</h4>
      <ul className="pb-notes">
        {low.map(([k, label, , kind]) => {
          const id = KEY_TO_ID[k] || k;
          const notes = adjs.filter((a) => a.nutrient === id || a.key === k);
          // Heavy sweaters lose sodium; the general-population limit is not the right yardstick for them.
          if (k === "sodium" && notes.length) {
            return (
              <li key={k}>
                <b>Sodium: {Math.round(cov[k].ratio * 100)}% of the general daily limit.</b> That limit is set for people who do not sweat heavily. For your day: {notes.map((a, i) => <span key={i}>{a.text} <Evidence level={a.evidence} /> <Refs ids={a.refs} inline /> </span>)}
              </li>
            );
          }
          return (
            <li key={k}>
              <b>{label}: {Math.round(cov[k].ratio * 100)}%{kind === "limit" ? " of the daily limit" : " of target"}.</b>{" "}
              {k === "vitaminD" && "Few foods carry much vitamin D; most people make theirs in sunlit skin, and fortified foods or a supplement fill the rest. "}
              {k === "sodium" && "The recipes are seasoned for flavour; halving the added salt brings most batches under the limit. "}
              {k === "protein" && "Turn up the add-ons (curd, eggs, dal, soy, paneer) or lean on the higher-protein dishes when you shuffle. "}
              {notes.map((a, i) => <span key={i}>{a.text} <Evidence level={a.evidence} /> <Refs ids={a.refs} inline /> </span>)}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function Dish({ d, days }) {
  const shortKeep = d.keeps?.fridgeDays && d.keeps.fridgeDays < days;
  return (
    <article className="dish">
      <div className="dish-top">
        <Snapshot wiki={d.wiki} size={72} alt={d.name} />
        <div>
          <div className="dish-slot">{d.slot === "morning" ? "Morning" : d.slot === "midday" ? "Midday" : "Evening"} · {d.cuisine}</div>
          <h4 className="dish-name">{d.name}</h4>
          <div className="dish-meta">
            <span>{d.prepMinutes} min</span>
            {d.keeps?.fridgeDays && <span>keeps {d.keeps.fridgeDays} days{d.keeps.freezes ? ", freezes" : ""}</span>}
            <span>cook {d.servingsToCook} servings</span>
          </div>
        </div>
      </div>
      {has(d.why) && <p className="prose small">{d.why}</p>}
      {shortKeep && <p className="keepwarn">Keeps {d.keeps.fridgeDays} day{d.keeps.fridgeDays > 1 ? "s" : ""} in the fridge. {d.keeps.freezes ? "Freeze the rest in portions within an hour of cooking and thaw one the night before." : "Cook this one fresh on the day, or swap it."}</p>}
      <Fold title="How to make it" level={2} when={has(d.steps)}>
        <ol className="dish-steps">{d.steps.map((s, i) => <li key={i}>{s}</li>)}</ol>
        {has(d.keeps?.note) && <p className="prose small st-comp">{d.keeps.note}</p>}
      </Fold>
      <Fold title="Per serving, from the food tables" level={2}>
        <dl className="dish-nut">
          {NUTRIENTS.filter(([k]) => d.nut[k]).map(([k, l, u]) => <div key={k}><dt>{l}</dt><dd>{fmt(d.nut[k], u === "g" ? 1 : u === "µg" ? 1 : 0)} {u}</dd></div>)}
        </dl>
        <p className="prose small">Computed from {d.ingredients.length} ingredients in USDA FoodData Central and India's Food Composition Tables. <Refs ids={d.refs} inline /></p>
      </Fold>
    </article>
  );
}

function Batch({ b, t }) {
  return (
    <section className="batch">
      <header className="batch-head">
        <div className="batch-n">Batch {b.index + 1}</div>
        <div className="batch-when">Week {b.week} · cook on {b.cookDay} · eat for {b.days} days</div>
      </header>
      <div className="batch-dishes">{b.dishes.map((d) => <Dish key={d.id} d={d} days={b.days} />)}</div>
      {b.addons.length > 0 && (
        <p className="batch-addons"><span>Add each day</span>{b.addons.map((a) => a.name).join(" and ")}, to close the gap the three dishes leave.</p>
      )}
      <Fold title="What a day of this batch covers" level={2}><Bars day={b.day} targets={t} /></Fold>
      <Fold title="Shopping list for this batch" meta={`${b.shop.length} items`} level={2}>
        <ul className="shop">
          {b.shop.map((s) => (
            <li key={s.food}><span>{s.as || foodTable[s.food]?.name}</span><b>{s.grams >= 1000 ? `${fmt(s.grams / 1000, 1)} kg` : `${fmt(s.grams)} g`}</b></li>
          ))}
        </ul>
      </Fold>
    </section>
  );
}

export default function PlanBuilder() {
  const [s, setS] = useState(load);
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* private mode */ } }, [s]);
  const set = (patch) => setS((x) => ({ ...x, ...patch }));

  const ready = planner && recipes.length > 0 && Object.keys(foodTable).length > 0;
  const profile = useMemo(() => ({
    sex: s.sex, age: s.age, weightKg: s.weightKg, heightCm: s.heightCm, goal: s.goal, pattern: s.pattern, excludes: s.excludes,
    prototypes: Object.entries(s.on).map(([id, v]) => ({ id, ...v })),
  }), [s]);
  const t = useMemo(() => (ready ? computeTargets(planner, profile) : null), [ready, profile]);
  const plan = useMemo(() => (ready && t ? buildPlan({ recipes, foods: foodTable, targets: t, profile, seed: s.seed, people: s.people }) : null), [ready, t, profile, s.seed, s.people]);
  const [open, setOpen] = useState(0);

  if (!ready) return <p className="empty-note">The plan builder is being stocked.</p>;
  const toggle = (id) => {
    const def = planner.prototypes.find((p) => p.id === id);
    const on = { ...s.on };
    if (on[id]) delete on[id];
    else on[id] = { sessions: def.defaultSessions || 3, minutes: def.defaultMinutes || 45, intensity: "moderate" };
    set({ on });
  };
  const monthAvg = (() => {
    const acc = {}; let days = 0;
    for (const b of plan.batches) { days += b.days; for (const [k, v] of Object.entries(b.day)) acc[k] = n0(acc[k]) + n0(v) * b.days; }
    for (const k of Object.keys(acc)) acc[k] /= Math.max(1, days);
    return acc;
  })();

  return (
    <div className="pb">
      <div className="pb-presets">
        <span className="mini-k">Start from</span>
        {PRESETS.map((p) => (<Chip key={p.name} onClick={() => set({ on: p.on })}>{p.name}</Chip>))}
      </div>

      <div className="pb-grid">
        <div className="pb-left">
          <h3 className="pb-h">1. Stack the lives you lead</h3>
          <div className="protos">
            {planner.prototypes.map((def) => (
              <PrototypeCard key={def.id} def={def} state={s.on[def.id]} onToggle={() => toggle(def.id)} onChange={(v) => set({ on: { ...s.on, [def.id]: v } })} />
            ))}
          </div>

          <h3 className="pb-h">2. About you</h3>
          <div className="me">
            <div className="seg seg-sm">{[["female", "Woman"], ["male", "Man"]].map(([k, l]) => <button key={k} type="button" className={s.sex === k ? "is-active" : ""} onClick={() => set({ sex: k })}>{l}</button>)}</div>
            <Knob label="Age" value={s.age} min={18} max={85} unit="yrs" onChange={(v) => set({ age: v })} />
            <Knob label="Weight" value={s.weightKg} min={38} max={150} unit="kg" onChange={(v) => set({ weightKg: v })} />
            <Knob label="Height" value={s.heightCm} min={140} max={205} unit="cm" onChange={(v) => set({ heightCm: v })} />
            <div className="me-row"><span className="mini-k">Goal</span><div className="seg seg-sm">{GOALS.map(([k, l]) => <button key={k} type="button" className={s.goal === k ? "is-active" : ""} onClick={() => set({ goal: k })}>{l}</button>)}</div></div>
            <div className="me-row"><span className="mini-k">Eats</span><div className="chips">{PATTERNS.map(([k, l]) => <Chip key={k} active={s.pattern === k} onClick={() => set({ pattern: k })}>{l}</Chip>)}</div></div>
            <div className="me-row"><span className="mini-k">Leave out</span><div className="chips">{EXCLUDES.map(([k, l]) => <Chip key={k} active={s.excludes.includes(k)} onClick={() => set({ excludes: s.excludes.includes(k) ? s.excludes.filter((x) => x !== k) : [...s.excludes, k] })}>{l}</Chip>)}</div></div>
            <Knob label="Cooking for" value={s.people} min={1} max={6} unit={s.people === 1 ? "person" : "people"} onChange={(v) => set({ people: v })} />
          </div>
          {has(planner.baseline?.exclusions) && <p className="pb-excl"><b>Not for everyone.</b> {planner.baseline.exclusions}</p>}
        </div>

        <div className="pb-right">
          <h3 className="pb-h">3. What your days need</h3>
          <dl className="targets">
            <div><dt>Protein</dt><dd>{fmt(t.protein)} g</dd><span>{t.reasons.find((r) => r.key === "protein")?.text}</span></div>
            <div><dt>Carbohydrate</dt><dd>{fmt(t.carbs)} g</dd><span>{t.reasons.find((r) => r.key === "carbs")?.text}</span></div>
            <div><dt>Fibre</dt><dd>{fmt(t.fiber)} g</dd><span>Scaled to how much you eat</span></div>
            <div><dt>Water, all sources</dt><dd>{fmt(t.water, 1)} L</dd><span>More on hot and training days</span></div>
          </dl>
          {t.bumps.length > 0 && (
            <ul className="bumps">
              {t.bumps.map((b, i) => (<li key={i}><Evidence level={b.evidence} /> {b.text} <Refs ids={b.refs} inline /></li>))}
            </ul>
          )}
          {(() => {
            const notes = [...(t.pattern?.adjustments || []).filter((a) => !a.multiplier), ...t.protos.filter((p) => p.sessions > 0).flatMap((p) => (p.def.adjustments || []).filter((a) => !a.multiplier).map((a) => ({ ...a, from: p.def.name })))];
            return notes.length > 0 && (
              <Fold title="What your combination changes" meta={`${notes.length}`} level={2} open>
                <ul className="pb-notes">{notes.map((a, i) => <li key={i}>{a.from && <b>{a.from}. </b>}{a.text} <Evidence level={a.evidence} /> <Refs ids={a.refs} inline /></li>)}</ul>
              </Fold>
            );
          })()}
          <Fold title="The arithmetic behind the portions" level={2}>
            <p className="prose small">
              Resting energy by the Mifflin–St Jeor equation ({fmt(t.bmr)} kcal), times a desk-day activity factor of {t.pal}, plus the
              net cost of your sessions from the Compendium of Physical Activities ({fmt(t.exercise)} kcal a day on average)
              {s.goal !== "maintain" ? `, adjusted for your goal` : ""}: about {fmt(t.energy)} kcal. We use it only to size portions.
              Relish does not ask you to count. <Refs ids={[...(planner.baseline?.bmr?.refs || []), ...(planner.baseline?.pal?.refs || [])]} inline />
            </p>
            {has(planner.baseline?.carbNote) && <p className="prose small"><b>Carbohydrate.</b> {planner.baseline.carbNote} <Refs ids={planner.baseline.carbRefs} inline /></p>}
            {(planner.baseline?.goalNotes || []).filter((g) => g.id === s.goal && has(g.text)).map((g) => (
              <p key={g.id} className="prose small"><b>Your goal.</b> {g.text} <Refs ids={g.refs} inline /></p>
            ))}
            {t.protos.filter((p) => p.sessions > 0 && has(p.def.sweat?.note)).map((p) => (
              <p key={p.id} className="prose small"><b>Water for {p.def.name.replace(/^The /, "the ")}.</b> {p.def.sweat.litresPerHour} L an hour of sweat. {p.def.sweat.note} <Refs ids={p.def.sweat.refs} inline /></p>
            ))}
          </Fold>
          <h3 className="pb-h">A month at a glance</h3>
          <Bars day={monthAvg} targets={t} />
          <p className="prose small">Average day across all eight batches, add-ons included. Green meets the target; amber is within 30%.</p>
          <Gaps avg={monthAvg} t={t} />
        </div>
      </div>

      <div className="pb-month">
        <div className="pb-month-head">
          <h3 className="pb-h">4. Your month: 8 cooking sessions, 24 dishes, none repeated</h3>
          <button type="button" className="btn-line" onClick={() => set({ seed: s.seed + 1 })}>Shuffle the menu</button>
        </div>
        {plan.shortfall && <p className="pb-excl">Your filters leave too few recipes for a full month without repeats ({plan.poolSize} fit). Loosen a filter to fill every batch.</p>}
        <div className="pb-cal" role="tablist" aria-label="Batches">
          {plan.batches.map((b, i) => (
            <button key={i} type="button" role="tab" aria-selected={open === i} className={`calb${open === i ? " is-active" : ""}`} onClick={() => setOpen(i)}>
              <span className="calb-w">W{b.week} · {b.cookDay.slice(0, 3)}</span>
              {b.dishes.map((d) => <span key={d.id} className="calb-d">{d.name}</span>)}
            </button>
          ))}
        </div>
        {plan.batches[open] && <Batch b={plan.batches[open]} t={t} />}
      </div>
    </div>
  );
}
