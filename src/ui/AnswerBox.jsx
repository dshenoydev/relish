// AnswerBox: "tap a suggested answer, or type your own" (shared; used by the survey and, later, Get Certified study).
// Suggestions are buttons; the typed answer is a labelled field with a Send button. The box returns the answer and
// whether it was typed, so the page can react differently. Every string comes in as a prop (language files, not here).
import { useId, useState } from "react";
import "./answer-box.css";

export default function AnswerBox({ question, suggestions, typed, onAnswer, disabled = false, hideQuestion = false }) {
  const [text, setText] = useState("");
  const id = useId();
  const send = (e) => {
    e.preventDefault();
    const v = text.trim();
    if (v && !disabled) { onAnswer({ text: v, typed: true }); setText(""); }
  };
  return (
    <div className="ab">
      <h2 className={hideQuestion ? "rl-sr" : "ab-q"} id={`${id}-q`}>{question}</h2>
      <ul className="ab-sugg" aria-labelledby={`${id}-q`}>
        {suggestions.map(([key, label]) => (
          <li key={key}>
            <button type="button" className="ab-opt" disabled={disabled} onClick={() => onAnswer({ id: key, text: label, typed: false })}>{label}</button>
          </li>
        ))}
      </ul>
      <form className="ab-type" onSubmit={send}>
        <label htmlFor={`${id}-in`} className="ab-label">{typed.label}</label>
        <div className="ab-row">
          <input id={`${id}-in`} className="ab-in" type="text" value={text} placeholder={typed.placeholder} disabled={disabled}
            autoComplete="off" spellCheck={false} maxLength={200} onChange={(e) => setText(e.target.value)} />
          <button type="submit" className="ab-send" disabled={disabled || !text.trim()}>{typed.submit}</button>
        </div>
      </form>
    </div>
  );
}
