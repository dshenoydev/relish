// The rolling plate (Amit, 26 Dec 2026): /plate/build opens on a real meal already happening. A named dish's foods drop
// onto their own sections of the plate one after another, the finished-dish picture comes in beside it, and the macros and
// micros fill as each food lands, with a caption saying what that food brought. About 7 seconds a meal, then the next.
// It stops the moment someone touches the plate or types, and never changes their plate unless they press a button.
// Touching the empty plate switches to BROWSE: the plate hovers and turns, a beam of light rises from the section in
// focus and its foods float in it one at a time; tap one and it drops onto the plate. Three skins (data-dir a/b/c) share
// this one component; the switch only shows with ?dirs=1 or on a preview build.
import { useEffect, useMemo, useRef, useState, useCallback } from "react";
import { FOODS, food, totals, recipe, spotFor, PLATE_ZONES, zoneOf, uid, citeOf, gramsOf } from "../build/lib.js";
import { photoFor } from "../build/Workbench.jsx";
import { useReducedMotion } from "../../alive/kit.jsx";
import { DISHES, SLOT_NAME } from "./dishes.js";
import { itemsOf, DV, DV_SOURCE, MACROS, barred, patternOk, checksOf } from "./rules.js";
import { checkLine } from "../../lib/labelCheck.js";
import { loadPrefs } from "./store.js";
import PICS from "./dish-pics.json";
import "./meals.css";

const TILT = 0.62;
const fmt = (x, d = 0) => (Number.isFinite(x) ? x.toLocaleString(undefined, { maximumFractionDigits: d, minimumFractionDigits: 0 }) : "—");
const NUT_ID = { fiber: "fiber", iron: "iron", calcium: "calcium", folate: "folate", vitaminB12: "vitamin-b12", vitaminC: "vitamin-c", vitaminA: "vitamin-a", magnesium: "magnesium", potassium: "potassium", zinc: "zinc", vitaminD: "vitamin-d" };
export const picOf = (id) => PICS[id] || null;

export function useStill() {
  const rm = useReducedMotion();
  const [calm, setCalm] = useState(() => typeof document !== "undefined" && (Number(document.documentElement.dataset.calm || 0) >= 1 || document.documentElement.dataset.still !== undefined));
  useEffect(() => {
    const el = document.documentElement;
    const mo = new MutationObserver(() => setCalm(Number(el.dataset.calm || 0) >= 1 || el.dataset.still !== undefined));
    mo.observe(el, { attributes: true, attributeFilter: ["data-calm", "data-still"] });
    return () => mo.disconnect();
  }, []);
  return !!rm || calm;
}
/** Number that rolls to its target (instant when still). */
function Roll({ v, d = 0, still }) {
  const [x, setX] = useState(v);
  const from = useRef(v);
  useEffect(() => {
    if (still || !Number.isFinite(v)) { setX(v); from.current = v; return undefined; }
    const a = from.current, t0 = performance.now(); let raf = 0;
    const tick = (now) => { const p = Math.min(1, (now - t0) / 420); const e = 1 - (1 - p) * (1 - p); setX(a + (v - a) * e); if (p < 1) raf = requestAnimationFrame(tick); else from.current = v; };
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); from.current = v; };
  }, [v, still]);
  return <>{fmt(x, d)}</>;
}
function useOnScreen(ref) {
  const [on, setOn] = useState(true);
  useEffect(() => {
    if (!ref.current || typeof IntersectionObserver === "undefined") return undefined;
    const io = new IntersectionObserver(([e]) => setOn(e.isIntersecting), { threshold: 0.05 });
    io.observe(ref.current); return () => io.disconnect();
  }, [ref]);
  return on;
}
const pos = (x, y) => ({ "--x": x, "--y": y });
const polar = (deg, r) => { const t = (deg * Math.PI) / 180; return { x: 0.5 + r * Math.sin(t), y: 0.5 - r * Math.cos(t) }; };
function Chip({ k, cls = "", style, onClick, label }) {
  const f = food(k), ph = photoFor(k);
  if (!f) return null;
  const inner = ph ? <img src={ph.src} alt="" draggable="false" /> : <span aria-hidden="true">{f.e}</span>;
  const Tag = onClick ? "button" : "span";
  return <Tag type={onClick ? "button" : undefined} className={"rp-chip " + cls} style={style} onClick={onClick} aria-label={label}>{inner}</Tag>;
}
const tops = (f, g) => Object.entries(DV).map(([k, d]) => [k, f.n[k] == null ? 0 : ((f.n[k] * g) / 100 / d.v)]).sort((a, b) => b[1] - a[1]).slice(0, 2).filter(([, s]) => s >= 0.03);
const brought = (k, g) => { const f = food(k); return f ? tops(f, g).map(([n, s]) => `${Math.round(s * 100)}% ${DV[n].label.toLowerCase()}`).join(", ") : ""; };

function Nutrients({ items, landed, still, finalT }) {
  const t = useMemo(() => totals(items.slice(0, landed)), [items, landed]);
  const rows = useMemo(() => Object.entries(DV).map(([k, d]) => ({ k, ...d, share: (finalT[k] || 0) / d.v })).sort((a, b) => b.share - a.share), [finalT]);
  const row = (r) => {
    const val = t[r.k], known = t.known[r.k] !== false;
    const parts = items.slice(0, landed).map((it) => { const f = food(it.k); return f && f.n[r.k] != null ? { f, amt: (f.n[r.k] * it.q) / 100 } : null; }).filter(Boolean).sort((a, b) => b.amt - a.amt);
    const miss = items.slice(0, landed).filter((it) => food(it.k) && food(it.k).n[r.k] == null).map((it) => food(it.k).name);
    return (
      <details key={r.k} className="rp-nrow">
        <summary>
          <span className="rp-nname">{r.label}</span>
          <span className="rp-nbar" aria-hidden="true"><i style={{ width: Math.min(100, (val / r.v) * 100) + "%" }} /></span>
          <span className="rp-nval">{landed === 0 ? "" : <>{known ? "" : "at least "}<b><Roll v={(val / r.v) * 100} still={still} />%</b></>}</span>
        </summary>
        <div className="rp-ncard">
          <p><b>{fmt(val, val < 10 ? 1 : 0)} {r.u}</b> {known ? "" : "so far (some foods have no value in the tables) "}of a daily value of {r.v} {r.u} ({DV_SOURCE.label}). A daily value is a yardstick for reading a number, not a target for you.</p>
          {parts.length > 0 && <ul>{parts.slice(0, 5).map((p) => <li key={p.f.k}>{p.f.name}: {fmt(p.amt, p.amt < 10 ? 1 : 0)} {r.u}</li>)}</ul>}
          {miss.length > 0 && <p className="rp-miss">Not reported in the tables for: {miss.join(", ")}. Shown as missing, not as zero.</p>}
          <p><a href={DV_SOURCE.url} rel="noreferrer">Daily values, FDA</a>{NUT_ID[r.k] && <> · <a href={`/nutrients/${NUT_ID[r.k]}`}>All about {r.label.toLowerCase()}</a></>}</p>
        </div>
      </details>
    );
  };
  return (
    <div className="rp-nut" data-testid="rp-nutrients">
      <div className="rp-macros" role="group" aria-label="Macronutrients in grams">
        {MACROS.map(([k, l]) => (<div key={k} className="rp-macro"><b>{landed === 0 ? "–" : <Roll v={t[k]} d={t[k] < 10 ? 1 : 0} still={still} />}<small> g</small></b><span>{l}</span></div>))}
      </div>
      <div className="rp-micros">{rows.slice(0, 4).map(row)}</div>
      <details className="rp-more"><summary>All {rows.length} nutrients, strongest first</summary><div className="rp-micros">{rows.slice(4).map(row)}</div>
        <p className="rp-note">Estimates from public food tables (USDA). A missing value says so.</p></details>
    </div>
  );
}

export default function RollingPlate({ plate, setPlate, onUsed, onMeal }) {
  const still = useStill();
  const root = useRef(null);
  const onScreen = useOnScreen(root);
  const [dir, setDir] = useState(() => { try { const q = /[?&]dir=([abc])/.exec(location.search)?.[1]; return q || localStorage.getItem("relish-plate-dir") || "c"; } catch { return "c"; } });
  const showSwitch = typeof location !== "undefined" && (/[?&]dirs=1/.test(location.search) || /\.pages\.dev$|localhost|127\.0\.0\.1/.test(location.hostname));
  const [mode, setMode] = useState("meal");        // meal | browse
  const prefs = useMemo(loadPrefs, [mode]);        // read again on each switch: allergies may have just been saved
  const [mine, setMine] = useState(() => plate.items.length > 0);   // the studio shows your own plate once you change it
  const list = useMemo(() => {
    const h = new Date().getHours(), slot = h < 11 ? "b" : h < 16 ? "l" : "d";
    const ok = DISHES.filter((d) => picOf(d.id) && !barred(d, prefs.out) && patternOk(d, prefs.pattern));
    const first = ok.filter((d) => d.slots.includes(slot));
    return [...first, ...ok.filter((d) => !first.includes(d))];
  }, [prefs]);
  const [mi, setMi] = useState(0);
  const dish = list[mi % Math.max(1, list.length)];
  const has = plate.items.length > 0;
  useEffect(() => { if (dish) onMeal?.({ title: dish.name, src: picOf(dish.id)?.src }); }, [dish]);   // eslint-disable-line react-hooks/exhaustive-deps
  const yours = mine && has && mode === "meal";
  const items = useMemo(() => (yours ? plate.items.filter((it) => food(it.k)).map((it) => ({ id: it.id, k: it.k, q: gramsOf(food(it.k), it.q, it.unit), x: it.x, y: it.y })) : dish ? itemsOf(dish) : []), [dish, yours, plate.items]);
  const before = useRef(plate.items);
  useEffect(() => { if (before.current !== plate.items) { before.current = plate.items; setMine(plate.items.length > 0); } }, [plate.items]);
  const [landed, setLanded] = useState(still ? 99 : 0);
  const [pic, setPic] = useState(still);
  const [playing, setPlaying] = useState(!still);   // move on to the next meal by itself
  const [paused, setPaused] = useState(false);        // only the Pause button holds the drops themselves
  const [reason, setReason] = useState("");
  const n = items.length;
  const finalT = useMemo(() => totals(items), [items]);

  // the first meal holds the guide's hello back (it must not cover the plate), then lets it come
  useEffect(() => { const el = document.documentElement; el.dataset.rolling = "live"; const t = setTimeout(() => { el.dataset.rolling = "done"; }, still ? 600 : 9000); return () => { clearTimeout(t); delete el.dataset.rolling; }; }, [still]);

  // reset on a new meal
  useEffect(() => { setLanded(still ? n : 0); setPic(still); }, [mi, still, n]);
  // the timeline
  useEffect(() => {
    if (yours || paused || still || mode !== "meal" || !onScreen || !n) return undefined;
    const per = Math.max(380, Math.min(620, 4300 / n));
    let t;
    if (landed < n) t = setTimeout(() => setLanded((x) => x + 1), landed === 0 ? 700 : per);
    else if (!pic) t = setTimeout(() => setPic(true), 380);
    else if (playing) t = setTimeout(() => setMi((x) => x + 1), 2600);
    return () => clearTimeout(t);
  }, [yours, playing, paused, still, mode, onScreen, landed, pic, n]);

  // anything the reader does stops the show
  const stop = useCallback(() => setPlaying(false), []);
  useEffect(() => {
    if (has) setPlaying(false);
    const typing = (e) => { if (e.target?.matches?.("input,textarea,[contenteditable]") && !root.current?.contains(e.target)) setPlaying(false); };
    document.addEventListener("focusin", typing);
    return () => document.removeEventListener("focusin", typing);
  }, [has]);

  // a chosen meal still drops its food onto the plate; it just does not roll on by itself afterwards
  const step = (d) => { setMine(false); setPlaying(false); setPaused(false); setMode("meal"); setLanded(still ? 99 : 0); setPic(still); setMi((x) => (x + d + list.length) % list.length); };
  // things that carry an allergen only in some brands: said wherever a dish or your plate is shown
  const label = mode === "meal" && dish ? checkLine(checksOf(dish, yours ? items : null, yours ? plate.name || "Your plate" : dish.name)) : "";
  const useThis = () => {
    const placed = []; const base = plate.items.slice();
    for (const it of items) { const f = food(it.k); const sp = spotFor([...base, ...placed], f); placed.push({ ...it, id: uid(), ...sp }); }
    setPlate((p) => ({ ...p, name: p.items.length ? p.name : dish.name, items: [...p.items, ...placed] }));
    onUsed?.(dish);
  };
  useEffect(() => { setReason(dish ? `${dish.min} minutes${dish.batch > 1 ? `, makes ${dish.batch} days of leftovers` : ""}; ${dish.cu.join(", ")} cooking.` : ""); }, [dish]);

  // ---- browse mode: the plate hovers and turns, a beam rises from the section in focus
  const [theta, setTheta] = useState(0);
  const [hold, setHold] = useState(false);
  const [fi, setFi] = useState(0);
  const drag = useRef(null);
  useEffect(() => {
    if (mode !== "browse" || still || !onScreen) return undefined;
    let raf = 0, last = performance.now();
    const tick = (now) => { const dt = now - last; last = now; if (!hold && !drag.current) setTheta((a) => (a + dt * 0.006) % 360); raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick); return () => cancelAnimationFrame(raf);
  }, [mode, still, onScreen, hold]);
  const zones = Object.entries(PLATE_ZONES);
  const focus = useMemo(() => {
    let best = zones[0][0], bd = 999;
    for (const [k, z] of zones) { const a = ((((z.a0 + z.a1) / 2 + theta) % 360) + 360) % 360, d = Math.abs(a - 180); if (d < bd) { bd = d; best = k; } }
    return best;
  }, [theta]);   // eslint-disable-line react-hooks/exhaustive-deps
  const bank = useMemo(() => {
    const out = {};
    for (const [k] of zones) out[k] = FOODS.filter((f) => zoneOf(f) === k && !barred({ ing: [[f.k]] }, prefs.out) && !(f.dish)).filter((f) => photoFor(f.k)).slice(0, 14);
    return out;
  }, [prefs]);   // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { setFi(0); }, [focus]);
  useEffect(() => {
    if (mode !== "browse" || still || !onScreen || hold) return undefined;
    const t = setInterval(() => setFi((x) => x + 1), 1800); return () => clearInterval(t);
  }, [mode, still, onScreen, hold]);
  const focusFoods = bank[focus] || [];
  const beamFood = focusFoods.length ? focusFoods[fi % focusFoods.length] : null;
  const beginBrowse = () => { setMine(false); setPlaying(false); setMode("browse"); };
  const dropFood = (f) => {
    const sp = spotFor(plate.items, f);
    setPlate((p) => ({ ...p, items: [...p.items, { id: uid(), k: f.k, q: 1, unit: f.p?.[0] ? "p:" + f.p[0][0] : "g", ...sp }] }));
    onUsed?.(null);
  };
  const turnBy = (dx) => setTheta((a) => (a + dx + 360) % 360);

  if (!dish) return null;
  const zonePos = (k, r = 0.3) => { const z = PLATE_ZONES[k]; return polar((z.a0 + z.a1) / 2 + theta, r); };
  const arc = (a0, a1, r) => { const p = (a) => [50 + r * Math.sin((a * Math.PI) / 180), 50 - r * Math.cos((a * Math.PI) / 180)]; const [x0, y0] = p(a0), [x1, y1] = p(a1); return `M50 50 L${x0.toFixed(2)} ${y0.toFixed(2)} A${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1.toFixed(2)} ${y1.toFixed(2)} Z`; };
  const shown = yours ? n : landed;
  const placed = useMemo(() => { if (yours) return items; const out = []; for (const it of items.slice(0, landed)) { const f = food(it.k); out.push({ ...it, ...spotFor(out, f) }); } return out; }, [items, landed, yours]);
  const rec = useMemo(() => recipe(items.map((i) => ({ ...i, unit: "g" })), 1), [items]);
  const p = picOf(dish.id);
  const lastFood = landed > 0 && landed <= n ? food(items[landed - 1].k) : null;

  return (
    <section ref={root} className={`rp rp-${dir} rp-mode-${mode}${still ? " is-still" : ""}`} data-dir={dir} aria-label="Meals rolling onto the plate"
      onPointerDown={(e) => { if (!e.target.closest(".rp-ctl,.rp-nut,.rp-seeit,.rp-switch,.rp-chip")) stop(); }}>
      {showSwitch && (
        <div className="rp-switch" role="group" aria-label="Preview: three directions">
          {[["a", "Hover"], ["b", "Slab"], ["c", "Studio"]].map(([k, l]) => (<button key={k} type="button" aria-pressed={dir === k} onClick={() => { setDir(k); try { localStorage.setItem("relish-plate-dir", k); } catch { /* ignore */ } }}>{l}</button>))}
        </div>
      )}
      <header className="rp-head">
        <p className="rp-kicker">{yours ? "Now" : <>{SLOT_NAME[dish.slots[0]]} · {dish.cu[0].replace("-", " ")}</>}</p>
        <h2 className="rp-title" aria-live={playing ? "off" : "polite"}>{yours ? plate.name || "Your plate" : dish.name}</h2>
        {label && <p className="rp-check" role="note">{label}</p>}
      </header>

      <div className="rp-stage">
        <div className="rp-plate-wrap" style={{ "--tilt": TILT }}>
          <div className="rp-shadow" aria-hidden="true" />
          <div className="rp-disc" onPointerDown={(e) => { if (mode === "meal" && !has) beginBrowse(); drag.current = mode === "browse" ? { x: e.clientX } : null; setHold(true); }}
            onPointerMove={(e) => { if (drag.current) { turnBy((e.clientX - drag.current.x) * 0.6); drag.current.x = e.clientX; } }}
            onPointerUp={() => { drag.current = null; setHold(false); }} onPointerCancel={() => { drag.current = null; setHold(false); }}>
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" className="rp-wedges">
              <g transform={`rotate(${mode === "browse" ? theta : 0} 50 50)`}>
                {zones.map(([k, z]) => (<path key={k} className={"rp-wedge rp-w-" + k + (mode === "browse" && focus === k ? " is-focus" : "")} d={arc(z.a0, z.a1, 45)} />))}
              </g>
            </svg>
          </div>
          {mode === "browse" && zones.map(([k, z]) => { const c = zonePos(k, 0.3); return (
            <span key={k} className={"rp-slab" + (focus === k ? " is-focus" : "")} style={pos(c.x, c.y)}>{z.label}</span>); })}
          {mode === "meal" && dir === "b" && zones.map(([k, z]) => { const c = polar((z.a0 + z.a1) / 2, 0.29); const lit = placed.some((it) => zoneOf(food(it.k)) === k); return (
            <span key={k} className={"rp-slab rp-slab-rest" + (lit ? " is-focus" : "")} style={pos(c.x, c.y)}>{z.label}</span>); })}
          {mode === "meal" && placed.map((it, i) => (
            <Chip key={it.id} k={it.k} cls={"rp-food" + (i === landed - 1 && !still ? " is-drop" : "")} style={pos(it.x, it.y)} />
          ))}
          {mode === "browse" && (() => { const c = zonePos(focus, 0.3); return (
            <div className="rp-beam" style={pos(c.x, c.y)} aria-hidden={!beamFood}>
              <i className="rp-ray" />
              {beamFood && (<><Chip key={beamFood.k} k={beamFood.k} cls="rp-float" onClick={() => dropFood(beamFood)} label={`Drop ${beamFood.name} onto the plate`} />
                <span className="rp-bname" key={beamFood.k + "n"}>{beamFood.name.replace(/,.*$/, "")}<small>{brought(beamFood.k, 100) || "a plain staple"}</small></span></>)}
            </div>); })()}
        </div>
        {!yours && <figure className={"rp-pic" + (pic && mode === "meal" ? " is-in" : "")}>
          {p ? <img src={p.src} alt={`${dish.name}, a generated picture of the finished dish`} width="512" height="384" /> : <div className="rp-nopic">Picture coming</div>}
          <figcaption>{p?.ai ? "AI picture" : ""}</figcaption>
        </figure>}
        <p className="rp-bring" aria-live="polite">{mode === "meal" && !yours && lastFood && landed <= n ? <><b>{lastFood.name.replace(/,.*$/, "")}</b> {brought(items[landed - 1].k, items[landed - 1].q) ? `brings ${brought(items[landed - 1].k, items[landed - 1].q)}` : "joins the plate"}</> : mode === "browse" ? "Swipe to turn the plate. Tap a food to drop it on." : ""}</p>
      </div>

      <Nutrients items={items} landed={mode === "meal" ? shown : 0} still={still} finalT={finalT} />

      <div className="rp-ctl" role="group" aria-label="Meals">
        <button type="button" onClick={() => step(-1)} aria-label="Previous meal">‹ Back</button>
        <button type="button" onClick={() => { if (mode === "browse") { setMode("meal"); setPaused(false); setPlaying(!still); } else { setMine(false); setPaused(playing && !yours); setPlaying(yours || !playing); } }} aria-pressed={playing} disabled={still && mode === "meal"}>{playing ? "Pause" : mode === "browse" ? "Back to meals" : "Play"}</button>
        <button type="button" onClick={() => step(1)} aria-label="Next meal">Next ›</button>
        {!yours && <button type="button" className="rp-use" onClick={useThis}>{has ? "Add these to my plate" : "Use this one"}</button>}
        {mode === "meal" && <button type="button" onClick={beginBrowse}>Browse foods</button>}
        <button type="button" className="rp-show" onClick={() => window.dispatchEvent(new Event("relish-showme"))}>Show me a month of meals</button>
      </div>
      {!yours && <details className="rp-seeit rp-note"><summary>See the recipe</summary>
        <p>{reason}</p>
        <ul>{rec.ingredients.map((x, i) => <li key={i}>{x.amount} {x.name}</li>)}</ul>
        <ol>{rec.steps.map((s, i) => <li key={i}>{s}</li>)}</ol>
        <p>Picture: made with Google Gemini from the ingredient list above, then checked against it. Numbers: {(() => { const c = citeOf(food(items[0]?.k)); return c ? c.label : "USDA"; })()} and other public tables.</p>
      </details>}
    </section>
  );
}
