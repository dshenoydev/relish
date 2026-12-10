// /plate: the interactive plate on its own page (docs/v2-plan.md "Keep the interactive plate"). The same plan state as
// the atlas quick start (planStore), so a change here shows on /atlas and back. First screen: head, the plate + bar
// (one entity), and three closed folds: the knobs, what to do with it, and the full plan builder (lazy, one step deeper).
import { lazy, Suspense, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import TopBar from "../ui/TopBar.jsx";
import { PageHead, Fold } from "../ui/Fold.jsx";
import SiteFooter from "../ui/SiteFooter.jsx";
import { W, WorldIcon } from "../ui/world.jsx";
import { NUTRIENTS, coverage } from "../atlas/planner/engine";
import { PRESETS, usePlanState, usePlanModel, KEY_TO_ID } from "../atlas/planner/planStore";
import { PATTERNS, GOALS, gapNotes, planner, resolvePlannerRefs } from "../atlas/planner/plannerData";
import PlateChart from "./PlateChart.jsx";
import "./plate.css";

const PlateDeep = lazy(() => import("./PlateDeep.jsx"));

const FALLBACK = {
  vitaminD: "Few foods carry much vitamin D; most people make theirs in sunlit skin, and fortified foods fill some of the rest.",
  protein: "Turn up the add-ons (curd, eggs, dal, soy, paneer) or lean on the higher-protein dishes when you shuffle.",
  sodium: "The recipes are seasoned for flavour; halving the added salt brings most batches under the limit.",
};
const EVIDENCE = { strong: "Strong evidence", moderate: "Moderate evidence", weak: "Weak evidence", none: "No good evidence" };
const fmt = (x, d = 0) => (Number.isFinite(x) ? x.toLocaleString(undefined, { maximumFractionDigits: d }) : "—");
const lower = (label) => label.replace(/^(?!Vitamin|Omega)\w/, (c) => c.toLowerCase());

function Evidence({ level }) {
  return level ? <span className={`pl-ev pl-ev-${level}`}>{EVIDENCE[level] || level}</span> : null;
}
function Refs({ ids }) {
  const refs = resolvePlannerRefs(ids);
  if (!refs.length) return null;
  return (
    <span className="pl-refs">
      {refs.map((r, i) => (
        <a key={r.id} href={r.url} target="_blank" rel="noreferrer" title={[r.title, r.authors, r.publisher, r.year].filter(Boolean).join(" · ")}>[{i + 1}]</a>
      ))}
    </span>
  );
}

function Seg({ value, options, onChange, label }) {
  return (
    <div className="pl-seg" role="group" aria-label={label}>
      {options.map(([k, l]) => <button key={k} type="button" aria-pressed={value === k} onClick={() => onChange(k)}>{l}</button>)}
    </div>
  );
}
function Slider({ label, value, min, max, unit, onChange }) {
  return (
    <label className="pl-slider">
      <span>{label} <b>{value} {unit}</b></span>
      <input type="range" min={min} max={max} value={value} onChange={(e) => onChange(Number(e.target.value))} />
    </label>
  );
}

function Knobs({ s, set, preset, onMore }) {
  return (
    <div className="pl-knobs">
      <div className="pl-knob-row">
        <span className="pl-k"><W real="You" cozy="You are" /></span>
        <Seg label="Sex" value={s.sex} options={[["female", "Woman"], ["male", "Man"]]} onChange={(v) => set({ sex: v })} />
      </div>
      <div className="pl-sliders">
        <Slider label="Age" value={s.age} min={18} max={85} unit="yrs" onChange={(v) => set({ age: v })} />
        <Slider label="Weight" value={s.weightKg} min={38} max={150} unit="kg" onChange={(v) => set({ weightKg: v })} />
        <Slider label="Height" value={s.heightCm} min={140} max={205} unit="cm" onChange={(v) => set({ heightCm: v })} />
      </div>
      <div className="pl-knob-row">
        <span className="pl-k"><W real="Eats" cozy="You eat" /></span>
        <Seg label="Eating pattern" value={s.pattern} options={PATTERNS} onChange={(v) => set({ pattern: v })} />
      </div>
      <div className="pl-knob-row">
        <span className="pl-k"><W real="Your days" cozy="Your days look like" /></span>
        <Seg label="Your days" value={preset?.name} options={PRESETS.map((p) => [p.name, p.name])} onChange={(v) => set({ on: PRESETS.find((p) => p.name === v).on })} />
      </div>
      <div className="pl-knob-row">
        <span className="pl-k"><W real="Goal" cozy="You're going for" /></span>
        <Seg label="Goal" value={s.goal} options={GOALS} onChange={(v) => set({ goal: v })} />
      </div>
      <button type="button" className="pl-link" onClick={onMore}>
        <W real="Allergies, household, how you cook: in Recipes and shopping list" cozy="Allergies, who you feed, how you cook? Open Recipes and shopping list" /> →
      </button>
    </div>
  );
}

function Insights({ s, t, plan, items, monthAvg, onMore }) {
  const short = items.filter((i) => i.ratio < 0.7).sort((a, b) => a.ratio - b.ratio).slice(0, 3);
  const close = items.filter((i) => i.ratio >= 0.7 && i.ratio < 1);
  const sodium = coverage(monthAvg, t).sodium;
  const first = plan.batches[0];
  const goalNote = (planner?.baseline?.goalNotes || []).find((g) => g.id === s.goal && g.text);
  return (
    <div className="pl-insights">
      <ol>
        {first && (
          <li>
            <b><W real={`Cook first, week 1, ${first.cookDay}:`} cozy={`Start here, week 1, ${first.cookDay}:`} /></b>{" "}
            {first.dishes.map((d) => d.name).join(", ")}{first.addons.length > 0 ? `, plus ${first.addons.map((a) => a.name).join(" and ")} each day` : ""}.{" "}
            <button type="button" className="pl-link" onClick={onMore}><W real="Recipes and shopping list" cozy="Show me the recipes" /> →</button>
          </li>
        )}
        <li><b>Aim for about {fmt(t.protein)} g of protein and {fmt(t.water, 1)} L of water a day.</b> {t.reasons.find((r) => r.key === "protein")?.text}</li>
        {short.map((it) => {
          const notes = gapNotes(t, it.k);
          return (
            <li key={it.k}>
              <b>{it.label} <W real="lands at" cozy="only gets to" /> {Math.round(it.ratio * 100)}%.</b>{" "}
              {notes.length
                ? notes.slice(0, 2).map((a, i) => <span key={i}>{a.text} <Evidence level={a.evidence} /> <Refs ids={a.refs} /> </span>)
                : (FALLBACK[it.k] || <W real="Its page lists the everyday foods richest in it." cozy="Its page has the everyday foods that carry the most." />)}{" "}
              {it.id
                ? <Link className="pl-link" to={`/nutrients/${it.id}`}><W real={`More on ${lower(it.label)}`} cozy={`Meet ${lower(it.label)}`} /> →</Link>
                : <button type="button" className="pl-link" onClick={onMore}><W real="Adjust the plan" cozy="Tweak the plan" /> →</button>}
            </li>
          );
        })}
        {close.length > 0 && (
          <li>
            <b><W real="Close:" cozy="Nearly there:" /></b> {close.map((i) => `${i.label} ${Math.round(i.ratio * 100)}%`).join(", ")}.{" "}
            <W real="Shuffling the menu or turning up the add-ons in the plan builder usually closes these."
              cozy="Shuffle the menu or add a little extra in the plan builder and these usually fill up." />
          </li>
        )}
        {sodium && sodium.ratio > 1.05 && (
          <li><b>Sodium runs at {Math.round(sodium.ratio * 100)}% of the general daily limit.</b> {gapNotes(t, "sodium").length ? "Heavy sweaters lose sodium; see the note in the plan builder for your day." : FALLBACK.sodium}</li>
        )}
        {!short.length && !close.length && <li><b>Every tracked nutrient is met</b> on an average day of this month.</li>}
        {goalNote && <li><b><W real="Your goal." cozy="About your goal." /></b> {goalNote.text} <Refs ids={goalNote.refs} /></li>}
        {s.goal === "lean" && (
          <li className="pl-safe">A lapse is not a relapse: the next meal is a fresh start, and nothing needs making up. If eating less starts to take
            over your thoughts, talk to a doctor or a registered dietitian.</li>
        )}
      </ol>
      <details className="pl-why">
        <summary><W real="Why a bar, not just the plate?" cozy="Wait, why the tubes too?" /></summary>
        <p>
          The Healthy Eating Plate gives a meal its shape: half vegetables and fruit, a quarter whole grains, a quarter protein. Its sections are
          proportions, not amounts, and it names no single vitamin or mineral. <Refs ids={["hsph-plate"]} /> So a plate can look right and still
          leave your week short. The bar counts the same food against what your body needs.
        </p>
      </details>
      {planner?.baseline?.exclusions && <p className="pl-excl"><b>Not for everyone.</b> {planner.baseline.exclusions} <Refs ids={planner.baseline.exclusionRefs} /></p>}
    </div>
  );
}

export default function PlatePage() {
  const [s, set] = usePlanState();
  const { ready, t, plan, monthAvg } = usePlanModel(s);
  const [deep, setDeep] = useState(false);
  const navigate = useNavigate();
  const items = useMemo(() => {
    if (!t) return [];
    const cov = coverage(monthAvg, t);
    return NUTRIENTS.filter(([k, , , kind]) => kind === "target" && cov[k]).map(([k, label]) => ({ k, label: label.replace(/\s*\(.*\)$/, ""), full: label, ratio: cov[k].ratio, id: KEY_TO_ID[k] }));
  }, [t, monthAvg]);

  const preset = PRESETS.find((p) => JSON.stringify(p.on) === JSON.stringify(s.on));
  const pattern = (PATTERNS.find(([k]) => k === s.pattern)?.[1] || "").toLowerCase();
  const who = `${s.sex === "female" ? "woman" : "man"}, ${s.age}, ${s.weightKg} kg, ${s.heightCm} cm, eats ${pattern === "everything" ? "everything" : pattern}`;
  const openRecipes = () => {
    const el = document.getElementById("recipes");
    if (!el) return;
    el.open = true;
    setDeep(true);
    el.scrollIntoView({ block: "start" });
  };

  return (
    <div className="rl-page pl-page">
      <TopBar here="/plate" />
      <PageHead icon="bowl" title={{ real: "Your plate", cozy: "Your happy plate" }}
        lede={{ real: "A month of whole-food meals built for a guess at you, measured against what your body needs.", cozy: "I built you a month of meals from a guess. Let's see what's topped up!" }} />
      <main className="rl-wrap pl-main">
        {ready && t && plan ? (
          <>
            <PlateChart items={items} />
            <Link to="/plate/build" className="rl-card pl-build">
              <h3><W real="Build your plate" cozy="Build your own plate!" /> →</h3>
              <p><W real="Type or say a meal in cups and spoons; drag it on and see what it holds. Save it, share it, get the shopping list."
                cozy="Say what you're eating, drag it on, watch it add up, then share it with friends." /></p>
            </Link>
            <div className="pl-folds">
              <Fold id="adjust" icon="user" title={{ real: "Adjust for you", cozy: "Make it yours" }}
                preview={{ real: `Built for a guess: ${who}. Change anything and it rebuilds.`, cozy: `My guess: ${who}. Fix anything!` }}>
                <Knobs s={s} set={set} preset={preset} onMore={openRecipes} />
              </Fold>
              <Fold id="todo" icon="spark" title={{ real: "What to do with it", cozy: "Your game plan" }}
                preview={{ real: "What to cook first, what to aim for, and where food falls short.", cozy: "What to cook first and how to top up the low tubes." }}>
                <Insights s={s} t={t} plan={plan} items={items} monthAvg={monthAvg} onMore={openRecipes} />
              </Fold>
              <Fold id="recipes" icon={<WorldIcon name="bowl" size={20} />}title={{ real: "Recipes and shopping list", cozy: "Recipes and shopping list" }}
                preview={{ real: `${plan.batches.length} cooking sessions, ${plan.batches.reduce((a, b) => a + b.dishes.length, 0)} dishes, every quantity on the list.`, cozy: `${plan.batches.length} cook-ups, ${plan.batches.reduce((a, b) => a + b.dishes.length, 0)} dishes, and the whole grocery list.` }}
                onToggle={(open) => open && setDeep(true)}>
                {deep && (
                  <Suspense fallback={<p className="pl-note" aria-busy="true"><W real="Loading the plan builder…" cozy="Getting the recipes out…" /></p>}>
                    <PlateDeep onOpenNutrient={(id) => navigate(`/nutrients/${id}`)} />
                  </Suspense>
                )}
              </Fold>
            </div>
          </>
        ) : (
          <p className="pl-note"><W real="The plan builder is being stocked." cozy="Still stocking the kitchen!" /></p>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}
