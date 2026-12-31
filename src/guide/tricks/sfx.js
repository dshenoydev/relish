// Tiny original sounds for the sprite's tricks, made from oscillators here (no recordings, no samples).
// Silent unless the reader has turned the site's music on (src/ui/music.js sets <html data-music>), which is also
// the gesture browsers need before audio may start. Never louder than a soft tap; off with reduced motion or calm
// because nothing calls it then (the acts and the nudge are already off).
let ctx = null;

const on = () => typeof document !== "undefined" && !!document.documentElement.dataset.music;

function audio() {
  if (ctx) return ctx;
  const A = typeof window !== "undefined" && (window.AudioContext || window.webkitAudioContext);
  if (!A) return null;
  try { ctx = new A(); } catch { return null; }
  document.addEventListener("visibilitychange", () => { if (document.hidden) ctx.suspend().catch(() => {}); else if (on()) ctx.resume().catch(() => {}); });
  return ctx;
}

/** one note: a frequency glide with a soft attack and decay */
function note(a, { f0, f1 = f0, at = 0, dur = 0.18, vol = 0.05, type = "sine" }) {
  const t = a.currentTime + at, o = a.createOscillator(), g = a.createGain();
  o.type = type;
  o.frequency.setValueAtTime(f0, t);
  o.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(a.destination);
  o.start(t); o.stop(t + dur + 0.02);
}

/** a short burst of filtered noise, for water */
function hiss(a, { at = 0, dur = 0.35, vol = 0.03, freq = 1400 }) {
  const t = a.currentTime + at, n = Math.ceil(a.sampleRate * dur), buf = a.createBuffer(1, n, a.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2;
  const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
  f.type = "bandpass"; f.frequency.value = freq; f.Q.value = 0.8;
  g.gain.value = vol;
  s.buffer = buf; s.connect(f).connect(g).connect(a.destination);
  s.start(t);
}

export const SOUNDS = {
  boing: (a) => note(a, { f0: 220, f1: 520, dur: 0.16, type: "triangle" }),
  squish: (a) => note(a, { f0: 380, f1: 180, dur: 0.14, type: "triangle" }),
  giggle: (a) => [0, 0.07, 0.14].forEach((at, i) => note(a, { f0: 660 + i * 80, f1: 560 + i * 80, at, dur: 0.06, vol: 0.035 })),
  spin: (a) => note(a, { f0: 300, f1: 900, dur: 0.5, vol: 0.04, type: "triangle" }),
  splash: (a) => { hiss(a, { dur: 0.4 }); note(a, { f0: 500, f1: 160, dur: 0.22, vol: 0.03 }); },
  bubble: (a) => note(a, { f0: 600 + Math.random() * 300, f1: 1200, dur: 0.07, vol: 0.025 }),
  pop: (a) => note(a, { f0: 880, f1: 1320, dur: 0.09, vol: 0.04 }),
  ta: (a) => [0, 0.09].forEach((at, i) => note(a, { f0: [523, 784][i], at, dur: 0.16, vol: 0.04, type: "triangle" })),
};

/** play a named sound if the reader has sound on. Returns true when it played. */
export function sfx(name) {
  if (!on() || !SOUNDS[name]) return false;
  const a = audio();
  if (!a) return false;
  if (a.state === "suspended") a.resume().catch(() => {});
  try { SOUNDS[name](a); return true; } catch { return false; }
}
