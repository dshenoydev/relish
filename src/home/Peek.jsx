// The stack of real pages that peeks out of each home card. It turns over by itself while on screen; with reduced motion
// it holds the first page. Data: peek.json (scripts/home/build-peek.mjs) and community.json for the coaching pages.
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArticleThumb } from "../articles/ArticleCard.jsx";
import { KIND_LABEL } from "../articles/meta";
import COMMUNITY from "../content/community.json";
import PEEK from "./peek.json";
import "./peek.css";

const still = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
const TONE = { C: "#5b6b63", O: "#d2553f", N: "#3f6fd2", S: "#c9a227", P: "#d9822b", Co: "#b4508c" };

function useSeen() {
  const ref = useRef(null), [seen, setSeen] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.2 });
    io.observe(ref.current); return () => io.disconnect();
  }, []);
  return [ref, seen];
}

// one of our nutrient structures, turning
function Molecule({ mol, on }) {
  const ref = useRef(null);
  useEffect(() => {
    const cv = ref.current, g = cv.getContext("2d"); let raf = 0, t0 = performance.now(), last = 0;
    const draw = (now) => {
      if (on && !still()) raf = requestAnimationFrame(draw);
      if (now - last < 32) return; last = now;   // 30 frames a second is plenty for a slow turn
      const dpr = Math.min(window.devicePixelRatio || 1, 2), W = cv.clientWidth, H = cv.clientHeight;
      if (cv.width !== Math.round(W * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
      g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
      const a = Math.sin((now - t0) / 1700) * 0.75, c = Math.cos(a), s = Math.sin(a), R = Math.min(W * 0.44, H * 0.9);
      const p = mol.atoms.map(([x, y, z, e]) => { const x2 = x * c + z * s, z2 = z * c - x * s, k = 1 + z2 * 0.18; return [W / 2 + x2 * R * k, H / 2 - y * R * k, z2, e, k]; });
      g.lineCap = "round"; g.strokeStyle = "rgba(91,107,99,.55)"; g.lineWidth = 2.4;
      for (const [i, j] of mol.bonds) { g.beginPath(); g.moveTo(p[i][0], p[i][1]); g.lineTo(p[j][0], p[j][1]); g.stroke(); }
      for (const [x, y, , e, k] of [...p].sort((u, v) => u[2] - v[2])) { g.beginPath(); g.arc(x, y, (e === "C" ? 3.4 : 4.6) * k, 0, 7); g.fillStyle = TONE[e] || "#7a8"; g.fill(); }
    };
    // a still frame has to be redrawn when the card gets its real size
    const ro = new ResizeObserver(() => { last = 0; cancelAnimationFrame(raf); raf = requestAnimationFrame(draw); });
    ro.observe(cv);
    raf = requestAnimationFrame(draw); return () => { ro.disconnect(); cancelAnimationFrame(raf); };
  }, [mol, on]);
  return <canvas ref={ref} className="pk-mol" />;
}

// a plate whose three parts fill one after another
function Meal({ meal }) {
  return (
    <span className="pk-meal">
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <circle cx="50" cy="50" r="47" className="pk-rim" />
        <path className="pk-part p1" d="M50 50 L50 9 A41 41 0 0 0 50 91 Z" />
        <path className="pk-part p2" d="M50 50 L50 9 A41 41 0 0 1 91 50 Z" />
        <path className="pk-part p3" d="M50 50 L91 50 A41 41 0 0 1 50 91 Z" />
        {[[28, 50], [70, 30], [70, 70]].map(([x, y], i) => <text key={i} x={x} y={y + 6} className={`pk-food f${i}`}>{meal.foods[[2, 0, 1][i]].e}</text>)}
      </svg>
    </span>
  );
}

const PAGES = {
  "/articles": () => PEEK.articles.map((a) => ({ key: a.slug, to: `/articles/${a.slug}`, kicker: `${KIND_LABEL[a.kind] || a.kind} · ${a.minutes} min`, title: a.title, visual: () => <ArticleThumb a={a} /> })),
  "/nutrients": () => PEEK.nutrients.map((n) => ({ key: n.id, to: `/nutrients/${n.id}`, kicker: "Nutrient", title: n.name, visual: (on) => <Molecule mol={n.mol} on={on} /> })),
  "/plate": () => PEEK.meals.map((m) => ({ key: m.title, to: "/plate/build", kicker: "Build your plate", title: m.title, visual: () => <Meal meal={m} /> })),
  "/diya": () => [
    { key: "coach", to: "/diya", kicker: "Coaching", title: COMMUNITY.diya.role },
    { key: "free", to: "/consult", kicker: "First step", title: COMMUNITY.diya.cta.label },
    ...(COMMUNITY.agentsCant?.enabled ? [{ key: "people", to: "/diya", kicker: "With a person", title: COMMUNITY.agentsCant.title }] : []),
  ].map((p, i) => ({ ...p, visual: () => <span className={`pk-bubbles b${i}`}><i /><i /><i /></span> })),
};

export default function Peek({ section, order = 0 }) {
  const [ref, seen] = useSeen(), [at, setAt] = useState(0), [hold, setHold] = useState(false);
  const pages = (PAGES[section === "/plate/build" ? "/plate" : section] || (() => []))();
  useEffect(() => {
    if (!seen || hold || still() || pages.length < 2) return;
    let id = 0; const first = setTimeout(() => { setAt((v) => v + 1); id = setInterval(() => setAt((v) => v + 1), 3800); }, 2200 + order * 700);
    return () => { clearTimeout(first); clearInterval(id); };
  }, [seen, hold, pages.length, order]);
  return (
    <span className="pk" ref={ref} data-seen={seen ? "1" : "0"} onPointerEnter={() => setHold(true)} onPointerLeave={() => setHold(false)} onFocus={() => setHold(true)} onBlur={() => setHold(false)}>
      {pages.map((p, i) => {
        const pos = (((i - at) % pages.length) + pages.length) % pages.length, front = pos === 0;
        const depth = front ? 0 : pos === 1 ? 1 : pos === 2 ? 2 : pos === pages.length - 1 ? "out" : "back";
        return (
          <Link key={p.key} to={p.to} className="pk-page" data-depth={depth} tabIndex={front ? 0 : -1} aria-hidden={front ? undefined : "true"} data-no-gloss>
            <span className="pk-vis">{depth === "back" ? null : p.visual(seen && front)}</span>
            <span className="pk-text"><span className="pk-kicker">{p.kicker}</span><span className="pk-title">{p.title}</span></span>
          </Link>
        );
      })}
    </span>
  );
}
