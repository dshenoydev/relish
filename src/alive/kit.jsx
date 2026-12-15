// Shared pieces for everything that moves (tab intros, landing thumbnails, the first-visit tour, the chat demo).
//   <Obj3D name="mango" size={160} />        a Blender turntable (public/tour/<name>.webp, 24 frames, 6 x 4 grid)
//   const step = useClock([900, 900, 2500], { on, loop, run })   index of the current beat; CSS transitions do the rest
//   const [ref, seen] = useSeen()            true while the element is on screen (nothing animates off screen)
// Reduced motion: the clock jumps to its last beat and the turntables stand still, so every scene ends as a still summary.
import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "../story/motion";
import "./alive.css";

export function Obj3D({ name, size, className = "", still = false, dur = 6 }) {
  return <span aria-hidden="true" className={`al-obj ${still ? "is-still" : ""} ${className}`}
    style={{ "--al-img": `url(/tour/${name}.webp)`, "--al-T": `${dur}s`, ...(size ? { "--al-size": typeof size === "number" ? `${size}px` : size } : {}) }} />;
}

export function useSeen(margin = "0px") {
  const ref = useRef(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    if (!ref.current || typeof IntersectionObserver === "undefined") { setSeen(true); return undefined; }
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { rootMargin: margin, threshold: 0.25 });
    io.observe(ref.current);
    return () => io.disconnect();
  }, [margin]);
  return [ref, seen];
}

export function useClock(beats, { on = true, loop = false, run = 0 } = {}) {
  const calm = useReducedMotion();
  const last = beats.length - 1;
  const [i, setI] = useState(0);
  useEffect(() => { setI(calm ? last : 0); }, [run, calm, last]);
  useEffect(() => {
    if (calm || !on) return undefined;
    if (i >= last && !loop) return undefined;
    const t = setTimeout(() => setI((x) => (x >= last ? 0 : x + 1)), beats[i]);
    return () => clearTimeout(t);
  }, [i, on, loop, calm, last, run]);   // eslint-disable-line react-hooks/exhaustive-deps
  return i;
}
export { useReducedMotion };
