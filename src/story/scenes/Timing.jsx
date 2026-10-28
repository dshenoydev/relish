// Timing: a sun/moon dial that turns as you scroll. Meal dots sit on a 24-hour ring: three vs six (frequency),
// the 4 to 6 hour gaps between meals (gap), the night half shaded (evening), and an arc from dinner to the next
// breakfast (second-meal).
import { motion, useTransform } from "framer-motion";
import { SceneFrame, SceneFriend, Label, stageOf, soft } from "./common";

export const CUES = ["clock", "frequency", "gap", "evening", "second-meal", "landing"];
const R = 128;
const at = (h, r = R) => { const a = (h / 24) * Math.PI * 2 - Math.PI / 2; return [200 + Math.cos(a) * r, 200 + Math.sin(a) * r]; };
const arc = (h0, h1, r = R) => { const [x0, y0] = at(h0, r), [x1, y1] = at(h1, r); const span = (h1 - h0 + 24) % 24; return `M${x0} ${y0} A${r} ${r} 0 ${span > 12 ? 1 : 0} 1 ${x1} ${y1}`; };
const THREE = [8, 13, 19.5];
const SIX = [7, 10, 13, 16, 19, 21.5];

export default function Timing({ cue, active, reduced, progress }) {
  const st = stageOf(cue, active, CUES);
  const rot = useTransform(progress, [0, 1], [-40, 220]);
  const meals = st === 1 ? SIX : THREE;
  return (
    <SceneFrame id="timing" overlay={<SceneFriend kind="banana" x={78} y={74} size={14} on={st >= 5} from="right" reduced={reduced} />}>
      {/* the turning sky disc */}
      <motion.g style={reduced ? undefined : { rotate: rot }}>
        <circle cx="200" cy="200" r="178" className="sc-sky" />
        <path d="M22 200 A178 178 0 0 0 378 200 Z" className="sc-sky-night" />
        <g transform="translate(200 52)"><circle r="20" className="sc-sun" /></g>
        <g transform="translate(200 348)"><path d="M-6 -18 a18 18 0 1 0 14 30 a14 14 0 1 1 -14 -30 Z" className="sc-moon" /></g>
        {[[90, 120], [300, 90], [120, 300], [290, 290], [250, 330]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="1.8" className="sc-star" />)}
      </motion.g>
      {/* the 24-hour face */}
      <circle cx="200" cy="200" r={R + 14} className="sc-face" />
      {Array.from({ length: 24 }, (_, h) => { const [x0, y0] = at(h, R + 8), [x1, y1] = at(h, R + (h % 6 ? 12 : 18)); return <line key={h} x1={x0} y1={y0} x2={x1} y2={y1} className="sc-tickmark" />; })}
      <motion.path d={arc(18, 6, R - 18)} className="sc-night-band" initial={false} animate={{ opacity: st === 3 ? 1 : 0 }} transition={soft} />
      <motion.path d={arc(19.5, 8, R - 30)} className="sc-carry" initial={false} animate={{ pathLength: st === 4 ? 1 : 0, opacity: st === 4 ? 1 : 0 }} transition={{ duration: 1.1 }} />
      {st === 2 && THREE.map((h, i) => { const n = THREE[(i + 1) % 3]; return n > h ? <path key={h} d={arc(h, n, R + 24)} className="sc-gap" /> : null; })}
      {meals.map((h, i) => { const [x, y] = at(h); return (
        <motion.circle key={`${meals.length}-${h}`} cx={x} cy={y} className={`sc-meal${st === 1 ? " is-small" : ""}`}
          initial={reduced ? false : { r: 0 }} animate={{ r: st === 1 ? 8 : 12 }} transition={{ ...soft, delay: i * 0.06 }} />
      ); })}
      <Label x={200} y={194} size={26}>{st === 1 ? "3 or 6?" : st === 2 ? "4–6 h" : st === 3 ? "night" : st === 4 ? "→ breakfast" : "24 h"}</Label>
      <Label x={200} y={222} size={16} className="is-soft">{st === 1 ? "same burn" : ""}</Label>
    </SceneFrame>
  );
}
