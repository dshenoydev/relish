import { memo, useEffect, useMemo, useRef, useState } from "react";
import { subscribe, whileVisible, reducedMotion, rng } from "./wind";
import { FRIENDS, FriendArt } from "./friends";

// A band of cut-paper grass. Three flat-ink layers (back, middle, front), each one <path> tiled three times across a
// 2400-unit viewBox, so a strip is a dozen nodes, not hundreds. Each layer idles on its own CSS sway and leans with the
// shared wind through one transform. Friends stand between the middle and front layers so they peek out of the grass.

const W = 2400, TILE = 800;
const f1 = (n) => Math.round(n * 10) / 10;

function blades(r, H, { step, hMin, hMax, wMin, wMax }) {
  let d = "";
  for (let x = r() * step; x < TILE; x += step * (0.55 + r() * 0.9)) {
    const h = hMin + (hMax - hMin) * Math.pow(r(), 0.8);
    const w = wMin + (wMax - wMin) * r();
    const lean = (r() - 0.45) * h * 0.5;
    const b = H + 1, t = H - h;
    d += `M${f1(x - w / 2)} ${b}Q${f1(x - w * 0.3 + lean * 0.3)} ${f1(H - h * 0.55)} ${f1(x + lean)} ${f1(t)}Q${f1(x + w * 0.4 + lean * 0.35)} ${f1(H - h * 0.5)} ${f1(x + w / 2)} ${b}Z`;
  }
  return d;
}

function makeGrass(seed, H) {
  const r = rng(seed * 7919 + 13);
  const back = blades(r, H, { step: 7, hMin: H * 0.22, hMax: H * 0.5, wMin: 4, wMax: 7 });
  const mid = blades(r, H, { step: 11, hMin: H * 0.3, hMax: H * 0.7, wMin: 3.5, wMax: 6 });
  let front = "";
  for (let x = r() * 30; x < TILE; x += 26 + r() * 40) {
    // a tuft: three to five blades fanning from one root
    const n = 3 + Math.floor(r() * 3), hT = H * (0.35 + r() * 0.5);
    for (let i = 0; i < n; i++) {
      const s = (i - (n - 1) / 2) / n;
      const h = hT * (0.7 + r() * 0.35) * (1 - Math.abs(s) * 0.5);
      const lean = s * h * 0.9 + (r() - 0.5) * 6;
      const w = 3 + r() * 2.5;
      front += `M${f1(x - w / 2 + s * 4)} ${H + 1}Q${f1(x + lean * 0.25)} ${f1(H - h * 0.6)} ${f1(x + lean)} ${f1(H - h)}Q${f1(x + lean * 0.35 + w * 0.4)} ${f1(H - h * 0.45)} ${f1(x + w / 2 + s * 4)} ${H + 1}Z`;
    }
  }
  const flowers = [];
  for (let x = 60 + r() * 120; x < W - 40; x += 150 + r() * 220) {
    const h = H * (0.45 + r() * 0.35);
    flowers.push({ x: f1(x), y: f1(H - h), bend: f1((r() - 0.5) * 10), kind: ["daisy", "bell", "button"][Math.floor(r() * 3)], s: f1(0.8 + r() * 0.5) });
  }
  const clover = [];
  for (let x = 30 + r() * 100; x < W - 20; x += 120 + r() * 200) clover.push({ x: f1(x), s: f1(0.8 + r() * 0.5) });
  // soil line: a hand-pulled stroke, never quite level
  let soil = `M0 ${f1(H - 1)}`;
  for (let x = 40; x <= W; x += 40) soil += `L${x} ${f1(H - 1 - r() * 1.6)}`;
  return { back, mid, front, flowers, clover, soil };
}

function Flower({ f, H }) {
  return (
    <g transform={`translate(${f.x} 0)`}>
      <path d={`M0 ${H} Q${f.bend} ${f1((H + f.y) / 2)} ${f.bend * 0.6} ${f.y}`} fill="none" stroke="var(--olive)" strokeWidth="1.3" />
      <g transform={`translate(${f.bend * 0.6} ${f.y}) scale(${f.s})`}>
        {f.kind === "daisy" && (
          <>
            {[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cx="0" cy="-3.6" rx="2" ry="3.6" transform={`rotate(${a})`} className="gf-petal" />)}
            <circle r="2" fill="var(--ochre)" />
          </>
        )}
        {f.kind === "bell" && <path d="M-3.4 1 C-3.6 -4 -2 -6 0 -6 C2 -6 3.6 -4 3.4 1 L1.8 -0.4 L0 1.2 L-1.8 -0.4 Z" fill="var(--oxblood)" />}
        {f.kind === "button" && (<><circle r="3.4" fill="var(--g-lemon)" /><circle r="1.2" fill="var(--ink-2)" opacity="0.5" /></>)}
      </g>
    </g>
  );
}

function Clover({ c, H }) {
  return (
    <g transform={`translate(${c.x} ${H - 5}) scale(${c.s})`} className="gf-clover">
      <path d="M0 5 L0 0" stroke="var(--teal)" strokeWidth="1.1" />
      {[-90, 30, 150].map((a) => <path key={a} transform={`rotate(${a})`} d="M0 0 C1 -2 4 -3 5 -1 C6 1 4 3 0 0 Z" />)}
    </g>
  );
}

const Layer = ({ cls, d }) => (
  <g className={`gr-sway ${cls}`}>
    <g className="gr-lean">
      {[0, 1, 2].map((i) => <path key={i} d={d} transform={i ? `translate(${i * TILE} 0)` : undefined} />)}
    </g>
  </g>
);

function Friend({ kind, x, delay, onOpen }) {
  const f = FRIENDS[kind];
  const [say, setSay] = useState(false);
  const touch = useRef(false);
  useEffect(() => { if (!say) return; const t = setTimeout(() => setSay(false), 3200); return () => clearTimeout(t); }, [say]);
  if (!f) return null;
  const side = x < 26 ? "l" : x > 74 ? "r" : "c";
  return (
    <button type="button" className={`ff ff-${kind}${say ? " is-say" : ""}`} style={{ left: `${x}%`, "--d": `${delay}ms` }}
      aria-label={`${f.name}, ask about ${f.label}`}
      onPointerDown={(e) => { touch.current = e.pointerType === "touch"; }}
      onClick={() => {
        // On touch the first tap says hello; the second follows the friend to the index.
        const t = touch.current;
        touch.current = false;
        if (t && !say) { setSay(true); return; }
        setSay(false);
        onOpen?.(f.nutrient);
      }}>
      <span className={`ff-bubble ff-bubble-${side}`} aria-hidden="true">{f.hi}</span>
      <FriendArt kind={kind} />
    </button>
  );
}

// Where the strips grow (keyed by the plate they sit above) and who lives in each. Every friend appears at least twice.
export const STRIPS = {
  cover:       { seed: 3,  size: "cover", friends: ["mango", "amla", "chickpea", "tomato"] },
  plan:        { seed: 5,  friends: ["peapod", "lemon"] },
  appetite:    { seed: 8,  friends: ["carrot"] },
  groceries:   { seed: 11, friends: ["banana", "tomato"] },
  experiments: { seed: 14, friends: ["amla"] },
  cases:       { seed: 17, friends: ["lemon", "chickpea"] },
  method:      { seed: 21, friends: ["mango", "peapod", "carrot", "banana"] },
};
const NONE = [];

function GrassStrip({ at, onOpenNutrient, className = "" }) {
  const { seed = 1, size = "thin", friends = NONE } = STRIPS[at] || {};
  const H = size === "cover" ? 96 : 56;
  const g = useMemo(() => makeGrass(seed, H), [seed, H]);
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const still = reducedMotion();
    if (still) { el.classList.add("is-up", "is-still"); return; }
    return whileVisible(el, () => {
      el.classList.add("is-live");
      const up = setTimeout(() => el.classList.add("is-up"), 250);
      let wind = NaN, duck = false;
      const unsub = subscribe({
        el,
        write(s) {
          const w = Math.round(s.wind * 1000) / 1000;
          if (w !== wind) { wind = w; el.style.setProperty("--wind", w); }
          const d = duck ? Math.abs(s.wind) > 0.2 : Math.abs(s.wind) > 0.55; // hysteresis
          if (d !== duck) { duck = d; el.classList.toggle("is-duck", d); }
        },
      });
      // blink: one random friend at a time, every few seconds
      const pals = [...el.querySelectorAll(".ff")];
      let blinkT, unblinkT;
      const blink = () => {
        const p = pals[Math.floor(Math.random() * pals.length)];
        if (p) { p.classList.add("is-blink"); unblinkT = setTimeout(() => p.classList.remove("is-blink"), 150); }
        blinkT = setTimeout(blink, 1400 + Math.random() * 3200);
      };
      if (pals.length) blinkT = setTimeout(blink, 900 + Math.random() * 1500);
      // wave when the pointer comes near
      let pr = 0, px = 0, py = 0;
      const near = () => {
        pr = 0;
        for (const p of pals) {
          const b = p.getBoundingClientRect();
          p.classList.toggle("is-wave", Math.hypot(b.left + b.width / 2 - px, b.top + b.height / 2 - py) < 110);
        }
      };
      const onMove = (e) => { px = e.clientX; py = e.clientY; if (!pr) pr = requestAnimationFrame(near); };
      const onLeave = () => pals.forEach((p) => p.classList.remove("is-wave"));
      if (pals.length) { el.addEventListener("pointermove", onMove, { passive: true }); el.addEventListener("pointerleave", onLeave); }
      return () => {
        clearTimeout(up); clearTimeout(blinkT); clearTimeout(unblinkT); cancelAnimationFrame(pr);
        el.removeEventListener("pointermove", onMove); el.removeEventListener("pointerleave", onLeave);
        unsub();
        el.classList.remove("is-live", "is-up", "is-duck");
        pals.forEach((p) => p.classList.remove("is-wave", "is-blink"));
      };
    }, "0px 0px -12% 0px");
  }, []);

  const n = friends.length;
  return (
    <div ref={ref} className={`grass grass-${size} ${className}`} style={{ "--gh": `${H}px` }} data-friends={n || undefined}>
      <svg className="gr-svg gr-behind" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">
        <Layer cls="gr-back" d={g.back} />
        <g className="gr-sway gr-mid"><g className="gr-lean">
          {[0, 1, 2].map((i) => <path key={i} d={g.mid} transform={i ? `translate(${i * TILE} 0)` : undefined} />)}
          {g.flowers.map((f, i) => <Flower key={i} f={f} H={H} />)}
        </g></g>
      </svg>
      {n > 0 && (
        <div className="gr-friends">
          {friends.map((k, i) => (
            <Friend key={k + i} kind={k} x={n === 1 ? 50 + ((seed * 17) % 30) - 15 : 12 + (76 * i) / (n - 1)} delay={i * 140 + 80} onOpen={onOpenNutrient} />
          ))}
        </div>
      )}
      <svg className="gr-svg gr-front" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">
        <Layer cls="gr-fore" d={g.front} />
        <g className="gr-sway gr-fore-2"><g className="gr-lean">{g.clover.map((c, i) => <Clover key={i} c={c} H={H} />)}</g></g>
        <path className="gr-soil" d={g.soil} />
      </svg>
    </div>
  );
}

export default memo(GrassStrip);
