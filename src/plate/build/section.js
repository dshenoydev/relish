// Keeping every food on its own section of the plate. Pure arithmetic (scripts/plate/test-section.mjs checks it).
// Plate coordinates: x, y run 0 to 1 across the plate; radii are in plate units (the plate's radius is 1).
import { PLATE_ZONES } from "./lib.js";

export const SECTION_R = 0.82;      // how far out the sections go (the slabs' radius; the rim is beyond it)
const RAD = Math.PI / 180;

/** The largest footprint radius that fits wholly inside a section. */
export function fitRadius(zone) {
  const z = PLATE_ZONES[zone];
  if (!z) return Infinity;
  const s = Math.sin(Math.min(90, (z.a1 - z.a0) / 2) * RAD);
  return (SECTION_R * s) / (1 + s);
}

/** The nearest spot to (x, y) where a food of radius r lies wholly inside its section. Foods with no section keep theirs. */
export function inSection(x, y, zone, r = 0.1) {
  const z = PLATE_ZONES[zone];
  if (!z) return { x, y };
  const R = Math.min(r, fitRadius(zone)), half = (z.a1 - z.a0) / 2, mid = z.a0 + half;
  const X = (x - 0.5) * 2, Y = (y - 0.5) * 2;
  const off = ((((Math.atan2(X, -Y) / RAD - mid) % 360) + 540) % 360) - 180;      // degrees from the section's middle line
  // near the centre the wedge is narrow, so a wide food has to sit further out
  const near = half >= 90 ? R : R / Math.sin(half * RAD);
  const d = Math.min(SECTION_R - R, Math.max(near, Math.hypot(X, Y)));
  const room = Math.max(0, half - Math.asin(Math.min(1, R / d)) / RAD);
  const a = (mid + Math.max(-room, Math.min(room, off))) * RAD;
  return { x: 0.5 + (d * Math.sin(a)) / 2, y: 0.5 - (d * Math.cos(a)) / 2 };
}
