// Every tab opens like an app (Amit, 2026-12-19): a panel comes in from the side and, in 3 to 5 seconds, shows what the
// tab holds, drawn from the tab's own data (scenes.js). Rules it keeps:
//   - the page loads and renders underneath as usual; this is a layer on top and never delays it
//   - full version the first time you open a kind of page, a version under a second after that
//   - a tap anywhere, Esc or "Skip" ends it at once
//   - nothing moves under reduced motion, "Keep things still" or any "I'm overstimulated" level (those all answer the
//     reduced-motion question with yes); the menu's "Replay this page's intro" then shows one still picture instead
//   - high contrast is drawn in black on white
// Testing: ?tabintro=1 always plays the full version, ?tabintro=0 none, &at=2500 holds one frame, ?motion=1 overrides
// a reduced-motion machine for the session (same switch as the story).
import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { sceneFor } from "./scenes.js";
import { draw, palette, preload, FULL, SHORT } from "./engine.js";
import Tour from "./Tour.jsx";
import { arriving } from "../start/want.js";
import "./tabintro.css";

const KEY = "relish.tabintro.v1";
const seen = () => { try { return JSON.parse(localStorage.getItem(KEY) || "[]"); } catch { return []; } };
const mark = (k) => { try { const s = seen(); if (!s.includes(k)) localStorage.setItem(KEY, JSON.stringify([...s, k])); } catch { /* private mode */ } };
const query = () => new URLSearchParams(window.location.search);
function forced() {
  try { if (query().get("motion") === "1") sessionStorage.setItem("relish-story-motion", "1"); return sessionStorage.getItem("relish-story-motion") === "1"; } catch { return false; }
}
const still = () => !forced() && !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
const done = (key) => window.dispatchEvent(new CustomEvent("relish:tabintro-done", { detail: { key } }));
// The full intro plays by itself for AUTO ms, then waits: "Scroll to keep going". From there the scroll position of the
// track drives the rest of the timeline, so a reader can go slowly, stop, or scroll to the end. Tap or Esc still skips.
const AUTO = 1600;
const CLIP = { frames: 72, fps: 24, len: 3.0 };   // a rendered clip: 72 frames at 24 fps (Blender, 2026-12-22)

export default function TabIntro() {
  const { pathname } = useLocation();
  const [run, setRun] = useState(null);          // { id, key, scene, mode: "full" | "short" | "still" }
  const [fact, setFact] = useState(0);
  const [leaving, setLeaving] = useState(false);
  const [phase, setPhase] = useState("auto");    // "auto" plays by itself; "scroll" waits for the reader
  const canvas = useRef(null), track = useRef(null), last = useRef(null), count = useRef(0);

  const start = (key, scene, mode) => { setFact(0); setLeaving(false); setPhase("auto"); setRun({ id: ++count.current, key, scene, mode }); };
  const end = () => setLeaving(true);

  // decide what to play when the address changes
  useEffect(() => {
    // a reader the first-visit path has just landed here has had their opening: this page's own intro waits for next time
    const found = sceneFor(pathname), q = query().get("tabintro") || (arriving(pathname) ? "0" : null);
    const key = found?.key || pathname;
    document.documentElement.dataset.intro = found ? key : "";
    const same = last.current === key; last.current = key;
    if (!found || q === "0" || (same && q !== "1")) { setRun(null); if (!same) done(key); return undefined; }
    if (still()) { if (found.scene?.clip) { start(key, found.scene, "still"); return undefined; } setRun(null); done(key); return undefined; }
    const mode = q === "1" || !seen().includes(key) ? "full" : "short";
    let live = true;
    const go = (scene) => { if (!live) return; if (!scene) { done(key); return; } if (scene.clip && mode !== "full") { mark(key); done(key); return; } mark(key); start(key, scene, mode); };
    if (found.scene) go(found.scene);
    else { setRun(null); const t0 = performance.now(); found.load().then((s) => (performance.now() - t0 < 1500 ? go(s) : done(key)), () => done(key)); }
    return () => { live = false; };
  }, [pathname]);

  // "Replay this page's intro" in the menu
  useEffect(() => {
    const again = async () => {
      const found = sceneFor(window.location.pathname); if (!found) return;
      const scene = found.scene || (await found.load().catch(() => null)); if (!scene) return;
      start(found.key, scene, still() ? "still" : "full");
    };
    window.addEventListener("relish:tabintro-replay", again);
    return () => window.removeEventListener("relish:tabintro-replay", again);
  }, []);

  // the animation itself
  useEffect(() => {
    if (!run || run.scene.clip) return undefined;
    const c = canvas.current, g = c.getContext("2d"), pal = palette(), { scene, mode } = run;
    const hold = Number(query().get("at")) || 0, total = mode === "short" ? SHORT : FULL;
    let raf = 0, t0 = 0, W = 0, H = 0, shown = -1, waiting = false, prog = 0;
    preload(scene, pal);
    const size = () => { const r = Math.min(window.devicePixelRatio || 1, 2); W = c.clientWidth; H = c.clientHeight; c.width = W * r; c.height = H * r; g.setTransform(r, 0, 0, r, 0, 0); scene._grid = null; };
    const tr = track.current;
    const onScroll = () => { if (!tr) return; const max = tr.scrollHeight - tr.clientHeight; prog = max > 0 ? Math.min(1, tr.scrollTop / max) : 0; };
    tr?.addEventListener("scroll", onScroll, { passive: true });
    const frame = (now) => {
      if (!t0) t0 = now;
      const elapsed = now - t0;
      if (mode === "full" && !hold && !waiting && elapsed >= AUTO) { waiting = true; setPhase("scroll"); }
      const t = mode === "still" ? FULL : hold || (waiting ? AUTO + prog * (FULL - AUTO) : elapsed);
      draw(g, scene, t, W, H, pal, mode === "still" ? "full" : mode);
      const n = scene.facts.length, f = mode === "full" ? Math.min(n - 1, Math.floor((t / (FULL - 700)) * n)) : 0;
      if (f !== shown) { shown = f; setFact(f); }
      if (mode === "still") { if (scene.actors.some((a) => a.img) && now - t0 < 1200) raf = requestAnimationFrame(frame); return; }
      if (!hold && t >= total) { end(); return; }   // scrolled to the end, or the timed end of a short intro
      raf = requestAnimationFrame(frame);
    };
    size(); window.addEventListener("resize", size);
    raf = requestAnimationFrame(frame);
    const key = (ev) => { if (ev.key === "Escape") end(); };
    document.addEventListener("keydown", key);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", size); tr?.removeEventListener("scroll", onScroll); document.removeEventListener("keydown", key); };
  }, [run]);

  // a rendered clip (scene.clip): its frames (public/intros/<clip>/fNNNN.webp) are drawn on the canvas. It plays by
  // itself for AUTO ms, then waits; the reader's scroll moves through the rest. Frames, not a video file, because a host
  // that does not answer byte-range requests cannot seek a video.
  useEffect(() => {
    const cl = run?.scene?.clip;
    if (!cl) return undefined;
    if (run.mode === "still") { const t = setTimeout(end, 2600); return () => clearTimeout(t); }   // reduced motion: the poster, briefly
    const c = canvas.current; if (!c) return undefined;
    const g = c.getContext("2d"), { frames, fps, len } = CLIP;
    const imgs = Array.from({ length: frames }, (_, i) => { const im = new Image(); im.src = `/intros/${cl}/f${String(i + 1).padStart(4, "0")}.webp`; return im; });
    const hold = Number(query().get("at")) || 0, tr = track.current;
    let raf = 0, t0 = 0, W = 0, H = 0, waiting = false, prog = 0;
    const size = () => { const r = Math.min(window.devicePixelRatio || 1, 2); W = c.clientWidth; H = c.clientHeight; c.width = W * r; c.height = H * r; g.setTransform(r, 0, 0, r, 0, 0); };
    const onScroll = () => { if (!tr || !waiting) return; const max = tr.scrollHeight - tr.clientHeight; prog = max > 0 ? Math.min(1, tr.scrollTop / max) : 0; };
    const drawAt = (sec) => {
      const i = Math.max(0, Math.min(frames - 1, Math.round(sec * fps))), im = imgs[i];
      if (!im.complete || !im.naturalWidth) return;
      const S = im.naturalWidth, wide = W >= 700;
      const k = wide ? Math.min(W, H) / S : Math.max(W, H) / S;      // wide: the whole square; phone: fill the screen
      g.fillStyle = "#fefcf3"; g.fillRect(0, 0, W, H);
      g.drawImage(im, (W - S * k) / 2, (H - S * k) / 2, S * k, S * k);
      c.dataset.sec = sec.toFixed(2);
    };
    const frame = (now) => {
      if (!t0) t0 = now;
      let sec;
      if (hold) sec = hold / 1000;
      else if (waiting) sec = AUTO / 1000 + prog * (len - AUTO / 1000);
      else {
        sec = (now - t0) / 1000;
        if (sec >= AUTO / 1000) { waiting = true; setPhase("scroll"); sec = AUTO / 1000; }
      }
      drawAt(sec);
      if (!hold && waiting && prog >= 0.999) { end(); return; }
      if (!hold) raf = requestAnimationFrame(frame);
    };
    size(); window.addEventListener("resize", size);
    tr?.addEventListener("scroll", onScroll, { passive: true });
    // draw as soon as the first frame is in; the rest load behind it
    imgs[0].onload = () => { if (hold) drawAt(hold / 1000); };
    raf = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", size); tr?.removeEventListener("scroll", onScroll); };
  }, [run]);

  // leave: fade out, then hand over to the tour
  useEffect(() => {
    if (!leaving || !run) return undefined;
    const key = run.key, t = setTimeout(() => { setRun(null); setLeaving(false); done(key); }, 280);
    return () => clearTimeout(t);
  }, [leaving, run]);

  const s = run?.scene;
  return (
    <>
      {run && (
        <div className={`ti ti-${run.mode}${leaving ? " ti-out" : ""}${s.clip ? " ti-clipped" : ""}`} key={run.id} onClick={end} data-no-gloss>
          <canvas ref={canvas} aria-hidden="true" />
          {s.clip && run.mode === "still" && <img className="ti-clip" src={`/intros/${s.clip}-poster.jpg`} alt="" />}
          {s.clip && <h2 className="ti-sr">{s.title}</h2>}
          {run.mode === "full" && (
            <div ref={track} className="ti-track" style={{ overflowY: phase === "scroll" ? "auto" : "hidden" }} aria-hidden="true">
              <div className="ti-spacer" />
            </div>
          )}
          {run.mode === "full" && phase === "scroll" && <p className="ti-hint" aria-hidden="true">Scroll to keep going</p>}
          <div className="ti-head" aria-hidden="true">
            <span className="ti-kicker">{s.kicker}</span>
            <span className="ti-title">{s.title}</span>
          </div>
          <div className="ti-say" aria-hidden="true">
            {run.mode === "full" && <p className="ti-fact" key={fact}>{s.facts[fact]}</p>}
            {run.mode === "short" && <p className="ti-fact">{s.short}</p>}
            {run.mode === "still" && <ul className="ti-facts">{s.facts.map((f) => <li key={f}>{f}</li>)}</ul>}
          </div>
          {run.mode === "full" && <div className="ti-dots" aria-hidden="true">{s.facts.map((f, i) => <i key={f} className={i <= fact ? "on" : ""} />)}</div>}
          <button type="button" className="ti-skip" onClick={end}>{run.mode === "still" ? "Close" : "Skip intro"}</button>
        </div>
      )}
      <Tour />
    </>
  );
}
