// Undo, redo and clear, right by the plate. Clearing takes one tap and no question: Undo brings it all back.
import { useEffect, useState } from "react";

const G = ({ d }) => <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d={d} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>;

export default function PlateTools({ history, count }) {
  const [cleared, setCleared] = useState(false);
  useEffect(() => { if (!cleared) return undefined; const t = setTimeout(() => setCleared(false), 6000); return () => clearTimeout(t); }, [cleared]);
  useEffect(() => { if (count) setCleared(false); }, [count]);
  return (
    <div className="bp-tools" role="group" aria-label="Undo and clear">
      <button type="button" className="bp-tool bp-tool-undo" onClick={history.undo} disabled={!history.canUndo} aria-label="Undo"><G d="M9 7 4 12l5 5M4 12h11a5 5 0 0 1 0 10" /><span>Undo</span></button>
      <button type="button" className="bp-tool bp-tool-redo" onClick={history.redo} disabled={!history.canRedo} aria-label="Redo"><G d="m15 7 5 5-5 5M20 12H9a5 5 0 0 0 0 10" /><span>Redo</span></button>
      <button type="button" className="bp-tool bp-tool-clear" onClick={() => { history.clear(); setCleared(true); }} disabled={!count} aria-label="Clear plate"><G d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13" /><span>Clear plate</span></button>
      <p className="bp-cleared" role="status">{cleared && !count ? <>Plate cleared. <button type="button" onClick={() => { history.undo(); setCleared(false); }}>Undo</button></> : ""}</p>
    </div>
  );
}
