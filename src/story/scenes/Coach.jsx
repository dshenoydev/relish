// Coach: a phone. hire: it slides up; strength / walk: the coach's bubbles (a dumbbell, a walking path);
// good-coach: question bubbles (it asks before telling); landing: the reader's prompt types itself in
// (the first line of the copy's promptIntro).
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { SceneFrame, SceneFriend, stageOf, spring } from "./common";

export const CUES = ["hire", "strength", "walk", "good-coach", "landing"];

function useTyped(text, on, reduced) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!on) { setN(0); return; }
    if (reduced) { setN(text.length); return; }
    const t = setInterval(() => setN((x) => (x >= text.length ? x : x + 1)), 28);
    return () => clearInterval(t);
  }, [on, text, reduced]);
  return text.slice(0, n);
}

const Bubble = ({ side = "l", children, reduced }) => (
  <motion.div className={`sc-msg sc-msg-${side}`} layout={!reduced}
    initial={reduced ? false : { opacity: 0, y: 16, scale: 0.9 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0 }} transition={spring}>
    {children}
  </motion.div>
);

const Dumbbell = () => <svg viewBox="0 0 48 20" className="sc-msg-ico"><rect x="2" y="4" width="6" height="12" rx="2" /><rect x="40" y="4" width="6" height="12" rx="2" /><rect x="8" y="8" width="32" height="4" rx="2" /></svg>;
const Walk = () => <svg viewBox="0 0 48 20" className="sc-msg-ico"><path d="M2 16 C12 4 22 18 32 8 S44 6 46 4" fill="none" strokeWidth="2.4" strokeDasharray="3 4" /></svg>;

export default function Coach({ cue, active, reduced, chapter }) {
  const st = stageOf(cue, active, CUES);
  const line = String(chapter?.checkpoint?.promptIntro || "").split("\n")[0];
  const typed = useTyped(line, st >= 4, reduced);
  return (
    <SceneFrame id="coach" overlay={<>
      <motion.div className="sc-phone" initial={false} animate={reduced ? { opacity: 1 } : { y: st >= 0 ? 0 : 200, rotate: st >= 4 ? 0 : -3 }} transition={spring}>
        <div className="sc-phone-notch" />
        <div className="sc-phone-screen">
          <AnimatePresence>
            {st >= 1 && <Bubble key="s" side="l" reduced={reduced}><Dumbbell /></Bubble>}
            {st >= 2 && <Bubble key="w" side="l" reduced={reduced}><Walk /></Bubble>}
            {st >= 3 && <Bubble key="q" side="l" reduced={reduced}><b className="sc-qs">? ? ?</b></Bubble>}
            {st >= 4 && <Bubble key="p" side="r" reduced={reduced}>{typed}<span className="sc-caret" aria-hidden="true" /></Bubble>}
          </AnimatePresence>
        </div>
      </motion.div>
      <SceneFriend kind="lemon" x={2} y={70} size={15} on={st >= 4} from="left" reduced={reduced} />
    </>} />
  );
}
