// Order Up! (kitchen-rush). A real-time pass: tickets print onto the rail, you tap bins to drop 50 g scoops on the plate,
// and send it when the live gauges hit every target. Each ticket is built backwards from a hidden plate of 2-4 deck foods
// (at most 6 scoops), summed from food.js and rounded DOWN to a friendly number, so every ticket can be filled. A stated
// rule (veg / no dairy / plant-only) appears only when that hidden plate keeps it. Rules: docs/play.md.
import { useEffect, useRef, useState } from "react";
import Info from "../../ui/Info.jsx";
import { AnimatePresence, motion } from "framer-motion";
import { useReducedMotion } from "../../story/motion";
import { FOOD, value, UNITS, NUTRIENT_LABEL, NUTRIENT_COLOR, DECK_SOURCE } from "../kit/food";
import FoodSprite from "../kit/FoodSprite";
import { burst, burstAt, pop } from "../kit/fx";
import { sfx } from "../kit/sfx";
import SourceButton from "../../sources/SourceButton.jsx";
import "./KitchenRush.css";

// Game parameters (not food facts).
const SCOOP = 50; // grams per tap
const MAX_SOLUTION_SCOOPS = 6;
const PLATE_MAX = 8;
const SHIFT = 120; // seconds
const EVERY = 20; // a new ticket every ~20 s
const MAX_WAIT = 3;
const EXPIRE = 45; // a ticket walks out after this long
const LATE = 35; // ...and starts flashing here
const COMBO_WINDOW = 12;
const GOAL = 6;

// Foods eaten as they are or already cooked (no dry dals, raw grains, raw meat or fish).
const POOLS = {
  protein: ["usda:172475", "ifct:L003", "ifct:M004", "usda:172421", "usda:173757", "usda:170894", "usda:173414"],
  dairy: ["usda:171284", "ifct:L002"],
  nuts: ["ifct:H012", "ifct:H001", "ifct:H011", "usda:170187"],
  greens: ["ifct:C033", "ifct:C019", "ifct:C002", "ifct:C020", "usda:168421"],
  veg: ["usda:170379", "ifct:D036", "ifct:D061", "usda:169260", "ifct:D076"],
  fruit: ["ifct:E021", "ifct:E028", "usda:169097", "ifct:E009", "usda:169910", "usda:171688", "ifct:E018"],
};
const PLANT_PROTEIN = ["usda:172475", "usda:172421", "usda:173757"];

const TEMPLATES = [
  ["protein", "fiber"], ["protein", "fiber"], ["protein"], ["iron"], ["calcium"], ["vitaminC"],
  ["iron", "vitaminC"], ["protein", "calcium"], ["fiber", "vitaminC"], ["potassium"],
];
// Smallest target worth printing on a ticket (a game knob, not a claim).
const MIN = { protein: 5, fiber: 3, iron: 1, calcium: 100, vitaminC: 15, potassium: 200 };

const RULES = {
  veg: { label: "Veg (no egg)", ok: (f) => f.group !== "animal" },
  nodairy: { label: "No dairy", ok: (f) => f.group !== "dairy" },
  plant: { label: "Plant-only", ok: (f) => f.plant },
};

// Where scoops land on the plate, in % of the plate box.
const SLOTS = [[50, 50], [29, 44], [71, 44], [39, 66], [61, 66], [50, 30], [17, 60], [83, 60]];

const rand = (n) => Math.floor(Math.random() * n);
const pick = (a) => a[rand(a.length)];
const shuffle = (a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = rand(i + 1); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const nice = (name) => {
  const s = name.charAt(0).toLowerCase() + name.slice(1);
  return s.startsWith("greek") ? "G" + s.slice(1) : s;
};
const perScoop = (id, n) => (value(FOOD[id], n) * SCOOP) / 100;
const fmtN = (x) => (x >= 20 ? String(Math.round(x)) : String(Math.round(x * 10) / 10));
const fmtFloor = (x) => (x >= 20 ? String(Math.floor(x + 1e-9)) : String(Math.floor(x * 10 + 1e-9) / 10));
const fmtT = (x) => (Number.isInteger(x) ? String(x) : x.toFixed(1));
const amount = (n, x) => `${x} ${UNITS[n]} ${NUTRIENT_LABEL[n]}`;

function stepFor(n, x) {
  if (n === "protein" || n === "fiber") return x >= 20 ? 5 : 1;
  if (n === "iron") return x >= 5 ? 1 : 0.5;
  if (n === "vitaminC") return x >= 50 ? 10 : 5;
  return x >= 200 ? 50 : 10;
}
function friendly(n, x) {
  const st = stepFor(n, x);
  const t = Math.floor(x / st + 1e-9) * st;
  return t > 0 ? Math.round(t * 10) / 10 : Math.floor(x * 10) / 10;
}

export function makeDeck() {
  let prot = shuffle(POOLS.protein).slice(0, 3);
  if (!prot.some((id) => PLANT_PROTEIN.includes(id))) prot[2] = pick(PLANT_PROTEIN);
  const deck = [
    ...prot, pick(POOLS.dairy), ...shuffle(POOLS.nuts).slice(0, 2), ...shuffle(POOLS.greens).slice(0, 2),
    pick(POOLS.veg), pick(POOLS.fruit),
  ];
  return deck.filter((id) => FOOD[id]);
}

// Hidden plates stay at everyday portions: one scoop of nuts, seeds or cheddar, up to three of anything else.
const portionCap = (id) => (FOOD[id].group === "nut" || id === "usda:173414" ? 1 : 3);
const sumOf = (solution, n) => solution.reduce((a, s) => a + perScoop(s.id, n) * s.scoops, 0);
const solText = (t) => t.solution.map((s) => `${s.scoops * SCOOP} g ${nice(FOOD[s.id].name)}`).join(" + ");

export function makeTicket(deck, id, born) {
  const table = 1 + rand(12);
  for (let tries = 0; tries < 60; tries++) {
    const ns = pick(TEMPLATES);
    const rulesHere = ["nodairy", "plant"];
    if (deck.some((d) => FOOD[d].group === "animal")) rulesHere.push("veg");
    let rule = Math.random() < 0.45 ? pick(rulesHere) : null;
    let pool = rule ? deck.filter((d) => RULES[rule].ok(FOOD[d])) : deck;
    if (pool.length < 4) { rule = null; pool = deck; }
    const k = 2 + rand(3);
    const chosen = [];
    for (const n of ns) {
      const top = [...pool].sort((a, b) => value(FOOD[b], n) - value(FOOD[a], n)).slice(0, 3).filter((x) => !chosen.includes(x));
      if (top.length) chosen.push(pick(top));
    }
    while (chosen.length < k) {
      const left = pool.filter((x) => !chosen.includes(x));
      if (!left.length) break;
      chosen.push(pick(left));
    }
    const kk = chosen.length;
    const total = kk + rand(MAX_SOLUTION_SCOOPS - kk + 1);
    const counts = chosen.map(() => 1);
    for (let s = kk; s < total; s++) {
      const room = chosen.map((d, i) => i).filter((i) => counts[i] < portionCap(chosen[i]));
      if (!room.length) break;
      const lead = room.filter((i) => i < ns.length);
      counts[Math.random() < 0.65 && lead.length ? pick(lead) : pick(room)]++;
    }
    const solution = chosen.map((d, i) => ({ id: d, scoops: counts[i] }));
    const targets = ns.map((n) => ({ n, target: friendly(n, sumOf(solution, n)) }));
    if (targets.some((t) => t.target < MIN[t.n])) continue;
    // One scoop of a single bin shouldn't finish a ticket.
    const trivial = deck.some((d) => (!rule || RULES[rule].ok(FOOD[d])) && targets.every((t) => perScoop(d, t.n) >= t.target));
    if (trivial && tries < 45) continue;
    if (rule && !solution.every((s) => RULES[rule].ok(FOOD[s.id]))) rule = null;
    return { id, table, born, targets, rule, solution, status: "open", doneAt: 0 };
  }
  // Fallback: two scoops of the deck's best protein, rounded down.
  const best = [...deck].sort((a, b) => value(FOOD[b], "protein") - value(FOOD[a], "protein"))[0];
  const solution = [{ id: best, scoops: Math.min(2, portionCap(best)) }];
  return { id, table, born, targets: [{ n: "protein", target: friendly("protein", sumOf(solution, "protein")) }], rule: null, solution, status: "open", doneAt: 0 };
}

function totals(scoops) {
  const t = {};
  for (const n of Object.keys(NUTRIENT_LABEL)) t[n] = 0;
  for (const s of scoops) for (const n of Object.keys(t)) t[n] += perScoop(s.id, n);
  return t;
}
const breaks = (t, scoops) => (t.rule ? [...new Set(scoops.filter((s) => !RULES[t.rule].ok(FOOD[s.id])).map((s) => s.id))] : []);
const meets = (t, tot, scoops) => scoops.length > 0 && t.targets.every((g) => tot[g.n] >= g.target - 1e-9) && breaks(t, scoops).length === 0;
const countsOf = (scoops) => {
  const m = new Map();
  for (const s of scoops) m.set(s.id, (m.get(s.id) || 0) + 1);
  return m;
};

function buildLearned(S, relaxed) {
  const out = [];
  let bestP = null;
  let bestO = null;
  for (const p of S.served) {
    for (const [id, c] of p.counts) {
      const pr = perScoop(id, "protein") * c;
      if (pr > 0 && (!bestP || pr > bestP.v)) bestP = { id, g: c * SCOOP, v: pr };
      for (const tg of p.ticket.targets) {
        if (tg.n === "protein") continue;
        const v = perScoop(id, tg.n) * c;
        const share = v / tg.target;
        if (v > 0 && (!bestO || share > bestO.share)) bestO = { id, g: c * SCOOP, v, n: tg.n, share };
      }
    }
  }
  const n = S.served.length;
  if (n > 0) out.push(`You sent ${n} plate${n === 1 ? "" : "s"}${relaxed ? "" : ` in a ${SHIFT}-second shift`}${S.bestCombo >= 2 ? `, with a best combo of ×${S.bestCombo}` : ""}.`);
  if (bestP) out.push(`${bestP.g} g ${nice(FOOD[bestP.id].name)} gave ${fmtN(bestP.v)} g protein on one plate.`);
  if (bestO) out.push(`${bestO.g} g ${nice(FOOD[bestO.id].name)} carried ${fmtN(bestO.v)} ${UNITS[bestO.n]} ${NUTRIENT_LABEL[bestO.n]} by itself.`);
  if (out.length < 3) {
    const top = (nn, ok = () => true) => S.deck.filter((d) => ok(FOOD[d])).sort((a, b) => perScoop(b, nn) - perScoop(a, nn))[0];
    const p = top("protein");
    if (!bestP && p) out.push(`In this kitchen, one 50 g scoop of ${nice(FOOD[p].name)} held the most protein: ${fmtN(perScoop(p, "protein"))} g.`);
    const c = top("calcium", RULES.nodairy.ok);
    if (out.length < 3 && c) out.push(`${nice(FOOD[c].name)} brought ${fmtN(perScoop(c, "calcium"))} mg calcium per 50 g scoop, no dairy needed.`.replace(/^./, (x) => x.toUpperCase()));
  }
  if (out.length < 4 && S.expired.length) out.push(`One way to fill the ticket that got away: ${solText(S.expired[S.expired.length - 1])}.`);
  return out.slice(0, 4);
}

export default function KitchenRush({ onFinish, relaxed = false }) {
  const reduced = useReducedMotion();
  const [, setTick] = useState(0);
  const render = () => setTick((x) => x + 1);
  const g = useRef(null);
  if (!g.current) {
    g.current = {
      deck: makeDeck(), tickets: [], scoops: [], plateN: 0, served: [], expired: [], selected: null, t0: null, el: 0,
      lastSpawn: -99, emptySince: null, lastSend: null, combo: 0, bestCombo: 0, over: false, nextId: 1, nextKey: 1,
      banner: null, toast: "", prints: 0, nudge: 0, started: false,
    };
  }
  const S = g.current;
  const zoneRef = useRef(null);
  const sceneRef = useRef(null);
  const binRefs = useRef([]);
  const ticketRefs = useRef({});
  const finishRef = useRef(onFinish);
  finishRef.current = onFinish;
  const relaxedRef = useRef(relaxed);
  relaxedRef.current = relaxed;
  const reducedRef = useRef(reduced);
  reducedRef.current = reduced;

  const showBanner = (text, sub = "") => {
    const key = Math.random();
    S.banner = { key, text, sub };
    setTimeout(() => { if (S.banner?.key === key) { S.banner = null; render(); } }, 1100);
  };
  const toast = (text) => {
    S.toast = text;
    const mine = text;
    setTimeout(() => { if (S.toast === mine) { S.toast = ""; render(); } }, 3800);
  };
  const open = () => S.tickets.filter((t) => t.status === "open");

  const spawn = () => {
    const t = makeTicket(S.deck, S.nextId++, S.el);
    S.tickets = [...S.tickets, t];
    S.lastSpawn = S.el;
    S.emptySince = null;
    S.prints++;
    if (!S.selected || !open().some((x) => x.id === S.selected)) S.selected = t.id;
    [0, 70, 140].forEach((d) => setTimeout(() => sfx.tap(), d));
  };

  const end = () => {
    if (S.over) return;
    S.over = true;
    S.scoops = [];
    render();
    const learned = buildLearned(S, relaxedRef.current);
    finishRef.current?.({ score: S.served.length, shiny: S.served.length >= GOAL, learned });
  };

  const tick = () => {
    if (S.over || S.t0 == null) return;
    S.el = (performance.now() - S.t0) / 1000;
    const rel = relaxedRef.current;
    if (!rel && S.el >= SHIFT) { end(); return; }
    if (!rel) {
      for (const t of open()) {
        if (S.el - t.born >= EXPIRE) {
          t.status = "expired";
          t.doneAt = S.el;
          S.expired.push(t);
          sfx.bad();
          toast(`Table ${t.table} walked out. One way was ${solText(t)}.`);
        }
      }
    }
    S.tickets = S.tickets.filter((t) => t.status === "open" || S.el - t.doneAt < 0.9);
    const o = open();
    if (o.length === 0 && S.emptySince == null) S.emptySince = S.el;
    const room = rel || SHIFT - S.el > 4;
    if (room && o.length < MAX_WAIT && (S.el - S.lastSpawn >= EVERY || (o.length === 0 && S.emptySince != null && S.el - S.emptySince >= 1.2))) spawn();
    const o2 = open();
    if (!o2.some((t) => t.id === S.selected)) S.selected = o2[0]?.id ?? null;
    render();
  };

  useEffect(() => {
    if (S.t0 == null) S.t0 = performance.now();
    if (!S.started) {
      S.started = true;
      spawn();
      showBanner(relaxedRef.current ? "Kitchen's open" : "Service!", relaxedRef.current ? "no clock tonight" : `${SHIFT} seconds on the clock`);
      render();
    }
    const iv = setInterval(tick, 250);
    return () => clearInterval(iv);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const add = (id, i) => {
    if (S.over) return;
    if (S.scoops.length >= PLATE_MAX) { sfx.bad(); toast("The plate's full. Tap a scoop to take it off."); render(); return; }
    const used = new Set(S.scoops.map((s) => s.slot));
    const slot = SLOTS.findIndex((_, k) => !used.has(k));
    const zone = zoneRef.current?.getBoundingClientRect();
    const binEl = [...(binRefs.current[i]?.querySelectorAll(".pk-sprite") || [])].find((el) => el.getClientRects().length) || binRefs.current[i];
    const b = binEl?.getBoundingClientRect();
    let dx = 0;
    let dy = 0;
    if (zone && b) {
      const tx = zone.left + (zone.width * SLOTS[slot][0]) / 100;
      const ty = zone.top + (zone.height * SLOTS[slot][1]) / 100;
      dx = b.left + b.width / 2 - tx;
      dy = b.top + b.height / 2 - ty;
    }
    const peak = Math.min(dy, 0) - 110;
    const anim = reducedRef.current
      ? { x: 0, y: 0, scaleX: 1, scaleY: 1 }
      : { x: [dx, dx * 0.45, 0], y: [dy, peak, 0], scaleX: [0.7, 0.92, 1.28, 0.94, 1], scaleY: [0.7, 0.92, 0.72, 1.08, 1] };
    const trans = reducedRef.current ? { duration: 0 } : {
      x: { duration: 0.46, ease: "linear" },
      y: { duration: 0.46, times: [0, 0.42, 1], ease: ["easeOut", "easeIn"] },
      scaleX: { duration: 0.78, times: [0, 0.55, 0.66, 0.82, 1] },
      scaleY: { duration: 0.78, times: [0, 0.55, 0.66, 0.82, 1] },
    };
    S.scoops = [...S.scoops, { key: S.nextKey++, id, slot, anim, trans }];
    const n = S.scoops.length;
    setTimeout(() => sfx.pop(n), reducedRef.current ? 0 : 440);
    const sel = S.tickets.find((t) => t.id === S.selected);
    if (zone && sel) {
      sel.targets.forEach((tg, k) => {
        const v = perScoop(id, tg.n);
        if (v > 0) setTimeout(() => pop(zone.left + zone.width / 2 + (k ? 70 : -40), zone.top + 10 + k * 26, `+${fmtN(v)} ${UNITS[tg.n]} ${NUTRIENT_LABEL[tg.n]}`, NUTRIENT_COLOR[tg.n]), reducedRef.current ? 0 : 420);
      });
    }
    render();
  };

  const remove = (key) => {
    if (S.over) return;
    S.scoops = S.scoops.filter((s) => s.key !== key);
    sfx.tap();
    render();
  };
  const removeLast = () => { const s = S.scoops[S.scoops.length - 1]; if (s) remove(s.key); };

  const send = () => {
    if (S.over) return;
    if (!S.scoops.length) { toast("Put something on the plate first."); render(); return; }
    const tot = totals(S.scoops);
    const o = open();
    const sel = o.find((t) => t.id === S.selected);
    const hit = sel && meets(sel, tot, S.scoops) ? sel : o.find((t) => meets(t, tot, S.scoops));
    if (!hit) {
      sfx.bad();
      S.nudge++;
      const t = sel || o[0];
      if (t) {
        const need = t.targets.filter((tg) => tot[tg.n] < tg.target - 1e-9).map((tg) => `${fmtN(tg.target - tot[tg.n])} ${UNITS[tg.n]} more ${NUTRIENT_LABEL[tg.n]}`);
        const bad = breaks(t, S.scoops).map((d) => nice(FOOD[d].name));
        const parts = [...need];
        if (bad.length) parts.push(`${RULES[t.rule].label.toLowerCase()}: take off the ${bad.join(", ")}`);
        toast(`Table ${t.table} needs ${parts.join("; ")}.`);
      }
      render();
      return;
    }
    hit.status = "served";
    hit.doneAt = S.el;
    S.served.push({ ticket: hit, counts: countsOf(S.scoops), at: S.el });
    S.combo = S.lastSend != null && S.el - S.lastSend <= COMBO_WINDOW ? S.combo + 1 : 1;
    S.bestCombo = Math.max(S.bestCombo, S.combo);
    S.lastSend = S.el;
    sfx.whoosh();
    setTimeout(() => sfx.good(), 140);
    burstAt(ticketRefs.current[hit.id], { n: 26 });
    const z = zoneRef.current?.getBoundingClientRect();
    if (z) burst(z.left + z.width / 2, z.top + z.height / 2, { n: 22, spread: 1.2 });
    const fast = S.el - hit.born <= 10;
    showBanner("ORDER UP!", S.combo >= 2 ? `combo ×${S.combo}` : fast ? "speedy!" : `table ${hit.table}`);
    if (S.combo >= 2 && !reducedRef.current) {
      sceneRef.current?.animate?.(
        [{ transform: "translate(0,0)" }, { transform: "translate(-9px,3px)" }, { transform: "translate(8px,-3px)" }, { transform: "translate(-5px,2px)" }, { transform: "translate(3px,0)" }, { transform: "translate(0,0)" }],
        { duration: 420, easing: "ease-out" },
      );
    }
    S.scoops = [];
    S.plateN++;
    S.nudge = 0;
    if (relaxedRef.current && S.served.length >= GOAL) setTimeout(end, 1000);
    render();
  };

  // Keyboard: 1-9, 0 add from bins; Backspace removes the last scoop; Enter sends.
  const keys = useRef(null);
  keys.current = { add, removeLast, send };
  useEffect(() => {
    const onKey = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const tag = e.target?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (/^[0-9]$/.test(e.key)) {
        const i = e.key === "0" ? 9 : Number(e.key) - 1;
        if (S.deck[i]) { e.preventDefault(); keys.current.add(S.deck[i], i); }
      } else if (e.key === "Backspace") {
        e.preventDefault();
        keys.current.removeLast();
      } else if (e.key === "Enter") {
        if (tag === "BUTTON" || tag === "A") return; // let a focused control do its own thing
        e.preventDefault();
        keys.current.send();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const tot = totals(S.scoops);
  const sel = S.tickets.find((t) => t.id === S.selected && t.status === "open");
  const activeNs = sel ? sel.targets.map((t) => t.n) : ["protein"];
  const ready = open().some((t) => meets(t, tot, S.scoops));
  const left = Math.max(0, SHIFT - S.el);
  const clock = `${Math.floor(left / 60)}:${String(Math.floor(left % 60)).padStart(2, "0")}`;
  const plateList = [...countsOf(S.scoops)].map(([id, c]) => `${c * SCOOP} g ${nice(FOOD[id].name)}`);
  const noMouseFocus = (e) => e.preventDefault();

  return (
    <section className="pk-game pk-g-kitchen-rush" aria-label="Order Up! kitchen">
      <div ref={sceneRef} className="kr-scene">
        <header className="kr-hud">
          {relaxed ? (
            <span className="kr-clock is-relaxed" aria-label="Relaxed mode, no clock">☕ No clock</span>
          ) : (
            <span className={`kr-clock${left <= 10 && !S.over ? " is-low" : ""}`} role="timer" aria-label={`${Math.ceil(left)} seconds left in the shift`}>⏱ {clock}</span>
          )}
          <span className="kr-sent" aria-label={`${S.served.length} plates sent`}>
            {Array.from({ length: Math.max(GOAL, S.served.length) }, (_, i) => <i key={i} className={i < S.served.length ? "is-on" : ""} />)}
            <b>{S.served.length}</b>
          </span>
          {S.combo >= 2 && S.lastSend != null && S.el - S.lastSend <= COMBO_WINDOW && !S.over && <span className="kr-combo">combo ×{S.combo}</span>}
          {relaxed && !S.over && <button type="button" className="kr-close" onClick={end}>Close the kitchen</button>}
        </header>

        <div className="kr-rail">
          <span className="kr-rail-bar" aria-hidden="true" />
          <span key={S.prints} className={`kr-printer${S.prints > 0 ? " is-printing" : ""}`} aria-hidden="true"><i /></span>
          <ul className="kr-tickets" aria-label="Tickets">
            <AnimatePresence initial={false}>
              {S.tickets.map((t) => {
                const age = S.el - t.born;
                const late = !relaxed && t.status === "open" && age >= LATE;
                const bad = t.status === "open" ? breaks(t, S.scoops) : [];
                const ok = t.status === "open" && meets(t, tot, S.scoops);
                const label = `Table ${t.table}: ${t.rule ? RULES[t.rule].label + ", " : "any plate, "}${t.targets.map((x) => amount(x.n, fmtT(x.target))).join(", ")}`;
                return (
                  <motion.li key={t.id} className="kr-tk-wrap" layout={!reduced}
                    initial={reduced ? false : { x: 260, rotate: 8, opacity: 0 }}
                    animate={t.status === "expired" && !reduced ? { y: 90, rotate: -14, opacity: 0 } : { x: 0, y: 0, rotate: 0, opacity: 1 }}
                    exit={reduced ? { opacity: 0 } : { y: -50, opacity: 0, transition: { duration: 0.25 } }}
                    transition={{ type: "spring", stiffness: 260, damping: 18 }}>
                    <button type="button" ref={(el) => { ticketRefs.current[t.id] = el; }}
                      className={`kr-ticket${t.id === S.selected && t.status === "open" ? " is-sel" : ""}${late ? " is-late" : ""}${late && !reduced ? " is-shaky" : ""}${ok ? " is-ready" : ""}${t.status === "served" ? " is-served" : ""}${t.status === "expired" ? " is-missed" : ""}`}
                      aria-pressed={t.id === S.selected} aria-label={label} onMouseDown={noMouseFocus}
                      onClick={() => { if (t.status === "open") { S.selected = t.id; sfx.tap(); render(); } }}>
                      <span className="kr-t-head">
                        <span className="kr-t-table">Table {t.table}</span>
                        <span className={`kr-t-rule${bad.length ? " is-bad" : ""}`}>{t.rule ? RULES[t.rule].label : "Any plate"}{bad.length ? " ✗" : ""}</span>
                      </span>
                      {t.targets.map((x) => {
                        const cur = t.status === "open" ? tot[x.n] : x.target;
                        const f = Math.min(1, cur / x.target);
                        const met = cur >= x.target - 1e-9;
                        return (
                          <span key={x.n} className={`kr-g${met ? " is-met" : ""}`} style={{ "--nc": NUTRIENT_COLOR[x.n] }}>
                            <span className="kr-g-lbl"><b>{fmtT(x.target)} {UNITS[x.n]}</b> {NUTRIENT_LABEL[x.n]}<em>{met ? "✓" : fmtFloor(cur)}</em></span>
                            <span className="kr-g-bar"><i style={{ transform: `scaleX(${f})` }} /></span>
                          </span>
                        );
                      })}
                      {!relaxed && t.status === "open" && (
                        <span className="kr-t-time" aria-hidden="true"><i style={{ transform: `scaleX(${Math.max(0, 1 - age / EXPIRE)})` }} /></span>
                      )}
                      {t.status === "served" && <span className="kr-stamp">Served</span>}
                      {t.status === "expired" && <span className="kr-stamp is-missed">Walked out</span>}
                    </button>
                  </motion.li>
                );
              })}
            </AnimatePresence>
            {S.tickets.length === 0 && !S.over && <li className="kr-tk-empty">Next ticket printing…</li>}
          </ul>
        </div>

        <div className="kr-pass">
          <span className="kr-lamp" aria-hidden="true" />
          <div className="kr-plate-zone" ref={zoneRef}>
            <AnimatePresence initial={false}>
              <motion.div key={S.plateN} className="kr-plate"
                initial={reduced ? { opacity: 0 } : { x: -280, opacity: 0, rotate: -6 }}
                animate={reduced ? { opacity: 1 } : { x: 0, opacity: 1, rotate: 0 }}
                exit={reduced ? { opacity: 0 } : { x: 360, opacity: 0, rotate: 10, transition: { duration: 0.38, ease: "easeIn" } }}
                transition={{ type: "spring", stiffness: 220, damping: 20 }}>
                <motion.span key={S.nudge} className="kr-dish" aria-hidden="true"
                  animate={S.nudge && !reduced ? { x: [0, -10, 9, -6, 4, 0] } : { x: 0 }} transition={{ duration: 0.4 }} />
                <AnimatePresence>
                  {S.scoops.map((s) => (
                    <motion.button key={s.key} type="button" className="kr-scoop" onMouseDown={noMouseFocus}
                      style={{ left: `${SLOTS[s.slot][0]}%`, top: `${SLOTS[s.slot][1]}%`, zIndex: 10 + SLOTS[s.slot][1] }}
                      initial={false} animate={s.anim} transition={s.trans}
                      exit={reduced ? { opacity: 0 } : { scale: 0, y: -40, opacity: 0, transition: { duration: 0.2 } }}
                      onClick={() => remove(s.key)} aria-label={`Take off 50 g ${nice(FOOD[s.id].name)}`}>
                      <FoodSprite id={s.id} size={54} decorative />
                    </motion.button>
                  ))}
                </AnimatePresence>
              </motion.div>
            </AnimatePresence>
            {!reduced && S.scoops.length > 0 && (
              <span className="kr-steam" aria-hidden="true"><i /><i /><i /></span>
            )}
            <AnimatePresence>
              {S.banner && (
                <motion.div key={S.banner.key} className="kr-banner" aria-hidden="true"
                  initial={reduced ? { opacity: 0 } : { scale: 0.2, rotate: -14, opacity: 0 }}
                  animate={{ scale: 1, rotate: -4, opacity: 1 }}
                  exit={reduced ? { opacity: 0 } : { scale: 1.4, opacity: 0, transition: { duration: 0.25 } }}
                  transition={{ type: "spring", stiffness: 420, damping: 14 }}>
                  <b>{S.banner.text}</b>{S.banner.sub && <small>{S.banner.sub}</small>}
                </motion.div>
              )}
            </AnimatePresence>
            {S.over && (
              <div className="kr-closed" role="status">
                <b>Kitchen closed</b>
                <span>{S.served.length} plate{S.served.length === 1 ? "" : "s"} sent</span>
              </div>
            )}
          </div>
          <div className="kr-pass-foot">
            <p className="kr-plate-list" aria-live="polite">
              {plateList.length ? plateList.join(" · ") : S.over ? "" : "Empty plate. Tap a bin to drop a 50 g scoop."}
            </p>
            <button type="button" className={`kr-send${ready ? " is-ready" : ""}`} onClick={send} disabled={S.over}>
              <span aria-hidden="true">🛎️</span> Send <kbd>Enter</kbd>
            </button>
          </div>
        </div>

        <div className="kr-counter">
          <div className="kr-counter-top">
            {S.deck.map((id, i) => {
              const f = FOOD[id];
              return (
                <button key={id} type="button" ref={(el) => { binRefs.current[i] = el; }} className="kr-bin"
                  style={{ "--i": i }} onMouseDown={noMouseFocus} onClick={() => add(id, i)} disabled={S.over}
                  aria-label={`Add 50 g ${nice(f.name)}, key ${(i + 1) % 10}`}
                  title={Object.keys(NUTRIENT_LABEL).map((n) => `${NUTRIENT_LABEL[n]} ${value(f, n)} ${UNITS[n]}`).join(" · ") + " per 100 g"}>
                  <span className="kr-key" aria-hidden="true">{(i + 1) % 10}</span>
                  <span className="kr-bin-food"><FoodSprite id={id} size={46} decorative /></span>
                  <span className="kr-bin-name">{f.name}</span>
                  <span className="kr-bin-vals">
                    {activeNs.map((n) => <i key={n} style={{ color: NUTRIENT_COLOR[n] }}>{fmtN(perScoop(id, n))} {UNITS[n]}</i>)}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <p className="kr-toast" role="status" aria-live="polite">{S.toast}</p>
      <div className="kr-help">&ldquo;Veg&rdquo; here means no egg.{" "}
        <Info about="the controls">Tap a ticket to aim at it. Keys: <kbd>1</kbd>–<kbd>0</kbd> add from the bins, <kbd>Backspace</kbd> takes the last scoop off, <kbd>Enter</kbd> sends.</Info>
      </div>
      <p className="kr-src">
        {DECK_SOURCE.text} Values are per 100 g, raw weight for fruit and veg; cooked weight where the name says cooked. Each tap is a 50 g scoop. {" "}
        {DECK_SOURCE.links.map((l, i) => <span key={l.url}>{i ? " · " : ""}<SourceButton className="src-link" src={{ url: l.url, title: l.label }}>{l.label}</SourceButton></span>)}
      </p>
    </section>
  );
}
