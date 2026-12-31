// The same hello for every reader whose device will not run the live model (old phones, data saver, software graphics,
// a failed download), and for bodies with no model yet: the pre-drawn poses fly the same path, loop, skid, wave and
// speak. No three.js. Motion settings are checked before this is ever mounted (Guide.jsx).
import { useEffect, useRef, useState } from "react";
import { sheet } from "../Sprite.jsx";
import { burst } from "../moves.js";
import { contact } from "../contact.js";
import { CRUMBS, isStill } from "./support.js";
import { blinkWait, FLAT_SHUT_MS } from "./acts.js";
import { MET, get, set, homeBeside, flight, placeBubble, Bubble, Said, FLY, teaseSpot } from "./hello.jsx";

const IDLE = 0, BLINK = 1, HOP = 3, CHEER = 4;
// presence teasing for the pre-drawn guide: the same poses and bounces, in its cell beside the title, each under 2 s
// ms: how long the guide is busy (no other act starts); dur: the bounce itself; keys: the bounce's frames
const TEASE = {
  peek: { ms: 1500, pose: IDLE, dur: 1500, keys: [[0, 1, 1], [-12, 0.98, 1.03], [-12, 0.98, 1.03], [0, 1, 1]] },   // rises over the edge, then back
  taunt: { ms: 1000, pose: CHEER, dur: 900, keys: [[0, 1, 1], [-4, 1.02, 0.98, -6], [0, 1, 1, 6], [-3, 1, 1, -5], [0, 1, 1]] },   // a wiggle held in the wave pose
  stumble: { ms: 1200, pose: HOP, dur: 600, keys: [[0, 1, 1], [0, 1.16, 0.84, 8], [-6, 0.95, 1.06, -3], [0, 1, 1]] },   // a slip sideways, then a catch
};

/** How far right the drawn body reaches, as a share of its square, over all the poses on the sheet. */
function reachRight(img) {
  try {
    const cells = 5, c = 100, el = document.createElement("canvas");
    el.width = c * cells; el.height = c;
    const g = el.getContext("2d", { willReadFrequently: true });
    g.drawImage(img, 0, 0, el.width, el.height);
    const d = g.getImageData(0, 0, el.width, c).data;
    let most = 0;
    for (let j = 0; j < c; j++) for (let i = 0; i < el.width; i++) if (d[(j * el.width + i) * 4 + 3] > 200) most = Math.max(most, ((i % c) + 1) / c);
    return most;
  } catch { return 0; }
}

export default function FlatGreeting({ body, costume = "none", onWalk, onRead, stay = false, card = true }) {
  const [home, setHome] = useState(null);
  const [say, setSay] = useState(null);
  const [leaving, setLeaving] = useState(false);
  const host = useRef(null), art = useRef(null), box = useRef(null), h1Ref = useRef(null), busy = useRef(true);
  const cardRef = useRef(card);   // the bubble opens only when the card was offered (not for a reader who chose already)
  cardRef.current = card;
  const first = useRef(get(MET) !== "1");
  const wideTo = useRef(0), size = useRef(0), arriveNow = useRef(null), width = useRef(0);

  const pose = (i) => { if (art.current) art.current.style.backgroundPosition = `${-i * size.current}px 0`; };
  const stand = (h) => {
    size.current = h.size;
    // cut at the page's right edge: an overhanging box would make the page scroll sideways
    const vw = document.documentElement.clientWidth;
    const x = Math.min(h.x, Math.floor(scrollX + vw - 2 - wideTo.current * h.size));     // a wide body stands further in
    const wide = Math.min(h.size, vw - (x - scrollX));
    Object.assign(host.current.style, { left: `${x}px`, top: `${h.y}px`, width: `${wide}px`, height: `${h.size}px`, transform: "", overflow: "clip" });
    Object.assign(art.current.style, { width: `${h.size}px`, height: `${h.size}px`, backgroundSize: `${h.size * 5}px ${h.size}px` });
  };
  const bounce = (keys, ms) => art.current?.animate(keys.map(([y, sx, sy, r = 0]) => ({ transform: `translateY(${y}px) rotate(${r}deg) scale(${sx}, ${sy})` })), { duration: ms, easing: "ease-out" });

  useEffect(() => {
    let live = true, raf = 0, timers = [], off = null;
    const later = (fn, ms) => timers.push(setTimeout(() => live && fn(), ms));
    width.current = document.documentElement.clientWidth;
    (async () => {
      const h1 = document.querySelector("main h1");
      if (!h1) return;
      await document.fonts?.ready;
      const img = new Image(); img.src = sheet(body, costume);
      // a costume's picture that does not arrive: the bare guide says hello, never an empty spot
      await img.decode().catch(() => { img.src = sheet(body, "none"); return img.decode().catch(() => {}); });
      if (!live) return;
      h1Ref.current = h1;
      wideTo.current = reachRight(img);
      const h = homeBeside(h1), c = h.size;
      stand(h); setHome(h);
      art.current.style.backgroundImage = `url(${img.src})`;
      // the same rhythm as the 3D guide (acts.js): an irregular rest gap of 2-8 s, now and then a quick double. The shut
      // picture is one frame, so it shows for the close and the hold (FLAT_SHUT_MS), and the gap counts from its end.
      const blink = () => later(() => { if (!busy.current) { pose(BLINK); later(() => pose(IDLE), FLAT_SHUT_MS); } blink(); }, blinkWait(Math.random) * 1000 + FLAT_SHUT_MS);
      const wave = () => {
        [0, 240, 480, 720, 960].forEach((ms, i) => later(() => pose(i % 2 ? IDLE : CHEER), ms));
        later(() => { busy.current = false; pose(IDLE); }, 1250);
        bounce([[0, 1, 1], [0, 1, 1, -5], [0, 1, 1, 4], [0, 1, 1, -3], [0, 1, 1]], 1100);
      };
      const arrive = (skid) => {
        cancelAnimationFrame(raf); off?.(); arriveNow.current = null; set(MET, "1");
        const h = homeBeside(h1);                       // asked again: the window may have changed shape on the way
        stand(h); setHome(h); pose(IDLE);
        if (skid) bounce([[0, 1.16, 0.84, 8], [-6, 0.95, 1.06, -3], [0, 1, 1]], 360);
        later(wave, skid ? 280 : 0);
        later(() => { if (cardRef.current) setSay(placeBubble(homeBeside(h1), h1)); }, skid ? 540 : 260);
        blink();
      };
      if (!first.current || scrollY > h.y) { pose(HOP); bounce([[c * 0.5, 0.9, 1.1], [-c * 0.18, 0.95, 1.06], [0, 1.1, 0.9], [0, 1, 1]], 480); later(() => arrive(false), 480); return; }

      const vw = document.documentElement.clientWidth, H = Math.min(innerHeight, 900);
      const { path, rest, top } = flight(h, vw, H);
      // fixed to the window while flying, so a scrolling reader still sees it
      Object.assign(host.current.style, { position: "fixed", left: "0px", top: "0px", width: `${c}px`, overflow: "visible" });
      pose(CHEER);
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
          if (!skidding) {
            skidding = 1; pose(HOP);
            contact({ kind: "land", x: rest.x - c * 0.35 + scrollX, y: top + rest.y + c * 0.355, speed: 700, el: art.current, squash: false });   // the skid squashes itself
          }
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
      // any tap or key ends the entrance (the key still does whatever it does: nothing is swallowed)
      window.addEventListener("pointerdown", skip, true); window.addEventListener("keydown", skip, true);
      arriveNow.current = skip;
      off = () => { window.removeEventListener("pointerdown", skip, true); window.removeEventListener("keydown", skip, true); off = null; };
    })();
    return () => { live = false; cancelAnimationFrame(raf); timers.forEach(clearTimeout); off?.(); arriveNow.current = null; };
  }, [body, costume]);  // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    // a rotated phone: stand beside the title again and keep the greeting; a change of height only moves nothing
    const again = () => {
      const w = document.documentElement.clientWidth;
      if (!h1Ref.current || w === width.current) return;
      width.current = w;
      if (arriveNow.current) { arriveNow.current(); return; }
      const h = homeBeside(h1Ref.current);
      stand(h); setHome(h); pose(IDLE); setSay((old) => old && placeBubble(h, h1Ref.current));
    };
    window.addEventListener("resize", again);
    return () => window.removeEventListener("resize", again);
  }, []);  // eslint-disable-line react-hooks/exhaustive-deps

  const poke = () => {
    if (busy.current || !home) return;
    pose(CHEER);
    bounce([[0, 1.12, 0.88], [-18, 0.93, 1.08, -6], [0, 1.08, 0.92, 4], [0, 1, 1]], 620);
    setTimeout(() => pose(IDLE), 620);
  };
  // presence: a cutesy reader who answers "read myself" keeps the greeter beside the title; it only stops being offered
  // by the walk-through. Its idle acts run from here (below), never while the card is up.
  useEffect(() => {
    if (card || !home || !stay) return undefined;
    let t = 0, tt = 0;
    const tick = () => {
      if (!busy.current && !document.hidden) {
        const name = Math.random() < 0.4 && !isStill() && teaseSpot(h1Ref.current) ? ["peek", "taunt", "stumble"][Math.floor(Math.random() * 3)] : null;
        if (name) {
          const k = TEASE[name];
          busy.current = true; pose(k.pose);
          bounce(k.keys, k.dur);
          tt = setTimeout(() => { busy.current = false; pose(IDLE); }, k.ms);
        } else poke();
      }
      t = setTimeout(tick, 7000 + Math.random() * 5000);
    };
    t = setTimeout(tick, 2500);
    return () => { clearTimeout(t); clearTimeout(tt); busy.current = false; };
  }, [card, !!home, stay]);  // eslint-disable-line react-hooks/exhaustive-deps

  const answer = (walk) => {
    if (!walk && stay) { setSay(null); onRead(); return; }
    setLeaving(true);
    if (home) { pose(CHEER); bounce([[0, 1.1, 0.9], [-22, 0.94, 1.08], [0, 1, 1]], 600); }
    setTimeout(walk ? onWalk : onRead, 650);
  };

  return (
    <>
      <div ref={host} className="gd-greeter gd-flat" data-no-gloss aria-hidden="true"><span ref={art} className="gd-sprite-art" /></div>
      <Said say={say && !leaving} first={first.current} />
      {home && !leaving && (
        <button type="button" className="gd-greeter-poke" onClick={poke} aria-label="Say hello to your guide"
          style={{ left: home.x + home.size * 0.25, top: home.y + home.size * 0.16, width: home.size * 0.5, height: home.size * 0.72 }} />
      )}
      {say && !leaving && <Bubble say={say} first={first.current} h1Ref={h1Ref} box={box} onWalk={() => answer(true)} onRead={() => answer(false)} />}
    </>
  );
}
