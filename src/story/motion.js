// Reduced-motion switch for the story. Follows the reader's OS setting, except that `?motion=1` forces full motion
// for the session (for reviewing the animations on a machine with "reduce motion" on). `?motion=0` clears it.
import { useReducedMotion as useOsReducedMotion } from "framer-motion";

function forced() {
  try {
    const q = new URLSearchParams(window.location.search).get("motion");
    if (q === "1") sessionStorage.setItem("relish-story-motion", "1");
    if (q === "0") sessionStorage.removeItem("relish-story-motion");
    return sessionStorage.getItem("relish-story-motion") === "1";
  } catch {
    return false;
  }
}

export const FORCE_MOTION = typeof window !== "undefined" && forced();

export function useReducedMotion() {
  const os = useOsReducedMotion();
  return FORCE_MOTION ? false : os;
}
