// Shared scene parts. Every scene is beautiful without art (SVG + CSS + motion); registered art is layered beneath
// once it is ready. Scenes key their state on the active step's `cue` (see each scene's CUES list); an unknown cue
// falls back to the active step's index, so new copy never leaves a scene stuck.
import { useContext } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FriendArt } from "../../atlas/garden/friends";
import StoryArt from "../StoryArt";
import { SCENE_ART, STORY_ART, storyArtReady } from "../art";
import { SceneCtx } from "../sceneCtx";

/** Stage index for a cue: its position in `cues`, else the active step index (clamped). */
export function stageOf(cue, active, cues) {
  const i = cues.indexOf(cue);
  return i >= 0 ? i : Math.min(active, cues.length - 1);
}

export const spring = { type: "spring", stiffness: 170, damping: 16 };
export const soft = { type: "spring", stiffness: 90, damping: 18 };

/**
 * The scene canvas. The chapter's art (SCENE_ART in ../art.js) owns the opening step and, where it has an `end`,
 * the landing step; the SVG diagram owns the steps in between (and every step whose art is not ready).
 */
export function SceneFrame({ id, children, overlay, className = "" }) {
  const { active, count } = useContext(SceneCtx);
  const map = SCENE_ART[id] || {};
  const key = active === 0 ? map.open : active === count - 1 && count > 1 ? map.end : null;
  const artOn = !!key && storyArtReady(key);
  const framed = artOn && STORY_ART[key].framed;
  return (
    <div className={`sc sc-${id} ${className}${artOn ? " is-art" : ""}`}>
      <AnimatePresence>
        {artOn && (
          <motion.div key={key} className={`sc-art${framed ? " is-framed" : ""}`}
            initial={{ opacity: 0, scale: 0.94, rotate: -1.5 }} animate={{ opacity: 1, scale: 1, rotate: 0 }} exit={{ opacity: 0, scale: 0.97 }}
            transition={{ type: "spring", stiffness: 120, damping: 18 }}>
            <StoryArt name={key} />
          </motion.div>
        )}
      </AnimatePresence>
      <motion.div className="sc-diagram" initial={false} animate={{ opacity: artOn ? 0 : 1, scale: artOn ? 0.96 : 1 }} transition={{ duration: 0.45 }}>
        <svg className="sc-svg" viewBox="0 0 400 400" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
          {children}
        </svg>
        {overlay}
      </motion.div>
    </div>
  );
}

/** A fruit friend placed on the scene (HTML overlay, % coordinates), popping in from a side and waving when `on`. */
export function SceneFriend({ kind, x, y, size = 16, on = true, from = "left", wave = true, reduced, delay = 0 }) {
  const dx = from === "left" ? -60 : from === "right" ? 60 : 0;
  const dy = from === "bottom" ? 60 : 0;
  return (
    <motion.span className={`sc-friend${on && wave ? " is-wave" : ""}`} style={{ left: `${x}%`, top: `${y}%`, width: `${size}%` }}
      initial={false}
      animate={reduced ? { opacity: on ? 1 : 0 } : on ? { opacity: 1, x: 0, y: 0, rotate: 0, scale: 1 } : { opacity: 0, x: dx, y: dy, rotate: dx / 4, scale: 0.7 }}
      transition={{ ...spring, delay: on ? delay : 0 }}>
      <FriendArt kind={kind} />
    </motion.span>
  );
}

/** Text label inside the SVG, in the handwriting face. */
export function Label({ x, y, children, size = 18, className = "", anchor = "middle" }) {
  return <text x={x} y={y} className={`sc-label ${className}`} fontSize={size} textAnchor={anchor}>{children}</text>;
}

/** A small round bowl / katori seen from above. */
export function Katori({ cx, cy, r = 30, fill, ghost = false }) {
  return (
    <g>
      <circle cx={cx} cy={cy} r={r} className={ghost ? "sc-ghost" : "sc-katori"} />
      {!ghost && <circle cx={cx} cy={cy} r={r * 0.74} fill={fill} className="sc-fill" />}
      {!ghost && <ellipse cx={cx - r * 0.3} cy={cy - r * 0.32} rx={r * 0.22} ry={r * 0.1} className="sc-shine" />}
    </g>
  );
}
