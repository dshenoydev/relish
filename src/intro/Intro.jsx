// First-open sequence, once per visitor: the fruit pieces fly in as "Eat like you mean it", swirl, and re-spell
// "Know why" while the site's sections arrive. Tap, Esc or Skip ends it. Never under reduced motion. The page below
// loads and is rendered as usual; this is only a layer on top. ?intro=1 replays it.
import { useEffect, useRef, useState } from "react";
import data from "./pieces.json";
import "./intro.css";

const KEY = "rl-intro-v1";
const END = 6200;
const CONCEPTS = ["Read", "Nutrients", "Plate", "Go deeper", "Word origins", "Get certified", "Work with Diya"];

// "Know why" as strokes on a 100-high grid: [x1, y1, x2, y2]
const STROKES = [
  // K n o w
  [0, 0, 0, 100], [46, 0, 0, 56], [16, 42, 48, 100],
  [66, 45, 66, 100], [66, 58, 86, 45], [86, 45, 98, 58], [98, 58, 98, 100],
  [118, 60, 132, 45], [132, 45, 146, 60], [146, 60, 146, 85], [146, 85, 132, 100], [132, 100, 118, 85], [118, 85, 118, 60],
  [166, 45, 178, 100], [178, 100, 190, 62], [190, 62, 202, 100], [202, 100, 214, 45],
  // w h y (second line)
  [30, 135, 42, 190], [42, 190, 54, 152], [54, 152, 66, 190], [66, 190, 78, 135],
  [100, 95, 100, 190], [100, 148, 120, 135], [120, 135, 132, 148], [132, 148, 132, 190],
  [152, 135, 170, 188], [190, 135, 158, 225],
];
const BOX = { w: 214, h: 225 };

/** n points spread evenly along all strokes, each with the stroke's angle. */
function targets(n) {
  const len = STROKES.map(([a, b, c, d]) => Math.hypot(c - a, d - b));
  const total = len.reduce((s, l) => s + l, 0);
  const out = [];
  for (let i = 0, k = 0, before = 0; i < n; i++) {
    const at = ((i + 0.5) * total) / n;
    while (at > before + len[k]) before += len[k++];
    const [a, b, c, d] = STROKES[k], t = (at - before) / len[k];
    out.push({ x: a + (c - a) * t, y: b + (d - b) * t, a: Math.atan2(d - b, c - a) });
  }
  return { out, spacing: total / n };
}

const ease = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
const mix = (a, b, t) => a + (b - a) * t;

export function introWanted() {
  if (typeof window === "undefined") return false;
  if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return false;
  if (new URLSearchParams(window.location.search).has("intro")) return true;
  try { return !window.localStorage.getItem(KEY); } catch { return false; }
}

export default function Intro() {
  const [on, setOn] = useState(introWanted);
  const [late, setLate] = useState(false);
  const canvas = useRef(null);

  useEffect(() => {
    if (!on) return undefined;
    try { window.localStorage.setItem(KEY, "1"); } catch { /* private mode: it just plays again next time */ }
    const c = canvas.current, g = c.getContext("2d");
    const atlas = new Image();
    const P = data.pieces.filter((p) => Math.max(p[6], p[7]) > 18), T = targets(P.length * 3);
    let raf = 0, start = 0, W = 0, H = 0, dead = false, stop = 0;
    const at = Number(new URLSearchParams(window.location.search).get("at"));   // ?intro=1&at=2000 holds one frame (tests)
    const size = () => {
      const r = Math.min(window.devicePixelRatio || 1, 2);
      W = window.innerWidth; H = window.innerHeight; c.width = W * r; c.height = H * r; g.setTransform(r, 0, 0, r, 0, 0);
    };
    const frame = (now) => {
      if (!start) { start = now; if (!at) stop = setTimeout(() => setOn(false), END + 300); }
      const t = at || now - start;
      g.clearRect(0, 0, W, H);
      const s1 = Math.min(W * 0.96 / data.w, H * 0.62 / data.h);            // title
      const s2 = Math.min(W * 0.8 / BOX.w, H * 0.5 / BOX.h);                // "Know why"
      // three copies of the pieces: the first set is the title; the other two join in the swirl so the new letters are dense
      for (let j = 0; j < P.length * 3; j++) {
        const i = j % P.length, copy = Math.floor(j / P.length);
        const [ax, ay, aw, ah, cx, cy, w, h] = P[i];
        const home = { x: W / 2 + (cx - data.w / 2) * s1, y: H / 2 + (cy - data.h / 2) * s1 };
        const seed = (i * 137.508 * Math.PI) / 180, far = Math.max(W, H) * 0.7;
        const from = { x: W / 2 + Math.cos(seed) * far, y: H / 2 + Math.sin(seed) * far };
        const a = ease((t - 150 - (i % 12) * 35) / 900);
        let x = mix(from.x, home.x, a), y = mix(from.y, home.y, a), rot = (1 - a) * seed, wd = w * s1, ht = h * s1;
        const sw = ease((t - 2700) / 1400);                                  // swirl out and round
        if (copy && !sw) continue;
        if (sw > 0) {
          const q = T.out[(j * 67) % T.out.length];                          // 67 shares no factor with the count: sizes mix
          const to = { x: W / 2 + (q.x - BOX.w / 2) * s2, y: H / 2 + (q.y - BOX.h / 2) * s2 };
          const long = Math.max(w, h) / Math.min(w, h) > 1.7;
          const size = T.spacing * s2 * (long ? 2.1 : 1.35), k = size / Math.max(w, h);
          const turn = Math.sin(sw * Math.PI), ang = turn * (2.4 + (i % 5) * 0.25) + copy * turn * 2.1, ox = home.x - W / 2, oy = home.y - H / 2;
          const spun = { x: W / 2 + (ox * Math.cos(ang) - oy * Math.sin(ang)) * (1 + turn * 0.25), y: H / 2 + (ox * Math.sin(ang) + oy * Math.cos(ang)) * (1 + turn * 0.25) };
          x = mix(spun.x, to.x, sw); y = mix(spun.y, to.y, sw);
          wd = mix(wd, w * k, sw); ht = mix(ht, h * k, sw);
          rot = sw * (long ? (h > w ? q.a - Math.PI / 2 : q.a) : 0);        // long pieces lie along the stroke
        }
        g.globalAlpha = copy ? sw : 1;
        g.save(); g.translate(x, y); g.rotate(rot); g.drawImage(atlas, ax, ay, aw, ah, -wd / 2, -ht / 2, wd, ht); g.restore();
      }
      g.globalAlpha = 1;
      if (t > 3900) setLate(true);
      if (t > END && !at) { setOn(false); return; }
      raf = requestAnimationFrame(frame);
    };
    size(); window.addEventListener("resize", size);
    atlas.onload = () => { if (!dead) raf = requestAnimationFrame(frame); };
    atlas.onerror = () => setOn(false);
    atlas.src = "/story/fruit-pieces.webp";
    const give = setTimeout(() => { if (!start) setOn(false); }, 2500);    // slow network: do not hold the page
    const key = (ev) => { if (ev.key === "Escape") setOn(false); };
    document.addEventListener("keydown", key);
    return () => { dead = true; cancelAnimationFrame(raf); clearTimeout(give); clearTimeout(stop); window.removeEventListener("resize", size); document.removeEventListener("keydown", key); };
  }, [on]);

  if (!on) return null;
  return (
    <div className="intro" role="dialog" aria-label="Eat like you mean it. Tap to skip." onClick={() => setOn(false)} data-no-gloss>
      <canvas ref={canvas} aria-hidden="true" />
      <ul className={`intro-chips${late ? " in" : ""}`} aria-hidden="true">
        {CONCEPTS.map((c, i) => <li key={c} style={{ transitionDelay: `${i * 90}ms` }}>{c}</li>)}
      </ul>
      <button type="button" className="intro-skip">Skip</button>
    </div>
  );
}
