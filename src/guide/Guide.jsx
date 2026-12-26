// The reading guide (Amit, 25 Dec 2026): a small cardamom sprite hops from key sentence to key sentence. Tap Next and
// the page moves itself, a closed part opens, the sentence is highlighted, the sprite says it in a bubble, and
// everything else softens (still readable, at least 4.5:1). One switch turns it all off; off is the ordinary page.
// It runs on any route that has a step list (src/guide/steps.js). Nothing is sent anywhere; three device settings:
//   relish.guide        "on" | "off" (unset = offer it once, never force it)
//   relish.guide.voice  "1" = read the bubble aloud with the browser's own voice (off until turned on)
// Calm levels 1-2 and reduced motion: no hops or bobbing, the sprite simply appears. Calm level 3 ("one thing at a
// time") has its own stepper, so the guide stands aside there. Quiet lists (eating disorders, crisis help, grief):
// no celebration, no points, helplines never dimmed.
import { Component, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useLocation } from "react-router-dom";
import { loadSteps } from "./steps.js";
import Sprite from "./Sprite.jsx";
import { markFoldRead } from "../ui/Fold.jsx";
import { EVENT as NOURISH, WHY, isHidden as pointsHidden } from "../insights/nourish.js";
import "./guide.css";

const MODE = "relish.guide", VOICE = "relish.guide.voice";
const get = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
const set = (k, v) => { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch { /* private mode */ } };
const SAFE = ".ar2-care, [data-gd-safe], .sf-card, .help-card";
const VOICES = ["sister", "quick", "easy", "playful", "deep"];
const isStill = () => typeof window !== "undefined" && (!!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
  || Number(document.documentElement.dataset.calm || 0) >= 1 || document.documentElement.dataset.still !== undefined);
const calmLevel = () => Number(document.documentElement.dataset.calm || 0);

/** Text nodes of `el` that are actually shown (the other world's words are display:none). */
function shownText(el) {
  const nodes = [], seen = new Map();
  // shown = no ancestor (up to el) is display:none; spans with display:contents have no box but their words show
  const shown = (e) => {
    if (!e || e === el.parentElement) return true;
    if (seen.has(e)) return seen.get(e);
    const v = getComputedStyle(e).display !== "none" && shown(e.parentElement);
    seen.set(e, v); return v;
  };
  const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, {
    acceptNode: (n) => (shown(n.parentElement) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT),
  });
  for (let n = walk.nextNode(); n; n = walk.nextNode()) nodes.push(n);
  return { nodes, text: nodes.map((n) => n.nodeValue).join("") };
}
const squash = (s) => s.replace(/\s+/g, " ").trim();
/** The words this step says: the version that is on screen, else the first sentence actually shown. */
function wordsFor(stop, key) {
  const shown = squash(shownText(key).text);
  const cands = typeof stop.say === "string" ? [stop.say] : stop.say ? VOICES.map((v) => stop.say[v]).filter(Boolean) : [];
  const hit = cands.find((c) => shown.includes(squash(c)));
  if (hit) return { text: hit, onPage: true };
  const first = (shown.match(/^.*?[.!?](?=\s|$)/) || [shown])[0];
  return { text: first.slice(0, 260), onPage: !!first };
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
/** Soften everything in main except the chunk, its ancestors, and anything holding a helpline. */
function dimAround(chunk) {
  const marked = [];
  const main = chunk.closest("main") || document.querySelector("main");
  const mark = (el) => {
    if (el.matches(SAFE)) return;
    if (el.querySelector(SAFE)) { [...el.children].forEach(mark); return; }
    el.setAttribute("data-gd-dim", ""); marked.push(el);
  };
  for (let el = chunk; el && el !== main && el.parentElement; el = el.parentElement)
    for (const sib of el.parentElement.children) if (sib !== el && !/^(SCRIPT|STYLE)$/.test(sib.tagName)) mark(sib);
  return () => marked.forEach((e) => e.removeAttribute("data-gd-dim"));
}

function GuideInner() {
  const { pathname } = useLocation();
  const [mode, setModeState] = useState(() => (typeof window === "undefined" ? null : get(MODE)));
  const [voice, setVoiceState] = useState(() => (typeof window === "undefined" ? false : get(VOICE) === "1"));
  const [list, setList] = useState(null);
  const [at, setAt] = useState(0);
  const [done, setDone] = useState(false);
  const [paused, setPaused] = useState(false);        // a tool step said "try it": the sprite steps aside on this page
  const [calm, setCalm] = useState(0);
  const [view, setView] = useState(null);             // { stop, say, key, chunk }
  const [pose, setPose] = useState("idle");
  const [speaking, setSpeaking] = useState(false);
  const [earned, setEarned] = useState(null);
  const [ready, setReady] = useState(false);          // the first stop's block exists on the page
  const sprite = useRef(null), bubble = useRef(null), last = useRef(null), timers = useRef([]);
  const visited = useRef(new Set());

  const setMode = (m) => { set(MODE, m); setModeState(m); };
  const setVoice = (v) => { set(VOICE, v ? "1" : null); setVoiceState(v); if (!v) window.speechSynthesis?.cancel(); };
  const later = (fn, ms) => { timers.current.push(setTimeout(fn, ms)); };
  const clearTimers = () => { timers.current.forEach(clearTimeout); timers.current = []; };

  // the page's steps
  useEffect(() => {
    let live = true;
    setList(null); setAt(0); setDone(false); setPaused(false); setView(null); setReady(false); setEarned(null); visited.current = new Set();
    loadSteps(pathname).then((l) => { if (live) setList(l && l.stops?.length ? l : null); });
    return () => { live = false; };
  }, [pathname]);

  // wait for the page to draw its first block (pages load lazily)
  useEffect(() => {
    if (!list) return undefined;
    let n = 0;
    const id = setInterval(() => { if (document.querySelector(list.stops[0].chunk) || ++n > 40) { setReady(!!document.querySelector(list.stops[0].chunk)); clearInterval(id); } }, 150);
    return () => clearInterval(id);
  }, [list]);

  // the calm button's level (level 3 has its own stepper)
  useEffect(() => {
    const read = () => setCalm(calmLevel());
    read();
    const mo = new MutationObserver(read); mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-calm", "data-still"] });
    return () => mo.disconnect();
  }, []);

  // the page's own intro (src/tabintro) and first-visit tour come first: the guide waits until they are gone
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    const look = () => setBusy(!!document.querySelector(".ti, .tt"));
    look(); const id = setInterval(look, 500);
    return () => clearInterval(id);
  }, []);

  const active = mode === "on" && !!list && ready && calm < 3 && !paused && !busy;
  const stops = list?.stops || [];
  const stop = stops[Math.min(at, stops.length - 1)];

  // body flag: moves the calm button above the guide bar, adds room at the foot of the page
  useEffect(() => {
    if (!active) return undefined;
    document.body.setAttribute("data-gd-on", "");
    return () => document.body.removeAttribute("data-gd-on");
  }, [active]);

  // 1. prepare the block: open it, mark it, soften the rest, work out the words
  useLayoutEffect(() => {
    if (!active || !stop) { setView(null); return undefined; }
    const chunk = document.querySelector(stop.chunk);
    if (!chunk) { setView(null); return undefined; }
    if (stop.open) { const d = document.querySelector(stop.open); if (d && d.tagName === "DETAILS" && !d.open) d.open = true; }
    const key = (stop.key && document.querySelector(stop.key)) || chunk;
    chunk.setAttribute("data-gd-chunk", ""); key.setAttribute("data-gd-key", "");
    const hadTab = key.hasAttribute("tabindex"); if (!hadTab) key.setAttribute("tabindex", "-1");
    const undim = dimAround(chunk);
    setView({ stop, chunk, key, say: wordsFor(stop, key).text });
    return () => {
      undim(); chunk.removeAttribute("data-gd-chunk"); key.removeAttribute("data-gd-key"); if (!hadTab) key.removeAttribute("tabindex");
      document.documentElement.style.removeProperty("--gd-gap");
    };
  }, [active, stop]);

  // 2. place the bubble and sprite in the gap above the sentence, scroll there, move focus, highlight, speak, hop
  const place = useCallback((scroll) => {
    if (!view || !bubble.current) return;
    const root = document.documentElement, still = isStill();
    const phone = window.innerWidth < 720, size = phone ? 56 : 68;
    const kr0 = view.key.getBoundingClientRect();
    const gutter = kr0.left - 16;
    const side = !phone && gutter >= size + 12;                    // desktop: the sprite stands in the margin
    const bw = side ? Math.min(kr0.width, 560) : Math.max(160, kr0.width - size - 8);
    bubble.current.style.width = bw + "px";
    const bh = bubble.current.offsetHeight;
    const gap = Math.max(bh, side ? 0 : size) + 14;
    root.style.setProperty("--gd-gap", gap + "px");
    const kr = view.key.getBoundingClientRect();                   // after the gap is applied
    const top = kr.top + window.scrollY - gap + 4;
    const left = kr.left + window.scrollX;
    bubble.current.style.transform = `translate(${side ? left : left + size + 8}px, ${top}px)`;
    const sx = side ? left - size - 12 : left, sy = side ? top + Math.max(0, bh - size) : top + Math.max(0, bh - size);
    const el = sprite.current;
    if (el) {
      el.style.width = el.style.height = size + "px";
      const to = `translate(${sx}px, ${sy}px)`;
      const from = last.current;
      el.style.transform = to;
      if (scroll && from && from !== to && !still && el.animate) {
        const [fx, fy] = from.match(/-?[\d.]+/g).map(Number);
        const lift = Math.min(140, 40 + Math.abs(sy - fy) * 0.15);
        setPose("hop");
        el.animate([
          { transform: from },
          { transform: `translate(${(fx + sx) / 2}px, ${Math.min(fy, sy) - lift}px) rotate(${sx > fx ? 8 : -8}deg)`, offset: 0.5 },
          { transform: `${to} scale(1.08, .86)`, offset: 0.88 },
          { transform: to },
        ], { duration: 620, easing: "cubic-bezier(.3,.7,.4,1)" });
      }
      last.current = to;
    }
    if (scroll) {
      const want = Math.max(0, top - Math.min(140, window.innerHeight * 0.18));
      window.scrollTo({ top: want, behavior: still ? "auto" : "smooth" });
    }
  }, [view]);

  useLayoutEffect(() => {
    if (!view) return undefined;
    clearTimers();
    place(true);
    try { view.key.focus({ preventScroll: true }); } catch { /* old browser */ }
    // highlight the sentence itself (CSS Custom Highlight API; without it the bubble alone carries the words)
    let hl = null;
    if (window.CSS?.highlights && window.Highlight) {
      const r = rangeOf(view.key, view.say);
      if (r) { hl = new window.Highlight(r); CSS.highlights.set("gd-say", hl); }
    }
    // pose: hop (if moving), then talk while the bubble is new, then idle
    const still = isStill();
    const talkMs = Math.min(2600, 500 + view.say.split(/\s+/).length * 110);
    later(() => {
      if (still) { setPose("idle"); return; }
      let flip = 0; const id = setInterval(() => setPose(flip++ % 2 ? "idle" : "speak"), 150);
      later(() => { clearInterval(id); setPose("idle"); }, talkMs);
      timers.current.push(id);
    }, still ? 0 : 620);
    if (voice && window.speechSynthesis) {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(view.say);
      u.onstart = () => setSpeaking(true); u.onend = u.onerror = () => setSpeaking(false);
      window.speechSynthesis.speak(u);
    }
    return () => { clearTimers(); if (hl) CSS.highlights.delete("gd-say"); };
  }, [view]);  // eslint-disable-line react-hooks/exhaustive-deps

  // keep everything in place when the page reflows (fonts, pictures, a word card opening)
  useEffect(() => {
    if (!view) return undefined;
    let raf = 0;
    const again = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => place(false)); };
    const ro = new ResizeObserver(again); ro.observe(document.body);
    window.addEventListener("resize", again);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); window.removeEventListener("resize", again); };
  }, [view, place]);

  // idle blink
  useEffect(() => {
    if (!active || isStill()) return undefined;
    const id = setInterval(() => setPose((p) => (p === "idle" ? "blink" : p)), 3600);
    const id2 = setInterval(() => setPose((p) => (p === "blink" ? "idle" : p)), 3600 + 160);
    return () => { clearInterval(id); clearInterval(id2); };
  }, [active]);

  // stop speaking whenever the guide goes away
  useEffect(() => { if (!active) { window.speechSynthesis?.cancel(); setSpeaking(false); } }, [active]);
  useEffect(() => () => window.speechSynthesis?.cancel(), [pathname]);

  // points earned while the guide is on: one plain line in the bubble
  useEffect(() => {
    const on = (e) => { if (e.detail?.n && !pointsHidden()) { setEarned(e.detail); if (!list?.quiet && !isStill()) { setPose("cheer"); later(() => setPose("idle"), 1400); } } };
    window.addEventListener(NOURISH, on);
    return () => window.removeEventListener(NOURISH, on);
  }, [list]);  // eslint-disable-line react-hooks/exhaustive-deps

  const finishPart = (s) => { if (s?.read) { markFoldRead(s.read, true); window.dispatchEvent(new CustomEvent("rl-fold-read", { detail: s.read })); } };
  const go = (i) => {
    if (!stops.length) return;
    if (i > at) { finishPart(stop); visited.current.add(stop.id); }
    if (i >= stops.length) {
      finishPart(stop);
      setDone(true);
      if (!list.quiet && !isStill()) { setPose("cheer"); later(() => setPose("idle"), 1600); }
      window.dispatchEvent(new CustomEvent("relish-guide-done", { detail: { page: list.page, visited: [...visited.current] } }));
      return;
    }
    setDone(false); setEarned(null);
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
        const k = (s.key && document.querySelector(s.key)) || document.querySelector(s.chunk);
        const c = document.querySelector(s.chunk);
        const hit = k?.contains(t) ? k : c?.contains(t) ? c : null;
        if (!hit) return;
        let d = 0; for (let e = hit; e; e = e.parentElement) d++;
        if (hit === k) d += 1000;
        if (d > depth) { depth = d; best = i; }
      });
      if (best >= 0) { setDone(false); setAt(best); }
    };
    document.addEventListener("click", click);
    return () => document.removeEventListener("click", click);
  }, [active, stops]);

  const quiet = !!list?.quiet;
  const offer = mode == null && !!list && ready && calm < 3 && !busy;
  const showChip = !!list && ready && calm < 3 && !busy && (mode === "off" || paused);
  const n = stops.length;
  const label = useMemo(() => {
    if (!view) return "";
    const s = view.stop;
    if (s.kind === "plan") return `Your plan · ${+s.id.split(".")[1] + 1} of ${stops.filter((x) => x.kind === "plan").length}`;
    if (s.label) return s.label;
    const h = view.chunk.querySelector("h2, h3, .rl-fold-title");
    return h ? squash(h.innerText).slice(0, 60) : "";
  }, [view, stops]);

  if (typeof document === "undefined" || !list) return null;
  return createPortal(
    <>
      {active && view && (
        <div className="gd-layer" data-no-gloss>
          <div ref={sprite} className={"gd-sprite" + (isStill() ? "" : " is-moving")} aria-hidden="true"><Sprite pose={pose} size={window.innerWidth < 720 ? 56 : 68} /></div>
          <div ref={bubble} className="gd-bubble">
            {label && <p className="gd-bubble-label">{label}</p>}
            <p className="gd-bubble-say">{done ? (quiet ? "That is the whole page. Take your time with any part." : "That's every part. Nicely read.") : view.say}</p>
            {earned && <p className="gd-bubble-earn">+{earned.n} nourishment, {WHY[earned.kind]}.</p>}
            {view.stop.tool && !done && <button type="button" className="gd-try" onClick={() => setPaused(true)}>Try it</button>}
            {"speechSynthesis" in window && (
              <div className="gd-voice">
                <button type="button" aria-pressed={voice} onClick={() => setVoice(!voice)}>{voice ? "Reading aloud: on" : "Read aloud"}</button>
                {speaking && <button type="button" onClick={() => { window.speechSynthesis.cancel(); setSpeaking(false); }}>Stop</button>}
              </div>
            )}
          </div>
        </div>
      )}
      {active && (
        <nav className="gd-bar" aria-label="Reading guide" data-no-gloss>
          <div className="gd-progress" aria-hidden="true"><span style={{ width: `${((done ? n : at + 1) / n) * 100}%` }} /></div>
          <button type="button" className="gd-off" onClick={() => setMode("off")} aria-label="Turn off the reading guide"><Sprite size={30} /><span>Off</span></button>
          <button type="button" className="gd-back" onClick={() => go(at - 1)} disabled={at === 0 && !done}>Back</button>
          <span className="gd-count" aria-live="polite">{done ? "Done" : `${at + 1} of ${n}`}</span>
          {done
            ? <button type="button" className="gd-next" onClick={() => { setDone(false); setAt(0); }}>Start again</button>
            : <button type="button" className="gd-next" onClick={() => go(at + 1)}>{at === n - 1 ? "Finish" : "Next"}</button>}
        </nav>
      )}
      {offer && (
        <aside className="gd-offer" aria-label="Reading guide" data-no-gloss>
          <Sprite size={56} />
          <div>
            <p><b>Hi, I'm Ela.</b> Want me to walk you through this page, one bit at a time? Tap Next, no scrolling.</p>
            <div className="gd-offer-actions">
              <button type="button" className="gd-next" onClick={() => setMode("on")}>Walk me through</button>
              <button type="button" className="gd-plain" onClick={() => setMode("off")}>I'll read myself</button>
            </div>
          </div>
        </aside>
      )}
      {showChip && (
        <button type="button" className="gd-chip" onClick={() => { setPaused(false); setMode("on"); }} aria-label="Turn on the reading guide">
          <Sprite size={34} /><span>Guide</span>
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
export default function Guide() { return <Boundary><GuideInner /></Boundary>; }
