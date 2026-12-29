// Status labels, evidence strength and tappable names: the three states never share a shape, a fill or a word.
import { useLife } from "../foods/life/data.js";
import { Rich } from "../foods/life/Text.jsx";
import { text } from "./data.js";

const STATUS = {
  "established": ["Established", "✓"],
  "not-found": ["Not found", "∅"],
  "open": ["Actively unknown", "?"],
};

export function Status({ s, always = false }) {
  const key = STATUS[s] ? s : "established";
  if (key === "established" && !always) return null;
  const [label, mark] = STATUS[key];
  return <span className={`dg-status dg-status-${key}`} data-no-gloss><i aria-hidden="true">{mark}</i>{label}</span>;
}

const EVIDENCE = ["in vitro", "animal", "human observational", "human trial"];
const PLAIN = { "in vitro": "Lab dish only", "animal": "Animals", "human observational": "People, observed", "human trial": "Human trial" };

/** four steps, filled up to the strength the card states */
export function Evidence({ e }) {
  const n = EVIDENCE.indexOf(e);
  if (!e) return null;
  return (
    <span className="dg-evidence" data-no-gloss>
      {n >= 0 && <span className="dg-evidence-bar" aria-hidden="true">{EVIDENCE.map((x, i) => <i key={x} className={i <= n ? "is-on" : ""} />)}</span>}
      Evidence: {PLAIN[e] || e}
    </span>
  );
}

/** a name that opens its card when there is one, and is plain words when there is not */
export function Name({ id, children, className = "dg-name" }) {
  const { cards, open } = useLife();
  const label = children || cards[id]?.title || id;
  if (!id || !cards[id]) return <span>{typeof label === "string" ? <Rich text={label} /> : label}</span>;
  return <button type="button" className={className} onClick={() => open(id)} aria-haspopup="dialog" data-no-gloss>{label}</button>;
}

/** a list of strings or {text|name, card, status} */
export function Items({ items }) {
  if (!items?.length) return null;
  return (
    <ul className="dg-items">
      {items.map((x, i) => (
        <li key={i}>
          {x?.card ? <Name id={x.card}>{text(x)}</Name> : <Rich text={text(x)} />}
          {x?.status && <> <Status s={x.status} /></>}
        </li>
      ))}
    </ul>
  );
}

export function Diagram({ label, children, className = "" }) {
  return (
    <figure className={`dg-diagram ${className}`} data-no-gloss>
      {children}
      <figcaption><b>Diagram</b> {label}</figcaption>
    </figure>
  );
}
