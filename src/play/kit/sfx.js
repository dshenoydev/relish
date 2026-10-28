// Tiny synthesized sound effects (Web Audio, no files). Off until the player turns sound on; the choice is a per-viewer
// convenience in localStorage. Every call is safe to make when audio is unavailable.
import { useSyncExternalStore } from "react";

const KEY = "relish-play-sound";
let on = false;
try { on = localStorage.getItem(KEY) === "1"; } catch { /* storage blocked */ }
const subs = new Set();
let ctx = null;

export function setSound(v) {
  on = !!v;
  try { localStorage.setItem(KEY, on ? "1" : "0"); } catch { /* storage blocked */ }
  if (on) audio();
  subs.forEach((f) => f());
}
export const useSound = () => useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f); }, () => on, () => false);

function audio() {
  if (ctx) return ctx;
  try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
  return ctx;
}

function tone(freq, { dur = 0.12, type = "sine", gain = 0.12, slide = 0, delay = 0 } = {}) {
  if (!on) return;
  const a = audio();
  if (!a) return;
  if (a.state === "suspended") a.resume();
  const t = a.currentTime + delay;
  const o = a.createOscillator();
  const g = a.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(a.destination);
  o.start(t);
  o.stop(t + dur + 0.02);
}

export const sfx = {
  pop: (pitch = 0) => tone(520 + pitch * 60, { dur: 0.09, type: "triangle", slide: 240 }),
  tap: () => tone(330, { dur: 0.05, type: "square", gain: 0.05 }),
  good: () => { tone(660, { dur: 0.1, type: "triangle" }); tone(880, { dur: 0.14, type: "triangle", delay: 0.08 }); },
  bad: () => tone(220, { dur: 0.18, type: "sawtooth", gain: 0.05, slide: -80 }),
  whoosh: () => tone(900, { dur: 0.22, type: "sine", gain: 0.05, slide: -700 }),
  win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, { dur: 0.18, type: "triangle", delay: i * 0.09 })),
};
