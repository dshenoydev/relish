import { useEffect, useRef, useState } from "react";
import { ART, artReady, artSrc } from "./art";
import { subscribe, whileVisible, reducedMotion } from "./wind";

// A painted illustration printed onto the paper: multiplied into the cream, grained, with a soft irregular edge, and a
// little parallax while it is on screen. Renders nothing until its manifest entry is ready, and hides if the file fails.
export default function Art({ name, alt, variant, className = "" }) {
  const a = ART[name];
  const [failed, setFailed] = useState(false);
  const ref = useRef(null);
  const ok = artReady(name) && !failed;

  useEffect(() => {
    const el = ref.current;
    if (!ok || !el || reducedMotion()) return;
    return whileVisible(el, () => {
      let top = 0, h = 0, last = NaN;
      return subscribe({
        el,
        read(s) { const b = el.getBoundingClientRect(); top = b.top; h = b.height; },
        write(s) {
          const p = Math.round(Math.max(-1, Math.min(1, (top + h / 2 - s.vh / 2) / s.vh)) * 200) / 200;
          if (p !== last) { last = p; el.style.setProperty("--par", p); }
        },
      });
    }, "80px 0px");
  }, [ok]);

  if (!ok) return null;
  const [w, h] = a.aspect.split("/").map((n) => parseFloat(n));
  const text = alt ?? a.alt ?? "";
  // decorative unless the manifest gives it something worth reading aloud
  return (
    <figure ref={ref} className={`art art-${variant || a.variant || "torn"} ${className}`} style={{ aspectRatio: a.aspect }} aria-hidden={text ? undefined : "true"}>
      <span className="art-frame">
        <img src={artSrc(name)} alt={text} loading="lazy" decoding="async" width={w * 100} height={h * 100}
          onError={() => setFailed(true)} />
      </span>
    </figure>
  );
}
