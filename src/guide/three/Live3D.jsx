// The live model inside the guide's square during a walk. Until it is ready (and wherever it cannot run) the pre-drawn
// poses of the same model show instead, so nothing waits and nothing jumps.
import { useEffect, useRef, useState } from "react";
import { getStage } from "./stage.js";
import { perform, letters, canPlay, clearOfControls, WANT } from "./play.js";
import { mayPlayAlone, played } from "./memory.js";
import { traveller } from "./travel.js";

let playedThisPage = "";   // at most one letter game by itself on a page

export default function Live3D({ body, costume = "none", pose, size, onReady }) {
  const host = useRef(null), stage = useRef(null), talk = useRef(0), trick = useRef(null), redo = useRef(null), still = useRef(0), trip = useRef(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let live = true, release = null, timer = 0;
    const wake = () => stage.current?.wake();
    const step = (e) => { if (e.target.closest?.(".gd-bar")) { still.current = Date.now(); trick.current?.stop(); } };
    const clap = () => setTimeout(() => { stage.current?.wake(); stage.current?.play("clap"); }, 1500);
    const point = (e) => {
      const s = stage.current, el = host.current;
      if (!s?.owns(host) || !el) return;
      const r = el.getBoundingClientRect(), dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height * 0.45);
      s.wake(); s.lookAt(dx / 220, -dy / 220, 1400);
    };
    // the words light up (the guide's aura): it has landed, looks down at them and nods (acts.js "touch"), and
    // "gd-touch" says where the light starts from, in the viewport
    const touch = (s, at) => {
      const r = host.current.getBoundingClientRect();
      const x = (at ? at.x - r.left : size * 0.4) - size / 2;
      s.wake(); s.stop("point"); s.stop("touch");
      // onContact: on the action's own clock (travel.js marks TOUCH_AT), never a timer
      const onContact = () => {
        if (!live || !s.owns(host) || !host.current) return;
        host.current.dispatchEvent(new CustomEvent("gd-touch", { bubbles: true, detail: at ? { x: at.x, y: at.y } : {} }));
      };
      s.play("touch", { x: x / size, lean: Math.max(0.3, Math.min(1, (r.left + size * 0.2) / 34)), fade: 0.16, onContact });
    };
    const travel = (e) => {
      const s = stage.current, kind = e.detail?.kind;
      const mine = host.current && (e.target.contains?.(host.current) || e.target.closest?.(".gd-sprite")?.contains(host.current));
      if (!s?.owns(host) || !mine || !trip.current) return;
      trick.current?.stop();
      if (kind !== "touch") s.stop("touch");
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
        if (document.querySelector("canvas.gd-world")) return;   // a page behaviour is playing (world/)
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
      live = false; clearInterval(timer); clearTimeout(talk.current); trick.current?.stop(); trip.current?.stop(); trip.current = null; release?.(); onReady?.(false);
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
