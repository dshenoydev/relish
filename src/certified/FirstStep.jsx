// The small "first step" preview on each track card of /certified. The step line is copied from routes.js by
// firstStep(); it steps in once when the card scrolls into view. Reduced motion or "Keep things still": shown as is.
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { W } from "../ui/world.jsx";
import { firstStep } from "./firststep.js";

const still = () => typeof window === "undefined" || !window.matchMedia || window.matchMedia("(prefers-reduced-motion: reduce)").matches
  || document.documentElement.dataset.still === "1" || typeof IntersectionObserver === "undefined";

export default function FirstStep({ track }) {
  const { route, step, to, time } = firstStep(track);
  const box = useRef(null);
  const [anim, setAnim] = useState("none");   // none = plain and visible; wait = ready to step in; in = stepped in
  useEffect(() => {
    if (still()) return undefined;
    setAnim("wait");
    const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { setAnim("in"); io.disconnect(); } }, { threshold: 0.4 });
    io.observe(box.current);
    return () => io.disconnect();
  }, []);
  return (
    <div className="tk-first" ref={box} data-anim={anim} data-route={route.id} data-step={step.id}>
      <p className="tk-first-k"><W real="First step" cozy="Where you would begin" /> · {time}</p>
      <p className="tk-first-t">{step.t}</p>
      <Link className="tk-first-go" to={to}>Start with this step</Link>
    </div>
  );
}
