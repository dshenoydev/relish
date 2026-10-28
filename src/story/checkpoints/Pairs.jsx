// pairs: "match or clash?" Each pair card (a + b) goes into the Match bin or the Clash bin. Drag a card onto a bin,
// or use its two buttons (keyboard and reduced motion use the buttons). Instant feedback with the why and the source.
// Plants a sprout once every card is placed.
// Copy shape: { intro, success, matchLabel?, clashLabel?, pairs | items: [{ a, b, verdict: "match" | "clash", why, src }] }
import { useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useReducedMotion } from "../motion";
import { CheckpointCard, SourcePill } from "../bits";
import { plant } from "../gardenStore";

export const normPairs = (cp) => (cp.pairs || cp.items || []).map((p, i) => (Array.isArray(p)
  ? { i, a: p[0], b: p[1], verdict: "match" }
  : { i, a: p.a ?? p.left, b: p.b ?? p.right, verdict: /clash|repel|no/i.test(String(p.verdict ?? p.kind ?? "match")) ? "clash" : "match", why: p.why, src: p.src }));

function Spark({ clash }) {
  return (
    <svg viewBox="0 0 24 24" className={`st-pair-ico ${clash ? "is-clash" : ""}`} aria-hidden="true">
      {clash
        ? <path d="M6 6 L18 18 M18 6 L6 18" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
        : <path d="M12 2 L14 9 L21 12 L14 15 L12 22 L10 15 L3 12 L10 9 Z" fill="currentColor" />}
    </svg>
  );
}

export default function Pairs({ cp, id, ui }) {
  const pairs = useMemo(() => normPairs(cp), [cp]);
  const reduced = useReducedMotion();
  const [placed, setPlaced] = useState({}); // i -> "match" | "clash" (what the reader chose)
  const [fire, setFire] = useState(0);
  const [last, setLast] = useState(null);
  const [hot, setHot] = useState(null);
  const bins = { match: useRef(null), clash: useRef(null) };
  const labels = { match: cp.matchLabel || "Match", clash: cp.clashLabel || "Clash" };

  const place = (p, choice) => {
    if (placed[p.i]) return;
    const next = { ...placed, [p.i]: choice };
    setPlaced(next);
    setLast(p.i);
    if (choice === p.verdict) setFire((f) => f + 1);
    if (Object.keys(next).length === pairs.length) plant(id, "sprout");
  };
  const binAt = (pt) => {
    const x = pt.x - window.scrollX, y = pt.y - window.scrollY;
    for (const k of ["match", "clash"]) {
      const r = bins[k].current?.getBoundingClientRect();
      if (r && x >= r.left && x <= r.right && y >= r.top && y <= r.bottom) return k;
    }
    return null;
  };

  const todo = pairs.filter((p) => !placed[p.i]);
  const lastPair = pairs.find((p) => p.i === last);
  const allDone = todo.length === 0 && pairs.length > 0;

  return (
    <CheckpointCard kicker={cp.kicker} title={cp.title} intro={cp.intro || ui?.checkpoint?.pairsIntro} success={fire} className="st-cp-pairs">
      <div className="st-pairs">
        <ul className="st-pair-cards">
          <AnimatePresence initial={false}>
            {todo.map((p) => (
              <motion.li key={p.i} layout={!reduced} className="st-pair-card"
                drag={!reduced} dragSnapToOrigin dragElastic={0.7} whileDrag={{ scale: 1.05, rotate: -2, zIndex: 20 }}
                onDrag={(e, info) => setHot(binAt(info.point))}
                onDragEnd={(e, info) => { setHot(null); const k = binAt(info.point); if (k) place(p, k); }}
                exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.6, transition: { duration: 0.25 } }}>
                <span className="st-pair-ab"><b>{p.a}</b><span aria-hidden="true"> + </span><span className="sr-only"> with </span><b>{p.b}</b></span>
                <span className="st-pair-btns">
                  <button type="button" className="st-btn st-btn-sm" onClick={() => place(p, "match")}>{labels.match}</button>
                  <button type="button" className="st-btn st-btn-sm st-btn-ghost" onClick={() => place(p, "clash")}>{labels.clash}</button>
                </span>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
        <div className="st-bins">
          {["match", "clash"].map((k) => (
            <div key={k} ref={bins[k]} className={`st-bin st-bin-${k}${hot === k ? " is-hot" : ""}`}>
              <span className="st-bin-l"><Spark clash={k === "clash"} /> {labels[k]}</span>
              <ul>
                {pairs.filter((p) => placed[p.i] === k).map((p) => (
                  <motion.li key={p.i} className={p.verdict === k ? "is-right" : "is-wrong"}
                    initial={reduced ? false : { scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: "spring", stiffness: 320, damping: 16 }}>
                    {p.a} + {p.b}
                  </motion.li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
      {lastPair && (
        <div key={last} className={`st-q-why ${placed[last] === lastPair.verdict ? "is-right" : "is-wrong"}`} role="status">
          <b>{placed[last] === lastPair.verdict ? (ui?.checkpoint?.quizRight || "Yes.") : `${ui?.checkpoint?.quizWrong || "Not quite."} ${labels[lastPair.verdict]}.`}</b> {lastPair.why}
          {lastPair.src && <SourcePill src={lastPair.src} />}
        </div>
      )}
      {allDone && <p className="st-cp-done" role="status">{cp.success || ui?.checkpoint?.pairsDone}</p>}
    </CheckpointCard>
  );
}
