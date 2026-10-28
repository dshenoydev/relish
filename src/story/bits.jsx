// Small shared pieces: the light ones live in bitsLite.jsx (re-exported here); fruit-friend cameos and shuffle stay here.
import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { useReducedMotion } from "./motion";
import { FriendArt, FRIENDS } from "../atlas/garden/friends";
import { STORY_ART, VOXEL, storyArtReady, storyArtSrc } from "./art";
export { SourcePill, LeafBurst, CheckpointCard, ExportRow } from "./bitsLite";

/** A fruit friend that pops in from a side and waves while on screen. */
export function Cameo({ kind = "mango", from = "left", className = "", delay = 0, size = 64, voxel = false }) {
  const ref = useRef(null);
  const inView = useInView(ref, { amount: 0.4 });
  const reduced = useReducedMotion();
  const dx = from === "left" ? -1 : 1;
  const vox = voxel && storyArtReady(VOXEL[kind]) ? VOXEL[kind] : null;
  if (!vox && !FRIENDS[kind]) return null;
  const [aw, ah] = vox ? STORY_ART[vox].aspect.split("/").map(Number) : [64, 76];
  return (
    <span ref={ref} className={`st-cameo st-cameo-${from}${vox ? " is-voxel" : ""} ${className}`} style={{ width: size, height: (size * ah) / aw }} aria-hidden="true">
      <motion.span className={`st-ff${inView ? " is-wave" : ""}`}
        initial={reduced ? false : { x: dx * 90, rotate: dx * 25, opacity: 0 }}
        animate={reduced || inView ? { x: 0, rotate: 0, opacity: 1 } : { x: dx * 90, rotate: dx * 25, opacity: 0 }}
        transition={{ type: "spring", stiffness: 210, damping: 13, delay }}>
        {vox ? <img src={storyArtSrc(vox)} alt="" loading="lazy" decoding="async" className="st-voxel" /> : <FriendArt kind={kind} />}
      </motion.span>
    </span>
  );
}

/** Deterministic shuffle so server and client order match and retries feel stable. */
export function shuffle(arr, seed = 7) {
  const a = arr.slice();
  let s = seed;
  for (let i = a.length - 1; i > 0; i--) {
    s = (s * 1664525 + 1013904223) >>> 0;
    const j = s % (i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
