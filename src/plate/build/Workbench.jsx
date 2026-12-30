// The plate workbench (docs/plate-builder.md): composer (type or speak), the plate (drag on, drag off), the amount
// editor and the tally. It edits any plate it is given, so the single plate (BuildPage) and each meal slot of the
// rotation planner use the same one:  <Workbench plate={p} setPlate={setP} showEnergy={on} setShowEnergy={setOn}>{actions}</Workbench>
import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Icon from "../../ui/Icon.jsx";
import { W, useWorld } from "../../ui/world.jsx";
import {
  food, fdcUrl, citeOf, search, interpret, phraseName, onRegister, totals, itemEnergy, unitsFor, gramsOf, defaultAmount, describe, freeSpot, spotFor, PLATE_ZONES, PLATE_SIDES, SIDE_STONES, ZONE_TARGET, zoneOf, zoneFill, sideFill, uid,
} from "./lib.js";
import { inSection } from "./section.js";
import { canListen, useSpeech, useTween, useReducedMotion } from "./hooks.js";
import { usePortion } from "./PortionBar.jsx";
import { HepView, MacroMap } from "./Views.jsx";
import { combosOn, combine, splitDish } from "./combos.js";
import Category, { GROUP_KEYS, groupName } from "./Category.jsx";

// the world pantry (USDA FNDDS + IFCT 2017) and recipe import load only when needed
const RecipeImport = lazy(() => import("./RecipeImport.jsx"));
const Pantry = lazy(() => import("./Pantry.jsx"));
const world = () => import("./world.js");
const dishes = () => import("./dish.js");

const fmt = (x, d = 0) => (Number.isFinite(x) ? x.toLocaleString(undefined, { maximumFractionDigits: d, minimumFractionDigits: 0 }) : "—");
const sizeFor = (g) => Math.round(Math.min(96, Math.max(42, 30 + Math.sqrt(g) * 2.6)));

const PHOTOS = Object.values(import.meta.glob("./photos.json", { eager: true }))[0]?.default?.photos || {};
export const photoFor = (k) => PHOTOS[k] || null;


/** One food's icon in both worlds: a photo (or a muted token) when Grounded, the emoji when Approachable. */
export function FoodIcon({ k, size = 44 }) {
  const f = food(k);
  if (!f) return null;
  const ph = photoFor(k);
  return (
    <span className="bp-icon" style={{ "--s": size + "px" }} aria-hidden="true">
      <W real={ph ? <img className="bp-photo" src={ph.src} alt="" width={size} height={size} draggable="false" /> : <span className="bp-token">{f.e}</span>}
        cozy={<span className="bp-emoji">{f.e}</span>} />
    </span>
  );
}

// ---------------------------------------------------------------- composer: type or speak
function Composer({ onStartDrag, onAddFood, inputRef, plateNow, replaceItems, addDish, onSplitAsk, micApi, onListening }) {
  const [more, setMore] = useState([]);           // world-pantry matches when the core list is thin
  const [importing, setImporting] = useState(false);
  const [browsing, setBrowsing] = useState(false);
  const [look] = useWorld();
  const lastRun = useRef(null);                   // the last interpret() call, re-run when misses turn up elsewhere
  const [text, setText] = useState("");
  const [pending, setPending] = useState("");     // the phrase still being spoken
  const [status, setStatus] = useState(null);     // { kind, text } of the last thing understood
  const [miss, setMiss] = useState([]);
  const [doubts, setDoubts] = useState([]);       // amounts too big to be real ("1923 cups"): the usual amount was used
  const live = useRef(null);                      // { base, session, text } for the current utterance
  const segment = text.split(/,|;|\+|&|\band\b|\bwith\b|\bplus\b/).pop().replace(/^[\s\d½¼¾⅓⅔⅛./]+/, "")
    .replace(/^(cups?|tbsps?|tablespoons?|tsps?|teaspoons?|grams?|g|oz|ounces?|slices?|pieces?|small|medium|large|of|a|an|half)\s+/gi, "").trim();
  const isCommand = /^(no|not|sorry|make|change|remove|take|scratch|undo|double|clear|actually)\b/i.test(text.trim());
  const core = useMemo(() => (segment.length >= 1 && !isCommand ? search(segment, 6) : []), [segment, isCommand]);
  useEffect(() => {
    setMore([]);
    if (isCommand || segment.length < 3 || core.length >= 4) return;
    let live = true;
    const tm = setTimeout(() => world().then((m) => m.searchWorld(segment, 6)).then((list) => { if (live) setMore(list.filter((f) => !core.some((c) => c.k === f.k))); }).catch(() => {}), 220);
    return () => { live = false; clearTimeout(tm); };
  }, [segment, isCommand, core]);
  const results = [...core, ...more].slice(0, 6);

  const say = (r) => {
    const d = [...r.done].reverse().find((x) => STATUS[x.kind]);
    if (d) setStatus(d);
    setMiss(r.misses);
    setDoubts(r.doubts || []);
    if (r.misses.length) retryInWorld(r.misses);
  };
  // "split the sambar": a world dish has no ingredient list of its own, so the workbench asks for an estimate (once)
  const asked = useRef(new Set());
  const askSplits = (r, final) => {
    if (!final) return;
    for (const d of r.done) if (d.kind === "split-ask" && !asked.current.has(d.id)) { asked.current.add(d.id); onSplitAsk(d.id); }
  };
  // "a bowl of sambar", "two idlis": not in the core list, so look in the world pantry and read the words again
  const retryInWorld = (misses) => {
    const run = lastRun.current;
    world().then(async (m) => {
      const found = (await Promise.all(misses.map((x) => m.searchWorldOnly(phraseName(x) || x, 1)))).flat();
      if (!found.length || lastRun.current !== run || !run) return;
      const r = interpret(run.text, run.base, run.opts);
      replaceItems(r.items, run.src);
      if (run.src === "input" && !r.misses.length) setText("");
      const d = r.done[r.done.length - 1];
      if (d) setStatus(d);
      setMiss(r.misses);
    }).catch(() => {});
  };
  // typed: the whole line is final, applied to the plate as it is now (so corrections and edits work typed too)
  const submit = () => {
    if (!text.trim()) return;
    const run = { text, base: plateNow.current.items, opts: { final: true, session: uid() }, src: "input" };
    lastRun.current = run;
    const r = interpret(run.text, run.base, run.opts);
    replaceItems(r.items, "input");
    say(r);
    askSplits(r, true);
    if (r.done.length || !r.misses.length) setText("");
  };
  // spoken: re-read the whole utterance on every update; finished phrases become food, the open one stays as words
  // A browser can hold everything as "interim" until the speaker stops, so items would all land at the end. When the
  // words stop changing for a moment, the open phrase is committed and a pause mark is kept at that point.
  const stall = useRef(0);
  const speech = useSpeech((heard, final, ended) => {
    if (!live.current) live.current = { base: plateNow.current.items, session: uid(), cuts: [] };
    const L = live.current;
    let words = heard;
    for (const c of L.cuts) if (words.startsWith(c) && words.length > c.length && !/^\s*\|/.test(words.slice(c.length))) words = c + " | " + words.slice(c.length).trim();
    clearTimeout(stall.current);
    if (!final && !ended) {
      stall.current = setTimeout(() => {
        if (live.current !== L || L.text !== words) return;
        L.cuts = [...L.cuts.filter((c) => !words.startsWith(c) || c === words), words].slice(-6);
        const r = interpret(words, L.base, { final: true, session: L.session });
        replaceItems(r.items, "live");
        setPending("");
        say(r);
      }, 1100);
    }
    L.text = words;
    const run = { text: words, base: L.base, opts: { final, session: L.session }, src: "live" };
    lastRun.current = run;
    const r = interpret(run.text, run.base, run.opts);
    replaceItems(r.items, "live");
    setPending(final ? "" : r.pending);
    say(r);
    askSplits(r, final);
    if (ended) live.current = null;
  });
  const start = () => { live.current = null; setPending(""); setStatus(null); setMiss([]); setDoubts([]); speech.start(); };
  // the big mic under the tally drives this same listener
  if (micApi) micApi.current = { start, stop: speech.stop };
  useEffect(() => { onListening?.(speech.on); }, [speech.on, onListening]);

  const STATUS = {
    add: { real: "Added", cozy: "On the plate!" }, swap: { real: "Swapped", cozy: "Swapped it!" }, edit: { real: "Changed", cozy: "Changed it!" },
    remove: { real: "Removed", cozy: "Took it off" }, undo: { real: "Undone", cozy: "Scratched that" }, clear: { real: "Cleared the plate", cozy: "Fresh plate!" },
    dish: { real: "Split into its usual ingredients", cozy: "Here's what's in it!" }, combine: { real: "Combined", cozy: "Ta-da, a dish!" },
    split: { real: "Split", cozy: "Pulled apart!" }, "split-ask": { real: "Looking up its ingredients", cozy: "Peeking inside…" },
  };
  return (
    <div className="bp-compose" data-group="compose">
      <form className="bp-form" onSubmit={(e) => { e.preventDefault(); submit(); }} role="search">
        <label className="rl-sr" htmlFor="bp-q">Add foods, or change what's on the plate</label>
        <input id="bp-q" ref={inputRef} className="bp-input" type="text" autoComplete="off" spellCheck={false} enterKeyHint="go" value={text}
          onChange={(e) => { setText(e.target.value); setMiss([]); }} readOnly={speech.on}
          placeholder={speech.on ? "Listening…" : "Type or say: 1 cup rice, 2 tbsp black beans"} aria-describedby="bp-hint" />
        {canListen && (
          <button type="button" className={"bp-mic" + (speech.on ? " is-on" : "")} id="bp-mic" onClick={speech.on ? speech.stop : start}
            aria-pressed={speech.on} aria-label={speech.on ? "Stop listening" : "Say your plate"}>
            <span className="bp-mic-wave" aria-hidden="true" /><MicGlyph />
          </button>
        )}
        <button type="submit" className="bp-go" aria-label="Add to plate"><Icon name="arrow" size={20} /></button>
      </form>
      <button type="button" className="bp-paste" onClick={() => setImporting(true)}>
        <Icon name="text" size={16} /> <W real="Paste or upload a recipe" cozy="Got a recipe? Paste it in" />
      </button>
      <button type="button" className="bp-paste" aria-expanded={browsing} onClick={() => setBrowsing((v) => !v)}>
        <Icon name="search" size={16} /> <W real="Browse by cuisine or diet" cozy="Peek in the pantry" />
      </button>
      {browsing && (
        <Suspense fallback={<p className="bp-note" aria-busy="true">Opening the pantry…</p>}>
          <Pantry onPick={onAddFood} onClose={() => setBrowsing(false)} Icon={Icon} FoodIcon={FoodIcon} />
        </Suspense>
      )}
      {importing && (
        <Suspense fallback={<p className="bp-note" aria-busy="true">Opening…</p>}>
          <RecipeImport onClose={() => setImporting(false)}
            onDish={(f, servings) => { addDish(f, servings); setImporting(false); }}
            onFood={(f) => { onAddFood(f.k, inputRef.current); setImporting(false); }} />
        </Suspense>
      )}
      {speech.on && createPortal(
        <div className={"bp-listen" + (speech.asking ? " is-asking" : "")} role={speech.asking ? "alertdialog" : "status"} aria-live="polite" data-world={look}>
          {speech.asking ? <>
            <span className="bp-listen-t"><W real="Still there? Say “yes” to keep going or “no” to stop." cozy="Still there? Say “yes” or “no”!" /></span>
            <button type="button" className="rl-btn bp-listen-b" onClick={speech.keep}>Yes</button>
            <button type="button" className="rl-btn is-ghost bp-listen-b" onClick={speech.stop}>Stop</button>
          </> : <>
            <span className="bp-listen-dot" aria-hidden="true" />
            <span className="bp-listen-t">{pending ? <span key={pending.split(" ").length} className="bp-live-words">“{pending}”</span>
              : status && speech.on ? <><b><W real={STATUS[status.kind].real} cozy={STATUS[status.kind].cozy} /></b> “{status.text}”</>
              : <W real="Listening until you stop" cozy="Listening! Say “that's all” when done" />}</span>
            <button type="button" className="rl-btn is-ghost bp-listen-b" onClick={speech.stop}>Stop</button>
          </>}
        </div>, document.body)}
      {speech.on && (
        <p id="bp-live" className={"bp-live" + (pending ? " has-words" : "")} aria-live="off">
          {pending ? <span key={pending.split(" ").length} className="bp-live-words">{pending}</span>
            : <span className="bp-live-idle"><W real="Say a food, an amount or a dish. “No, I meant…” fixes it; “that's all” stops." cozy="Go on, tell me! “No, I meant…” fixes things, “that's all” stops." /></span>}
        </p>
      )}
      <p id="bp-hint" className="bp-hint" aria-live="polite">
        {speech.error === "blocked" ? "The microphone is blocked for this site; you can still type."
          : speech.error === "quiet" ? "I didn't catch anything. Tap the mic and try again."
          : doubts.length ? <>Heard “{doubts[0].heard}” for {doubts[0].name.toLowerCase()}; that can't be one plate, so I used {doubts[0].used}. Say the amount again to change it.</>
          : miss.length ? <>Not in the pantry yet: <b>{miss.join(", ")}</b>. Try a simpler name.</>
          : status ? <span key={status.text} className="bp-said"><b><W real={STATUS[status.kind].real} cozy={STATUS[status.kind].cozy} /></b> “{status.text}”{status.dish && status.kind !== "dish" ? ` → ${status.dish}` : ""}</span>
          : speech.on ? <W real="Listening…" cozy="I'm all ears!" /> : null}
      </p>
      {results.length > 0 && !speech.on && (
        <ul className="bp-results" aria-label="Matching foods">
          {results.map((f) => {
            const d = defaultAmount(f);
            const c = citeOf(f);
            return (
              <li key={f.k}>
                <button type="button" className="bp-result"
                  onPointerDown={(e) => onStartDrag(e, { kind: "new", k: f.k, after: () => setText("") })}
                  onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onAddFood(f.k, e.currentTarget); setText(""); } }}>
                  <FoodIcon k={f.k} size={34} />
                  <span className="bp-result-t">{f.name}<small>{describe(f, d)} · {fmt(itemEnergy({ k: f.k, ...d }))} kcal{c ? ` · ${c.label}` : ""}</small></span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
const MicGlyph = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
    <rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5 11a7 7 0 0 0 14 0M12 18v3" />
  </svg>
);

// ---------------------------------------------------------------- the plate
// the Healthy Eating Plate's sections, drawn before anything is added (lib.js PLATE_ZONES / PLATE_SIDES)
const SIDE_GLYPH = { oil: "🫒", drink: "💧", dairy: "🥛", extra: "🍯" };
function PlateZones({ items = [], open, onOpen }) {
  const used = new Set(items.map((it) => zoneOf(food(it.k))));
  const arc = (a0, a1, r) => {
    const p = (a) => [50 + r * Math.sin((a * Math.PI) / 180), 50 - r * Math.cos((a * Math.PI) / 180)];
    const [x0, y0] = p(a0), [x1, y1] = p(a1);
    return `M50 50 L${x0.toFixed(2)} ${y0.toFixed(2)} A${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1.toFixed(2)} ${y1.toFixed(2)} Z`;
  };
  return (
    <>
      <svg className="bp-zones" viewBox="0 0 100 100" aria-hidden="true">
        {Object.entries(PLATE_ZONES).map(([k, z]) => {
          const mid = ((z.a0 + z.a1) / 2) * Math.PI / 180;
          return (
            <g key={k} className={"bp-zone bp-zone-" + k + (open === k ? " is-open" : "")} style={{ "--ox": (Math.sin(mid) * 4).toFixed(2) + "px", "--oy": (-Math.cos(mid) * 4).toFixed(2) + "px" }}>
              <path d={arc(z.a0, z.a1, 44)} />
              <text x={50 + 39 * Math.sin(mid)} y={50 - 39 * Math.cos(mid)} textAnchor="middle" dominantBaseline="middle"
                transform={`rotate(${((z.a0 + z.a1) / 2 > 90 && (z.a0 + z.a1) / 2 < 270 ? (z.a0 + z.a1) / 2 - 180 : (z.a0 + z.a1) / 2)} ${50 + 39 * Math.sin(mid)} ${50 - 39 * Math.cos(mid)})`}>{z.label}</text>
            </g>
          );
        })}
      </svg>
      {Object.entries(PLATE_SIDES).map(([k, s]) => (
        <button key={k} type="button" className={"bp-side bp-side-" + k + (used.has(k) ? " is-used" : "")} style={{ left: s.spots[0][0] * 100 + "%", top: s.spots[0][1] * 100 + "%" }}
          onClick={(e) => { e.stopPropagation(); onOpen?.(k); }} aria-label={`Open ${s.label}: every food, and what to know`} tabIndex={used.has(k) ? -1 : 0}>
          <span className="bp-side-e" aria-hidden="true">{SIDE_GLYPH[k]}</span><small>{s.label}</small>
        </button>
      ))}
    </>
  );
}

const PREF3D = "relish.plate3d";
// how far each slab is weighed down: by the amount on it, and never past its share of the plate
const weighed = (z, scale) => Object.fromEntries(Object.entries(ZONE_TARGET).map(([k, t]) => [k, Math.min(z.levels[k], (z.ml[k] || 0) / (Math.max(60, t * 300) * scale))]));
// the same state in words (for everyone, and for screen readers); more than a share is only said, never judged
const stateOf = (z, k, aside) => (aside.has(k) ? "set aside" : !z.ml[k] ? "empty" : z.enough[k] ? (z.ml[k] / z.total > 1.5 * ZONE_TARGET[k] ? "full, more than its share" : "full") : "part full");
// the same for the stones beside the plate; a food that does not fit is named by what would, with no judging
const LIGHTS = { dairy: "lights with milk or yogurt", oil: "lights with a liquid oil", drink: "lights with water, tea or coffee" };
const sideStateOf = (s, k) => (!s.has[k] ? "empty" : s.enough[k] ? (s.fit[k] > 1.5 ? "full, more than one serving" : "full") : s.fit[k] ? "part full" : LIGHTS[k]);
const weakDevice =() => (navigator.hardwareConcurrency || 4) <= 2 || (navigator.deviceMemory || 4) <= 1;
const forced3d = () => typeof location !== "undefined" && /[?&]plate3d=1/.test(location.search);
function webglOk() { try { const c = document.createElement("canvas"); return !!(c.getContext("webgl2") || c.getContext("webgl")); } catch { return false; } }

function Plate({ plate, plateRef, selected, onSelect, onStartDrag, fresh, name, setName, over, combos, pairing, merge, onCombine, apiRef, onAdd, under, studio, tools }) {
  const [cat, setCat] = useState(null);             // the opened part of the plate
  const [aside, setAside] = useState(() => new Set());   // sections the reader set aside (a plate without dairy-free fruit, say): the rest can still unlock
  const portion = usePortion();                          // the reader's portion (PortionBar.jsx): how much counts as enough
  const [unlockedMsg, setUnlockedMsg] = useState(false);
  const world = useWorld();
  const osStill = useReducedMotion(), [calm, setCalm] = useState(() => Number(document.documentElement.dataset.calm || 0) >= 1);
  useEffect(() => {   // the site's own Calm switch stills the plate too
    const el = document.documentElement, mo = new MutationObserver(() => setCalm(Number(el.dataset.calm || 0) >= 1));
    mo.observe(el, { attributes: true, attributeFilter: ["data-calm"] });
    return () => mo.disconnect();
  }, []);
  const reduceMotion = osStill || calm;
  const canvasRef = useRef(null);
  const [want3d] = useState(() => { try { const v = localStorage.getItem(PREF3D); if (forced3d()) return true; if (v) return v === "3d"; } catch { /* private mode */ } return !weakDevice(); });
  const [broken, setBroken] = useState(() => !forced3d() && typeof document !== "undefined" && !webglOk());
  const [ready, setReady] = useState(false);
  const on3d = want3d && !broken;
  const itemsRef = useRef(plate.items); itemsRef.current = plate.items;
  useEffect(() => {
    if (!on3d || !canvasRef.current) return undefined;
    let api = null, dead = false;
    import("./plate3d/scene.js").then(({ createPlate }) => {
      if (dead || !canvasRef.current) return;
      try {
        api = createPlate(canvasRef.current, {
          zones: PLATE_ZONES, stones: Object.fromEntries(SIDE_STONES.map((k) => [k, PLATE_SIDES[k].spots])), world, still: reduceMotion, force: forced3d(),
          onLost: () => { setBroken(true); setReady(false); if (apiRef) apiRef.current = null; },
          place(spots, project) {
            const root = plateRef.current; if (!root) return;
            for (const [id, sp] of spots) {
              const el = root.querySelector(`.bp-item[data-id="${id}"]`); if (!el) continue;
              el.style.setProperty("--sx", sp.x.toFixed(1) + "px"); el.style.setProperty("--sy", sp.y.toFixed(1) + "px");
              el.style.setProperty("--sw", Math.max(44, sp.w).toFixed(0) + "px"); el.style.setProperty("--sh", Math.max(44, sp.h).toFixed(0) + "px"); el.style.zIndex = String(2 + sp.z);
            }
            for (const [k, sd] of Object.entries(PLATE_SIDES)) {
              const el = root.querySelector(".bp-side-" + k); if (!el) continue;
              const [x, y] = project(sd.spots[0][0], sd.spots[0][1]); el.style.setProperty("--sx", x.toFixed(1) + "px"); el.style.setProperty("--sy", y.toFixed(1) + "px");
            }
          },
        });
      } catch { setBroken(true); return; }
      if (apiRef) apiRef.current = api; setReady(true);
      api.sync(itemsRef.current.filter((i) => food(i.k)).map(toThree), { selected });
    }).catch(() => setBroken(true));
    return () => { dead = true; setReady(false); if (apiRef) apiRef.current = null; api?.dispose(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [on3d]);
  const toThree = (it) => ({ zone: zoneOf(food(it.k)), id: it.id, food: food(it.k), grams: gramsOf(food(it.k), it.q, it.unit), x: it.x, y: it.y, delay: fresh[it.id]?.delay || 0 });
  useEffect(() => { if (ready && apiRef?.current) apiRef.current.sync(plate.items.filter((i) => food(i.k)).map(toThree), { selected, merging: merge?.ids, target: pairing?.target }); }, [ready, plate.items, selected, merge, pairing?.target]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (ready) apiRef.current?.skin(world); }, [ready, world, apiRef]);
  useEffect(() => { if (ready) apiRef.current?.still(reduceMotion); }, [ready, reduceMotion, apiRef]);
  useEffect(() => { if (ready) apiRef.current?.open(cat); }, [ready, cat, apiRef]);
  useEffect(() => { if (ready) apiRef.current?.onUnlock((on) => setUnlockedMsg(on)); }, [ready, apiRef]);
  const fill = useMemo(() => zoneFill(plate.items, portion.scale), [plate.items, portion.scale]);
  const sides = useMemo(() => sideFill(plate.items), [plate.items]);
  useEffect(() => { if (ready) apiRef.current?.fill(fill.enough, aside, fill.roomy, weighed(fill, portion.scale), sides); }, [ready, fill, sides, aside, apiRef, portion.scale]);
  const isFull = (k) => (ZONE_TARGET[k] ? !!fill.enough[k] && !aside.has(k) : !!sides.enough[k]);
  const toggleAside = useCallback((k) => setAside((s) => { const n = new Set(s); if (n.has(k)) n.delete(k); else n.add(k); return n; }), []);
  useEffect(() => { if (!unlockedMsg) return undefined; const t = setTimeout(() => setUnlockedMsg(false), 6000); return () => clearTimeout(t); }, [unlockedMsg]);
  // which part of the plate is under a screen point: a section of the circle, or one of the things standing beside it
  const zoneAt = (cx, cy) => {
    const root = plateRef.current; if (!root) return null;
    for (const k of Object.keys(PLATE_SIDES)) { const b = root.querySelector(".bp-side-" + k)?.getBoundingClientRect(); if (b && cx >= b.left - 6 && cx <= b.right + 6 && cy >= b.top - 6 && cy <= b.bottom + 6) return GROUP_KEYS.includes(k) ? k : null; }
    let p = on3d && ready ? apiRef.current?.toPlate(cx, cy) : null;
    if (!p) { const b = root.getBoundingClientRect(); p = { x: (cx - b.left) / b.width, y: (cy - b.top) / b.height }; }
    const dx = p.x - 0.5, dy = p.y - 0.5;
    if (Math.hypot(dx, dy) > 0.46) return null;
    const a = (Math.atan2(dx, -dy) * 180 / Math.PI + 360) % 360;
    return Object.keys(PLATE_ZONES).find((k) => a >= PLATE_ZONES[k].a0 && a < PLATE_ZONES[k].a1) || null;
  };
  const openCat = (k) => {
    setCat(k);
    if (k && !cat) plateRef.current?.scrollIntoView({ block: "start", behavior: reduceMotion ? "auto" : "smooth" });
  };
  const closeCat = useCallback(() => setCat(null), []);
  const onPlateKeys = useMemo(() => new Set(plate.items.map((i) => i.k)), [plate.items]);
  // each food's dish colour (the first dish it belongs to); while one is held, its partners glow in their dish's colour
  const colorOf = {};
  for (const m of combos) for (const id of m.ids) if (colorOf[id] == null) colorOf[id] = m.color;
  const pairOf = {};
  if (pairing) for (const m of combos) if (m.ids.includes(pairing.id)) for (const id of m.ids) if (id !== pairing.id && pairOf[id] == null) pairOf[id] = m.color;
  const fullParts = GROUP_KEYS.filter(isFull).map((k) => groupName(k));
  const stage = (
    <>
      {setName && <input className="bp-name" spellCheck={false} value={name} maxLength={60} onChange={(e) => setName(e.target.value)} aria-label="Plate name"
        placeholder="Name this plate" />}
      <div className={"bp-plate" + (over ? " is-over" : "") + (on3d ? " is-3d" : "") + (on3d && ready ? " is-3d-ready" : "")} ref={plateRef}
        onClick={(e) => { if (e.target.closest(".bp-item")) return; const k = zoneAt(e.clientX, e.clientY); if (k) openCat(k); }}
        onPointerLeave={() => apiRef?.current?.hover(null)}
        onPointerMove={on3d && ready && !reduceMotion ? (e) => { const b = e.currentTarget.getBoundingClientRect(); apiRef.current?.lean((e.clientX - b.left) / b.width - .5, (e.clientY - b.top) / b.height - .5); if (e.pointerType === "mouse") apiRef.current?.hover(e.target.closest(".bp-item") ? null : zoneAt(e.clientX, e.clientY)); } : undefined}>
        {on3d && <canvas ref={canvasRef} className="bp-3d" aria-hidden="true" />}
        <div className="bp-plate-rim" aria-hidden="true" />
        <PlateZones items={plate.items} open={cat} onOpen={(k) => openCat(cat === k ? null : k)} />
        <div className="bp-plate-well" aria-hidden="true" />
        {!plate.items.length && (
          <p className="bp-empty"><span><W real="Drag foods here" cozy="Drop yummy things here!" /></span></p>
        )}
        {plate.items.map((it) => {
          const f = food(it.k);
          if (!f) return null;
          const g = gramsOf(f, it.q, it.unit);
          const isNew = fresh[it.id];
          const merging = merge?.ids.includes(it.id);
          const cc = colorOf[it.id], pc = pairOf[it.id];
          const cls = "bp-item" + (selected === it.id ? " is-sel" : "") + (isNew ? " is-new" : "") + (isNew?.pop ? " is-pop" : "")
            + (cc != null && !pairing ? " can-combine" : "") + (pc != null ? " is-pair" : "") + (pairing?.target === it.id ? " is-target" : "")
            + (pairing?.id === it.id ? " is-held" : "") + (merging ? " is-merging" : "");
          return (
            <button key={it.id} type="button" className={cls} data-id={it.id}
              style={{ "--x": merging ? merge.x : it.x, "--y": merging ? merge.y : it.y, "--fx": (isNew?.fx || 0) + "px", "--fy": (isNew?.fy || 0) + "px", "--d": (isNew?.delay || 0) + "ms",
                ...(cc != null ? { "--cc": `var(--bp-combo-${cc})` } : {}), ...(pc != null ? { "--pc": `var(--bp-combo-${pc})` } : {}) }}
              aria-label={`${f.name}, ${describe(f, it)}.${cc != null ? " Can be combined into a dish." : ""} Tap to change, drag off the plate to remove.`}
              onPointerDown={(e) => onStartDrag(e, { kind: "move", id: it.id })}
              onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onSelect(it.id); } if (e.key === "Delete" || e.key === "Backspace") onSelect(it.id, "remove"); }}>
              {on3d ? null : <FoodIcon k={it.k} size={sizeFor(g)} />}
              <span className="bp-item-tag">{on3d && <FoodIcon k={it.k} size={16} />}{describe(f, it)}</span>
            </button>
          );
        })}
      </div>
    </>
  );
  const rest = (
    <>
      <p className="bp-sr" role="status">{fullParts.length ? `Full: ${fullParts.join(", ")}.` : ""}</p>
      <div className="bp-explore" role="group" aria-label="Open a part of the plate">
        {GROUP_KEYS.map((k) => <button key={k} type="button" className={"bp-3d-btn bp-x-" + k + (isFull(k) ? " is-full" : "")} aria-haspopup="dialog" aria-expanded={cat === k} onClick={() => openCat(cat === k ? null : k)}>{groupName(k)}{plate.items.length > 0 ? <small>{ZONE_TARGET[k] ? stateOf(fill, k, aside) : sideStateOf(sides, k)}</small> : null}</button>)}
      </div>
      <p className={"bp-unlock" + (unlockedMsg ? " is-on" : "")} role="status">{unlockedMsg ? <W real="Every part of the plate has enough. It unlocked." cozy="Every slab is happy! The plate unlocked!" /> : ""}</p>
      {cat && <Category zone={cat} onPick={setCat} onClose={closeCat} onAdd={onAdd} onPlate={onPlateKeys} FoodIcon={FoodIcon} aside={aside.has(cat)} onAside={PLATE_ZONES[cat] ? () => toggleAside(cat) : null} />}
      {combos.length > 0 && (
        <ul className="bp-combos" aria-label="Dishes these foods make">
          {combos.slice(0, 3).map((m) => (
            <li key={m.combo.id} style={{ "--cc": `var(--bp-combo-${m.color})` }}>
              <button type="button" className="bp-combo" onClick={() => onCombine(m)}>
                <span className="bp-combo-e" aria-hidden="true">{m.combo.e}</span>
                <span className="bp-combo-t">
                  <b>{m.combo.name}</b>
                  <small>{m.ids.map((id) => food(plate.items.find((i) => i.id === id)?.k)?.name.replace(/,.*$/, "")).filter(Boolean).join(" + ")}</small>
                </span>
                <span className="bp-combo-go"><W real="Combine" cozy="Mix!" /></span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {under}
    </>
  );
  if (!studio) return <div className="bp-stage" data-group="plate">{stage}{rest}</div>;
  // the studio and your own plate, seen together. The pinned plate shares a box with the studio only, so it can never
  // cover the controls, warnings or lists that come after.
  return (
    <>
      <div className="bp-duo">
        <div className="bp-duo-studio">{studio}</div>
        <div className="bp-stage" data-group="plate">{stage}{tools}</div>
      </div>
      <div className="bp-stage-rest" data-group="plate">{rest}</div>
    </>
  );
}

/** One tap changes a food by a sensible step: a quarter cup, half a piece, a spoon, 10 g. */
const stepFor = (unit) => (unit === "g" || unit === "ml" ? 10 : unit === "oz" ? 0.5 : unit === "cup" ? 0.25 : unit === "tbsp" || unit === "tsp" ? 1 : 0.5);
function OnPlate({ items, showEnergy, selected, onSelect, onQty, onRemove }) {
  if (!items.length) return null;
  return (
    <section className="bp-list" aria-label="On this plate">
      <h2 className="bp-list-h"><W real="On this plate" cozy="On your plate" /></h2>
      <ul>
        {items.map((it) => {
          const f = food(it.k);
          if (!f) return (
            <li key={it.id} className="bp-row is-wait"><span className="bp-row-t">Looking up this food…</span>
              <button type="button" className="bp-row-x" onClick={() => onRemove(it.id)} aria-label="Delete this food"><Icon name="close" size={18} /></button></li>
          );
          const st = stepFor(it.unit), low = it.q <= st;
          return (
            <li key={it.id} className={"bp-row" + (selected === it.id ? " is-sel" : "")}>
              <button type="button" className="bp-row-t" onClick={() => onSelect(it.id)} aria-label={`${f.name}: choose another unit`}>
                <FoodIcon k={it.k} size={34} />
                <span><b>{f.name}</b><small>{fmt(gramsOf(f, it.q, it.unit))} g{showEnergy ? ` · ${fmt(itemEnergy(it))} kcal` : ""}</small></span>
              </button>
              <span className="bp-row-q" role="group" aria-label={`Portion of ${f.name}`}>
                <button type="button" onClick={() => onQty(it.id, +(it.q - st).toFixed(3))} disabled={low} aria-label={`Less ${f.name}`}>−</button>
                <output aria-live="polite">{describe(f, it)}</output>
                <button type="button" onClick={() => onQty(it.id, +(it.q + st).toFixed(3))} aria-label={`More ${f.name}`}>+</button>
              </span>
              <button type="button" className="bp-row-x" onClick={() => onRemove(it.id)} aria-label={`Delete ${f.name}`}><Icon name="close" size={18} /></button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function Editor({ it, onChange, onRemove, onClose, onSplit, splitting }) {
  const f = food(it.k);
  if (!f) return null;
  const units = unitsFor(f);
  const g = gramsOf(f, it.q, it.unit);
  const step = stepFor(it.unit);
  return (
    <div className="bp-edit" role="group" aria-label={`Amount of ${f.name}`}>
      <FoodIcon k={it.k} size={40} />
      <div className="bp-edit-main">
        <p className="bp-edit-name">{f.name}</p>
        <div className="bp-edit-row">
          <button type="button" className="bp-step" onClick={() => onChange({ q: Math.max(step, +(it.q - step).toFixed(3)) })} aria-label="Less">−</button>
          <input className="bp-qty" type="number" inputMode="decimal" min="0" step={step} value={+(+it.q).toFixed(3)} aria-label="Amount"
            onChange={(e) => onChange({ q: Math.max(0, Number(e.target.value) || 0) })} />
          <button type="button" className="bp-step" onClick={() => onChange({ q: +(it.q + step).toFixed(3) })} aria-label="More">+</button>
          <select className="bp-unit" value={it.unit} aria-label="Unit"
            onChange={(e) => { const u = e.target.value; const nu = units.find((x) => x.id === u); onChange({ unit: u, q: nu ? +(g / nu.g).toFixed(u === "g" ? 0 : 2) || 1 : it.q }); }}>
            {units.map((u) => <option key={u.id} value={u.id}>{u.label}{u.id.startsWith("p:") ? ` (${fmt(u.g)} g)` : ""}</option>)}
          </select>
        </div>
        <p className="bp-edit-src">
          {fmt(g)} g · {fmt(itemEnergy(it))} kcal · {citeOf(f)?.url ? <a href={citeOf(f).url} target="_blank" rel="noreferrer">{f.fdc ? `USDA FoodData Central ${f.fdc}` : citeOf(f).label}</a> : citeOf(f)?.label}
          {it.unit === "cup" || it.unit === "tbsp" || it.unit === "tsp" ? <> · {f.mlFrom} (US cup)</> : null}
        </p>
      </div>
      <div className="bp-edit-act">
        {(f.dish || f.hep === "mixed" || f.k.includes(":")) && (
          <button type="button" className="rl-btn is-ghost bp-x" onClick={onSplit} disabled={splitting} aria-busy={splitting || undefined}>
            {splitting ? "Looking…" : f.dish ? <W real="Split into ingredients" cozy="Pull it apart" /> : <W real="Show its ingredients" cozy="What's inside?" />}
          </button>
        )}
        <button type="button" className="rl-btn is-ghost bp-x" onClick={onRemove}><Icon name="close" size={16} /> Remove</button>
        <button type="button" className="rl-btn is-ghost bp-x" onClick={onClose}>Done</button>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- the tally
function Ring({ share }) {
  const R = 42, C = 2 * Math.PI * R;
  let off = 0;
  const seg = (k) => {
    const len = share[k] * C;
    const el = <circle key={k} className={`bp-ring-${k}`} r={R} cx="50" cy="50" fill="none" strokeDasharray={`${len} ${C - len}`} strokeDashoffset={-off} />;
    off += len;
    return el;
  };
  return (
    <svg className="bp-ring" viewBox="0 0 100 100" aria-hidden="true">
      <circle className="bp-ring-track" r={R} cx="50" cy="50" fill="none" />
      <g transform="rotate(-90 50 50)">{["carbs", "protein", "fat"].map(seg)}</g>
    </svg>
  );
}
const VIEW_KEY = "relish-plate-view";
const VIEWS = [["energy", { real: "Energy", cozy: "Energy" }], ["hep", { real: "Healthy plate", cozy: "Plate shape" }], ["map", { real: "Macro map", cozy: "Macro map" }]];
function Tally({ t, items, showEnergy, setShowEnergy, ticker, count, mic }) {
  const kcal = useTween(t.energy);
  const p = useTween(t.protein), c = useTween(t.carbs), fa = useTween(t.fat), fi = useTween(t.fiber);
  const [view, setViewState] = useState(() => { try { return VIEWS.some(([k]) => k === localStorage.getItem(VIEW_KEY)) ? localStorage.getItem(VIEW_KEY) : "energy"; } catch { return "energy"; } });
  const setView = (v) => { setViewState(v); try { localStorage.setItem(VIEW_KEY, v); } catch { /* blocked */ } };
  return (
    <section className="bp-tally" data-group="tally" aria-label="This plate">
      <div className="bp-views" role="tablist" aria-label="View">
        {VIEWS.map(([k, l]) => <button key={k} type="button" role="tab" aria-selected={view === k} onClick={() => setView(k)}><W real={l.real} cozy={l.cozy} /></button>)}
      </div>
      {view === "hep" && <HepView items={items} />}
      {view === "map" && <MacroMap items={items} />}
      {view === "energy" && <>
      <div className="bp-tally-top">
        {showEnergy ? (
          <div className="bp-kcal" aria-live="polite">
            <span className="bp-kcal-n">{fmt(kcal)}</span><span className="bp-kcal-u">kcal</span>
            <span className="bp-kcal-kj">{fmt(t.kj)} kJ{count ? <> · <W real="estimate for this plate" cozy="about, for this plate" /></> : null}</span>
          </div>
        ) : (
          <div className="bp-kcal"><span className="bp-kcal-off"><W real="Energy hidden" cozy="No numbers, just food" /></span></div>
        )}
        <Ring share={t.share} />
      </div>
      <ul className="bp-macros">
        <li><i className="bp-sw bp-sw-carbs" />Carbs <b>{fmt(c)} g</b></li>
        <li><i className="bp-sw bp-sw-protein" />Protein <b>{fmt(p)} g</b></li>
        <li><i className="bp-sw bp-sw-fat" />Fat <b>{fmt(fa)} g</b></li>
        <li><i className="bp-sw bp-sw-fiber" />Fibre <b>{fmt(fi, 1)} g</b></li>
      </ul>
      </>}
      {mic && (
        <button type="button" className={"bp-bigmic" + (mic.on ? " is-on" : "")} onClick={mic.toggle} aria-pressed={mic.on}
          aria-label={mic.on ? "Stop listening" : "Say your plate out loud"}>
          <span className="bp-bigmic-icon" aria-hidden="true"><MicGlyph /></span>
          <span className="bp-bigmic-t">
            {mic.on ? <W real="Listening… tap to stop" cozy="I'm listening! Tap to stop" />
              : <W real="Say your plate out loud" cozy="Tap and tell me what's on your plate!" />}
            {mic.on && <small>Say “that's all” when you're done</small>}
          </span>
        </button>
      )}
      {ticker.length > 0 && (
        <ol className="bp-ticker" aria-label="Just added">
          {ticker.map((x) => (
            <li key={x.id} className="bp-tick">
              <span>+{showEnergy ? `${fmt(x.kcal)} kcal · ` : ""}{x.text}</span>
              {x.cite ? (x.cite.url ? <a href={x.cite.url} target="_blank" rel="noreferrer" className="bp-cite">{x.cite.label}</a> : <span className="bp-cite">{x.cite.label}</span>)
                : <a href={fdcUrl(x.fdc)} target="_blank" rel="noreferrer" className="bp-cite">USDA {x.fdc}</a>}
            </li>
          ))}
        </ol>
      )}
      <label className="bp-switch">
        <input type="checkbox" checked={showEnergy} onChange={(e) => setShowEnergy(e.target.checked)} />
        <span>Show energy (kcal)</span>
      </label>
    </section>
  );
}

// ---------------------------------------------------------------- the workbench
/** Everything that edits one plate. `children` render under the tally (e.g. Save / Share). `compact` hides the name. */
export function Workbench({ plate, setPlate, showEnergy = true, setShowEnergy = () => {}, compact = false, studio = null, under = null, warn = null, tools = null, children }) {
  const [world] = useWorld();
  const reduce = useReducedMotion();
  const [selected, setSelected] = useState(null);
  const [fresh, setFresh] = useState({});
  const [ticker, setTicker] = useState([]);
  const [undo, setUndo] = useState(null);
  const [ghost, setGhost] = useState(null);
  const plateRef = useRef(null);
  const apiRef = useRef(null);
  const inputRef = useRef(null);
  const drag = useRef(null);
  const now = useRef(plate);
  now.current = plate;
  const [, bump] = useState(0);
  useEffect(() => onRegister(() => bump((x) => x + 1)), []);
  // a saved or shared plate may hold world foods or dishes that aren't loaded yet
  const missing = plate.items.map((i) => i.k).filter((k) => !food(k)).join(",");
  useEffect(() => { if (missing) dishes().then((m) => m.ensurePlateFoods(missing.split(","))).catch(() => {}); }, [missing]);

  // a different plate (opened, shared, another meal slot) starts with a clean ticker and selection
  useEffect(() => { setSelected(null); setTicker([]); setUndo(null); }, [plate.id]);

  const t = useMemo(() => totals(plate.items), [plate.items]);
  const setItems = (fn) => setPlate((p) => ({ ...p, items: fn(p.items) }));
  const combos = useMemo(() => combosOn(plate.items), [plate.items]);
  const [pairing, setPairing] = useState(null);   // { id, target } while a food is held or dragged
  const [merge, setMerge] = useState(null);       // { ids, x, y } while foods slide together
  const [splitting, setSplitting] = useState(null);
  const [note, setNote] = useState("");
  const micApi = useRef(null);
  const [listening, setListening] = useState(false);

  /** Slide the foods of one dish together, then put the dish in their place. */
  const doCombine = (match, at) => {
    const items = now.current.items;
    const first = items.find((i) => match.ids.includes(i.id));
    if (!first) return;
    const spot = at || { x: first.x, y: first.y };
    const go = () => {
      setMerge(null);
      const r = combine(now.current.items, match, { at: spot, id: "c" + uid() });
      if (!r) return;
      setPlate((p) => ({ ...p, items: r.items }));
      setSelected(null);
      setFresh((m) => ({ ...m, [r.id]: { fx: 0, fy: 0, delay: 0, pop: true } }));
      setTimeout(() => setFresh((m) => { const n = { ...m }; delete n[r.id]; return n; }), 1100);
      setNote(`Combined into ${match.combo.name}. Its numbers are the sum of the foods you put in.`);
    };
    if (reduce) { go(); return; }
    setMerge({ ids: match.ids, x: spot.x, y: spot.y });
    setTimeout(go, 420);
  };
  /** A dish item back into its foods; a world dish (no ingredient list) gets an estimated one, scaled to its energy. */
  const doSplit = async (id) => {
    const it = now.current.items.find((i) => i.id === id);
    const f = it && food(it.k);
    if (!f) return;
    const box = plateRef.current?.getBoundingClientRect();
    const from = box ? { left: box.left + it.x * box.width - 1, top: box.top + it.y * box.height - 1, width: 2, height: 2 } : null;
    if (f.dish) {
      const r = splitDish(now.current.items, id, { idOf: (k, i) => `${uid()}-${i}-${k}` });
      if (!r) return;
      replaceItems(r.items, from);
      setSelected(null);
      setNote(`Split ${f.name} into its foods. Change any amount, or drop them back together.`);
      return;
    }
    setSplitting(id);
    try {
      const m = await dishes();
      const est = await m.estimateRecipe(f.name.replace(/,.*$/, ""));
      if (est.error) { setNote(est.error); return; }
      const lines = est.lines.filter((l) => !l.skip && l.match && l.grams > 0);
      const energy = lines.reduce((a, l) => a + (l.match.n.energy * l.grams) / 100, 0);
      const target = itemEnergy(it);
      if (!lines.length || !energy) { setNote("Couldn't find its ingredients in the food tables."); return; }
      const k = target / energy;
      const cur = now.current.items;
      const idx = cur.findIndex((i) => i.id === id);
      if (idx < 0) return;
      const made = lines.map((l, i) => {
        const a = (i / lines.length) * 2 * Math.PI - Math.PI / 2;
        return { id: uid(), k: l.match.k, q: +(l.q * k).toFixed(3), unit: l.unit, x: Math.min(0.9, Math.max(0.1, it.x + 0.13 * Math.cos(a))), y: Math.min(0.9, Math.max(0.1, it.y + 0.13 * Math.sin(a))) };
      });
      const next = [...cur];
      next.splice(idx, 1, ...made);
      replaceItems(next, from);
      setSelected(null);
      setNote(`${f.name}: ingredients suggested by AI and scaled to the same energy as the ${f.cite?.label || "table"} entry; numbers now come from each ingredient. Check the amounts.`);
    } finally { setSplitting(null); }
  };
  useEffect(() => { if (!note) return; const tm = setTimeout(() => setNote(""), 7000); return () => clearTimeout(tm); }, [note]);

  const originOf = (src) => {
    const el = src === "mic" ? document.getElementById("bp-mic") : src === "input" ? inputRef.current : src === "live" ? document.getElementById("bp-live") || inputRef.current : src;
    return el?.getBoundingClientRect?.() || null;
  };
  // fly-in marks and ticker lines for items that are new on the plate
  const announce = useCallback((added, src, stagger = 260) => {
    const box = plateRef.current?.getBoundingClientRect();
    const o = typeof src === "object" && src && "left" in src && !("tagName" in src) ? src : originOf(src);
    const marks = {};
    added.forEach((it, i) => {
      marks[it.id] = box && o && !reduce
        ? { fx: o.left + o.width / 2 - (box.left + it.x * box.width), fy: o.top + o.height / 2 - (box.top + it.y * box.height), delay: i * stagger }
        : { fx: 0, fy: 0, delay: i * stagger };
      const f = food(it.k);
      if (!f) return;
      const tk = { id: it.id, kcal: itemEnergy(it), text: `${describe(f, it)} ${f.name.toLowerCase()} (${fmt(gramsOf(f, it.q, it.unit))} g)`, fdc: f.fdc, cite: f.cite };
      setTimeout(() => setTicker((tl) => [tk, ...tl.filter((x) => x.id !== tk.id)].slice(0, 3)), i * stagger);
    });
    setFresh((m) => ({ ...m, ...marks }));
    setTimeout(() => setFresh((m) => { const n = { ...m }; for (const id of Object.keys(marks)) delete n[id]; return n; }), 900 + added.length * stagger);
  }, [reduce]);

  const add = useCallback((list, src, at) => {
    const items = [...now.current.items];
    const added = [];
    for (const x of list) {
      const pos = at && list.length === 1 ? inSection(at.x, at.y, zoneOf(food(x.k))) : spotFor(items, food(x.k));   // dropped anywhere, it lands on its own section
      const it = { id: uid(), k: x.k, q: x.q, unit: x.unit, ...pos };
      items.push(it); added.push(it);
    }
    setPlate((p) => ({ ...p, items: [...p.items, ...added] }));
    announce(added, src);
  }, [announce, setPlate]);
  const addFood = (k, el, at) => { const f = food(k); add([{ k, ...defaultAmount(f) }], el, at); };
  const addDish = (f, servings = 1) => add([{ k: f.k, q: servings, unit: f.p.some(([l]) => l === "serving") ? "p:serving" : defaultAmount(f).unit }], "input");

  /** Replace the whole item list (live speech, typed corrections): new ids fly in, gone ids drop out. */
  const replaceItems = useCallback((items, src) => {
    const before = new Set(now.current.items.map((i) => i.id));
    setPlate((p) => ({ ...p, items }));
    const added = items.filter((i) => !before.has(i.id));
    if (added.length) announce(added, src, 180);
    setTicker((tl) => tl.filter((x) => items.some((i) => i.id === x.id)));
  }, [announce, setPlate]);

  const onStartDrag = (e, what) => {
    if (e.button && e.button !== 0) return;
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    drag.current = { what, x0: e.clientX, y0: e.clientY, moved: false, el, rect: r, id: e.pointerId };
    // holding a food that makes a dish lights up its partners, before it even moves
    const pairs = what.kind === "move" && combos.some((m) => m.ids.includes(what.id));
    const hold = pairs ? setTimeout(() => { if (drag.current) { drag.current.held = true; setPairing({ id: what.id, target: null }); } }, 280) : 0;
    const partnerAt = (ev) => {
      if (!pairs) return null;
      const hit = document.elementFromPoint(ev.clientX, ev.clientY)?.closest?.(".bp-item");
      const id = hit?.dataset.id;
      if (!id || id === what.id) return null;
      const m = combos.filter((c) => c.ids.includes(what.id) && c.ids.includes(id)).sort((a, b) => b.ids.length - a.ids.length)[0];
      return m ? { id, m } : null;
    };
    const inPlate = (ev) => {
      const t3 = apiRef.current?.toPlate(ev.clientX, ev.clientY);
      if (t3) return Math.hypot(t3.x - .5, t3.y - .5) < .5;
      if (apiRef.current) return false;
      const box = plateRef.current?.getBoundingClientRect();
      return box ? Math.hypot(ev.clientX - (box.left + box.width / 2), ev.clientY - (box.top + box.height / 2)) < box.width / 2 : false;
    };
    const move = (ev) => {
      const d = drag.current;
      if (!d) return;
      if (!d.moved && Math.hypot(ev.clientX - d.x0, ev.clientY - d.y0) < 6) return;
      if (!d.moved) { d.moved = true; try { el.setPointerCapture(d.id); } catch { /* fine */ } }
      ev.preventDefault();
      const k = d.what.kind === "new" ? d.what.k : now.current.items.find((i) => i.id === d.what.id)?.k;
      const p = partnerAt(ev);
      if (pairs) setPairing({ id: d.what.id, target: p?.id || null });
      setGhost({ k, x: ev.clientX, y: ev.clientY, over: inPlate(ev), kind: d.what.kind, makes: p?.m.combo.name || null });
    };
    const up = (ev) => {
      const d = drag.current;
      drag.current = null;
      clearTimeout(hold);
      setPairing(null);
      const partner = d?.moved ? partnerAt(ev) : null;
      if (partner) {
        window.removeEventListener("pointermove", move);
        window.removeEventListener("pointerup", up);
        window.removeEventListener("pointercancel", up);
        setGhost(null);
        const t = now.current.items.find((i) => i.id === partner.id);
        doCombine(partner.m, t ? { x: t.x, y: t.y } : null);
        return;
      }
      if (d?.held && !d.moved) {   // a long press without a move: just showed the partners
        window.removeEventListener("pointermove", move);
        window.removeEventListener("pointerup", up);
        window.removeEventListener("pointercancel", up);
        return;
      }
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      setGhost(null);
      if (!d) return;
      const box = plateRef.current?.getBoundingClientRect();
      const inside = inPlate(ev);
      const t3 = apiRef.current?.toPlate(ev.clientX, ev.clientY);
      const pos = t3 ? { x: Math.min(0.9, Math.max(0.1, t3.x)), y: Math.min(0.9, Math.max(0.1, t3.y)) } : box ? { x: Math.min(0.9, Math.max(0.1, (ev.clientX - box.left) / box.width)), y: Math.min(0.9, Math.max(0.1, (ev.clientY - box.top) / box.height)) } : null;
      if (d.what.kind === "new") {
        if (!d.moved) { addFood(d.what.k, d.rect); d.what.after?.(); return; }
        if (inside) { addFood(d.what.k, { left: ev.clientX - 1, top: ev.clientY - 1, width: 2, height: 2 }, pos); d.what.after?.(); }
        return;
      }
      if (!d.moved) { setSelected((s) => (s === d.what.id ? null : d.what.id)); return; }
      if (inside) setItems((items) => items.map((i) => (i.id === d.what.id ? { ...i, ...inSection(pos.x, pos.y, zoneOf(food(i.k))) } : i)));
      else removeItem(d.what.id);
    };
    window.addEventListener("pointermove", move, { passive: false });
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
  };

  const removeItem = (id) => {
    const idx = now.current.items.findIndex((i) => i.id === id);
    if (idx < 0) return;
    setUndo({ item: now.current.items[idx], idx });
    setPlate((p) => ({ ...p, items: p.items.filter((i) => i.id !== id) }));
    setTicker((tl) => tl.filter((x) => x.id !== id));
    setSelected((s) => (s === id ? null : s));
  };
  useEffect(() => { if (!undo) return; const tm = setTimeout(() => setUndo(null), 5000); return () => clearTimeout(tm); }, [undo]);
  const onSelect = (id, action) => (action === "remove" ? removeItem(id) : setSelected((s) => (s === id ? null : id)));
  const sel = plate.items.find((i) => i.id === selected);

  return (
    <>
    {studio && <Plate under={under} studio={studio} tools={tools} plate={plate} plateRef={plateRef} selected={selected} onSelect={onSelect} onStartDrag={onStartDrag} fresh={fresh}
          name={plate.name} setName={compact ? null : (name) => setPlate((p) => ({ ...p, name }))} over={ghost?.over && !ghost?.makes}
          combos={combos} pairing={pairing} merge={merge} onCombine={(m) => doCombine(m)} apiRef={apiRef} onAdd={(k, el) => addFood(k, el)} />}
    <div className="bp-grid">
      <div className="bp-left">
        <div className="bp-warns">{warn}</div>
        <Composer micApi={micApi} onListening={setListening} onStartDrag={onStartDrag} onAddFood={(k, el) => addFood(k, el)} inputRef={inputRef}
          plateNow={now} replaceItems={replaceItems} addDish={addDish} onSplitAsk={doSplit} />
        {!studio && <Plate under={under} studio={studio} plate={plate} plateRef={plateRef} selected={selected} onSelect={onSelect} onStartDrag={onStartDrag} fresh={fresh}
          name={plate.name} setName={compact ? null : (name) => setPlate((p) => ({ ...p, name }))} over={ghost?.over && !ghost?.makes}
          combos={combos} pairing={pairing} merge={merge} onCombine={(m) => doCombine(m)} apiRef={apiRef} onAdd={(k, el) => addFood(k, el)} />}
        {!plate.items.length && <p className="bp-foods-none">Nothing on the plate yet. Add a food and it is listed here, with its amount.</p>}
        <OnPlate items={plate.items} showEnergy={showEnergy} selected={selected} onSelect={onSelect} onRemove={removeItem}
          onQty={(id, q) => setItems((items) => items.map((i) => (i.id === id ? { ...i, q } : i)))} />
        {note && <p className="bp-undo" role="status">{note}</p>}
        {sel && <Editor it={sel} onClose={() => setSelected(null)} onRemove={() => removeItem(sel.id)} onSplit={() => doSplit(sel.id)} splitting={splitting === sel.id}
          onChange={(patch) => setItems((items) => items.map((i) => (i.id === sel.id ? { ...i, ...patch } : i)))} />}
        {undo && (
          <p className="bp-undo" role="status">Removed {food(undo.item.k)?.name.toLowerCase()}.{" "}
            <button type="button" className="bp-link" onClick={() => { setItems((items) => { const n = [...items]; n.splice(undo.idx, 0, undo.item); return n; }); setUndo(null); }}>Undo</button>
          </p>
        )}
      </div>
      <div className="bp-right">
        <Tally t={t} items={plate.items} showEnergy={showEnergy} setShowEnergy={setShowEnergy} ticker={ticker} count={plate.items.length}
          mic={canListen ? { on: listening, toggle: () => (listening ? micApi.current?.stop() : micApi.current?.start()) } : null} />
        {children}
      </div>
      {ghost && createPortal(
        <div className={"bp-ghost" + (ghost.over ? " is-over" : "") + (ghost.kind === "move" && !ghost.over ? " is-off" : "")} style={{ left: ghost.x, top: ghost.y }} data-world={world}>
          <FoodIcon k={ghost.k} size={58} />
          {ghost.makes ? <span className="bp-ghost-tag is-make">Make {ghost.makes}</span>
            : ghost.kind === "move" && !ghost.over && <span className="bp-ghost-tag">Remove</span>}
        </div>, document.body)}
    </div>
    </>
  );
}
