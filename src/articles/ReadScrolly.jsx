// The article reading engine ("big read", docs/articles-reading.md). Each step is a tall slot whose text block sticks
// while its beats (sentences) appear one scroll at a time; the scene (art + cue sticker) sits beside the text on
// desktop and tucks into the bottom corner on phones, so the words stay big and the pictures stay in the background.
// Reduced motion and "just the text" show every beat at once. Screen readers always get the whole step.
import { useRef, useState } from "react";
import { useScroll, useMotionValueEvent } from "framer-motion";
import { useReducedMotion } from "../story/motion";
import { useActiveStep } from "../story/scrollyCore";
import { SourcePill } from "../story/bitsLite";
import { SceneCtx } from "../story/sceneCtx";
import { beatsOf, markParts } from "./beats";

function Beats({ beats, mark, shown }) {
  let marked = false;
  return beats.map((b, k) => {
    const parts = !marked ? markParts(b, mark) : null;
    if (parts) marked = true;
    const state = k < shown - 1 ? "is-past" : k === shown - 1 ? "is-now" : "is-next";
    return (
      <span key={k} className={`rd-beat ${state}`}>
        {parts ? <>{parts[0]}<mark className="rd-mark">{parts[1]}</mark>{parts[2]}</> : b}
        {k < beats.length - 1 ? " " : ""}
      </span>
    );
  });
}

function Step({ step, i, setRef, isActive, icon, still }) {
  const beats = beatsOf(step);
  const slot = useRef(null);
  const [shown, setShown] = useState(still ? beats.length : 1);
  const { scrollYProgress } = useScroll({ target: slot, offset: ["start 70%", "end end"] });
  useMotionValueEvent(scrollYProgress, "change", (p) => {
    if (still) return;
    const n = Math.min(beats.length, 1 + Math.floor(p * 1.25 * beats.length));
    setShown((s) => Math.max(s, n));
  });
  const all = still || shown >= beats.length;
  return (
    <div className="rd-slot" ref={(el) => { slot.current = el; setRef(i)(el); }} data-step={i} style={{ "--beats": beats.length }}>
      <article className={`rd-step${isActive ? " is-active" : ""}${all ? " is-done" : ""}`}>
        {icon && <span className="rd-icon" aria-hidden="true">{icon}</span>}
        <p className="rd-text"><Beats beats={beats} mark={step.mark} shown={still ? beats.length : shown} /></p>
        {step.fact?.src?.url && <div className={`rd-src${all ? " is-on" : ""}`}><SourcePill src={step.fact.src} /></div>}
      </article>
    </div>
  );
}

export default function ReadScrolly({ steps = [], side = "left", Scene, sceneProps = {}, icons = [], still = false }) {
  const reduced = useReducedMotion();
  const [active, setRef] = useActiveStep(steps.length);
  const cue = steps[active]?.cue || "";
  return (
    <div className={`rd-scrolly rd-side-${side}`}>
      <div className="rd-scene" aria-hidden="true">
        <SceneCtx.Provider value={{ active, count: steps.length }}>
          {Scene && <Scene cue={cue} active={active} count={steps.length} steps={steps} reduced={!!reduced} {...sceneProps} />}
        </SceneCtx.Provider>
      </div>
      <div className="rd-steps">
        {steps.map((s, i) => (
          <Step key={i} step={s} i={i} setRef={setRef} isActive={i === active} icon={icons[i] || null} still={still || !!reduced} />
        ))}
      </div>
    </div>
  );
}
