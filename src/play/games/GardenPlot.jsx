// Plot Twist (world-building). An isometric 5 × 5 kitchen-garden plot in CSS 3D: soil blocks on a grass slab, a fence,
// a scarecrow, a watering can, butterflies, a sky that runs sunrise → noon → dusk as you plant. Each crop is one harvest
// of 100 g and pours its real per-100 g numbers (kit/food.js) into six meters. Legumes make their neighbours "bloom"
// (a game bonus, shown separately from the real numbers). Each new food group lights a variety lantern.
// Targets are derived from today's seed tray (see `targetsFor`). Rules for games: docs/play.md.
import { useEffect, useMemo, useRef, useState } from "react";
import Info from "../../ui/Info.jsx";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { useReducedMotion } from "../../story/motion";
import { FOOD, value, fmt, UNITS, NUTRIENT_LABEL, NUTRIENT_COLOR, DECK_SOURCE } from "../kit/food";
import FoodSprite from "../kit/FoodSprite";
import { burst, burstAt, pop } from "../kit/fx";
import { sfx } from "../kit/sfx";
import SourceButton from "../../sources/SourceButton.jsx";
import { useWorld } from "../../ui/world.jsx";
import "./GardenPlot.css";

const NUTS = ["protein", "fiber", "iron", "calcium", "vitaminC", "potassium"];
const N = 5;
const DAY = 25; // seeds in the bag = plantings before dusk
const BLOOM = 0.25; // game bonus: a bloomed crop adds a quarter of its harvest again, as points
const FACTOR = 2.5; // tuned by simulation (scratch sim, 150 greedy / 400 random runs): a greedy planter fills all six in a
// median of 12 plantings; random planting fills them 92% of the time but needs a median of 19.
const TILT = 55; // rotateX of the ground plane
const RAD = Math.PI / 180;
const C45 = Math.cos(45 * RAD);
const S45 = Math.sin(45 * RAD);
const COSX = Math.cos(TILT * RAD);
const SINX = Math.sin(TILT * RAD);

// Plant-only foods from the deck that grow in a kitchen garden or field plot (no tree crops, nothing processed).
const POOL = [
  "ifct:B010", "ifct:B001", "ifct:B020", "ifct:D061", "ifct:B013", "ifct:H012", // legumes (peanut is a legume too)
  "ifct:A010", // ragi
  "ifct:C033", "ifct:C002", "ifct:C020", "usda:168421", // greens
  "usda:170379", "ifct:D036", "usda:169260", "ifct:D076", "ifct:F006", "ifct:F014", // veg
].filter((id) => FOOD[id]);
const LEGUMES = new Set(["ifct:B010", "ifct:B001", "ifct:B020", "ifct:D061", "ifct:B013", "ifct:H012"]);
const GROUP_LABEL = { legume: "legumes", nut: "nuts & seeds", grain: "millets", greens: "leafy greens", veg: "vegetables", fruit: "fruit" };
const GROUP_ORDER = ["legume", "nut", "grain", "greens", "veg", "fruit"];
const LEGUME_SOURCE = { label: "NMSU Extension, Guide A-129: Nitrogen Fixation by Legumes", url: "https://pubs.nmsu.edu/_a/A129/" };

const rand = (n) => Math.floor(Math.random() * n);
const shuffle = (a) => {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) { const j = rand(i + 1); [b[i], b[j]] = [b[j], b[i]]; }
  return b;
};
const round1 = (x) => Math.round(x * 10) / 10;
const cap = (s) => s[0].toUpperCase() + s.slice(1);
let uid = 0;

/** Ten seeds: one of the three richest for each nutrient, at least two legumes, the rest at random. */
function pickTray() {
  const out = [];
  for (const n of shuffle(NUTS)) {
    const top = POOL.filter((id) => !out.includes(id)).sort((a, b) => value(FOOD[b], n) - value(FOOD[a], n)).slice(0, 3);
    if (top.length) out.push(top[rand(top.length)]);
  }
  let legs = out.filter((id) => LEGUMES.has(id)).length;
  for (const id of shuffle([...LEGUMES])) { if (legs >= 2) break; if (!out.includes(id)) { out.push(id); legs++; } }
  for (const id of shuffle(POOL)) { if (out.length >= 10) break; if (!out.includes(id)) out.push(id); }
  return out.sort((a, b) => GROUP_ORDER.indexOf(FOOD[a].group) - GROUP_ORDER.indexOf(FOOD[b].group));
}

/** Each meter's target: the three richest crops in this tray for that nutrient, added up, × FACTOR. Game points. */
function targetsFor(tray) {
  const t = {};
  for (const n of NUTS) {
    const top3 = tray.map((id) => value(FOOD[id], n)).sort((a, b) => b - a).slice(0, 3).reduce((a, b) => a + b, 0);
    t[n] = Math.max(1, Math.round(top3 * FACTOR));
  }
  return t;
}

const neighbours = (i) => {
  const r = Math.floor(i / N);
  const c = i % N;
  return [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]].filter(([a, b]) => a >= 0 && a < N && b >= 0 && b < N).map(([a, b]) => a * N + b);
};

/** Everything the plot holds: real per-100 g totals, bloom points, who bloomed, who carried what. */
function harvestOf(plot) {
  const real = Object.fromEntries(NUTS.map((n) => [n, 0]));
  const bonus = Object.fromEntries(NUTS.map((n) => [n, 0]));
  const bloom = new Set();
  const contrib = {};
  const count = {};
  const groups = new Set();
  plot.forEach((cell, i) => {
    if (!cell) return;
    const f = FOOD[cell.id];
    const bloomed = neighbours(i).some((j) => plot[j] && LEGUMES.has(plot[j].id));
    if (bloomed) bloom.add(i);
    count[f.id] = (count[f.id] || 0) + 1;
    contrib[f.id] = contrib[f.id] || {};
    groups.add(f.group);
    for (const n of NUTS) {
      real[n] += value(f, n);
      contrib[f.id][n] = (contrib[f.id][n] || 0) + value(f, n);
      if (bloomed) bonus[n] += value(f, n) * BLOOM;
    }
  });
  return { real, bonus, bloom, contrib, count, groups };
}

// Sky colours by time of day (0 sunrise, .5 noon, 1 dusk, 1.25 night). Pure decoration.
const SKY = [
  [0, "#f2a07b", "#ffe1b3"], [0.5, "#5fb0e6", "#d6f0ff"], [1, "#3d2f63", "#f0895a"], [1.25, "#0f1530", "#2f2858"],
];
// Grounded world (docs/v2-plan.md "Two worlds"): a paler, photographic sky. Pure decoration.
const SKY_REAL = [
  [0, "#d9b9a2", "#efe2d2"], [0.5, "#9fb8c9", "#e3ecf0"], [1, "#6d6577", "#c9a48e"], [1.25, "#2a2e3a", "#4a4a58"],
];
const hex = (h) => [1, 3, 5].map((k) => parseInt(h.slice(k, k + 2), 16));
const mix = (a, b, t) => `rgb(${hex(a).map((x, k) => Math.round(x + (hex(b)[k] - x) * t)).join(",")})`;
function skyAt(t, world) {
  const SKY_ = world === "real" ? SKY_REAL : SKY;
  for (let k = 1; k < SKY_.length; k++) {
    if (t <= SKY_[k][0]) {
      const [t0, a0, b0] = SKY_[k - 1];
      const [t1, a1, b1] = SKY_[k];
      const u = (t - t0) / (t1 - t0);
      return [mix(a0, a1, u), mix(b0, b1, u)];
    }
  }
  return [SKY_[SKY_.length - 1][1], SKY_[SKY_.length - 1][2]];
}

const DIRS = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] };
const RAIN_DROPS = Array.from({ length: 34 }, (_, k) => ({ k, x: (k * 37) % 100, d: (k * 0.137) % 1, s: 0.55 + ((k * 7) % 5) / 10 }));

export default function GardenPlot({ onFinish }) {
  const reduced = useReducedMotion();
  const [world] = useWorld();
  const tray = useMemo(pickTray, []);
  const targets = useMemo(() => targetsFor(tray), [tray]);
  const trayGroups = useMemo(() => GROUP_ORDER.filter((g) => tray.some((id) => FOOD[id].group === g)), [tray]);

  const [plot, setPlot] = useState(() => Array(N * N).fill(null));
  const [hour, setHour] = useState(0);
  const [sel, setSel] = useState(null); // food id, "dig", or null
  const [cursor, setCursor] = useState(12);
  const [kbd, setKbd] = useState(false);
  const [hover, setHover] = useState(null);
  const [drag, setDrag] = useState(null); // { id, x, y }
  const [rain, setRain] = useState(0);
  const [raining, setRaining] = useState(false);
  const [over, setOver] = useState(null); // "full" | "dusk"
  const [flyers, setFlyers] = useState([]);
  const [harvested, setHarvested] = useState(false);
  const [say, setSay] = useState("");
  const [nudge, setNudge] = useState(0);
  const [T, setT] = useState(56);

  const H = useMemo(() => harvestOf(plot), [plot]);
  const wrapRef = useRef(null);
  const sceneRef = useRef(null);
  const basketRef = useRef(null);
  const meterEls = useRef({});
  const cropEls = useRef(new Map());
  const ptr = useRef(null);
  const finished = useRef(false);
  const alive = useRef(true);
  const timers = useRef([]);
  const later = (fn, ms) => { const t = setTimeout(() => alive.current && fn(), ms); timers.current.push(t); };
  useEffect(() => () => { alive.current = false; timers.current.forEach(clearTimeout); }, []);

  // Tile size from the column width: the plot diamond fits a 360 px phone (rim corners may clip), never under 40 px.
  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return undefined;
    const fit = () => setT(Math.max(40, Math.min(74, Math.floor(el.clientWidth / (N * Math.SQRT2 + 0.35)))));
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Scene geometry (orthographic: no perspective on the ground, so the projection below is exact).
  const W = N * T; // tile area
  const RIM = Math.round(T * 0.32);
  const D = Math.round(T * 0.2); // soil block height
  const SD = Math.round(T * 0.55); // slab depth
  const diamondH = (W + 2 * RIM) * Math.SQRT2 * COSX;
  const top = Math.round(T * 1.9);
  const sceneW = Math.round(N * T * Math.SQRT2 + 0.35 * T);
  const sceneH = Math.round(top + diamondH + SD * SINX + T * 0.5);
  const cx = sceneW / 2;
  const cy = top + diamondH / 2;
  /** Grid units (column c, row r, height z px) → scene px. */
  const proj = (c, r, z = 0) => {
    const x = c * T - W / 2;
    const y = r * T - W / 2;
    return { x: cx + (x - y) * C45, y: cy + (x + y) * S45 * COSX - z * SINX };
  };
  /** Viewport point → tile index (inverse of proj at soil height), or null outside the plot. */
  const tileAt = (clientX, clientY) => {
    const el = sceneRef.current;
    if (!el) return null;
    const rc = el.getBoundingClientRect();
    const sx = clientX - rc.left - cx;
    const sy = clientY - rc.top - cy + D * SINX;
    const a = sx / C45; // x - y
    const b = sy / (S45 * COSX); // x + y
    const c = Math.floor(((a + b) / 2 + W / 2) / T);
    const r = Math.floor(((b - a) / 2 + W / 2) / T);
    return c >= 0 && c < N && r >= 0 && r < N ? r * N + c : null;
  };
  const tileCenter = (i) => {
    const el = sceneRef.current;
    if (!el) return null;
    const rc = el.getBoundingClientRect();
    const p = proj((i % N) + 0.5, Math.floor(i / N) + 0.5, D);
    return { x: rc.left + p.x, y: rc.top + p.y };
  };

  const describe = (i, p = plot) => {
    const cell = p[i];
    const where = `Row ${Math.floor(i / N) + 1}, column ${(i % N) + 1}`;
    if (!cell) return `${where}: empty soil.`;
    const bloomed = harvestOf(p).bloom.has(i);
    return `${where}: ${FOOD[cell.id].name}${LEGUMES.has(cell.id) ? ", a legume" : ""}${bloomed ? ", blooming" : ""}.`;
  };
  const progress = (h) => NUTS.map((n) => `${NUTRIENT_LABEL[n]} ${Math.min(100, Math.round(((h.real[n] + h.bonus[n]) / targets[n]) * 100))}%`).join(", ");
  const isFull = (h, n) => h.real[n] + h.bonus[n] >= targets[n];

  function finishRun(shiny, p, hr) {
    if (finished.current) return;
    finished.current = true;
    const h = harvestOf(p);
    setOver(shiny ? "full" : "dusk");
    setSel(null);
    const full = NUTS.filter((n) => isFull(h, n)).length;
    const pct = NUTS.reduce((s, n) => s + Math.min(1, (h.real[n] + h.bonus[n]) / targets[n]), 0);
    const score = Math.round(pct * 100) + full * 25 + h.groups.size * 30 + h.bloom.size * 5 + (shiny ? (DAY - hr) * 20 : 0);

    // What the player saw, from the plot itself.
    const learned = [];
    const topBy = (n) => Object.keys(h.contrib).filter((id) => h.contrib[id][n] > 0).sort((a, b) => h.contrib[b][n] - h.contrib[a][n])[0];
    const times = (id) => (h.count[id] === 1 ? "once" : `${h.count[id]} times`);
    const iron = topBy("iron");
    if (iron) learned.push(`Your iron came mostly from ${FOOD[iron].name}: ${fmt(FOOD[iron], "iron")} per 100 g, planted ${times(iron)}.`);
    const vc = topBy("vitaminC");
    if (vc) learned.push(`Vitamin C: ${FOOD[vc].name} carried the plot at ${fmt(FOOD[vc], "vitaminC")} per 100 g.`);
    const pro = topBy("protein");
    const cal = topBy("calcium");
    if (pro && cal) {
      learned.push(pro === cal
        ? `You lit ${h.groups.size} of ${trayGroups.length} variety lanterns. ${FOOD[pro].name} led both protein (${fmt(FOOD[pro], "protein")}) and calcium (${fmt(FOOD[pro], "calcium")}) per 100 g.`
        : `You lit ${h.groups.size} of ${trayGroups.length} variety lanterns, and different crops did different jobs: protein came mostly from ${FOOD[pro].name} (${fmt(FOOD[pro], "protein")} per 100 g), calcium from ${FOOD[cal].name} (${fmt(FOOD[cal], "calcium")} per 100 g).`);
    }
    if (!shiny) {
      const hard = NUTS.reduce((a, b) => ((h.real[b] + h.bonus[b]) / targets[b] < (h.real[a] + h.bonus[a]) / targets[a] ? b : a));
      const star = [...tray].sort((a, b) => value(FOOD[b], hard) - value(FOOD[a], hard))[0];
      learned.push(`${cap(NUTRIENT_LABEL[hard])} was the hardest meter; the richest seed for it in today's tray was ${FOOD[star].name}, ${fmt(FOOD[star], hard)} per 100 g.`);
    }
    setSay(shiny ? `Every meter is full with ${DAY - hr} plantings to spare. Harvest time!` : "Dusk. The day is over; harvest time.");

    // Harvest: every crop pops up and flies into the basket, then the frame takes over.
    const go = () => onFinish({ score, shiny, learned: learned.slice(0, 4) });
    if (reduced) { go(); return; }
    const b = basketRef.current?.getBoundingClientRect();
    const list = [];
    p.forEach((cell, i) => {
      if (!cell) return;
      const r = cropEls.current.get(cell.key)?.getBoundingClientRect();
      if (r && b) list.push({ key: cell.key, id: cell.id, x: r.left + r.width / 2, y: r.top + r.height / 2, bx: b.left + b.width / 2, by: b.top + b.height * 0.35, k: list.length });
    });
    later(() => {
      setHarvested(true);
      setFlyers(list);
      sfx.whoosh();
      list.forEach((f) => later(() => { burst(f.bx, f.by, { n: 8, colors: ["#86a24c", "#e9c84d", "#fff3c4"] }); sfx.pop(f.k % 6); }, 520 + f.k * 70));
    }, 450);
    later(go, 450 + 600 + list.length * 70 + 300);
  }

  function plant(i, id) {
    if (finished.current || i == null || !id || id === "dig") return;
    if (plot[i]) { sfx.bad(); setSay(`${describe(i)} Something is already growing there. Pick the spade to dig it up.`); return; }
    const before = H;
    const next = plot.slice();
    next[i] = { id, key: `c${++uid}` };
    const after = harvestOf(next);
    const hr = hour + 1;
    setPlot(next);
    setHour(hr);
    const f = FOOD[id];

    // Juice: the nutrient this crop does most for, relative to the targets.
    const best = NUTS.reduce((a, b) => (value(f, b) / targets[b] > value(f, a) / targets[a] ? b : a));
    const at = tileCenter(i);
    sfx.pop(rand(4));
    if (at) {
      pop(at.x, at.y - T * 0.9, `+${fmt(f, best)} ${NUTRIENT_LABEL[best]}`, NUTRIENT_COLOR[best]);
      if (!reduced) burst(at.x, at.y, { n: 12, colors: ["#7a4a24", "#a8743f", "#86a24c", "#e9c84d"], spread: 0.7 });
    }
    const newBlooms = [...after.bloom].filter((j) => !before.bloom.has(j));
    if (newBlooms.length) {
      later(() => sfx.good(), 120);
      newBlooms.forEach((j, k) => { const c = tileCenter(j); if (c) later(() => pop(c.x, c.y - T * 0.5, "✨ bloom", "#6f7f3c"), 140 + k * 90); });
    }
    const newGroup = !before.groups.has(f.group);
    if (newGroup) later(() => { sfx.good(); const el = document.querySelector(`.pk-g-garden-plot [data-lantern="${f.group}"]`); if (el && !reduced) burstAt(el, { n: 16, colors: ["#ffd36b", "#fff3c4", "#e3a33b"] }); }, 200);
    for (const n of NUTS) {
      if (!isFull(before, n) && isFull(after, n)) {
        later(() => { sfx.good(); if (!reduced) burstAt(meterEls.current[n], { n: 22, colors: [NUTRIENT_COLOR[n], "#fff"], spread: 1.1 }); }, 260);
      }
    }
    // A passing shower every few plantings: everything bounces.
    if (!reduced && hr % 6 === 3) {
      setRain((x) => x + 1);
      setRaining(true);
      later(() => setRaining(false), 1900);
    }
    const msg = [
      `Planted ${f.name}. One harvest is 100 g: ${NUTS.map((n) => `${fmt(f, n)} ${NUTRIENT_LABEL[n]}`).join(", ")}.`,
      newBlooms.length ? `${newBlooms.length} crop${newBlooms.length > 1 ? "s" : ""} started blooming.` : "",
      newGroup ? `New lantern lit: ${GROUP_LABEL[f.group] || f.group}.` : "",
      !reduced && hr % 6 === 3 ? "A rain shower! The crops bounce." : "",
      `${progress(after)}. ${DAY - hr} plantings before dusk.`,
    ].filter(Boolean).join(" ");
    setSay(msg);

    if (NUTS.every((n) => isFull(after, n))) finishRun(true, next, hr);
    else if (hr >= DAY) finishRun(false, next, hr);
  }

  function dig(i) {
    if (finished.current || i == null) return;
    if (!plot[i]) { sfx.tap(); setSay(`${describe(i)} Nothing to dig up.`); return; }
    const gone = FOOD[plot[i].id];
    const at = tileCenter(i);
    const next = plot.slice();
    next[i] = null;
    setPlot(next);
    sfx.whoosh();
    if (at && !reduced) burst(at.x, at.y, { n: 10, colors: ["#7a4a24", "#a8743f", "#5b3a1c"], spread: 0.6 });
    setSay(`Dug up ${gone.name}; its harvest leaves the meters and the tile is free. The sun does not go back. ${progress(harvestOf(next))}.`);
  }

  function act(i) {
    if (finished.current || i == null) return;
    if (sel === "dig") { dig(i); return; }
    if (sel) { plant(i, sel); return; }
    if (plot[i]) { sfx.tap(); setSay(describe(i)); return; }
    sfx.tap();
    setNudge((x) => x + 1);
    setSay("Pick a seed from the tray first.");
  }

  function choose(id) {
    if (finished.current) return;
    sfx.tap();
    const next = sel === id ? null : id;
    setSel(next);
    if (next === "dig") setSay("Spade ready: pick a crop to dig it up. Its harvest leaves the meters; the sun keeps moving.");
    else if (next) {
      const f = FOOD[next];
      setSay(`${f.name} seeds ready${LEGUMES.has(next) ? " (a legume: its neighbours bloom)" : ""}. One harvest, 100 g: ${NUTS.map((n) => `${fmt(f, n)} ${NUTRIENT_LABEL[n]}`).join(", ")}. Now pick a tile.`);
    } else setSay("Seed put back.");
  }

  // Scene pointer: tap a tile; mouse hover previews.
  const onScenePointerMove = (e) => { if (e.pointerType === "mouse" && !drag) setHover(tileAt(e.clientX, e.clientY)); };
  const onSceneUp = (e) => { setKbd(false); act(tileAt(e.clientX, e.clientY)); };

  // Seed packets: tap to pick, or drag straight onto a tile.
  // A plain tap is handled by the button's click (so keyboard and screen readers work the same); a drag swallows it.
  const suppress = useRef(false);
  const onSeedDown = (e, id) => {
    suppress.current = false;
    if (finished.current || e.button > 0) return;
    ptr.current = { id, x: e.clientX, y: e.clientY, dragging: false };
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };
  const onSeedClick = (id) => {
    if (suppress.current) { suppress.current = false; return; }
    choose(id);
  };
  const onSeedMove = (e) => {
    const p = ptr.current;
    if (!p) return;
    if (!p.dragging && Math.hypot(e.clientX - p.x, e.clientY - p.y) < 8) return;
    if (!p.dragging) { p.dragging = true; if (p.id !== "dig") setSel(p.id); }
    setDrag({ id: p.id, x: e.clientX, y: e.clientY });
    setHover(tileAt(e.clientX, e.clientY));
  };
  const onSeedUp = (e) => {
    const p = ptr.current;
    ptr.current = null;
    if (!p) return;
    if (!p.dragging) return;
    suppress.current = true;
    setDrag(null);
    const i = tileAt(e.clientX, e.clientY);
    setHover(null);
    if (i == null) { setSay("Dropped outside the plot."); return; }
    if (p.id === "dig") dig(i); else plant(i, p.id);
  };
  const onSeedCancel = () => { ptr.current = null; setDrag(null); setHover(null); };

  const onTrayKey = (e) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    const btns = [...e.currentTarget.querySelectorAll("button")];
    const k = btns.indexOf(document.activeElement);
    if (k < 0) return;
    e.preventDefault();
    btns[(k + (e.key === "ArrowRight" ? 1 : -1) + btns.length) % btns.length].focus();
  };

  const onPlotKey = (e) => {
    const d = DIRS[e.key];
    if (d) {
      e.preventDefault();
      setKbd(true);
      const r = Math.floor(cursor / N) + d[0];
      const c = (cursor % N) + d[1];
      if (r < 0 || r >= N || c < 0 || c >= N) return;
      const j = r * N + c;
      setCursor(j);
      setSay(describe(j));
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      setKbd(true);
      act(cursor);
    } else if (e.key === "Backspace" || e.key === "Delete") {
      e.preventDefault();
      setKbd(true);
      dig(cursor);
    } else if (e.key === "Escape") setSel(null);
  };

  // Sky, sun, moon.
  const t = over === "dusk" ? 1.18 : hour / DAY;
  const [skyTop, skyBot] = skyAt(Math.min(1.25, t), world);
  const sunT = Math.min(1, hour / DAY);
  const sunX = 6 + sunT * 88;
  const sunY = 0.86 - Math.sin(Math.PI * sunT) * 0.72;
  const fullCount = NUTS.filter((n) => isFull(H, n)).length;
  const sprite = Math.round(T * 0.74);

  // Decorations positioned on the rim, in grid units.
  const scare = proj(-0.02, -0.02, 0);
  const can = proj(N + 0.12, 1.2, 0);
  const basket = proj(1.3, N + 0.14, 0);
  /** Painter's order for upright things: further down-front (larger c + r) draws on top. */
  const zAt = (c, r) => 30 + Math.round((c + r) * 10);

  return (
    <section className={`pk-game pk-g-garden-plot${reduced ? " is-reduced" : ""}`} aria-label="Plot Twist, a garden-building game">
      <div className="gp-hud">
        <span className="gp-pill gp-sun-pill"><small>Daylight</small><b>{Math.max(0, DAY - hour)}</b><small>plantings left</small></span>
        <span className="gp-pill"><small>Meters full</small><b>{fullCount}/6</b></span>
        <span className="gp-pill"><small>Blooming</small><b>{H.bloom.size}</b></span>
      </div>

      <div className="gp-layout">
        <div className="gp-scenecol" ref={wrapRef}>
          <div ref={sceneRef} className={`gp-scene${raining ? " is-rain" : ""}${over ? ` is-${over}` : ""}`}
            style={{ width: sceneW, height: sceneH, "--gp-sky-top": skyTop, "--gp-sky-bot": skyBot, "--T": `${T}px`, "--gp-h": `${sceneH}px`, "--gp-top": `${top}px` }}
            tabIndex={0} role="application"
            aria-label={`Garden plot, ${N} by ${N}. Arrow keys move, Enter plants the chosen seed, Backspace or Delete digs a crop up.`}
            onPointerMove={onScenePointerMove} onPointerLeave={() => !drag && setHover(null)} onPointerUp={onSceneUp}
            onKeyDown={onPlotKey} onBlur={() => setKbd(false)}>
            <div className="gp-sky" aria-hidden="true">
              {over !== "dusk" && <span className="gp-sun" style={{ left: `${sunX}%`, top: `${sunY * top}px` }} />}
              {over === "dusk" && <span className="gp-moon" style={{ left: "78%", top: `${top * 0.18}px` }} />}
              {over === "dusk" && <span className="gp-stars" />}
              {over === "full" && <span className="gp-rainbow" />}
              {!reduced && <><span className="gp-cloud" style={{ "--y": `${top * 0.18}px`, "--dur": "46s", "--d": "-12s" }} />
                <span className="gp-cloud is-small" style={{ "--y": `${top * 0.42}px`, "--dur": "63s", "--d": "-40s" }} /></>}
            </div>

            <div className="gp-ground" aria-hidden="true"
              style={{ width: W, height: W, left: cx - W / 2, top: cy - W / 2, "--rim": `${RIM}px`, "--d": `${D}px`, "--sd": `${SD}px` }}>
              <div className="gp-slab">
                <div className="gp-slab-top" />
                <div className="gp-slab-s" />
                <div className="gp-slab-e" />
                <div className="gp-fence-n" />
                <div className="gp-fence-w" />
              </div>
              {plot.map((cell, i) => {
                const r = Math.floor(i / N);
                const c = i % N;
                const cls = [
                  "gp-tile",
                  cell ? "is-planted" : "",
                  H.bloom.has(i) ? "is-bloom" : "",
                  kbd && cursor === i && !over ? "is-cursor" : "",
                  hover === i && sel && !over ? (sel === "dig" ? (cell ? "is-dig" : "") : (cell ? "is-taken" : "is-hover")) : "",
                ].filter(Boolean).join(" ");
                return (
                  <div key={i} className={cls} style={{ left: c * T, top: r * T, width: T, height: T }}>
                    <div className="gp-tile-top"><span className="gp-roots" /></div>
                    <div className="gp-tile-s" />
                    <div className="gp-tile-e" />
                  </div>
                );
              })}
            </div>

            {/* upright things, drawn flat over the ground in projected positions (back to front by r + c) */}
            <div className="gp-props" aria-hidden="true">
              <div className="gp-scarecrow" style={{ left: scare.x, top: scare.y, zIndex: zAt(-0.02, -0.02) }}>
                <span className="gp-sc-hat" /><span className="gp-sc-head" /><span className="gp-sc-arms" /><span className="gp-sc-body" /><span className="gp-sc-pole" />
              </div>
              <div className="gp-can" style={{ left: can.x, top: can.y, zIndex: zAt(N + 0.12, 1.2) }}>
                <span className="gp-can-body" /><span className="gp-can-spout" /><span className="gp-can-handle" />
              </div>
              <div ref={basketRef} className={`gp-basket${flyers.length ? " is-filling" : ""}`} style={{ left: basket.x, top: basket.y, zIndex: zAt(1.3, N + 0.14) }}>
                <span className="gp-basket-back" /><span className="gp-basket-front" />
              </div>
              {plot.map((cell, i) => {
                if (!cell) return null;
                const r = Math.floor(i / N);
                const c = i % N;
                const p = proj(c + 0.5, r + 0.5, D);
                return (
                  <div key={cell.key} className={`gp-crop${harvested ? " is-gone" : ""}`} style={{ left: p.x, top: p.y, zIndex: zAt(c + 0.5, r + 0.5) }}
                    ref={(el) => { if (el) cropEls.current.set(cell.key, el); else cropEls.current.delete(cell.key); }}>
                    <span className="gp-shadow" />
                    <motion.div className="gp-crop-pop"
                      initial={reduced ? false : { y: -T * 0.6, scaleY: 0.2, scaleX: 0.6, opacity: 0 }}
                      animate={{ y: 0, scaleY: [0.2, 1.28, 0.82, 1.06, 1], scaleX: [0.6, 0.86, 1.16, 0.97, 1], opacity: 1 }}
                      transition={reduced ? { duration: 0 } : { duration: 0.6, times: [0, 0.35, 0.6, 0.8, 1] }}>
                      <div className="gp-crop-bob">
                        <div className="gp-crop-sway" style={{ animationDelay: `${-((r * 3 + c * 7) % 10) * 0.31}s` }}>
                          <span className="gp-stem"><i /><i /></span>
                          <FoodSprite id={cell.id} size={sprite} decorative />
                        </div>
                      </div>
                    </motion.div>
                    {H.bloom.has(i) && <span className="gp-spark">✨</span>}
                  </div>
                );
              })}
              {!reduced && !over && [0, 1, 2].map((k) => <span key={k} className="gp-fly" style={{ "--k": k }}>🦋</span>)}
            </div>

            {raining && !reduced && (
              <div className="gp-rain" aria-hidden="true">
                {RAIN_DROPS.map((d) => <i key={d.k} style={{ left: `${d.x}%`, animationDelay: `${-d.d}s`, animationDuration: `${d.s}s` }} />)}
              </div>
            )}

            {over === "full" && (
              <motion.div className="gp-stamp" aria-hidden="true" initial={reduced ? false : { scale: 3, opacity: 0, rotate: -30 }}
                animate={{ scale: 1, opacity: 1, rotate: -10 }} transition={{ type: "spring", stiffness: 260, damping: 13 }}>
                Harvest!
              </motion.div>
            )}
            {over === "dusk" && <div className="gp-duskmsg" aria-hidden="true">Dusk</div>}
          </div>

          <motion.div key={`n${nudge}`} className="gp-tray" role="group" aria-label="Seed tray. Arrow keys move between seeds."
            onKeyDown={onTrayKey}
            animate={nudge && !reduced ? { x: [0, -8, 7, -4, 0] } : undefined} transition={{ duration: 0.35 }}>
            {tray.map((id) => {
              const f = FOOD[id];
              const best = NUTS.reduce((a, b) => (value(f, b) / targets[b] > value(f, a) / targets[a] ? b : a));
              return (
                <button key={id} type="button" className={`gp-seed${sel === id ? " is-sel" : ""}${LEGUMES.has(id) ? " is-legume" : ""}`}
                  aria-pressed={sel === id} disabled={!!over}
                  aria-label={`${f.name}${LEGUMES.has(id) ? ", legume" : ""}. Per 100 g: ${NUTS.map((n) => `${fmt(f, n)} ${NUTRIENT_LABEL[n]}`).join(", ")}.`}
                  onPointerDown={(e) => onSeedDown(e, id)} onPointerMove={onSeedMove} onPointerUp={onSeedUp} onPointerCancel={onSeedCancel}
                  onClick={() => onSeedClick(id)}>
                  <FoodSprite id={id} size={38} decorative />
                  <span className="gp-seed-name">{f.name}</span>
                  <span className="gp-seed-best" style={{ "--c": NUTRIENT_COLOR[best] }}>{fmt(f, best)} {NUTRIENT_LABEL[best]}</span>
                  {LEGUMES.has(id) && <span className="gp-seed-tag" aria-hidden="true">blooms neighbours</span>}
                </button>
              );
            })}
            <button type="button" className={`gp-seed gp-spade${sel === "dig" ? " is-sel" : ""}`} aria-pressed={sel === "dig"} disabled={!!over}
              aria-label="Spade: dig up a crop. Backspace or Delete on the plot does the same."
              onPointerDown={(e) => onSeedDown(e, "dig")} onPointerMove={onSeedMove} onPointerUp={onSeedUp} onPointerCancel={onSeedCancel}
              onClick={() => onSeedClick("dig")}>
              <span className="gp-spade-icon" aria-hidden="true" />
              <span className="gp-seed-name">Spade</span>
              <span className="gp-seed-best">dig up</span>
            </button>
          </motion.div>

          {sel && sel !== "dig" && (
            <p className="gp-seedinfo">
              <FoodSprite id={sel} size={24} decorative /> <b>{FOOD[sel].name}</b>, one harvest (100 g):{" "}
              {NUTS.map((n, k) => <span key={n} style={{ color: NUTRIENT_COLOR[n] }}>{k > 0 ? " · " : ""}{fmt(FOOD[sel], n)} {NUTRIENT_LABEL[n]}</span>)}
            </p>
          )}
        </div>

        <aside className="gp-side">
          <div className="gp-meters" role="list" aria-label="Harvest meters">
            {NUTS.map((n) => {
              const real = H.real[n];
              const bonus = H.bonus[n];
              const full = isFull(H, n);
              const wReal = Math.min(1, real / targets[n]);
              const wBonus = Math.min(1 - wReal, bonus / targets[n]);
              return (
                <div key={n} role="listitem" className={`gp-meter${full ? " is-full" : ""}`} style={{ "--c": NUTRIENT_COLOR[n] }}
                  ref={(el) => { meterEls.current[n] = el; }}
                  aria-label={`${NUTRIENT_LABEL[n]}: ${round1(real)} ${UNITS[n]} from your harvests${bonus > 0 ? ` plus ${round1(bonus)} bloom points` : ""}, target ${targets[n]}${full ? ", full" : ""}`}>
                  <div className="gp-meter-head">
                    <b>{NUTRIENT_LABEL[n]}</b>
                    <span>{round1(real)} {UNITS[n]}{bonus > 0 && <em> +{round1(bonus)}✨</em>}<small> / {targets[n]}</small>{full && " ✓"}</span>
                  </div>
                  <div className="gp-bar">
                    <motion.span className="gp-bar-real" initial={false} animate={{ scaleX: wReal }}
                      transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 140, damping: 14 }} />
                    <motion.span className="gp-bar-bonus" initial={false} animate={{ scaleX: wBonus, x: `${wReal * 100}%` }}
                      transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 140, damping: 14 }} />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="gp-lanterns" aria-label={`Variety lanterns: ${H.groups.size} of ${trayGroups.length} lit`}>
            {trayGroups.map((g) => (
              <span key={g} data-lantern={g} className={`gp-lantern${H.groups.has(g) ? " is-lit" : ""}`}>
                <i aria-hidden="true" /><small>{GROUP_LABEL[g] || g}</small>
              </span>
            ))}
          </div>
        </aside>
      </div>

      <div className="gp-note">
        Meters are game points, not daily needs; the legume bloom bonus is a game rule, not a nutrition claim.{" "}
        <Info about="the meters">A harvest is 100 g of that crop, and the meters add its real numbers. Each meter's target is what the three richest
        seeds in today's tray hold for that nutrient, added up, × {FACTOR}. A crop next to a legume blooms (✨) and adds a quarter of its harvest again as bonus points.
        Each new food group lights a lantern.</Info>
        <p>In real fields, legumes partner with bacteria that live in small growths on their roots called nodules and
        fix nitrogen from the air (<SourceButton className="src-link" src={{ url: LEGUME_SOURCE.url, title: LEGUME_SOURCE.label }}>{LEGUME_SOURCE.label}</SourceButton>).</p>
      </div>
      <p className="gp-source">
        {DECK_SOURCE.text} Values are per 100 g; dry dals and millets are weighed uncooked.{" "}
        {DECK_SOURCE.links.map((l, i) => (
          <span key={l.url}>{i > 0 ? " · " : ""}<SourceButton className="src-link" src={{ url: l.url, title: l.label }}>{l.label}</SourceButton></span>
        ))}
      </p>
      <p className="gp-sr" aria-live="polite">{say}</p>

      {typeof document !== "undefined" && createPortal(
        <div className="pk-g-garden-plot gp-portal" aria-hidden="true">
          {drag && (
            <div className="gp-ghost" style={{ transform: `translate(${drag.x}px, ${drag.y}px)` }}>
              {drag.id === "dig" ? <span className="gp-spade-icon" /> : <FoodSprite id={drag.id} size={48} decorative />}
            </div>
          )}
          <AnimatePresence>
            {flyers.map((f) => (
              <motion.div key={f.key} className="gp-flyer" style={{ left: 0, top: 0 }}
                initial={{ x: f.x, y: f.y, scale: 1, opacity: 1 }}
                animate={{ x: [f.x, f.x, (f.x + f.bx) / 2, f.bx], y: [f.y, f.y - 46, Math.min(f.y, f.by) - 90, f.by], scale: [1, 1.3, 1.1, 0.45], opacity: [1, 1, 1, 0] }}
                transition={{ duration: 0.75, delay: f.k * 0.07, times: [0, 0.22, 0.6, 1], ease: "easeInOut" }}>
                <FoodSprite id={f.id} size={Math.round(T * 0.74)} decorative />
              </motion.div>
            ))}
          </AnimatePresence>
        </div>,
        document.body,
      )}
    </section>
  );
}
