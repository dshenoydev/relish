// The tick (or part-filled ring) beside every link to an article or a certification checklist, wherever it appears:
// index, related reading, search, plate and nutrient cards. It only sets data attributes on links; marks.css draws.
import { useEffect } from "react";
import { load, EVENT } from "./store.js";
import { load as loadCert } from "../certified/store.js";
import "./marks.css";

export default function ReadMarks() {
  useEffect(() => {
    let timer = 0, steps = null, alive = true;
    const mark = (a, p, done) => {
      const state = done ? "done" : p > 0.05 ? "part" : null;
      if (!state) { if (a.dataset.read) { delete a.dataset.read; a.style.removeProperty("--read"); a.removeAttribute("aria-description"); } return; }
      a.dataset.read = state; a.style.setProperty("--read", `${Math.round((done ? 1 : p) * 100)}%`);
      a.setAttribute("aria-description", done ? "Read" : "Partly read");
    };
    const paint = () => {
      const read = load(), cert = loadCert().routes;
      for (const a of document.querySelectorAll('a[href^="/articles/"]')) { const r = read[a.getAttribute("href").split(/[/?#]/)[2]]; mark(a, r?.p || 0, !!r?.done); }
      const routes = document.querySelectorAll('a[href^="/certified/"]:not([href^="/certified/track/"])');
      if (!routes.length || !Object.keys(cert).length) return;
      if (!steps) { import("../certified/routes.js").then((m) => { if (!alive) return; steps = Object.fromEntries(m.ROUTES.map((r) => [r.id, r.steps.map((s) => s.id)])); paint(); }); return; }
      for (const a of routes) {
        const id = a.getAttribute("href").split(/[/?#]/)[2], all = steps[id]; if (!all) continue;
        const n = all.filter((s) => cert[id]?.done[s]).length; mark(a, n / all.length, n === all.length);
      }
    };
    const soon = () => { clearTimeout(timer); timer = setTimeout(paint, 150); };
    const mo = new MutationObserver(soon);
    mo.observe(document.body, { childList: true, subtree: true });
    window.addEventListener(EVENT, soon); window.addEventListener("storage", soon); soon();
    return () => { alive = false; mo.disconnect(); clearTimeout(timer); window.removeEventListener(EVENT, soon); window.removeEventListener("storage", soon); };
  }, []);
  return null;
}
