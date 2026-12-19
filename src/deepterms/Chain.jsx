// Schematic of the respiratory chain: one electron pair travels to oxygen; complexes I, III and IV push protons up.
// Two doors: NADH (complex I) or FADH2 (complex II, which pumps none). Not to scale; no proton counts.
import { useState } from "react";

const X = { I: 60, II: 130, Q: 190, III: 250, c: 310, IV: 370, O: 425 };
const PATH = {
  NADH: `M20 190 L${X.I} 130 L${X.Q} 130 L${X.III} 130 L${X.c} 105 L${X.IV} 130 L${X.O} 180`,
  FADH2: `M110 190 L${X.II} 140 L${X.Q} 130 L${X.III} 130 L${X.c} 105 L${X.IV} 130 L${X.O} 180`,
};

export default function Chain() {
  const [door, setDoor] = useState("NADH");
  const pumps = door === "NADH" ? ["I", "III", "IV"] : ["III", "IV"];
  return (
    <figure className="ld-chain">
      <div className="ld-doors">
        {Object.keys(PATH).map((k) => <button key={k} type="button" aria-pressed={door === k} onClick={() => setDoor(k)}>Start with {k}</button>)}
      </div>
      <svg viewBox="0 0 450 220" role="img" aria-label={`Electrons from ${door} pass along the chain to oxygen; protons are pushed across at complexes ${pumps.join(", ")}.`}>
        <rect x="0" y="100" width="450" height="60" className="mem" />
        {["I", "II", "III", "IV"].map((k) => (
          <g key={k} className={`cx${pumps.includes(k) ? " on" : ""}`}>
            <rect x={X[k] - 24} y={k === "II" ? 122 : 92} width="48" height={k === "II" ? 46 : 76} rx="14" />
            <text x={X[k]} y="150">{k}</text>
          </g>
        ))}
        <circle cx={X.Q} cy="130" r="13" className="shut" /><text x={X.Q} y="134">Q</text>
        <circle cx={X.c} cy="92" r="11" className="shut" /><text x={X.c} y="96">c</text>
        {pumps.map((k, i) => (
          <circle key={door + k} cx={X[k] + 14} r="6" cy="180" className="proton" style={{ animationDelay: `${i * 0.6}s` }} />
        ))}
        <circle key={door} r="7" className="electron" style={{ offsetPath: `path('${PATH[door]}')` }} />
        <text x="398" y="200">O₂ → water</text>
        <text x={door === "NADH" ? 24 : 112} y="212">{door}</text>
        <text x="80" y="30">protons pile up on this side</text>
      </svg>
      <figcaption>Yellow dot: the electrons. Blue dots: protons being pushed across the membrane. A sketch, not to scale.</figcaption>
    </figure>
  );
}
