// The guide's picture: one voxel sheet per body and costume (scripts/guide/sprite/, rendered with three.js), five poses
// in a row: idle, blink, speak, hop, cheer. Movement is done by the parent with transforms, so calm mode can switch it off.
import META from "./sprites.json";

const FRAMES = { idle: 0, blink: 1, speak: 2, hop: 3, cheer: 4 };
export const BODIES = Object.keys(META.bodies);
export const COSTUMES = META.costumes;
export const META_OF = (body) => META.bodies[body] || META.bodies.cardamom;
export const sheet = (body, costume) => `/guide/sprites/${BODIES.includes(body) ? body : "cardamom"}-${COSTUMES.includes(costume) ? costume : "none"}.webp`;

export default function Sprite({ body = "cardamom", costume = "none", pose = "idle", size = 60, className = "" }) {
  const i = FRAMES[pose] ?? 0;
  return (
    <span className={`gd-sprite-art ${className}`.trim()} aria-hidden="true"
      style={{ width: size, height: size, backgroundImage: `url(${sheet(body, costume)})`, backgroundSize: `${size * 5}px ${size}px`, backgroundPosition: `${-i * size}px 0` }} />
  );
}
