// Cover: the hero (fruit-lettering art when ready, a handwritten title until then, friends peeking from the edges,
// the hero video behind if ready, and the scroll hint), then a small scene for the cover's own steps:
// hello: the friends wave in one by one; promise: a plate, a list and a heart line up; dot: a source dot pulses.
import { motion } from "framer-motion";
import { useReducedMotion } from "../motion";
import HandTitle from "../HandTitle";
import StoryArt from "../StoryArt";
import { storyArtReady } from "../art";
import { Cameo } from "../bits";
import { SceneFrame, SceneFriend, stageOf, spring } from "./common";

export const CUES = ["hello", "promise", "dot"];

export function CoverHero({ chapter, hint, lede }) {
  const reduced = useReducedMotion();
  const fruit = storyArtReady("title-fruit");
  return (
    <header className="st-cover">
      <div className="st-cover-inner">
        <p className="st-kicker">Relish · The short version</p>
        {fruit ? (
          <motion.h1 className="st-cover-title is-art"
            initial={reduced ? false : { opacity: 0, y: 30, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ type: "spring", stiffness: 90, damping: 16, delay: 0.1 }}>
            <span className="sr-only">{chapter?.title}</span>
            <StoryArt name="title-fruit" className="st-title-art" alt="" />
          </motion.h1>
        ) : (
          <HandTitle as="h1" text={chapter?.title || ""} className="st-cover-title" />
        )}
        {lede && <p className="st-cover-lede">{lede}</p>}
        <StoryArt name="vid-hero" className="st-cover-video" />
      </div>
      <Cameo kind="mango" from="left" className="st-peek st-peek-l" size={92} voxel />
      <Cameo kind="lemon" from="right" className="st-peek st-peek-r" size={84} delay={0.2} voxel />
      <Cameo kind="carrot" from="left" className="st-peek st-peek-bl" size={58} delay={0.35} voxel />
      <Cameo kind="dal" from="right" className="st-peek st-peek-br" size={76} delay={0.5} voxel />
      {hint && (
        <div className="st-scroll-hint">
          <span className="st-hint-l">{hint.label}</span>
          {hint.hint && <span className="st-hint-s">{hint.hint}</span>}
          <motion.span className="st-hint-arrow" aria-hidden="true" animate={reduced ? undefined : { y: [0, 8, 0] }} transition={{ duration: 1.6, repeat: Infinity }}>↓</motion.span>
        </div>
      )}
    </header>
  );
}

export default function CoverScene({ cue, active, reduced }) {
  const st = stageOf(cue, active, CUES);
  return (
    <SceneFrame id="cover" overlay={<>
      <SceneFriend kind="mango" x={8} y={30} size={18} on from="left" reduced={reduced} />
      <SceneFriend kind="lemon" x={74} y={24} size={17} on={st >= 0} from="right" reduced={reduced} delay={0.15} />
      <SceneFriend kind="chickpea" x={20} y={66} size={15} on={st >= 1} from="left" reduced={reduced} delay={0.1} />
      <SceneFriend kind="banana" x={66} y={64} size={16} on={st >= 1} from="right" reduced={reduced} delay={0.2} />
    </>}>
      <motion.g initial={false} animate={{ opacity: st >= 1 ? 1 : 0.25, scale: st >= 1 ? 1 : 0.9 }} transition={spring}>
        <circle cx="200" cy="200" r="88" className="sc-thali-rim" />
        <circle cx="200" cy="200" r="74" className="sc-thali" />
        <path d="M200 236 C170 214 160 190 178 178 C190 170 200 180 200 188 C200 180 210 170 222 178 C240 190 230 214 200 236 Z" className="sc-heart" />
      </motion.g>
      <motion.g initial={false} animate={{ opacity: st >= 2 ? 1 : 0 }}>
        <circle cx="290" cy="290" r="9" className="sc-srcdot" />
        {!reduced && st >= 2 && <motion.circle cx="290" cy="290" r="9" className="sc-srcring" animate={{ r: [9, 30], opacity: [0.8, 0] }} transition={{ duration: 1.4, repeat: Infinity }} />}
      </motion.g>
    </SceneFrame>
  );
}
