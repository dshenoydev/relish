// Shown above everything when a reader's words match a crisis, eating-disorder, medical red-flag or food-money phrase.
// Same words and numbers in both worlds (docs/v2-plan.md: no safety line or helpline differs between worlds).
import { Link } from "react-router-dom";
import SAFETY from "../content/safety.json";
import "./finder.css";

export default function HelpCard({ kind }) {
  const c = SAFETY[kind];
  if (!c) return null;
  return (
    <div className={`rl-help rl-help-${kind}`} role="alert" data-group="help">
      <p className="rl-help-t">{c.title}</p>
      <p className="rl-help-b">{c.body}</p>
      <ul>
        {c.lines.map((l) => <li key={l.label}>{l.href ? (l.href.startsWith("/") ? <Link to={l.href}>{l.label}</Link> : <a href={l.href}>{l.label}</a>) : l.label}</li>)}
      </ul>
    </div>
  );
}
