// Myths: a stack of rumour cards. roast: the top card gets toasted (it flies off); how-to: the swipe directions
// appear (left false, up kind of, right true); rule: a magnifier settles over the stack (one study is gossip).
import { motion, AnimatePresence } from "framer-motion";
import { SceneFrame, SceneFriend, Label, stageOf, spring } from "./common";

export const CUES = ["roast", "how-to", "rule"];
const CARDS = 6;

export default function Myths({ cue, active, reduced }) {
  const st = stageOf(cue, active, CUES);
  const gone = st + 1; // cards thrown so far
  return (
    <SceneFrame id="myths" overlay={<SceneFriend kind="amla" x={4} y={72} size={15} on={st >= 1} from="left" reduced={reduced} />}>
      <AnimatePresence>
        {Array.from({ length: CARDS }, (_, i) => i).filter((i) => i >= gone).reverse().map((i) => {
          const depth = i - gone;
          return (
            <motion.g key={i} initial={false}
              animate={{ x: 200 + depth * 6, y: 200 + depth * 7, rotate: (i % 2 ? 1 : -1) * (2 + depth * 2), opacity: 1 }}
              exit={reduced ? { opacity: 0 } : { x: i % 2 ? 640 : -240, y: 120, rotate: i % 2 ? 40 : -40, opacity: 0, transition: { duration: 0.5 } }}
              transition={spring}>
              <rect x="-110" y="-140" width="220" height="280" rx="16" className="sc-card" />
              <path d="M-80 -90 h120 M-80 -62 h150 M-80 -34 h90" className="sc-card-lines" />
              <Label x={0} y={70} size={88} className="sc-q">?</Label>
            </motion.g>
          );
        })}
      </AnimatePresence>
      <motion.g initial={false} animate={{ opacity: st === 1 ? 1 : 0 }}>
        <path d="M70 200 h-40 M30 200 l12 -10 M30 200 l12 10" className="sc-arrow" />
        <path d="M330 200 h40 M370 200 l-12 -10 M370 200 l-12 10" className="sc-arrow" />
        <path d="M200 40 v-28 M200 12 l-10 12 M200 12 l10 12" className="sc-arrow" />
        <Label x={48} y={236} size={20}>false</Label><Label x={352} y={236} size={20}>true</Label><Label x={250} y={30} size={20}>kind of</Label>
      </motion.g>
      <motion.g initial={false} animate={st === 2 ? { opacity: 1, x: 250, y: 150, rotate: -12 } : { opacity: 0, x: 380, y: 60, rotate: 20 }} transition={spring}>
        <circle r="44" className="sc-lens" />
        <path d="M30 32 L70 72" className="sc-lens-handle" />
      </motion.g>
    </SceneFrame>
  );
}
