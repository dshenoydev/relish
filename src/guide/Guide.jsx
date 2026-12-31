// The reading guide (Amit, 25 Dec 2026): a small voxel friend hops from key sentence to key sentence. Tap Next and the
// page moves itself, a closed part opens, the sentence is highlighted, the sprite stands on it and gives the takeaway in
// a short bubble, and everything else softens (still readable, at least 4.5:1). One switch turns it off; off is the
// ordinary page. It runs on any route with a step list (src/guide/steps.js). Nothing leaves the device:
//   relish.guide "on"|"off" (unset = offered once, never forced) · relish.guide.voice "1" = read aloud · relish.guide.look
// The sprite reads the real layout to choose how to travel (src/guide/moves.js): peek from behind a picture, hop, crawl
// down a margin, float, swim past a wide picture. Calm levels 1-2 and reduced motion: no travel, it simply appears.
// Calm level 3 has its own stepper, so the guide stands aside. Quiet lists (eating disorders, crisis help, grief): no
// celebration, no sparkle, no jokes, no points; helplines are never softened.
import { useTurn, onTurn, holderNow } from "../ui/turns.js";
import { Component, lazy, Suspense, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { useLocation } from "react-router-dom";
import { loadSteps, stepsKey } from "./steps.js";
import Sprite, { META_OF } from "./Sprite.jsx";
import Look from "./Look.jsx";
import { getLook, LOOK_EVENT } from "./look.js";
import { plan, run, pictures, dipWord, sparkle, burst, popNumber, nearStart } from "./moves.js";
import { rideLimit, stepSpring, RIDE_WAIT_MS } from "./anchor.js";
import { paintMark } from "./mark.js";
import { paintAura, clearAura, auraLook } from "./aura.js";
import CHEER from "./cheer.json";
import PERSONALITY from "./personality.json";
import { markFoldRead } from "../ui/Fold.jsx";
import { EVENT as NOURISH, WHY, isHidden as pointsHidden, earn } from "../insights/nourish.js";
import VoiceChooser from "./VoiceChooser.jsx";
import { startWorld } from "./world/index.js";
import { setNarrating } from "../ui/audioBus.js";
import { useWorld } from "../ui/world.jsx";
import { speak as speakText, supported as voiceSupported, watchVoices, subRange } from "./voice.js";
// sprite exit and re-entry on page change (relish-sprite-world; side effect only, no default export)
import "./world/page-change.js";
import "./guide.css";
import { has3D, canLive, whenIdle } from "./three/support.js";
const FlatGreeting = lazy(() => import("./three/FlatGreeting.jsx"));   // the same hello without three.js
const Greeting = lazy(() => import("./three/Greeting.jsx"));

const MODE = "relish.guide", VOICE = "relish.guide.voice", AT = "relish.guide.at";
// How the reader wants to read an article (Amit, 29 Dec 2026): chosen at the title stop, remembered on the device,
// changed any time from the bar. hurry and curious show the takeaway line; learn adds the full sentence; research
// shows the full sentence (its numbers and caveats) in place of the line.
const READ = "relish.guide.read";
const READ_MODES = [["hurry", "In a hurry"], ["curious", "Just curious"], ["learn", "Here to learn"], ["research", "Researcher"]];
// the title stop speaks a written line, never the headline itself (Amit, 30 Dec: the narrator read "Eating Well Explained…" aloud)
const TITLE_STOP = { id: "title", kind: "title", chunk: "h1", key: "h1", say: null, line: "How do you want to read this?", spoken: "Pick how you want to read this." };
const get = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
const set = (k, v) => { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch { /* private mode */ } };
const SAFE = ".ar2-care, [data-gd-safe], .sf-card, .help-card";
const VOICES = ["sister", "quick", "easy", "playful", "deep"];
const PROMPT = { plan: "This week's plan, line by line.", proof: "Here's how we know.", why: "What's going on underneath.",
  women: "What the research found for women.", care: "Who to talk to, if you need it." };
// the little flourish at the end of the stroke, in the body's own colour (a seed, a petal, a pinch of spice)
const FLOURISH = { cardamom: "#8fbf6a", staranise: "#b5652f", turmeric: "#f0a52a", cinnamon: "#b8713e", clove: "#8a4a22", cumin: "#a8895c", mustard: "#c9892f", chilli: "#c62f22", vanilla: "#6b3d1e", peppercorn: "#4a3b2c", laddoo: "#f2c230", jalebi: "#f08a2a", mochi: "#f7f2ee", samosa: "#d9a04a", popcorn: "#fff3c4", pretzel: "#a0643a" };
const isStill = () => typeof window !== "undefined" && (!!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
  || Number(document.documentElement.dataset.calm || 0) >= 1 || document.documentElement.dataset.still !== undefined);
const calmLevel = () => Number(document.documentElement.dataset.calm || 0);
const squash = (s) => s.replace(/\s+/g, " ").trim();

/** Text nodes of `el` that are actually shown (the other world's words are display:none; display:contents still shows). */
function shownText(el) {
  const nodes = [], seen = new Map();
  const shown = (e) => {
    if (!e || e === el.parentElement) return true;
    if (seen.has(e)) return seen.get(e);
    const v = getComputedStyle(e).display !== "none" && shown(e.parentElement);
    seen.set(e, v); return v;
  };
  const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, { acceptNode: (n) => (shown(n.parentElement) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT) });
  for (let n = walk.nextNode(); n; n = walk.nextNode()) nodes.push(n);
  return { nodes, text: nodes.map((n) => n.nodeValue).join("") };
}
/** The highlighted sentence: the version on screen, else the first sentence actually shown. */
function sentenceFor(stop, key) {
  const shown = squash(shownText(key).text);
  const cands = typeof stop.say === "string" ? [stop.say] : stop.say ? [...VOICES.map((v) => stop.say[v]), ...Object.values(stop.say)].filter(Boolean) : [];
  const hit = cands.find((c) => shown.includes(squash(c)));
  return hit || (shown.match(/^.*?[.!?](?=\s|$)/) || [shown])[0].slice(0, 260);
}
/** A Range over `text` inside `el` (across glossary buttons and other inline elements). */
function rangeOf(el, text) {
  const { nodes } = shownText(el);
  const flat = []; nodes.forEach((n) => { for (let i = 0; i < n.nodeValue.length; i++) flat.push([n, i]); });
  const hay = flat.map(([n, i]) => n.nodeValue[i]).join("").replace(/\s/g, " ");
  const needle = text.replace(/\s+/g, " ");
  const at = hay.indexOf(needle);
  if (at < 0 || at + needle.length > flat.length) return null;
  const r = document.createRange();
  const [sn, si] = flat[at], [en, ei] = flat[at + needle.length - 1];
  r.setStart(sn, si); r.setEnd(en, ei + 1);
  return r;
}
// lightness 0..1 and alpha of a computed colour, whatever notation the browser reports it in
let inkPad = null;
function shade(c) {
  inkPad ||= document.createElement("canvas").getContext("2d", { willReadFrequently: true });
  if (!inkPad) return [0, 0];
  inkPad.clearRect(0, 0, 1, 1); inkPad.fillStyle = c; inkPad.fillRect(0, 0, 1, 1);
  const [r, g, b, a] = inkPad.getImageData(0, 0, 1, 1).data;
  return [(0.2126 * r + 0.7152 * g + 0.0722 * b) / 255, a / 255];
}
const seen = new Map();
const shadeOf = (c) => { if (!seen.has(c)) seen.set(c, shade(c)); return seen.get(c); };
function ownGround(el) {
  const s = getComputedStyle(el), [ink] = shadeOf(s.color), [bg, a] = shadeOf(s.backgroundColor);
  return ink > 0.6 || (a > 0.4 && bg < 0.6);
}
/** Soften everything in main except the chunk, its ancestors, and anything holding a helpline. */
function dimAround(chunk) {
  const marked = [], owned = [];
  const main = chunk.closest("main") || document.querySelector("main");
  const mark = (el) => {
    if (el.matches(SAFE)) return;
    if (el.querySelector(SAFE)) { [...el.children].forEach(mark); return; }
    // light text, or text on a dark ground (buttons, badges, picture cards), keeps its own ink: greying it would hide it.
    // Read before the mark goes on, or the grey itself would be measured.
    for (const x of [el, ...el.querySelectorAll("*")]) if (x instanceof HTMLElement && ownGround(x)) owned.push(x);
    el.setAttribute("data-gd-dim", ""); marked.push(el);
  };
  for (let el = chunk; el && el !== main && el.parentElement; el = el.parentElement)
    for (const sib of el.parentElement.children) if (sib !== el && !/^(SCRIPT|STYLE)$/.test(sib.tagName)) mark(sib);
  owned.forEach((e) => e.setAttribute("data-gd-own", ""));
  return () => { marked.forEach((e) => e.removeAttribute("data-gd-dim")); owned.forEach((e) => e.removeAttribute("data-gd-own")); };
}
/** One encouragement line for a moment, never one of the last few used. */
const recent = [];
// each skin has its own voice (src/guide/personality.json): its lines come first, the shared lines after; quiet pages use the shared quiet set only
function cheerFor(kind, quiet, body) {
  const mine = quiet ? [] : (PERSONALITY[body]?.lines?.[kind] || []);
  const bank = quiet ? (CHEER.quiet[kind] || []) : [...mine, ...(CHEER[kind] || [])];
  const fresh = bank.filter((x) => !recent.includes(x));
  const pick = (fresh.length ? fresh : bank)[Math.floor(Math.random() * (fresh.length || bank.length))];
  if (pick) { recent.push(pick); if (recent.length > 6) recent.shift(); }
  return pick || "";
}

function GuideInner() {
  const { pathname } = useLocation();
  const [mode, setModeState] = useState(() => (typeof window === "undefined" ? null : get(MODE)));
  const [voice, setVoiceState] = useState(() => (typeof window === "undefined" ? false : get(VOICE) === "1"));
  const [look, setLookState] = useState(() => (typeof window === "undefined" ? { body: "cardamom", costume: "none" } : getLook()));
  const [list, setList] = useState(null);
  const [at, setAt] = useState(0);
  const [readMode, setReadMode] = useState(() => get(READ) || "");
  const [done, setDone] = useState(false);
  const [paused, setPaused] = useState(false);
  const [calm, setCalm] = useState(0);
  const [busy, setBusy] = useState(false);
  const [ready, setReady] = useState(false);
  const [view, setView] = useState(null);            // { stop, chunk, key, sentence, line }
  const [pose, setPose] = useState("idle");
  const [speaking, setSpeaking] = useState(false);
  const [readPaused, setReadPaused] = useState(false);
  const [voices, setVoices] = useState([]);
  const [choosing, setChoosing] = useState(false);
  const stopVoice = useRef(null), sayRef = useRef(null);
  useEffect(() => (voice ? watchVoices(setVoices) : undefined), [voice]);
  const [extra, setExtra] = useState("");            // encouragement or points line
  const [editing, setEditing] = useState(false);
  const [tucked, setTucked] = useState(false);       // the sprite or bubble is under the top banner: both tuck away
  const [away, setAway] = useState(0);               // the guide's spot: 0 on screen, -1 above the banner, 1 below the screen
  const sprite = useRef(null), bubble = useRef(null), spot = useRef(null), move = useRef(null), timers = useRef([]), auraAt = useRef(null);
  const visited = useRef(new Set()), firstMove = useRef(true), resumed = useRef(false);

  const setMode = (m) => { set(MODE, m); setModeState(m); window.dispatchEvent(new CustomEvent("relish-guide-mode", { detail: m })); };
  // the reading switch (src/modes) turns the walk on and off from outside
  useEffect(() => {
    const on = (e) => { set(MODE, e.detail); setModeState(e.detail); setPaused(false); };
    window.addEventListener("relish-guide-set", on);
    return () => window.removeEventListener("relish-guide-set", on);
  }, []);
  const setVoice = (v) => { set(VOICE, v ? "1" : null); setVoiceState(v); if (!v) { window.speechSynthesis?.cancel(); setChoosing(false); } };
  const later = (fn, ms) => { timers.current.push(setTimeout(fn, ms)); };
  const clearTimers = () => { timers.current.forEach((t) => { clearTimeout(t); clearInterval(t); }); timers.current = []; };
  const phone = typeof window !== "undefined" && window.innerWidth < 720;
  const cell = phone ? 150 : 172;
  const m = META_OF(look.body);

  // the page as a world (src/guide/world): the sprite plays among the letters
  const world = useRef({});
  useEffect(() => startWorld(() => ({ ...world.current, sprite: sprite.current, moving: !!move.current })), []);

  // the page's steps; resume where the reader left this page
  useEffect(() => {
    let live = true;
    setList(null); setDone(false); setPaused(false); setView(null); setReady(false); setExtra(""); visited.current = new Set();
    firstMove.current = true; spot.current = null; resumed.current = false;
    loadSteps(pathname).then((l) => {
      if (!live) return;
      // an article opens on its title: the title is stop 1 and the total grows by one
      const stops = l?.stops?.length ? (pathname.startsWith("/articles/") ? [TITLE_STOP, ...l.stops] : l.stops) : null;
      const ok = stops ? { ...l, stops, all: stops } : null;
      let start = 0;
      try { const s = JSON.parse(get(AT) || "{}")[pathname]; if (ok && s > 0 && s < ok.stops.length) { start = s; resumed.current = true; } } catch { /* none */ }
      setAt(start); setList(ok ? { ...ok, path: pathname } : ok);
    });
    return () => { live = false; };
  }, [pathname]);
  useEffect(() => {
    // only the list of THIS page may save: on a route change the old page's stop is still in state for one render
    if (!list || list.path !== pathname) return;
    try { const all = JSON.parse(get(AT) || "{}"); if (done) delete all[pathname]; else all[pathname] = at; set(AT, JSON.stringify(all)); } catch { /* private mode */ }
  }, [at, done, list, pathname]);

  useEffect(() => {
    if (!list) return undefined;
    let n = 0;
    // a page may lack some blocks (a nutrient with no "signs" section): keep only the stops whose block is drawn
    const id = setInterval(() => {
      const here = list.all.filter((s) => chunkOf(s));
      if (here.length === list.all.length || (here.length && ++n > 12) || ++n > 40) {
        clearInterval(id);
        if (here.length !== list.stops.length) setList((l) => (l ? { ...l, stops: here } : l));
        setReady(here.length > 0);
      }
    }, 150);
    return () => clearInterval(id);
  }, [list]);
  useEffect(() => {
    const read = () => setCalm(calmLevel());
    read();
    const mo = new MutationObserver(read); mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-calm", "data-still"] });
    return () => mo.disconnect();
  }, []);
  // the page's own intro (src/tabintro) and first-visit tour come first
  useEffect(() => { const look2 = () => setBusy(!!document.querySelector(".ti, .tt")); look2(); const id = setInterval(look2, 500); return () => clearInterval(id); }, []);
  // a right answer in a quiz (dispatched by story/checkpoints/Quiz.jsx): the sprite does a short cheer hop
  const [cheer, setCheer] = useState(false);
  useEffect(() => {
    let t;
    const on = () => { setCheer(false); requestAnimationFrame(() => setCheer(true)); clearTimeout(t); t = setTimeout(() => setCheer(false), 700); };
    window.addEventListener("relish-answer", on);
    return () => { window.removeEventListener("relish-answer", on); clearTimeout(t); };
  }, []);
  useEffect(() => { const on = (e) => setLookState(e.detail || getLook()); window.addEventListener(LOOK_EVENT, on); return () => window.removeEventListener(LOOK_EVENT, on); }, []);

  const active = mode === "on" && !!list && ready && calm < 3 && !paused && !busy;
  const stops = list?.stops || [];
  const stop = stops[Math.min(at, stops.length - 1)];
  const quiet = !!list?.quiet;
  world.current = { active, quiet, look, cell, m };

  // the read underline is for this visit only: cleared when the guide closes
  useEffect(() => { if (!active) document.querySelectorAll(".gd-read").forEach((n) => n.classList.remove("gd-read")); }, [active]);
  useEffect(() => {
    if (!active) return undefined;
    document.body.setAttribute("data-gd-on", "");
    return () => document.body.removeAttribute("data-gd-on");
  }, [active]);

  // 1. prepare the block: open it, mark it, soften the rest, find the sentence
  useLayoutEffect(() => {
    if (!active || !stop) { setView(null); return undefined; }
    const chunk = chunkOf(stop);
    if (!chunk) { setView(null); return undefined; }
    if (stop.open) { const d = document.querySelector(stop.open); if (d && d.tagName === "DETAILS" && !d.open) d.open = true; }
    const key = keyOf(stop, chunk);
    chunk.setAttribute("data-gd-chunk", ""); key.setAttribute("data-gd-key", "");
    if (stop.safe) chunk.setAttribute("data-gd-safe-on", "");
    const hadTab = key.hasAttribute("tabindex"); if (!hadTab) key.setAttribute("tabindex", "-1");
    const undim = dimAround(chunk);
    setView({ stop, chunk, key, sentence: stop.spoken || sentenceFor(stop, key), line: stop.line || PROMPT[stop.kind] || "" });
    return () => {
      undim(); chunk.removeAttribute("data-gd-chunk"); chunk.removeAttribute("data-gd-safe-on"); key.removeAttribute("data-gd-key"); if (!hadTab) key.removeAttribute("tabindex");
      document.documentElement.style.removeProperty("--gd-gap");
    };
  }, [active, stop]);

  // 2. layout: a gap above the sentence as tall as the sprite; the sprite stands on the first highlighted line, the
  // bubble beside it in the same gap. Returns the spot (page coords) without moving anything.
  const measure = useCallback(() => {
    if (!view || !bubble.current) return null;
    const root = document.documentElement;
    const bodyH = cell * (m.feet - m.box[1]), bodyL = cell * m.box[0], bodyR = cell * m.box[2];
    root.style.setProperty("--gd-gap", `${Math.round(bodyH + 12)}px`);
    const range = rangeOf(view.key, view.sentence);
    const kr = view.key.getBoundingClientRect();
    // the gap sits above the paragraph, so the sprite can only stand on the paragraph's first line: on the sentence
    // itself when it starts there, else at the paragraph's first word
    const all = document.createRange(); all.selectNodeContents(view.key);
    const lineOne = [...all.getClientRects()].find((r) => r.width > 2) || kr;
    const startRect = range && [...range.getClientRects()].find((r) => r.width > 2);
    const onFirst = (r) => r && Math.abs(r.top - lineOne.top) < lineOne.height * 0.6;
    const first = onFirst(startRect) ? startRect : lineOne;
    // feet on the first highlighted line, near where the sentence starts; the bubble takes the wider side
    const vw = document.documentElement.clientWidth;
    let feetX = first.left + 18;
    const roomR = (fx) => Math.min(kr.right, vw - 8) - (fx - cell / 2 + bodyR) - 8;
    const roomL = (fx) => (fx - cell / 2 + bodyL) - Math.max(kr.left, 8) - 8;
    if (Math.max(roomR(feetX), roomL(feetX)) < 170) feetX = Math.max(kr.left, 8) - bodyL + cell / 2;      // stand at the left edge
    feetX = Math.min(Math.max(feetX, 8 - bodyL + cell / 2), vw - 8 - bodyR + cell / 2);
    const right = roomR(feetX) >= roomL(feetX);
    const bw = Math.max(150, Math.min(right ? roomR(feetX) : roomL(feetX), 330));
    bubble.current.style.width = `${bw}px`;
    const bh = bubble.current.offsetHeight;
    if (bh + 10 > bodyH + 12) root.style.setProperty("--gd-gap", `${Math.round(bh + 22)}px`);
    const all2 = document.createRange(); all2.selectNodeContents(view.key);
    const f2 = [...all2.getClientRects()].find((r) => r.width > 2) || view.key.getBoundingClientRect();   // after the gap
    const lineTop = f2.top + scrollY;
    const x = feetX - cell / 2 + scrollX, y = lineTop - cell * m.feet - 1;
    // keep the bubble on screen: a 150 px floor can run past a narrow edge, and a bubble must not widen the page
    const bx = Math.min(Math.max(right ? x + bodyR + 6 : x + bodyL - 6 - bw, scrollX + 8), scrollX + vw - 8 - bw), by = lineTop - bh - 8;
    return { x, y, bx, by, right, range: onFirst(startRect) ? range : null };
  }, [view, cell, m]);

  // The drawn sprite's own spring and step timer (anchor.js). A small change in the page is ridden by the spring; a large
  // one waits RIDE_WAIT_MS, then the sprite steps to the new spot through place(true). Nothing here sets its size.
  const drawn = useRef({ x: 0, y: 0, vx: 0, vy: 0, raf: 0, t: 0, timer: 0, latest: null, target: null });
  const followRef = useRef(null);
  const springOn = useCallback(() => {
    const d = drawn.current;
    const tick = (now) => {
      d.raf = 0;
      if (!sprite.current || !d.target || move.current) { d.t = 0; return; }   // a move owns the sprite now
      const dt = d.t ? (now - d.t) / 1000 : 0;
      d.t = now;
      const rest = stepSpring(d, d.target, dt);
      sprite.current.style.transform = `translate(${d.x}px, ${d.y}px)`;
      if (rest) d.t = 0; else d.raf = requestAnimationFrame(tick);
    };
    if (!d.raf) d.raf = requestAnimationFrame(tick);
  }, []);
  // the drawn sprite is set to a spot at once (a placement, a landing): the spring starts from there
  const setDrawn = (s) => { Object.assign(drawn.current, { x: s.x, y: s.y, vx: 0, vy: 0, target: null }); };
  const follow = useCallback(() => {
    const d = drawn.current, s = measure();
    if (!s || !sprite.current || !bubble.current || !spot.current || move.current) return;
    const settled = spot.current;
    if (Math.hypot(s.x - settled.x, s.y - settled.y) <= rideLimit(cell)) {
      // a small change: ride it. The step timer (if one was waiting) is cancelled: the page came back.
      clearTimeout(d.timer); d.timer = 0; d.latest = null; d.noticeAt = 0; d.prev = null;
      bubble.current.style.transform = `translate(${s.bx}px, ${s.by}px)`;
      bubble.current.dataset.side = s.right ? "right" : "left";
      d.target = { x: s.x, y: s.y };
      springOn();
      return;
    }
    // a large change: notice it, and step once the page has been still for RIDE_WAIT_MS (the newest measure is used).
    // While the page is still changing (a card growing), the wait starts again, but never for more than 4x that, so a
    // long animation still gets its step.
    d.latest = s;
    const now = performance.now();
    if (!d.noticeAt) d.noticeAt = now;
    const changing = !d.prev || Math.hypot(s.x - d.prev.x, s.y - d.prev.y) >= 2;
    d.prev = s;
    if (d.timer && changing && now - d.noticeAt < RIDE_WAIT_MS * 4) { clearTimeout(d.timer); d.timer = 0; }
    if (!d.timer) d.timer = setTimeout(() => {
      d.timer = 0; d.noticeAt = 0; d.prev = null;
      const t = d.latest; d.latest = null;
      if (t && !move.current) placeRef.current?.(true, { quietScroll: true });
    }, RIDE_WAIT_MS);
  }, [cell, m, measure, springOn]);
  followRef.current = follow;

  const place = useCallback((animate, opts) => {
    const s = measure();
    if (!s || !sprite.current || !bubble.current) return;
    bubble.current.style.transform = `translate(${s.bx}px, ${s.by}px)`;
    bubble.current.dataset.side = s.right ? "right" : "left";
    if (!animate) { if (!move.current) { sprite.current.style.transform = `translate(${s.x}px, ${s.y}px)`; setDrawn(s); } spot.current = s; return; }
    const still = isStill();
    const from = spot.current;
    const mv = plan(from, s, { c: cell, m, first: firstMove.current, still, phone, gutter: view.key.getBoundingClientRect().left, keyLeft: view.key.getBoundingClientRect().left + scrollX, pics: pictures() });
    firstMove.current = false;
    move.current?.finish();
    const h = run(sprite.current, mv, from ? nearStart(from, s, innerHeight) : from, s, { c: cell, m, keyLeft: view.key.getBoundingClientRect().left + scrollX }, setPose);
    move.current = h;
    // long moves: the bubble steps aside while the body travels (it covered the guide at the end of a crawl), and returns at the landing
    if (mv.kind === "crawl" || mv.kind === "swim" || mv.kind === "float") { bubble.current?.classList.add("is-away"); h.landed.then(() => bubble.current?.classList.remove("is-away")); }
    sprite.current.dataset.move = mv.kind;
    h.done.then(() => { if (move.current === h) { move.current = null; placeRef.current?.(false); } });
    h.landed.then(() => { if (move.current === h || !move.current) dipWord(spot.current?.range, still); });
    spot.current = s;
    const want = Math.max(0, Math.min(s.by, s.y + cell * m.box[1]) - Math.min(120, innerHeight * 0.16));
    // a step caused by the page changing (not by the reader moving on) does not scroll when the sprite is still in view
    const seen = s.y - scrollY > 0 && s.y - scrollY < innerHeight;
    if (!(opts?.quietScroll && seen)) window.scrollTo({ top: want, behavior: still ? "auto" : "smooth" });
  }, [measure, cell, m, phone, view]);

  useLayoutEffect(() => {
    if (!view) return undefined;
    clearTimers();
    place(true);
    try { view.key.focus({ preventScroll: true }); } catch { /* old browser */ }
    // the sprite's mark: a brush stroke behind the sentence (mark.js). ::highlight is the fallback when no rects come back.
    // The range is live: if the text under it is re-rendered (a list item re-mounting after a turn change), draw again.
    let hl = null, drawn = false, touchTimer = 0;
    const colourOf = view.key.closest("[data-world]")?.dataset.world === "cozy" ? (FLOURISH[look.body] || "#ffd34d") : null;
    // the aura (aura.js): the words gain light from the touch point. ?aura=mark keeps the old wash for comparison.
    const doMark = (silent) => {
      const r = rangeOf(view.key, view.sentence);
      if (!r) return;
      const quietStop = !!view.stop.safe;
      const calm = quiet || quietStop || isStill();
      const lookName = auraLook();
      if (lookName === "mark") {
        const layer = paintMark(view.key, r, {
          still: silent || calm,
          flourish: (host, x, y) => { const cr = host.getBoundingClientRect(); burst(x + cr.left + scrollX, y + cr.top + scrollY, look.body, isStill() || quietStop, FLOURISH[look.body] || "#ffd34d"); },
        });
        if (!layer && window.CSS?.highlights && window.Highlight) { hl = new window.Highlight(r); CSS.highlights.set("gd-say", hl); }
      } else {
        paintAura(view.key, r, { look: lookName, live: !calm, intro: !silent && !calm, origin: auraAt.current, colour: colourOf });
      }
      drawn = true;
      if (!silent && !quietStop) popNumber(r, view.sentence, isStill());   // one key number per step, when the sentence has one
    };
    // the aura starts at the touch: the sprite lands, we send gd-move (touch, at) on the sprite; its 3D body answers with
    // gd-touch (the hand's point) at contact; if none comes within 700 ms (flat body, or no 3D), start from our own point.
    // Still and calm: no move is sent, the aura appears at once from the first line's start.
    const firstLinePoint = () => {
      const rr = rangeOf(view.key, view.sentence);
      const rc = rr && [...rr.getClientRects()].find((x) => x.width > 2);
      return rc ? { x: rc.left + 6, y: rc.top + rc.height * 0.6 } : null;
    };
    const startAura = (silent) => {
      if (silent) { doMark(true); return; }
      const at = firstLinePoint();
      auraAt.current = at;
      if (isStill() || quiet || view.stop.safe || auraLook() === "mark" || !sprite.current) { doMark(false); return; }
      const el = sprite.current;
      let done = false;
      const finish = (pt) => {
        if (done || !alive) return;
        done = true; clearTimeout(touchTimer); el.removeEventListener("gd-touch", onTouch);
        if (pt) auraAt.current = pt;
        doMark(false);
      };
      const onTouch = (e) => { const d = e.detail || {}; finish(typeof d.x === "number" ? { x: d.x, y: d.y } : null); };
      el.addEventListener("gd-touch", onTouch);
      touchTimer = setTimeout(() => finish(null), 700);
      el.dispatchEvent(new CustomEvent("gd-move", { bubbles: true, detail: { kind: "touch", at } }));
    };
    // the sprite lands first; the words light up only after it has landed, so nothing lights under a body in the air.
    // Still or no move: about 380 ms after the step opens.
    let alive = true;
    if (move.current && !isStill()) move.current.done.then(() => { if (alive) later(() => startAura(false), 60); });
    else later(() => startAura(false), isStill() ? 0 : 380);
    // the mark itself is a child of the sentence's element: its own insertions must not start another paint
    const watch = typeof MutationObserver === "undefined" ? null : new MutationObserver((recs) => {
      const real = recs.some((r) => [...r.addedNodes, ...r.removedNodes].some((n) => !(n.classList?.contains("gd-mark") || n.classList?.contains("gd-aura"))) || r.type === "characterData");
      if (drawn && real) doMark(true);
    });
    watch?.observe(view.key, { childList: true, subtree: true, characterData: true });
    // resize, a font change or an unfold moves the lines: draw the mark again in place, no motion
    const relayout = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(() => { if (drawn) doMark(true); });
    relayout?.observe(document.body);
    // a line of encouragement at real moments only
    const n = stops.length, i = stops.indexOf(view.stop), words = (view.chunk.innerText || "").split(/\s+/).length;
    const moment = i === 0 && !resumed.current && visited.current.size === 0 ? "start" : resumed.current && visited.current.size === 0 ? "back"
      : i === Math.floor(n / 2) && n > 5 ? "half" : view.stop.kind === "part" && words > 150 ? "long" : "";
    setExtra(moment && !view.stop.safe ? cheerFor(moment, quiet, look.body) : "");
    const still = isStill();
    // speak the sentence: mouth opens and closes with each word, the spoken word is lit on the page
    const sayIt = () => {
      const whole = window.CSS?.highlights && window.Highlight ? rangeOf(view.key, view.sentence) : null;
      const same = whole && whole.toString() === view.sentence;
      let t = 0;
      return speakText(view.sentence, {
        voices, calm: !!view.stop.safe, page: stepsKey(pathname).join("/"),
        onstart: () => { setSpeaking(true); setReadPaused(false); setNarrating(true); },
        onend: () => { setSpeaking(false); setReadPaused(false); setNarrating(false); clearTimeout(t); setPose("idle"); window.CSS?.highlights?.delete("gd-word"); },
        onword: (i, len) => {
          // the sprite is not the narrator: its mouth does not follow the words (Amit, 29 Dec)
          const r = same ? subRange(whole, i, len) : null;
          if (r) CSS.highlights.set("gd-word", new window.Highlight(r));
        },
      });
    };
    const voiced = voice && voiceSupported();   // read-aloud is on only when the reader switched it on (default off)
    // the sprite does not talk for the narrator: no mouth timer, no mouth sync; it stays idle (listening) while the narrator reads
    later(() => setPose("idle"), still ? 0 : 700);
    sayRef.current = sayIt;
    if (voiced) stopVoice.current = sayIt();
    return () => { alive = false; clearTimeout(touchTimer); clearTimers(); stopVoice.current?.(); stopVoice.current = null; watch?.disconnect(); relayout?.disconnect(); clearAura(view.key); view.key.classList?.add("gd-read"); if (hl) CSS.highlights.delete("gd-say"); window.CSS?.highlights?.delete("gd-word"); };
  }, [view]);  // eslint-disable-line react-hooks/exhaustive-deps

  // the bubble's size changes with its extra line: measure again so the sprite still stands on the words
  const placeRef = useRef(null);
  placeRef.current = place;
  useLayoutEffect(() => { if (view) place(false); }, [extra, done]);  // eslint-disable-line react-hooks/exhaustive-deps
  // the bubble can grow after it was measured (a greeting line, a late word): measure again so it never sits on the text
  useEffect(() => {
    const b = bubble.current;
    if (!view || !b || typeof ResizeObserver === "undefined") return undefined;
    let last = b.offsetHeight;
    const ro = new ResizeObserver(() => { const h = b.offsetHeight; if (h !== last) { last = h; followRef.current?.(); } });
    ro.observe(b);
    return () => ro.disconnect();
  }, [view]);

  // keep everything in place when the page reflows (fonts, pictures, a word card opening)
  // (damped: a small change is ridden, a large one is noticed and stepped to after RIDE_WAIT_MS; see follow above)
  useEffect(() => {
    if (!view) return undefined;
    let raf = 0;
    const again = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => followRef.current?.()); };
    const ro = new ResizeObserver(again); ro.observe(document.body);
    window.addEventListener("resize", again);
    return () => {
      cancelAnimationFrame(raf); ro.disconnect(); window.removeEventListener("resize", again);
      const d = drawn.current; clearTimeout(d.timer); d.timer = 0; d.latest = null; d.target = null; cancelAnimationFrame(d.raf); d.raf = 0;
    };
  }, [view]);

  useEffect(() => {
    if (!active || isStill()) return undefined;
    const id = setInterval(() => { setPose((p) => (p === "idle" ? "blink" : p)); setTimeout(() => setPose((p) => (p === "blink" ? "idle" : p)), 160); }, 3800);
    return () => clearInterval(id);
  }, [active]);
  useEffect(() => { if (!active) { window.speechSynthesis?.cancel(); setSpeaking(false); setEditing(false); setChoosing(false); } }, [active]);
  // the bubble grows a row when reading aloud is on: measure it again so it never sits on the words
  useEffect(() => { if (active) placeRef.current?.(false); }, [voice, active]);
  const hear = () => { stopVoice.current?.(); stopVoice.current = sayRef.current?.() || null; };
  useEffect(() => () => window.speechSynthesis?.cancel(), [pathname]);

  // points earned while the guide is on: one plain line, a cheer and a sparkle (never on quiet pages: they earn nothing)
  useEffect(() => {
    const on = (e) => {
      if (!e.detail?.n || pointsHidden() || !active) return;
      setExtra(`+${e.detail.n} nourishment, ${WHY[e.detail.kind]}.`);
      if (!quiet && !isStill() && sprite.current) {
        setPose("cheer"); later(() => setPose("idle"), 1400);
        const r = sprite.current.getBoundingClientRect(); sparkle(r.left + scrollX + r.width / 2, r.top + scrollY + r.height * 0.4, false);
      }
    };
    window.addEventListener(NOURISH, on);
    return () => window.removeEventListener(NOURISH, on);
  }, [active, quiet]);  // eslint-disable-line react-hooks/exhaustive-deps

  const finishPart = (s) => {
    if (!s?.read) return;
    markFoldRead(s.read, true); window.dispatchEvent(new CustomEvent("rl-fold-read", { detail: s.read }));
    if (!quiet && !isStill() && sprite.current) { const r = sprite.current.getBoundingClientRect(); sparkle(r.left + scrollX + r.width / 2, r.top + scrollY + r.height * 0.35, false, "#9be37a"); }
  };
  // the "+1" leaves the Next button and flies to the sprite (still and reduced motion: no flight, the bubble line says it)
  const flyPoint = () => {
    const b = document.querySelector(".gd-bar .gd-next")?.getBoundingClientRect(), s = sprite.current?.getBoundingClientRect();
    if (!b || !s || isStill()) return;
    const el = document.createElement("span");
    el.className = "gd-plus"; el.textContent = "+1"; el.setAttribute("aria-hidden", "true");
    el.style.left = `${b.left + b.width / 2}px`; el.style.top = `${b.top}px`;
    document.body.appendChild(el);
    const dx = s.left + s.width / 2 - (b.left + b.width / 2), dy = s.top - b.top;
    el.animate([{ transform: "translate(-50%, 0)", opacity: 1 }, { transform: `translate(calc(-50% + ${dx}px), ${dy}px)`, opacity: 0 }], { duration: 900, easing: "cubic-bezier(.2,.8,.3,1)" }).onfinish = () => el.remove();
  };
  // choosing a way to read moves the walk on to the first stop, so the reader never has to press Next as well
  const pickMode = (id) => { set(READ, id); setReadMode(id); window.dispatchEvent(new Event("relish-guide-read")); go(at + 1); };
  const go = (i) => {
    if (!stops.length) return;
    move.current?.finish();                                  // Next always answers at once
    stopVoice.current?.(); stopVoice.current = null;         // and the voice stops at once
    if (i > at) { finishPart(stop); visited.current.add(stop.id); }
    // +1 nourishment for each new stop reached going forward: once per article and stop (the ledger keeps it once), never on quiet pages
    if (i > at && i < stops.length && !quiet && stops[i]) {
      if (earn("step", `${pathname}:${stops[i].id}`, list.page)) flyPoint();
    }
    if (i >= stops.length) {
      setDone(true);
      const careLast = !!stop?.safe;
      // the care message keeps the screen: no cheer and no "well done" over a helpline
      if (!careLast) setExtra(cheerFor("finish", quiet, look.body));
      if (!quiet && !careLast && !isStill()) { setPose("cheer"); later(() => setPose("idle"), 1600); }
      window.dispatchEvent(new CustomEvent("relish-guide-done", { detail: { page: list.page, visited: [...visited.current] } }));
      return;
    }
    resumed.current = false;
    setDone(false);
    setAt(Math.max(0, i));
  };

  // tapping softened text moves the focus there
  useEffect(() => {
    if (!active) return undefined;
    const click = (ev) => {
      const t = ev.target;
      if (!t.closest?.("[data-gd-dim]") || !t.closest("main")) return;
      let best = -1, depth = -1;
      stops.forEach((s, i) => {
        const c = chunkOf(s), k = keyOf(s, c);
        const hit = k?.contains(t) ? k : c?.contains(t) ? c : null;
        if (!hit) return;
        let d = 0; for (let e = hit; e; e = e.parentElement) d++;
        if (hit === k) d += 1000;
        if (d > depth) { depth = d; best = i; }
      });
      if (best >= 0) { move.current?.finish(); setDone(false); setAt(best); }
    };
    document.addEventListener("click", click);
    return () => document.removeEventListener("click", click);
  }, [active, stops]);

  const asking = useSyncExternalStore(onTurn, () => holderNow() === "welcome", () => false);   // the first-visit questions have the screen to themselves
  // the offer waits for its turn, so it never sits on the first-visit questions or beside another card (src/ui/turns.js)
  // cutesy visitors keep the greeter after the card (presence): it stays beside the title, with its idle acts, and the
  // walk-through stays a choice. Grounded visitors ("leave it professional") get no greeter once they have answered.
  const [worldNow] = useWorld();
  const presence = worldNow === "cozy" && mode === "off" && pathname.startsWith("/articles/");
  const wantOffer = (mode == null || presence) && !!list && ready && calm < 3 && !busy;
  // on a first-time reader's article the hello keeps its place in line while the steps load, so a later card
  // cannot slip in ahead of it on a slow phone (given up after 5 s if the page turns out to have no steps)
  const [early, setEarly] = useState(true);
  useEffect(() => { setEarly(true); const id = setTimeout(() => setEarly(false), 5000); return () => clearTimeout(id); }, [pathname]);
  const reserve = early && mode == null && calm < 3 && !busy && pathname.startsWith("/articles/");
  const offer = useTurn("guide", wantOffer || active || reserve) && wantOffer;   // and it keeps the turn while the walk is on
  const showChip = !asking && !!list && ready && calm < 3 && !busy && (mode === "off" || paused);
  // the flying hello: on articles, where motion is welcome (the model where the device can run it, the drawn poses
  // where it cannot); everywhere else, the card
  const [idle, setIdle] = useState(false);
  useEffect(() => whenIdle(() => setIdle(true)), []);
  const hello = idle && !quiet && !isStill() && pathname.startsWith("/articles/");
  // chosen once per page and look: if the model turns out too slow mid-hello, the entrance must not start again
  const helloPick = useRef(null), helloKey = `${pathname}|${look.body}|${look.costume}`;
  if (hello && helloPick.current?.key !== helloKey) helloPick.current = { key: helloKey, C: has3D(look.body, look.costume) && canLive() ? Greeting : FlatGreeting };
  const Hello = helloPick.current?.C || FlatGreeting;
  const n = stops.length;
  const label = useMemo(() => {
    if (!view) return "";
    const s = view.stop;
    if (s.kind === "plan") return `Your plan · ${+s.id.split(".")[1] + 1} of ${stops.filter((x) => x.kind === "plan").length}`;
    return s.label || "";
  }, [view, stops]);

  // follow-along: when the reader scrolls the guide's spot out of view, a still note says where it is, with one tap back.
  useEffect(() => {
    if (!active || !view) { setAway(0); setTucked(false); return undefined; }
    let raf = 0;
    const check = () => {
      raf = 0;
      const sp = spot.current; if (!sp) return;
      const top = sp.y - scrollY, bottom = top + cell;
      const banner = document.querySelector(".rl-top")?.getBoundingClientRect().bottom ?? 0;
      setAway(bottom <= banner ? -1 : top >= innerHeight ? 1 : 0);
      // manners: the sprite or its bubble never sits under the top banner. If any part of either is in the band, both
      // tuck away (hidden, not moved); the reader's scroll is not touched, and the follow-along note gives the way back.
      const hit = (r) => r && r.top < banner && r.bottom > 0 && r.height > 0;
      const bub = bubble.current?.getBoundingClientRect();
      setTucked(!!banner && (hit({ top, bottom }) || hit(bub)));
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(check); };
    check();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => { if (raf) cancelAnimationFrame(raf); window.removeEventListener("scroll", on); window.removeEventListener("resize", on); };
  }, [active, view, cell]);

  if (typeof document === "undefined" || !list) return null;
  // what the bubble would say, and whether the highlighted passage already says it (then the bubble stays away)
  const sayLine = view && view.stop.kind !== "title" ? (readMode === "research" && view.stop.say ? view.stop.say : view.line) : "";
  const sayOnPage = !!(view && sayLine && squash(view.sentence || "").includes(squash(sayLine)));
  const speakIcon = <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor" /><path d="M16 8.5a4.5 4.5 0 0 1 0 7M18.5 6a8 8 0 0 1 0 12" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>;
  return createPortal(
    <>
      {active && view && (
        <div className={"gd-layer" + (quiet ? " is-quiet" : "")} data-no-gloss>
          <div ref={sprite} data-gd-motion={PERSONALITY[look.body]?.motion || "bob"} className={"gd-sprite" + (isStill() ? "" : " is-moving") + (cheer ? " is-cheer" : "")} style={{ width: cell, height: cell }}>
            <Sprite body={look.body} costume={look.costume} pose={pose} size={cell} live />
            <button type="button" className="gd-poke" onClick={() => { setChoosing(false); setEditing((e) => !e); }} aria-label="Change how your guide looks"
              style={{ left: `${m.box[0] * 100}%`, top: `${m.box[1] * 100}%`, width: `${(m.box[2] - m.box[0]) * 100}%`, height: `${(m.feet - m.box[1]) * 100}%` }} />
          </div>
          <div ref={bubble} className={"gd-bubble" + (tucked || away !== 0 ? " is-tucked" : "")}>
            {label && <p className="gd-bubble-label">{label}</p>}
            {view.stop.kind === "title" ? (
              <div className="gd-modes" role="group" aria-label="How do you want to read this?">
                <p className="gd-bubble-say">How do you want to read this?</p>
                {READ_MODES.map(([id, label]) => (
                  <button key={id} type="button" aria-pressed={readMode === id} onClick={() => pickMode(id)}>{label}</button>
                ))}
              </div>
            ) : (
              <p className="gd-bubble-say" hidden={sayOnPage || !sayLine}>{sayLine}</p>
            )}
            {view.stop.kind !== "title" && readMode === "learn" && view.stop.say && <p className="gd-bubble-more">{view.stop.say}</p>}
            {extra && <p className="gd-bubble-extra">{extra}</p>}
            {voiceSupported() && (
              <button type="button" className="gd-voice" aria-pressed={voice} onClick={() => { setVoice(!voice); setChoosing(false); }} aria-label={voice ? "Reading aloud is on" : "Read aloud"} title={voice ? "Reading aloud is on" : "Read aloud"}>{speakIcon}</button>
            )}
            {voiceSupported() && voice && (
              <div className="gd-voice-row">
                <span className="gd-reading" role="status">{speaking ? (readPaused ? "Reading aloud (paused)" : "Reading aloud") : "Reading aloud is on"}</span>
                {speaking
                  ? <>
                      <button type="button" onClick={() => { if (readPaused) { stopVoice.current?.resume?.(); setReadPaused(false); } else { stopVoice.current?.pause?.(); setReadPaused(true); } }}>{readPaused ? "Play" : "Pause"}</button>
                      <button type="button" onClick={() => { stopVoice.current?.(); stopVoice.current = null; window.speechSynthesis?.cancel(); setSpeaking(false); setReadPaused(false); setNarrating(false); }}>Stop</button>
                    </>
                  : <button type="button" onClick={hear}>Play</button>}
                <button type="button" aria-expanded={choosing} aria-haspopup="dialog" onClick={() => { setEditing(false); setChoosing((c) => !c); }}>Voice</button>
              </div>
            )}
            {view.stop.tool && !done && <button type="button" className="gd-try" onClick={() => setPaused(true)}>Try it</button>}
          </div>
        </div>
      )}
      {active && voice && choosing && <VoiceChooser voices={voices} onVoices={setVoices} onClose={() => setChoosing(false)} onHear={hear} />}
      {active && view && away !== 0 && !editing && (
        <button type="button" className={"gd-away " + (away < 0 ? "is-up" : "is-down")} onClick={() => {
          const sp = spot.current; if (sp) window.scrollTo({ top: Math.max(0, sp.y - innerHeight * 0.35), behavior: isStill() ? "auto" : "smooth" });
          setAway(0);
        }}>
          <span aria-hidden="true">{away < 0 ? "↑" : "↓"}</span> We were here
        </button>
      )}
      {active && editing && !choosing && <Look readMode={readMode} readModes={READ_MODES} onReadMode={(id) => { set(READ, id); setReadMode(id); }} onClose={() => { setEditing(false); sprite.current?.querySelector(".gd-poke")?.focus(); }} />}
      {active && (
        <nav className="gd-bar" aria-label="Reading guide" data-no-gloss>
          <div className="gd-progress" aria-hidden="true"><span style={{ width: `${((done ? n : at + 1) / n) * 100}%` }} /></div>
          <button type="button" className="gd-off" onClick={() => setMode("off")} aria-label="Turn off the reading guide"><Sprite body={look.body} costume={look.costume} size={34} /><span>Off</span></button>
          <button type="button" className="gd-back" onClick={() => go(at - 1)} disabled={at === 0 && !done}>Back</button>
          <span className="gd-count" aria-live="polite">{done ? "Done" : `${at + 1} of ${n}`}</span>
          {done
            ? <button type="button" className="gd-next" onClick={() => { setDone(false); setExtra(""); setAt(0); }}>Start again</button>
            : <button type="button" className="gd-next" onClick={() => go(at + 1)}>{at === n - 1 ? "Finish" : "Next"}</button>}
        </nav>
      )}
      {offer && hello && (
        <Suspense fallback={null}><Hello key={pathname} body={look.body} costume={look.costume} stay={worldNow === "cozy"} card={mode == null} onWalk={() => setMode("on")} onRead={() => setMode("off")} /></Suspense>
      )}
            {offer && !hello && idle && !presence && (
        <aside className="gd-offer is-hello" aria-label="Reading guide" data-no-gloss data-gd-entrance={PERSONALITY[look.body]?.entrance || "fly"}>
          <Sprite body={look.body} costume={look.costume} size={72} />
          <div>
            <p><b>Want a walk through this page?</b></p>
            <div className="gd-offer-actions">
              <button type="button" className="gd-next" onClick={() => setMode("on")}>Walk me through</button>
              <button type="button" className="gd-plain" onClick={() => setMode("off")}>I'll read myself</button>
            </div>
          </div>
        </aside>
      )}
      {showChip && (
        <button type="button" className="gd-chip" onClick={() => { setPaused(false); setMode("on"); }} aria-label="Turn on the reading guide">
          <Sprite body={look.body} costume={look.costume} size={38} /><span>Guide</span>
        </button>
      )}
    </>,
    document.body,
  );
}

// A fault in the guide must never take the page with it: it removes the guide only, and cleans up what it marked.
class Boundary extends Component {
  constructor(p) { super(p); this.state = { err: null }; }
  static getDerivedStateFromError(err) { return { err }; }
  componentDidCatch(err) {
    console.warn("reading guide stopped:", err?.message);
    document.querySelectorAll("[data-gd-dim],[data-gd-key],[data-gd-chunk]").forEach((e) => { e.removeAttribute("data-gd-dim"); e.removeAttribute("data-gd-key"); e.removeAttribute("data-gd-chunk"); });
    document.body.removeAttribute("data-gd-on"); document.documentElement.style.removeProperty("--gd-gap");
  }
  render() { return this.state.err ? null : this.props.children; }
}

// Find a stop's block. Articles and nutrients use CSS selectors; other pages name a heading by its own text
// (stop.h), so the list survives class-name changes: the block is the heading's section, the key its first paragraph.
const norm = (t) => (t || "").replace(/\s+/g, " ").trim();
const shown = (el) => { for (let e = el; e && e !== document.body; e = e.parentElement) if (getComputedStyle(e).display === "none") return false; return true; };
function headingOf(text) {
  const want = norm(text);
  return [...document.querySelectorAll("h1, h2, h3, summary, legend")].find((h) => !h.closest("nav, footer, .rl-top, .rl-foot") && norm(h.innerText) === want && shown(h)) || null;
}
function chunkOf(stop) {
  if (stop.chunk) return document.querySelector(stop.chunk);
  const h = stop.h && headingOf(stop.h);
  if (!h) return null;
  return h.closest("details, section, article, fieldset, [data-group], li") || h.parentElement;
}
function keyOf(stop, chunk) {
  if (stop.key) return document.querySelector(stop.key) || chunk;
  if (!stop.h || !chunk) return chunk;
  const want = norm(typeof stop.say === "string" ? stop.say : "");
  const ps = [...chunk.querySelectorAll("p, li, dd, figcaption")].filter(shown);
  return (want && ps.find((p) => norm(p.innerText).includes(want))) || ps[0] || headingOf(stop.h) || chunk;
}

export default function Guide() { return <Boundary><GuideInner /></Boundary>; }
