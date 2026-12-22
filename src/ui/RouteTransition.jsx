// Page-to-page transition: a diagonal wave of pixel food tiles (carrot, egg, dal bowl, dumbbell, moon…) flips across
// the screen in 3D while the next page mounts underneath. Decorative only: pointer-events none, aria-hidden, skipped
// on first load, on hash-only changes and with prefers-reduced-motion. Mounted once in App.jsx.
import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import PixelIcon from "./PixelIcon.jsx";
import { FORCE_MOTION } from "../story/motion";
import "./ui.css";

const FOODS = ["carrot", "egg", "bowl", "dumbbell", "moon", "heart", "sprout", "star"];
const BGS = ["#f4c542", "#f08a2c", "#5fae4a", "#f6ead2", "#d9483b", "#4a78c9", "#f3a6b5"];
const DUR = 560, STEP = 24;

export default function RouteTransition() {
  const { pathname } = useLocation();
  const first = useRef(true);
  const [wave, setWave] = useState(null);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    if (document.documentElement.dataset.citrus) return; // the citrus slice (CitrusHome.jsx) is the transition for Home
    if (!FORCE_MOTION && typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const cols = innerWidth < 640 ? 6 : 10;
    const rows = Math.max(4, Math.round(cols * innerHeight / innerWidth));
    const seed = Math.floor(Math.random() * 1000);
    const tiles = [];
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const i = x + y * cols + seed;
      tiles.push({ k: `${x}-${y}`, food: FOODS[(i * 7) % FOODS.length], bg: BGS[(i * 5 + y) % BGS.length], delay: (x + y) * STEP });
    }
    setWave({ id: pathname + seed, cols, tiles });
    const t = setTimeout(() => setWave(null), DUR + (cols + rows) * STEP + 60);
    return () => clearTimeout(t);
  }, [pathname]);
  if (!wave) return null;
  return (
    <div className={"rl-rt" + (FORCE_MOTION ? " is-forced" : "")} key={wave.id} aria-hidden="true" style={{ "--rt-cols": wave.cols, "--rt-dur": `${DUR}ms` }}>
      {wave.tiles.map((t) => (
        <span key={t.k} className="rl-rt-tile" style={{ "--rt-bg": t.bg, "--rt-delay": `${t.delay}ms` }}>
          <PixelIcon name={t.food} size={32} />
        </span>
      ))}
    </div>
  );
}
