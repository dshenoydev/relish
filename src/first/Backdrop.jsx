// The tint (and faint picture) behind each first-visit question (ask C108; data and rules in ./backdrop.js).
// Each change adds a new layer that fades in over the old one (first.css, 400 ms); the old layer is dropped when the fade
// is over. With reduced motion or "Keep things still" the CSS fade is off, so the swap is instant. Decoration only.
import { useEffect, useRef, useState } from "react";
import { BACKDROP, MODE, FADE_MS } from "./backdrop.js";

const still = () => !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

export default function Backdrop({ k }) {
  const n = useRef(0);
  const [layers, setLayers] = useState(() => [{ k, n: 0 }]);
  useEffect(() => {
    setLayers((ls) => (ls[ls.length - 1].k === k ? ls : [...ls.slice(-1), { k, n: ++n.current }]));
  }, [k]);
  useEffect(() => {
    if (layers.length < 2) return undefined;
    const t = setTimeout(() => setLayers((ls) => ls.slice(-1)), still() ? 0 : FADE_MS + 50);
    return () => clearTimeout(t);
  }, [layers]);
  if (MODE === "off") return null;
  return (
    <div className="fv-bd" aria-hidden="true">
      {layers.map((l) => {
        const b = BACKDROP[l.k] || BACKDROP.why;
        const pic = MODE === "colour-picture" && b.pic ? `url(/tour/${b.pic}.webp)` : "none";
        return <div key={l.n} className="fv-bd-l" data-k={l.k} style={{ "--fv-bd-tone": `var(${b.tone})`, "--fv-bd-pct": `${b.pct}%`, "--fv-bd-img": pic }} />;
      })}
    </div>
  );
}
