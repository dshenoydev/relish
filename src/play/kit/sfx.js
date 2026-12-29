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

// filtered white noise: sizzles, chops, splashes, pours. `to` sweeps the filter frequency over the sound.
let noiseBuf = null;
function hiss(filter, freq, { dur = 0.2, gain = 0.06, q = 0.8, to = 0, delay = 0, attack = 0.005 } = {}) {
  if (!on) return;
  const a = audio();
  if (!a) return;
  if (a.state === "suspended") a.resume();
  if (!noiseBuf || noiseBuf.sampleRate !== a.sampleRate) {
    noiseBuf = a.createBuffer(1, a.sampleRate, a.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  const t = a.currentTime + delay;
  const src = a.createBufferSource();
  src.buffer = noiseBuf;
  src.loop = true;
  const f = a.createBiquadFilter();
  f.type = filter;
  f.Q.value = q;
  f.frequency.setValueAtTime(freq, t);
  if (to) f.frequency.exponentialRampToValueAtTime(Math.max(40, to), t + dur);
  const g = a.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(f).connect(g).connect(a.destination);
  src.start(t, Math.random() * 0.5);
  src.stop(t + dur + 0.02);
}

export const sfx = {
  pop: (pitch = 0) => tone(520 + pitch * 60, { dur: 0.09, type: "triangle", slide: 240 }),
  tap: () => tone(330, { dur: 0.05, type: "square", gain: 0.05 }),
  good: () => { tone(660, { dur: 0.1, type: "triangle" }); tone(880, { dur: 0.14, type: "triangle", delay: 0.08 }); },
  thud: () => tone(96, { dur: 0.22, type: "sine", gain: 0.16, slide: -44 }),
  bad: () => tone(220, { dur: 0.18, type: "sawtooth", gain: 0.05, slide: -80 }),
  whoosh: () => tone(900, { dur: 0.22, type: "sine", gain: 0.05, slide: -700 }),
  win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, { dur: 0.18, type: "triangle", delay: i * 0.09 })),
  // kitchen and garden sounds (2026-11-03). All synthesised; all silent unless sound is on.
  /** oil hissing in a pan, with a few crackles; `len` in seconds */
  sizzle: (len = 0.7) => {
    hiss("highpass", 3200, { dur: len, gain: 0.035, attack: 0.04 });
    for (let i = 0; i < 5; i++) hiss("bandpass", 2500 + Math.random() * 3000, { dur: 0.03, gain: 0.05, q: 3, delay: Math.random() * len * 0.9 });
  },
  /** a pot bubbling: a couple of rising blips */
  bubble: (pitch = 0) => {
    tone(260 + pitch * 40, { dur: 0.08, type: "sine", gain: 0.07, slide: 520 });
    tone(330 + pitch * 40, { dur: 0.07, type: "sine", gain: 0.05, slide: 480, delay: 0.09 + Math.random() * 0.05 });
  },
  /** a knife on a board */
  chop: () => { hiss("bandpass", 2600, { dur: 0.045, gain: 0.11, q: 1.5 }); tone(180, { dur: 0.04, type: "square", gain: 0.035, slide: -60 }); },
  /** a kitchen timer / "it's ready" bell */
  ding: () => { tone(1320, { dur: 0.7, type: "sine", gain: 0.09 }); tone(2640, { dur: 0.35, type: "sine", gain: 0.025 }); },
  /** something dropped into water */
  splash: () => { hiss("lowpass", 3200, { dur: 0.4, gain: 0.08, to: 350, attack: 0.008 }); tone(420, { dur: 0.1, type: "sine", gain: 0.04, slide: -200 }); },
  /** pouring a liquid: noise rising as the vessel fills */
  pour: (len = 0.8) => hiss("bandpass", 420, { dur: len, gain: 0.045, q: 2, to: 1500, attack: 0.08 }),
  /** a seed pressed into soil */
  plant: () => { tone(200, { dur: 0.1, type: "triangle", gain: 0.09, slide: -70 }); hiss("lowpass", 900, { dur: 0.08, gain: 0.05 }); },
  /** a plant growing a stage: a short rising arpeggio */
  grow: () => [392, 523, 659, 784].forEach((f, i) => tone(f, { dur: 0.1, type: "triangle", gain: 0.07, delay: i * 0.05 })),
  /** a new discovery / kitchen secret: a small fanfare */
  discovery: () => {
    [523, 659, 784].forEach((f, i) => tone(f, { dur: 0.12, type: "triangle", gain: 0.09, delay: i * 0.08 }));
    tone(1047, { dur: 0.5, type: "triangle", gain: 0.1, delay: 0.26 });
    tone(784, { dur: 0.5, type: "sine", gain: 0.05, delay: 0.26 });
    tone(1568, { dur: 0.3, type: "sine", gain: 0.025, delay: 0.3 });
  },
};
