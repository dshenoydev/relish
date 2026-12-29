// The ladder: whole > tissue > cell > molecule > gene. One level is shown at a time, so at most one model is live.
import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { arr, asset, useLife } from "./data.js";
import { CardButton, Gaps, Section, Tiles, rest } from "./bits.jsx";
import Stage3D from "./Stage3D.jsx";
import { Rich } from "./Text.jsx";

const Structure = lazy(() => import("../../glossary/structure/StructureView.jsx"));

export default function Zoom({ data, n }) {
  const levels = arr(data.levels);
  const [i, setI] = useState(0);
  const lv = levels[i];
  const used = levels.flatMap((l) => [...arr(l.cards), ...[...arr(l.hotspots), ...arr(l.molecules), ...arr(l.genes)].map((x) => x.card)]);
  return (
    <Section id="zoom" n={n} title="Zoom in" line={data.line}>
      {lv && (
        <>
          <ol className="lf-ladder" data-no-gloss>
            {levels.map((l, k) => (
              <li key={l.id}>
                <button type="button" aria-current={k === i ? "step" : undefined} onClick={() => setI(k)}>
                  <span className="lf-rung" aria-hidden="true" style={{ "--k": k }} />
                  <b>{l.title}</b>
                  {l.scale && <small>{l.scale}</small>}
                </button>
              </li>
            ))}
          </ol>
          <div className="lf-level" key={lv.id}>
            <div className="lf-narrow">
              {lv.model && <Stage3D model={lv.model} parts={lv.hotspots} alt={`${lv.title}, as a 3D model`} />}
              {arr(lv.molecules).length > 0 && <Molecules list={lv.molecules} />}
              {arr(lv.genes).length > 0 && <Genes list={lv.genes} />}
            </div>
            <div>
              <h3 className="lf-h3">{lv.title}{lv.scale && <span className="lf-scale">{lv.scale}</span>}</h3>
              {lv.line && <p className="lf-lead"><Rich text={lv.line} /></p>}
              <Tiles ids={lv.cards} />
              <div className="lf-step">
                {i > 0 && <button type="button" onClick={() => setI(i - 1)}>Zoom out</button>}
                {i < levels.length - 1 && <button type="button" className="lf-go" onClick={() => setI(i + 1)}>Zoom in: {levels[i + 1].title}</button>}
              </div>
            </div>
          </div>
        </>
      )}
      <Tiles ids={rest(data, used)} />
      <Gaps data={data} />
    </Section>
  );
}

function Molecules({ list }) {
  const { food } = useLife();
  const [i, setI] = useState(0);
  const [there, setThere] = useState(null);
  const m = list[i] || list[0];
  const src = asset(food, `mol/${m.cid}.sdf`);
  const box = useRef(null);
  // a missing file can come back as the site's own page, so look at what arrived before drawing it
  useEffect(() => {
    let on = true; setThere(null);
    fetch(src).then(async (r) => r.ok && !(await r.text()).startsWith("<")).catch(() => false).then((ok) => { if (on) setThere(!!ok); });
    return () => { on = false; };
  }, [src]);
  return (
    <div ref={box} className="lf-mol">
      <div className="lf-chips" data-no-gloss>
        {list.map((x, k) => <button key={x.cid} type="button" aria-pressed={k === i} onClick={() => setI(k)}>{x.name}</button>)}
      </div>
      {there && <Suspense fallback={<p>Loading the 3D shape</p>}><Structure key={src} src={src} alt={`The ${m.name} molecule`} /></Suspense>}
      {there === false && <p className="lf-small">The 3D shape of this one is not ready.</p>}
      <CardButton id={m.card} />
      <p className="lf-small"><a href={`https://pubchem.ncbi.nlm.nih.gov/compound/${m.cid}`} target="_blank" rel="noreferrer">Shape from PubChem, the US open chemistry database (compound {m.cid})</a></p>
    </div>
  );
}

function Genes({ list }) {
  const { open, cards } = useLife();
  return (
    <ul className="lf-genes">
      {list.map((g) => (
        <li key={g.symbol}>
          <div className="lf-chrom" aria-hidden="true"><i /></div>
          <button type="button" disabled={!cards[g.card]} onClick={() => open(g.card)} aria-haspopup="dialog">
            <b>{g.symbol}</b>
            {g.chromosome && <small>chromosome {g.chromosome}</small>}
            {g.does && <span><Rich text={g.does} /></span>}
          </button>
          {g.ncbi && (
            <a href={/^\d+$/.test(g.ncbi) ? `https://www.ncbi.nlm.nih.gov/gene/${g.ncbi}` : `https://www.ncbi.nlm.nih.gov/nuccore/${g.ncbi}`} target="_blank" rel="noreferrer">
              Gene record at NCBI (US National Center for Biotechnology Information)
            </a>
          )}
        </li>
      ))}
    </ul>
  );
}
