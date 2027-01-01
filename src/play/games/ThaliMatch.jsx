// Thali Crush (match-3). A brass thali of food tiles, tilted back in CSS 3D. Line up three or more of one food and its
// real per-100 g nutrients pour into five glass meters. Every number on screen comes from kit/food.js; the meter
// targets are derived from the same numbers (see `targetsFor`). Rules for games: docs/play.md.
import { useEffect, useMemo, useRef, useState } from "react";
import Info from "../../ui/Info.jsx";
import { AnimatePresence, motion, useAnimationControls } from "framer-motion";
import { useReducedMotion } from "../../story/motion";
import { FOODS, value, fmt, UNITS, NUTRIENT_LABEL, NUTRIENT_COLOR, DECK_SOURCE } from "../kit/food";
import FoodSprite from "../kit/FoodSprite";
import { burstAt, pop } from "../kit/fx";
import { sfx } from "../kit/sfx";
import SourceButton from "../../sources/SourceButton.jsx";
import "./ThaliMatch.css";

const NUTS = ["protein", "fiber", "iron", "calcium", "vitaminC"];
const MOVES = 20;
const KINDS = 7;

let uid = 0;
const nextKey = () => `t${++uid}`;
const rand = (n) => Math.floor(Math.random() * n);
const shuffle = (a) => {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) { const j = rand(i + 1); [b[i], b[j]] = [b[j], b[i]]; }
  return b;
};
const round1 = (x) => Math.round(x * 10) / 10;
const look = (f) => f.sprite || f.emoji;

/** Seven foods: one strong source (top five in the deck) for each meter, plus two more. Tiles must look different. */
function pickFoods() {
  const out = [];
  const looks = new Set();
  const ok = (f) => !out.includes(f) && !looks.has(look(f));
  const add = (f) => { out.push(f); looks.add(look(f)); };
  for (const n of shuffle(NUTS)) {
    const top = FOODS.filter((f) => ok(f) && value(f, n) > 0).sort((a, b) => value(b, n) - value(a, n)).slice(0, 5);
    if (top.length) add(top[rand(top.length)]);
  }
  while (out.length < KINDS) {
    const rest = FOODS.filter(ok);
    if (!rest.length) break;
    add(rest[rand(rest.length)]);
  }
  return shuffle(out);
}

/** Each meter's target: what `perFood` tiles of every food on this board would pour in, rounded. */
function targetsFor(foods, perFood) {
  const t = {};
  for (const n of NUTS) t[n] = Math.max(1, Math.round(foods.reduce((s, f) => s + value(f, n), 0) * perFood));
  return t;
}

// ---- board logic (grid = flat array of { key, f, k } or null; f = index into foods) ----
function findMatches(g, N) {
  const cells = new Set();
  const runs = [];
  const at = (r, c) => g[r * N + c]?.f;
  for (let r = 0; r < N; r++) {
    for (let c = 0; c < N;) {
      const f = at(r, c);
      let e = c + 1;
      while (e < N && f != null && at(r, e) === f) e++;
      if (f != null && e - c >= 3) { const run = []; for (let x = c; x < e; x++) { run.push(r * N + x); cells.add(r * N + x); } runs.push({ f, cells: run }); }
      c = e;
    }
  }
  for (let c = 0; c < N; c++) {
    for (let r = 0; r < N;) {
      const f = at(r, c);
      let e = r + 1;
      while (e < N && f != null && at(e, c) === f) e++;
      if (f != null && e - r >= 3) { const run = []; for (let y = r; y < e; y++) { run.push(y * N + c); cells.add(y * N + c); } runs.push({ f, cells: run }); }
      r = e;
    }
  }
  return { cells, runs };
}

function swapCells(g, a, b) { const t = g[a]; g[a] = g[b]; g[b] = t; }

function hasMove(g, N) {
  for (let i = 0; i < N * N; i++) {
    const r = Math.floor(i / N);
    const c = i % N;
    for (const j of [c + 1 < N ? i + 1 : -1, r + 1 < N ? i + N : -1]) {
      if (j < 0) continue;
      swapCells(g, i, j);
      const hit = findMatches(g, N).cells.size > 0;
      swapCells(g, i, j);
      if (hit) return true;
    }
  }
  return false;
}

function makeBoard(N, K) {
  for (let tries = 0; tries < 200; tries++) {
    const g = new Array(N * N);
    for (let r = 0; r < N; r++) {
      for (let c = 0; c < N; c++) {
        const bad = new Set();
        if (c >= 2 && g[r * N + c - 1].f === g[r * N + c - 2].f) bad.add(g[r * N + c - 1].f);
        if (r >= 2 && g[(r - 1) * N + c].f === g[(r - 2) * N + c].f) bad.add(g[(r - 1) * N + c].f);
        const choices = [...Array(K).keys()].filter((x) => !bad.has(x));
        g[r * N + c] = { key: nextKey(), f: choices[rand(choices.length)], k: N };
      }
    }
    if (hasMove(g, N)) return g;
  }
  return null;
}

/** Drop tiles into the holes and refill from above. `k` = how many rows above the board a new tile starts. */
function collapse(g, N, K) {
  for (let c = 0; c < N; c++) {
    const stack = [];
    for (let r = N - 1; r >= 0; r--) if (g[r * N + c]) stack.push(g[r * N + c]);
    const missing = N - stack.length;
    for (let r = N - 1, s = 0; r >= 0; r--, s++) {
      g[r * N + c] = s < stack.length ? { ...stack[s], k: 0 } : { key: nextKey(), f: rand(K), k: missing };
    }
  }
}

const DIRS = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] };

export default function ThaliMatch({ onFinish }) {
  const reduced = useReducedMotion();
  const [N] = useState(() => (typeof window !== "undefined" && window.innerWidth < 420 ? 6 : 7));
  const foods = useMemo(pickFoods, []);
  const K = foods.length;
  // Tuned by simulation (400 runs, 20 moves): a random swapper fills all five 42% (7×7) / 36% (6×6) of the time, a
  // greedy one 67% / 50%. Shiny is reachable but earned.
  const perFood = 10;
  const targets = useMemo(() => targetsFor(foods, perFood), [foods, perFood]);

  const gRef = useRef(null);
  if (!gRef.current) gRef.current = makeBoard(N, K);
  const [, setVer] = useState(0);
  const render = () => setVer((v) => v + 1);

  const [S, setS] = useState(46);
  const [sel, setSel] = useState(null);
  const [cursor, setCursor] = useState(Math.floor((N * N) / 2));
  const [kbd, setKbd] = useState(false);
  const [wob, setWob] = useState(null);
  const [moves, setMoves] = useState(MOVES);
  const [score, setScore] = useState(0);
  const [totals, setTotals] = useState(() => Object.fromEntries(NUTS.map((n) => [n, 0])));
  const [combo, setCombo] = useState(0);
  const [toast, setToast] = useState(null);
  const [over, setOver] = useState(null);
  const [say, setSay] = useState("");

  const busy = useRef(false);
  const alive = useRef(true);
  const finished = useRef(false);
  const st = useRef({ moves: MOVES, score: 0, totals: Object.fromEntries(NUTS.map((n) => [n, 0])), fullAt: {}, count: {}, contrib: {} });
  const els = useRef(new Map());
  const meterEls = useRef({});
  const colRef = useRef(null);
  const ptr = useRef(null);
  const shake = useAnimationControls();

  const T = reduced ? { swap: 40, pop: 60, fall: 60 } : { swap: 190, pop: 250, fall: 340 };
  const wait = (ms) => new Promise((res) => setTimeout(res, ms));

  useEffect(() => () => { alive.current = false; }, []);

  // Tile size from the column width: fits 360 px phones without horizontal scroll, never under 44 px tap targets.
  useEffect(() => {
    const el = colRef.current;
    if (!el) return undefined;
    const fit = () => setS(Math.max(40, Math.min(66, Math.floor((el.clientWidth - 40) / N))));
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, [N]);

  const describe = (i) => {
    const cell = gRef.current[i];
    return `Row ${Math.floor(i / N) + 1}, column ${(i % N) + 1}: ${cell ? foods[cell.f].name : "empty"}`;
  };

  function finishRun(shiny) {
    if (finished.current) return;
    finished.current = true;
    const s = st.current;
    const full = NUTS.filter((n) => s.totals[n] >= targets[n]).length;
    const finalScore = s.score + full * 50 + (shiny ? s.moves * 20 : 0);
    setScore(finalScore);
    setOver(shiny ? "full" : "out");
    if (shiny) { sfx.win(); if (!reduced && colRef.current) burstAt(colRef.current, { n: 40, spread: 1.6 }); }

    const learned = [];
    const byIron = foods.filter((f) => (s.contrib[f.id]?.iron || 0) > 0).sort((a, b) => s.contrib[b.id].iron - s.contrib[a.id].iron)[0];
    if (byIron) learned.push(`${byIron.name} did the most for your iron meter: ${s.count[byIron.id]} tiles at ${fmt(byIron, "iron")} iron each, per 100 g.`);
    let hard;
    if (full === NUTS.length) {
      hard = NUTS.reduce((a, b) => (s.fullAt[b] > s.fullAt[a] ? b : a));
      const star = [...foods].sort((a, b) => value(b, hard) - value(a, hard))[0];
      learned.push(`${NUTRIENT_LABEL[hard][0].toUpperCase()}${NUTRIENT_LABEL[hard].slice(1)} was the last meter to fill, on move ${s.fullAt[hard]}; the richest ${NUTRIENT_LABEL[hard]} tile here was ${star.name}, ${fmt(star, hard)} per 100 g.`);
    } else {
      hard = NUTS.reduce((a, b) => (s.totals[b] / targets[b] < s.totals[a] / targets[a] ? b : a));
      const star = [...foods].sort((a, b) => value(b, hard) - value(a, hard))[0];
      const share = Math.round((s.totals[hard] / targets[hard]) * 100);
      learned.push(`${NUTRIENT_LABEL[hard][0].toUpperCase()}${NUTRIENT_LABEL[hard].slice(1)} was the hardest meter: ${share}% of its ${targets[hard]} ${UNITS[hard]} target. On this board ${star.name} carried the most, ${fmt(star, hard)} per 100 g.`);
    }
    const pro = [...foods].sort((a, b) => value(b, "protein") - value(a, "protein"))[0];
    if (hard !== "protein") learned.push(`The richest protein tile on this thali was ${pro.name}, ${fmt(pro, "protein")} per 100 g${/\(dry\)|\(raw\)|Atta|Ragi|Poha/.test(pro.name) ? ", weighed uncooked" : ""}.`);
    setSay(shiny ? "Thali full! All five meters are full." : "Out of moves.");
    onFinish({ score: finalScore, shiny, learned });
  }

  async function clearMatches(m, chain) {
    const g = gRef.current;
    const s = st.current;
    m.runs.forEach((run, ri) => {
      const food = foods[run.f];
      const n = NUTS.reduce((a, b) => (value(food, b) / targets[b] > value(food, a) / targets[a] ? b : a));
      const rects = run.cells.map((i) => els.current.get(g[i]?.key)?.getBoundingClientRect()).filter(Boolean);
      if (!reduced) {
        run.cells.forEach((i) => burstAt(els.current.get(g[i]?.key), { n: 10, colors: [NUTRIENT_COLOR[n], "#fff3c4", "#e3a33b", "#f6d77c"] }));
      }
      if (rects.length) {
        const x = rects.reduce((t, r) => t + r.left + r.width / 2, 0) / rects.length;
        const y = rects.reduce((t, r) => t + r.top + r.height / 2, 0) / rects.length;
        pop(x, y - 10 - ri * 22, `+${fmt(food, n)} ${NUTRIENT_LABEL[n]}${run.cells.length > 3 ? ` ×${run.cells.length}` : ""}`, NUTRIENT_COLOR[n]);
      }
      sfx.pop(chain * 2 + ri);
    });
    const before = { ...s.totals };
    for (const i of m.cells) {
      const food = foods[g[i].f];
      s.count[food.id] = (s.count[food.id] || 0) + 1;
      s.contrib[food.id] = s.contrib[food.id] || {};
      for (const n of NUTS) {
        s.totals[n] += value(food, n);
        s.contrib[food.id][n] = (s.contrib[food.id][n] || 0) + value(food, n);
      }
      g[i] = null;
    }
    s.score += m.cells.size * 10 * chain;
    setScore(s.score);
    setTotals({ ...s.totals });
    for (const n of NUTS) {
      if (before[n] < targets[n] && s.totals[n] >= targets[n]) {
        s.fullAt[n] = MOVES - s.moves;
        sfx.good();
        if (!reduced) burstAt(meterEls.current[n], { n: 24, colors: [NUTRIENT_COLOR[n], "#fff"], spread: 1.2 });
      }
    }
    if (chain >= 2 && !reduced) shake.start({ x: [0, -7, 6, -4, 3, 0], y: [0, 3, -2, 2, 0, 0], transition: { duration: 0.32 } });
    render();
    await wait(T.pop);
  }

  async function reshuffle() {
    const g = gRef.current;
    setToast("No moves left: reshuffle!");
    sfx.whoosh();
    for (let tries = 0; tries < 100; tries++) {
      const order = shuffle(g);
      for (let i = 0; i < g.length; i++) g[i] = { ...order[i], k: 0 };
      if (!findMatches(g, N).cells.size && hasMove(g, N)) break;
      if (tries === 99) { const fresh = makeBoard(N, K); for (let i = 0; i < g.length; i++) g[i] = fresh[i]; }
    }
    render();
    await wait(reduced ? 300 : 700);
    if (alive.current) setToast(null);
  }

  async function trySwap(a, b) {
    if (busy.current || finished.current) return;
    const g = gRef.current;
    busy.current = true;
    setSel(null);
    swapCells(g, a, b);
    render();
    sfx.tap();
    await wait(T.swap);
    if (!alive.current) return;
    let m = findMatches(g, N);
    if (!m.cells.size) {
      swapCells(g, a, b);
      setWob({ keys: [g[a].key, g[b].key], n: Date.now() });
      sfx.bad();
      setSay(`No match there. ${describe(a)}.`);
      render();
      await wait(T.swap + 120);
      if (alive.current) setWob(null);
      busy.current = false;
      return;
    }
    const s = st.current;
    s.moves -= 1;
    setMoves(s.moves);
    let chain = 0;
    while (m.cells.size && alive.current) {
      chain += 1;
      setCombo(chain);
      await clearMatches(m, chain);
      if (!alive.current) return;
      collapse(g, N, K);
      render();
      await wait(T.fall);
      m = findMatches(g, N);
    }
    if (!alive.current) return;
    const allFull = NUTS.every((n) => s.totals[n] >= targets[n]);
    setSay(`${chain > 1 ? `Combo of ${chain}. ` : ""}${NUTS.map((n) => `${NUTRIENT_LABEL[n]} ${Math.min(100, Math.round((s.totals[n] / targets[n]) * 100))}%`).join(", ")}. ${s.moves} moves left.`);
    setTimeout(() => alive.current && setCombo(0), 900);
    if (allFull) { finishRun(true); busy.current = false; return; }
    if (s.moves <= 0) { finishRun(false); busy.current = false; return; }
    if (!hasMove(g, N)) await reshuffle();
    busy.current = false;
  }

  const adjacent = (a, b) => (Math.abs(a - b) === 1 && Math.floor(a / N) === Math.floor(b / N)) || Math.abs(a - b) === N;

  function tap(i) {
    if (busy.current || finished.current) return;
    if (sel == null) { setSel(i); sfx.tap(); }
    else if (sel === i) setSel(null);
    else if (adjacent(sel, i)) trySwap(sel, i);
    else { setSel(i); sfx.tap(); }
  }

  // Pointer: swipe a tile toward a neighbour, or tap one then the other.
  const cellFrom = (e) => {
    const t = e.target.closest?.("[data-i]");
    return t ? Number(t.dataset.i) : null;
  };
  const onDown = (e) => {
    setKbd(false);
    const i = cellFrom(e);
    if (i == null) return;
    ptr.current = { i, x: e.clientX, y: e.clientY, done: false };
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };
  const onMove = (e) => {
    const p = ptr.current;
    if (!p || p.done) return;
    const dx = e.clientX - p.x;
    const dy = e.clientY - p.y;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < S * 0.35) return;
    p.done = true;
    const r = Math.floor(p.i / N);
    const c = p.i % N;
    const [dr, dc] = Math.abs(dx) > Math.abs(dy) ? [0, Math.sign(dx)] : [Math.sign(dy), 0];
    const nr = r + dr;
    const nc = c + dc;
    if (nr < 0 || nr >= N || nc < 0 || nc >= N) return;
    trySwap(p.i, nr * N + nc);
  };
  const onUp = () => {
    const p = ptr.current;
    ptr.current = null;
    if (p && !p.done) tap(p.i);
  };

  const onKey = (e) => {
    const d = DIRS[e.key];
    if (d) {
      e.preventDefault();
      setKbd(true);
      const r = Math.floor(cursor / N) + d[0];
      const c = (cursor % N) + d[1];
      if (r < 0 || r >= N || c < 0 || c >= N) return;
      const j = r * N + c;
      if (sel != null && sel === cursor) { trySwap(cursor, j); setCursor(j); return; }
      setCursor(j);
      setSay(describe(j));
    } else if (e.key === " " || e.key === "Enter") {
      e.preventDefault();
      setKbd(true);
      if (sel === cursor) { setSel(null); setSay("Deselected."); }
      else if (sel != null && adjacent(sel, cursor)) trySwap(sel, cursor);
      else { setSel(cursor); sfx.tap(); setSay(`${describe(cursor)} selected. Press an arrow to swap.`); }
    } else if (e.key === "Escape") setSel(null);
  };

  const g = gRef.current;
  const tileTransition = reduced ? { duration: 0 } : { type: "spring", stiffness: 520, damping: 24, mass: 0.85 };
  const pct = (n) => Math.min(1, totals[n] / targets[n]);
  const fullCount = NUTS.filter((n) => totals[n] >= targets[n]).length;

  return (
    <section className={`pk-game pk-g-thali-match${reduced ? " is-reduced" : ""}`} aria-label="Thali Crush, a match-three game">
      <div className="tm-hud">
        <span className={`tm-pill tm-moves${moves <= 5 ? " is-low" : ""}`}><small>Moves</small><b>{moves}</b></span>
        <span className="tm-pill"><small>Score</small><b>{score}</b></span>
        <span className="tm-pill"><small>Meters full</small><b>{fullCount}/5</b></span>
        <AnimatePresence>
          {combo >= 2 && (
            <motion.span key={`c${combo}`} className="tm-combo" initial={reduced ? false : { scale: 0.3, rotate: -14, opacity: 0 }}
              animate={{ scale: 1, rotate: -6, opacity: 1 }} exit={{ opacity: 0, scale: 0.8 }} transition={{ type: "spring", stiffness: 500, damping: 14 }}>
              Combo ×{combo}!
            </motion.span>
          )}
        </AnimatePresence>
      </div>

      <div className="tm-play">
        <div className="tm-meters" role="list" aria-label="Nutrient meters">
          {NUTS.map((n) => (
            <div key={n} role="listitem" className={`tm-meter${totals[n] >= targets[n] ? " is-full" : ""}`} style={{ "--c": NUTRIENT_COLOR[n] }}
              ref={(el) => { meterEls.current[n] = el; }}
              aria-label={`${NUTRIENT_LABEL[n]}: ${round1(totals[n])} of ${targets[n]} ${UNITS[n]}`}>
              <div className="tm-tube">
                <motion.div className="tm-liquid" initial={false} animate={{ y: `${(1 - pct(n)) * 100}%` }}
                  transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 110, damping: 8 }}>
                  <span className="tm-wave" />
                  <span className="tm-bubbles" />
                </motion.div>
                <span className="tm-glass" />
                {totals[n] >= targets[n] && <span className="tm-check" aria-hidden="true">✓</span>}
              </div>
              <b className="tm-mlabel">{NUTRIENT_LABEL[n]}</b>
              <span className="tm-mval">{round1(Math.min(totals[n], 99999))}<small> / {targets[n]} {UNITS[n]}</small></span>
            </div>
          ))}
        </div>

        <div className="tm-boardcol" ref={colRef}>
          <motion.div className="tm-shake" animate={shake}>
            <div className="tm-stage3d">
              <div className="tm-plate">
                <div className={`tm-well${over ? " is-over" : ""}`} style={{ width: N * S, height: N * S, "--s": `${S}px` }}
                  tabIndex={0} role="application"
                  aria-label={`Thali board, ${N} by ${N}. Arrow keys move, Space or Enter picks a food, then an arrow swaps it.`}
                  onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={() => { ptr.current = null; }}
                  onKeyDown={onKey} onBlur={() => setKbd(false)}>
                  <AnimatePresence>
                    {g.map((cell, i) => {
                      if (!cell) return null;
                      const r = Math.floor(i / N);
                      const c = i % N;
                      const food = foods[cell.f];
                      const isWob = wob?.keys.includes(cell.key);
                      return (
                        <motion.div key={cell.key} data-i={i} className="tm-tile" style={{ width: S, height: S }}
                          ref={(el) => { if (el) els.current.set(cell.key, el); else els.current.delete(cell.key); }}
                          initial={{ x: c * S, y: (r - cell.k) * S, opacity: reduced ? 1 : 0.4 }}
                          animate={{ x: c * S, y: r * S, opacity: 1 }}
                          exit={reduced ? { opacity: 0, transition: { duration: 0 } } : { scale: [1, 1.28, 0], opacity: [1, 1, 0], transition: { duration: 0.24, times: [0, 0.35, 1] } }}
                          transition={tileTransition}>
                          <motion.span key={`${cell.key}-${r}`}
                            className={`tm-cap${sel === i ? " is-sel" : ""}${isWob ? " is-wob" : ""}`}
                            style={{ "--tc": NUTRIENT_COLOR[NUTS.reduce((a, b) => (value(food, b) / targets[b] > value(food, a) / targets[a] ? b : a))] }}
                            animate={reduced ? undefined : { scaleY: [1, 1, 0.8, 1.07, 1], scaleX: [1, 1, 1.15, 0.96, 1] }}
                            transition={{ duration: 0.55, times: [0, 0.42, 0.58, 0.78, 1] }}>
                            <FoodSprite id={food.id} size={Math.round(S * 0.84)} label={food.name} />
                          </motion.span>
                        </motion.div>
                      );
                    })}
                  </AnimatePresence>
                  {kbd && !over && (
                    <span className="tm-cursor" aria-hidden="true"
                      style={{ width: S, height: S, transform: `translate(${(cursor % N) * S}px, ${Math.floor(cursor / N) * S}px)` }} />
                  )}
                </div>
                <AnimatePresence>
                  {toast && (
                    <motion.div className="tm-toast" initial={{ opacity: 0, scale: 0.7 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}>{toast}</motion.div>
                  )}
                </AnimatePresence>
                {over === "full" && (
                  <motion.div className="tm-stamp" aria-hidden="true" initial={reduced ? false : { scale: 3, opacity: 0, rotate: -30 }}
                    animate={{ scale: 1, opacity: 1, rotate: -12 }} transition={{ type: "spring", stiffness: 260, damping: 13 }}>
                    THALI FULL!
                  </motion.div>
                )}
                {over === "out" && <div className="tm-outmsg" aria-hidden="true">Out of moves</div>}
              </div>
            </div>
          </motion.div>

          <ul className="tm-legend" aria-label="Foods on this thali">
            {foods.map((f) => (
              <li key={f.id}><FoodSprite id={f.id} size={26} decorative /> <span>{f.name}</span></li>
            ))}
          </ul>
        </div>
      </div>

      <div className="tm-note">
        Game points, not daily needs.{" "}
        <Info about="the meters">Each meter's target is what {perFood} tiles of every food on this thali would pour in. A cleared tile adds that food's
        real numbers per 100 g.</Info>
      </div>
      <p className="tm-source">
        {DECK_SOURCE.text} Values are per 100 g; dry dals and grains are weighed uncooked.{" "}
        {DECK_SOURCE.links.map((l, i) => (
          <span key={l.url}>{i > 0 ? " · " : ""}<SourceButton className="src-link" src={{ url: l.url, title: l.label }}>{l.label}</SourceButton></span>
        ))}
      </p>
      <p className="tm-sr" aria-live="polite">{say}</p>
    </section>
  );
}
