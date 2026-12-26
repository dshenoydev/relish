// The live model inside the guide's square during a walk. Until it is ready (and wherever it cannot run) the pre-drawn
// poses of the same model show instead, so nothing waits and nothing jumps.
import { useEffect, useRef, useState } from "react";
import { getStage } from "./stage.js";

export default function Live3D({ body, pose, size, onReady }) {
  const host = useRef(null), stage = useRef(null), talk = useRef(0);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let live = true, release = null, timer = 0;
    const wake = () => stage.current?.wake();
    const point = (e) => {
      const s = stage.current, el = host.current;
      if (!s?.owns(host) || !el) return;
      const r = el.getBoundingClientRect(), dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height * 0.45);
      s.wake(); s.lookAt(dx / 220, -dy / 220, 1400);
    };
    const poke = (e) => { if (e.target.closest?.(".gd-poke") && e.target.closest(".gd-sprite")?.contains(host.current)) { stage.current?.wake(); stage.current?.play("giggle"); } };
    getStage(body).then((s) => {
      if (!live) return;
      stage.current = s;
      const attach = () => {
        release = s.attach(host.current, host);
        const bx = Math.round(size * 0.12), top = Math.round(size * 0.4), bottom = Math.round(size * 0.06);
        s.layout({ x: -bx, y: -top, w: size + bx * 2, h: size + top + bottom }, { x: bx, y: top, size });
        setReady(true); onReady?.(true);
      };
      attach();
      let n = 0;
      timer = setInterval(() => {
        if (!s.owns(host)) { if (!s.canvas.isConnected) attach(); return; }
        if (s.idleFor() > 35000 && !s.anim.busy.includes("doze")) s.play("doze", { fade: 1.2 });
        else if (++n % 5 === 0 && s.idleFor() > 4000 && s.idleFor() < 35000) s.lookAt(0.05, -0.7, 1200);   // back to the sentence
      }, 1000);
      window.addEventListener("pointermove", point, { passive: true });
      window.addEventListener("pointerdown", point, { passive: true });
      window.addEventListener("scroll", wake, { passive: true });
      window.addEventListener("keydown", wake);
      document.addEventListener("click", poke, true);
    }).catch((e) => console.warn("guide model:", e.message));
    return () => {
      live = false; clearInterval(timer); clearTimeout(talk.current); release?.(); onReady?.(false);
      window.removeEventListener("pointermove", point); window.removeEventListener("pointerdown", point);
      window.removeEventListener("scroll", wake); window.removeEventListener("keydown", wake);
      document.removeEventListener("click", poke, true);
    };
  }, [body, size]);  // eslint-disable-line react-hooks/exhaustive-deps

  // the walk's poses (Guide.jsx, moves.js) become moves
  useEffect(() => {
    const s = stage.current;
    if (!ready || !s?.owns(host)) return;
    if (pose === "speak") {
      s.wake();
      if (!s.anim.busy.includes("talk")) s.play("talk");
      clearTimeout(talk.current); talk.current = setTimeout(() => s.stop("talk"), 420);
    } else if (pose === "cheer") { s.wake(); s.play("cheer"); }
    else if (pose === "hop") {
      s.wake();
      const kind = host.current.closest(".gd-sprite")?.dataset.move;
      if (kind === "swim" || kind === "crawl") { s.play("fly"); setTimeout(() => s.stop("fly"), 1400); } else s.play("hop");
    } else if (pose === "idle") s.stop("fly");
  }, [pose, ready]);

  return <span ref={host} className="gd-live" />;
}
