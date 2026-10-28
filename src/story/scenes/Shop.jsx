// Shop: items drop into a woven basket, a few per step: a list (entrance), a plain store-brand dal packet
// (store-brand), greens added on purpose (online), a frozen box and dried beans (bulk); the landing fills it up.
import { motion } from "framer-motion";
import { SceneFrame, SceneFriend, Label, stageOf } from "./common";

export const CUES = ["entrance", "store-brand", "online", "bulk", "landing"];

const Item = {
  list: () => <g><rect x="-26" y="-36" width="52" height="72" rx="4" className="sc-paper" /><path d="M-16 -20 h30 M-16 -6 h24 M-16 8 h28 M-16 22 h18" className="sc-card-lines" /></g>,
  dal: () => <g><path d="M-26 -34 L26 -34 L30 36 L-30 36 Z" className="sc-packet" /><rect x="-18" y="-6" width="36" height="18" rx="3" className="sc-packet-label" /><Label x={0} y={8} size={14}>dal</Label></g>,
  greens: () => <g>{[-14, 0, 14].map((x, i) => <path key={i} d={`M${x} 30 C${x - 16} 0 ${x - 6} -24 ${x} -34 C${x + 6} -24 ${x + 16} 0 ${x} 30 Z`} className="sc-leafy" />)}<rect x="-16" y="22" width="32" height="8" rx="3" className="sc-band" /></g>,
  tomato: () => <g><circle r="22" className="sc-tomato" /><path d="M0 -22 L-7 -28 M0 -22 L7 -28 M0 -22 L0 -30" className="sc-calyx" /></g>,
  frozen: () => <g><rect x="-30" y="-24" width="60" height="48" rx="6" className="sc-frozen" /><path d="M0 -12 V12 M-10 -6 L10 6 M10 -6 L-10 6" className="sc-snow" /></g>,
  beans: () => <g><path d="M-22 -30 C-26 -10 -26 20 -20 34 L20 34 C26 20 26 -10 22 -30 Z" className="sc-jarlet" />{[[-8, 0], [6, 10], [-4, 20], [8, -8], [0, 8]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx="5" ry="3" className="sc-bean" />)}</g>,
  lemon: () => <g><ellipse rx="24" ry="17" className="sc-lemon" /></g>,
};
// [item, stage it arrives, x, y-in-basket, rotation]
const DROPS = [
  ["list", 0, 280, 214, 14], ["dal", 1, 160, 236, -8], ["tomato", 2, 210, 246, 0], ["greens", 2, 240, 222, 10],
  ["frozen", 3, 186, 214, -6], ["beans", 3, 270, 230, 6], ["lemon", 4, 140, 210, -20],
];

export default function Shop({ cue, active, reduced }) {
  const st = stageOf(cue, active, CUES);
  return (
    <SceneFrame id="shop" overlay={<SceneFriend kind="carrot" x={4} y={10} size={14} on={st >= 4} from="left" reduced={reduced} />}>
      {DROPS.map(([k, s, x, y, r], i) => {
        const C = Item[k];
        const inBasket = st >= s;
        return (
          <motion.g key={k} initial={false}
            animate={inBasket ? { x, y, rotate: r, opacity: 1 } : { x, y: -80, rotate: r * 3, opacity: 0 }}
            transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 210, damping: 12, delay: inBasket ? (i % 2) * 0.15 : 0 }}>
            <C />
          </motion.g>
        );
      })}
      {/* basket front, drawn over the items */}
      <path d="M90 232 L310 232 L290 350 C288 360 112 360 110 350 Z" className="sc-basket" />
      <path d="M100 262 H300 M104 292 H296 M108 322 H292 M140 232 L146 356 M200 232 V358 M260 232 L254 356" className="sc-weave" />
      <path d="M110 232 C110 120 290 120 290 232" className="sc-handle" />
    </SceneFrame>
  );
}
