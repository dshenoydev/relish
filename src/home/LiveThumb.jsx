// The four landing cards, alive: each loops a small scene that shows how that section works (Amit, 2026-12-15).
// Plays only while on screen; with reduced motion it is a still. Both worlds: src/alive/scenes.jsx.
import { useSeen } from "../alive/kit.jsx";
import { PlateScene, BowlScene, ReadScene, DiyaScene } from "../alive/scenes.jsx";

const SCENE = { "/articles": ReadScene, "/nutrients": BowlScene, "/plate": PlateScene, "/plate/build": PlateScene, "/diya": DiyaScene };
export default function LiveThumb({ to }) {
  const [ref, seen] = useSeen();
  const S = SCENE[to];
  return <span className="lt" ref={ref} aria-hidden="true">{S && <S on={seen} loop size="thumb" />}</span>;
}
