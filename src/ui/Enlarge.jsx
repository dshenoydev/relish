// A drawing or 3D model that can be shown large with its explanation. It is enlarged where it stands (no node moves,
// so a turnable model keeps its canvas and a map keeps its taps). `tap`: the picture itself also opens it; leave it off
// for anything that is dragged or tapped. Words in the explanation open their cards like any others.
import { useEffect, useState } from "react";
import "./enlarge.css";

export default function Enlarge({ caption, tap = false, className = "", children }) {
  const [big, setBig] = useState(false);
  useEffect(() => {
    if (!big) return undefined;
    // an open word card takes Escape first (TermHost stops the event)
    const key = (ev) => { if (ev.key === "Escape") setBig(false); };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [big]);
  const onClick = tap ? (ev) => { if (ev.target.closest('svg, [role="img"]') && !ev.target.closest("button, a, .gl-term")) setBig(true); } : undefined;
  return (
    // data-enlarge on the box too: everything inside has the bigger view (its button below, or a tap with `tap`)
    <div className={`enl${tap ? " enl-tap" : ""}${big ? " enl-big" : ""} ${className}`} onClick={onClick} data-enlarge="">

      {children}
      {big && caption && <p className="enl-cap">{caption}</p>}
      <button type="button" className="enl-btn" data-enlarge="" aria-expanded={big} onClick={(ev) => { ev.stopPropagation(); setBig(!big); }}>
        {big ? "Close ✕" : "Bigger view · what is this?"}
      </button>
    </div>
  );
}
