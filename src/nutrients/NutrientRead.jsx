// Nourishment points for a nutrient write-up: once per nutrient, when the end of the page has been on screen AND enough
// time has passed for its length (the same rule as articles: src/read/store.js minSeconds). Opening is not reading.
// Renders nothing; only this device knows.
import { useEffect, useRef } from "react";
import { minSeconds } from "../read/store.js";
import { earn } from "../insights/nourish.js";

export default function NutrientRead({ id, name }) {
  const end = useRef(null);
  useEffect(() => {
    const words = (document.querySelector(".np-article")?.innerText || "").split(/\s+/).length;
    const need = minSeconds(words);
    let seconds = 0, seen = false, done = false;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) seen = true; });
    if (end.current) io.observe(end.current);
    const t = setInterval(() => {
      if (done || document.visibilityState !== "visible") return;
      seconds += 2;
      if (seen && seconds >= need) { done = true; earn("nutrient", id, name); }
    }, 2000);
    return () => { clearInterval(t); io.disconnect(); };
  }, [id, name]);
  return <span ref={end} aria-hidden="true" />;
}
