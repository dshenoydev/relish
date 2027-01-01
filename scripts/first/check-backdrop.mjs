// Ask C108 check: the first-visit question backdrops (src/first/backdrop.js, Backdrop.jsx, first.css).
// 1. every question the path can show has a backdrop entry (the first question, the safety check, each reason's
//    "hard part" question from src/start/flow.json);
// 2. every tone is a --rl-* token defined in both looks (src/ui/ui.css); every picture exists and is under 30 KB;
// 3. text over the backdrop keeps a contrast ratio >= 4.5:1 for body ink and muted text in both looks. The worst case is
//    computed from the token values: the tint at the edge (tone mixed into paper, as CSS color-mix in sRGB does), then the
//    faint picture assumed pure black at its full opacity, then the strongest Peek.jsx side tint on top;
// 4. the CSS fades in about 400 ms and turns the fade off for reduced motion and Keep things still.
// Usage: node scripts/first/check-backdrop.mjs
import { readFileSync, existsSync, statSync } from "node:fs";
import { BACKDROP, MODE, FADE_MS, questionKey } from "../../src/first/backdrop.js";

const at = (p) => new URL("../../" + p, import.meta.url);
const flow = JSON.parse(readFileSync(at("src/start/flow.json"), "utf8"));
const uiCss = readFileSync(at("src/ui/ui.css"), "utf8");
const fvCss = readFileSync(at("src/first/first.css"), "utf8");
const errs = [];

// --- 1. coverage
const keys = new Set([questionKey("why", null)]);
for (const r of flow.reasons) {
  if (r.hidden) continue;
  if (r.check) keys.add(questionKey("check", r.id));
  if (r.hard?.length) keys.add(questionKey("hard", r.id));
}
for (const k of keys) if (!BACKDROP[k]) errs.push("no backdrop for question " + k);
console.log(`questions: ${[...keys].join(", ")} (${keys.size}), entries: ${Object.keys(BACKDROP).length}`);

// --- 2. tokens and pictures
function block(sel) {
  const i = uiCss.indexOf(sel + " {");
  if (i < 0) throw new Error("token block not found: " + sel);
  const body = uiCss.slice(i, uiCss.indexOf("\n}", i));
  const t = {};
  for (const m of body.matchAll(/(--rl-[a-z0-9-]+):\s*(#[0-9a-fA-F]{6})\s*;/g)) t[m[1]] = m[2];
  return t;
}
const WORLDS = { real: block(':root, [data-world="real"]'), cozy: block('[data-world="cozy"]') };
for (const [k, b] of Object.entries(BACKDROP)) {
  for (const [w, t] of Object.entries(WORLDS)) if (!t[b.tone]) errs.push(`${k}: tone ${b.tone} is not a colour token in the ${w} look`);
  if (!(b.pct > 0 && b.pct <= 20)) errs.push(`${k}: tint ${b.pct}% is not subtle (1-20%)`);
  if (b.pic) {
    const f = at(`public/tour/${b.pic}.webp`);
    if (!existsSync(f)) errs.push(`${k}: missing picture ${b.pic}`);
    else if (statSync(f).size > 30 * 1024) errs.push(`${k}: picture ${b.pic} is over 30 KB`);
  }
}

// --- 3. contrast
const hex = (s) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16));
const mix = (a, b, p) => a.map((v, i) => v * p + b[i] * (1 - p));          // p of a, rest b (sRGB, like color-mix)
const lum = (c) => { const [r, g, b] = c.map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
const num = (re, d) => { const m = fvCss.match(re); return m ? Number(m[1]) : d; };
const picOpacity = num(/\.fv-bd-l::after \{[^}]*opacity:\s*([\d.]+)/, 1);
const PEEK = [[[79, 108, 190], num(/\.fv-peek-1 \{[^}]*rgb\(79 108 190 \/ ([\d.]+)\)/, 0.2)], [[184, 82, 134], num(/\.fv-peek-2 \{[^}]*rgb\(184 82 134 \/ ([\d.]+)\)/, 0.2)]];
// muted text over the backdrop is deepened toward ink by first.css (.fv-bd ~ * { --rl-muted: color-mix(...) })
const deepen = num(/\.fv-bd ~ \* \{ --rl-muted: color-mix\(in srgb, var\(--rl-muted\) (\d+)%, var\(--rl-ink\)\)/, 100) / 100;
const mutedOf = (t) => mix(hex(t["--rl-muted"]), hex(t["--rl-ink"]), deepen);
const colour = (t, ink) => (ink === "--rl-muted" ? mutedOf(t) : hex(t[ink]));
let worst = Infinity;
for (const [k, b] of Object.entries(BACKDROP)) for (const [w, t] of Object.entries(WORLDS)) {
  const tint = mix(hex(t[b.tone]), hex(t["--rl-paper"]), b.pct / 100);
  const withPic = b.pic && MODE === "colour-picture" ? mix([0, 0, 0], tint, picOpacity) : tint;
  for (const bg of [tint, withPic, ...PEEK.map(([c, a]) => mix(c, withPic, a))]) {
    for (const ink of ["--rl-ink", "--rl-muted"]) {
      const r = ratio(colour(t, ink), bg);
      worst = Math.min(worst, r);
      if (r < 4.5) errs.push(`${k} (${w}): ${ink} on backdrop is ${r.toFixed(2)}:1, below 4.5:1`);
    }
  }
  console.log(`${k.padEnd(14)} ${w.padEnd(4)} tint ${"#" + tint.map((v) => Math.round(v).toString(16).padStart(2, "0")).join("")}  ink ${ratio(hex(t["--rl-ink"]), withPic).toFixed(2)}  muted ${ratio(mutedOf(t), withPic).toFixed(2)}`);
}
console.log(`muted text deepened to ${Math.round(deepen * 100)}% muted + ${Math.round((1 - deepen) * 100)}% ink`);
console.log(`worst contrast (with black picture pixel at ${picOpacity} and Peek tint): ${worst.toFixed(2)}:1`);

// --- 4. motion rules
const fade = num(/animation:\s*fv-bd-in\s+([\d.]+)s/, NaN) * 1000;
if (!(fade >= 300 && fade <= 500) || Math.abs(fade - FADE_MS) > 1) errs.push(`fade is ${fade} ms; want about 400 and equal to FADE_MS (${FADE_MS})`);
if (!/prefers-reduced-motion: reduce\) \{ \.fv-bd-l \{ animation: none/.test(fvCss)) errs.push("no reduced-motion rule for the backdrop");
if (!/data-still="1"\] \.fv-bd-l \{ animation: none/.test(fvCss)) errs.push("no Keep things still rule for the backdrop");
if (!/data-contrast="high"\] \.fv-bd \{ display: none/.test(fvCss)) errs.push("no high-contrast rule for the backdrop");
if (!/var\(--rl-paper\)/.test(fvCss.slice(fvCss.indexOf(".fv-bd-l")))) errs.push("tint is not mixed from --rl-paper");

console.log(errs.length ? "FAIL\n" + errs.join("\n") : "backdrop ok");
process.exit(errs.length ? 1 : 0);
