// The search box shows what it can do: it types a real question, waits, deletes it and types the next. Every question
// is checked by scripts/alive/check-alive.mjs to find a strong match in the finder. Drawn over the empty input and
// hidden from screen readers (the box keeps its own label). Reduced motion: whole questions, swapped every 4 seconds.
import { useEffect, useRef } from "react";
import { useReducedMotion } from "../story/motion";
import LINES from "./typewriter.json";

export default function Typewriter({ world }) {
  const el = useRef(null);
  const calm = useReducedMotion();
  useEffect(() => {
    const lines = LINES[world] || LINES.real;
    let n = 0, i = 0, dir = 1, t;
    const put = (s) => { if (el.current) el.current.textContent = s; };
    const tick = () => {
      const s = lines[n % lines.length];
      if (calm) { put(s); n += 1; t = setTimeout(tick, 4000); return; }
      if (document.hidden) { t = setTimeout(tick, 600); return; }
      i += dir; put(s.slice(0, i));
      let wait = dir > 0 ? 42 + Math.random() * 46 : 20;
      if (dir > 0 && i >= s.length) { dir = -1; wait = 1900; }
      else if (dir < 0 && i <= 0) { dir = 1; n += 1; wait = 380; }
      t = setTimeout(tick, wait);
    };
    t = setTimeout(tick, calm ? 0 : 500);
    return () => clearTimeout(t);
  }, [world, calm]);
  return <span className="fd-type" aria-hidden="true"><span ref={el} /><i /></span>;
}
