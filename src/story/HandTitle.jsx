// A chapter title written in by pen: Caveat, revealed left to right with a clip-path wipe while a small nib rides
// the leading edge. Triggers once when it scrolls into view. Reduced motion: shown at once, no nib.
import { useEffect, useRef } from "react";
import { motion, useInView, useMotionValue, useTransform, animate } from "framer-motion";
import { useReducedMotion } from "./motion";

export function Nib() {
  return (
    <svg viewBox="0 0 24 40" className="st-nib-svg" aria-hidden="true">
      <path d="M8 0 h8 v14 l-4 4 l-4 -4 Z" fill="var(--ink)" />
      <path d="M8 14 L12 38 L16 14 Z" fill="var(--ochre)" stroke="var(--ink)" strokeWidth="1.2" strokeLinejoin="round" />
      <path d="M12 22 V36" stroke="var(--ink)" strokeWidth="0.9" />
      <circle cx="12" cy="22" r="1.4" fill="var(--ink)" />
    </svg>
  );
}

export default function HandTitle({ text, id, as: Tag = "h2", className = "", duration }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const reduced = useReducedMotion();
  const p = useMotionValue(reduced ? 1 : 0);
  const clip = useTransform(p, (v) => `inset(-30% ${Math.max(0, 100 - v * 100)}% -30% -4%)`);
  const nibLeft = useTransform(p, (v) => `${v * 100}%`);
  const nibOpacity = useTransform(p, [0, 0.03, 0.94, 1], [0, 1, 1, 0]);
  const nibY = useTransform(p, (v) => `${Math.sin(v * Math.PI * 9) * 10 - 6}%`);

  useEffect(() => {
    if (reduced) { p.set(1); return; }
    if (!inView) return;
    const len = String(text || "").length;
    const c = animate(p, 1, { duration: duration ?? Math.min(2.4, 0.5 + len * 0.06), ease: [0.45, 0.05, 0.4, 1] });
    return () => c.stop();
  }, [inView, reduced, text, duration, p]);

  return (
    <Tag id={id} ref={ref} className={`st-hand-title ${className}`}>
      <span className="sr-only">{text}</span>
      <span className="st-ht-wrap" aria-hidden="true">
        <motion.span className="st-ht-ink" style={{ clipPath: clip, WebkitClipPath: clip }}>{text}</motion.span>
        {!reduced && (
          <motion.span className="st-nib" style={{ left: nibLeft, opacity: nibOpacity, y: nibY }}>
            <Nib />
          </motion.span>
        )}
      </span>
    </Tag>
  );
}
