// Guard the Night (lane defence). A bedroom diorama at dusk in CSS 3D: a tilted floor with three lanes leading to a bed
// where the lemon is tucked in. Evening threats walk the lanes from the door (6 pm to 11 pm, five waves); the player
// spends energy on habits placed on lane tiles. The matching habit stops its threat fast, a mismatched one barely
// scratches it: match the fix to the cause. Threats are timing (a late coffee, a late screen, a big late dinner, a late
// worry spiral), never foods. Every sentence of fact on screen comes from sleep-facts.json, which copies the claims and
// source URLs of Relish articles. Game numbers (energy, sleep meter, damage) are scoring, not health claims.
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { useReducedMotion } from "../../story/motion";
import { burst, pop } from "../kit/fx";
import { sfx } from "../kit/sfx";
import SourceButton from "../../sources/SourceButton.jsx";
import { BY_SLUG } from "../../articles/meta";
import FACTS from "./sleep-facts.json";
import "./SleepDefense.css";

const LANES = 3;
const ROWS = 5; // tiles per lane; row 0 is next to the bed, row ROWS-1 by the door
const BED_ROWS = 1.3; // depth of the bed zone, in tile rows
const BED_PCT = (BED_ROWS / (ROWS + BED_ROWS)) * 100;
const WAVES = 5;
const WAVE_T = 25; // seconds per wave (one evening hour)
const START_HOUR = 18; // 6 pm
const WARN_T = 1.4; // seconds of warning glow before a threat walks in
const MATCH_DPS = 45;
const MISS_DPS = 9;
const CALM_SLOW = 0.6; // a wind-down slows everything in its lane to 60% speed
const HP_STEP = 0.1; // threats get 10% tougher each wave
const E_MAX = 12;

const THREATS = {
  coffee: { name: "Late-afternoon coffee", emoji: "☕", counter: "cutoff", hp: 100, speed: 0.3, hit: 9, color: "#9a6532" },
  screen: { name: "Bright screen at bedtime", emoji: "📱", counter: "screens", hp: 80, speed: 0.38, hit: 7, color: "#5b7bd5" },
  dinner: { name: "Big dinner right before bed", emoji: "🍛", counter: "dinner", hp: 150, speed: 0.22, hit: 11, color: "#c9452e" },
  worry: { name: "Tomorrow's to-do spiral", emoji: "🌀", counter: "winddown", hp: 100, speed: 0.33, hit: 8, color: "#8a6bc9" },
};
const DEFS = [
  { id: "cutoff", key: "1", name: "Coffee cut-off", emoji: "⏰", cost: 3, color: "#e3a33b" },
  { id: "screens", key: "2", name: "Screens out", emoji: "🔌", cost: 3, color: "#7d90c9" },
  { id: "dinner", key: "3", name: "Earlier dinner", emoji: "🍽️", cost: 3, color: "#86a24c" },
  { id: "winddown", key: "4", name: "Two-minute wind-down", emoji: "📝", cost: 4, color: "#e9c84d" },
];
const DEF = Object.fromEntries(DEFS.map((d) => [d.id, d]));
const COUNTERED_BY = Object.fromEntries(Object.entries(THREATS).map(([k, t]) => [t.counter, k]));

// The evening's story: coffee early, dinner mid-evening, screens and worry late.
const WAVE_MIX = [
  ["coffee", "coffee", "coffee", "coffee"],
  ["coffee", "dinner", "coffee", "dinner", "coffee"],
  ["dinner", "screen", "coffee", "dinner", "screen", "dinner"],
  ["screen", "worry", "dinner", "screen", "worry", "dinner", "screen"],
  ["screen", "worry", "coffee", "screen", "dinner", "worry", "screen", "dinner", "worry"],
];

const THREAT_FACTS = Object.fromEntries(Object.keys(THREATS).map((k) => [k, FACTS.filter((f) => f.threat === k)]));
const DEF_FACTS = Object.fromEntries(DEFS.map((d) => [d.id, FACTS.filter((f) => f.defence === d.id)]));
const SHORT = Object.fromEntries(DEFS.map((d) => [d.id, DEF_FACTS[d.id].find((f) => f.short)?.short || ""]));
const NOTE_GP = FACTS.find((f) => f.note === "doctor");
const NOTE_APNOEA = FACTS.find((f) => f.note === "apnoea");
const ARTICLES = [...new Set(FACTS.map((f) => f.articleSlug))];
const SOURCES = [...new Map(FACTS.map((f) => [f.sourceLabel, f.sourceUrl])).entries()];
const STARS = Array.from({ length: 14 }, (_, i) => ({ x: (i * 37 + 11) % 92 + 4, y: (i * 53 + 7) % 70 + 5, d: (i % 5) * 0.45 }));
const BULBS = Array.from({ length: 9 }, (_, i) => i);

const hourLabel = (h) => `${h > 12 ? h - 12 : h} pm`;
function clockText(h) {
  const hh = Math.floor(h + 1e-6);
  const mm = Math.min(55, Math.floor(((h - hh) * 60) / 5) * 5);
  return `${hh > 12 ? hh - 12 : hh}:${String(mm).padStart(2, "0")} pm`;
}
const articleTitle = (slug) => BY_SLUG[slug]?.title || "the article";

function makeQueue(w, s) {
  const mix = WAVE_MIX[w];
  const fav = {};
  for (const k of Object.keys(THREATS)) fav[k] = Math.floor(Math.random() * LANES);
  const n = mix.length;
  return mix
    .map((type, i) => ({
      id: ++s.nid, type, warned: false,
      lane: Math.random() < 0.7 ? fav[type] : Math.floor(Math.random() * LANES),
      at: 2 + (n > 1 ? (i * 16) / (n - 1) : 0) + (Math.random() - 0.5) * 0.8,
    }))
    .sort((a, b) => a.at - b.at);
}

function initState(relaxed) {
  const zero = () => Object.fromEntries(Object.keys(THREATS).map((k) => [k, 0]));
  const s = {
    t: 0, wave: 0, qi: 0, nid: 0, threats: [], els: new Map(), refs: new Map(), defs: {}, calm: [false, false, false],
    energy: relaxed ? 10 : 8, regen: relaxed ? 1 / 1.6 : 1 / 3.4, meter: 100,
    lost: zero(), hits: zero(), stopped: zero(), total: 0, placed: 0,
    waiting: false, ended: false, finished: false, paused: false, hidden: false, raf: 0, last: 0, clock: 0,
    fw: 300, fh: 345, rowH: 345 / (ROWS + BED_ROWS), bedH: (345 / (ROWS + BED_ROWS)) * BED_ROWS,
    nightShown: -1, clockShown: "", energyShown: -1, fillShown: -1, reduced: false, timers: [],
  };
  s.queue = makeQueue(0, s);
  return s;
}

function buildLearned(s) {
  const types = Object.keys(THREATS);
  const hurt = types.filter((k) => s.lost[k] > 0).sort((a, b) => s.lost[b] - s.lost[a]);
  const out = [];
  if (hurt.length) {
    const k = hurt[0];
    const n = s.hits[k];
    out.push(`${THREATS[k].name} reached the bed ${n} ${n === 1 ? "time" : "times"} and cost ${s.lost[k]}% of your sleep meter. Its match: ${DEF[THREATS[k].counter].name}.`);
  } else {
    out.push(`Nothing reached the bed: you stopped all ${s.total} threats before lights-out.`);
  }
  const pick = hurt.length ? hurt.slice(0, 2) : types.filter((k) => s.stopped[k] > 0).sort((a, b) => s.stopped[b] - s.stopped[a]).slice(0, 2);
  for (const k of pick) if (THREAT_FACTS[k][0]) out.push(THREAT_FACTS[k][0].text);
  if (NOTE_GP) out.push(NOTE_GP.text);
  return out.slice(0, 4);
}

export default function SleepDefense({ onFinish, relaxed }) {
  const reduced = useReducedMotion();
  const S = useRef(null);
  if (!S.current) S.current = initState(relaxed);
  S.current.reduced = reduced;
  const onFinishRef = useRef(onFinish);
  onFinishRef.current = onFinish;

  const sceneRef = useRef(null);
  const floorRef = useRef(null);
  const boardRef = useRef(null);
  const clockRef = useRef(null);
  const fillRef = useRef(null);
  const sleeperRef = useRef(null);
  const closeRef = useRef(null);
  const returnFocus = useRef(null);
  const tileEls = useRef({});

  const [threats, setThreats] = useState([]);
  const [warns, setWarns] = useState([]);
  const [defs, setDefs] = useState({});
  const [energy, setEnergy] = useState(Math.floor(S.current.energy));
  const [meter, setMeter] = useState(100);
  const [wave, setWave] = useState(0);
  const [waiting, setWaiting] = useState(false);
  const [sel, setSel] = useState("cutoff");
  const [cursor, setCursor] = useState({ lane: 1, row: ROWS - 1 });
  const [card, setCard] = useState(null);
  const [live, setLive] = useState(`6 pm. Wave 1 of ${WAVES}: ${THREATS.coffee.name} is on its way. Coffee cut-off is ready (key 1): tap a tile in the lane where it's coming.`);
  const [toss, setToss] = useState(false);
  const [ended, setEnded] = useState(false);

  const listThreats = () => setThreats(S.current.threats.map(({ id, type, lane }) => ({ id, type, lane })));
  const listWarns = () => {
    const s = S.current;
    setWarns(s.queue.slice(s.qi).filter((q) => q.warned).map(({ id, type, lane }) => ({ id, type, lane })));
  };

  const posEl = (th, el) => {
    const s = S.current;
    const dd = s.reduced ? Math.min(ROWS - 0.5, Math.floor(th.d) + 0.5) : th.d;
    const x = ((th.lane + 0.5) * s.fw) / LANES;
    const y = s.bedH + (ROWS - dd) * s.rowH;
    el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 2px)`;
  };
  const refFor = (id) => {
    const s = S.current;
    if (!s.refs.has(id)) {
      s.refs.set(id, (el) => {
        if (el) {
          s.els.set(id, el);
          const th = s.threats.find((t) => t.id === id);
          if (th) posEl(th, el);
        } else s.els.delete(id);
      });
    }
    return s.refs.get(id);
  };

  const centre = (el) => {
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  };

  const setNightVar = (night) => {
    const s = S.current;
    if (Math.abs(night - s.nightShown) > 0.004 && sceneRef.current) {
      s.nightShown = night;
      sceneRef.current.style.setProperty("--night", night.toFixed(3));
    }
  };
  const setClock = (txt) => {
    const s = S.current;
    if (txt !== s.clockShown && clockRef.current) { s.clockShown = txt; clockRef.current.textContent = txt; }
  };
  const showEnergy = () => {
    const s = S.current;
    const ei = Math.floor(s.energy);
    if (ei !== s.energyShown) { s.energyShown = ei; setEnergy(ei); }
    const f = s.energy / E_MAX;
    if (Math.abs(f - s.fillShown) > 0.004 && fillRef.current) { s.fillShown = f; fillRef.current.style.transform = `scaleX(${f.toFixed(3)})`; }
  };

  const tossNow = () => {
    const s = S.current;
    setToss(true);
    clearTimeout(s.tossTimer);
    s.tossTimer = setTimeout(() => setToss(false), 900);
  };

  const finish = () => {
    const s = S.current;
    if (s.finished) return;
    s.finished = true;
    const score = Math.round(s.meter);
    onFinishRef.current?.({ score, shiny: score >= 75, learned: buildLearned(s) });
  };

  const end = () => {
    const s = S.current;
    if (s.ended) return;
    s.ended = true;
    setEnded(true);
    setNightVar(1);
    setClock(clockText(START_HOUR + WAVES));
    setLive(`Lights out at ${clockText(START_HOUR + WAVES)}. Sleep meter ${Math.round(s.meter)}%.`);
    sfx.whoosh();
    s.timers.push(setTimeout(finish, 1500));
  };

  const nextWave = () => {
    const s = S.current;
    if (s.ended || s.wave >= WAVES - 1) return;
    s.wave += 1;
    s.t = 0;
    s.qi = 0;
    s.queue = makeQueue(s.wave, s);
    s.waiting = false;
    if (relaxed) s.energy = E_MAX;
    setWaiting(false);
    setWave(s.wave);
    showEnergy();
    const names = [...new Set(s.queue.map((q) => THREATS[q.type].name))].join(", ");
    setLive(`${hourLabel(START_HOUR + s.wave)}. Wave ${s.wave + 1} of ${WAVES}: ${names}.`);
    sfx.whoosh();
    start();
  };

  const kill = (th) => {
    const s = S.current;
    const T = THREATS[th.type];
    th.gone = true;
    s.stopped[th.type] += 1;
    const c = centre(s.els.get(th.id));
    if (c) {
      if (!s.reduced) burst(c.x, c.y, { n: 22, colors: [T.color, "#ffe08a", "#fbf7ee", DEF[T.counter].color], spread: 0.9 });
      pop(c.x, c.y - 30, "Stopped!", "#1f3d2e");
    }
    sfx.good();
    setLive(`${T.name} stopped in lane ${th.lane + 1}.`);
  };

  const reach = (th) => {
    const s = S.current;
    const T = THREATS[th.type];
    th.gone = true;
    const before = s.meter;
    s.meter = Math.max(0, s.meter - T.hit);
    const lost = Math.round(before - s.meter);
    s.lost[th.type] += lost;
    s.hits[th.type] += 1;
    setMeter(Math.round(s.meter));
    const c = centre(sleeperRef.current);
    if (c) pop(c.x, c.y - 20, `−${lost}% sleep`, "#7a2e1a");
    sfx.bad();
    if (!s.reduced) tossNow();
    setLive(`${T.name} reached the bed in lane ${th.lane + 1}. Sleep meter ${Math.round(s.meter)}%. Tap it next time to see its match.`);
  };

  const step = (dt) => {
    const s = S.current;
    s.clock += dt;
    s.energy = Math.min(E_MAX, s.energy + dt * s.regen);
    showEnergy();
    if (!s.waiting) s.t += dt;

    // warnings, then spawns
    let changed = false;
    for (let i = s.qi; i < s.queue.length; i++) {
      const q = s.queue[i];
      if (!q.warned && q.at - WARN_T <= s.t) { q.warned = true; changed = true; }
    }
    let spawned = false;
    while (s.qi < s.queue.length && s.queue[s.qi].at <= s.t) {
      const q = s.queue[s.qi];
      const max = Math.round(THREATS[q.type].hp * (1 + HP_STEP * s.wave));
      s.threats.push({ id: q.id, type: q.type, lane: q.lane, d: 0, hp: max, max, spark: 0, hpShown: 1, hurt: false });
      s.total += 1;
      s.qi += 1;
      spawned = true;
      sfx.tap();
    }
    if (changed || spawned) listWarns();
    if (spawned) listThreats();

    // walk, fight, arrive
    let removed = false;
    for (const th of s.threats) {
      const T = THREATS[th.type];
      const row = ROWS - 1 - Math.floor(th.d);
      const def = row >= 0 && row < ROWS ? s.defs[`${th.lane}-${row}`] : null;
      let hurt = false;
      if (def) {
        const match = T.counter === def.id;
        th.hp -= (match ? MATCH_DPS : MISS_DPS) * dt;
        hurt = match;
        if (match && !s.reduced && s.clock - th.spark > 0.35) {
          th.spark = s.clock;
          const c = centre(s.els.get(th.id));
          if (c) burst(c.x, c.y, { n: 6, colors: [DEF[def.id].color, "#fff3c4"], spread: 0.45 });
        }
      }
      th.d += T.speed * (s.calm[th.lane] ? CALM_SLOW : 1) * dt;
      if (th.hp <= 0) { kill(th); removed = true; continue; }
      if (th.d >= ROWS) { reach(th); removed = true; continue; }
      const el = s.els.get(th.id);
      if (el) {
        posEl(th, el);
        const f = Math.max(0, th.hp / th.max);
        if (Math.abs(f - th.hpShown) > 0.01) { th.hpShown = f; el.style.setProperty("--hp", f.toFixed(2)); }
        if (hurt !== th.hurt) { th.hurt = hurt; el.classList.toggle("is-hurt", hurt); }
      }
    }
    if (removed) { s.threats = s.threats.filter((t) => !t.gone); listThreats(); }

    // waves
    const spawnedAll = s.qi >= s.queue.length;
    const clear = s.threats.length === 0;
    if (relaxed) {
      if (!s.waiting && spawnedAll && clear) {
        if (s.wave >= WAVES - 1) end();
        else {
          s.waiting = true;
          setWaiting(true);
          setLive(`Wave ${s.wave + 1} cleared. Take your time, then press Next wave.`);
        }
      }
    } else if (s.t >= WAVE_T && spawnedAll) {
      if (s.wave < WAVES - 1) nextWave();
      else if (clear) end();
    }

    if (!s.ended) {
      const h = s.waiting ? START_HOUR + s.wave + 1 : Math.min(START_HOUR + WAVES - 0.02, START_HOUR + s.wave + Math.min(s.t / WAVE_T, 1));
      setNightVar((h - START_HOUR) / WAVES);
      setClock(clockText(h));
    }
  };
  const stepRef = useRef(step);
  stepRef.current = step;

  const frameRef = useRef(null);
  frameRef.current = (now) => {
    const s = S.current;
    s.raf = 0;
    if (s.paused || s.hidden || s.ended) return;
    const dt = s.last ? Math.min(0.1, (now - s.last) / 1000) : 0;
    s.last = now;
    stepRef.current(dt);
    // idle between relaxed waves: nothing moves, so let the loop sleep until Next wave
    if (s.waiting && s.threats.length === 0) return;
    if (!s.ended) s.raf = requestAnimationFrame((t) => frameRef.current(t));
  };
  function start() {
    const s = S.current;
    if (s.raf || s.paused || s.hidden || s.ended) return;
    s.last = 0;
    s.raf = requestAnimationFrame((t) => frameRef.current(t));
  }

  // mount: measure the floor, run the loop, pause when the tab is hidden
  useEffect(() => {
    const s = S.current;
    const el = floorRef.current;
    const measure = () => {
      if (!el) return;
      s.fw = el.offsetWidth || s.fw;
      s.fh = el.offsetHeight || s.fh;
      s.rowH = s.fh / (ROWS + BED_ROWS);
      s.bedH = s.rowH * BED_ROWS;
      for (const th of s.threats) { const e = s.els.get(th.id); if (e) posEl(th, e); }
    };
    measure();
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(measure) : null;
    ro?.observe(el);
    const vis = () => {
      s.hidden = document.hidden;
      if (s.hidden) { cancelAnimationFrame(s.raf); s.raf = 0; } else start();
    };
    document.addEventListener("visibilitychange", vis);
    s.hidden = document.hidden;
    setNightVar(0);
    start();
    return () => {
      ro?.disconnect();
      document.removeEventListener("visibilitychange", vis);
      cancelAnimationFrame(s.raf);
      s.raf = 0;
      clearTimeout(s.tossTimer);
      s.timers.forEach(clearTimeout);
      s.timers = [];
      if (s.ended && !s.finished) finish();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const say = (msg) => setLive(msg);

  const choose = (id) => {
    setSel(id);
    sfx.tap();
    const D = DEF[id];
    say(`${D.name} selected (${D.cost} energy). It stops ${THREATS[COUNTERED_BY[id]].name.toLowerCase()}${id === "winddown" ? " and slows everything in its lane" : ""}. Now tap a tile.`);
  };

  const place = (lane, row, el) => {
    const s = S.current;
    if (s.ended) return;
    const key = `${lane}-${row}`;
    const cur = s.defs[key];
    if (!sel) {
      if (cur) openCard({ kind: "defence", key: cur.id });
      else say("Pick a habit from the tray first (keys 1 to 4).");
      return;
    }
    const D = DEF[sel];
    if (cur && cur.id === sel) { say(`${D.name} is already on that tile.`); return; }
    if (s.energy < D.cost) {
      sfx.bad();
      say(`${D.name} needs ${D.cost} energy; you have ${Math.floor(s.energy)}. Energy refills as the evening goes on.`);
      return;
    }
    s.energy -= D.cost;
    s.placed += 1;
    s.defs = { ...s.defs, [key]: { id: sel, n: s.placed } };
    s.calm = Array.from({ length: LANES }, (_, l) => Object.entries(s.defs).some(([k, v]) => v.id === "winddown" && k.startsWith(`${l}-`)));
    setDefs(s.defs);
    showEnergy();
    sfx.pop(ROWS - row);
    const c = centre(el || tileEls.current[key]);
    if (c && !s.reduced) burst(c.x, c.y, { n: 14, colors: [D.color, "#fff3c4", "#fbf7ee"], spread: 0.6 });
    say(`${cur ? `Swapped ${DEF[cur.id].name} for` : "Placed"} ${D.name} in lane ${lane + 1}, tile ${ROWS - row} from the door.`);
  };

  const openCard = (c) => {
    const s = S.current;
    returnFocus.current = document.activeElement;
    s.paused = true;
    cancelAnimationFrame(s.raf);
    s.raf = 0;
    const pool = c.kind === "threat" ? THREAT_FACTS[c.key] : DEF_FACTS[c.key];
    s.cardTurn = s.cardTurn || {};
    const turn = s.cardTurn[c.key] || 0;
    s.cardTurn[c.key] = turn + 1;
    const facts = pool.length <= 2 ? pool : [pool[turn % pool.length], pool[(turn + 1) % pool.length]];
    setCard({ ...c, facts });
    sfx.tap();
  };
  const closeCard = () => {
    const s = S.current;
    setCard(null);
    s.paused = false;
    start();
    const r = returnFocus.current;
    if (r && typeof r.focus === "function" && document.contains(r)) r.focus();
  };
  useEffect(() => { if (card) closeRef.current?.focus(); }, [card]);

  const onKey = (e) => {
    if (card) { if (e.key === "Escape") { e.preventDefault(); closeCard(); } return; }
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const i = ["1", "2", "3", "4"].indexOf(e.key);
    if (i >= 0) { e.preventDefault(); choose(DEFS[i].id); return; }
    if (e.key === "Escape") { setSel(null); say("No habit selected. Tap a placed habit to read why it works."); return; }
    if (!boardRef.current?.contains(document.activeElement)) return;
    const mv = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[e.key];
    if (!mv) return;
    e.preventDefault();
    const lane = Math.max(0, Math.min(LANES - 1, cursor.lane + mv[0]));
    const row = Math.max(0, Math.min(ROWS - 1, cursor.row + mv[1]));
    setCursor({ lane, row });
    tileEls.current[`${lane}-${row}`]?.focus();
  };

  const calm = S.current.calm;
  const card_ = card && (card.kind === "threat" ? THREATS[card.key] : DEF[card.key]);
  const meterTone = meter >= 75 ? "is-good" : meter >= 45 ? "is-mid" : "is-low";

  return (
    <section className={`pk-game pk-g-sleep-defense${reduced ? " is-calm" : ""}`} aria-label="Guard the Night: a lane defence game" onKeyDown={onKey}>
      <div className="sd-hud">
        <div className="sd-clock">
          <span className="sd-k">The evening</span>
          <b ref={clockRef}>6:00 pm</b>
          <small>Wave {wave + 1} of {WAVES} · lights-out {hourLabel(START_HOUR + WAVES)}</small>
        </div>
        <div className={`sd-meter ${meterTone}`} role="meter" aria-label="Sleep meter" aria-valuemin={0} aria-valuemax={100} aria-valuenow={meter}>
          <span className="sd-k">Sleep meter</span>
          <span className="sd-bar"><i style={{ transform: `scaleX(${meter / 100})` }} /></span>
          <b>🌙 {meter}%</b>
        </div>
        <div className="sd-energy" aria-label={`Energy ${energy} of ${E_MAX}`}>
          <span className="sd-k">Energy</span>
          <span className="sd-bar is-energy"><i ref={fillRef} /></span>
          <b>⚡ {energy}</b>
        </div>
      </div>

      <p className="sd-live" aria-live="polite">{live}</p>

      <div className="sd-stage">
        <div ref={sceneRef} className={`sd-scene${toss ? " is-shake" : ""}${ended ? " is-out" : ""}`}>
          <div ref={floorRef} className="sd-floor">
            <div className="sd-wall" aria-hidden="true">
              <div className="sd-bulbs">{BULBS.map((i) => <span key={i} style={{ "--i": i }} />)}</div>
              <div className="sd-window">
                <span className="sd-sky is-dusk" />
                <span className="sd-sky is-night" />
                <span className="sd-stars">{STARS.map((st, i) => <i key={i} style={{ left: `${st.x}%`, top: `${st.y}%`, animationDelay: `${st.d}s` }} />)}</span>
                <span className="sd-moon" />
                <span className="sd-sun" />
                <span className="sd-frame" />
              </div>
              <span className="sd-frame-pic" />
            </div>
            <span className="sd-sunbeam" aria-hidden="true" />

            <div className="sd-bedzone" style={{ height: `${BED_PCT}%` }} aria-hidden="true">
              <span className="sd-headboard" />
              <span className="sd-quilt" />
              <span ref={sleeperRef} className={`sd-sleeper${toss ? " is-toss" : ""}`}>
                <img src="/story/char-lemon.webp" alt="" />
                {!toss && <span className="sd-zzz"><i>z</i><i>z</i><i>Z</i></span>}
              </span>
              <span className="sd-blanket" />
            </div>

            {calm.map((on, l) => on && <span key={l} className="sd-calm" aria-hidden="true" style={{ left: `${(l * 100) / LANES}%`, top: `${BED_PCT}%`, width: `${100 / LANES}%` }} />)}

            <div ref={boardRef} className="sd-tiles" style={{ top: `${BED_PCT}%` }} role="group"
              aria-label={`Bedroom floor: ${LANES} lanes of ${ROWS} tiles. Arrow keys move, Enter places the selected habit.`}>
              {Array.from({ length: ROWS }, (_, r) => Array.from({ length: LANES }, (_, l) => {
                const key = `${l}-${r}`;
                const d = defs[key];
                const D = d && DEF[d.id];
                const isCur = cursor.lane === l && cursor.row === r;
                return (
                  <button key={key} type="button" data-lane={l} ref={(el) => { tileEls.current[key] = el; }}
                    className={`sd-tile${(l + r) % 2 ? " is-alt" : ""}${D ? " has-def" : ""}${sel && !D ? " is-ready" : ""}`}
                    style={{ gridColumn: l + 1, gridRow: r + 1 }} tabIndex={isCur ? 0 : -1}
                    onFocus={() => setCursor({ lane: l, row: r })} onClick={(e) => place(l, r, e.currentTarget)}
                    aria-label={`Lane ${l + 1}, tile ${ROWS - r} from the door: ${D ? D.name : "empty"}`}>
                    {D && (
                      <span key={`d${d.n}`} className="sd-def-stand" style={{ "--c": D.color }}>
                        <motion.span className="sd-def-tok" initial={reduced ? false : { scale: 0, y: -46 }} animate={{ scale: 1, y: 0 }}
                          transition={{ type: "spring", stiffness: 520, damping: 12 }}>{D.emoji}</motion.span>
                      </span>
                    )}
                    {D && !reduced && <span key={`r${d.n}`} className="sd-ring" style={{ "--c": D.color }} />}
                  </button>
                );
              }))}
            </div>

            {warns.map((w) => (
              <span key={`w${w.id}`} className="sd-warn" aria-hidden="true" style={{ left: `${((w.lane + 0.5) * 100) / LANES}%`, "--c": THREATS[w.type].color }}>
                <span className="sd-warn-stand">{THREATS[w.type].emoji}</span>
              </span>
            ))}

            {threats.map((th) => {
              const T = THREATS[th.type];
              return (
                <button key={th.id} ref={refFor(th.id)} type="button" tabIndex={-1} className={`sd-threat is-${th.type}`}
                  style={{ "--c": T.color }} onClick={() => openCard({ kind: "threat", key: th.type })}
                  aria-label={`${T.name} in lane ${th.lane + 1}: read why it costs sleep`}>
                  <span className="sd-th-shadow" />
                  <span className="sd-th-stand">
                    <span className="sd-th-hp"><i /></span>
                    <span className="sd-th-body"><span className="sd-th-emoji">{T.emoji}</span></span>
                    <span className="sd-th-feet"><i /><i /></span>
                  </span>
                </button>
              );
            })}
          </div>
          <span className="sd-dim" aria-hidden="true" />
        </div>

        <AnimatePresence>
          {card && card_ && (
            <motion.div key="card" className="sd-card" role="dialog" aria-labelledby="sd-card-t"
              initial={reduced ? false : { opacity: 0, y: 30, scale: 0.94 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 20 }}
              transition={{ type: "spring", stiffness: 380, damping: 26 }}>
              <span className="sd-card-k">{card.kind === "threat" ? "Why it costs sleep" : "Why it works"}</span>
              <h3 id="sd-card-t"><span aria-hidden="true">{card_.emoji}</span> {card_.name}</h3>
              {card.kind === "threat"
                ? <p className="sd-card-match">Its match: <b>{DEF[card_.counter].emoji} {DEF[card_.counter].name}</b> (key {DEF[card_.counter].key}).</p>
                : <p className="sd-card-match">Stops <b>{THREATS[COUNTERED_BY[card.key]].emoji} {THREATS[COUNTERED_BY[card.key]].name}</b>{card.key === "winddown" ? " and slows everything in its lane." : "."}</p>}
              {card.facts.map((f) => (
                <div key={f.id} className="sd-fact">
                  <p>{f.text}</p>
                  <p className="sd-src">Source: <SourceButton className="src-link" src={{ url: f.sourceUrl, title: f.sourceLabel }}>{f.sourceLabel}</SourceButton> · From <Link to={`/articles/${f.articleSlug}`}>{articleTitle(f.articleSlug)}</Link></p>
                </div>
              ))}
              <button ref={closeRef} type="button" className="pk-btn" onClick={closeCard}>Back to the night</button>
              <small className="sd-card-note">The evening waits while you read.</small>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {waiting && !ended && (
        <div className="sd-next">
          <button type="button" className="pk-btn is-big" onClick={nextWave}>Next wave: {hourLabel(START_HOUR + wave + 1)} →</button>
        </div>
      )}

      <div className="sd-tray" role="toolbar" aria-label="Habits (keys 1 to 4)">
        {DEFS.map((D) => (
          <div key={D.id} className="sd-slot">
            <button type="button" className={`sd-def${sel === D.id ? " is-on" : ""}${energy < D.cost ? " is-poor" : ""}`} style={{ "--c": D.color }}
              aria-pressed={sel === D.id} onClick={() => choose(D.id)}>
              <span className="sd-def-key" aria-hidden="true">{D.key}</span>
              <span className="sd-def-icon" aria-hidden="true">{D.emoji}</span>
              <span className="sd-def-txt">
                <b>{D.name}</b>
                <small>{SHORT[D.id]}</small>
              </span>
              <span className="sd-def-cost">⚡{D.cost}</span>
            </button>
            <button type="button" className="sd-info" aria-label={`Why ${D.name} works`} onClick={() => openCard({ kind: "defence", key: D.id })}>?</button>
          </div>
        ))}
      </div>

      <div className="sd-legend">
        <span className="sd-k">Who walks in tonight</span>
        <div className="sd-legend-row">
          {Object.entries(THREATS).map(([k, T]) => (
            <button key={k} type="button" className="sd-legend-btn" style={{ "--c": T.color }} onClick={() => openCard({ kind: "threat", key: k })}>
              <span aria-hidden="true">{T.emoji}</span> {T.name} <span className="sd-legend-arrow" aria-hidden="true">→ {DEF[T.counter].emoji}</span>
              <span className="sd-sr">, matched by {DEF[T.counter].name}</span>
            </button>
          ))}
        </div>
      </div>

      {ended && (
        <div className="sd-endnote" role="status">
          <b>Lights out, {clockText(START_HOUR + WAVES)}. Sleep meter {meter}%.</b>
          {NOTE_GP && <p>{NOTE_GP.text} <SourceButton className="src-link" src={{ url: NOTE_GP.sourceUrl, title: NOTE_GP.sourceLabel }}>{NOTE_GP.sourceLabel}</SourceButton></p>}
          {NOTE_APNOEA && <p>{NOTE_APNOEA.text} <SourceButton className="src-link" src={{ url: NOTE_APNOEA.sourceUrl, title: NOTE_APNOEA.sourceLabel }}>{NOTE_APNOEA.sourceLabel}</SourceButton></p>}
        </div>
      )}

      <p className="sd-sources">
        Facts from the articles{" "}
        {ARTICLES.map((s, i) => <span key={s}>{i ? ", " : ""}<Link to={`/articles/${s}`}>{articleTitle(s)}</Link></span>)}.
        {" "}Sources:{" "}
        {SOURCES.map(([label, url], i) => <span key={label}>{i ? "; " : ""}<SourceButton className="src-link" src={{ url, title: label }}>{label}</SourceButton></span>)}.
        {" "}Energy, damage and the sleep meter are game scoring, not measurements.
      </p>
    </section>
  );
}
