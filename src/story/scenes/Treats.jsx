// Treats: a glass jar of thoughts. Each step lifts one thought bubble to the glass (sugar-mood: a zigzag that sags;
// comfort: a heart; guilt: a grey cloud that shrinks; lapse: a path that keeps going). Landing: the lid opens and
// the thoughts float out as flowers. Dessert stays in the picture throughout: a kulfi beside the jar.
import { motion } from "framer-motion";
import { SceneFrame, SceneFriend, stageOf, spring, soft } from "./common";

export const CUES = ["not-moral", "sugar-mood", "comfort", "guilt", "lapse", "landing"];
const BUBBLES = [
  { x: 168, y: 280, r: 26, glyph: "M-12 4 L-6 -6 L0 4 L6 -6 L12 4" },                    // sugar-mood
  { x: 232, y: 300, r: 24, glyph: "M0 8 C-14 -2 -8 -14 0 -6 C8 -14 14 -2 0 8 Z" },       // comfort
  { x: 200, y: 230, r: 30, glyph: "M-14 4 C-16 -4 -6 -8 -2 -4 C2 -10 14 -8 12 0 C18 2 14 8 8 8 L-10 8 C-16 8 -18 6 -14 4 Z" }, // guilt
  { x: 236, y: 196, r: 22, glyph: "M-12 6 C-4 6 -4 -6 4 -6 L12 -6 M8 -10 L12 -6 L8 -2" }, // lapse
];

export default function Treats({ cue, active, reduced }) {
  const st = stageOf(cue, active, CUES);
  const open = st >= 5;
  return (
    <SceneFrame id="treats" overlay={<SceneFriend kind="mango" x={78} y={70} size={15} on={open} from="right" reduced={reduced} />}>
      {/* kulfi on a stick */}
      <g transform="translate(70 250) rotate(-12)">
        <rect x="-4" y="40" width="8" height="34" rx="3" className="sc-stick" />
        <path d="M-20 -30 C-20 -48 20 -48 20 -30 L18 44 C18 50 -18 50 -18 44 Z" className="sc-kulfi" />
        <path d="M-12 -20 h10 M4 0 h10 M-10 20 h8" className="sc-pista" />
      </g>
      {/* the jar */}
      <path d="M130 140 C126 160 120 170 120 200 L120 330 C120 352 140 360 200 360 C260 360 280 352 280 330 L280 200 C280 170 274 160 270 140 Z" className="sc-jar" />
      <path d="M140 200 C138 240 138 290 144 330" className="sc-glint" />
      <motion.g initial={false} animate={open ? { y: -70, rotate: -18, x: -30 } : { y: 0, rotate: 0, x: 0 }} transition={spring}>
        <rect x="124" y="118" width="152" height="26" rx="8" className="sc-lid" />
      </motion.g>
      {BUBBLES.map((b, i) => {
        const focus = st === i + 1;
        const out = open;
        const fade = i === 2 && st >= 3 && !open; // guilt shrinks
        return (
          <motion.g key={i} initial={false}
            animate={out ? { x: 80 + i * 80, y: 60 + (i % 2) * 36, scale: 1 } : { x: b.x, y: focus ? b.y - 20 : b.y, scale: fade ? (focus ? 0.7 : 0.45) : focus ? 1.25 : 1 }}
            transition={{ ...(out ? soft : spring), delay: out ? i * 0.12 : 0 }}>
            {out ? (
              <g className="sc-bloom">
                {[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cx="0" cy="-12" rx="8" ry="12" transform={`rotate(${a})`} className="sc-petal" />)}
                <circle r="7" className="sc-heartc" />
              </g>
            ) : (
              <>
                <circle r={b.r} className={`sc-bubble${focus ? " is-on" : ""}${i === 2 ? " is-grey" : ""}`} />
                <path d={b.glyph} className="sc-glyph" />
              </>
            )}
          </motion.g>
        );
      })}
    </SceneFrame>
  );
}
