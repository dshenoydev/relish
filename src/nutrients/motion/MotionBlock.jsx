// The "watch it move" part of a deep nutrient card. Shown only for nutrients listed in have.json; its data
// (public/nutrients/motion/<id>/index.json) and the movies are fetched only when a reader opens it.
import { useEffect, useState } from "react";
import { Fold } from "../../ui/Fold.jsx";
import MotionViewer from "./MotionViewer.jsx";
import SourceButton from "../../sources/SourceButton.jsx";
import Cards from "./Cards.jsx";
import "./motion.css";

export default function MotionBlock({ id }) {
  const [opened, setOpened] = useState(false);
  return (
    <div className="dc-folds">
      <Fold id="motion" title="Watch it move" level={3} onToggle={(o) => o && setOpened(true)}>
        {opened && <Inside id={id} />}
      </Fold>
    </div>
  );
}

function Inside({ id }) {
  const base = `/nutrients/motion/${id}/`;
  const [index, setIndex] = useState(null), [vi, setVi] = useState(0), [card, setCard] = useState(null);
  useEffect(() => { fetch(base + "index.json").then((r) => r.json()).then(setIndex).catch(() => setIndex({ error: true })); }, [base]);
  if (!index) return <p className="mv-msg">Loading…</p>;
  if (index.error) return <p className="mv-msg">Could not load the movies.</p>;
  const v = index.views[vi];
  return (
    <>
      <p>{index.intro}</p>
      <div className="dc-views" role="tablist" aria-label="Movies">{index.views.map((x, i) => <button key={x.id} type="button" role="tab" aria-selected={i === vi} className="dc-chip" onClick={() => setVi(i)}>{x.label}</button>)}</div>
      <p className="dc-cap">{v.caption}</p>
      <MotionViewer key={v.id} url={base + v.file} onCard={setCard} />
      <details className="dc-item"><summary>How this movie was made, and what it cannot show</summary>
        <dl className="dc-dl">{v.how.map((h) => <div key={h.k}><dt>{h.k}</dt><dd>{h.url ? <SourceButton className="src-link" src={{ url: h.url, title: h.v }}>{h.v}</SourceButton> : h.v}</dd></div>)}</dl>
      </details>
      <Cards url={base + "cards.json"} open={card} onOpen={setCard} />
    </>
  );
}
