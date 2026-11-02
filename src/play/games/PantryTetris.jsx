// Pantry Tetris (packing puzzle). Pack a week's shop into the shelf, the fridge and the freezer.
// Every keeping time on screen is copied from src/atlas/data/kitchen.json (its `pantry[].keeps` strings and its
// `storage[].numbers` values, each with refs: USDA FSIS, FoodSafety.gov, UK FSA, Ohio State Extension, McCormick).
// An item goes only where that data gives it a keeping time; anywhere else it comes back to the bag with the reason
// from the same data. Shapes and grid sizes are game pieces, not facts. Ungraded: nothing is lost, nothing spoils.
import { useMemo, useRef, useState } from "react";
import { useReducedMotion } from "../../story/motion";
import { burstAt } from "../kit/fx";
import { sfx } from "../kit/sfx";
import { W } from "../../ui/world.jsx";
import Sources, { fromRef, photoCredits } from "../kit/Sources";
import KITCHEN from "../data/atlas-kitchen.json";
import "./PantryTetris.css";

const P = Object.fromEntries(KITCHEN.pantry.map((p) => [p.id, p]));
const REF = Object.fromEntries(KITCHEN.refs.map((r) => [r.id, r]));
const ST = Object.fromEntries(KITCHEN.storage.map((s) => [s.id, s]));
const num = (sid, label) => {
  const n = ST[sid]?.numbers?.find((x) => x.label === label);
  return n ? { text: `${n.label}: ${n.value}`, refs: n.refs || [] } : null;
};
const keeps = (pid) => (P[pid] ? { text: P[pid].keeps, refs: P[pid].refs || [] } : null);
const ROOM = num("fridge-3-4-days", "Maximum time at room temperature");

const ZONES = [
  { id: "shelf", name: "Shelf", cozy: "Pantry shelf", cols: 5, rows: 4 },
  { id: "fridge", name: "Fridge", cozy: "Fridge", cols: 4, rows: 4 },
  { id: "freezer", name: "Freezer", cozy: "Freezer", cols: 4, rows: 3 },
];
const ZONE = Object.fromEntries(ZONES.map((z) => [z.id, z]));

// the shop: name, emoji, size, and where the data gives a keeping time
const SHOP = [
  { id: "rice", name: "Rice, 2 kg bag", emoji: "🍚", w: 2, h: 2, tile: "#e8e2d2", at: { shelf: keeps("rice") } },
  { id: "dals", name: "Dals, airtight jars", emoji: "🫘", w: 2, h: 1, tile: "#e4c66a", at: { shelf: keeps("dals") } },
  { id: "atta", name: "Whole-wheat atta", emoji: "🌾", w: 2, h: 2, tile: "#d9c49c", at: { shelf: keeps("atta"), fridge: keeps("atta") } },
  { id: "turmeric", name: "Ground turmeric", emoji: "🟡", w: 1, h: 1, tile: "#e9b93b", at: { shelf: keeps("turmeric") } },
  { id: "cumin", name: "Cumin seeds", emoji: "🟤", w: 1, h: 1, tile: "#b58b5a", at: { shelf: keeps("cumin") } },
  { id: "oats", name: "Rolled oats", emoji: "🥣", w: 1, h: 2, tile: "#e3d6b8", at: { shelf: keeps("oats") } },
  { id: "canned-tomatoes", name: "Canned tomatoes", emoji: "🥫", w: 1, h: 1, tile: "#d0624a", at: { shelf: keeps("canned-tomatoes") } },
  { id: "sesame-oil", name: "Toasted sesame oil, opened", emoji: "🫙", w: 1, h: 1, tile: "#c58b4a", at: { fridge: keeps("sesame-oil") } },
  { id: "miso", name: "Miso", emoji: "🥡", w: 1, h: 1, tile: "#d8b27a", at: { fridge: keeps("miso") } },
  { id: "tahini", name: "Tahini, opened", emoji: "🫙", w: 1, h: 1, tile: "#d9c7a0", at: { fridge: keeps("tahini") } },
  { id: "cooked-dal", name: "Cooked dal, Sunday's pot", emoji: "🍲", w: 2, h: 1, tile: "#e2a64a", perishable: true,
    at: { fridge: num("fridge-3-4-days", "Cooked leftovers, fridge"), freezer: num("freezer-times", "Leftovers in general") } },
  { id: "cooked-rice", name: "Cooked rice", emoji: "🍙", w: 2, h: 1, tile: "#f1ede2", perishable: true,
    at: { fridge: num("cooked-rice-one-day", "Cooked rice in the fridge (UK FSA)"), freezer: num("cooked-rice-one-day", "Time to freezer") } },
  { id: "chicken", name: "Raw chicken pieces", emoji: "🍗", w: 2, h: 2, tile: "#e9b9a0", perishable: true,
    at: { fridge: num("fridge-3-4-days", "Raw ground meat or poultry"), freezer: num("freezer-times", "Raw chicken pieces") } },
  { id: "soup", name: "Soup, a batch", emoji: "🥘", w: 2, h: 2, tile: "#c9783e", perishable: true,
    at: { fridge: num("fridge-3-4-days", "Cooked leftovers, fridge"), freezer: num("freezer-times", "Soups and stews") } },
  { id: "curry-leaves", name: "Curry leaves", emoji: "🌿", w: 1, h: 2, tile: "#7f9d5a", at: { freezer: keeps("curry-leaves") } },
].map((it) => ({ ...it, at: Object.fromEntries(Object.entries(it.at).filter(([, v]) => v)) }));
const ITEM = Object.fromEntries(SHOP.map((x) => [x.id, x]));

const dims = (it, rot) => (rot ? [it.h, it.w] : [it.w, it.h]);
const emptyGrid = () => Object.fromEntries(ZONES.map((z) => [z.id, Array(z.cols * z.rows).fill(null)]));

function fits(grid, zone, it, rot, c, r) {
  const z = ZONE[zone];
  const [w, h] = dims(it, rot);
  if (c < 0 || r < 0 || c + w > z.cols || r + h > z.rows) return false;
  for (let y = r; y < r + h; y++) for (let x = c; x < c + w; x++) if (grid[zone][y * z.cols + x]) return false;
  return true;
}

export default function PantryTetris({ onFinish }) {
  const reduced = useReducedMotion();
  const [grid, setGrid] = useState(emptyGrid);
  const [placed, setPlaced] = useState({}); // id -> { zone, c, r, rot }
  const [sel, setSel] = useState(SHOP[0].id);
  const [rot, setRot] = useState(false);
  const [cur, setCur] = useState({ zone: "shelf", c: 0, r: 0 });
  const [hover, setHover] = useState(null);
  const [bounces, setBounces] = useState(0);
  const [say, setSay] = useState("Pick an item from the bag, then a spot. R turns it.");
  const done = useRef(false);
  const boardRef = useRef(null);

  const bag = SHOP.filter((x) => !placed[x.id]);
  const item = sel && !placed[sel] ? ITEM[sel] : null;

  const choose = (id) => { setSel(id); setRot(false); sfx.tap(); const it = ITEM[id]; setSay(`${it.name}: keeps on the ${Object.keys(it.at).map((z) => ZONE[z].name.toLowerCase()).join(" or the ")} in our sources.`); };

  const lift = (id) => {
    const p = placed[id];
    if (!p) return;
    const z = ZONE[p.zone];
    setGrid((g) => ({ ...g, [p.zone]: g[p.zone].map((v) => (v === id ? null : v)) }));
    setPlaced((pl) => { const n = { ...pl }; delete n[id]; return n; });
    setSel(id); setRot(p.rot);
    setSay(`${ITEM[id].name} is back in your hands. (${z.name})`);
  };

  const place = (zone, c, r) => {
    const at = grid[zone][r * ZONE[zone].cols + c];
    if (at) { lift(at); return; }
    if (!item) { setSay("Pick an item from the bag first."); return; }
    const keep = item.at[zone];
    if (!keep) {
      setBounces((b) => b + 1);
      sfx.bad();
      const where = Object.keys(item.at).map((z) => ZONE[z].name.toLowerCase()).join(" or the ");
      const why = item.perishable && zone === "shelf" && ROOM ? ` ${ROOM.text}.` : "";
      setSay(`Back in the bag: our sources give ${item.name.toLowerCase()} a keeping time on the ${where}, not the ${ZONE[zone].name.toLowerCase()}.${why}`);
      return;
    }
    if (!fits(grid, zone, item, rot, c, r)) { sfx.tap(); setSay("It doesn't fit there. Try another spot, or press R to turn it."); return; }
    const [w, h] = dims(item, rot);
    const z = ZONE[zone];
    const g2 = { ...grid, [zone]: grid[zone].slice() };
    for (let y = r; y < r + h; y++) for (let x = c; x < c + w; x++) g2[zone][y * z.cols + x] = item.id;
    const pl = { ...placed, [item.id]: { zone, c, r, rot } };
    setGrid(g2); setPlaced(pl);
    sfx.good();
    setSay(`${item.name}, ${z.name.toLowerCase()}: ${keep.text}`);
    if (!reduced) { const el = boardRef.current?.querySelector(`[data-cell="${zone}-${r}-${c}"]`); if (el) burstAt(el, { n: 8, spread: 0.5, colors: [item.tile, "#fff"] }); }
    const next = SHOP.find((x) => !pl[x.id]);
    setSel(next ? next.id : null); setRot(false);
    if (!next && !done.current) {
      done.current = true;
      const fr = SHOP.filter((x) => pl[x.id].zone === "freezer").length;
      const learned = [
        ROOM ? `${ROOM.text} (USDA FSIS).` : null,
        ITEM["cooked-rice"].at.fridge && `Rice plays by stricter rules. ${ITEM["cooked-rice"].at.fridge.text}. ${ITEM["cooked-rice"].at.freezer?.text}.`,
        `${ITEM.rice.name}: ${ITEM.rice.at.shelf.text}`,
        `You froze ${fr} of ${SHOP.length} items; freezer times in the ledger come from USDA FSIS and FoodSafety.gov.`,
      ].filter(Boolean);
      setTimeout(() => onFinish({ score: Math.max(0, SHOP.length - bounces), shiny: bounces <= 2, learned }), 700);
    }
  };

  // keyboard: arrows move the cursor across all three zones, Enter/Space places or lifts, R turns, 1–9 / [ ] pick items
  const onKey = (e) => {
    const z = ZONE[cur.zone];
    const zi = ZONES.findIndex((x) => x.id === cur.zone);
    let { zone, c, r } = cur;
    if (e.key === "ArrowLeft") { if (c > 0) c--; else if (zi > 0) { zone = ZONES[zi - 1].id; c = ZONES[zi - 1].cols - 1; r = Math.min(r, ZONES[zi - 1].rows - 1); } }
    else if (e.key === "ArrowRight") { if (c < z.cols - 1) c++; else if (zi < ZONES.length - 1) { zone = ZONES[zi + 1].id; c = 0; r = Math.min(r, ZONES[zi + 1].rows - 1); } }
    else if (e.key === "ArrowUp") r = Math.max(0, r - 1);
    else if (e.key === "ArrowDown") r = Math.min(z.rows - 1, r + 1);
    else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); place(zone, c, r); return; }
    else if (e.key === "r" || e.key === "R") { setRot((x) => !x); return; }
    else if (e.key === "]" || e.key === "[") {
      if (!bag.length) return;
      const i = bag.findIndex((x) => x.id === sel);
      const n = bag[(i + (e.key === "]" ? 1 : -1) + bag.length) % bag.length];
      choose(n.id); return;
    } else return;
    e.preventDefault();
    setCur({ zone, c, r });
    setHover({ zone, c, r });
  };

  const ghost = useMemo(() => {
    const h = hover;
    if (!h || !item) return null;
    const [w, hh] = dims(item, rot);
    return { ...h, w, h: hh, ok: !!item.at[h.zone] && fits(grid, h.zone, item, rot, h.c, h.r) };
  }, [hover, item, rot, grid]);

  const ledger = SHOP.filter((x) => placed[x.id]);

  return (
    <section className="pk-game pk-g-pantry-tetris" aria-label="Pantry Tetris">
      <div className="pk-hud">
        <span className="pk-chip">Packed <b>{ledger.length}/{SHOP.length}</b></span>
        <span className="pk-chip">Back in the bag <b>{bounces}</b></span>
        <button type="button" className="pk-btn is-ghost pt-turn" onClick={() => setRot((x) => !x)} disabled={!item} aria-pressed={rot}>Turn (R)</button>
      </div>

      <div className="pt-bag" role="group" aria-label="Your shopping bag">
        {bag.map((x) => (
          <button key={x.id} type="button" className={`pk-tile pt-item${sel === x.id ? " is-sel" : ""}`} aria-pressed={sel === x.id}
            style={{ "--tile": x.tile }} onClick={() => choose(x.id)}>
            <span className="pt-shape" style={{ "--w": dims(x, sel === x.id && rot)[0], "--h": dims(x, sel === x.id && rot)[1] }} aria-hidden="true">
              <W real={null} cozy={<span className="pt-emoji">{x.emoji}</span>} />
            </span>
            <span className="pt-name">{x.name}</span>
          </button>
        ))}
        {!bag.length && <p className="pt-empty">The bag is empty.</p>}
      </div>

      <div ref={boardRef} className="pt-board" tabIndex={0} onKeyDown={onKey} role="application"
        aria-label={`Shelf, fridge and freezer. Arrow keys move, Enter places, R turns, [ and ] switch items. Cursor: ${ZONE[cur.zone].name}, row ${cur.r + 1}, column ${cur.c + 1}.`}
        onPointerLeave={() => setHover(null)}>
        {ZONES.map((z) => (
          <div key={z.id} className={`pt-zone is-${z.id}`}>
            <h3 className="pt-zone-name"><W real={z.name} cozy={z.cozy} /></h3>
            <div className="pt-grid" style={{ "--cols": z.cols, "--rows": z.rows }}>
              {grid[z.id].map((v, i) => {
                const c = i % z.cols, r = Math.floor(i / z.cols);
                const g = ghost && ghost.zone === z.id && c >= ghost.c && c < ghost.c + ghost.w && r >= ghost.r && r < ghost.r + ghost.h;
                const isCur = cur.zone === z.id && cur.c === c && cur.r === r;
                return (
                  <div key={i} data-cell={`${z.id}-${r}-${c}`} style={{ gridColumn: c + 1, gridRow: r + 1 }} className={`pt-cell${v ? " is-full" : ""}${g ?(ghost.ok ? " is-ghost" : " is-no") : ""}${isCur ? " is-cur" : ""}`}
                    onPointerEnter={() => setHover({ zone: z.id, c, r })} onPointerUp={() => { setCur({ zone: z.id, c, r }); place(z.id, c, r); }} />
                );
              })}
              {Object.entries(placed).filter(([, p]) => p.zone === z.id).map(([id, p]) => {
                const it = ITEM[id]; const [w, h] = dims(it, p.rot);
                return (
                  <span key={id} className="pt-piece" style={{ "--tile": it.tile, gridColumn: `${p.c + 1} / span ${w}`, gridRow: `${p.r + 1} / span ${h}` }}>
                    <W real={<span className="pt-piece-label">{it.name.split(",")[0]}</span>} cozy={<span className="pt-emoji">{it.emoji}</span>} />
                  </span>
                );
              })}
            </div>
          </div>
        ))}
      </div>
      <p className="pk-kbd">Keyboard: focus the shelves, then arrows, Enter, R to turn, [ ] to switch items. Tap a packed item to take it out again.</p>

      <p className="pk-say" aria-live="polite">{say}</p>

      {ledger.length > 0 && (
        <details className="pk-panel pt-ledger" open>
          <summary><h3>Ledger: where it went, how long it keeps</h3></summary>
          <table className="pk-ledger">
            <thead><tr><th>Item</th><th>Where</th><th>Keeps (from the source)</th></tr></thead>
            <tbody>{ledger.map((x) => <tr key={x.id}><td>{x.name}</td><td>{ZONE[placed[x.id].zone].name}</td><td>{x.at[placed[x.id].zone].text}</td></tr>)}</tbody>
          </table>
        </details>
      )}

      <Sources items={[
        ...[...new Set(SHOP.flatMap((x) => Object.values(x.at).flatMap((k) => k.refs)).concat(ROOM ? ROOM.refs : []))].map((id) => fromRef(REF[id])),
        { label: "Relish kitchen atlas: pantry and storage data (src/atlas/data/kitchen.json)", url: "/atlas" },
        ...photoCredits(["Lentil"]),
      ]} intro="Keeping times are for quality or safety as each source states them. Some pantry rows in our data carry no outside reference; those come from the Relish kitchen atlas." />
    </section>
  );
}
