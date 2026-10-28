// swipe: drag a claim card right for "true", left for "false", up for "kind of". The three buttons do the same for
// keyboards and reduced motion. Instant feedback with the truth and the source. Plants a sprout when the stack is done.
// Item shape: { claim | text, verdict: true | false | "kind of", truth | why, src }
import { useState } from "react";
import { motion, AnimatePresence, useMotionValue, useTransform } from "framer-motion";
import { useReducedMotion } from "../motion";
import { CheckpointCard, SourcePill } from "../bitsLite";
import { plant } from "../gardenStore";

const toV = (v) => (v === true || /^(true|yes|fact)$/i.test(String(v)) ? "true" : v === false || /^(false|myth|busted|no)$/i.test(String(v)) ? "false" : "kind");

export const normSwipe = (it) => ({
  ...it,
  text: it.claim || it.text || it.myth || it.q,
  verdict: toV(it.verdict ?? it.answer),
  why: it.truth || it.why,
});

const EXIT = { true: { x: 440, rotate: 22 }, false: { x: -440, rotate: -22 }, kind: { y: -420, rotate: 4 } };

function TopCard({ item, onDecide, reduced, labels }) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotate = useTransform(x, [-220, 220], [-16, 16]);
  const yes = useTransform(x, [20, 120], [0, 1]);
  const no = useTransform(x, [-120, -20], [1, 0]);
  const kind = useTransform(y, [-120, -20], [1, 0]);
  return (
    <motion.div className="st-swipe-card is-top" style={reduced ? undefined : { x, y, rotate }}
      drag={!reduced} dragConstraints={{ left: 0, right: 0, top: 0, bottom: 0 }} dragElastic={0.85}
      onDragEnd={(e, info) => {
        const { x: ox, y: oy } = info.offset;
        if (oy < -100 && Math.abs(oy) > Math.abs(ox)) onDecide("kind");
        else if (ox > 110 || info.velocity.x > 650) onDecide("true");
        else if (ox < -110 || info.velocity.x < -650) onDecide("false");
      }}
      initial={reduced ? false : { scale: 0.92, y: 16, opacity: 0 }} animate={{ scale: 1, y: 0, opacity: 1 }}
      exit={(dir) => (reduced ? { opacity: 0 } : { ...EXIT[dir], opacity: 0, transition: { duration: 0.35 } })}
      transition={{ type: "spring", stiffness: 260, damping: 22 }}>
      {!reduced && <motion.span className="st-stamp st-stamp-yes" style={{ opacity: yes }}>{labels.true}</motion.span>}
      {!reduced && <motion.span className="st-stamp st-stamp-no" style={{ opacity: no }}>{labels.false}</motion.span>}
      {!reduced && <motion.span className="st-stamp st-stamp-kind" style={{ opacity: kind }}>{labels.kind}</motion.span>}
      <p>{item.text}</p>
    </motion.div>
  );
}

export default function Swipe({ cp, id, ui }) {
  const items = (cp.items || []).map(normSwipe);
  const reduced = useReducedMotion();
  const [i, setI] = useState(0);
  const [dir, setDir] = useState("true");
  const [results, setResults] = useState([]);
  const [fire, setFire] = useState(0);
  const labels = { true: cp.trueLabel || "True", false: cp.falseLabel || "False", kind: cp.kindLabel || "Kind of" };

  const decide = (said) => {
    const it = items[i];
    if (!it) return;
    const right = said === it.verdict;
    setDir(said);
    setResults((r) => [...r, { ...it, said, right }]);
    if (right) setFire((f) => f + 1);
    if (i + 1 >= items.length) plant(id, "sprout");
    setI(i + 1);
  };
  const last = results[results.length - 1];
  const done = i >= items.length && items.length > 0;

  return (
    <CheckpointCard kicker={cp.kicker} title={cp.title} intro={cp.intro || ui?.checkpoint?.swipeIntro} success={fire} className="st-cp-swipe">
      <div className="st-swipe">
        <div className="st-swipe-stack">
          {items.slice(i + 1, i + 3).map((it, k) => (
            <div key={i + 1 + k} className="st-swipe-card is-under" style={{ "--k": k + 1, zIndex: 3 - k }} aria-hidden="true"><p>{it.text}</p></div>
          ))}
          <AnimatePresence custom={dir}>
            {items[i] && <TopCard key={i} item={items[i]} onDecide={decide} reduced={reduced} labels={labels} />}
          </AnimatePresence>
          {done && <div className="st-swipe-done"><span aria-hidden="true">✿</span></div>}
        </div>
        {items[i] && (
          <div className="st-swipe-btns" role="group" aria-label={items[i].text}>
            <button type="button" className="st-btn st-btn-no" onClick={() => decide("false")}>← {labels.false}</button>
            <button type="button" className="st-btn st-btn-kind" onClick={() => decide("kind")}>↑ {labels.kind}</button>
            <button type="button" className="st-btn st-btn-yes" onClick={() => decide("true")}>{labels.true} →</button>
          </div>
        )}
      </div>
      {last && (
        <div className={`st-q-why ${last.right ? "is-right" : "is-wrong"}`} role="status" key={results.length}>
          <b>{last.right ? (ui?.checkpoint?.quizRight || "Yes.") : `${ui?.checkpoint?.quizWrong || "Not quite."} ${labels[last.verdict]}.`}</b>{" "}
          <i>{last.text}</i> {last.why}
          {last.src && <SourcePill src={last.src} />}
        </div>
      )}
      {done && <p className="st-cp-done" role="status">{cp.success || ui?.checkpoint?.swipeDone}</p>}
    </CheckpointCard>
  );
}
