// From Scratch (discovery sim). Grow it, raise it, catch it or buy it at the market; then cook, ferment, freeze and blend
// it into new foods, find the kitchen's secrets, and fill mystery orders by knowing which foods carry which nutrients.
// The play screen: a kitchen-and-yard workspace on the left (order tickets, chunky stations, the worktop where two things
// combine, the beds and the animals) and a searchable shelf on the right (a bottom drawer on phones). Drag and drop,
// tap-to-pick-then-tap-to-place, the keyboard, typed commands and the mic all end in the same reducer actions.
// Engine and every rule: ./scratchEngine.js (spoken/typed commands: ./scratchVoice.js; 3D stations: ./scratch3d/;
// this screen's pieces: ./scratch-ui/). Numbers: USDA SR Legacy per 100 g (the plate builder's table), FoodSafety.gov's
// minimum temperatures, NCHFP's yogurt and sauerkraut methods, Iowa State's days to maturity, NIH ODS reference intakes
// (via the atlas planner), each read from src/play/data. One portion = 100 g. Time races ahead while you wait and slows
// down when something is about to change.
import { Suspense, lazy, useEffect, useMemo, useReducer, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useReducedMotion } from "../../story/motion";
import { burstAt } from "../kit/fx";
import { sfx } from "../kit/sfx";
import { W, useWorld } from "../../ui/world.jsx";
import { canListen, useSpeech } from "../../plate/build/hooks.js";
import Sources, { fromSources } from "../kit/Sources";
import { parseCommand } from "./scratchVoice";
import {
  D, E, RDA, SECRETS, secretName, CATS, TOOL, STATIONS, STN, BOARD, info, inventory, isFood, isTool, shortName, nameOf, cropName, toolName,
  commandCtx, findItem, findPlace, findCrop, combine, windowOf, phaseOf, toolTakes, goodName, goodId, couldGrow, quoteOf, chooseTool, stationOf,
} from "./scratch-ui/data.js";
import { reducer, init, has, BEDS } from "./scratch-ui/state.js";
import { useDrag } from "./scratch-ui/drag.js";
import { fly, wait } from "./scratch-ui/fly.js";
import { Tok, Quote, Card, OrderPanel } from "./scratch-ui/Panels.jsx";
import "./FromScratch.css";

// three.js lives in its own chunk: the stations load after the screen does, with the emoji standing in until then
const load3d = () => import("./scratch3d/Station3D.jsx");
const Station3D = lazy(() => load3d().then((m) => ({ default: m.Station3D || m.default })));
const Garden3D = lazy(() => load3d().then((m) => ({ default: m.Garden3D || (() => null) })));

const { ORDERS, DAY } = E;
const FARM = E.SOURCES;
const HEATS = [["low", "Low"], ["med", "Medium"], ["high", "High"]];
const LEVEL = { low: "low", medium: "med", med: "med", high: "high", up: "up", down: "down" };
const cssId = (id) => String(id).replace(/["\\]/g, "\\$&");
const ownedTools = (s, stationId) => (STN[stationId]?.tools || []).filter((t) => s.owned[t] && t !== "bed");

function useMedia(q) {
  const [m, set] = useState(() => typeof matchMedia !== "undefined" && matchMedia(q).matches);
  useEffect(() => {
    if (typeof matchMedia === "undefined") return undefined;
    const mm = matchMedia(q);
    const f = () => set(mm.matches);
    f();
    mm.addEventListener?.("change", f);
    return () => mm.removeEventListener?.("change", f);
  }, [q]);
  return m;
}

/** one tool right now: phase, progress, the outcome it would give, the timing window, the thermometer, shelf jobs */
function toolView(s, tool) {
  const x = s.st[tool];
  const T = TOOL[tool];
  const inputs = x.run ? x.run.inputs : x.contents;
  const emojis = Object.entries(inputs).filter(([, n]) => n > 0).flatMap(([id, n]) => Array(Math.min(n, 3)).fill(info(id, s.dishes).e)).slice(0, 6);
  const filled = Object.values(x.contents).some((n) => n > 0);
  if (x.run) {
    const r = D.recipes.find((y) => y.id === x.run.recipe);
    const el = s.now - x.run.at;
    const look = E.resolve(D, r, x.run.times, el, { heat: x.run.heat, inputs: x.run.inputs });
    const win = windowOf(r, el, x.run.heat);
    let temp = null;
    let progress = win?.progress ?? 0;
    if (r.temp) {
      const T0 = Math.round(E.tempAt(el, x.run.heat, r.temp.tau));
      temp = { T: T0, safe: look.safe, q: look.q };
      progress = Math.max(0, Math.min(1, (T0 - 40) / Math.max(1, (look.safe || 160) - 40)));
    }
    return { tool, T, busy: true, el, r, look, win, temp, phase: phaseOf(look), progress, emojis, jobs: [], filled };
  }
  const jobs = T.shelf ? s.shelf.filter((j) => j.tool === tool).map((j) => {
    const r = D.recipes.find((y) => y.id === j.recipe);
    const el = s.now - j.at;
    const look = E.resolve(D, r, j.times, el, { lid: j.lid, saltLate: j.saltLate, inputs: j.inputs });
    return { j, r, el, look, win: windowOf(r, el), phase: phaseOf(look) };
  }) : [];
  if (jobs.length) {
    const best = jobs.find((k) => k.phase === "done") || jobs[0];
    return { tool, T, busy: false, jobs, phase: best.phase, progress: best.win?.progress ?? 0, emojis: emojis.length ? emojis : Object.keys(best.j.inputs).map((id) => info(id, s.dishes).e), look: best.look, filled };
  }
  return { tool, T, busy: false, jobs, phase: "idle", progress: 0, emojis, filled };
}
const RANK = { done: 5, burnt: 4, spoiled: 4, working: 3, idle: 0 };
/** a station shows its liveliest tool */
function stationView(s, stationId, pref) {
  const tools = ownedTools(s, stationId);
  const vs = tools.map((t) => toolView(s, t));
  const score = (v) => (RANK[v.phase] || 0) * 10 + (v.busy || v.jobs.length ? 2 : 0) + (v.filled ? 1 : 0) + (v.tool === pref ? 0.5 : 0);
  const top = vs.slice().sort((a, b) => score(b) - score(a))[0];
  return { station: stationId, tools, views: vs, top, busy: vs.filter((v) => v.busy || v.jobs.length).length };
}

// ---------------------------------------------------------------- the game
export default function FromScratch({ onFinish }) {
  const reduced = useReducedMotion();
  const [world] = useWorld();
  const phone = useMedia("(max-width: 760px)");
  const [s, dispatch] = useReducer(reducer, null, init);
  const [held, setHeld] = useState(null);          // picked up by tap/keyboard: { kind: "item"|"tok", id, uid? }
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("all");
  const [focus, setFocusRaw] = useState({ station: "stove", tool: "pot" });
  const [ticket, setTicket] = useState(null);
  const [drawer, setDrawer] = useState(false);
  const [heard, setHeard] = useState(null);       // { said, lines: [] }
  const [words, setWords] = useState("");         // interim speech
  const done = useRef(false);
  const flashRef = useRef(null);
  const revealRef = useRef(null);
  const boardRef = useRef(null);
  const invRef = useRef(null);
  const inputRef = useRef(null);
  const flyFrom = useRef(null);
  const sRef = useRef(s);
  sRef.current = s;
  const setFocus = (tool) => { const st = stationOf(tool) || tool; setFocusRaw({ station: STN[st] ? st : "stove", tool: TOOL[tool] ? tool : ownedTools(sRef.current, st)[0] }); };

  // the clock: one interval, real seconds -> game minutes at the warp rate
  useEffect(() => {
    let last = performance.now();
    const id = setInterval(() => { const t = performance.now(); dispatch({ type: "tick", dt: Math.min(0.5, (t - last) / 1000) }); last = t; }, 200);
    return () => clearInterval(id);
  }, []);
  // fetch the 3D chunk early
  useEffect(() => { load3d().then((m) => m.preload3D?.()).catch(() => {}); }, []);
  useEffect(() => {
    if (!s.flash) return undefined;
    sfx.win();
    if (flashRef.current && !reduced) burstAt(flashRef.current, { n: 16, colors: ["#e9c84d", "#86a24c", "#fff3c4"] });
    const id = setTimeout(() => dispatch({ type: "unflash" }), 4200);
    return () => clearTimeout(id);
  }, [s.flash, reduced]);
  // a new discovery: the reveal card, a chime and a burst
  useEffect(() => {
    if (!s.reveal) return undefined;
    sfx.good();
    if (revealRef.current && !reduced) burstAt(revealRef.current, { n: 22, colors: ["#e9c84d", "#ff8f78", "#8fd16f", "#fff3c4"] });
    const id = setTimeout(() => dispatch({ type: "unreveal" }), 3600);
    return () => clearTimeout(id);
  }, [s.reveal?.key, reduced]);
  // what came out of a station or bed flies to the shelf
  useEffect(() => {
    const from = flyFrom.current;
    flyFrom.current = null;
    if (!from || !s.last?.gained?.length) return;
    const id = s.last.gained[0];
    const to = invRef.current?.querySelector(`[data-item="${cssId(id)}"]`) || invRef.current;
    fly(from, to, info(id, s.dishes).e, { world, reduced });
  }, [s.last]);
  useEffect(() => {
    const k = (e) => { if (e.key === "Escape") setHeld(null); };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, []);
  // a held token that left the worktop is let go
  useEffect(() => { if (held?.kind === "tok" && !s.board.some((t) => t.uid === held.uid)) setHeld(null); }, [s.board, held]);

  // ---------------------------------------------------------------- one way in for every input
  /** a drop on "station:<id>": a station picks the right tool; a tool id is that tool */
  const toolFor = (where, id) => (TOOL[where] ? where : chooseTool(where, id, sRef.current));
  /** what dropping src on target would do: { kind: ok|new|wait|no, text } */
  const describe = (src, t) => {
    const st = sRef.current;
    const id = src.id;
    const nm = shortName(id, st.dishes);
    const ok = (text) => ({ kind: "ok", text }), no = (text) => ({ kind: "no", text });
    switch (t.kind) {
      case "station": {
        if (isTool(id)) return no("Stack a tool on food on the worktop");
        const tool = toolFor(t.tool, id);
        if (!tool) return no("No tool here yet");
        const tn = toolName(tool), x = st.st[tool];
        if (x.run) return no(`${tn} is busy: take it off first`);
        if (!has(st, id)) return no(`No ${nm.toLowerCase()} left`);
        const c = { ...x.contents, [id]: (x.contents[id] || 0) + 1 };
        const hit = E.findRecipe(D, tool, c);
        if (hit) {
          const gid = goodId(hit.r);
          const later = couldGrow(tool, Object.keys(c), hit) || hit.r.mix ? " (or add more)" : "";
          return gid && !st.known[gid] && !hit.r.mix ? { kind: "new", text: `${tn}: something new${later}` } : ok(`${tn} → ${goodName(hit.r)}${later}`);
        }
        if (toolTakes(tool, id)) return { kind: "wait", text: `${tn}: needs something more` };
        return no(`Nothing happens in the ${tn.toLowerCase()} with ${nm.toLowerCase()}`);
      }
      case "bed": {
        const b = st.beds[t.i];
        if (id.startsWith("seed:")) return b.crop ? no(`Bed ${t.i + 1} is in use`) : ok(`Sow ${cropName(id.slice(5)).toLowerCase()} in bed ${t.i + 1}`);
        if (id === "water") return b.crop ? ok(`Water bed ${t.i + 1}`) : no("Plant something first");
        if (id === "x:compost") return b.crop && !b.compost ? ok(`Compost bed ${t.i + 1}`) : no(b.crop ? "Already composted" : "Plant something first");
        return no("Beds take seeds, water or compost");
      }
      case "tok": {
        if (src.uid === t.uid) return null;
        const o = combine(id, t.id);
        if (!o) return no(`${nm} + ${shortName(t.id, st.dishes)}: nothing`);
        if (o.no) return no(String(o.label).split(/[.:]/)[0]);
        const outs = (o.make || []).map(([k]) => k);
        return outs.some((k) => !st.known[k]) ? { kind: "new", text: `${nm} + ${shortName(t.id, st.dishes)} → something new!` } : ok(`→ ${nameOf(outs[0], st.dishes)}`);
      }
      case "board": return src.kind === "tok" ? ok("Move it") : ok(`${nm} on the worktop`);
      case "inv": return src.kind === "tok" ? ok("Back on the shelf") : null;
      case "order": { const o = ORDERS.find((x) => x.id === t.id); return isFood(id) ? ok(`Into ${o.who}'s basket`) : no("Only food goes in a basket"); }
      default: return null;
    }
  };
  /** do it */
  const act = (src, t) => {
    const id = src.id;
    if (!t) return;
    switch (t.kind) {
      case "station": {
        if (isTool(id)) { dispatch({ type: "say", text: "Tools stack onto food on the worktop; food goes onto stations." }); return; }
        const tool = toolFor(t.tool, id);
        if (!tool) { dispatch({ type: "say", text: "This station has no tool yet." }); return; }
        dispatch({ type: "load", tool, id, uid: src.uid });
        setFocus(tool);
        sfx.pop(1.2);
        break;
      }
      case "bed":
        if (id.startsWith("seed:")) dispatch({ type: "sow", bed: t.i, crop: id.slice(5) });
        else if (id === "water") dispatch({ type: "water", bed: t.i });
        else if (id === "x:compost") dispatch({ type: "compost", bed: t.i });
        else { dispatch({ type: "say", text: "Beds take seeds, water or compost." }); sfx.bad(); return; }
        sfx.pop(1);
        break;
      case "tok": {
        if (src.uid === t.uid) return;
        const tk = s.board.find((x) => x.uid === t.uid);
        dispatch({ type: "combine", a: id, b: t.id, ua: src.uid, ub: t.uid, x: tk?.x, y: tk?.y });
        sfx.whoosh();
        break;
      }
      case "board":
        if (src.kind === "tok") dispatch({ type: "moveTok", uid: src.uid, x: t.x, y: t.y });
        else { dispatch({ type: "place", id, x: t.x, y: t.y }); sfx.tap(); }
        break;
      case "inv": if (src.kind === "tok") dispatch({ type: "dropTok", uid: src.uid }); break;
      case "order": dispatch({ type: "basket", order: t.id, id, d: 1 }); setTicket(t.id); sfx.pop(0.8); break;
      default:
    }
  };
  const { begin, drag, ghostRef } = useDrag({ onDrop: (src, t) => act(src, t), describe });
  const tapTarget = (t) => { if (!held) return false; act(held, t); setHeld(null); return true; };
  const pick = (src) => { sfx.tap(); setHeld((h) => (h && h.id === src.id && h.uid === src.uid ? null : src)); };
  const nextSpot = () => { const n = sRef.current.board.length; return { x: 16 + ((n * 23) % 68), y: 26 + (Math.floor(n / 3) % 3) * 24 }; };

  // ---------------------------------------------------------------- typed and spoken commands
  const fromEl = (id) => invRef.current?.querySelector(`[data-item="${cssId(id)}"]`) || inputRef.current;
  const toEl = (sel) => document.querySelector(sel);
  const stnEl = (tool) => toEl(`[data-drop="station:${tool}"]`) || toEl(`[data-drop="station:${stationOf(tool)}"]`);
  const bedIx = (b) => { if (b == null || b === "") return null; const n = +String(b).replace(/\D/g, ""); return Number.isFinite(n) && n >= 1 && n <= BEDS ? n - 1 : null; };
  /** the tool a command means: a tool id, or a station's busiest / fullest tool */
  const cmdTool = (word, prefer) => {
    const p = findPlace(word);
    const st = sRef.current;
    if (p?.tool) return p.tool;
    const station = p?.station || (word ? null : focus.station);
    if (!station) return word ? null : focus.tool;
    const vs = ownedTools(st, station).map((t) => toolView(st, t));
    const pick1 = prefer === "take" ? vs.find((v) => v.phase === "done") || vs.find((v) => v.busy || v.jobs.length) : vs.find((v) => v.filled) || vs.find((v) => v.busy);
    return pick1?.tool || ownedTools(st, station)[0] || null;
  };
  const exec = async (op) => {
    const st = sRef.current;
    const anim = (from, to, id) => fly(from, to, info(id, st.dishes).e, { world, reduced, ms: 560 });
    const tokOf = (id, not) => st.board.find((t) => t.id === id && t !== not && has(st, id));
    switch (op.op) {
      case "combine": {
        const a = findItem(op.a, st), b = findItem(op.b, st);
        if (!a || !b) return `Couldn't find ${!a ? op.a : op.b}`;
        const miss = [a, b].find((k) => !has(st, k));
        if (miss) { halt.current = true; return `No ${shortName(miss, st.dishes).toLowerCase()} in the pantry yet`; }
        const ta = tokOf(a), tb = tokOf(b, ta);
        await Promise.all([anim(ta ? toEl(`[data-drop="tok:${ta.uid}"]`) : fromEl(a), boardRef.current, a), anim(tb ? toEl(`[data-drop="tok:${tb.uid}"]`) : fromEl(b), boardRef.current, b)]);
        dispatch({ type: "combine", a, b, ua: ta?.uid, ub: tb?.uid, x: ta?.x ?? 50, y: ta?.y ?? 50 });
        sfx.whoosh();
        return `Combined ${shortName(a, st.dishes).toLowerCase()} + ${shortName(b, st.dishes).toLowerCase()}`;
      }
      case "move": {
        const id = findItem(op.item, st);
        if (!id) return `Couldn't find ${op.item} on the shelf`;
        const n = Math.max(1, Math.min(6, +op.n || 1));
        const place = findPlace(op.to);
        const toBed = id.startsWith("seed:") || id === "water" || id === "x:compost" || place?.tool === "bed" || /\bbed\b/i.test(String(op.to || ""));
        if (toBed) {
          const i = bedIx(op.bed ?? op.to) ?? (id.startsWith("seed:") ? st.beds.findIndex((b) => !b.crop) : st.beds.findIndex((b) => b.crop));
          if (i < 0) return id.startsWith("seed:") ? "Every bed is in use" : "Plant something first";
          await anim(fromEl(id), toEl(`[data-drop="bed:${i}"]`), id);
          act({ kind: "item", id }, { kind: "bed", i });
          return `Moved ${shortName(id, st.dishes).toLowerCase()} → bed ${i + 1}`;
        }
        if (!place) return `Couldn't find a station called ${op.to}`;
        if (place.board) {
          for (let k = 0; k < n; k++) { await anim(fromEl(id), boardRef.current, id); dispatch({ type: "place", id, ...nextSpot() }); }
          return `Moved ${shortName(id, st.dishes).toLowerCase()} → worktop`;
        }
        const tool = place.tool || chooseTool(place.station, id, st);
        if (!tool) return "That station has no tool yet";
        if (!st.owned[tool]) { halt.current = true; return `You haven't found a ${toolName(tool).toLowerCase()} yet`; }
        if (st.st[tool].run) { halt.current = true; return `The ${toolName(tool).toLowerCase()} is busy: take it off first`; }
        if (!has(st, id)) { halt.current = true; return `No ${shortName(id, st.dishes).toLowerCase()} left`; }
        for (let k = 0; k < n; k++) {
          const tk = tokOf(id);
          await anim(tk ? toEl(`[data-drop="tok:${tk.uid}"]`) : fromEl(id), stnEl(tool), id);
          dispatch({ type: "load", tool, id, uid: tk?.uid });
        }
        setFocus(tool);
        sfx.pop(1.2);
        return `Moved ${n > 1 ? n + " × " : ""}${shortName(id, st.dishes).toLowerCase()} → ${toolName(tool).toLowerCase()}`;
      }
      case "start": {
        const tool = cmdTool(op.tool, "start");
        if (!tool) return `Couldn't find a station called ${op.tool}`;
        const lvl = LEVEL[String(op.heat || "").toLowerCase()];
        if (lvl) dispatch({ type: "heat", tool, heat: lvl });
        // dropping food in often starts it already
        if (sRef.current.st[tool]?.run) { setFocus(tool); return `The ${toolName(tool).toLowerCase()} is on`; }
        dispatch({ type: "start", tool, minutes: +op.minutes || 0 });
        setFocus(tool);
        sfx.whoosh();
        return `Started the ${toolName(tool).toLowerCase()}${lvl ? ` (heat ${lvl === "med" ? "medium" : lvl})` : ""}${+op.minutes ? ` for ${E.fmtSpan(+op.minutes)}` : ""}`;
      }
      case "take": {
        const tool = cmdTool(op.tool, "take");
        if (!tool) return `Couldn't find a station called ${op.tool}`;
        flyFrom.current = stnEl(tool);
        dispatch({ type: "takeOff", tool });
        sfx.pop(0.9);
        return `Took it off the ${toolName(tool).toLowerCase()}`;
      }
      case "heat": {
        const tool = cmdTool(op.tool, "take");
        const lvl = LEVEL[String(op.level || "").toLowerCase()];
        if (!tool || !TOOL[tool]?.heat || !lvl) return "That station has no heat to change";
        dispatch({ type: "heat", tool, heat: lvl });
        return `${toolName(tool)}: heat ${lvl === "med" ? "medium" : lvl}`;
      }
      case "lid": {
        const tool = cmdTool(op.tool || "jar", "take");
        if (!tool || !TOOL[tool]?.lid) return "Only the jar has a lid";
        dispatch({ type: "lid", tool, lid: op.lid });
        return `${toolName(tool)}: lid ${op.lid === "open" ? "open" : "closed"}`;
      }
      case "wait": { const m = Math.max(1, +op.minutes || 60); dispatch({ type: "skip", min: m }); return `Waited ${E.fmtSpan(m)}`; }
      case "search": setQ(String(op.q || "")); setDrawer(true); return `Searching for “${op.q}”`;
      case "plant": {
        const crop = findCrop(op.crop);
        if (!crop) return `No ${op.crop} seeds on this farm`;
        const i = bedIx(op.bed ?? op.in) ?? st.beds.findIndex((b) => !b.crop);
        if (i < 0) return "Every bed is in use";
        await anim(fromEl("seed:" + crop), toEl(`[data-drop="bed:${i}"]`), "seed:" + crop);
        dispatch({ type: "sow", bed: i, crop });
        return `Planted ${cropName(crop).toLowerCase()} → bed ${i + 1}`;
      }
      case "water": {
        const i = bedIx(op.bed);
        await anim(fromEl("water"), toEl(`[data-drop="bed:${i ?? 0}"]`), "water");
        dispatch({ type: "water", bed: i });
        return i != null ? `Watered bed ${i + 1}` : "Watered the beds";
      }
      case "clear": {
        const tool = op.tool ? cmdTool(op.tool) : null;
        if (tool && TOOL[tool]) { for (const [k, v] of Object.entries(st.st[tool].contents)) for (let j = 0; j < v; j++) dispatch({ type: "unload", tool, id: k }); return `Emptied the ${toolName(tool).toLowerCase()}`; }
        dispatch({ type: "clearBoard" });
        return "Wiped the worktop";
      }
      case "undo": dispatch({ type: "undo" }); return "Undid the last step";
      case "help": return "Try: “boil the rice”, “combine milk with microbes”, “put rice on the stove”, “turn the heat up”, “take it off”, “plant tomato in bed 2”, “water”, “wait 3 hours”, “undo”";
      default: return null;
    }
  };
  /** run a command; false when the words aren't one (then they stay a search) */
  const run = async (text, spoken) => {
    const t = String(text || "").trim();
    if (!t) return false;
    let ops;
    try { ops = parseCommand(t, commandCtx(sRef.current)); } catch { ops = null; }
    const real = (ops || []).filter((o) => o && o.op && o.op !== "unknown");
    if (!real.length || (!spoken && real.every((o) => o.op === "search"))) {
      if (spoken) setHeard({ said: t, lines: ["Didn't catch a command. Say “help” for ideas."] });
      return false;
    }
    const lines = [];
    halt.current = false;
    for (const op of real) {
      if (halt.current) break;
      // a name the parser couldn't match: ask instead of acting
      if (op.guess) {
        const word = String(op.item || op.a || op.b || op.crop || op.q || "").replace(/-/g, " ");
        const best = E.searchItems ? E.searchItems(D, word, { limit: 2 }) : [];
        lines.push(best.length ? `Did you mean ${best.map((b) => `“${b.name.split(",")[0]}”`).join(" or ")}? Say it again with that name.` : `I don't know “${word}” here.`);
        setHeard({ said: t, lines: [...lines] });
        continue;
      }
      const line = await exec(op);
      if (line) { lines.push(line); setHeard({ said: t, lines: [...lines] }); }
      await wait(reduced ? 40 : 140);
    }
    return true;
  };
  const heardUpTo = useRef("");
  const halt = useRef(false);
  const speech = useSpeech((said, final, ended) => {
    const prev = heardUpTo.current;
    const fresh = said.toLowerCase().startsWith(prev.toLowerCase()) ? said.slice(prev.length).trim() : said;
    setWords(final ? "" : fresh);
    if (final && fresh) { heardUpTo.current = said; run(fresh, true); }
    if (ended) { heardUpTo.current = ""; setWords(""); }
  });
  const startListening = () => { heardUpTo.current = ""; setWords(""); setHeard(null); speech.start(); };

  // ---------------------------------------------------------------- the screen
  const day = Math.floor(s.now / DAY) + 1;
  const clock = `${String(Math.floor((s.now % DAY) / 60)).padStart(2, "0")}:${String(Math.floor(s.now % 60)).padStart(2, "0")}`;
  const nSecrets = Object.keys(s.secrets).length;
  const finish = () => {
    if (done.current) return;
    done.current = true;
    const found = Object.keys(s.secrets).map(secretName);
    const learned = [
      s.served.length ? `You filled ${s.served.length} mystery order${s.served.length > 1 ? "s" : ""} from food you grew, raised, caught or cooked.` : null,
      found.length ? `Kitchen secrets you found: ${found.slice(0, 4).join("; ")}.` : null,
      `FoodSafety.gov's chart: “${D.quote("fsgov-temps", "ground")}” (°F) for ground meat, and “${D.quote("fsgov-temps", "poultry").split(" — ").pop()}” for poultry.`,
    ].filter(Boolean);
    onFinish({ score: s.served.length, shiny: s.served.length >= 3 && nSecrets >= 2, learned });
  };
  const stations = useMemo(() => STATIONS.filter((x) => ownedTools(s, x.id).length).map((x) => stationView(s, x.id, focus.tool)), [s.st, s.shelf, s.now, s.owned, s.dishes, focus.tool]);
  const items = useMemo(() => inventory(s.pantry, s.dishes, s.owned), [s.pantry, s.dishes, s.owned]);
  const needle = q.trim().toLowerCase();
  const shown = items.filter((x) => (needle ? (x.name.toLowerCase().includes(needle) || (x.aka || []).some((a) => a.includes(needle))) : cat === "all" || x.cat === cat));
  const cats = CATS.filter(([c]) => c === "all" || items.some((x) => x.cat === c));
  const tgt = drag?.target;
  const isT = (k, v) => tgt && tgt.kind === k && (v == null || tgt.tool === v || tgt.i === v || tgt.uid === v || tgt.id === v);
  const heldName = held ? shortName(held.id, s.dishes) : "";
  const size3d = phone ? 60 : 84;
  const focusTool = ownedTools(s, focus.station).includes(focus.tool) ? focus.tool : ownedTools(s, focus.station)[0];
  const allSecrets = [...new Set([...Object.keys(SECRETS), ...Object.keys(s.secrets)])];

  return (
    <section className={"pk-game pk-g-from-scratch" + (held ? " is-holding" : "") + (drag ? " is-dragging" : "")} aria-label="From Scratch">
      <div className="pk-hud fs-hud" data-group="hud">
        <span className="pk-chip">Day <b>{day}</b> {clock}</span>
        <span className="pk-chip fs-warp" title="Game time per real second">{s.rate > 0 ? <>1 s = <b>{E.fmtSpan(s.rate)}</b></> : "Time rests"}</span>
        <span className="pk-chip">Secrets <b>{nSecrets}</b></span>
        <span className="pk-chip">Orders <b>{s.served.length}/{ORDERS.length}</b></span>
        <span className="fs-hud-r">
          <button type="button" className="pk-btn is-ghost fs-hudbtn" onClick={() => dispatch({ type: "skip", min: DAY })}>Let a day pass</button>
          <button type="button" className="pk-btn is-ghost fs-hudbtn" onClick={() => dispatch({ type: "undo" })} disabled={!s.past.length}>Undo</button>
          <button type="button" className="pk-btn is-ghost fs-hudbtn" onClick={finish}>Close the kitchen</button>
        </span>
      </div>

      {s.flash && <p className="fs-flash" ref={flashRef} role="status"><span aria-hidden="true">✨</span> Secret found: <b>{secretName(s.flash)}</b></p>}
      <p className="fs-say" aria-live="polite">{s.say}</p>

      <div className="fs-play">
        {/* ---------------- the workspace ---------------- */}
        <div className="fs-work">
          <div className="fs-tickets" data-group="tickets" role="group" aria-label="Mystery order tickets">
            {ORDERS.map((o) => {
              const sc = E.scoreOrder(D, o, s.baskets[o.id] || {}, s.dishes);
              const got = sc.rows.filter((r) => r.ok).length;
              const doneO = s.served.includes(o.id);
              return (
                <button key={o.id} type="button" data-drop={"order:" + o.id}
                  className={"fs-ticket" + (ticket === o.id ? " is-open" : "") + (doneO ? " is-done" : "") + (isT("order", o.id) ? " is-hot" : "")}
                  aria-expanded={ticket === o.id} onClick={() => { if (!tapTarget({ kind: "order", id: o.id })) setTicket((t) => (t === o.id ? null : o.id)); }}
                  aria-label={`${o.who}: ${o.title}. ${doneO ? "Served." : `${got} of ${sc.rows.length} targets met, ${sc.portions} portions in the basket.`}${held ? ` Put ${heldName} in the basket.` : ""}`}>
                  <span className="fs-ticket-e" aria-hidden="true">{o.e}</span>
                  <span className="fs-ticket-n">{o.who}{doneO ? " ✓" : ""}</span>
                  <span className="fs-ticket-dots" aria-hidden="true">{sc.rows.map((r) => <i key={r.n} className={r.ok ? "is-ok" : ""} />)}</span>
                </button>
              );
            })}
          </div>
          {ticket && <OrderPanel s={s} o={ORDERS.find((x) => x.id === ticket)} dispatch={dispatch} onClose={() => setTicket(null)} />}

          <div className="fs-kitchen" data-group="counter">
            <h3 className="fs-h">Kitchen <small>drop food on a station to cook it; stack two things on the worktop to combine them</small></h3>
            <div className="fs-surface">
              <div className="fs-rack" role="group" aria-label="Stations">
                {stations.map((sv) => {
                  const v = sv.top;
                  const sid = sv.station;
                  const ready = v.phase === "done" && (v.busy || v.jobs.length > 0);
                  const tn = toolName(v.tool);
                  const status = v.busy ? `${tn}: ${v.look.label}` : v.jobs.length ? `${tn}: ${v.look.label}` : v.filled
                    ? `${tn}: ${Object.keys(s.st[v.tool].contents).filter((k) => s.st[v.tool].contents[k] > 0).map((k) => shortName(k, s.dishes)).join(" + ")}`
                    : `${sv.tools.length} tool${sv.tools.length > 1 ? "s" : ""}`;
                  return (
                    <div key={sid} className={"fs-stn is-" + v.phase + (focus.station === sid ? " is-focus" : "") + (isT("station", sid) ? " is-hot" : "")} data-drop={"station:" + sid}>
                      <button type="button" className="fs-stn-b" aria-pressed={focus.station === sid}
                        onClick={() => { if (!tapTarget({ kind: "station", tool: sid })) setFocusRaw({ station: sid, tool: v.tool }); }}
                        aria-label={`${STN[sid].name}: ${status}${ready ? ", ready" : ""}.${held ? ` Put ${heldName} on it.` : " Show its tools."}`}>
                        <span className="fs-stn-art">
                          <Suspense fallback={<span className="fs-stn-e" aria-hidden="true" style={{ width: size3d, height: size3d }}>{TOOL[v.tool].e}</span>}>
                            <Station3D tool={v.tool} contents={v.emojis} phase={v.phase} heat={TOOL[v.tool].heat ? (v.busy ? s.st[v.tool].run.heat : s.st[v.tool].heat) : null} progress={v.progress} size={size3d} />
                          </Suspense>
                          {ready && <span className="fs-stn-ready" aria-hidden="true">Ready</span>}
                          {sv.busy > 1 && <span className="fs-stn-count" aria-hidden="true">{sv.busy}</span>}
                        </span>
                        <span className="fs-stn-n">{STN[sid].name}</span>
                        <span className="fs-stn-st">{status}</span>
                        {(v.busy || v.jobs.length > 0) && <span className="fs-bar fs-stn-bar" aria-hidden="true"><i style={{ width: `${Math.round(v.progress * 100)}%` }} /></span>}
                      </button>
                      {v.busy && (
                        <button type="button" className={"fs-stn-take" + (ready ? " is-ready" : "")} onClick={(e) => { flyFrom.current = e.currentTarget; sfx.pop(0.9); dispatch({ type: "takeOff", tool: v.tool }); }}
                          aria-label={`Take it off the ${tn.toLowerCase()}`}>
                          Take off
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
              <div className={"fs-board" + (isT("board") ? " is-hot" : "")} data-drop="board" ref={boardRef} role="group" aria-label="Worktop"
                onClick={(e) => { if (e.target !== e.currentTarget || !held) return; const r = e.currentTarget.getBoundingClientRect(); tapTarget({ kind: "board", x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 }); }}>
                <span className="fs-board-l" aria-hidden="true">Worktop</span>
                {s.board.map((t) => {
                  const left = has(s, t.id);
                  const isHeld = held?.kind === "tok" && held.uid === t.uid;
                  return (
                    <button key={t.uid} type="button" className={"fs-btok" + (left ? "" : " is-empty") + (isHeld ? " is-held" : "") + (isT("tok", t.uid) ? " is-hot" : "")}
                      data-drop={"tok:" + t.uid} data-item={t.id} style={{ left: t.x + "%", top: t.y + "%" }}
                      onPointerDown={(e) => begin(e, { kind: "tok", uid: t.uid, id: t.id })}
                      onClick={() => { if (held && !(held.kind === "tok" && held.uid === t.uid)) tapTarget({ kind: "tok", uid: t.uid, id: t.id }); else pick({ kind: "tok", uid: t.uid, id: t.id }); }}
                      aria-pressed={isHeld} aria-label={`${nameOf(t.id, s.dishes)} on the worktop${left ? "" : ", none left in the pantry"}.${held && !isHeld ? ` Combine with ${heldName}.` : " Pick it up."}`}>
                      <Tok id={t.id} dishes={s.dishes} size={phone ? 44 : 52} />
                      <span className="fs-btok-n">{shortName(t.id, s.dishes)}</span>
                    </button>
                  );
                })}
                {!s.board.length && <p className="fs-board-empty" aria-hidden="true"><W real="Drop things here. Stack one on another to combine them: water on heat, milk on microbes…" cozy="Drop stuff here, then stack two to see what happens!" /></p>}
                {held && <span className="fs-board-tap" aria-hidden="true">Tap here to put {heldName} down</span>}
                {s.board.length > 0 && <button type="button" className="fs-board-clear" onClick={(e) => { e.stopPropagation(); dispatch({ type: "clearBoard" }); }}>Wipe</button>}
                {s.reveal && (
                  <div className="fs-reveal" ref={revealRef} role="status" onClick={(e) => { e.stopPropagation(); dispatch({ type: "unreveal" }); }}>
                    <span className="fs-reveal-rays" aria-hidden="true" />
                    <span className="fs-reveal-k"><W real="New discovery" cozy="New discovery!" /></span>
                    <span className="fs-reveal-row">
                      {s.reveal.ids.slice(0, 3).map((id) => <span key={id} className="fs-reveal-i"><Tok id={id} dishes={s.dishes} size={phone ? 60 : 76} /><b>{nameOf(id, s.dishes)}</b></span>)}
                    </span>
                    {s.reveal.label && <small className="fs-reveal-q">{String(s.reveal.label)}</small>}
                    {quoteOf(s.reveal.q) && <small className="fs-reveal-q">{quoteOf(s.reveal.q)}</small>}
                  </div>
                )}
              </div>
            </div>
            <StationPanel s={s} station={focus.station} tool={focusTool} setTool={(t) => setFocusRaw({ station: focus.station, tool: t })} dispatch={dispatch} flyFrom={flyFrom} isT={isT} tapTarget={tapTarget} />
          </div>

          <div className="fs-yard" data-group="yard">
            <h3 className="fs-h">Yard <small>beds, animals and the boat</small></h3>
            <div className="fs-beds" role="group" aria-label="Four beds">
              {s.beds.map((b, i) => {
                const t = b.crop ? E.bedState(D, b, s.now) : null;
                const label = b.crop ? `Bed ${i + 1}: ${cropName(b.crop)}, ${t.ready ? "ready to harvest" : t.dry ? "dry soil, not growing" : `${Math.round(t.pct * 100)}% grown`}${b.compost ? ", composted" : ""}` : `Bed ${i + 1}: empty`;
                return (
                  <div key={i} className={"fs-bed" + (t?.ready ? " is-ready" : "") + (t?.dry && !t.ready ? " is-dry" : "") + (isT("bed", i) ? " is-hot" : "")} data-drop={"bed:" + i}>
                    <button type="button" className="fs-bed-b" onClick={(e) => {
                      if (tapTarget({ kind: "bed", i })) return;
                      if (t?.ready) { flyFrom.current = e.currentTarget; sfx.good(); if (!reduced) burstAt(e.currentTarget, { n: 10, colors: ["#86a24c", "#e9c84d"] }); dispatch({ type: "harvest", bed: i }); }
                      else dispatch({ type: "say", text: b.crop ? `Bed ${i + 1}: ${cropName(b.crop).toLowerCase()}, ${E.fmtSpan(t.need - b.grown)} to go. Real life: Iowa State lists “${D.quote("isu-harvest", t.crop.q)}” days to maturity.` : `Bed ${i + 1} is empty. Drag seeds onto it (the market sells seed packets).` });
                    }} aria-label={label + (held ? `. Use ${heldName} here.` : t?.ready ? ". Harvest." : "")}>
                      <Suspense fallback={<span className="fs-bed-e" aria-hidden="true">{b.crop ? (t.ready ? info(t.crop.gives).e : "🌱") : "🟫"}</span>}>
                        <Garden3D crop={b.crop} stage={t?.pct || 0} watered={!!b.crop && !t.dry} compost={b.compost} size={phone ? 64 : 76} />
                      </Suspense>
                      <span className="fs-bed-n">{b.crop ? cropName(b.crop) : `Bed ${i + 1}`}</span>
                      <span className="fs-bed-st">{b.crop ? (t.ready ? "Ready" : t.dry ? "Thirsty" : `${E.fmtSpan(t.need - b.grown)} to go`) : "Empty"}</span>
                      {b.crop && <span className="fs-bar" aria-hidden="true"><i style={{ width: `${Math.round(t.pct * 100)}%` }} /></span>}
                    </button>
                    {b.crop && !t.ready && <button type="button" className="fs-mini" onClick={() => { sfx.pop(1); dispatch({ type: "water", bed: i }); }} aria-label={`Water bed ${i + 1}`}>💧</button>}
                  </div>
                );
              })}
            </div>
            <div className="fs-animals">
              {FARM.filter((src) => s.farm[src.id]).map((src) => {
                const f = s.farm[src.id];
                const fishing = src.id === "boat" && !f.stock && f.out == null;
                return (
                  <button key={src.id} type="button" className="fs-animal" disabled={!fishing && !f.stock}
                    onClick={(e) => { if (fishing) { dispatch({ type: "fish" }); return; } flyFrom.current = e.currentTarget; sfx.pop(1.2); dispatch({ type: "collect", src: src.id }); }}
                    aria-label={fishing ? "Send the boat out fishing" : `${src.name}: ${f.stock} ready. Collect ${shortName(src.gives).toLowerCase()}.`}>
                    <span className="fs-animal-e" aria-hidden="true">{src.e}</span>
                    <span className="fs-animal-t">{src.name}<small>{fishing ? "Go fishing" : src.id === "boat" && f.out != null ? "Out at sea" : `${f.stock} ready`}</small></span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* ---------------- the shelf (inventory) ---------------- */}
        <aside className={"fs-inv" + (drawer ? " is-open" : "") + (isT("inv") ? " is-hot" : "")} data-drop="inv" ref={invRef} data-group="inv" aria-label="Shelf">
          <form className="fs-cmd" role="search" onSubmit={async (e) => {
            e.preventDefault();
            const t = q;
            if (await run(t, false)) setQ("");
            else if (shown.length === 1) pick({ kind: "item", id: shown[0].id });
            else if (t.trim()) setHeard({ said: t, lines: [shown.length ? `${shown.length} things match. Pick one, or type a command like “boil the rice”.` : "Nothing on the shelf by that name, and not a command I know. Try “help”."] });
          }}>
            <label className="pk-sr" htmlFor="fs-q">Search the shelf, or type a command</label>
            <input id="fs-q" ref={inputRef} className="fs-q" type="text" autoComplete="off" enterKeyHint="go" value={q} onChange={(e) => setQ(e.target.value)}
              onFocus={() => phone && setDrawer(true)} placeholder={speech.on ? "Listening…" : "Search, or “boil the rice”"} readOnly={speech.on} />
            {canListen && (
              <button type="button" className={"fs-mic" + (speech.on ? " is-on" : "")} onClick={speech.on ? speech.stop : startListening} aria-pressed={speech.on} aria-label={speech.on ? "Stop listening" : "Say a command"}>
                <span className="fs-mic-wave" aria-hidden="true" />
                <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3Zm-6 9a6 6 0 0 0 12 0M12 18v3" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
              </button>
            )}
            {phone && <button type="button" className="fs-drawer-t" onClick={() => setDrawer((d) => !d)} aria-expanded={drawer} aria-label={drawer ? "Show less of the shelf" : "Show the whole shelf"}>{drawer ? "▾" : "▴"}</button>}
          </form>
          {(heard || words) && (
            <p className="fs-heard" aria-live="polite">
              {words ? <span className="fs-heard-w">“{words}”</span> : <><span className="fs-heard-s">“{heard.said}”</span> {heard.lines.map((l, i) => <span key={i} className="fs-heard-l">{l}</span>)}</>}
            </p>
          )}
          {(!phone || drawer) && (
            <div className="fs-cats" role="group" aria-label="Kinds of things">
              {cats.map(([c, l]) => <button key={c} type="button" className={"fs-cat" + (cat === c && !needle ? " is-on" : "")} aria-pressed={cat === c && !needle} onClick={() => { setCat(c); setQ(""); }}>{l}</button>)}
            </div>
          )}
          <ul className="fs-items" aria-label={needle ? `Shelf items matching ${q}` : "Shelf items"}>
            {shown.map((x) => {
              const isHeld = held?.kind === "item" && held.id === x.id;
              return (
                <li key={x.id}>
                  <button type="button" className={"fs-item" + (isHeld ? " is-held" : "")} data-item={x.id} data-pan={phone && !drawer ? "x" : "y"}
                    onPointerDown={(e) => begin(e, { kind: "item", id: x.id })}
                    onClick={() => pick({ kind: "item", id: x.id })}
                    onDoubleClick={() => { if (x.id.startsWith("seed:")) return; setHeld(null); dispatch({ type: "place", id: x.id, ...nextSpot() }); }}
                    aria-pressed={isHeld} aria-label={`${x.name}${x.n === Infinity ? "" : `, ${x.n} in the pantry`}. ${isHeld ? "Held: now pick where it goes." : "Pick up."}`}>
                    <Tok id={x.id} dishes={s.dishes} size={phone ? 38 : 40} />
                    <span className="fs-item-n">{x.name.split(",")[0]}</span>
                    <b className="fs-item-c">{x.n === Infinity ? "∞" : x.n}</b>
                  </button>
                </li>
              );
            })}
            {!shown.length && <li className="fs-hint fs-items-none">Nothing matches. Press Enter to try it as a command.</li>}
          </ul>
          {held && (
            <div className="fs-held" role="status">
              <p><Tok id={held.id} dishes={s.dishes} size={28} /> <span>Holding <b>{heldName}</b>: tap a station, a bed, a ticket or something on the worktop.</span></p>
              <div className="fs-row">
                {held.kind === "item" && !held.id.startsWith("seed:") && <button type="button" className="pk-tile" onClick={() => { dispatch({ type: "place", id: held.id, ...nextSpot() }); setHeld(null); }}>On the worktop</button>}
                {held.kind === "tok" && <button type="button" className="pk-tile" onClick={() => { dispatch({ type: "dropTok", uid: held.uid }); setHeld(null); }}>Off the worktop</button>}
                <button type="button" className="pk-tile" onClick={() => setHeld(null)}>Let go</button>
              </div>
              {(!phone || drawer) && <details className="fs-held-card"><summary>Its numbers</summary><Card id={held.id} dishes={s.dishes} /></details>}
            </div>
          )}
        </aside>
      </div>

      <details className="fs-fold">
        <summary>Kitchen secrets · {nSecrets} of {allSecrets.length}</summary>
        <ul className="fs-secrets">
          {allSecrets.map((k) => <li key={k} className={s.secrets[k] ? "is-got" : ""}>{s.secrets[k] ? secretName(k) : "???"}</li>)}
        </ul>
      </details>
      <details className="fs-fold">
        <summary>How to play</summary>
        <ul className="fs-how">
          <li>Drag from the shelf: onto a station to cook (it picks the right tool: rice on the stove goes in the pot), onto the worktop to set it down, onto a bed to sow or water, onto a ticket to fill an order.</li>
          <li>On the worktop, drop one thing on another to combine them. Elements (water, heat, cold, air, microbes…) and tools never run out.</li>
          <li>No dragging? Tap (or press Enter on) a thing to pick it up, then tap where it goes. Escape lets go. Double-tap puts it on the worktop.</li>
          <li>Type or say commands: “boil the rice”, “combine milk with microbes”, “turn the heat up”, “take it off”, “plant tomato in bed 2”, “wait 3 hours”, “undo”.</li>
          <li>Stations show a timing bar: take things off in the green part. Shelf tools (warm spot, jar, freezer, fridge…) wait on their own while time speeds up.</li>
        </ul>
      </details>

      <Sources items={[
        { label: `${D.source.name}: every nutrient number, per 100 g`, url: D.source.url },
        fromSources("fsgov-temps", ["steaks", "ground", "poultry", "fish", "eggs"]),
        fromSources("nchfp-yogurt", ["made", "acid", "heat-why", "heat", "cool", "incubate", "overset", "too-hot"]),
        fromSources("nchfp-kraut", ["salt", "time", "cold"]),
        fromSources("ferment-slides", ["vinegar", "air", "factors", "weeks", "lab", "brine", "bubbles"]),
        fromSources("bakeinfo-yeast", ["partial", "rise", "dies"]),
        fromSources("ifst-gluten", ["water", "kneading"]),
        fromSources("isu-harvest", ["tomato", "potato", "cabbage", "footnotes"]),
        ...RDA.refs.map((r) => ({ label: `${r.title} (${r.publisher}): reference intakes for the orders`, url: r.url })),
      ]} intro="One portion is 100 g. Game rules (how fast hens lay, how long a pan takes, the thermometer's curve, compost doubling a harvest) are pacing, not facts; the game says “in this game” where it uses one. Alcohol appears only as the step between sugar and vinegar." />

      {createPortal(
        <div ref={ghostRef} className={"fs-ghost" + (drag ? " is-on" : "") + (drag?.preview ? " is-" + drag.preview.kind : "")} data-world={world} aria-hidden="true">
          {drag && <><span className="fs-ghost-e">{info(drag.src.id, s.dishes).e}</span>{drag.preview && <span className="fs-ghost-t">{drag.preview.text}</span>}</>}
        </div>, document.body)}
      {speech.on && createPortal(
        <div className={"fs-listen" + (speech.asking ? " is-asking" : "")} role={speech.asking ? "alertdialog" : "status"} aria-live="polite" data-world={world}>
          {speech.asking ? <>
            <span className="fs-listen-t"><W real="Still there? Say “yes” to keep going or “no” to stop." cozy="Still there? Say “yes” or “no”!" /></span>
            <button type="button" className="rl-btn fs-listen-b" onClick={speech.keep}>Yes</button>
            <button type="button" className="rl-btn is-ghost fs-listen-b" onClick={speech.stop}>Stop</button>
          </> : <>
            <span className="fs-listen-dot" aria-hidden="true" />
            <span className="fs-listen-t"><W real="Listening until you stop" cozy="Listening! Say “that's all” when done" /></span>
            <button type="button" className="rl-btn is-ghost fs-listen-b" onClick={speech.stop}>Stop</button>
          </>}
        </div>, document.body)}
      {speech.error === "blocked" && <p className="fs-hint" role="status">The microphone is blocked for this site. Typing works the same way.</p>}
    </section>
  );
}

// ---------------------------------------------------------------- the focused station: its tools, then one tool's controls
function Window({ win }) {
  if (!win) return null;
  return (
    <div className="fs-win" role="img" aria-label={`Timing: ${win.segs.map((x) => `${String(x.label).replace(/\.$/, "")} from ${E.fmtSpan(x.from)}`).join("; ")}. Now at ${E.fmtSpan(win.el)}.`}>
      <span className="fs-win-bar">
        {win.segs.map((x, i) => <span key={i} className={"fs-win-s is-" + x.kind} style={{ width: `${Math.max(0, ((x.to - x.from) / win.end) * 100)}%` }} title={x.label} />)}
        <em className="fs-win-m" style={{ left: `${win.mark * 100}%` }} />
      </span>
      <small className="fs-win-k"><i className="is-raw" /> not yet <i className="is-good" /> good <i className="is-bad" /> too far</small>
    </div>
  );
}
function StationPanel({ s, station, tool, setTool, dispatch, flyFrom, isT, tapTarget }) {
  const tools = ownedTools(s, station);
  if (!tool || !STN[station]) return null;
  return (
    <div className="fs-detail" role="region" aria-label={`${STN[station].name}: its tools`}>
      {tools.length > 1 && (
        <div className="fs-tools" role="group" aria-label={`Tools on the ${STN[station].name.toLowerCase()}`}>
          {tools.map((t) => {
            const v = toolView(s, t);
            const dot = v.busy || v.jobs.length ? v.phase : v.filled ? "filled" : "";
            return (
              <button key={t} type="button" data-drop={"station:" + t} className={"fs-toolbtn" + (t === tool ? " is-sel" : "") + (isT("station", t) ? " is-hot" : "")}
                aria-pressed={t === tool} onClick={() => { if (!tapTarget({ kind: "station", tool: t })) setTool(t); }}>
                <span aria-hidden="true">{TOOL[t].e}</span>{toolName(t)}{dot && <i className={"fs-tooldot is-" + dot} aria-label={` (${dot === "filled" ? "has food in it" : dot === "done" ? "ready" : dot})`} />}
              </button>
            );
          })}
        </div>
      )}
      <ToolDetail s={s} v={toolView(s, tool)} dispatch={dispatch} flyFrom={flyFrom} />
    </div>
  );
}
function ToolDetail({ s, v, dispatch, flyFrom }) {
  const { T, tool } = v;
  const x = s.st[tool];
  const contents = Object.entries(x.contents).filter(([, n]) => n > 0);
  const hit = contents.length ? E.findRecipe(D, tool, x.contents) : null;
  const heat = x.run ? x.run.heat : x.heat;
  const real = v.busy && E.realTime ? E.realTime(D, v.r) : null;
  const tn = toolName(tool);
  const heatSeg = T.heat && (
    <span className="fs-seg" role="radiogroup" aria-label={`${tn} heat`}>
      {HEATS.map(([h, l]) => <button key={h} type="button" role="radio" aria-checked={heat === h} className={heat === h ? "is-on" : ""} onClick={() => dispatch({ type: "heat", tool, heat: h })}>{l}</button>)}
    </span>
  );
  const lidSeg = T.lid && !v.busy && (
    <span className="fs-seg" role="radiogroup" aria-label="Lid">
      {["closed", "open"].map((l) => <button key={l} type="button" role="radio" aria-checked={x.lid === l} className={x.lid === l ? "is-on" : ""} onClick={() => dispatch({ type: "lid", tool, lid: l })}>Lid {l}{l === "open" ? " (cloth)" : ""}</button>)}
    </span>
  );
  if (!v.busy && !contents.length && !v.jobs.length) {
    return (
      <div className="fs-quiet" data-drop={"station:" + tool}>
        <span className="fs-quiet-t"><span aria-hidden="true">{T.e}</span> <b>{tn}</b>{T.instant ? ": works at once" : T.shelf ? ": waits on its own" : ""}. Drop food here.</span>
        {heatSeg}{lidSeg}
      </div>
    );
  }
  return (
    <div className={"fs-tooldetail is-" + v.phase} data-drop={"station:" + tool}>
      <div className="fs-detail-h">
        <h4><span aria-hidden="true">{T.e}</span> {tn}{T.shelf ? " · waits on its own" : T.instant ? " · works at once" : ""}</h4>
        {v.busy && <span className="fs-big">{E.fmtSpan(v.el)}</span>}
      </div>
      {v.busy ? (
        <>
          <p className="fs-look">Looks like: <b>{v.look.label}</b></p>
          {v.win && <Window win={v.win} />}
          {v.temp && (
            <div className="fs-thermo" role="img" aria-label={`Game thermometer ${v.temp.T} degrees; the safe minimum is ${v.temp.safe}`}>
              <span className="fs-thermo-bar"><i style={{ width: `${Math.min(100, (v.temp.T / 260) * 100)}%` }} /><em style={{ left: `${(v.temp.safe / 260) * 100}%` }} /></span>
              <small>Game thermometer <b>{v.temp.T} °F</b> · safe minimum <Quote q={v.temp.q} /></small>
            </div>
          )}
          {real && <small className="fs-real">Real life: <Quote q={real.q} /></small>}
        </>
      ) : contents.length > 0 && (
        <div className="fs-slots" aria-label={`In the ${tn.toLowerCase()}`}>
          {contents.map(([id, n]) => (
            <button key={id} type="button" className="fs-chip is-in" onClick={() => dispatch({ type: "unload", tool, id })} aria-label={`Take ${nameOf(id, s.dishes)} out`}>
              <Tok id={id} dishes={s.dishes} size={26} /> {shortName(id, s.dishes)}{n > 1 ? ` ×${n}` : ""} <span aria-hidden="true">×</span>
            </button>
          ))}
        </div>
      )}
      <div className="fs-row">
        {heatSeg}{lidSeg}
        {v.busy
          ? <button type="button" className={"pk-btn fs-go" + (v.phase === "done" ? " is-ready" : "")} onClick={(e) => { flyFrom.current = e.currentTarget; sfx.pop(0.9); dispatch({ type: "takeOff", tool }); }}>Take it off</button>
          : contents.length > 0 && <button type="button" className="pk-btn fs-go" onClick={(e) => { flyFrom.current = e.currentTarget; sfx.whoosh(); dispatch({ type: "start", tool }); }}>
            {T.instant ? (tool === "bowl" ? "Mix" : tool === "mill" ? "Grind" : "Go") : T.shelf ? "Leave it" : "Turn it on"}
          </button>}
      </div>
      {!v.busy && contents.length > 0 && !hit && <p className="fs-hint">Nothing in this game happens with only these in the {tn.toLowerCase()}.</p>}
      {v.jobs.length > 0 && (
        <ul className="fs-shelf">
          {v.jobs.map(({ j, r, look, win, el }) => {
            const rt = E.realTime ? E.realTime(D, r) : null;
            return (
              <li key={j.key} className="fs-jar">
                <span className="fs-jar-t">
                  <b>{Object.keys(j.inputs).map((id) => shortName(id, s.dishes)).join(" + ")}</b>
                  <small>{E.fmtSpan(el)} so far · looks like: {String(look.label).replace(/\.$/, "")}{j.lid ? ` · lid ${j.lid}` : ""}</small>
                  {rt && <small className="fs-real">Real life: <Quote q={rt.q} /></small>}
                  {win && <Window win={win} />}
                </span>
                <span className="fs-jar-a">
                  {j.tool === "jar" && (j.recipe === "no-salt" || j.recipe === "kraut") && <button type="button" className="pk-tile" onClick={() => dispatch({ type: "salt", key: j.key })}>Add salt</button>}
                  {TOOL[j.tool]?.lid && <button type="button" className="pk-tile" onClick={() => dispatch({ type: "jarLid", key: j.key })}>{j.lid === "open" ? "Close lid" : "Open lid"}</button>}
                  <button type="button" className="pk-tile" onClick={(e) => { flyFrom.current = e.currentTarget; sfx.pop(0.9); dispatch({ type: "takeOut", key: j.key }); }}>Take out</button>
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
