// The life of a food, below its cross-section: take it apart, zoom in, grow it, follow it, find it on the map.
// A section whose file is missing is left out.
import { useEffect, useMemo, useState } from "react";
import { LifeCtx, merge, useSections } from "./data.js";
import { Sheets, useStack } from "./Sheet.jsx";
import TakeApart from "./TakeApart.jsx";
import Zoom from "./Zoom.jsx";
import Grow from "./Grow.jsx";
import Story from "./Story.jsx";
import UsMap from "./UsMap.jsx";
import "./life.css";

export default function Life({ id }) {
  const sections = useSections(id);
  const { stack, open, back, home } = useStack();
  const ctx = useMemo(() => (sections ? { food: id, sections, open, ...merge(sections) } : null), [id, sections, open]);
  if (!ctx) return <div className="rl-wrap lf" aria-busy="true" />;
  const { anatomy, zoom, grow, genes, orchard, after, map } = sections;
  const toc = [
    anatomy && ["anatomy", "Take apart", (n) => <TakeApart key="a" data={anatomy} n={n} name={id} />],
    zoom && ["zoom", "Zoom in", (n) => <Zoom key="z" data={zoom} n={n} />],
    grow && ["grow", "Grow", (n) => <Grow key="g" data={grow} n={n} />],
    (genes || orchard || after) && ["life", "Its life", (n) => <Story key="s" genes={genes} orchard={orchard} after={after} n={n} />],
    map && ["map", "Where", (n) => <UsMap key="m" data={map} n={n} />],
  ].filter(Boolean);
  if (!toc.length) return null;
  return (
    <LifeCtx.Provider value={ctx}>
      <div className="rl-wrap lf">
        <Nav toc={toc} />
        {toc.map(([, , render], i) => render(i + 1))}
      </div>
      <Sheets stack={stack} back={back} home={home} />
    </LifeCtx.Provider>
  );
}

function Nav({ toc }) {
  const [here, setHere] = useState(null);
  const key = toc.map((t) => t[0]).join();
  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return undefined;
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) setHere(e.target.id); }), { rootMargin: "-25% 0px -65% 0px" });
    key.split(",").forEach((k) => { const el = document.getElementById(`life-${k}`); if (el) io.observe(el); });
    return () => io.disconnect();
  }, [key]);
  return (
    <nav className="lf-nav" aria-label="Parts of this page" data-no-gloss>
      {toc.map(([k, label]) => (
        // a button, not a #link: the history holds the open cards
        <button key={k} type="button" aria-current={here === `life-${k}` ? "true" : undefined}
          onClick={() => document.getElementById(`life-${k}`)?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" })}>{label}</button>
      ))}
    </nav>
  );
}
