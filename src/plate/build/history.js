// Undo and redo for what is on the plate. It watches the items themselves, so every way of changing them (typing,
// speaking, dragging, a portion step, "Use this one", a saved plate) is one step back, with nothing to remember to call.
import { useEffect, useRef, useState } from "react";

const DEPTH = 60;

export function usePlateHistory(plate, setPlate) {
  const past = useRef([]), future = useRef([]), seen = useRef(plate.items), own = useRef(null);
  const [, bump] = useState(0);
  useEffect(() => {
    const was = seen.current;
    if (was === plate.items) return;
    seen.current = plate.items;
    if (own.current === plate.items) { own.current = null; bump((n) => n + 1); return; }   // our own step back or forward
    if (JSON.stringify(was) === JSON.stringify(plate.items)) return;
    past.current = [...past.current, was].slice(-DEPTH);
    future.current = [];
    bump((n) => n + 1);
  }, [plate.items]);
  const go = (from, to) => {
    const items = from.current[from.current.length - 1];
    if (!items) return;
    from.current = from.current.slice(0, -1);
    to.current = [...to.current, seen.current];
    own.current = items;
    setPlate((p) => ({ ...p, items }));
  };
  return {
    canUndo: past.current.length > 0,
    canRedo: future.current.length > 0,
    undo: () => go(past, future),
    redo: () => go(future, past),
    clear: () => setPlate((p) => (p.items.length ? { ...p, items: [] } : p)),
  };
}
