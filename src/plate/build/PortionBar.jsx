// The portion bar on /plate/build: a slider that is always visible, a "Fit it to me" set of tap questions, and where the
// answers live (this device only). The rules are in portion.js; this file only shows them and saves what the reader chose.
import { useEffect, useState } from "react";
import "./portion.css";
import {
  AGE, ACTIVITY, GOAL, FLAGS, DEFAULT_ANSWERS, UNSURE, SCALE_STEP, boundsFor, startFor, clampScale,
  loadPortion, savePortion, deletePortion, exportPortion,
} from "./portion.js";

const EV = "relish-portion";
const notify = () => { try { window.dispatchEvent(new Event(EV)); } catch { /* old browser */ } };

/** The saved portion, kept in step across components. null when nothing is saved yet. */
export function usePortion() {
  const [rec, setRec] = useState(() => loadPortion());
  useEffect(() => {
    const on = () => setRec(loadPortion());
    window.addEventListener(EV, on);
    return () => window.removeEventListener(EV, on);
  }, []);
  // no saved answers = not answered yet: the reference plate, no cut (boundsFor(null))
  const answers = rec ? rec.answers : null;
  const scale = clampScale(rec ? rec.scale : 1, answers);
  return { saved: !!rec, answers, scale, bounds: boundsFor(answers) };
}

const fmt = (x) => x.toFixed(2);

export default function PortionBar() {
  const p = usePortion();
  const b = p.bounds;
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(p.answers || DEFAULT_ANSWERS);
  const [msg, setMsg] = useState("");

  const commit = (answers, scale) => {
    savePortion(answers, clampScale(scale, answers));
    notify();
  };
  // sliding before any answers exist keeps the unanswered rule (floor 1, no cut), not the adult defaults
  const onSlide = (e) => commit(p.answers || UNSURE, +e.target.value);
  const toggleFlag = (f) => setDraft((d) => ({ ...d, flags: d.flags.includes(f) ? d.flags.filter((x) => x !== f) : [...d.flags, f] }));
  const fit = () => {
    const answers = { ...draft, unsure: false };   // answering clears "not sure"
    commit(answers, startFor(answers));
    setMsg(`Set to ${fmt(startFor(answers))}×. You can move the slider any time.`);
    setOpen(false);
  };
  const reference = () => { commit(UNSURE, 1); setDraft(DEFAULT_ANSWERS); setMsg("Set to the reference plate, 1×, with no cut until you answer the questions."); };
  const download = () => {
    const blob = new Blob([exportPortion()], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "relish-portion-answers.json";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    setMsg("Your answers were downloaded as a file.");
  };
  const remove = () => { deletePortion(); notify(); setDraft(DEFAULT_ANSWERS); setMsg("Your portion answers were deleted from this device."); };

  return (
    <section className="pt-bar" aria-label="Portion">
      <div className="pt-row">
        <label htmlFor="pt-range" className="pt-label">Portion: <b>{fmt(p.scale)}×</b> the reference plate</label>
        <input id="pt-range" className="pt-range" type="range" min={b.min} max={b.max} step={SCALE_STEP} value={p.scale} onChange={onSlide} />
        <span className="pt-scale" aria-hidden="true">{fmt(b.min)}× to {fmt(b.max)}×</span>
      </div>
      <p className="pt-help">1× is the proportions of the Healthy Eating Plate drawing. It is a picture of shares, not an amount to eat, and nothing here sets a target.</p>
      {b.notes.map((n) => <p key={n} className="pt-note" role="note">{n}</p>)}
      {msg && <p className="pt-msg" role="status">{msg}</p>}

      <details className="pt-fit" open={open} onToggle={(e) => setOpen(e.currentTarget.open)}>
        <summary>Fit it to me</summary>
        <fieldset className="pt-q"><legend>Age</legend>
          {Object.entries(AGE).map(([k, v]) => <label key={k} className="pt-chip"><input type="radio" name="pt-age" checked={draft.age === k} onChange={() => setDraft({ ...draft, age: k })} /> {v}</label>)}
        </fieldset>
        <fieldset className="pt-q"><legend>Most days</legend>
          {Object.entries(ACTIVITY).map(([k, v]) => <label key={k} className="pt-chip"><input type="radio" name="pt-act" checked={draft.activity === k} onChange={() => setDraft({ ...draft, activity: k })} /> {v}</label>)}
        </fieldset>
        <fieldset className="pt-q"><legend>Goal</legend>
          {Object.entries(GOAL).map(([k, v]) => <label key={k} className="pt-chip"><input type="radio" name="pt-goal" checked={draft.goal === k} onChange={() => setDraft({ ...draft, goal: k })} /> {v}</label>)}
        </fieldset>
        <fieldset className="pt-q"><legend>Does any of these apply? (tick none if none)</legend>
          {Object.entries(FLAGS).map(([k, v]) => <label key={k} className="pt-chip"><input type="checkbox" checked={draft.flags.includes(k)} onChange={() => toggleFlag(k)} /> {v}</label>)}
        </fieldset>
        <p className="pt-help">Starting points, not published amounts: you can move the slider after. Any flag above means the page will not set a smaller portion; the eating-disorder and appetite flags also stop it setting a larger one.</p>
        <div className="pt-btns">
          <button type="button" className="rl-btn" onClick={fit}>Set my portion</button>
          <button type="button" className="rl-btn is-ghost" onClick={reference}>Not sure: start at 1×</button>
        </div>
      </details>

      <details className="pt-store">
        <summary>Where these answers are kept</summary>
        <p className="pt-help">Only on this device, in this browser. They are not sent to our server and not synced to your account. Download them as a file, or delete them here.</p>
        <div className="pt-btns">
          <button type="button" className="rl-btn is-ghost" onClick={download} disabled={!p.saved}>Download my answers</button>
          <button type="button" className="rl-btn is-ghost" onClick={remove} disabled={!p.saved}>Delete my answers</button>
        </div>
      </details>
    </section>
  );
}
