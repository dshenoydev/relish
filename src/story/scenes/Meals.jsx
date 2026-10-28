// Meals: three bowls rise into place along a sun arc (breakfast, lunch, dinner). The sun travels the arc with scroll.
// plate-shape splits each bowl into protein / grain / vegetable / fruit-or-seed; protein-breakfast makes the protein
// wedge equal in all three; rotate turns the fillings (swap one veg, one pulse, one fruit a week).
import { motion, useTransform } from "framer-motion";
import { SceneFrame, SceneFriend, Label, stageOf, spring, soft } from "./common";

export const CUES = ["confession", "same-three", "plate-shape", "protein-breakfast", "rotate", "landing"];
const BOWLS = [{ x: 82, y: 268, t: "breakfast" }, { x: 200, y: 150, t: "lunch" }, { x: 318, y: 268, t: "dinner" }];
const WEDGE = ["var(--oxblood)", "var(--ochre)", "var(--olive)", "var(--g-mango)"]; // protein, grain, veg, fruit/seed

function wedge(r, a0, a1) {
  const p = (a) => [Math.cos(a) * r, Math.sin(a) * r];
  const [x0, y0] = p(a0), [x1, y1] = p(a1);
  return `M0 0 L${x0} ${y0} A${r} ${r} 0 0 1 ${x1} ${y1} Z`;
}

export default function Meals({ cue, active, reduced, progress }) {
  const st = stageOf(cue, active, CUES);
  const ang = useTransform(progress, [0, 1], [Math.PI, 0]);
  const sx = useTransform(ang, (a) => 200 + Math.cos(a) * 165);
  const sy = useTransform(ang, (a) => 300 - Math.sin(a) * 200);
  return (
    <SceneFrame id="meals" overlay={<SceneFriend kind="mango" x={2} y={76} size={15} on={st >= 5} from="left" reduced={reduced} />}>
      <path d="M35 300 A165 200 0 0 1 365 300" className="sc-arc" />
      <motion.g style={reduced ? { x: 200, y: 100 } : { x: sx, y: sy }}>
        <circle r="22" className="sc-sun" />
        {Array.from({ length: 8 }, (_, i) => <line key={i} x1="0" y1="-30" x2="0" y2="-38" className="sc-sunray" transform={`rotate(${i * 45})`} />)}
      </motion.g>
      <path d="M10 330 C120 322 280 322 390 330" className="sc-table" />
      {BOWLS.map((b, i) => (
        <motion.g key={b.t} initial={false}
          animate={{ x: b.x, y: st >= 1 ? b.y : b.y + 140, opacity: st >= 1 ? 1 : 0 }} transition={{ ...spring, delay: st >= 1 ? i * 0.14 : 0 }}>
          <circle r="48" className={`sc-bowl${st >= 5 ? " is-glow" : ""}`} />
          <motion.g initial={false} animate={{ rotate: st >= 4 ? 90 : 0, opacity: st >= 2 ? 1 : 0.0 }} transition={soft}>
            {WEDGE.map((c, w) => (
              <motion.path key={w} d={wedge(38, (w * Math.PI) / 2, ((w + 1) * Math.PI) / 2)} fill={c} className="sc-wedge"
                animate={st === 3 && w === 0 && !reduced ? { scale: [1, 1.12, 1] } : { scale: 1 }} transition={{ duration: 1.1, repeat: st === 3 ? Infinity : 0 }} />
            ))}
          </motion.g>
          {st < 2 && <circle r="38" className="sc-fill-plain" />}
          <Label x={0} y={72} size={20}>{b.t}</Label>
        </motion.g>
      ))}
    </SceneFrame>
  );
}
