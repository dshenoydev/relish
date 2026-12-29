// The live model inside the guide's square during a walk. Until it is ready (and wherever it cannot run) the pre-drawn
// poses of the same model show instead, so nothing waits and nothing jumps.
import { useEffect, useRef, useState } from "react";
import { getStage } from "./stage.js";
import { perform, letters, canPlay, clearOfControls, WANT } from "./play.js";
import { mayPlayAlone, played } from "./memory.js";
import { traveller } from "./travel.js";
import { TOUCH_AT } from "./acts.js";

// the moment of contact, drawn at the fingertip: a flash, a ring going out and a few rays. Decoration only, gone in under
// a second, and small enough that the words under it stay readable.
function fingertip(host, x, y) {
  const el = document.createElement("span");
  el.className = "gd-tip";
  el.setAttribute("aria-hidden", "true");
  const rays = [200, 245, 295, 340, 160, 20].map((a) => { const c = Math.cos((a * Math.PI) / 180), s = Math.sin((a * Math.PI) / 180); return `M${32 + c * 12} ${32 + s * 12}L${32 + c * 24} ${32 + s * 24}`; }).join("");
  el.innerHTML = `<svg width="64" height="64" viewBox="0 0 64 64" focusable="false"><circle class="f" cx="32" cy="32" r="11" fill="#ffd34d"/><circle class="o" cx="32" cy="32" r="14" fill="none" stroke="#e59a0c" stroke-width="2.5"/><path class="y" d="${rays}" stroke="#e59a0c" stroke-width="2.5" stroke-linecap="round"/></svg>`;
  Object.assign(el.style, { position: "absolute", left: `${x - 32}px`, top: `${y - 32}px`, width: "64px", height: "64px", lineHeight: "0", pointerEvents: "none", zIndex: "1" });
  host.appendChild(el);
  const at = (q) => el.querySelector(q);
  for (const n of el.querySelectorAll(".f, .o, .y")) n.style.transformOrigin = "32px 32px";
  at(".f").animate([{ transform: "scale(.3)", opacity: 0.85 }, { transform: "scale(1.1)", opacity: 0.55, offset: 0.25 }, { transform: "scale(.5)", opacity: 0 }], { duration: 700, fill: "both" });
  at(".o").animate([{ transform: "scale(.2)", opacity: 1 }, { transform: "scale(2.1)", opacity: 0 }], { duration: 650, easing: "cubic-bezier(.2,.7,.3,1)", fill: "both" });
  at(".y").animate([{ transform: "scale(.4)", opacity: 1 }, { transform: "scale(1.2)", opacity: 0 }], { duration: 500, easing: "ease-out", fill: "both" });
  setTimeout(() => el.remove(), 800);
  return el;
}

let playedThisPage = "";   // at most one letter game by itself on a page

export default function Live3D({ body, costume = "none", pose, size, onReady }) {
  const host = useRef(null), stage = useRef(null), talk = useRef(0), trick = useRef(null), redo = useRef(null), still = useRef(0), trip = useRef(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let live = true, release = null, timer = 0, reach = 0, spark = null;
    const wake = () => stage.current?.wake();
    const step = (e) => { if (e.target.closest?.(".gd-bar")) { still.current = Date.now(); trick.current?.stop(); } };
    const clap = () => setTimeout(() => { stage.current?.wake(); stage.current?.play("clap"); }, 1500);
    const point = (e) => {
      const s = stage.current, el = host.current;
      if (!s?.owns(host) || !el) return;
      const r = el.getBoundingClientRect(), dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height * 0.45);
      s.wake(); s.lookAt(dx / 220, -dy / 220, 1400);
    };
    // the hand on the words (the guide's aura starts where it lands): "gd-touch" says where that was, in the viewport
    const touch = (s, at) => {
      const r = host.current.getBoundingClientRect(), c = s.canvas.getBoundingClientRect();
      // the spot, from the guide (r is the cell's top left corner)
      // a little up and to the left of the point asked for, so the hand rests beside the first letter and not over it
      const gx = at ? at.x - r.left - 7 : size * 0.4, gy = at ? at.y - r.top - 5 : size * 0.98;
      const x = gx - size / 2, S = x < 0 ? "L" : "R";
      s.wake(); s.stop("point"); s.stop("touch"); // near the left edge of the screen it bows less and stretches more, so it stays in view
      s.play("touch", { x: x / size, lean: Math.max(0.3, Math.min(1, (r.left + size * 0.2) / 34)), fade: 0.12 });
      s.reachFor(S, gx - (c.left - r.left), gy - (c.top - r.top));
      clearTimeout(reach); spark?.remove();
      reach = setTimeout(() => {
        if (!live || !s.owns(host) || !host.current) return;
        const now = s.canvas.getBoundingClientRect(), f = s.boneAt("fore_" + S), h = s.boneAt("hand_" + S);
        // the palm is a little past the wrist bone
        const px = now.left + h.x + (h.x - f.x) * 0.4, py = now.top + h.y + (h.y - f.y) * 0.4;
        const cellAt = host.current.getBoundingClientRect();
        spark = fingertip(host.current, px - cellAt.left, py - cellAt.top);
        host.current.dispatchEvent(new CustomEvent("gd-touch", { bubbles: true, detail: { x: px, y: py } }));
      }, TOUCH_AT * 1000);
    };
    const travel = (e) => {
      const s = stage.current, kind = e.detail?.kind;
      const mine = host.current && (e.target.contains?.(host.current) || e.target.closest?.(".gd-sprite")?.contains(host.current));
      if (!s?.owns(host) || !mine || !trip.current) return;
      trick.current?.stop();
      if (kind !== "touch") { s.letGo(); s.stop("touch"); clearTimeout(reach); spark?.remove(); }
      if (kind === "touch") touch(s, e.detail.at); else trip.current.start(kind);
    };
    const poke = (e) => { if (e.target.closest?.(".gd-poke") && e.target.closest(".gd-sprite")?.contains(host.current)) { stage.current?.wake(); stage.current?.play("giggle"); } };
    getStage(body, costume).then((s) => {
      if (!live) return;
      stage.current = s;
      const attach = () => {
        release = s.attach(host.current, host);
        const bx = Math.round(size * 0.22), top = Math.round(size * 0.4), bottom = Math.round(size * 0.06);
        s.layout({ x: -bx, y: -top, w: size + bx * 2, h: size + top + bottom }, { x: bx, y: top, size });
        setReady(true); onReady?.(true);
      };
      attach();
      redo.current = attach;
      trip.current = traveller(s, host.current, size);
      trip.current.join();
      // between steps: once the reader has sat with a step for a while, a letter from somewhere else (never the sentence
      // being read; the chooser skips it) gets tugged out. Once a page, and never two pages running unasked.
      const game = () => {
        const el = host.current.closest(".gd-sprite");
        if (!el || document.hidden || trick.current || playedThisPage === location.pathname || !canPlay() || !mayPlayAlone()) return;
        const r = el.getBoundingClientRect();
        const near = letters(document.querySelector("main"), { want: WANT.tug, skip: "[data-gd-chunk]" })
          .filter((p) => clearOfControls(p, size))
          .sort((a, b) => Math.hypot(a.rect.left - r.left, a.rect.top - r.top) - Math.hypot(b.rect.left - r.left, b.rect.top - r.top));
        if (!near.length) return;
        playedThisPage = location.pathname; played();
        trick.current = perform(s, "tug", near[0], { x: r.left + scrollX, y: r.top + scrollY, size }, { body });
        trick.current.done.then(() => { trick.current = null; if (live) attach(); });
      };
      still.current = Date.now();
      let n = 0;
      timer = setInterval(() => {
        if (trick.current) return;
        if (!s.owns(host)) { if (!s.canvas.isConnected) attach(); return; }
        const sat = Date.now() - still.current;
        if (sat > 9000 && sat < 10100) game();
        else if (sat > 16000 && sat < 17100) { s.play("think"); setTimeout(() => s.stop("think"), 2200); }
        if (s.idleFor() > 35000 && !s.anim.busy.includes("doze")) s.play("doze", { fade: 1.2 });
        else if (++n % 5 === 0 && s.idleFor() > 4000 && s.idleFor() < 35000) s.lookAt(0.05, -0.7, 1200);   // back to the sentence
      }, 1000);
      window.addEventListener("pointermove", point, { passive: true });
      window.addEventListener("pointerdown", point, { passive: true });
      window.addEventListener("scroll", wake, { passive: true });
      window.addEventListener("keydown", wake);
      document.addEventListener("click", poke, true);
      document.addEventListener("click", step, true);
      document.addEventListener("gd-move", travel);
      window.addEventListener("relish-guide-done", clap);
    }).catch((e) => console.warn("guide model:", e.message));
    return () => {
      live = false; clearInterval(timer); clearTimeout(reach); spark?.remove(); clearTimeout(talk.current); trick.current?.stop(); trip.current?.stop(); trip.current = null; release?.(); onReady?.(false);
      document.removeEventListener("click", step, true); document.removeEventListener("gd-move", travel); window.removeEventListener("relish-guide-done", clap);
      window.removeEventListener("pointermove", point); window.removeEventListener("pointerdown", point);
      window.removeEventListener("scroll", wake); window.removeEventListener("keydown", wake);
      document.removeEventListener("click", poke, true);
    };
  }, [body, costume, size]);  // eslint-disable-line react-hooks/exhaustive-deps

  // the walk's poses (Guide.jsx, moves.js) become moves
  useEffect(() => {
    const s = stage.current;
    if (!ready || !s?.owns(host)) return;
    if (pose === "speak") {
      if (trip.current?.moving()) return;   // the mouth waits until it has arrived
      s.wake();
      if (!s.anim.busy.includes("talk")) s.play("talk");
      clearTimeout(talk.current);
      // when the talking stops, a little point down at the words
      talk.current = setTimeout(() => { s.stop("talk"); s.play("point", { x: 0.5, y: -0.9 }); talk.current = setTimeout(() => s.stop("point"), 900); }, 420);
    } else if (pose === "cheer") { s.wake(); s.play("cheer"); }
    else if (pose === "hop") {
      // a move's own hop is acted out from "gd-move" (travel.js)
      s.wake();
      if (!trip.current?.moving() && !host.current.closest(".gd-sprite")?.dataset.move) s.play("hop");
    } else if (pose === "idle") s.stop("fly");
  }, [pose, ready]);

  return <span ref={host} className="gd-live" />;
}
