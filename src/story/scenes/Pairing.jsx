// Pairing: two foods slide together and spark (lemon + dal, carrot + a drop of oil) or bounce apart (chana + chai,
// with the one-hour gap). The landing lines up all three couples.
import { motion, AnimatePresence } from "framer-motion";
import { FriendArt } from "../../atlas/garden/friends";
import { SceneFrame, Label, stageOf, spring } from "./common";

export const CUES = ["meet-cute", "lemon-dal", "chai-gap", "tadka", "landing"];

function Dal() {
  return (
    <svg viewBox="0 0 64 76" aria-hidden="true">
      <ellipse cx="32" cy="50" rx="28" ry="12" fill="var(--ink)" opacity="0.12" transform="translate(2 3)" />
      <path d="M4 40 C6 62 58 62 60 40 Z" fill="#c9c4b4" stroke="var(--ink)" strokeWidth="1.6" />
      <ellipse cx="32" cy="40" rx="28" ry="9" fill="var(--g-mango)" stroke="var(--ink)" strokeWidth="1.6" />
      <circle cx="24" cy="38" r="2" fill="var(--olive)" /><circle cx="38" cy="41" r="1.6" fill="var(--oxblood)" />
    </svg>
  );
}
function Chai() {
  return (
    <svg viewBox="0 0 64 76" aria-hidden="true">
      <path d="M22 18 C18 12 26 8 22 2 M34 18 C30 12 38 8 34 2" fill="none" stroke="var(--ink-3)" strokeWidth="1.4" strokeLinecap="round" />
      <path d="M12 26 L16 64 C17 70 41 70 42 64 L46 26 Z" fill="#e6d3b3" stroke="var(--ink)" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M14 34 L44 34" stroke="var(--ochre)" strokeWidth="6" opacity="0.6" />
      <path d="M46 34 C58 34 58 54 44 52" fill="none" stroke="var(--ink)" strokeWidth="1.6" />
    </svg>
  );
}
function Oil() {
  return (
    <svg viewBox="0 0 64 76" aria-hidden="true">
      <path d="M32 8 C40 26 50 36 50 50 C50 62 42 70 32 70 C22 70 14 62 14 50 C14 36 24 26 32 8 Z" fill="var(--g-lemon)" stroke="var(--ink)" strokeWidth="1.6" />
      <path d="M22 48 C22 42 25 37 28 34" fill="none" stroke="#fbf7ee" strokeWidth="2.4" strokeLinecap="round" opacity="0.7" />
    </svg>
  );
}

const ITEM = { lemon: () => <FriendArt kind="lemon" />, chickpea: () => <FriendArt kind="chickpea" />, carrot: () => <FriendArt kind="carrot" />, dal: Dal, chai: Chai, oil: Oil };
const STAGES = [
  { l: "lemon", r: "chickpea", mode: "meet" },
  { l: "lemon", r: "dal", mode: "spark" },
  { l: "chickpea", r: "chai", mode: "clash" },
  { l: "carrot", r: "oil", mode: "spark" },
];
const POS = { meet: [10, 66], spark: [27, 49], clash: [6, 70] };

function Thing({ kind, x, y = 34, size = 24, reduced, from }) {
  const C = ITEM[kind];
  return (
    <motion.span className="sc-thing" style={{ top: `${y}%`, width: `${size}%` }}
      initial={reduced ? false : { left: from === "l" ? "-30%" : "110%", opacity: 0 }}
      animate={{ left: `${x}%`, opacity: 1 }} exit={reduced ? { opacity: 0 } : { opacity: 0, y: 40, transition: { duration: 0.2 } }}
      transition={spring}>
      <C />
    </motion.span>
  );
}

export default function Pairing({ cue, active, reduced }) {
  const st = stageOf(cue, active, CUES);
  const pair = STAGES[Math.min(st, STAGES.length - 1)];
  const landing = st >= 4;
  const [lx, rx] = POS[pair.mode];
  const overlay = landing ? (
    <AnimatePresence>
      {STAGES.slice(1).map((p, i) => (
        <span key={p.l + p.r}>
          <Thing kind={p.l} x={8 + i * 31} y={20 + (i % 2) * 34} size={14} reduced={reduced} from="l" />
          <Thing kind={p.r} x={20 + i * 31} y={20 + (i % 2) * 34} size={14} reduced={reduced} from="r" />
        </span>
      ))}
    </AnimatePresence>
  ) : (
    <AnimatePresence mode="popLayout">
      <Thing key={`l-${st}`} kind={pair.l} x={lx} reduced={reduced} from="l" />
      <Thing key={`r-${st}`} kind={pair.r} x={rx} reduced={reduced} from="r" />
    </AnimatePresence>
  );
  return (
    <SceneFrame id="pairing" overlay={overlay}>
      <path d="M30 330 C120 316 280 316 370 330" className="sc-table" />
      {!landing && pair.mode === "meet" && (
        <motion.path key="heart" d="M200 120 C186 100 160 112 172 134 L200 160 L228 134 C240 112 214 100 200 120 Z" className="sc-heart"
          initial={reduced ? false : { scale: 0 }} animate={{ scale: [0.9, 1.05, 0.9] }} transition={{ duration: 1.6, repeat: reduced ? 0 : Infinity }} />
      )}
      {!landing && pair.mode === "spark" && (
        <motion.g key={`spark-${st}`} initial={reduced ? false : { scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ ...spring, delay: 0.35 }}>
          {Array.from({ length: 10 }, (_, i) => {
            const a = (i / 10) * Math.PI * 2;
            return <line key={i} x1={200 + Math.cos(a) * 26} y1={150 + Math.sin(a) * 26} x2={200 + Math.cos(a) * 48} y2={150 + Math.sin(a) * 48} className="sc-ray" />;
          })}
          <path d="M200 132 L205 145 L218 150 L205 155 L200 168 L195 155 L182 150 L195 145 Z" className="sc-spark" />
        </motion.g>
      )}
      {!landing && pair.mode === "clash" && (
        <motion.g key="clash" initial={reduced ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}>
          <path d="M200 90 L200 300" className="sc-dash" />
          <path d="M150 190 h-24 M126 190 l8 -6 M126 190 l8 6 M250 190 h24 M274 190 l-8 -6 M274 190 l-8 6" className="sc-arrow" />
          <circle cx="200" cy="80" r="22" className="sc-clockface" />
          <path d="M200 80 V66 M200 80 L210 86" className="sc-hand" />
          <Label x={200} y={124} size={22}>1 hr</Label>
        </motion.g>
      )}
    </SceneFrame>
  );
}
