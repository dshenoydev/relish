// The same hello for every reader whose device will not run the live model (old phones, data saver, software graphics,
// a failed download), and for bodies with no model yet: the pre-drawn poses fly the same path, loop, skid, wave and
// speak. No three.js. Motion settings are checked before this is ever mounted (Guide.jsx).
import { useEffect, useRef, useState } from "react";
import { sheet } from "../Sprite.jsx";
import { burst } from "../moves.js";
import { CRUMBS } from "./support.js";
import { MET, get, set, homeBeside, flight, placeBubble, Bubble, FLY } from "./hello.jsx";

const IDLE = 0, BLINK = 1, HOP = 3, CHEER = 4;

export default function FlatGreeting({ body, costume = "none", onWalk, onRead }) {
  const [home, setHome] = useState(null);
  const [say, setSay] = useState(null);
  const [leaving, setLeaving] = useState(false);
  const host = useRef(null), art = useRef(null), box = useRef(null), h1Ref = useRef(null), busy = useRef(true);
  const first = useRef(get(MET) !== "1");

  const pose = (i, size) => { if (art.current) art.current.style.backgroundPosition = `${-i * size}px 0`; };
  const stand = (h) => {
    // cut at the page's right edge: an overhanging box would make the page scroll sideways
    const wide = Math.min(h.size, document.documentElement.clientWidth - (h.x - scrollX));
    Object.assign(host.current.style, { left: `${h.x}px`, top: `${h.y}px`, width: `${wide}px`, height: `${h.size}px`, transform: "", overflow: "clip" });
    Object.assign(art.current.style, { width: `${h.size}px`, height: `${h.size}px`, backgroundSize: `${h.size * 5}px ${h.size}px` });
  };
  const bounce = (keys, ms) => art.current?.animate(keys.map(([y, sx, sy, r = 0]) => ({ transform: `translateY(${y}px) rotate(${r}deg) scale(${sx}, ${sy})` })), { duration: ms, easing: "ease-out" });

  useEffect(() => {
    let live = true, raf = 0, timers = [], off = null;
    const later = (fn, ms) => timers.push(setTimeout(() => live && fn(), ms));
    (async () => {
      const h1 = document.querySelector("main h1");
      if (!h1) return;
      await document.fonts?.ready;
      const img = new Image(); img.src = sheet(body, costume);
      await img.decode().catch(() => {});
      if (!live) return;
      h1Ref.current = h1;
      const h = homeBeside(h1), c = h.size;
      stand(h); setHome(h);
      art.current.style.backgroundImage = `url(${img.src})`;
      const blink = () => later(() => { if (!busy.current) { pose(BLINK, c); later(() => pose(IDLE, c), 160); } blink(); }, 3600);
      const wave = () => {
        [0, 240, 480, 720, 960].forEach((ms, i) => later(() => pose(i % 2 ? IDLE : CHEER, c), ms));
        later(() => { busy.current = false; pose(IDLE, c); }, 1250);
        bounce([[0, 1, 1], [0, 1, 1, -5], [0, 1, 1, 4], [0, 1, 1, -3], [0, 1, 1]], 1100);
      };
      const arrive = (skid) => {
        cancelAnimationFrame(raf); off?.(); stand(h); set(MET, "1");
        if (skid) bounce([[0, 1.16, 0.84, 8], [-6, 0.95, 1.06, -3], [0, 1, 1]], 360);
        later(wave, skid ? 280 : 0);
        later(() => setSay(placeBubble(h, h1)), skid ? 540 : 260);
        blink();
      };
      if (!first.current || scrollY > h.y) { pose(HOP, c); bounce([[c * 0.5, 0.9, 1.1], [-c * 0.18, 0.95, 1.06], [0, 1.1, 0.9], [0, 1, 1]], 480); later(() => arrive(false), 480); return; }

      const vw = document.documentElement.clientWidth, H = Math.min(innerHeight, 900);
      const { path, rest, top } = flight(h, vw, H);
      // fixed to the window while flying, so a scrolling reader still sees it
      Object.assign(host.current.style, { position: "fixed", left: "0px", top: "0px", width: `${c}px`, overflow: "visible" });
      pose(CHEER, c);
      let t0 = 0, last = 0, puff = 0, skidding = 0;
      const land = () => { host.current.style.position = ""; };   // stand() then puts it back in the page
      const place = (p, deg, sx = 1, sy = 1) => { host.current.style.transform = `translate(${p.x - c / 2}px, ${p.y - c * 0.52}px) rotate(${deg}deg) scale(${sx}, ${sy})`; };
      const step = (now) => {
        if (!live) return;
        t0 ||= now; const t = (now - t0) / 1000, dt = last ? (now - last) / 1000 : 0; last = now;
        if (t < FLY) {
          const u = t / FLY, p = path(u), q = path(Math.max(0, u - 0.012));
          const loop = u >= 0.34 && u < 0.68;
          const lean = Math.max(-28, Math.min(28, (p.x - q.x) * -2));
          place(p, loop ? -((u - 0.34) / 0.34) * 360 : lean);
          if ((puff += dt) > 0.09 && p.x < vw - 44) { puff = 0; burst(p.x + scrollX, p.y + scrollY + c * 0.2, body, false, CRUMBS[body] || "#c9b98a"); }
        } else {
          if (!skidding) { skidding = 1; pose(HOP, c); }
          const u = Math.min(1, (t - FLY) / 0.55), v = 1 - (1 - u) ** 3;
          const p = { x: rest.x - c * 0.35 * (1 - v), y: rest.y };
          place(p, 12 * (1 - v), 1 + 0.12 * (1 - v), 1 - 0.12 * (1 - v));
          if (u < 0.6 && (puff += dt) > 0.07) { puff = 0; burst(p.x + scrollX - c * 0.12, rest.y + top + c * 0.34, body, false, "#d8cfae"); }
          if (u >= 1) { land(); arrive(true); return; }
        }
        raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
      const skip = () => { land(); arrive(false); };
      window.addEventListener("pointerdown", skip, { capture: true, once: true });
      off = () => { window.removeEventListener("pointerdown", skip, true); off = null; };
    })();
    return () => { live = false; cancelAnimationFrame(raf); timers.forEach(clearTimeout); off?.(); };
  }, [body, costume]);  // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const again = () => { if (!h1Ref.current || busy.current) return; const h = homeBeside(h1Ref.current); stand(h); setHome(h); setSay(null); };
    window.addEventListener("resize", again);
    return () => window.removeEventListener("resize", again);
  }, []);  // eslint-disable-line react-hooks/exhaustive-deps

  const poke = () => {
    if (busy.current || !home) return;
    pose(CHEER, home.size);
    bounce([[0, 1.12, 0.88], [-18, 0.93, 1.08, -6], [0, 1.08, 0.92, 4], [0, 1, 1]], 620);
    setTimeout(() => pose(IDLE, home.size), 620);
  };
  const answer = (walk) => {
    setLeaving(true);
    if (home) { pose(CHEER, home.size); bounce([[0, 1.1, 0.9], [-22, 0.94, 1.08], [0, 1, 1]], 600); }
    setTimeout(walk ? onWalk : onRead, 650);
  };

  return (
    <>
      <div ref={host} className="gd-greeter gd-flat" data-no-gloss aria-hidden="true"><span ref={art} className="gd-sprite-art" /></div>
      {home && !leaving && (
        <button type="button" className="gd-greeter-poke" onClick={poke} aria-label="Say hello to your guide"
          style={{ left: home.x + home.size * 0.25, top: home.y + home.size * 0.16, width: home.size * 0.5, height: home.size * 0.72 }} />
      )}
      {say && !leaving && <Bubble say={say} first={first.current} h1Ref={h1Ref} box={box} onWalk={() => answer(true)} onRead={() => answer(false)} />}
    </>
  );
}
