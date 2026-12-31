// The 3D model with its buttons. Shows the still picture until the model is drawn, and keeps it if drawing fails.
// `parts` = [{ node, name, card }]; the list under the picture does everything the canvas does, for keyboard and touch.
import { useEffect, useRef, useState } from "react";
import { arr, asset, reducedMotion, useLife, useNear } from "./data.js";

export default function Stage3D({ model, parts, explode = false, alt, caption }) {
  const { food, open, cards } = useLife();
  const box = useRef(null), canvas = useRef(null), api = useRef(null), labels = useRef(null);
  const near = useNear(box);
  const [state, setState] = useState("wait");
  const [apart, setApart] = useState(0);
  const [sel, setSel] = useState(null);
  const [noStill, setNoStill] = useState(false);
  const list = arr(parts).filter((p) => p.node);
  const key = list.map((p) => p.node).join();
  const pick = useRef(null);
  pick.current = (node) => {
    const p = list.find((x) => x.node === node);
    setSel(node); api.current?.light(node);
    if (p && cards[p.card]) open(p.card);
  };

  // labels are moved by hand each frame (no React render); one that would cover another is hidden
  const place = (spots, t, b) => {
    const el = labels.current; if (!el) return;
    const taken = [];
    for (const s of spots) {
      const tag = el.querySelector(`[data-node="${s.id}"]`); if (!tag) continue;
      const w = tag.offsetWidth, h = tag.offsetHeight;
      const x = Math.max(4, Math.min(s.x - w / 2, b.width - w - 4)), y = Math.max(4, Math.min(s.y - h / 2, b.height - h - 4));
      const clash = taken.some((r) => x < r[0] + r[2] && r[0] < x + w && y < r[1] + r[3] && r[1] < y + h);
      tag.style.transform = `translate(${x}px, ${y}px)`;
      tag.style.opacity = explode && t > 0.55 && !clash ? "1" : "0";
      tag.style.pointerEvents = tag.style.opacity === "1" ? "auto" : "none";
      if (!clash) taken.push([x, y, w, h]);
    }
  };

  useEffect(() => {
    if (!near || !model) return undefined;
    let dead = false, stage = null, t = 0;
    setState("wait");
    // building the model takes a few hundred milliseconds on the page's one thread: wait until the reader's finger has
    // stopped (no scroll for 220 ms), so it never lands in the middle of a fling as one long dropped frame
    // (relish-motion-qa, 31 Dec 2026: 183-283 ms frames on /foods/apple, egg, orange, rice during a fast scroll)
    const build = () => { window.removeEventListener("scroll", later); if (!dead) start(); };
    const later = () => { clearTimeout(t); t = setTimeout(build, 220); };
    window.addEventListener("scroll", later, { passive: true }); later();
    const start = () => import("./stage.js")
      .then((m) => m.createStage(canvas.current, {
        url: asset(food, `${model}.glb`), ids: key ? key.split(",") : [], still: reducedMotion(),
        onPick: (id) => pick.current(id), onFrame: place, onLost: () => { if (!dead) setState("failed"); },
      }))
      .then((s) => { if (dead) s.dispose(); else { stage = s; api.current = s; setState("ready"); } })
      .catch(() => { if (!dead) setState("failed"); });
    return () => { dead = true; clearTimeout(t); window.removeEventListener("scroll", later); api.current = null; stage?.dispose(); };
  }, [near, food, model, key]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { api.current?.apart(apart / 100); }, [apart, state]);

  const ready = state === "ready";
  return (
    <figure className="lf-stage-fig">
      <div ref={box} className={`lf-stage${ready ? " is-ready" : ""}`}>
        {!ready && !noStill && <img src={asset(food, `${model}.webp`)} alt={alt} width="800" height="800" loading="lazy" data-no-zoom onError={() => setNoStill(true)} />}
        <canvas ref={canvas} role="img" aria-label={`${alt}. Drag sideways to turn it.`} data-no-zoom style={{ visibility: ready ? "visible" : "hidden" }} />
        <div ref={labels} className="lf-labels" data-no-gloss>
          {ready && explode && list.map((p) => <button key={p.node} type="button" tabIndex={-1} data-node={p.node} onClick={() => pick.current(p.node)}>{p.name}</button>)}
        </div>
        {state !== "ready" && (state === "failed" || noStill) && <p className="lf-stage-msg" role="status">{state === "failed" ? "The 3D model cannot be drawn here. The buttons below open every part." : "Loading the 3D model"}</p>}
        {ready && (
          <div className="lf-stage-tools" data-no-gloss>
            <button type="button" aria-label="Turn left" onClick={() => api.current?.turn(-0.5)}>⟲</button>
            <button type="button" aria-label="Turn right" onClick={() => api.current?.turn(0.5)}>⟳</button>
            <button type="button" aria-label="Closer" onClick={() => api.current?.zoom(1.25)}>+</button>
            <button type="button" aria-label="Further" onClick={() => api.current?.zoom(0.8)}>−</button>
          </div>
        )}
      </div>
      {/* the bar keeps its room while the model loads (hidden, out of reach), so the list and the page below it do not jump
          down when the model arrives under a scrolling reader */}
      {explode && state !== "failed" && (
        <div className="lf-apart" data-no-gloss style={ready ? undefined : { visibility: "hidden" }} aria-hidden={ready ? undefined : true}>
          <button type="button" className="lf-go" onClick={() => setApart(apart > 50 ? 0 : 100)}>{apart > 50 ? "Put it back" : "Take it apart"}</button>
          <label><span className="rl-sr">How far apart</span><input type="range" min="0" max="100" value={apart} onChange={(e) => setApart(+e.target.value)} /></label>
        </div>
      )}
      <figcaption className="lf-small">{caption || "3D render made for Relish; shapes are simplified."}</figcaption>
      {list.length > 0 && (
        <ul className="lf-partlist" data-no-gloss>
          {list.map((p) => (
            <li key={p.node}>
              <button type="button" aria-pressed={sel === p.node} aria-haspopup="dialog" disabled={!cards[p.card]} onClick={() => pick.current(p.node)}
                onPointerEnter={() => api.current?.light(p.node)} onFocus={() => api.current?.light(p.node)}>{p.name}</button>
            </li>
          ))}
        </ul>
      )}
    </figure>
  );
}
