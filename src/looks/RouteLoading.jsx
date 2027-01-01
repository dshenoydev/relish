// The fallback shown while a page's code loads (ask A265). App.jsx: `const loading = <RouteLoading />`.
// Nothing shows for the first 150 ms (a JS timer, not a CSS delay, because "Keep things still" zeroes CSS delays), so
// fast loads never flash. Screen readers get aria-busy and "Loading the page" at once. Which of the three looks shows:
// the reader's pick from the ☰ menu (src/looks/store.js), else Citrus in the cozy look and Quiet in the real look.
import { useEffect, useState } from "react";
import { readPicks, effective } from "./store.js";
import "./apply.js";

const SEGMENTS = [0, 1, 2, 3, 4, 5];

export function RouteLoading() {
  const [shown, setShown] = useState(false);
  useEffect(() => { const t = setTimeout(() => setShown(true), 150); return () => clearTimeout(t); }, []);
  const world = typeof document !== "undefined" && document.documentElement.dataset.world === "cozy" ? "cozy" : "real";
  const kind = effective(readPicks(), world).loading;
  return (
    <div className={`rl-page rl-load rl-load-is-${kind}${shown ? " is-shown" : ""}`} aria-busy="true" role="status">
      <span className="rl-sr">Loading the page</span>
      {kind === "quiet" && (
        <div className="rl-load-show rl-load-strip" aria-hidden="true">
          <div className="rl-load-bar" />
          <div className="rl-load-quiet" />
        </div>
      )}
      {kind === "citrus" && (
        <div className="rl-load-show rl-load-center" aria-hidden="true">
          <div className="rl-load-citrus">
            {SEGMENTS.map((i) => <span key={i} className="rl-load-seg" style={{ "--i": i }} />)}
          </div>
        </div>
      )}
      {kind === "lettering" && (
        <div className="rl-load-show rl-load-center" aria-hidden="true">
          <svg className="rl-load-letters" viewBox="0 0 240 84" role="presentation" focusable="false">
            <text x="6" y="64">Relish<tspan className="rl-load-dot">.</tspan></text>
          </svg>
        </div>
      )}
    </div>
  );
}
