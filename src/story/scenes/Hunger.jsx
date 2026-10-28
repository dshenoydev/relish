// Hunger: a steel thali. It fills with the big stuff (full), while three katoris stay dashed ghosts (iron, zinc,
// folate: the hidden-hunger trio from geo-g.json) until the landing step, when they light up (fed).
import { motion } from "framer-motion";
import { SceneFrame, SceneFriend, Katori, Label, stageOf, spring, soft } from "./common";

export const CUES = ["stomach", "hunger-vs-appetite", "ghrelin-clock", "sleep", "hidden-hunger", "landing"];
const GHOSTS = [
  { cx: 120, cy: 130, label: "iron", fill: "var(--oxblood)" },
  { cx: 280, cy: 130, label: "zinc", fill: "var(--ochre)" },
  { cx: 200, cy: 300, label: "folate", fill: "var(--olive)" },
];

export default function Hunger({ cue, active, reduced, stepProgress }) {
  const st = stageOf(cue, active, CUES);
  const full = st >= 1;
  const ghosts = st >= 4;
  const fed = st >= 5;
  return (
    <SceneFrame id="hunger" overlay={<>
      <SceneFriend kind="chickpea" x={4} y={70} size={17} on={st === 0 || fed} from="left" reduced={reduced} />
      <SceneFriend kind="tomato" x={78} y={8} size={15} on={fed} from="right" reduced={reduced} delay={0.15} />
    </>}>
      {/* the thali */}
      <motion.g animate={reduced ? undefined : st === 0 ? { rotate: [0, -2, 2, -1, 0] } : { rotate: 0 }}
        transition={st === 0 ? { duration: 1.2, repeat: Infinity, repeatDelay: 1.4 } : soft}>
        <circle cx="200" cy="210" r="170" className="sc-thali-rim" />
        <circle cx="200" cy="210" r="150" className="sc-thali" />
        {/* rice and roti: "full" */}
        <motion.g initial={false} animate={{ scale: full ? 1 : 0, opacity: full ? 1 : 0 }} transition={spring}>
          <ellipse cx="200" cy="215" rx="70" ry="52" className="sc-rice" />
          {[[-30, -14], [-4, 6], [24, -10], [10, 24], [-22, 18], [30, 14]].map(([dx, dy], i) => (
            <ellipse key={i} cx={200 + dx} cy={215 + dy} rx="5" ry="2.4" className="sc-grain" transform={`rotate(${i * 37} ${200 + dx} ${215 + dy})`} />
          ))}
          <circle cx="300" cy="250" r="36" className="sc-roti" />
          <circle cx="292" cy="242" r="4" className="sc-roti-spot" /><circle cx="310" cy="258" r="3" className="sc-roti-spot" />
        </motion.g>
        {/* the three hidden-hunger katoris */}
        {GHOSTS.map((g, i) => (
          <motion.g key={g.label} initial={false}
            animate={{ opacity: ghosts ? 1 : 0, scale: ghosts ? 1 : 0.6 }} transition={{ ...spring, delay: ghosts ? i * 0.12 : 0 }}
            >
            <Katori cx={g.cx} cy={g.cy} r={34} ghost={!fed} fill={g.fill} />
            <Label x={g.cx} y={g.cy + 6} size={19} className={fed ? "is-lit" : ""}>{g.label}</Label>
          </motion.g>
        ))}
      </motion.g>
      {/* ghrelin clock: a hand ticking around the rim */}
      <motion.g initial={false} animate={{ opacity: st === 2 ? 1 : 0 }} transition={soft}>
        <circle cx="200" cy="210" r="182" className="sc-dash" />
        <line x1="200" y1="210" x2="200" y2="40" className={`sc-hand${st === 2 && !reduced ? " sc-tick" : ""}`} />
      </motion.g>
      {/* sleep: a moon and a hush over the plate */}
      <motion.g initial={false} animate={{ opacity: st === 3 ? 1 : 0, y: st === 3 ? 0 : -20 }} transition={soft}>
        <circle cx="200" cy="210" r="170" className="sc-night" />
        <path d="M330 40 a28 28 0 1 0 22 46 a22 22 0 1 1 -22 -46 Z" className="sc-moon" />
        <Label x={300} y={70} size={22}>z</Label><Label x={285} y={92} size={16}>z</Label>
      </motion.g>
      {/* landing sparkle */}
      {fed && !reduced && GHOSTS.map((g, i) => (
        <motion.path key={i} d="M0 -10 L3 -3 L10 0 L3 3 L0 10 L-3 3 L-10 0 L-3 -3 Z" className="sc-spark"
          initial={{ scale: 0, x: g.cx + 30, y: g.cy - 30 }} animate={{ scale: [0, 1.3, 1], rotate: 45 }} transition={{ delay: 0.3 + i * 0.15, duration: 0.6 }} />
      ))}
    </SceneFrame>
  );
}
