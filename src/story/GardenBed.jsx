// The garden bed: a small soil bed fixed bottom-left. Each finished checkpoint plants something (quiz -> sprout,
// plan -> flower, export -> fruit) with a grow animation. Tapping it opens the basket. Not a progress bar: no counts.
import { motion, AnimatePresence } from "framer-motion";
import { useReducedMotion } from "./motion";
import { useGarden, openBasket } from "./gardenStore";

const SLOTS = [22, 74, 48, 100, 34, 88, 60, 112, 16, 124]; // hand-placed x positions across the bed (viewBox 140 wide)
const FRUIT = ["var(--g-mango)", "var(--g-tomato)", "var(--g-lemon)", "var(--oxblood)"];

function Plant({ kind, x, i }) {
  const sway = i % 2 ? 1 : -1;
  return (
    <g transform={`translate(${x} 58)`}>
      <path d={`M0 0 C${sway * 2} -8 ${-sway * 2} -14 0 ${kind === "sprout" ? -16 : -26}`} className="gb-stem" />
      {kind === "sprout" && (
        <>
          <path d="M0 -14 C-7 -18 -10 -14 -10 -10 C-5 -9 -2 -11 0 -14 Z" className="gb-leaf" />
          <path d="M0 -16 C6 -22 10 -19 11 -15 C6 -13 3 -14 0 -16 Z" className="gb-leaf" />
        </>
      )}
      {kind === "flower" && (
        <>
          <path d="M0 -12 C-6 -15 -9 -11 -9 -8 C-4 -8 -2 -9 0 -12 Z" className="gb-leaf" />
          <g transform="translate(0 -28)">
            {[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cx="0" cy="-5" rx="3.4" ry="5" transform={`rotate(${a})`} className="gb-petal" />)}
            <circle r="2.6" className="gb-heart" />
          </g>
        </>
      )}
      {kind === "fruit" && (
        <>
          <path d="M0 -14 C-7 -18 -10 -14 -10 -10 C-5 -9 -2 -11 0 -14 Z" className="gb-leaf" />
          <path d="M0 -20 C7 -25 10 -21 10 -17 C5 -16 2 -17 0 -20 Z" className="gb-leaf" />
          <circle cx="0" cy="-30" r="6" fill={FRUIT[i % FRUIT.length]} className="gb-fruit" />
          <path d="M-2 -33 C-1 -35 1 -35 2 -33" className="gb-shine" />
        </>
      )}
    </g>
  );
}

export default function GardenBed({ ui }) {
  const g = useGarden();
  const reduced = useReducedMotion();
  const label = g.planted.length ? ui?.garden?.tooltip || "Your garden. Tap to open your basket." : ui?.garden?.emptyTooltip || "Your garden.";
  return (
    <button type="button" className={`st-garden${g.planted.length ? " has-plants" : ""}`} onClick={openBasket} aria-label={label} title={label}>
      <svg viewBox="0 0 140 72" aria-hidden="true">
        <AnimatePresence>
          {g.planted.slice(0, SLOTS.length).map((p, i) => (
            <motion.g key={p.id + p.kind} className="gb-plant" style={{ originX: 0.5, originY: 1 }}
              initial={reduced ? false : { scaleY: 0, scaleX: 0.6, opacity: 0 }} animate={{ scaleY: 1, scaleX: 1, opacity: 1 }}
              transition={{ type: "spring", stiffness: 160, damping: 11, delay: 0.1 }}>
              <Plant kind={p.kind} x={SLOTS[i]} i={i} />
            </motion.g>
          ))}
        </AnimatePresence>
        <path d="M4 60 C20 54 120 54 136 60 L132 70 C100 72 40 72 8 70 Z" className="gb-soil" />
        <path d="M14 62 h4 M40 64 h3 M70 62 h5 M98 65 h3 M120 62 h4" className="gb-crumb" />
      </svg>
    </button>
  );
}
