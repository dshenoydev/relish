// Finale: the garden bed blooms as you scroll: one plant per thing the reader planted on the way (sprouts, flowers,
// fruit), then wildflowers fill the rest. basket: a basket appears at the edge; landing: the friends pop up.
import { useState } from "react";
import { motion, useMotionValueEvent } from "framer-motion";
import { SceneFrame, SceneFriend, stageOf, spring } from "./common";
import { useGarden } from "../gardenStore";

export const CUES = ["garden", "basket", "landing"];
const SPOTS = Array.from({ length: 14 }, (_, i) => ({ x: 40 + i * 24 + (i % 2) * 6, h: 70 + ((i * 37) % 60) }));
const COLORS = ["var(--oxblood)", "var(--g-mango)", "var(--g-lemon)", "var(--indigo)", "var(--g-tomato)"];

export default function Finale({ cue, active, reduced, progress }) {
  const st = stageOf(cue, active, CUES);
  const g = useGarden();
  const [p, setP] = useState(reduced ? 1 : 0);
  useMotionValueEvent(progress, "change", (v) => { if (!reduced) setP(Math.round(v * 40) / 40); });
  const shown = reduced ? SPOTS.length : Math.ceil(Math.min(1, p * 1.6 + 0.1) * SPOTS.length);
  return (
    <SceneFrame id="finale" overlay={<>
      <SceneFriend kind="mango" x={8} y={44} size={14} on={st >= 2} from="bottom" reduced={reduced} />
      <SceneFriend kind="lemon" x={40} y={40} size={13} on={st >= 2} from="bottom" reduced={reduced} delay={0.1} />
      <SceneFriend kind="tomato" x={72} y={44} size={14} on={st >= 2} from="bottom" reduced={reduced} delay={0.2} />
    </>}>
      {SPOTS.map((s, i) => {
        const kind = g.planted[i]?.kind || (i % 3 === 0 ? "fruit" : "flower");
        const on = i < shown;
        return (
          <motion.g key={i} initial={false} animate={{ scaleY: on ? 1 : 0, opacity: on ? 1 : 0 }} transition={{ ...spring, delay: on ? (i % 4) * 0.05 : 0 }}
            style={{ originX: 0.5, originY: 1 }}>
            <path d={`M${s.x} 330 C${s.x - 6} ${330 - s.h / 2} ${s.x + 6} ${330 - s.h / 2} ${s.x} ${330 - s.h}`} className="sc-stem" />
            <path d={`M${s.x} ${330 - s.h * 0.4} C${s.x - 14} ${330 - s.h * 0.5} ${s.x - 18} ${330 - s.h * 0.36} ${s.x - 16} ${330 - s.h * 0.3} C${s.x - 8} ${330 - s.h * 0.3} ${s.x - 4} ${330 - s.h * 0.34} ${s.x} ${330 - s.h * 0.4} Z`} className="sc-leaf" />
            {kind === "sprout" ? (
              <path d={`M${s.x} ${330 - s.h} C${s.x + 10} ${330 - s.h - 12} ${s.x + 18} ${330 - s.h - 6} ${s.x + 18} ${330 - s.h} C${s.x + 10} ${330 - s.h + 4} ${s.x + 4} ${330 - s.h + 2} ${s.x} ${330 - s.h} Z`} className="sc-leaf" />
            ) : kind === "fruit" ? (
              <circle cx={s.x} cy={330 - s.h - 8} r="10" fill={COLORS[i % COLORS.length]} className="sc-fruitc" />
            ) : (
              <g transform={`translate(${s.x} ${330 - s.h - 6})`}>
                {[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cx="0" cy="-7" rx="4.5" ry="7" transform={`rotate(${a})`} fill={COLORS[i % COLORS.length]} className="sc-petal-s" />)}
                <circle r="3.5" className="sc-heartc" />
              </g>
            )}
          </motion.g>
        );
      })}
      <path d="M10 330 C80 318 320 318 390 330 L380 372 C300 382 100 382 20 372 Z" className="sc-soilbed" />
      <motion.g initial={false} animate={st >= 1 ? { x: 0, opacity: 1 } : { x: 80, opacity: 0 }} transition={spring}>
        <path d="M300 300 L370 300 L362 340 C360 346 310 346 308 340 Z" className="sc-basket" />
        <path d="M306 300 C306 262 364 262 364 300" className="sc-handle" />
      </motion.g>
    </SceneFrame>
  );
}
