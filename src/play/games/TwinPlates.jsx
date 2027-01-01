// Twin Plates: a memory game about swaps. Twelve cards, six pairs; a pair is two foods from different food groups that
// carry nearly the same amount of one nutrient per 100 g (within ±12%). Every pair is found by searching the deck, never
// typed by hand, and the deal changes each game. Rules for games: docs/play.md.
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { FOODS, value, fmt, NUTRIENT_LABEL, NUTRIENT_COLOR, DECK_SOURCE } from "../kit/food";
import FoodSprite from "../kit/FoodSprite";
import { burstAt, pop } from "../kit/fx";
import { sfx } from "../kit/sfx";
import SourceButton from "../../sources/SourceButton.jsx";
import { useReducedMotion } from "../../story/motion";
import "./TwinPlates.css";

const TOL = 0.12; // two amounts are "nearly the same" when they differ by at most 12% of the larger
const FLOOR = 0.15; // skip trace amounts: both foods must carry at least 15% of the deck's top value for that nutrient
const PAIRS = 6;
const MISS_MS = 900;
const NUTS = Object.keys(NUTRIENT_LABEL);

const close = (a, b) => a > 0 && b > 0 && Math.abs(a - b) / Math.max(a, b) <= TOL;

function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Every swap pair in the deck, per nutrient: different food groups, both above the floor, within the tolerance.
const CANDS = Object.fromEntries(NUTS.map((n) => {
  const top = Math.max(...FOODS.map((f) => value(f, n)));
  const out = [];
  for (let i = 0; i < FOODS.length; i++) {
    for (let j = i + 1; j < FOODS.length; j++) {
      const a = FOODS[i], b = FOODS[j];
      if (a.group === b.group) continue;
      const va = value(a, n), vb = value(b, n);
      if (va < top * FLOOR || vb < top * FLOOR) continue;
      if (close(va, vb)) out.push({ n, a, b });
    }
  }
  return [n, out];
}));

// Six pairs over at least three nutrients, no food twice, and no card that could pass for a card in another pair of the
// same nutrient (so each card has exactly one partner on the board).
function deal() {
  const usable = NUTS.filter((n) => CANDS[n].length);
  const plans = [[2, 2, 2], [2, 2, 1, 1], [2, 1, 1, 1, 1], [1, 1, 1, 1, 1, 1]];
  for (let attempt = 0; attempt < 120; attempt++) {
    const plan = attempt < 90 ? plans[attempt % 3] : plans[3];
    const nuts = shuffle(usable).slice(0, plan.length);
    if (nuts.length < plan.length) continue;
    const used = new Set();
    const pairs = [];
    nuts.forEach((n, k) => {
      let need = plan[k];
      for (const c of shuffle(CANDS[n])) {
        if (!need) break;
        if (used.has(c.a.id) || used.has(c.b.id)) continue;
        const clash = pairs.some((p) => p.n === n && [p.a, p.b].some((x) => [c.a, c.b].some((y) => close(value(x, n), value(y, n)))));
        if (clash) continue;
        pairs.push(c);
        used.add(c.a.id); used.add(c.b.id);
        need--;
      }
    });
    if (pairs.length === PAIRS) return shuffle(pairs);
  }
  return null;
}

function makeBoard() {
  const pairs = deal() || [];
  const cards = shuffle(pairs.flatMap((p, i) => [
    { key: `${i}a`, pair: i, food: p.a, n: p.n },
    { key: `${i}b`, pair: i, food: p.b, n: p.n },
  ]));
  return { pairs, cards };
}

const describe = (c) => `${c.food.name}, ${fmt(c.food, c.n)} ${NUTRIENT_LABEL[c.n]} per 100 g`;

function buildLearned(pairs) {
  const seen = new Set();
  const picks = [];
  for (const p of pairs) if (!seen.has(p.n) && picks.length < 3) { seen.add(p.n); picks.push(p); }
  return picks.map((p) => `Per 100 g, ${p.a.name} has ${fmt(p.a, p.n)} of ${NUTRIENT_LABEL[p.n]} and ${p.b.name} has ${fmt(p.b, p.n)}: close enough to swap one for the other for ${NUTRIENT_LABEL[p.n]}.`);
}

export default function TwinPlates({ onFinish }) {
  const reduced = useReducedMotion();
  const [{ pairs, cards }] = useState(makeBoard);
  const [up, setUp] = useState([]); // indices face up and not yet matched (0–2)
  const [matched, setMatched] = useState([]); // pair indices found
  const [misses, setMisses] = useState(0);
  const [shake, setShake] = useState([]);
  const [swap, setSwap] = useState(null); // { pair, off: { [cardIndex]: { dx, dy } } } while the pair slides together
  const [status, setStatus] = useState("Twelve cards, six swaps. Flip two at a time.");
  const lock = useRef(false);
  const missRef = useRef(0);
  const finished = useRef(false);
  const timers = useRef([]);
  const btns = useRef([]);
  const gridRef = useRef(null);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const later = (fn, ms) => { timers.current.push(setTimeout(fn, ms)); };

  const flip = useCallback((i) => {
    if (lock.current || finished.current) return;
    const c = cards[i];
    if (!c || matched.includes(c.pair) || up.includes(i)) return;
    sfx.pop(up.length ? 3 : 0);

    if (up.length === 0) {
      setUp([i]);
      setStatus(`${describe(c)}. Find its swap.`);
      return;
    }

    const j = up[0];
    const o = cards[j];
    if (o.pair === c.pair) {
      const found = matched.length + 1;
      setUp([]);
      setMatched((m) => [...m, c.pair]);
      const ra = btns.current[j]?.getBoundingClientRect();
      const rb = btns.current[i]?.getBoundingClientRect();
      const label = NUTRIENT_LABEL[c.n];
      if (ra && rb) {
        const ax = ra.left + ra.width / 2, ay = ra.top + ra.height / 2, bx = rb.left + rb.width / 2, by = rb.top + rb.height / 2;
        const k = 0.2;
        setSwap({ pair: c.pair, off: { [j]: { dx: (bx - ax) * k, dy: (by - ay) * k }, [i]: { dx: (ax - bx) * k, dy: (ay - by) * k } } });
        later(() => setSwap((s) => (s && s.pair === c.pair ? null : s)), 900);
        if (!reduced) {
          const col = [NUTRIENT_COLOR[c.n], "#e9c84d", "#fbf7ee", "#e3a33b"];
          later(() => { burstAt(btns.current[j], { n: 22, colors: col }); burstAt(btns.current[i], { n: 22, colors: col }); }, 260);
        }
        pop((ax + bx) / 2, Math.min(ay, by) - 10, `${o.food.name} ≈ ${c.food.name} · ${label}`, NUTRIENT_COLOR[c.n]);
      }
      sfx.good();
      setStatus(`Swap! ${describe(o)}; ${describe(c)}. ${found} of ${PAIRS} pairs found.`);
      if (found === PAIRS && !finished.current) {
        finished.current = true;
        const m = missRef.current;
        later(() => sfx.win(), 500);
        later(() => onFinish({ score: Math.max(10, 100 - 10 * m), shiny: m <= 4, learned: buildLearned(pairs) }), reduced ? 600 : 1400);
      }
      return;
    }

    missRef.current += 1;
    setMisses(missRef.current);
    setUp([j, i]);
    setShake([j, i]);
    lock.current = true;
    sfx.bad();
    setStatus(`${describe(c)}. Not a pair with ${o.food.name}. Flipping back.`);
    later(() => { setUp([]); setShake([]); lock.current = false; }, MISS_MS);
  }, [cards, pairs, matched, up, reduced, onFinish]);

  const onTilt = (e) => {
    if (reduced || e.pointerType === "touch") return; // a finger covers the card: tilting under it only looks wrong
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    el.style.setProperty("--rx", `${(-py * 16).toFixed(2)}deg`);
    el.style.setProperty("--ry", `${(px * 18).toFixed(2)}deg`);
    el.style.setProperty("--mx", `${((px + 0.5) * 100).toFixed(1)}%`);
  };
  const offTilt = (e) => {
    const el = e.currentTarget;
    el.style.setProperty("--rx", "0deg");
    el.style.setProperty("--ry", "0deg");
  };

  const onKey = (e) => {
    const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: "up", ArrowDown: "down" }[e.key];
    if (step === undefined) return;
    const idx = btns.current.indexOf(document.activeElement);
    if (idx < 0) return;
    e.preventDefault();
    const cols = getComputedStyle(gridRef.current).gridTemplateColumns.split(" ").filter(Boolean).length || 4;
    const d = step === "up" ? -cols : step === "down" ? cols : step;
    const next = idx + d;
    if (next >= 0 && next < cards.length) btns.current[next]?.focus();
  };

  const flipT = reduced ? { duration: 0 } : { type: "spring", stiffness: 260, damping: 19, mass: 0.9 };
  const foundCount = matched.length;
  const usedNuts = useMemo(() => [...new Set(pairs.map((p) => p.n))], [pairs]);

  if (!cards.length) {
    return <section className="pk-game pk-g-twin-plates" aria-label="Twin Plates memory game"><p className="tp-status">The deck could not deal six pairs.</p></section>;
  }

  return (
    <section className="pk-game pk-g-twin-plates" aria-label="Twin Plates memory game">
      <svg className="tp-defs" width="0" height="0" aria-hidden="true" focusable="false">
        <defs>
          <radialGradient id="tp-g" cx="35%" cy="30%" r="70%">
            <stop offset="0" stopColor="#fff" stopOpacity=".55" />
            <stop offset=".5" stopColor="#fff" stopOpacity="0" />
            <stop offset="1" stopColor="#000" stopOpacity=".25" />
          </radialGradient>
        </defs>
      </svg>
      <div className="tp-hud">
        <span className="tp-pill"><b>{foundCount}</b> / {PAIRS} swaps</span>
        <span className="tp-pill"><b>{misses}</b> {misses === 1 ? "miss" : "misses"}</span>
        <span className="tp-keys" aria-hidden="true">
          {usedNuts.map((n) => <i key={n} style={{ "--nc": NUTRIENT_COLOR[n] }}>{NUTRIENT_LABEL[n]}</i>)}
        </span>
      </div>

      <div className="tp-table">
        <div className="tp-felt">
          <div className="tp-grid" ref={gridRef} onKeyDown={onKey}>
            {cards.map((c, i) => {
              const isMatched = matched.includes(c.pair);
              const faceUp = isMatched || up.includes(i);
              const shaking = shake.includes(i) && !reduced;
              const off = swap && swap.off[i] && !reduced ? swap.off[i] : null;
              const anim = shaking
                ? { x: [0, -8, 8, -6, 6, -3, 0], y: 0, transition: { duration: 0.45 } }
                : off
                  ? { x: [0, off.dx, 0], y: [0, off.dy, 0], transition: { duration: 0.8, times: [0, 0.4, 1], ease: "easeInOut" } }
                  : { x: 0, y: 0, transition: { duration: reduced ? 0 : 0.2 } };
              const label = isMatched
                ? `${describe(c)}. Matched.`
                : faceUp ? describe(c) : `Card ${i + 1}, face down`;
              return (
                <motion.div key={c.key} className="tp-slot" initial={false} animate={anim}
                  style={{ "--nc": NUTRIENT_COLOR[c.n] }}>
                  <motion.div className="tp-enter" initial={reduced ? false : { opacity: 0, y: 24, scale: 0.9 }} animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 260, damping: 18, delay: i * 0.035 }}>
                    <button type="button" ref={(el) => { btns.current[i] = el; }}
                      className={`tp-card${faceUp ? " is-up" : ""}${isMatched ? " is-matched" : ""}${swap && swap.pair === c.pair ? " is-swapping" : ""}${shaking ? " is-miss" : ""}`}
                      aria-label={label} aria-disabled={isMatched || undefined}
                      onClick={() => flip(i)} onPointerMove={onTilt} onPointerLeave={offTilt}>
                      <span className="tp-tilt">
                      <motion.span className="tp-flip" initial={false} animate={{ rotateY: faceUp ? 180 : 0 }} transition={flipT}>
                        <span className="tp-back" aria-hidden="true">
                          <span className="tp-back-pattern" />
                          <span className="tp-medal">
                            <svg viewBox="0 0 40 40" width="100%" height="100%">
                              <path d="M14 9 L16 4 L18 8 L20 3 L22 8 L24 4 L26 9 Z" fill="#e9c84d" />
                              <circle cx="20" cy="23" r="13" fill="#c9452e" />
                              <circle cx="20" cy="23" r="13" fill="url(#tp-g)" />
                              <circle cx="15" cy="21" r="1.8" fill="#fbf7ee" opacity=".9" />
                              <circle cx="20" cy="18" r="1.8" fill="#fbf7ee" opacity=".9" />
                              <circle cx="25" cy="21" r="1.8" fill="#fbf7ee" opacity=".9" />
                              <circle cx="17.5" cy="26" r="1.8" fill="#fbf7ee" opacity=".9" />
                              <circle cx="22.5" cy="26" r="1.8" fill="#fbf7ee" opacity=".9" />
                            </svg>
                          </span>
                          <span className="tp-sheen" />
                        </span>
                        <span className="tp-face" aria-hidden="true">
                          <span className="tp-art"><FoodSprite id={c.food.id} size={72} decorative /></span>
                          <span className="tp-name">{c.food.name}</span>
                          <span className="tp-chip">
                            <span className="tp-chip-n">{NUTRIENT_LABEL[c.n]}</span>
                            <b>{fmt(c.food, c.n)}</b>
                          </span>
                          <span className="tp-sheen" />
                        </span>
                      </motion.span>
                      </span>
                      {isMatched && (
                        <motion.span className="tp-stamp" aria-hidden="true"
                          initial={reduced ? false : { scale: 2.6, opacity: 0, rotate: -30 }}
                          animate={{ scale: 1, opacity: 1, rotate: -14 }}
                          transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 420, damping: 14, delay: 0.32 }}>
                          SWAP!
                        </motion.span>
                      )}
                    </button>
                  </motion.div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>

      <p className="tp-status" role="status" aria-live="polite">{status}</p>

      <p className="tp-source">
        Per 100 g; dry dals and grains weighed uncooked. {DECK_SOURCE.text}{" "}
        {DECK_SOURCE.links.map((l, k) => (
          <span key={l.url}>{k ? " · " : ""}<SourceButton className="src-link" src={{ url: l.url, title: l.label }}>{l.label}</SourceButton></span>
        ))}
      </p>
    </section>
  );
}
