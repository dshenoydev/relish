// The simple Nutrient Atlas (Diya, 2026-12-03: "the nutrient atlas that you made, can you add that back when you click
// on the nutrients page? It should pop up there, and it should be less complicated"). One sheet: every nutrient as a
// tile, grouped by family, with the first three foods its own article lists (atlas-lite.json, built by
// scripts/nutrients/build-atlas-lite.mjs). Tap a tile to open that nutrient's article. The full atlas stays at /atlas.
// Opens by itself on a device's first visit to /nutrients, and from the "Open the Nutrient Atlas" button after that.
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import index from "./data/index.json";
import TOP from "./data/atlas-lite.json";
import { PREVIEW, isOut, today } from "./lib.js";

const KEY = "relish.atlas-lite";
const TONE = { vitamins: "#f2a93b", minerals: "#7aa6c2", macros: "#d2553a", bioactives: "#5fae4a" };
const glyph = (n) => n.symbol || n.name.replace(/^(Vitamin |Omega-3 )/, "").replace(/[^A-Za-z0-9]/g, "").slice(0, 3);
const short = (name) => name.replace(/\s*\(.*\)\s*$/, "");

export default function AtlasLite() {
  const [open, setOpen] = useState(false);
  const dlg = useRef(null);
  useEffect(() => {
    try { if (!localStorage.getItem(KEY)) { setOpen(true); localStorage.setItem(KEY, "seen"); } } catch {}
  }, []);
  useEffect(() => {
    const d = dlg.current;
    if (!d) return;
    if (open && !d.open) d.showModal?.();
    if (!open && d.open) d.close();
  }, [open]);
  const t = today();
  const list = index.nutrients.filter((n) => PREVIEW || isOut(n.id, t));
  const groups = index.groups.map((g) => ({ ...g, items: list.filter((n) => n.group === g.id) })).filter((g) => g.items.length);
  return (
    <>
      <button type="button" className="al-open" onClick={() => setOpen(true)}>
        <span className="al-open-dots" aria-hidden="true"><i /><i /><i /><i /></span>
        <span><b>Open the Nutrient Atlas</b><small>All {list.length} nutrients on one page, with the foods that have the most</small></span>
      </button>
      <dialog ref={dlg} className="al" aria-labelledby="al-t" onClose={() => setOpen(false)}
        onClick={(e) => { if (e.target === dlg.current) setOpen(false); }}>
        <div className="al-in">
          <header className="al-head">
            <div>
              <p className="al-kicker">The Nutrient Atlas</p>
              <h2 id="al-t" className="al-title">Every nutrient, on one page</h2>
              <p className="al-lede">Tap one to read about it. Under each name are the foods its article lists first.</p>
            </div>
            <button type="button" className="al-x" onClick={() => setOpen(false)} aria-label="Close the atlas">✕</button>
          </header>
          {groups.map((g) => (
            <section key={g.id} className="al-group" style={{ "--al-c": TONE[g.id] || "#d2553a" }}>
              <h3 className="al-gt">{g.cozy || g.label} <small>{g.items.length}</small></h3>
              <ul className="al-grid">
                {g.items.map((n) => (
                  <li key={n.id}>
                    <Link to={`/nutrients/${n.id}`} className="al-tile" onClick={() => setOpen(false)}>
                      <span className="al-glyph" aria-hidden="true">{glyph(n)}</span>
                      <span className="al-name">{short(n.name)}</span>
                      {TOP[n.id]?.length > 0 && <span className="al-foods">{TOP[n.id].join(" · ")}</span>}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
          <p className="al-foot"><Link to="/atlas" onClick={() => setOpen(false)}>Want the big version? The full atlas, with maps and plates →</Link></p>
        </div>
      </dialog>
    </>
  );
}
