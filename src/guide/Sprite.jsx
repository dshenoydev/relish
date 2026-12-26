// Ela, the cardamom pod who walks readers through a page. A five-frame voxel sheet (scripts/guide/sprite/, rendered with
// three.js): idle, blink, speak, hop, cheer. Movement (hop arcs, the squash on landing, the idle bob) is done by the
// parent with transforms, so the art stays crisp and calm mode can simply switch movement off.
const FRAMES = { idle: 0, blink: 1, speak: 2, hop: 3, cheer: 4 };
export const SHEET = "/guide/cardamom-sheet.webp";

export default function Sprite({ pose = "idle", size = 60, className = "" }) {
  const i = FRAMES[pose] ?? 0;
  return (
    <span className={`gd-sprite-art ${className}`.trim()} aria-hidden="true"
      style={{ width: size, height: size, backgroundImage: `url(${SHEET})`, backgroundSize: `${size * 5}px ${size}px`, backgroundPosition: `${-i * size}px 0` }} />
  );
}
