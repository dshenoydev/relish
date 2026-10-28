// plan3: three taps (sex, eating pattern, goal) written to the shared atlas plan store, so /atlas shows the same plan.
// Then the real planner engine's three lowest nutrients, each with the copy's line and foods.
// Copy shape (all optional): { title, intro, labels: { sex, pattern, goal }, sexes: [[key,label]], result, allMet,
//   nutrients: { <planner key | atlas id | label>: "line" | { line, foods: [..], src } } }
import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { useReducedMotion } from "../motion";
import { CheckpointCard, SourcePill } from "../bits";
import { plant, stash, useGarden, isPlanted } from "../gardenStore";
import { usePlanState, usePlanModel, KEY_TO_ID } from "../../atlas/planner/planStore";
import { PATTERNS, GOALS } from "../../atlas/planner/PlanBuilder";
import { coverageRows, lowestRows } from "../../atlas/chat/exports";

const SEXES = [["female", "Woman"], ["male", "Man"]];

// Food chips must respect the eating pattern the reader just picked (no hilsa for a vegetarian).
const ANIMAL = [
  [/\b(chicken|mutton|meat|liver|beef|pork)\b/i, "meat"],
  [/\b(fish|hilsa|ilish|sardine|salmon|mackerel|prawn|clam|tuna|rohu)\b/i, "fish"],
  [/\begg/i, "egg"],
  [/\b(milk|curd|yogh?urt|paneer|ghee|cheese|dahi|buttermilk)\b/i, "dairy"],
];
const ALLOWS = {
  omnivore: ["meat", "fish", "egg", "dairy"], pescatarian: ["fish", "egg", "dairy"], eggetarian: ["egg", "dairy"],
  vegetarian: ["dairy"], vegan: [],
};
function foodsFor(foods, pattern) {
  const ok = ALLOWS[pattern] || ALLOWS.omnivore;
  return (foods || []).filter((f) => { const hit = ANIMAL.find(([re]) => re.test(f)); return !hit || ok.includes(hit[1]); }).slice(0, 3);
}

function lookup(map, r) {
  if (!map) return null;
  const keys = [r.key, KEY_TO_ID[r.key], r.label, r.label.toLowerCase()];
  for (const k of keys) if (k && map[k] != null) return typeof map[k] === "string" ? { line: map[k] } : map[k];
  return null;
}

function Taps({ label, options, value, onPick }) {
  return (
    <fieldset className="st-taps">
      <legend>{label}</legend>
      <div className="st-taps-row">
        {options.map(([k, l]) => (
          <button key={k} type="button" className={`st-tap${value === k ? " is-on" : ""}`} aria-pressed={value === k} onClick={() => onPick(k)}>{l}</button>
        ))}
      </div>
    </fieldset>
  );
}

export default function Plan3({ cp, id, ui }) {
  const [s, set] = usePlanState();
  const model = usePlanModel(s);
  const g = useGarden();
  const reduced = useReducedMotion();
  const [touched, setTouched] = useState({});
  const [fire, setFire] = useState(0);
  const done = isPlanted(g, id) || (touched.sex && touched.pattern && touched.goal);
  const L = cp.prompts || cp.labels || {};

  const pick = (field) => (v) => {
    set({ [field]: v });
    const t = { ...touched, [field]: true };
    setTouched(t);
    if (t.sex && t.pattern && t.goal && !isPlanted(g, id)) { plant(id, "flower"); setFire((f) => f + 1); }
  };

  const low = useMemo(() => lowestRows(coverageRows(model.t, model.monthAvg), 3), [model.t, model.monthAvg]);
  // the basket keeps a plain-text copy of the result (no body numbers)
  useEffect(() => {
    if (!done || !model.ready) return;
    const lines = low.map((r) => { const c = lookup(cp.nutrients, r); const f = foodsFor(c?.foods, s.pattern); return `- ${r.label} (${r.pct}%)${f.length ? `: ${f.join(", ")}` : c?.none ? `: ${c.none}` : ""}`; });
    stash("plan", { title: cp.basketTitle || "Your likely three", text: [cp.result || "", ...lines].filter(Boolean).join("\n"), kind: "plan" });
  }, [done, model.ready, low, cp, s.pattern]);

  return (
    <CheckpointCard kicker={cp.kicker} title={cp.title} intro={cp.intro} success={fire} className="st-cp-plan3">
      <Taps label={L.sex || "I am"} options={cp.sexes || SEXES} value={touched.sex || done ? s.sex : null} onPick={pick("sex")} />
      <Taps label={L.pattern || "I eat"} options={PATTERNS} value={touched.pattern || done ? s.pattern : null} onPick={pick("pattern")} />
      <Taps label={L.goal || "Right now I want to"} options={GOALS} value={touched.goal || done ? s.goal : null} onPick={pick("goal")} />

      {done && model.ready && (
        <div className="st-low" aria-live="polite">
          {cp.result && <p className="st-low-lead">{cp.result}</p>}
          {low.length === 0 && <p className="st-low-lead">{cp.allMet || "Every tracked nutrient is met."}</p>}
          <ol className="st-low-list">
            {low.map((r, i) => {
              const c = lookup(cp.nutrients, r);
              const foods = foodsFor(c?.foods, s.pattern);
              return (
                <motion.li key={r.key} className="st-low-item"
                  initial={reduced ? false : { opacity: 0, y: 24, scale: 0.9 }} animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ type: "spring", stiffness: 260, damping: 18, delay: i * 0.12 }}>
                  <span className="st-low-ring" style={{ "--pct": Math.min(100, r.pct) }} aria-hidden="true" />
                  <div>
                    <b>{r.label}</b> <span className="st-low-pct">{r.pct}%</span>
                    {(c?.line || c?.why) && <p>{c.line || c.why}</p>}
                    {foods.length > 0 ? <ul className="st-chips">{foods.map((f) => <li key={f}>{f}</li>)}</ul> : c?.none && <p className="st-cp-note">{c.none}</p>}
                    <span className="st-pills">
                      {c?.src && <SourcePill src={c.src} />}
                      {c?.foodsSrc && c.foodsSrc.url !== c.src?.url && <SourcePill src={c.foodsSrc} className="st-src-foods" />}
                    </span>
                  </div>
                </motion.li>
              );
            })}
          </ol>
          {cp.clinicianLine && <p className="st-cp-note">{cp.clinicianLine}</p>}
          {ui?.checkpoint?.planDone && <p className="st-cp-done">{ui.checkpoint.planDone}</p>}
        </div>
      )}
    </CheckpointCard>
  );
}
