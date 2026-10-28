// The scroll engine (light: no atlas imports; scrolly.jsx re-exports it): a chapter is a sticky scene with steps that scroll over it (the NYT pattern).
// - Desktop: two columns; the scene sticks on the left or right (alternating by chapter), steps scroll beside it.
// - Mobile: the scene is full-bleed and sticky behind; steps scroll over it as translucent cards.
// The active step is the one crossing the middle of the viewport (IntersectionObserver). Scenes get
// { cue, active, count, progress (section MotionValue 0..1), stepProgress (MotionValue 0..1 within the active step), reduced }.
import { useEffect, useRef, useState } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { useReducedMotion } from "./motion";
import { SourcePill } from "./bitsLite";
import { SceneCtx } from "./sceneCtx";

/** Scroll progress (0..1) of a section; by default from its top hitting the viewport top to its bottom hitting the bottom. */
export function useSectionProgress(ref, offset = ["start start", "end end"]) {
  const { scrollYProgress } = useScroll({ target: ref, offset });
  return scrollYProgress;
}

/** Index of the step element currently crossing the viewport's middle. */
export function useActiveStep(count) {
  const refs = useRef([]);
  const [active, setActive] = useState(0);
  useEffect(() => {
    const els = refs.current.slice(0, count).filter(Boolean);
    if (!els.length || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver((es) => {
      for (const e of es) if (e.isIntersecting) setActive(Number(e.target.dataset.step) || 0);
    }, { rootMargin: "-48% 0px -48% 0px", threshold: 0 });
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [count]);
  return [active, (i) => (el) => { refs.current[i] = el; }];
}

const spring = { type: "spring", stiffness: 140, damping: 19, mass: 0.9 };

function Step({ step, i, setRef, isActive, icon, reduced }) {
  const dir = i % 2 ? 1 : -1;
  const body = (
    <>
      {icon && <span className="st-step-icon" aria-hidden="true">{icon}</span>}
      <p className="st-step-text">{step.text}</p>
      {step.fact?.src?.url && <SourcePill src={step.fact.src} />}
    </>
  );
  return (
    <div className="st-step-slot" ref={setRef(i)} data-step={i}>
      {reduced ? (
        <article className={`st-step${isActive ? " is-active" : ""}`}>{body}</article>
      ) : (
        <motion.article
          className={`st-step${isActive ? " is-active" : ""}`}
          initial={{ opacity: 0, x: dir * 70, rotate: dir * 1.6, scale: 0.97 }}
          whileInView={{ opacity: 1, x: 0, rotate: 0, scale: 1 }}
          viewport={{ amount: 0.45, margin: "0px 0px -10% 0px" }}
          transition={spring}
        >
          {body}
        </motion.article>
      )}
    </div>
  );
}

export function Scrolly({ steps = [], side = "left", Scene, sceneProps = {}, icons = [] }) {
  const ref = useRef(null);
  const reduced = useReducedMotion();
  const [active, setRef] = useActiveStep(steps.length);
  const progress = useSectionProgress(ref);
  const activeRef = useRef(0);
  activeRef.current = active;
  const n = Math.max(1, steps.length);
  const stepProgress = useTransform(progress, (p) => Math.min(1, Math.max(0, p * n - activeRef.current)));
  const cue = steps[active]?.cue || "";

  return (
    <div ref={ref} className={`st-scrolly st-side-${side}`}>
      <div className="st-scene" aria-hidden="true">
        <div className="st-scene-inner">
          <SceneCtx.Provider value={{ active, count: steps.length }}>
            {Scene && <Scene cue={cue} active={active} count={steps.length} steps={steps} progress={progress} stepProgress={stepProgress} reduced={!!reduced} {...sceneProps} />}
          </SceneCtx.Provider>
        </div>
      </div>
      <div className="st-steps">
        {steps.map((s, i) => (
          <Step key={i} step={s} i={i} setRef={setRef} isActive={i === active} icon={icons.length ? icons[i % icons.length] : null} reduced={reduced} />
        ))}
      </div>
    </div>
  );
}

const isDeva =(s) => /[ऀ-ॿ]/.test(s || "");

export function HandSprinkle({ hand }) {
  if (!hand?.word) return null;
  return (
    <span className="st-hand">
      <span className="st-hand-word" lang={isDeva(hand.word) ? "hi" : "hi-Latn"}>{hand.word}</span>
      {hand.latin && <span className="st-hand-latin" lang="hi-Latn">{hand.latin}</span>}
      {hand.gloss && <span className="st-hand-gloss">{hand.gloss}</span>}
    </span>
  );
}
