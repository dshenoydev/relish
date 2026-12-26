// At the end of an article: marks it read once the end has been reached and enough time has passed for its length,
// or when you tick it yourself. Always clearable. No streaks, no nagging.
import { useEffect, useRef, useState } from "react";
import { load, put, clearAll, minSeconds, progress, EVENT } from "./store.js";
import { add as addInsight } from "../insights/store.js";
import { earn } from "../insights/nourish.js";

export default function ReadControl({ slug, words, title, noPoints = false }) {
  const ref = useRef(null);
  const [rec, setRec] = useState(() => load()[slug]);
  useEffect(() => {
    const sync = () => setRec(load()[slug]);
    sync(); window.addEventListener(EVENT, sync); return () => window.removeEventListener(EVENT, sync);
  }, [slug]);
  useEffect(() => {
    const need = minSeconds(words);
    let seconds = load()[slug]?.t || 0, far = 0, end = false;
    const look = () => {
      const box = ref.current?.getBoundingClientRect(); if (!box) return;
      const whole = box.top + window.scrollY - window.innerHeight;
      far = Math.max(far, whole > 0 ? Math.min(1, window.scrollY / whole) : 1);
      if (box.top < window.innerHeight) end = true;
    };
    const tick = () => {
      if (document.visibilityState !== "visible") return;
      seconds += 2; look();
      const was = load()[slug];
      if (was?.done || was?.off) return;
      const done = end && seconds >= need;
      put(slug, { t: seconds, p: done ? 1 : Math.max(was?.p || 0, Math.min(0.95, progress(far, seconds, need))), done });
      // the insights basket; sensitive pages pass no title, so they never enter it
      if (done && title) addInsight({ id: `article:${slug}`, kind: "article", ref: slug, title });
      // nourishment points: once per article, for reaching the end with enough time (never on quiet pages)
      if (done && title && !noPoints) earn("article", slug, title);
    };
    window.addEventListener("scroll", look, { passive: true });
    const id = setInterval(tick, 2000);
    return () => { clearInterval(id); window.removeEventListener("scroll", look); };
  }, [slug, words, noPoints]);
  const done = !!rec?.done;
  return (
    <div className="rd" ref={ref}>
      <button type="button" aria-pressed={done} onClick={() => put(slug, done ? { done: false, off: true, p: 0, t: 0 } : { done: true, off: false, p: 1 })}>
        {done ? "✓ Read" : "Mark as read"}
      </button>
      <button type="button" className="rd-clear" onClick={clearAll}>Clear my progress</button>
      <small>Your ticks are kept in this browser only.</small>
    </div>
  );
}
