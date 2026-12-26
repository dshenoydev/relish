// The first hello. On a reader's first article the guide flies in, loops once with a trail of its own seeds, skids to a
// stop beside the title, waves, and only then opens "Hi, I'm your guide" from where it stands. About 2.5 seconds; any tap
// skips to the end; the page scrolls as usual; plays once. Later visits get a short hop in. Loaded after the article is
// on screen (Guide.jsx imports it lazily), and only where motion is welcome.
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { getStage } from "./stage.js";
import { perform, letters, canPlay, WANT } from "./play.js";
import { mayPlayAlone, played, tapped } from "./memory.js";
import { burst } from "../moves.js";
import { CRUMBS } from "./support.js";

const MET = "relish.guide.met";
const get = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
const set = (k, v) => { try { localStorage.setItem(k, v); } catch { /* private mode */ } };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const TAPS = ["peek", "tug", "balance", "give"];

/** Where the guide stands: beside the title, clear of its letters. Page pixels of the cell's corner, and its size. */
export function homeBeside(h1) {
  const vw = document.documentElement.clientWidth, narrow = vw < 720;
  const r = document.createRange(); r.selectNodeContents(h1);
  const lines = [...r.getClientRects()].filter((q) => q.width > 2);
  const box = h1.getBoundingClientRect(), last = lines[lines.length - 1] || box;
  let size = narrow ? 118 : 196;
  let x = narrow ? vw - 4 - size * 0.86 : Math.min(vw - 4 - size * 0.86, Math.max(...lines.map((q) => q.right)) - size * 0.1);
  let feet = last.bottom - (narrow ? 0 : 10);
  // a long title reaches under the guide: stand on top of its first line instead, a little smaller
  const hits = lines.some((q) => q.right > x + size * 0.27 && q.bottom > feet - size * 0.7 && q.top < feet);
  if (hits) { size = narrow ? 96 : 150; x = vw - (narrow ? 6 : Math.max(6, vw - box.right - size * 0.2)) - size * 0.82; feet = (lines[0] || box).top + 4; }
  return { x: Math.round(x + scrollX), y: Math.round(feet + scrollY - size * 0.875), size, above: hits };
}

export default function Greeting({ body, onWalk, onRead }) {
  const [home, setHome] = useState(null);
  const [say, setSay] = useState(null);                  // bubble placement, once it has waved
  const [leaving, setLeaving] = useState(false);
  const host = useRef(null), bubble = useRef(null), stage = useRef(null), trick = useRef(null), busy = useRef(true), taps = useRef(0);
  const first = useRef(get(MET) !== "1");
  const skipRef = useRef(null), h1Ref = useRef(null), release = useRef(null);

  /** the canvas round the guide where it stands */
  const rest = (h) => {
    const s = stage.current, b = { x: h.size * 0.14, top: h.size * 0.45, bottom: h.size * 0.08 };
    release.current = s.attach(host.current, host);
    Object.assign(host.current.style, { left: `${h.x}px`, top: `${h.y}px` });
    s.layout({ x: -b.x, y: -b.top, w: h.size + b.x * 2, h: h.size + b.top + b.bottom }, { x: b.x, y: b.top, size: h.size });
  };

  useEffect(() => {
    let live = true, timers = [];
    const later = (fn, ms) => timers.push(setTimeout(() => live && fn(), ms));
    (async () => {
      const h1 = document.querySelector("main h1");
      if (!h1) throw new Error("no title");
      await document.fonts?.ready;
      const s = await getStage(body);
      if (!live) return;
      stage.current = s; h1Ref.current = h1;
      const h = homeBeside(h1);
      setHome(h);
      await new Promise((r) => requestAnimationFrame(r));
      if (!live) return;
      const c = h.size, unit = c / 3, vw = document.documentElement.clientWidth;
      const arrive = () => {
        if (!live) return;
        s.frame(null); s.turn.x = s.turn.y = s.turn.z = 0; s.stop("fly");
        rest(h);
        s.play("wave");
        later(() => { busy.current = false; }, 1700);
        later(() => open(h), 260);
        set(MET, "1");
        // a first letter trick, once, if the reader is still just looking
        later(() => auto(), 6500);
      };
      if (!first.current || scrollY > h.y) { rest(h); s.play("hop"); later(() => { s.play("wave"); open(h); }, 500); later(() => { busy.current = false; }, 2200); return; }

      // ---- the flight: across, one loop, round to the title, skid
      release.current = s.attach(host.current, host);
      const top = scrollY, H = Math.min(innerHeight, 900);
      Object.assign(host.current.style, { left: "0px", top: `${top}px` });
      s.layout({ x: 0, y: 0, w: vw, h: H }, { x: vw + c, y: H, size: c });
      const R = Math.min(vw * 0.17, H * 0.11, 130);
      const loop = { x: vw * 0.42, y: clamp(h.y - top + c * 1.9, R * 2 + 70, H - R - 40) };
      const rest0 = { x: h.x + c / 2, y: h.y - top + c * 0.52 };          // body centre at home
      const bez = (a, b, d, e, u) => { const v = 1 - u; return { x: v ** 3 * a.x + 3 * v * v * u * b.x + 3 * v * u * u * d.x + u ** 3 * e.x, y: v ** 3 * a.y + 3 * v * v * u * b.y + 3 * v * u * u * d.y + u ** 3 * e.y }; };
      const low = { x: loop.x, y: loop.y + R };
      const path = (u) => {
        if (u < 0.34) return bez({ x: vw + c * 0.7, y: loop.y - R }, { x: vw * 0.85, y: loop.y - R * 0.4 }, { x: low.x + R * 2.2, y: low.y }, low, u / 0.34);
        if (u < 0.68) { const a = ((u - 0.34) / 0.34) * Math.PI * 2; return { x: loop.x - Math.sin(a) * R, y: loop.y + Math.cos(a) * R }; }
        return bez(low, { x: low.x - R * 2.4, y: low.y }, { x: rest0.x - c * 1.5, y: rest0.y + c * 0.1 }, { x: rest0.x - c * 0.35, y: rest0.y }, (u - 0.68) / 0.32);
      };
      s.play("fly", { cut: true });
      let t = 0, puff = 0, spin = 0, prevA = null, skidding = 0;
      const FLY = 1.85;
      const setAt = (p, lean) => {
        const L = 1.08 * unit;
        s.moveCell(p.x + Math.sin(lean) * L - c / 2, p.y + Math.cos(lean) * L - c * 0.875);
        s.turn.z = lean;
      };
      s.frame((dt) => {
        if (skidding) {
          skidding += dt;
          const u = Math.min(1, (skidding - 1e-3) / 0.55), v = 1 - (1 - u) ** 3;
          s.moveCell(rest0.x - c * 0.35 * (1 - v) - c / 2, rest0.y - c * 0.52);
          s.turn.y = 0.35 * (1 - v); s.turn.z *= Math.max(0, 1 - dt * 14);
          if (u < 0.6 && (puff += dt) > 0.07) { puff = 0; burst(rest0.x - c * 0.35 * (1 - v) - c * 0.12, top + h.y - top + c * 0.86, body, false, "#d8cfae"); }
          if (skidding > 0.7) arrive();
          return;
        }
        t += dt;
        const u = Math.min(1, t / FLY), p = path(u), q = path(Math.max(0, u - 0.012));
        // head first along the way it is going; "heading" is unwrapped so the loop turns right over
        const a = Math.atan2(-(p.y - q.y), p.x - q.x);
        if (prevA !== null) spin += Math.atan2(Math.sin(a - prevA), Math.cos(a - prevA)); else spin = a;
        prevA = a;
        const inLoop = u >= 0.34 && u < 0.68;
        const lean = inLoop ? spin - Math.PI : clamp(Math.atan2(Math.sin(spin - Math.PI), Math.cos(spin - Math.PI)) * 0.55, -0.6, 0.6);
        setAt(p, lean);
        s.turn.y = inLoop ? -0.3 : -0.55 * Math.sign(q.x - p.x || 1);
        if ((puff += dt) > 0.09) { puff = 0; burst(p.x - Math.cos(a) * c * 0.3, top + p.y + Math.sin(a) * c * 0.3, body, false, CRUMBS[body]); }
        if (u >= 1) { skidding = 1e-3; s.stop("fly"); s.play("skid", { cut: false }); }
      });
      const skip = () => { if (skidding < 0.7 && s.owns(host)) { window.removeEventListener("pointerdown", skip, true); arrive(); skidding = 9; } };
      skipRef.current = skip;
      window.addEventListener("pointerdown", skip, true);
      later(() => window.removeEventListener("pointerdown", skip, true), 3000);
    })().catch((e) => { console.warn("greeting:", e.message); setSay({ fallback: true }); });

    function open(h) {
      const vw = document.documentElement.clientWidth, h1 = h1Ref.current;
      const beside = vw - (h.x + h.size * 0.86) > 250;
      if (beside) setSay({ x: h.x + h.size * 0.9, y: h.y + h.size * 0.22, w: Math.min(350, vw - (h.x + h.size * 0.9) - 14), tail: "left" });
      else {
        const b = h1.getBoundingClientRect(), y = b.bottom + scrollY + 14, x = Math.max(8, b.left + scrollX - 6);
        const w = Math.min(vw - 16, 420);
        setSay({ x, y, w, tail: "up", at: clamp(h.x + h.size / 2 - x, 24, w - 24), room: true });
      }
    }
    function auto() {
      if (busy.current || !canPlay() || !mayPlayAlone() || document.hidden) return;
      const pick = letters(document.querySelector("main"), { want: WANT.tug }).filter((p) => p.el.closest("h1"));
      if (pick.length) { played(); run("tug", pick[pick.length - 1]); }
    }
    return () => {
      live = false; timers.forEach(clearTimeout);
      if (skipRef.current) window.removeEventListener("pointerdown", skipRef.current, true);
      trick.current?.stop(); release.current?.();
    };
  }, [body]);

  // on a phone the words make room under the title, so the bubble never sits on them
  useLayoutEffect(() => {
    const h1 = h1Ref.current;
    if (!say?.room || !h1 || !bubble.current) return undefined;
    const before = h1.style.marginBottom;
    h1.style.transition = "margin-bottom .25s ease";
    h1.style.marginBottom = `${bubble.current.offsetHeight + 24}px`;
    return () => { h1.style.marginBottom = before; h1.style.transition = ""; };
  }, [say]);

  // the window changed shape: stand beside the title again
  useEffect(() => {
    const again = () => { if (!h1Ref.current || busy.current) return; trick.current?.stop(); const h = homeBeside(h1Ref.current); setHome(h); rest(h); setSay(null); };
    window.addEventListener("resize", again);
    return () => window.removeEventListener("resize", again);
  }, []);

  async function run(kind, pick) {
    const s = stage.current, h = homeBeside(h1Ref.current);
    if (busy.current || !s) return;
    busy.current = true;
    const other = kind === "juggle" ? letters(document.querySelector("main"), { want: WANT.juggle }).find((p) => p.el === pick.el && p.rect.left !== pick.rect.left) : null;
    trick.current = perform(s, kind, pick, h, { body, other, onTap: tapped });
    await trick.current.done;
    trick.current = null;
    if (host.current) rest(h);
    busy.current = false;
  }
  const poke = () => {
    tapped();
    const s = stage.current;
    if (!s || busy.current) return;
    s.wake(); s.play("giggle");
    const kind = TAPS[taps.current++ % TAPS.length];
    const all = letters(document.querySelector("main"), { want: WANT[kind] });
    const pick = all.find((p) => p.el.closest("h1")) || all[0];
    if (pick && canPlay()) setTimeout(() => run(kind, pick), 900);
  };

  // for the recorder (scripts/guide/three/record.mjs): play a named trick now; dev builds only
  useEffect(() => {
    if (!import.meta.env.DEV && !import.meta.env.VITE_VERSION_SWITCH) return undefined;
    window.__gdPlay = (kind) => {
      const all = letters(document.querySelector("main"), { want: WANT[kind] });
      const pick = all.find((p) => p.el.closest("h1")) || all[0];
      if (!pick) return "no letter";
      run(kind, pick); return `${kind}: ${pick.ch} of ${pick.word}`;
    };
    return () => { delete window.__gdPlay; };
  }, []);

  const answer = (walk) => {
    trick.current?.stop();
    const s = stage.current;
    setLeaving(true);
    if (!walk || !s) { s?.play("wave"); setTimeout(onRead, 650); return; }
    s.play("cheer");
    setTimeout(onWalk, 700);
  };

  return (
    <>
      <div ref={host} className="gd-greeter" data-no-gloss />
      {home && !leaving && (
        <button type="button" className="gd-greeter-poke" onClick={poke} aria-label="Say hello to your guide"
          style={{ left: home.x + home.size * 0.25, top: home.y + home.size * 0.16, width: home.size * 0.5, height: home.size * 0.72 }} />
      )}
      {say && !say.fallback && !leaving && (
        <aside ref={bubble} className="gd-hello" data-tail={say.tail} aria-label="Reading guide" data-no-gloss style={{ left: say.x, top: say.y, width: say.w, "--tail": `${say.at || 24}px` }}>
          <p><b>{first.current ? "Hi, I'm your guide." : "Good to see you again."}</b> Want me to walk you through this page, one bit at a time? Tap Next, no scrolling.</p>
          <div className="gd-offer-actions">
            <button type="button" className="gd-next" onClick={() => answer(true)}>Walk me through</button>
            <button type="button" className="gd-plain" onClick={() => answer(false)}>I'll read myself</button>
          </div>
        </aside>
      )}
    </>
  );
}
