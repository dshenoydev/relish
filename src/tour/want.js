// Dependency-free, so the home page can decide whether to load the tour without pulling it in.
// Shown once per device on "/". ?tour=1 plays it again; ?tour=0 (or the older ?start=0) skips it.
import { q, load, save } from "../start/want.js";
export function wantTour() {
  if (typeof window === "undefined") return false;
  if (q("tour") === "1") return true;
  if (q("tour") === "0" || q("start") !== null) return false;
  const s = load();
  return !s.seen && !s.tour;
}
export const doneTour = (how) => save({ tour: how });
