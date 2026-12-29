// The guide's picture: one voxel sheet per body and costume (scripts/guide/sprite/, rendered with three.js), five poses
// in a row: idle, blink, speak, hop, cheer. Movement is done by the parent with transforms, so calm mode can switch it off.
import { lazy, Suspense, useEffect, useState } from "react";
import META from "./sprites.json";
import { has3D, canLive, isStill, POSES_OF, WEARS } from "./three/support.js";

const Live3D = lazy(() => import("./three/Live3D.jsx"));   // three.js arrives only when the model is shown

const FRAMES = { idle: 0, blink: 1, speak: 2, hop: 3, cheer: 4 };
export const BODIES = Object.keys(META.bodies);
// the 3D bodies wear more than the block sprites were drawn in: a block guide shows those bare
export const COSTUMES = WEARS;
// every 3D model is drawn by one camera, so they share one frame (feet line, tap box); only the block sprites differ
export const META_OF = (body) => (has3D(body) ? META.bodies.cardamom : META.bodies[body] || META.bodies.cardamom);
export const sheet = (body, costume) => has3D(body, costume) ? POSES_OF(body, costume) : `/guide/sprites/${BODIES.includes(body) ? body : "cardamom"}-${META.costumes.includes(costume) ? costume : "none"}.webp`;

export default function Sprite({ body = "cardamom", costume = "none", pose = "idle", size = 60, className = "", live = false }) {
  const i = FRAMES[pose] ?? 0;
  const [drawn, setDrawn] = useState(false);
  // a costume's picture that does not arrive: the bare guide stands there, never an empty spot
  const [lost, setLost] = useState("");
  const wanted = sheet(body, costume), url = lost === wanted ? sheet(body, "none") : wanted;
  useEffect(() => {
    if (costume === "none") return undefined;
    const img = new Image();
    img.onerror = () => setLost(wanted);
    img.src = wanted;
    return () => { img.onerror = null; };
  }, [wanted, costume]);
  const flat = (
    <span className={`gd-sprite-art ${className}`.trim()} aria-hidden="true"
      style={{ width: size, height: size, backgroundImage: `url(${url})`, backgroundSize: `${size * 5}px ${size}px`, backgroundPosition: `${-i * size}px 0` }} />
  );
  if (!live || !has3D(body, costume) || !canLive() || isStill()) return flat;
  return (
    <span className={"gd-model" + (drawn ? " is-drawn" : "")} style={{ width: size, height: size }} aria-hidden="true">
      {flat}
      <Suspense fallback={null}><Live3D body={body} costume={costume} pose={pose} size={size} onReady={setDrawn} /></Suspense>
    </span>
  );
}
