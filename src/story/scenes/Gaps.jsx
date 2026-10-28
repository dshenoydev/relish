// Gaps: the planner's nutrients drift in like seeds. Cues pick one out (B12, iron, vitamin D); the landing lights
// up the reader's own lowest three, computed by the real planner from the shared plan.
import { useMemo } from "react";
import { motion } from "framer-motion";
import { SceneFrame, SceneFriend, stageOf, soft } from "./common";
import { NUTRIENTS } from "../../atlas/planner/engine";
import { usePlanState, usePlanModel } from "../../atlas/planner/planStore";
import { coverageRows, lowestRows } from "../../atlas/chat/exports";

export const CUES = ["plot-twist", "b12", "iron", "vitamin-d", "landing"];
const FOCUS = { b12: ["vitaminB12"], iron: ["iron"], "vitamin-d": ["vitaminD"] };
const SHORT = { "Omega-3 (ALA + EPA + DHA)": "Omega-3" };

function seeded(i) { const s = Math.sin(i * 91.7 + 3.1) * 10000; return s - Math.floor(s); }

export default function Gaps({ cue, active, reduced }) {
  const st = stageOf(cue, active, CUES);
  const [s] = usePlanState();
  const model = usePlanModel(s);
  const low = useMemo(() => lowestRows(coverageRows(model.t, model.monthAvg), 3).map((r) => r.key), [model.t, model.monthAvg]);
  const lit = new Set(cue === "landing" || st === 4 ? low : FOCUS[cue] || []);
  const chips = useMemo(() => NUTRIENTS.filter(([k]) => k !== "sodium").map(([k, label], i) => {
    const col = i % 3, row = Math.floor(i / 3);
    return { k, label: SHORT[label] || label, x: 70 + col * 130 + (seeded(i) - 0.5) * 30, y: 60 + row * 66 + (seeded(i + 9) - 0.5) * 20, r: (seeded(i + 4) - 0.5) * 14 };
  }), []);
  return (
    <SceneFrame id="gaps" overlay={<SceneFriend kind="peapod" x={80} y={74} size={14} on={st >= 4} from="right" reduced={reduced} />}>
      <path d="M0 380 C80 360 160 372 240 362 C300 356 360 366 400 360 L400 400 L0 400 Z" className="sc-soil" />
      {chips.map((c, i) => {
        const on = lit.has(c.k);
        const w = Math.max(70, c.label.length * 9 + 24);
        return (
          <motion.g key={c.k} initial={reduced ? false : { opacity: 0, x: c.x, y: -60, rotate: c.r * 3 }}
            animate={{ opacity: lit.size && !on ? 0.35 : 1, x: c.x, y: on ? c.y - 8 : c.y, rotate: on ? 0 : c.r, scale: on ? 1.18 : 1 }}
            transition={{ ...soft, delay: reduced ? 0 : i * 0.05 }}>
            <g className={`sc-chip${on ? " is-on" : ""}${reduced ? "" : " sc-bob"}`} style={{ animationDelay: `${-i * 0.37}s` }}>
              <path d={`M${-w / 2} -2 C${-w / 2 + 4} -16 ${w / 2 - 4} -18 ${w / 2} -2 C${w / 2 - 4} 14 ${-w / 2 + 4} 16 ${-w / 2} -2 Z`} className="sc-seed" />
              <text x="0" y="4" textAnchor="middle" className="sc-chip-t">{c.label}</text>
            </g>
          </motion.g>
        );
      })}
    </SceneFrame>
  );
}
