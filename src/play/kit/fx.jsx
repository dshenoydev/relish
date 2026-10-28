// Juice: one full-screen canvas of particles (confetti, bursts) and floating text pops, driven imperatively so game code
// can call burst(x, y) from any event handler. Mount <FxLayer /> once (GameShell does). Reduced motion: no particles,
// pops render as a brief fade only.
import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "../../story/motion";

const PALETTE = ["#e3a33b", "#c9452e", "#86a24c", "#e9c84d", "#3e4a6d", "#dc7a2e", "#b9c77b"];
let emit = null;
let popEmit = null;

/** Particle burst at viewport coords (clientX/clientY). */
export function burst(x, y, { n = 18, colors = PALETTE, spread = 1, shape = "dot" } = {}) { emit?.({ x, y, n, colors, spread, shape }); }
/** Confetti from the top of the screen. */
export function confetti(n = 120) {
  if (typeof window === "undefined") return;
  for (let i = 0; i < 6; i++) emit?.({ x: (window.innerWidth / 6) * (i + 0.5), y: -10, n: Math.round(n / 6), colors: PALETTE, spread: 0.6, shape: "rect", down: true });
}
/** Floating text (e.g. "+9.0 g protein") at viewport coords. */
export function pop(x, y, text, color = "#1a1a17") { popEmit?.({ x, y, text, color, id: Math.random() }); }
/** Burst at the centre of a DOM element. */
export function burstAt(el, opts) {
  if (!el) return;
  const r = el.getBoundingClientRect();
  burst(r.left + r.width / 2, r.top + r.height / 2, opts);
}

export function FxLayer() {
  const reduced = useReducedMotion();
  const ref = useRef(null);
  const [pops, setPops] = useState([]);

  useEffect(() => {
    popEmit = (p) => {
      setPops((s) => [...s.slice(-12), p]);
      setTimeout(() => setPops((s) => s.filter((q) => q.id !== p.id)), 1100);
    };
    return () => { popEmit = null; };
  }, []);

  useEffect(() => {
    if (reduced) { emit = null; return undefined; }
    const c = ref.current;
    const g = c.getContext("2d");
    let parts = [];
    let raf = 0;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const size = () => { c.width = window.innerWidth * dpr; c.height = window.innerHeight * dpr; };
    size();
    window.addEventListener("resize", size);
    const step = () => {
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, c.width, c.height);
      parts = parts.filter((p) => p.life > 0);
      for (const p of parts) {
        p.vy += p.g; p.vx *= 0.985; p.x += p.vx; p.y += p.vy; p.rot += p.vr; p.life -= 1;
        g.globalAlpha = Math.min(1, p.life / 30);
        g.fillStyle = p.c;
        g.save(); g.translate(p.x, p.y); g.rotate(p.rot);
        if (p.shape === "rect") g.fillRect(-p.s, -p.s / 2.4, p.s * 2, p.s / 1.2);
        else { g.beginPath(); g.arc(0, 0, p.s, 0, Math.PI * 2); g.fill(); }
        g.restore();
      }
      g.globalAlpha = 1;
      raf = parts.length ? requestAnimationFrame(step) : 0;
    };
    emit = ({ x, y, n, colors, spread, shape, down }) => {
      for (let i = 0; i < n; i++) {
        const a = down ? Math.PI / 2 + (Math.random() - 0.5) * 1.2 : Math.random() * Math.PI * 2;
        const v = (down ? 2 + Math.random() * 5 : 3 + Math.random() * 6) * spread;
        parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - (down ? 0 : 2), g: down ? 0.08 : 0.22, s: 3 + Math.random() * 4,
          c: colors[i % colors.length], life: down ? 160 + Math.random() * 80 : 45 + Math.random() * 25, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.4, shape });
      }
      if (!raf) raf = requestAnimationFrame(step);
    };
    return () => { emit = null; cancelAnimationFrame(raf); window.removeEventListener("resize", size); };
  }, [reduced]);

  return (
    <>
      <canvas ref={ref} className="pk-fx" aria-hidden="true" />
      <div className="pk-pops" aria-hidden="true">
        {pops.map((p) => <span key={p.id} className={`pk-pop${reduced ? " is-calm" : ""}`} style={{ left: p.x, top: p.y, color: p.color }}>{p.text}</span>)}
      </div>
    </>
  );
}
