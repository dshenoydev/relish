// quiz: single choice and true/false, instant feedback with the `why` and a source pill. Plants a sprout once every
// question is answered. Item shape: { q, options?: [..], answer: index | boolean, why, src: { title, url } }.
// No options (or kind "tf") means true/false; a boolean answer is mapped to True=0 / False=1.
import { useState } from "react";
import { CheckpointCard, SourcePill } from "../bitsLite";
import { plant } from "../gardenStore";

const tfOptions = () => ["True", "False"];

export function normQuizItem(it, ui) {
  const tf = !Array.isArray(it.options) || !it.options.length || it.kind === "tf" || typeof it.answer === "boolean";
  const options = tf && !(Array.isArray(it.options) && it.options.length) ? tfOptions(ui) : it.options;
  const answer = typeof it.answer === "boolean" ? (it.answer ? 0 : 1) : Number(it.answer) || 0;
  return { ...it, q: it.q || it.question || it.text || it.claim, options, answer };
}

export default function Quiz({ cp, id, ui }) {
  const items = (cp.items || []).map((x) => normQuizItem(x, ui));
  const [picked, setPicked] = useState({});
  const [fire, setFire] = useState(0);

  const choose = (qi, oi) => {
    if (picked[qi] != null) return;
    const next = { ...picked, [qi]: oi };
    setPicked(next);
    if (oi === items[qi].answer) {
      setFire((f) => f + 1);
      // the reading guide listens for this and reacts (src/guide/Guide.jsx); nothing else reads it
      try { window.dispatchEvent(new CustomEvent("relish-answer", { detail: { id, question: qi, right: true } })); } catch { /* no window */ }
    }
    if (Object.keys(next).length === items.length) plant(id, "sprout");
  };

  return (
    <CheckpointCard kicker={cp.kicker} title={cp.title} intro={cp.intro} success={fire} className="st-cp-quiz">
      <ol className="st-quiz">
        {items.map((it, qi) => {
          const p = picked[qi];
          const done = p != null;
          const right = done && p === it.answer;
          return (
            <li key={qi} className={`st-q${done ? (right ? " is-right" : " is-wrong") : ""}`}>
              <p className="st-q-text">{it.q}</p>
              <div className="st-q-opts" role="group" aria-label={it.q}>
                {it.options.map((o, oi) => (
                  <button key={oi} type="button" disabled={done}
                    className={`st-opt${done && oi === it.answer ? " is-answer" : ""}${done && oi === p && !right ? " is-miss" : ""}`}
                    aria-pressed={p === oi} onClick={() => choose(qi, oi)}>
                    {o}
                  </button>
                ))}
              </div>
              {done && (
                <div className="st-q-why" role="status">
                  <b>{right ? (ui?.checkpoint?.quizRight || "Yes.") : (ui?.checkpoint?.quizWrong || "Not quite.")}</b> {it.why}
                  {it.src && <SourcePill src={it.src} />}
                </div>
              )}
            </li>
          );
        })}
      </ol>
      {Object.keys(picked).length === items.length && items.length > 0 && <p className="st-cp-done" role="status">{cp.success || ui?.checkpoint?.quizDone}</p>}
    </CheckpointCard>
  );
}
