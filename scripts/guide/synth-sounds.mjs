// Synthesizes the guide's small sound set (original; made here from sine waves and noise, no samples).
// Output: public/guide/sounds/<cue>.wav, mono 16-bit 22050 Hz, each under 1.5 s. Run: node scripts/guide/synth-sounds.mjs
import fs from "node:fs";
import path from "node:path";
const RATE = 22050, OUT = path.resolve("public/guide/sounds");
let seed = 12345; const rnd = () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff) * 2 - 1;
const env = (t, a, d) => (t < a ? t / a : Math.exp(-(t - a) / d));
function render(sec, fn) { const n = Math.floor(sec * RATE), out = new Float32Array(n); for (let i = 0; i < n; i++) out[i] = fn(i / RATE, i); return out; }
function lowpass(buf, k) { let y = 0; for (let i = 0; i < buf.length; i++) { y += k * (buf[i] - y); buf[i] = y; } return buf; }
function fadeTail(buf, ms = 20) { const n = Math.floor(ms / 1000 * RATE); for (let i = 0; i < n; i++) buf[buf.length - 1 - i] *= i / n; return buf; }
const CUES = {
  // a crisp bite: a short noise crunch with a low thump
  bite: () => render(0.22, (t) => (rnd() * 0.9 * env(t, 0.002, 0.03)) + Math.sin(2 * Math.PI * 120 * t) * env(t, 0.001, 0.06) * 0.6),
  // a pour: filtered noise swelling then easing
  pour: () => lowpass(render(1.1, (t) => rnd() * 0.5 * Math.min(1, t / 0.3) * (1 - t / 1.1) ** 0.8), 0.05),
  // a glug: a few falling bubble tones
  glug: () => render(0.9, (t) => { const f = 420 - 260 * t; const bub = Math.sin(2 * Math.PI * f * t) * (0.5 + 0.5 * Math.sin(2 * Math.PI * 9 * t)); return bub * env(t, 0.01, 0.35) * 0.5; }),
  // a clink: two high partials, quick decay
  clink: () => render(0.7, (t) => (Math.sin(2 * Math.PI * 2600 * t) * 0.5 + Math.sin(2 * Math.PI * 3900 * t) * 0.3) * env(t, 0.001, 0.12) * 0.6),
  // a fizz: bright short noise
  fizz: () => render(0.6, (t) => rnd() * 0.35 * env(t, 0.02, 0.18) * (0.7 + 0.3 * Math.sin(2 * Math.PI * 30 * t))),
  // a contented "mmm": a warm low tone with a soft rise and vibrato
  mmm: () => render(1.2, (t) => { const v = Math.sin(2 * Math.PI * 5 * t) * 3; const f = 196 + v; return (Math.sin(2 * Math.PI * f * t) * 0.6 + Math.sin(2 * Math.PI * 2 * f * t) * 0.15) * Math.min(1, t / 0.25) * (1 - t / 1.2) ** 1.2 * 0.7; }),
  // a soft chime: a bell with partials
  chime: () => render(1.0, (t) => (Math.sin(2 * Math.PI * 880 * t) * 0.5 + Math.sin(2 * Math.PI * 1320 * t) * 0.25 + Math.sin(2 * Math.PI * 1760 * t) * 0.1) * env(t, 0.003, 0.35) * 0.6),
  // a happy rise: a three-note arpeggio, soft
  cheer: () => { const notes = [523.25, 659.25, 783.99]; const each = 0.16; return render(0.6, (t) => { const k = Math.min(notes.length - 1, Math.floor(t / each)); const tt = t - k * each; return Math.sin(2 * Math.PI * notes[k] * t) * env(tt, 0.005, 0.12) * 0.5; }); },
};
fs.mkdirSync(OUT, { recursive: true });
for (const [name, make] of Object.entries(CUES)) {
  const buf = fadeTail(make()); const peak = Math.max(...buf.map(Math.abs)) || 1;
  const pcm = Buffer.alloc(buf.length * 2);
  for (let i = 0; i < buf.length; i++) pcm.writeInt16LE(Math.round(Math.max(-1, Math.min(1, (buf[i] / peak) * 0.6)) * 32767), i * 2);
  const h = Buffer.alloc(44); h.write("RIFF", 0); h.writeUInt32LE(36 + pcm.length, 4); h.write("WAVE", 8); h.write("fmt ", 12);
  h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22); h.writeUInt32LE(RATE, 24); h.writeUInt32LE(RATE * 2, 28);
  h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34); h.write("data", 36); h.writeUInt32LE(pcm.length, 40);
  fs.writeFileSync(path.join(OUT, name + ".wav"), Buffer.concat([h, pcm]));
  console.log(name, (buf.length / RATE).toFixed(2) + "s");
}
