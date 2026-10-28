// The basket: every takeaway the reader made, each re-exportable (copy / share / download). Used in the finale and
// in the drawer the garden bed opens. Contents live in the garden store (localStorage), never in a URL.
import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useReducedMotion } from "./motion";
import { useGarden, onOpenBasket } from "./gardenStore";
import { ExportRow } from "./bits";

const ORDER = ["plan", "meals", "reframe", "shop", "coach"];
const IDS = { meals: ["notion", "md", "copy"], shop: ["share", "copy", "txt"], coach: ["chatgpt", "claude", "gemini", "copy"], reframe: ["share", "copy"], plan: ["copy", "txt"] };

export function BasketList({ ui, empty }) {
  const g = useGarden();
  const keys = ORDER.filter((k) => g.basket[k]);
  if (!keys.length) return <p className="st-basket-empty">{empty || ui?.basket?.empty}</p>;
  return (
    <ul className="st-basket">
      {keys.map((k) => {
        const it = g.basket[k];
        return (
          <li key={k} className={`st-basket-item st-bi-${k}`}>
            <b>{it.title}</b>
            <pre className="st-basket-pre">{String(it.text || "").slice(0, 420)}{String(it.text || "").length > 420 ? "…" : ""}</pre>
            <ExportRow ids={IDS[k] || ["copy"]} ui={ui}
              getPayload={() => ({ title: it.title, text: it.text, markdown: it.markdown, html: it.html, slug: `relish-${k}` })} />
          </li>
        );
      })}
    </ul>
  );
}

export function BasketDrawer({ ui }) {
  const [open, setOpen] = useState(false);
  const reduced = useReducedMotion();
  const closeRef = useRef(null);
  useEffect(() => onOpenBasket(() => setOpen(true)), []);
  useEffect(() => {
    if (!open) return;
    setTimeout(() => closeRef.current?.focus(), 30);
    const onKey = (e) => { if (e.key === "Escape") setOpen(false); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div className="st-drawer-veil" onClick={() => setOpen(false)} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
          <motion.aside className="st-drawer" role="dialog" aria-modal="true" aria-labelledby="st-basket-t"
            initial={reduced ? { opacity: 0 } : { y: "100%" }} animate={reduced ? { opacity: 1 } : { y: 0 }} exit={reduced ? { opacity: 0 } : { y: "100%" }}
            transition={{ type: "spring", stiffness: 260, damping: 30 }}>
            <header className="st-drawer-h">
              <h2 id="st-basket-t">{ui?.basket?.title || "Your basket"}</h2>
              <button ref={closeRef} type="button" className="st-x" onClick={() => setOpen(false)} aria-label={ui?.buttons?.close || "Close"}>×</button>
            </header>
            <BasketList ui={ui} />
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
