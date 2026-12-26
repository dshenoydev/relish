// A small sketch pad for pen, finger or mouse (pointer events, so one code path for all three). Strokes are kept as
// points, so undo works and the picture stays sharp on any screen. Nothing is recognised: the drawing is a picture
// that sits beside the typed line, and only the typed line is ever matched to a recipe.
import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";
import Icon from "../../ui/Icon.jsx";

const W = 640, H = 360;
const INKS = [["#16211b", "Ink"], ["#b23f26", "Red"], ["#1f5fa8", "Blue"]];

function paint(ctx, strokes) {
  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = "#fffdf6"; ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = "#e9e3d2"; ctx.lineWidth = 1;
  for (let y = 60; y < H; y += 60) { ctx.beginPath(); ctx.moveTo(24, y); ctx.lineTo(W - 24, y); ctx.stroke(); }
  ctx.lineCap = "round"; ctx.lineJoin = "round";
  for (const s of strokes) {
    ctx.strokeStyle = s.ink;
    if (s.pts.length === 1) { ctx.fillStyle = s.ink; ctx.beginPath(); ctx.arc(s.pts[0][0], s.pts[0][1], 2, 0, 7); ctx.fill(); continue; }
    for (let i = 1; i < s.pts.length; i++) {
      ctx.lineWidth = 1.5 + 3 * (s.pts[i][2] ?? 0.5);
      ctx.beginPath(); ctx.moveTo(s.pts[i - 1][0], s.pts[i - 1][1]); ctx.lineTo(s.pts[i][0], s.pts[i][1]); ctx.stroke();
    }
  }
}

/** ref: { image(): data URL or "" when nothing was drawn, clear() } */
const Sketch = forwardRef(function Sketch({ initial = [], onChange }, ref) {
  const canvas = useRef(null);
  const [strokes, setStrokes] = useState(initial);
  const [ink, setInk] = useState(INKS[0][0]);
  const live = useRef(null);
  useEffect(() => { paint(canvas.current.getContext("2d"), strokes); onChange?.(strokes); }, [strokes]); // eslint-disable-line react-hooks/exhaustive-deps
  useImperativeHandle(ref, () => ({
    image: () => (strokes.length ? canvas.current.toDataURL("image/png") : ""),
    strokes: () => strokes,
    clear: () => setStrokes([]),
  }), [strokes]);
  const at = (e) => { const r = canvas.current.getBoundingClientRect(); return [Math.round(((e.clientX - r.left) / r.width) * W), Math.round(((e.clientY - r.top) / r.height) * H), e.pointerType === "pen" ? e.pressure : 0.5]; };
  const down = (e) => { e.preventDefault(); canvas.current.setPointerCapture(e.pointerId); live.current = { ink, pts: [at(e)] }; setStrokes((s) => [...s, live.current]); };
  const move = (e) => {
    if (!live.current) return;
    live.current.pts.push(at(e));
    const ctx = canvas.current.getContext("2d"), p = live.current.pts, n = p.length;
    ctx.strokeStyle = live.current.ink; ctx.lineCap = "round"; ctx.lineWidth = 1.5 + 3 * (p[n - 1][2] ?? 0.5);
    ctx.beginPath(); ctx.moveTo(p[n - 2][0], p[n - 2][1]); ctx.lineTo(p[n - 1][0], p[n - 1][1]); ctx.stroke();
  };
  const up = () => { if (live.current) { live.current = null; setStrokes((s) => [...s]); } };
  return (
    <div className="go-sketch">
      <canvas ref={canvas} width={W} height={H} role="img" aria-label="Sketch pad. Draw with a pen, a finger or the mouse. The typed line below is what Relish reads."
        onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onPointerLeave={up} />
      <div className="go-sketch-bar">
        {INKS.map(([c, name]) => <button key={c} type="button" className={`go-ink${ink === c ? " is-on" : ""}`} style={{ "--ink": c }} aria-label={`${name} pen`} aria-pressed={ink === c} onClick={() => setInk(c)} />)}
        <button type="button" className="go-mini" onClick={() => setStrokes((s) => s.slice(0, -1))} disabled={!strokes.length}><Icon name="back" size={14} /> Undo</button>
        <button type="button" className="go-mini" onClick={() => setStrokes([])} disabled={!strokes.length}><Icon name="close" size={14} /> Clear</button>
      </div>
    </div>
  );
});
export default Sketch;
