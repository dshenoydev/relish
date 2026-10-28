// coach: the copy's promptIntro + the reader's plan summary (built like assistantPrompt in atlas/chat/exports.js).
// Body numbers are opt-in and clipboard-only: links always carry the body-free prompt. Preview is expandable.
// Copy shape: { intro, promptIntro, targets: { chatgpt, claude, gemini, copy }, privacyLine, success, bodyLabel? }
import { useMemo, useState } from "react";
import { CheckpointCard, ExportRow } from "../bits";
import { plant, stash } from "../gardenStore";
import { usePlanState, usePlanModel } from "../../atlas/planner/planStore";
import { COACH_TARGETS, coachPrompt } from "../exports";

function Num({ label, value, onChange, min, max, unit }) {
  return (
    <label className="st-num">
      <span>{label}</span>
      <input type="number" inputMode="numeric" min={min} max={max} value={value}
        onChange={(e) => { const v = Number(e.target.value); if (Number.isFinite(v) && v >= min && v <= max) onChange(v); }} />
      {unit && <em>{unit}</em>}
    </label>
  );
}

export default function Coach({ cp, id, ui }) {
  const [s, set] = usePlanState();
  const model = usePlanModel(s);
  const [body, setBody] = useState(false);
  const [fire, setFire] = useState(0);
  const [saved, setSaved] = useState(false);
  const safe = useMemo(() => coachPrompt(s, model, { intro: cp.promptIntro || "", includeBody: false }), [s, model, cp.promptIntro]);
  const full = useMemo(() => (body ? coachPrompt(s, model, { intro: cp.promptIntro || "", includeBody: true }) : safe), [body, s, model, cp.promptIntro, safe]);

  return (
    <CheckpointCard kicker={cp.kicker} title={cp.title} intro={cp.intro} success={fire} className="st-cp-coach">
      <details className="st-prompt">
        <summary>{cp.previewLabel || "See the whole prompt"}</summary>
        <pre>{full}</pre>
      </details>
      <label className="st-check">
        <input type="checkbox" checked={body} onChange={(e) => setBody(e.target.checked)} />
        <span>{cp.bodyLabel || "Also copy my age, weight and height (clipboard only, never in a link)"}</span>
      </label>
      {body && (
        <div className="st-nums">
          <Num label="Age" value={s.age} min={14} max={100} onChange={(v) => set({ age: v })} />
          <Num label="Weight" unit="kg" value={s.weightKg} min={30} max={250} onChange={(v) => set({ weightKg: v })} />
          <Num label="Height" unit="cm" value={s.heightCm} min={120} max={220} onChange={(v) => set({ heightCm: v })} />
        </div>
      )}
      {cp.privacyLine && <p className="st-cp-note">{cp.privacyLine}</p>}
      <ExportRow ids={COACH_TARGETS} ui={ui} labels={cp.targets || {}}
        getPayload={() => ({ title: "Relish coach prompt", text: safe, bodyText: full, slug: "relish-coach-prompt" })}
        onDone={() => { plant(id, "fruit"); stash("coach", { title: "Coach prompt", text: safe, kind: "coach" }); setFire((f) => f + 1); setSaved(true); }} />
      {saved && <p className="st-cp-done" role="status">{cp.success || ui?.checkpoint?.exportDone}</p>}
    </CheckpointCard>
  );
}
