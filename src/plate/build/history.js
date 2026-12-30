// Undo and redo for what is on the plate. It watches the items themselves, so every way of changing them (typing,
// speaking, dragging, a portion step, "Use this one", a saved plate) is one step back, with nothing to remember to call.
import { useEffect, useRef, useState } from "react";

const DEPTH = 60;

export function usePlateHistory(plate, setPlate, blank) {
  const past = useRef([]), future = useRef([]), seen = useRef(plate), own = useRef(null);
  const [, bump] = useState(0);
  useEffect(() => {
    const was = seen.current;
    seen.current = plate;                       // always the latest, so a step keeps the name it was given
    if (was.items === plate.items) return;
    if (own.current === plate.items) { own.current = null; bump((n) => n + 1); return; }   // our own step back or forward
    if (was.id === plate.id && JSON.stringify(was.items) === JSON.stringify(plate.items)) return;
    past.current = [...past.current, was].slice(-DEPTH);
    future.current = [];
    bump((n) => n + 1);
  }, [plate]);
  const go = (from, to) => {
    const then = from.current[from.current.length - 1];
    if (!then) return;
    from.current = from.current.slice(0, -1);
    to.current = [...to.current, seen.current];
    own.current = then.items;
    // the same plate: only its food steps (a name typed since stays). Another plate (cleared, or a saved one opened): all of it.
    setPlate((p) => (p.id === then.id ? { ...p, items: then.items } : then));
  };
  return {
    canUndo: past.current.length > 0,
    canRedo: future.current.length > 0,
    undo: () => go(past, future),
    redo: () => go(future, past),
    clear: () => setPlate((p) => (p.items.length ? blank() : p)),
  };
}
