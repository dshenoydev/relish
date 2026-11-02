// The plate + nutrient bar as ONE entity (data-group), drawn twice: a precise chart for the Grounded world and a
// friendly one for the Approachable world. Both are in the DOM; <W> and CSS tokens pick one (docs/v2-plan.md).
// Same numbers in both: each column is the month's average day as a share of this person's daily target.
import { Link } from "react-router-dom";
import { W } from "../ui/world.jsx";

export const SYMBOL = {
  protein: "Pro", fiber: "Fib", iron: "Fe", calcium: "Ca", folate: "B9", vitaminB12: "B12", vitaminC: "C", vitaminA: "A",
  magnesium: "Mg", potassium: "K", zinc: "Zn", vitaminD: "D", omega3: "ω-3",
};
// a food that carries each nutrient (approachable tokens only; the facts live on the nutrient pages)
const EMOJI = {
  protein: "🥚", fiber: "🌾", iron: "🥬", calcium: "🥛", folate: "🥦", vitaminB12: "🧀", vitaminC: "🍊", vitaminA: "🥕",
  magnesium: "🥜", potassium: "🍌", zinc: "🎃", vitaminD: "☀️", omega3: "🌰",
};
const SLOTS = 5;                       // a tube holds five tokens; one token = a fifth of the target
const MAX = 1.5;                       // the grounded scale runs to 150% of target
const tokensFor = (r) => (r > 0.02 ? Math.min(SLOTS, Math.ceil(r * SLOTS - 0.05)) : 0);
export const stateOf = (r) => (r >= 1 ? "ok" : r >= 0.7 ? "near" : "low");
const pct = (r) => `${Math.round(r * 100)}%`;

// a column/row links to the nutrient's page when the index has one (protein has no single entry)
function Cell({ it, className, children }) {
  const title = `${it.full || it.label}: ${pct(it.ratio)} of your daily target`;
  return it.id
    ? <Link to={`/nutrients/${it.id}`} className={className} aria-label={`${title}. Read about ${it.label}.`}>{children}</Link>
    : <span className={className} aria-label={title} role="img">{children}</span>;
}

/* ---- Grounded: a clean plate diagram and horizontal bars against a 100% line ---- */
function PlateDiagram() {
  return (
    <svg className="pl-dia" viewBox="0 0 120 120" aria-hidden="true">
      <circle cx="60" cy="60" r="57" className="pl-dia-rim" />
      <path d="M60 60 L60 8 A52 52 0 0 0 60 112 Z" className="pl-dia-veg" />
      <path d="M60 60 L60 8 A52 52 0 0 1 112 60 Z" className="pl-dia-grain" />
      <path d="M60 60 L112 60 A52 52 0 0 1 60 112 Z" className="pl-dia-prot" />
      <path d="M60 8 L60 112 M60 60 L112 60" className="pl-dia-cut" />
      <text x="34" y="66">½</text><text x="83" y="44">¼</text><text x="83" y="88">¼</text>
    </svg>
  );
}
function Bars({ items }) {
  return (
    <div className="pl-bars">
      <div className="pl-axis" aria-hidden="true">
        {[0, 0.5, 1, 1.5].map((v) => <span key={v} style={{ left: `${(v / MAX) * 100}%` }} className={v === 1 ? "is-target" : ""}>{v === 1 ? "target" : pct(v)}</span>)}
      </div>
      <div className="pl-rows" role="list">
        <span className="pl-grid" aria-hidden="true">
          {[0, 0.5, 1, 1.5].map((v) => <i key={v} style={{ left: `${(v / MAX) * 100}%` }} className={v === 1 ? "is-target" : ""} />)}
        </span>
        {items.map((it) => (
          <Cell key={it.k} it={it} className={`pl-row pl-${stateOf(it.ratio)}`}>
            <span className="pl-row-l">{it.label}</span>
            <span className="pl-row-t"><span className="pl-row-f" style={{ width: `${(Math.min(MAX, it.ratio) / MAX) * 100}%` }} /></span>
            <span className="pl-row-v">{pct(it.ratio)}</span>
          </Cell>
        ))}
      </div>
    </div>
  );
}

/* ---- Approachable: a cute plate and rounded tubes that fill with food tokens ---- */
function PlateToon() {
  return (
    <svg className="pl-toon" viewBox="0 0 120 120" aria-hidden="true">
      <circle cx="60" cy="63" r="56" className="pl-toon-shadow" />
      <circle cx="60" cy="59" r="56" className="pl-toon-rim" />
      <circle cx="60" cy="59" r="45" className="pl-toon-in" />
      <path d="M60 59 L60 16 A43 43 0 0 0 60 102 Z" className="pl-toon-veg" />
      <path d="M60 59 L60 16 A43 43 0 0 1 103 59 Z" className="pl-toon-grain" />
      <path d="M60 59 L103 59 A43 43 0 0 1 60 102 Z" className="pl-toon-prot" />
      <text x="38" y="52">🥦</text><text x="38" y="80">🍎</text><text x="81" y="46">🍚</text><text x="81" y="84">🥚</text>
    </svg>
  );
}
function Tubes({ items }) {
  return (
    <div className="pl-tubes" role="list" style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` }}>
      {items.map((it) => {
        const n = tokensFor(it.ratio);
        return (
          <Cell key={it.k} it={it} className={`pl-col pl-${stateOf(it.ratio)}`}>
            <span className="pl-tube">
              {Array.from({ length: n }, (_, i) => (
                <span key={i} className="pl-tok" style={{ "--i": i, opacity: 0.35 + 0.65 * Math.min(1, Math.max(0, it.ratio * SLOTS - i)) }}>{EMOJI[it.k] || "•"}</span>
              ))}
            </span>
            <span className="pl-col-sym">{SYMBOL[it.k] || it.label.slice(0, 3)}</span>
            <span className="pl-col-pct">{pct(it.ratio)}</span>
          </Cell>
        );
      })}
    </div>
  );
}

export default function PlateChart({ items }) {
  const met = items.filter((i) => i.ratio >= 1).length;
  return (
    <figure className="pl-chart" data-group="plate-chart">
      <div className="pl-top">
        <W real={<PlateDiagram />} cozy={<PlateToon />} />
        <div className="pl-sum">
          <p className="pl-score">
            <b>{met} of {items.length}</b>{" "}
            <W real="daily targets met, on an average day of your month" cozy="nutrients topped right up on a usual day this month" />
          </p>
          <p className="pl-legend">
            <W
              real={<><i className="pl-sw pl-sw-veg" />½ vegetables and fruit <i className="pl-sw pl-sw-grain" />¼ whole grains <i className="pl-sw pl-sw-prot" />¼ protein</>}
              cozy="Half veg and fruit, a quarter grains, a quarter protein. That's the plate's shape!" />
          </p>
        </div>
      </div>
      <W real={<Bars items={items} />} cozy={<Tubes items={items} />} />
      <figcaption className="pl-cap">
        <W real="Share of your daily target from food alone. Tap a nutrient to read about it."
          cozy="A full tube means your body got everything it asked for. Tap one to meet it!" />
      </figcaption>
    </figure>
  );
}
