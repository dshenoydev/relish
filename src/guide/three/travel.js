// What the body does while moves.js carries the guide from one sentence to the next. It follows the move's own clock, so
// the landing is on the frame the feet touch, and a tap on Next (which finishes the move) lands at once. The little
// things that make a move read (water, a balloon, dust) are drawn here as decoration inside the guide: no text, and
// nothing outside it.

// how far through the move (after its easing) the feet touch the words
const TOUCH = { hop: 0.855, drop: 0.775, peek: 0.985, crawl: 0.975, swim: 0.975, float: 0.975 };
const BODY = { crawl: "crawl", swim: "swim", float: "float", peek: "peek", hop: "leap", drop: "leap" };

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

/** Two puffs of dust from under the feet: the weight of the landing. They leave by themselves. */
function dust(host, size, feet) {
  for (const s of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      const d = 9 - i * 2;
      const el = prop(host, "", { left: `${size * (0.5 + s * 0.2) - d / 2}px`, top: `${size * feet - d}px`, width: `${d}px`, height: `${d}px`, borderRadius: "50%", background: "#c9ad7c", zIndex: "1" });
      el.animate([{ transform: "translate(0,0) scale(.5)", opacity: 0.95 }, { transform: `translate(${s * (16 + i * 9)}px, ${-3 - i * 5}px) scale(1.25)`, opacity: 0 }],
        { duration: 430 + i * 60, easing: "cubic-bezier(.2,.8,.3,1)", fill: "forwards" }).finished.then(() => el.remove(), () => el.remove());
    }
  }
}

/** Returns { start(kind), moving(), stop() } for the guide drawn in `host`. */
export function traveller(stage, host, size, feet = 0.875) {
  let raf = 0, timer = 0, props = [], anim = null, act = "";
  const clear = () => {
    cancelAnimationFrame(raf); clearTimeout(timer);
    props.forEach((p) => p.remove()); props = [];
    if (act) stage.stop(act);
    act = ""; anim = null;
  };
  const touch = () => {
    clear();
    stage.wake(); stage.play("land", { fade: 0.05 });
    dust(host, size, feet);
  };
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
      const p = mine.effect.getComputedTiming().progress;
      if (mine.playState === "finished" || p === null || p >= TOUCH[kind]) { touch(); return; }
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
    stop: clear,
  };
}
