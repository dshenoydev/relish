// What the body does while moves.js carries the guide from one sentence to the next. The landing comes from moves.js's
// own contact mark (contact.js), so the body's "land" starts on the frame the feet touch; a tap on Next cuts the move
// and no landing is acted. The little things that make a move read (water, a balloon) are drawn here as decoration
// inside the guide: no text, and nothing outside it.
//
// The body's own actions have contact moments too (the second bounce of a landing, the hops of a cheer, the hand on
// the words, taking a letter): they are marked here on each action's OWN clock, the same t that poses the frame.

import { ACTS, TOUCH_AT } from "./acts.js";
import { contact } from "../contact.js";
import { fallStrength } from "../landing.js";

const BODY = { crawl: "crawl", swim: "swim", float: "float", peek: "peek", hop: "leap", drop: "leap" };

// seconds into each action (acts.js) at which the body touches: cheer's two hops and hop come down at 0.82 of hop().
// "land" has no mark: it starts on the move's own contact and never leaves the floor
const MARKS = {
  cheer: [{ at: 0.05 + 0.82 * 0.68, speed: 500 }, { at: 0.74 + 0.82 * 0.62, speed: 300 }],
  hop: [{ at: 0.82 * 0.62, speed: 400 }],
  touch: [{ at: TOUCH_AT, silent: true }],                     // the words light up: nothing is hit
  tug: [{ at: 0, speed: 250, kind: "grab", hand: true }],
};
let shown = null;                 // the stage that is drawing (one shared renderer)
function acted(o, mark) {
  if (mark.silent) { o.onContact?.(); return; }
  const s = shown, canvas = s?.canvas;
  if (!canvas?.isConnected) return;
  const c = canvas.getBoundingClientRect(), sprite = canvas.closest(".gd-sprite");
  // while moves.js is carrying the guide it is in the air: its own hops touch nothing (the move marks the real landing)
  if (!mark.hand && sprite?.getAnimations().some((v) => !v.animationName && !v.transitionProperty && v.playState === "running")) return;
  let x = c.left + s.cell.x + s.cell.size / 2, y = c.top + s.cell.y + s.cell.size * 0.875;
  if (mark.hand) {
    const S = (o.x ?? (mark.kind === "grab" ? 0.6 : -1)) < 0 ? "L" : "R";
    const h = s.boneAt("hand_" + S), f = s.boneAt("fore_" + S);   // the palm is a little past the wrist bone
    x = c.left + h.x + (h.x - f.x) * 0.4; y = c.top + h.y + (h.y - f.y) * 0.4;
  }
  // the model squashes itself in these actions
  contact({ kind: mark.kind || "land", x: x + scrollX, y: y + scrollY, speed: mark.speed, el: sprite || canvas, squash: false, source: "act" });
  o.onContact?.({ x, y });        // viewport pixels
}
for (const [name, marks] of Object.entries(MARKS)) {
  const def = ACTS[name];
  if (!def || def.marked) continue;
  const pose = def.fn;
  def.marked = true;
  def.fn = (p, t, k, o = {}) => {
    pose(p, t, k, o);
    const was = o.seen ?? -1;
    o.seen = t;
    for (const m of marks) if (t >= m.at && (was < m.at || t < was)) acted(o, m);
  };
}

const svg = (w, h, inner) => `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" aria-hidden="true" focusable="false">${inner}</svg>`;

/** A thing drawn with the guide: `behind` or in front of the canvas, placed in cell pixels. */
function prop(host, markup, style) {
  const s = document.createElement("span");
  s.setAttribute("aria-hidden", "true");
  s.innerHTML = markup;
  Object.assign(s.style, { position: "absolute", display: "block", pointerEvents: "none", lineHeight: "0" }, style);
  host.appendChild(s);
  return s;
}

function water(host, size) {
  const w = Math.round(size * 1.5), h = Math.round(size * 0.34), y = h * 0.45, step = w / 6;
  let d = `M0 ${y}`;
  for (let i = 0; i < 6; i++) d += ` q${step / 2} ${i % 2 ? h * 0.3 : -h * 0.3} ${step} 0`;
  const el = prop(host, svg(w, h, `<path d="${d} L${w} ${h} Q${w / 2} ${h * 1.1} 0 ${h} Z" fill="#7cc4ea" fill-opacity=".72"/><path d="${d}" fill="none" stroke="#2f86b8" stroke-width="2.5" stroke-linecap="round"/>`),
    { left: `${(size - w) / 2}px`, top: `${size * 0.6}px`, zIndex: "1" });
  el.animate([{ transform: "rotate(-18deg) translateX(-7px)" }, { transform: "rotate(-18deg) translateX(7px)" }], { duration: 320, iterations: Infinity, direction: "alternate", easing: "ease-in-out" });
  const drops = [0, 1, 2, 3].map((i) => {
    const dot = prop(host, "", { left: `${size * 0.12}px`, top: `${size * 0.68}px`, width: "6px", height: "7px", borderRadius: "50%", background: "#4aa3d6", zIndex: "1" });
    dot.animate([{ transform: "translate(0,0) scale(1)", opacity: 1 }, { transform: `translate(${-14 - i * 6}px, ${-20 + i * 7}px) scale(.5)`, opacity: 0 }], { duration: 430, delay: i * 105, iterations: Infinity, fill: "backwards" });
    return dot;
  });
  return [el, ...drops];
}

function balloon(host, size) {
  const w = Math.round(size * 0.42), h = Math.round(size * 0.86), r = w / 2 - 1.5;
  const el = prop(host, svg(w, h, `<path d="M${w / 2} ${r * 2.3} q${-w * 0.3} ${h * 0.2} ${-w * 0.02} ${h * 0.34} t${-w * 0.36} ${h - r * 2.3 - h * 0.34 - 1}" fill="none" stroke="#6b5a3a" stroke-width="1.3"/><ellipse cx="${w / 2}" cy="${r * 1.14 + 1}" rx="${r}" ry="${r * 1.14}" fill="#ef6f5e"/><path d="M${w / 2 - 4} ${r * 2.45} L${w / 2} ${r * 2.22} L${w / 2 + 4} ${r * 2.45} Z" fill="#d8503f"/><ellipse cx="${w * 0.34}" cy="${r * 0.7}" rx="${r * 0.2}" ry="${r * 0.34}" fill="#fff" fill-opacity=".72"/>`),
    { left: `${size * 0.66}px`, top: `${-size * 0.34}px`, transformOrigin: "20% 100%" });
  el.animate([{ transform: "scale(.2)", opacity: 0 }, { transform: "scale(1.08)", opacity: 1, offset: 0.8 }, { transform: "scale(1)", opacity: 1 }], { duration: 260, fill: "backwards" });
  el.firstChild.animate([{ transform: "rotate(-7deg)" }, { transform: "rotate(7deg)" }], { duration: 520, iterations: Infinity, direction: "alternate", easing: "ease-in-out" });
  return [el];
}

function vine(host, size) {
  const w = Math.round(size * 0.34), h = Math.round(size * 1.5), m = w / 2;
  let d = `M${m} 0`, leaves = "";
  for (let i = 0; i < 6; i++) {
    const y = (i * h) / 6, s = i % 2 ? 1 : -1;
    d += ` Q${m + s * w * 0.16} ${y + h / 12} ${m} ${y + h / 6}`;
    leaves += `<ellipse cx="${m + s * w * 0.27}" cy="${y + h / 12}" rx="${w * 0.2}" ry="${w * 0.1}" fill="#8db65a" transform="rotate(${s * -28} ${m + s * w * 0.27} ${y + h / 12})"/>`;
  }
  const el = prop(host, svg(w, h, `<path d="${d}" fill="none" stroke="#5f8a3a" stroke-width="3" stroke-linecap="round"/>${leaves}`),
    { left: `${(size - w) / 2}px`, top: `${-size * 0.42}px`, zIndex: "-1" });
  el.animate([{ opacity: 0, transform: "translateY(-14px)" }, { opacity: 1, transform: "none" }], { duration: 180, fill: "backwards" });
  return [el];
}

/** Returns { start(kind), moving(), stop() } for the guide drawn in `host`. */
export function traveller(stage, host, size) {
  shown = stage;
  let raf = 0, timer = 0, props = [], anim = null, act = "";
  const clear = () => {
    cancelAnimationFrame(raf); clearTimeout(timer);
    props.forEach((p) => p.remove()); props = [];
    if (act) stage.stop(act);
    act = ""; anim = null;
  };
  // the move's last contact mark: the feet are down
  const touch = (e) => {
    const d = e.detail;
    if (!anim || d.source !== "move" || !d.final || d.el !== host.closest(".gd-sprite")) return;
    const air = act === "leap";
    if (air) { stage.stop(act, true); act = ""; }        // "land" starts from that very pose
    clear();
    stage.wake(); if (d.effects) stage.play("land", { cut: true, air, s: fallStrength(d.speed) });
  };
  window.addEventListener("relish-contact", touch);
  const follow = (kind) => {
    const el = host.closest(".gd-sprite");
    anim = el?.getAnimations().find((a) => !a.animationName && !a.transitionProperty && a.playState !== "finished") || null;
    if (!anim) { anim = null; return; }
    act = BODY[kind];
    stage.wake(); stage.stop("talk"); stage.stop("point");
    stage.play(act);
    if (kind === "swim") props = water(host, size);
    if (kind === "crawl") props = vine(host, size);
    if (kind === "float") props = balloon(host, size);
    const mine = anim;
    const watch = () => {
      if (anim !== mine) return;
      // cut short (no landing mark will come): drop the travelling pose
      if (mine.playState === "idle" || (mine.playState === "finished" && mine.currentTime >= mine.effect.getComputedTiming().endTime)) { timer = setTimeout(() => { if (anim === mine) clear(); }, 0); return; }
      stage.wake();
      raf = requestAnimationFrame(watch);
    };
    raf = requestAnimationFrame(watch);
  };
  return {
    /** moves.js says a move is starting; its animation exists one tick later */
    start(kind) { clear(); if (BODY[kind]) timer = setTimeout(() => follow(kind), 0); },
    /** a move already under way when the model arrived (the first one of a walk) */
    join() { const kind = host.closest(".gd-sprite")?.dataset.move; if (BODY[kind] && !anim) follow(kind); },
    moving: () => !!anim,
    stop: () => { clear(); window.removeEventListener("relish-contact", touch); },
  };
}
