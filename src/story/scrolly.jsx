// Story chapters on top of the scroll engine in scrollyCore.jsx (re-exported here).
import { Link } from "react-router-dom";
import HandTitle from "./HandTitle";
import { Cameo } from "./bits";
import { Scrolly, HandSprinkle } from "./scrollyCore";
export { useSectionProgress, useActiveStep, Scrolly, HandSprinkle } from "./scrollyCore";

const CAMEOS = ["mango", "lemon", "dal", "carrot"];

export function NerdOut({ links = [], label = "Nerd out" }) {
  if (!links.length) return null;
  return (
    <nav className="st-nerd" aria-label={label}>
      <span className="st-nerd-l">{label}</span>
      {links.map(([id, text]) => (
        <Link key={id} to={`/atlas#${id}`} className="st-nerd-link">{text || id}<span aria-hidden="true"> →</span></Link>
      ))}
    </nav>
  );
}

/** One chapter: number, handwritten title, the scrolly, then whatever checkpoint is passed as children. */
export function Chapter({ chapter, side, Scene, icons, ui, children }) {
  return (
    <section className={`st-chapter st-ch-${chapter.id}`} id={`ch-${chapter.id}`} aria-labelledby={`t-${chapter.id}`}>
      <header className={`st-ch-head st-side-${side}`}>
        {chapter.n != null && <span className="st-ch-n">{String(chapter.n).padStart(2, "0")}</span>}
        <HandTitle id={`t-${chapter.id}`} text={chapter.title} />
        <HandSprinkle hand={chapter.hand} />
        <Cameo kind={CAMEOS[(chapter.n || 0) % CAMEOS.length]} from={side === "right" ? "left" : "right"} className={`st-ch-cameo st-ch-cameo-${side === "right" ? "l" : "r"}`} size={72} voxel />
      </header>
      <Scrolly steps={chapter.steps || []} side={side} Scene={Scene} sceneProps={{ chapter }} icons={icons} />
      {children}
      <NerdOut links={chapter.nerdOut} label={ui?.nerdOut || "Nerd out"} />
    </section>
  );
}
