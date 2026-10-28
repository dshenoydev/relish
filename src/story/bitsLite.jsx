// The light shared pieces (no atlas imports): source pill, leaf confetti, the checkpoint card, export buttons.
// Split from bits.jsx so the mini-articles can use them without loading the atlas data.
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useReducedMotion } from "./motion";
import { EXPORT_TARGETS, canShare, runExport } from "./exportCore";
import Icon from "../ui/Icon.jsx";

export function SourcePill({ src, className = "" }) {
  if (!src?.url) return null;
  return (
    <a className={`st-src ${className}`} href={src.url} target="_blank" rel="noopener noreferrer" title={src.title}>
      <span className="st-src-dot" aria-hidden="true" />
      <span className="st-src-t">{src.title || "Source"}</span>
      <span aria-hidden="true"> ↗</span>
    </a>
  );
}

const LEAF_COLORS = ["var(--olive)", "var(--moss)", "var(--ochre)", "var(--oxblood)", "var(--g-pea)"];

/** Tiny leaves that burst out from the centre each time `fire` changes (and is truthy). */
export function LeafBurst({ fire }) {
  const reduced = useReducedMotion();
  const [bursts, setBursts] = useState([]);
  useEffect(() => {
    if (!fire || reduced) return;
    const id = `${fire}-${Date.now()}`;
    const leaves = Array.from({ length: 16 }, (_, i) => {
      const a = (i / 16) * Math.PI * 2 + Math.random() * 0.4;
      const d = 70 + Math.random() * 90;
      return { x: Math.cos(a) * d, y: Math.sin(a) * d * 0.8 - 30, r: Math.random() * 540 - 270, c: LEAF_COLORS[i % LEAF_COLORS.length], s: 0.7 + Math.random() * 0.6 };
    });
    setBursts((b) => [...b, { id, leaves }]);
    const t = setTimeout(() => setBursts((b) => b.filter((x) => x.id !== id)), 1400);
    return () => clearTimeout(t);
  }, [fire, reduced]);
  return (
    <span className="st-burst" aria-hidden="true">
      <AnimatePresence>
        {bursts.map((b) => b.leaves.map((l, i) => (
          <motion.svg key={`${b.id}-${i}`} viewBox="0 0 12 12" className="st-leaf"
            initial={{ x: 0, y: 0, rotate: 0, scale: 0, opacity: 1 }}
            animate={{ x: l.x, y: [0, l.y, l.y + 60], rotate: l.r, scale: l.s, opacity: [1, 1, 0] }}
            transition={{ duration: 1.25, ease: "easeOut", times: [0, 0.55, 1] }}
            exit={{ opacity: 0 }}>
            <path d="M1 11 C1 5 5 1 11 1 C11 7 7 11 1 11 Z" fill={l.c} />
            <path d="M1 11 L8 4" stroke="var(--ink)" strokeWidth="0.6" opacity="0.4" />
          </motion.svg>
        )))}
      </AnimatePresence>
    </span>
  );
}

/** The checkpoint card: lands with a spring when it scrolls in; leaves burst when `success` changes. */
export function CheckpointCard({ kicker, title, intro, success, children, className = "" }) {
  const reduced = useReducedMotion();
  const Inner = (
    <>
      <LeafBurst fire={success} />
      {(kicker || title) && (
        <header className="st-cp-head">
          {kicker && <span className="st-cp-kicker">{kicker}</span>}
          {title && <h3 className="st-cp-title">{title}</h3>}
        </header>
      )}
      {intro && <p className="st-cp-intro">{intro}</p>}
      {children}
    </>
  );
  if (reduced) return <section className={`st-cp ${className}`}>{Inner}</section>;
  return (
    <motion.section
      className={`st-cp ${className}`}
      initial={{ opacity: 0, y: 80, scale: 0.94, rotate: -1.8 }}
      whileInView={{ opacity: 1, y: 0, scale: 1, rotate: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ type: "spring", stiffness: 230, damping: 17, mass: 1 }}
    >
      {Inner}
    </motion.section>
  );
}

/** A row of export buttons driven by EXPORT_TARGETS. getPayload() is called on click.
 *  Optional `icons`: { id: iconName } (src/ui/Icon.jsx names) shown before each label. */
export function ExportRow({ ids, getPayload, ui, onDone, labels = {}, icons }) {
  const [note, setNote] = useState("");
  const share = canShare();
  const shown = ids.filter((id) => EXPORT_TARGETS[id] && !(EXPORT_TARGETS[id].needsShare && !share));
  return (
    <div className="st-export">
      <div className="st-ex-row">
        {shown.map((id) => {
          const t = EXPORT_TARGETS[id];
          return (
            <button key={id} type="button" className={`st-btn st-ex-${id}${t.caution ? " is-best" : ""}`}
              onClick={async () => { const m = await runExport(id, getPayload(id), ui); setNote(m); onDone?.(id); }}>
              {icons?.[id] && <Icon name={icons[id]} size={16} />}
              {labels[id] || t.label}
              {t.caution && <span className="st-best" title="No official import: this copies the list and opens the site">β</span>}
            </button>
          );
        })}
      </div>
      <p className="st-ex-status" role="status" aria-live="polite">{note}</p>
    </div>
  );
}
