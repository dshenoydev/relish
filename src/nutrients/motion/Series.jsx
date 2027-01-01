// One measured number over the length of the movie, with a marker at the frame on screen. Drag or tap to jump.
import { useScrub } from "../../ui/scrub.js";

export default function Series({ series, times, frame, onFrame }) {
  const W = 320, H = 72, v = series.values, lo = Math.min(...v), hi = Math.max(...v), span = hi - lo || 1;
  const x = (i) => (i / (v.length - 1)) * W, y = (q) => H - 6 - ((q - lo) / span) * (H - 12);
  // a finger jumps only by a tap or a sideways drag, so a scroll that starts on the line leaves the movie alone
  const scrub = useScrub((e) => { const r = e.currentTarget.getBoundingClientRect(); onFrame(Math.max(0, Math.min(times.length - 1, Math.round(((e.clientX - r.left) / r.width) * (times.length - 1))))); });
  return (
    <figure className="mv-series">
      <figcaption><b>{series.label}</b> <span>{v[frame].toFixed(1)} {series.unit} now, {lo.toFixed(1)} to {hi.toFixed(1)} over the movie</span></figcaption>
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" role="img" aria-label={`${series.label}: from ${lo.toFixed(1)} to ${hi.toFixed(1)} ${series.unit}`} {...scrub}>
        <polyline points={v.map((q, i) => `${x(i)},${y(q)}`).join(" ")} fill="none" stroke="currentColor" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
        <line x1={x(frame)} x2={x(frame)} y1="0" y2={H} stroke="#d9480f" strokeWidth="2" vectorEffect="non-scaling-stroke" />
      </svg>
    </figure>
  );
}
