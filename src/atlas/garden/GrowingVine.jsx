import { memo, useEffect, useRef } from "react";
import { subscribe, reducedMotion } from "./wind";

// A vine in the left margin that is a map of the page: it draws itself down as the reader scrolls, and puts out a
// leaf and a flower at each plate once that plate has been reached. Wide screens only; nothing runs below 1240px.

const VW = 28;
const xAt = (t) => 14 + 6 * Math.sin(t * Math.PI * 2 * 7 + 0.6) + 2 * Math.sin(t * Math.PI * 2 * 19);
const STEM = (() => {
  let d = `M${xAt(0).toFixed(2)} 0`;
  for (let i = 1; i <= 200; i++) d += `L${xAt(i / 200).toFixed(2)} ${i * 5}`;
  return d;
})();
const BLOOMS = ["var(--oxblood)", "var(--ochre)", "var(--g-lemon)", "var(--indigo)"];
const NODE_SVG =
  '<svg viewBox="-12 -12 24 24"><path class="vn-leaf" d="M0 0 C3 -6 9 -8 12 -7 C11 -2 6 2 0 0 Z"/>' +
  '<g class="vn-flower"><path class="vn-stalk" d="M0 0 Q-3 -3 -6 -7"/><circle cx="-6" cy="-10" r="2.5"/><circle cx="-9" cy="-7" r="2.5"/>' +
  '<circle cx="-6" cy="-4" r="2.5"/><circle cx="-3" cy="-7" r="2.5"/><circle class="vn-heart" cx="-6" cy="-7" r="1.4"/></g></svg>';

const pageProgress = () => Math.min(1, window.scrollY / Math.max(1, document.documentElement.scrollHeight - window.innerHeight));

function run(el) {
  const still = reducedMotion();
  const box = el.querySelector(".vine-nodes");
  const stem = el.querySelector(".vs-grow");
  let marks = [];
  let last = -1;
  const write = (s) => {
    const p = still ? 1 : Math.round(s.progress * 2000) / 2000;
    if (p === last) return;
    last = p;
    stem.style.strokeDashoffset = 1 - p;
    for (const m of marks) {
      const o = p >= m.at - 0.0005;
      if (o !== m.open) { m.open = o; m.node.classList.toggle("is-open", o); }
    }
  };
  const layout = () => {
    const plates = [...document.querySelectorAll(".atlas section.plate")];
    const docH = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    if (marks.length !== plates.length) {
      box.textContent = "";
      marks = plates.map((_, i) => {
        const node = document.createElement("span");
        node.className = `vine-node ${i % 2 ? "is-r" : "is-l"}`;
        node.style.setProperty("--bloom", BLOOMS[i % BLOOMS.length]);
        node.innerHTML = NODE_SVG;
        box.appendChild(node);
        return { at: 0, node, open: false };
      });
    }
    // a plate counts as reached when its top passes ~45% down the viewport
    plates.forEach((p, i) => {
      const at = Math.min(1, Math.max(0, (p.getBoundingClientRect().top + window.scrollY - window.innerHeight * 0.45) / docH));
      marks[i].at = at;
      marks[i].node.style.top = `${(at * 100).toFixed(3)}%`;
      marks[i].node.style.left = `${xAt(at).toFixed(2)}px`;
    });
    last = -1;
    write({ progress: pageProgress() });
  };
  layout();
  const unsub = subscribe({ el, write });
  // the page grows whenever a fold opens; plates move with it
  let lr = 0;
  const ro = new ResizeObserver(() => { if (!lr) lr = requestAnimationFrame(() => { lr = 0; layout(); }); });
  ro.observe(document.body);
  return () => { unsub(); ro.disconnect(); cancelAnimationFrame(lr); box.textContent = ""; };
}

function GrowingVine() {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const mq = window.matchMedia("(min-width: 1240px)");
    let stop = null;
    const sync = () => {
      if (mq.matches && !stop) stop = run(el);
      else if (!mq.matches && stop) { stop(); stop = null; }
    };
    sync();
    mq.addEventListener?.("change", sync);
    return () => { mq.removeEventListener?.("change", sync); stop?.(); };
  }, []);

  return (
    <div ref={ref} className="vine" aria-hidden="true">
      <svg className="vine-stem" viewBox={`0 0 ${VW} 1000`} preserveAspectRatio="none" focusable="false">
        <path className="vs-ghost" d={STEM} pathLength="1" />
        <path className="vs-grow" d={STEM} pathLength="1" />
      </svg>
      <div className="vine-nodes" />
    </div>
  );
}

export default memo(GrowingVine);
