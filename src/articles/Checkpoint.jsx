// "Check yourself", v2: the article's quiz or true/false stack as a calm list. Tap an answer, see the answer, the
// reason and its source. No drag, no confetti, no score; nothing is graded or saved.
// Item shapes are the v1 ones (src/story/checkpoints/Quiz.jsx, Swipe.jsx), normalised the same way here (copied, so
// the article page doesn't pull in framer-motion and the story garden).
import { useState } from "react";
import { Src } from "./ReadScrolly";
import { W } from "../ui/world.jsx";

function normQuizItem(it) {
  const tf = !Array.isArray(it.options) || !it.options.length || it.kind === "tf" || typeof it.answer === "boolean";
  const options = tf && !(Array.isArray(it.options) && it.options.length) ? ["True", "False"] : it.options;
  const answer = typeof it.answer === "boolean" ? (it.answer ? 0 : 1) : Number(it.answer) || 0;
  return { ...it, q: it.q || it.question || it.text || it.claim, options, answer };
}
const toV = (v) => (v === true || /^(true|yes|fact)$/i.test(String(v)) ? "true" : v === false || /^(false|myth|busted|no)$/i.test(String(v)) ? "false" : "kind");
const normSwipe = (it) => ({ ...it, text: it.claim || it.text || it.myth || it.q, verdict: toV(it.verdict ?? it.answer), why: it.truth || it.why });

export default function Checkpoint({ cp }) {
  const [picked, setPicked] = useState({});
  if (!cp?.items?.length) return null;
  const swipe = cp.type === "swipe";
  const labels = { true: cp.trueLabel || "True", false: cp.falseLabel || "False", kind: cp.kindLabel || "Kind of" };
  const items = swipe
    ? cp.items.map(normSwipe).map((it) => ({ ...it, q: it.text, options: [labels.true, labels.false, labels.kind], answer: ["true", "false", "kind"].indexOf(it.verdict) }))
    : cp.items.map((it) => normQuizItem(it));
  return (
    <ol className="ar2-quiz">
      {items.map((it, qi) => {
        const p = picked[qi], done = p != null, right = done && p === it.answer;
        return (
          <li key={qi} className={done ? (right ? "is-right" : "is-wrong") : ""}>
            <p className="ar2-q">{it.q}</p>
            <div className="ar2-opts" role="group" aria-label={it.q}>
              {it.options.map((o, oi) => (
                <button key={oi} type="button" disabled={done} aria-pressed={p === oi}
                  className={`ar2-opt${done && oi === it.answer ? " is-answer" : ""}${done && oi === p && !right ? " is-miss" : ""}`}
                  onClick={() => setPicked((x) => ({ ...x, [qi]: oi }))}>{o}</button>
              ))}
            </div>
            {done && (
              <p className="ar2-why" role="status">
                <b>{right ? <W real="Correct." cozy="Yes!" /> : <W real={`Answer: ${it.options[it.answer]}.`} cozy={`Not quite: ${it.options[it.answer]}.`} />}</b>{" "}
                {it.why} {it.src && <Src src={it.src} rest={it.why} />}
              </p>
            )}
          </li>
        );
      })}
    </ol>
  );
}
