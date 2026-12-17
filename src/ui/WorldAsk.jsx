// The first question on a first visit: which world? Two buttons; the answer becomes this device's default
// (src/ui/world.jsx). Shown once, as a bottom card that never covers the page head; dismissing it keeps Grounded.
// Pre-rendered HTML and crawlers never see it (it mounts after hydration only when no choice is stored).
import { useEffect, useState } from "react";
import { setWorld } from "./world.jsx";
import { wantStart } from "../start/want.js";
import "./ui.css";

const KEY = "relish.world";

export default function WorldAsk() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    let stored = null;
    try { stored = localStorage.getItem(KEY); } catch { return; }
    if (location.pathname === "/" && wantStart()) return;   // the first visit asks one thing at a time (src/first/); this waits for the next visit
    if (!stored && !/[?&](ask|versions)=0\b/.test(location.search)) setShow(true);
  }, []);
  if (!show) return null;
  const choose = (w, e) => { setWorld(w, e); setShow(false); };
  return (
    <div className="rl-ask" role="dialog" aria-labelledby="rl-ask-q" data-group="ask">
      <p id="rl-ask-q" className="rl-ask-q">How should Relish look for you?</p>
      <div className="rl-ask-btns">
        {/* each button is drawn in its own world, so it previews the look it picks */}
        <button type="button" className="rl-ask-btn" data-world="cozy" onClick={(e) => choose("cozy", e)}>Make the site cutesy for me!!</button>
        <button type="button" className="rl-ask-btn" data-world="real" onClick={(e) => choose("real", e)}>No thanks, leave it professional</button>
      </div>
      <p className="rl-ask-note">You can switch any time at the top, or drag the UV lens to peek at the other look.</p>
    </div>
  );
}
