// First-open montage, first cut (storyboard: docs/intro-storyboard.md in the relish repo).
// Preview only: it plays when the address has ?intro=1. Our own art: canvas shapes, our own captions, emoji glyphs.
// Frame = pure function of time (so ?intro=1&at=ms holds a frame for tests).
import { useEffect, useRef, useState, useCallback } from 'react';
import { palette } from '../tabintro/engine.js';
import './montage.css';

const END = 9.0;                 // seconds of montage before the question screen
const SEEN_KEY = 'relish.montage.v1';
const FONT = '"Manrope", "Nunito Sans", system-ui, sans-serif';
const FEED = [
  ['🥭', 'this mango!!'], ['🍛', 'dal, again, yes'], ['🥗', 'so crunchy'], ['🍓', 'summer in a bowl'],
  ['🥦', 'the broccoli arc'], ['🍳', 'eggs at 7am'], ['🥣', 'beans, beans, beans'], ['🍚', 'rice, perfected'],
  ['🥑', 'avocado, obviously'], ['🐟', 'fish night'], ['🥕', 'carrot crunch'], ['🍊', 'peeled, juicy'],
];
// Plate sectors: angle in degrees from the top, clockwise (grains top-right, protein bottom-right, fruit, vegetables left).
const PLATE_ANGLE = [30, 60, 120, 150, 202, 260, 300, 340];
const WHY = [
  ['I want to know what nutrients do', 'molecular', 'Nutrients are molecules. Their shapes decide what they can fit into and do in the body.'],
  ['I want to eat better', 'nutrition', 'A plate can show the rough split between food groups that the healthy-eating guides describe.'],
  ['I want to know my body', 'anatomy', 'Your organs are working parts, and each one can be looked at on its own.'],
  ['My stomach has opinions', 'digestion', 'A bite is broken down in order: mouth, stomach, then small intestine.'],
  ['I train', 'exercise', 'After effort, muscle uses fuel and repair material. Food is part of that.'],
  ['I sleep badly', 'sleep', 'Sleep and eating patterns affect each other. The site shows what the evidence says and how strong it is.'],
  ['I want to feel well', 'wellness', 'Feeling well is mostly ordinary things: food you enjoy, eaten with other people.'],
];
const CAPTION = [
  [0, 'Food people are excited about.'],
  [3.0, 'All of it, on one plate.'],
  [4.5, 'Then the kitchen.'],
  [6.5, 'A bite.'],
  [8.0, 'Gulp. Satisfied.'],
];

const ease = (x) => { const c = Math.min(1, Math.max(0, x)); return c * c * (3 - 2 * c); };
const lerp = (a, b, p) => a + (b - a) * p;

function shouldPlay() {
  const q = new URLSearchParams(location.search);
  return q.get('intro') === '1';
}
function reduced() {
  const q = new URLSearchParams(location.search);
  if (document.documentElement.dataset.still !== undefined) return true;
  return !q.has('motion') && matchMedia('(prefers-reduced-motion: reduce)').matches;
}
function calmOn() { return Number(document.documentElement.dataset.calm || 0) >= 1; }

/* ---------- drawing ---------- */
function feedPos(i, t, W, H, S) {
  const col = i % 2, row = Math.floor(i / 2);
  return { x: W / 2 + (col ? 1 : -1) * S * 0.62, y: H * 0.16 + row * (S + 18) - t * 70 + (col ? S * 0.45 : 0), s: S };
}
function tileAt(g, pal, i, x, y, s, alpha, emoji, text) {
  g.save(); g.globalAlpha = alpha;
  g.fillStyle = pal.high ? '#fff' : pal.soft; g.strokeStyle = pal.high ? '#000' : pal.line;
  g.lineWidth = pal.high ? 3 : 1.5;
  g.beginPath(); g.roundRect(x - s / 2, y - s / 2, s, s, s * 0.14); g.fill(); g.stroke();
  g.fillStyle = pal.ink; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = `${Math.round(s * 0.42)}px ${FONT}`; g.fillText(emoji, x, y - s * 0.1);
  g.font = `700 ${Math.max(10, Math.round(s * 0.11))}px ${FONT}`; g.fillStyle = pal.ink;
  g.fillText(text, x, y + s * 0.33, s * 0.92);
  g.restore();
}
function kOrigin(W, H, h) {
  // screen point of the table-top centre (1, 1.5, 3) sits at (W/2, 50% H)
  return { X0: W / 2 - (1 - 1.5) * h * 0.87, Y0: H * 0.5 - (1 + 1.5) * h * 0.5 + 3 * h };
}
function iso(X0, Y0, h, x, y, z) { return [X0 + (x - y) * h * 0.87, Y0 + (x + y) * h * 0.5 - z * h]; }
function cube(g, X0, Y0, h, x, y, z, col, a) {
  const P = (px, py, pz) => iso(X0, Y0, h, px, py, pz);
  g.save(); g.globalAlpha = a; g.lineWidth = 1; g.strokeStyle = 'rgba(0,0,0,.25)';
  const top = [P(x, y, z + 1), P(x + 1, y, z + 1), P(x + 1, y + 1, z + 1), P(x, y + 1, z + 1)];
  const left = [P(x, y + 1, z + 1), P(x + 1, y + 1, z + 1), P(x + 1, y + 1, z), P(x, y + 1, z)];
  const right = [P(x + 1, y, z + 1), P(x + 1, y + 1, z + 1), P(x + 1, y + 1, z), P(x + 1, y, z)];
  const face = (f, c) => { g.beginPath(); f.forEach(([px, py], k) => (k ? g.lineTo(px, py) : g.moveTo(px, py))); g.closePath(); g.fillStyle = c; g.fill(); g.stroke(); };
  face(left, shade(col, -0.18)); face(right, shade(col, -0.32)); face(top, col);
  g.restore();
}
function shade(hex, k) {
  if (!/^#[0-9a-f]{6}$/i.test(hex)) return hex;
  const c = [1, 3, 5].map((i) => Math.max(0, Math.min(255, Math.round(parseInt(hex.slice(i, i + 2), 16) * (1 + k)))));
  return `rgb(${c[0]},${c[1]},${c[2]})`;
}

function drawKitchen(g, pal, W, H, p, t) {
  const h = Math.min(W, H) * 0.05, { X0, Y0 } = kOrigin(W, H, h);
  g.save(); g.globalAlpha = p;
  const wood = pal.high ? '#ddd' : '#b9895a', wall = pal.high ? '#eee' : '#d9e3da', fruit = pal.high ? '#999' : ['#e2674a', '#f0a63a', '#58a567', '#c868a4'];
  const cubes = [];
  for (let x = -4; x <= 4; x++) for (let y = -4; y <= -2; y++) cubes.push([x, y, 0, wall]);              // back wall (voxels)
  for (let x = -4; x <= 4; x++) if (x % 2 === 0) for (let y = -4; y <= -2; y++) cubes.push([x, y, 0, pal.high ? '#ccc' : '#c4d3c6']);
  for (let k = 0; k < 4; k++) cubes.push([-3 + k * 2, -1, 0, wood]);                                       // counter legs
  for (let x = -3; x <= 3; x++) cubes.push([x, -2, 1, wood]);                                               // counter top
  for (let x = -3; x <= 3; x++) if (x % 2) cubes.push([x, -2, 2, fruit[(x + 3) % 4] || '#f0a63a']);         // voxel fruit on the counter
  for (let x = -1; x <= 2; x++) for (let y = 0; y <= 2; y++) cubes.push([x, y, 2, wood]);                  // table top
  for (const [x, y] of [[-1, 0], [2, 0], [-1, 2], [2, 2]]) cubes.push([x, y, 0, wood]);                     // table legs
  cubes.push([-3, -4, 2, pal.high ? '#888' : '#6a7d8a']);                                                   // pot
  cubes.sort((a, b) => (a[0] + a[1] + a[2] * 0.01) - (b[0] + b[1] + b[2] * 0.01));
  for (const [x, y, z, c] of cubes) cube(g, X0, Y0, h, x, y, z, c, 1);
  // steam from the pot
  const [sx, sy] = iso(X0, Y0, h, -3.5, -3.5, 3.2);
  for (let k = 0; k < 3; k++) {
    const q = ((t * 0.9 + k / 3) % 1);
    g.globalAlpha = p * (1 - q) * 0.6; g.fillStyle = pal.ink;
    g.beginPath(); g.arc(sx + Math.sin((t + k) * 3) * 6, sy - q * h * 3, h * (0.25 + q * 0.2), 0, Math.PI * 2); g.fill();
  }
  g.restore();
  // table top centre, for the plate to sit on
  return iso(X0, Y0, h, 1, 1.5, 3);
}

function drawPlate(g, pal, cx, cy, R, a, v = 1) {
  g.save(); g.globalAlpha = a; g.translate(cx, cy); g.scale(1, v);
  g.fillStyle = '#fff'; g.strokeStyle = pal.high ? '#000' : pal.line; g.lineWidth = pal.high ? 3 : 2;
  g.beginPath(); g.arc(0, 0, R, 0, Math.PI * 2); g.fill(); g.stroke();
  g.strokeStyle = pal.high ? '#000' : pal.soft; g.lineWidth = 1.5;
  for (const deg of [90, 180, 270, 0]) {
    const a2 = (deg - 90) * Math.PI / 180;
    g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a2) * R, Math.sin(a2) * R); g.stroke();
  }
  g.restore();
}

function facetLayer(g, pal, facet, W, H, t, p, side) {
  // peek-ins from the sides: slide in from off-screen as p goes 0 -> 1
  const dir = side === 'L' ? -1 : 1, x0 = (side === 'L' ? 0 : W) + dir * (1 - p) * W * 0.25;
  const col = pal.high ? '#000' : pal.line, fill = pal.high ? '#fff' : pal.soft;
  g.save(); g.globalAlpha = 0.55 * p; g.strokeStyle = col; g.fillStyle = fill; g.lineWidth = pal.high ? 3 : 2;
  const y0 = H * 0.5;
  if (facet === 'molecular') {
    for (let k = 0; k < 5; k++) {
      const ang = t * 0.4 + k * 1.3, rr = W * 0.08 + k * 6, cx = x0 + dir * (W * 0.1 + Math.cos(ang) * rr), cy = y0 + k * H * 0.09 - H * 0.2 + Math.sin(ang) * rr * 0.6;
      g.beginPath(); g.arc(cx, cy, 7, 0, Math.PI * 2); g.fill(); g.stroke();
      if (k) { g.beginPath(); g.moveTo(cx, cy); g.lineTo(x0 + dir * (W * 0.1 + Math.cos((t * 0.4 + (k - 1) * 1.3)) * (W * 0.08 + (k - 1) * 6)), y0 + (k - 1) * H * 0.09 - H * 0.2); g.stroke(); }
    }
  } else if (facet === 'nutrition') {
    for (let k = 0; k < 4; k++) { const cy = y0 - H * 0.2 + k * H * 0.14, cx = x0 + dir * W * 0.12; g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, W * 0.09, (k * 90 - 90) * Math.PI / 180, ((k + 1) * 90 - 90) * Math.PI / 180); g.closePath(); g.fill(); g.stroke(); }
  } else if (facet === 'anatomy') {
    g.beginPath(); g.ellipse(x0 + dir * W * 0.12, y0 - H * 0.1, W * 0.07, H * 0.12, dir * 0.3, 0, Math.PI * 2); g.fill(); g.stroke();
    g.beginPath(); g.ellipse(x0 + dir * W * 0.2, y0 + H * 0.12, W * 0.05, H * 0.08, 0, 0, Math.PI * 2); g.fill(); g.stroke();
  } else if (facet === 'digestion') {
    g.setLineDash([4, 8]); g.beginPath(); g.moveTo(x0 + dir * W * 0.05, H * 0.2);
    g.bezierCurveTo(x0 + dir * W * 0.25, H * 0.35, x0 + dir * W * 0.05, H * 0.6, x0 + dir * W * 0.2, H * 0.85); g.stroke(); g.setLineDash([]);
    const q = (t * 0.25) % 1; g.beginPath(); g.arc(x0 + dir * W * 0.12 * (1 - q) + dir * W * 0.05 * q, H * 0.2 + q * H * 0.65, 6, 0, Math.PI * 2); g.fill();
  } else if (facet === 'exercise') {
    for (let k = 0; k < 4; k++) { const r = W * 0.05 + k * 10 + Math.sin(t * 3 + k) * 4; g.beginPath(); g.arc(x0 + dir * W * 0.14, y0, r, -0.9, 0.9); g.stroke(); }
  } else if (facet === 'sleep') {
    g.beginPath(); g.arc(x0 + dir * W * 0.12, H * 0.22, W * 0.07, 0.6, 4.7); g.arc(x0 + dir * W * 0.13, H * 0.22, W * 0.06, 4.6, 0.7, true); g.fill(); g.stroke();
    g.beginPath(); g.arc(x0 + dir * W * 0.12, H * 0.7, W * 0.07, 0, Math.PI * 2); g.stroke();
    const a = t * 0.5; g.beginPath(); g.moveTo(x0 + dir * W * 0.12, H * 0.7); g.lineTo(x0 + dir * W * 0.12 + Math.cos(a) * W * 0.05, H * 0.7 + Math.sin(a) * W * 0.05); g.stroke();
  } else if (facet === 'wellness') {
    for (let k = 0; k < 3; k++) { const cx = x0 + dir * (W * 0.08 + k * W * 0.07), cy = H * 0.82; g.beginPath(); g.roundRect(cx - W * 0.025, cy - W * 0.03, W * 0.05, W * 0.06, 4); g.fill(); g.stroke(); }
  }
  g.restore();
}

/* ---------- component ---------- */
export default function Montage() {
  const [on, setOn] = useState(false);
  const [phase, setPhase] = useState('montage');     // montage | question
  const [caption, setCaption] = useState('');
  const [facet, setFacet] = useState(0);
  const [prevFacet, setPrevFacet] = useState(null);
  const [fadeAt, setFadeAt] = useState(0);
  const cv = useRef(null), t0 = useRef(0), held = useRef(null);

  useEffect(() => {
    if (!shouldPlay() || calmOn()) return;
    setOn(true);
    const q = new URLSearchParams(location.search);
    if (q.has('at')) held.current = Number(q.get('at')) / 1000;
    const onKey = (e) => { if (e.key === 'Escape') setPhase('question'); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    if (!on) return;
    const c = cv.current, g = c.getContext('2d');
    const fit = () => { const d = Math.min(2, devicePixelRatio || 1); c.width = innerWidth * d; c.height = innerHeight * d; g.setTransform(d, 0, 0, d, 0, 0); };
    fit(); addEventListener('resize', fit);
    const still = reduced();
    if (still) setPhase('question');
    t0.current = performance.now();
    let raf;
    const frame = (now) => {
      const pal = palette(), W = innerWidth, H = innerHeight;
      const t = held.current != null ? held.current : (now - t0.current) / 1000;
      g.setTransform(devicePixelRatio ? Math.min(2, devicePixelRatio) : 1, 0, 0, devicePixelRatio ? Math.min(2, devicePixelRatio) : 1, 0, 0);
      g.fillStyle = pal.bg; g.fillRect(0, 0, W, H);
      const inMontage = !still && phase === 'montage' && t < END;
      if (inMontage) drawMontage(g, pal, W, H, t); else drawQuestion(g, pal, W, H, t);
      if (inMontage) {
        let cap = ''; for (const [at, text] of CAPTION) if (t >= at) cap = text;
        if (cap !== caption) setCaption(cap);
        if (t >= END - 0.01) setPhase('question');
      } else if (phase === 'montage') setPhase('question');
      if (held.current == null && !still) raf = requestAnimationFrame(frame);
    };
    const loop = (now) => { frame(now); if (held.current == null && !still && document.body.contains(c)) raf = requestAnimationFrame(loop); };
    if (held.current != null || still) frame(performance.now()); else raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); removeEventListener('resize', fit); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [on, phase, facet]);

  function drawMontage(g, pal, W, H, t) {
    const S = Math.min(W * 0.36, 160), cx = W / 2, cy = H * 0.42, R = Math.min(W * 0.38, H * 0.3);
    if (t < 3.0) {
      // feed: tiles arrive every 0.22 s and scroll upward
      FEED.forEach(([e, txt], i) => {
        const at = i * 0.22; if (t < at) return;
        const p = ease((t - at) / 0.25), f = feedPos(i, t, W, H, S);
        tileAt(g, pal, i, f.x, f.y, f.s, p, e, txt);
      });
      return;
    }
    const zp = ease((t - 3.0) / 1.5);     // feed -> plate
    if (t < 6.5) {
      const kp = ease((t - 4.5) / 2.0);   // plate -> kitchen table
      let plateX = cx, plateY = cy, k = 1, v = 1;
      let tableC = null;
      if (t >= 4.5) { tableC = drawKitchen(g, pal, W, H, kp, t); plateX = lerp(cx, tableC[0], kp); plateY = lerp(cy, tableC[1], kp); k = lerp(1, 0.62, kp); v = lerp(1, 0.6, kp); }
      drawPlate(g, pal, plateX, plateY, R * k, zp, v);
      FEED.slice(0, 8).forEach(([e, txt], i) => {
        const f = feedPos(i, 3.0, W, H, S), a = PLATE_ANGLE[i] * Math.PI / 180;
        const tx = cx + Math.sin(a) * R * 0.6, ty = cy - Math.cos(a) * R * 0.6;
        const x = lerp(f.x, tx, zp), y = lerp(f.y, ty, zp);
        const sx = plateX + (x - cx) * k, sy = plateY + (y - cy) * k * v;
        tileAt(g, pal, i, sx, sy, lerp(S, R * 0.42, zp) * k, 1, e, txt);
      });
      FEED.slice(8).forEach(([e, txt], j) => { const i = j + 8; const f = feedPos(i, 3.0, W, H, S); tileAt(g, pal, i, f.x, f.y - (t - 3) * 200, S, Math.max(0, 1 - zp * 2), e, txt); });
      return;
    }
    // fork beat: plate stays in the kitchen
    const [tx, ty] = drawKitchen(g, pal, W, H, 1, t);
    const plateX = tx, plateY = ty, v = 0.6, R2 = R * 0.62;
    drawPlate(g, pal, plateX, plateY, R2, 1, v);
    const mouthX = W * 0.2, mouthY = H * 0.3, mh = Math.min(W, H) * 0.03;
    // mouth: a plain outline, no face
    g.save(); g.strokeStyle = pal.ink; g.fillStyle = pal.high ? '#fff' : '#c4574a'; g.lineWidth = pal.high ? 3 : 2;
    const open = t > 7.45 && t < 7.8 ? 1 : 0;
    g.beginPath(); g.ellipse(mouthX, mouthY, mh * 1.8, mh * (0.4 + open * 0.8), 0, 0, Math.PI * 2); g.fill(); g.stroke(); g.restore();
    // fork: enters, picks up the piece, lifts to the mouth
    const fp = ease((t - 6.5) / 0.5), lift = ease((t - 7.0) / 0.45);
    let fx = lerp(W + 80, plateX, fp), fy = lerp(plateY + 10, plateY, fp);
    if (t > 7.0) { fx = lerp(plateX, mouthX, lift); fy = lerp(plateY, mouthY + mh * 1.4, lift) - Math.sin(lift * Math.PI) * H * 0.08; }
    const fork = pal.high ? '#000' : '#7b8590';
    g.save(); g.translate(fx, fy); g.rotate(-0.55); g.strokeStyle = fork; g.fillStyle = fork; g.lineWidth = 3;
    g.beginPath(); g.moveTo(0, 0); g.lineTo(0, 90); g.stroke();
    for (const dx of [-8, 0, 8]) { g.beginPath(); g.moveTo(dx, 0); g.lineTo(dx, -22); g.stroke(); }
    g.restore();
    if (t < 7.7) { // the piece on the fork
      const [fr] = [FEED[0]];
      g.save(); g.globalAlpha = 1; g.font = `${Math.round(mh * 2.2)}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(fr[0], fx - mh * 0.4, fy - mh * 1.8); g.restore();
    }
    // gulp: a lump travels down the throat
    if (t > 7.85 && t < 8.35) {
      const q = ease((t - 7.85) / 0.5);
      g.save(); g.fillStyle = pal.high ? '#fff' : '#f0a63a'; g.strokeStyle = pal.ink; g.beginPath();
      g.arc(mouthX, mouthY + mh * 1.2 + q * H * 0.22, mh * 0.45, 0, Math.PI * 2); g.fill(); g.stroke(); g.restore();
    }
  }

  function drawQuestion(g, pal, W, H, t) {
    const p = Math.min(1, (t - END) / 0.6 + 1), f = WHY[facet] || WHY[0];
    if (prevFacet != null && prevFacet !== facet) { /* the cross-fade is driven by the CSS of the backdrop */ }
    facetLayer(g, pal, f[1], W, H, t, 1, 'L');
    facetLayer(g, pal, f[1], W, H, t, 1, 'R');
  }

  const choose = useCallback((i) => { setFacet(i); setPrevFacet(facet); }, [facet]);
  const finish = () => { try { localStorage.setItem(SEEN_KEY, '1'); } catch (e) { /* private mode */ } setOn(false); };
  const skip = () => { if (phase === 'montage') setPhase('question'); else finish(); };

  if (!on) return null;
  return (
    <div className="mt" role="dialog" aria-label="Introduction" aria-modal="false">
      <canvas ref={cv} className="mt-cv" aria-hidden="true" />
      {phase === 'montage' ? (
        <>
          <p className="mt-cap" aria-live="polite">{caption}</p>
          <button className="mt-skip" onClick={skip}>Skip</button>
          <button className="mt-tap" onClick={skip} aria-label="Skip the introduction"><span className="sr-only">Skip</span></button>
        </>
      ) : (
        <div className="mt-why">
          <h2 className="mt-h">Why are you here?</h2>
          <ul className="mt-list">
            {WHY.map((w, i) => (
              <li key={w[1]}>
                <button className={`mt-ans${i === facet ? ' on' : ''}`} aria-pressed={i === facet} onClick={() => choose(i)}>{w[0]}</button>
              </li>
            ))}
          </ul>
          <p className="mt-line">{WHY[facet][2]}</p>
          <div className="mt-row">
            <button className="mt-skip" onClick={skip}>Skip</button>
            <button className="mt-go" onClick={finish}>Continue</button>
          </div>
        </div>
      )}
    </div>
  );
}
