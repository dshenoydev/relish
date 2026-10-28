import { memo, useEffect, useRef } from "react";
import { subscribe } from "./wind";

// Reading progress as a seedling in the top bar: seed → sprout → plant → flowering.
const STAGES = [0.04, 0.3, 0.75]; // progress at which each next stage begins

function Sprout() {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let stage = -1, grow = -1;
    return subscribe({
      el,
      write(s) {
        const st = STAGES.filter((t) => s.progress >= t).length;
        if (st !== stage) { stage = st; el.dataset.stage = st; }
        const g = Math.round(s.progress * 100) / 100;
        if (g !== grow) { grow = g; el.style.setProperty("--grow", g); }
      },
    });
  }, []);
  return (
    <span ref={ref} className="sprout" data-stage="0" aria-hidden="true">
      <svg viewBox="0 0 28 28" focusable="false">
        <path className="sp-soil" d="M3 24.5 C8 23.4 12 24.2 15 23.8 C19 23.3 22 24.4 25 23.9" />
        <ellipse className="sp-seed" cx="14" cy="22.6" rx="3" ry="2" />
        <g className="sp-plant">
          <path className="sp-stem" d="M14 23 C14 19 13.4 15 14 9" />
          <path className="sp-leaf sp-l1" d="M14 18 C11 18 8 16 7.4 13.4 C10.4 13.2 13 15 14 18 Z" />
          <path className="sp-leaf sp-l2" d="M14 16 C17 16 20 14 20.6 11.4 C17.6 11.2 15 13 14 16 Z" />
          <path className="sp-leaf sp-l3" d="M14 12.4 C11.6 12 9.8 10.2 9.6 8 C12 8.2 13.6 10 14 12.4 Z" />
          <g className="sp-flower">
            <circle cx="14" cy="5.4" r="2.2" /><circle cx="11.4" cy="7.4" r="2.2" /><circle cx="16.6" cy="7.4" r="2.2" />
            <circle cx="12.4" cy="10" r="2" /><circle cx="15.6" cy="10" r="2" /><circle className="sp-heart" cx="14" cy="7.8" r="1.5" />
          </g>
        </g>
      </svg>
    </span>
  );
}

export default memo(Sprout);
