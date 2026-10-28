// A voxel fruit friend that pops in from a side and waves while on screen. Like the story's Cameo, but voxel-only,
// so it doesn't pull in the atlas garden (and its data).
import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { useReducedMotion } from "../story/motion";
import { STORY_ART, VOXEL, storyArtReady, storyArtSrc } from "../story/art";

export default function VoxelCameo({ kind = "mango", from = "left", className = "", delay = 0, size = 64 }) {
  const ref = useRef(null);
  const inView = useInView(ref, { amount: 0.4 });
  const reduced = useReducedMotion();
  const key = VOXEL[kind];
  if (!storyArtReady(key)) return null;
  const dx = from === "left" ? -1 : 1;
  const [aw, ah] = STORY_ART[key].aspect.split("/").map(Number);
  return (
    <span ref={ref} className={`st-cameo st-cameo-${from} is-voxel ${className}`} style={{ width: size, height: (size * ah) / aw }} aria-hidden="true">
      <motion.span className={`st-ff${inView ? " is-wave" : ""}`}
        initial={reduced ? false : { x: dx * 90, rotate: dx * 25, opacity: 0 }}
        animate={reduced || inView ? { x: 0, rotate: 0, opacity: 1 } : { x: dx * 90, rotate: dx * 25, opacity: 0 }}
        transition={{ type: "spring", stiffness: 210, damping: 13, delay }}>
        <img src={storyArtSrc(key)} alt="" loading="lazy" decoding="async" className="st-voxel" />
      </motion.span>
    </span>
  );
}
