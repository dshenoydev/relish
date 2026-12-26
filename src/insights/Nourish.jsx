// Nourishment points, drawn as a masala dabba: a round spice tin with seven little tins inside. Every `tinSize` points
// fills one more tin with its spice colour; when all seven are full a fresh dabba starts and the number keeps counting.
// It is not a second widget: it is the face of the insights button in the top bar (Basket.jsx shows the dabba and the
// total, and this section at the top of the insights panel). With points hidden, the button shows the insight count.
// Why a dabba, of the three looks in docs/guide/points.md: a real object in most South Asian kitchens, it matches the
// cardamom guide, seven tins read clearly at 22 px, and unlike a bowl that fills it does not suggest eating more,
// while a growing plant would repeat the garden in src/story.
import { useEffect, useState } from "react";
import { ledger, total, isHidden, setHidden, EVENT, AMOUNTS, WHY } from "./nourish.js";

const SPICES = ["#e8a317", "#c0392b", "#7b4a2a", "#3d2b1f", "#6f8f3a", "#a3c766", "#e9dcc0"]; // turmeric, chilli, cumin, mustard, coriander, cardamom, salt
const RING = [0, 1, 2, 3, 4, 5].map((i) => { const a = (i / 6) * Math.PI * 2 - Math.PI / 2; return [12 + Math.cos(a) * 6.4, 12 + Math.sin(a) * 6.4]; });
const size = () => Number(AMOUNTS.tinSize) || 10;
export const tinsFilled = (n) => (n > 0 && n % (size() * 7) === 0 ? 7 : Math.floor(n / size()) % 7);

export function Dabba({ filled = 0, px = 22 }) {
  const tins = [...RING, [12, 12]];
  return (
    <svg width={px} height={px} viewBox="0 0 24 24" aria-hidden="true" className="nr-dabba">
      <circle cx="12" cy="12" r="11.2" fill="#d9d4c7" stroke="#6b6658" strokeWidth="1" />
      <circle cx="12" cy="12" r="10" fill="#f4f1ea" />
      {tins.map(([x, y], i) => <circle key={i} cx={x} cy={y} r="2.75" fill={i < filled ? SPICES[i] : "#fff"} stroke="#8d877a" strokeWidth=".7" />)}
    </svg>
  );
}

/** { n, hidden, bump }: the total, whether the reader hid points, and true for a moment after a new earn. */
export function useNourish() {
  const [s, setS] = useState(() => (typeof window === "undefined" ? { n: 0, hidden: false, bump: false } : { n: total(), hidden: isHidden(), bump: false }));
  useEffect(() => {
    let t = 0;
    const sync = (e) => {
      const bump = !!e?.detail?.n;
      setS({ n: total(), hidden: isHidden(), bump });
      if (bump) { clearTimeout(t); t = setTimeout(() => setS((x) => ({ ...x, bump: false })), 900); }
    };
    window.addEventListener(EVENT, sync); window.addEventListener("storage", sync);
    return () => { clearTimeout(t); window.removeEventListener(EVENT, sync); window.removeEventListener("storage", sync); };
  }, []);
  return s;
}

/** The top of the insights panel: the total, how points are earned, the last few, and the hide/show switch. */
export function NourishSection({ n, hidden }) {
  if (hidden) return <p className="ib-empty"><button type="button" className="rl-btn is-ghost" onClick={() => setHidden(false)}>Show nourishment points</button></p>;
  const recent = Object.entries(ledger()).slice(-3).reverse();
  return (
    <div className="nr-sec">
      <p className="nr-total"><Dabba filled={tinsFilled(n)} px={30} /> <b>{n}</b> nourishment</p>
      <details className="nr-how">
        <summary>How points work</summary>
        <p>Points for learning, kept on this device only. Each thing counts once, when you reach its end: an article ({AMOUNTS.article}), a nutrient write-up ({AMOUNTS.nutrient}), a quick check ({AMOUNTS.check}) or a round in the arcade ({AMOUNTS.arcade}). Every {size()} points fills one tin of the spice box.</p>
        <p>They only go up. Nothing here is about what you eat, and pages on eating disorders or crisis help never give points.</p>
      </details>
      {recent.length > 0 && <ul className="nr-list">{recent.map(([id, x]) => <li key={id}>+{x.n} {WHY[x.why] || ""}</li>)}</ul>}
      <button type="button" className="nr-hide" onClick={() => setHidden(true)}>Hide points</button>
    </div>
  );
}
