// reframe: tap the thought that sounds like you; the reframe (and a small thing to try) unfolds. "Save" sends it to
// the notes app through the share sheet, or copies it, and puts it in the basket. Saving plants a fruit.
// Copy shape: { intro, saveLabel, success, items: [{ thought, reframe, tryThis?, src }] }
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useReducedMotion } from "../motion";
import { CheckpointCard, SourcePill } from "../bits";
import { plant, stash } from "../gardenStore";
import { runExport } from "../exports";

export default function Reframe({ cp, id, ui }) {
  const items = cp.items || cp.options || [];
  const reduced = useReducedMotion();
  const [pick, setPick] = useState(null);
  const [note, setNote] = useState("");
  const [fire, setFire] = useState(0);
  const it = pick != null ? items[pick] : null;

  const save = async () => {
    if (!it) return;
    const text = [`“${it.thought}”`, "", it.reframe, it.tryThis ? `\n${it.tryThis}` : "", it.src?.url ? `\n${it.src.title}: ${it.src.url}` : ""].filter((l) => l !== "").join("\n");
    const m = await runExport("notes", { title: it.thought, text, slug: "relish-reframe" }, ui);
    stash("reframe", { title: it.thought, text, kind: "reframe" });
    plant(id, "fruit");
    setFire((f) => f + 1);
    setNote(cp.success || m);
  };

  return (
    <CheckpointCard kicker={cp.kicker} title={cp.title} intro={cp.intro || ui?.checkpoint?.reframeIntro} success={fire} className="st-cp-reframe">
      <ul className="st-thoughts">
        {items.map((x, i) => (
          <li key={i}>
            <motion.button type="button" className={`st-thought${pick === i ? " is-on" : ""}`} aria-pressed={pick === i} aria-expanded={pick === i}
              onClick={() => { setPick(i); setNote(""); }} whileHover={reduced ? undefined : { y: -3, rotate: i % 2 ? 1 : -1 }}>
              <span aria-hidden="true" className="st-thought-tail" />{x.thought}
            </motion.button>
          </li>
        ))}
      </ul>
      <AnimatePresence mode="wait">
        {it && (
          <motion.div key={pick} className="st-reframe" initial={reduced ? false : { opacity: 0, y: 18, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduced ? undefined : { opacity: 0, y: -10 }} transition={{ type: "spring", stiffness: 240, damping: 20 }}>
            <p className="st-reframe-text">{it.reframe}</p>
            {it.tryThis && <p className="st-reframe-try">{it.tryThis}</p>}
            <SourcePill src={it.src} />
            <div className="st-ex-row">
              <button type="button" className="st-btn" onClick={save}>{cp.saveLabel || ui?.buttons?.save || "Save"}</button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      <p className="st-ex-status" role="status" aria-live="polite">{note}</p>
    </CheckpointCard>
  );
}
