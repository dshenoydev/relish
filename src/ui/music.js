// Site music (docs/music.md). One quiet theme per page from src/content/music.json, off by default. The on/off choice
// is a per-viewer convenience in localStorage. Nothing plays before a user gesture on this page view: turning it on is
// a click, and a viewer who left it on last time hears nothing until they first tap or press a key. One track at a
// time, cross-faded on route change; the audio context suspends while the tab is hidden. With data saver on
// (navigator.connection.saveData) no music file is fetched: the synth version plays if the theme has one.
// The synth (src/ui/musicSynth.js) is loaded only when it is first needed. A theme may have `byWorld: { real, cozy }`
// variants (own synth / file / title); flipping the world toggle cross-fades between them.
import { useSyncExternalStore } from "react";
import MANIFEST from "../content/music.json";

const KEY = "relish-music";
const FADE = 1.2;                    // seconds, each side of a cross-fade
const VOLUME = MANIFEST.volume ?? 0.35;
const hasWindow = typeof window !== "undefined";

let on = false;
try { on = localStorage.getItem(KEY) === "1"; } catch { /* storage blocked */ }
let unlocked = false;                // a user gesture happened on this page view
let path = hasWindow ? window.location.pathname : "/";
let current = null;                  // { id, gain, stop, el, dead }
let ctx = null;
let master = null;
const subs = new Set();
const emit = () => subs.forEach((f) => f());
const subscribe = (f) => { subs.add(f); return () => subs.delete(f); };

function match(pat, p) {
  const q = p.replace(/\/+$/, "") || "/";
  if (pat === "*") return true;
  if (pat.endsWith("/*")) { const b = pat.slice(0, -2); return q === b || q.startsWith(b + "/"); }
  return q === pat;
}
const world = () => (hasWindow && document.documentElement.dataset.world === "cozy" ? "cozy" : "real");
/** the manifest theme for a path in a world, or null (silence). A theme with `byWorld` returns that world's variant
 *  merged over the theme; `key` (id + world) is what a cross-fade compares. */
export function themeFor(pathname, w = world()) {
  for (const r of MANIFEST.routes) {
    if (!match(r.path, pathname || "/")) continue;
    const t = MANIFEST.themes[r.theme];
    if (!t) return null;
    if (!t.byWorld) return { ...t, key: t.id };
    const vw = t.byWorld[w] ? w : "real";
    return { ...t, ...t.byWorld[vw], id: t.id, world: vw, key: `${t.id}-${vw}` };
  }
  return null;
}

const saveData = () => { try { return !!navigator.connection?.saveData; } catch { return false; } };

function audio() {
  if (ctx) return ctx;
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain();
    master.gain.value = VOLUME;
    const comp = ctx.createDynamicsCompressor();
    master.connect(comp).connect(ctx.destination);
  } catch { ctx = null; master = null; }
  return ctx;
}

function fadeOut(track) {
  if (!track) return;
  track.dead = true;
  const t = ctx.currentTime;
  const g = track.gain.gain;
  g.cancelScheduledValues(t);
  g.setValueAtTime(Math.max(0.0001, g.value), t);
  g.linearRampToValueAtTime(0.0001, t + FADE);
  setTimeout(() => {
    try { track.stop?.(); } catch { /* already stopped */ }
    try { track.gain.disconnect(); } catch { /* already gone */ }
  }, FADE * 1000 + 120);
}

function startSynth(track, th) {
  import("./musicSynth.js").then((m) => {
    if (track.dead || !ctx) return;
    const p = m.play(ctx, th.synth, track.gain);
    track.stop = () => p.stop();
  }).catch(() => { /* offline or blocked: stay silent */ });
}

function startFile(track, th) {
  const el = new Audio();
  el.preload = "none";
  el.loop = true;
  el.src = th.file;
  let src = null;
  try { src = ctx.createMediaElementSource(el); src.connect(track.gain); } catch { el.volume = VOLUME; }
  const fallback = () => { if (track.dead) return; track.stop?.(); track.el = null; if (th.synth) startSynth(track, th); };
  el.addEventListener("error", fallback, { once: true });
  track.el = el;
  track.stop = () => { el.pause(); el.removeAttribute("src"); el.load(); try { src?.disconnect(); } catch { /* gone */ } };
  el.play().catch(fallback);
}

function sync() {
  if (!hasWindow) return;
  const th = on ? themeFor(path) : null;
  const want = th?.key || null;
  if ((current?.id || null) === want) return;
  if (want && (!unlocked || document.hidden)) return;   // wait for a gesture / for the tab to come back
  const a = want ? audio() : ctx;
  if (!a) return;
  if (current) fadeOut(current);
  current = null;
  document.documentElement.dataset.music = want || "";
  if (!want) return;
  if (a.state === "suspended") a.resume().catch(() => {});
  const gain = a.createGain();
  gain.gain.setValueAtTime(0.0001, a.currentTime);
  gain.gain.linearRampToValueAtTime(1, a.currentTime + FADE);
  gain.connect(master);
  const track = { id: want, gain, stop: null, el: null, dead: false };
  current = track;
  if (th.file && !saveData()) startFile(track, th);
  else if (th.synth) startSynth(track, th);
}

/** turn music on or off. Call it from a click (that click is the gesture that lets audio start). */
export function setMusic(v) {
  on = !!v;
  try { localStorage.setItem(KEY, on ? "1" : "0"); } catch { /* storage blocked */ }
  if (on) { unlocked = true; const a = audio(); if (a?.state === "suspended") a.resume().catch(() => {}); }
  sync();
  emit();
}
/** the router tells music where we are (src/App.jsx) */
export function setMusicRoute(pathname) {
  if (pathname === path) return;
  path = pathname;
  sync();
  emit();
}
export const useMusic = () => useSyncExternalStore(subscribe, () => on, () => false);
/** the title of the theme for the current page ("" when the page is quiet) */
export const useMusicTitle = () => useSyncExternalStore(subscribe, () => themeFor(path)?.title || "", () => "");

if (hasWindow) {
  // a viewer who left music on last visit: start on their first gesture, never before. The listener stays: some key
  // presses (Shift, Ctrl) don't count as a gesture to the browser, so a later one resumes a context still suspended.
  const gesture = () => {
    unlocked = true;
    if (!on || document.hidden) return;
    if (ctx?.state === "suspended") ctx.resume().catch(() => {});
    sync();
  };
  ["pointerdown", "keydown", "touchend"].forEach((e) => window.addEventListener(e, gesture, { capture: true, passive: true }));
  // the world toggle (src/ui/world.jsx sets <html data-world>): cross-fade to that world's variant
  new MutationObserver(() => { if (on) sync(); emit(); }).observe(document.documentElement, { attributes: true, attributeFilter: ["data-world"] });
  document.addEventListener("visibilitychange", () => {
    if (!ctx) { if (!document.hidden) sync(); return; }
    if (document.hidden) { current?.el?.pause(); ctx.suspend().catch(() => {}); }
    else if (on && unlocked) { ctx.resume().catch(() => {}); current?.el?.play().catch(() => {}); sync(); }
  });
}
