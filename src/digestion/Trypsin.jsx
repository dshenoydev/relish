// Trypsin, the worked example: the sentence checked, what it cuts, how it is switched on, its shape, its chemistry.
import { useState } from "react";
import { Rich } from "../foods/life/Text.jsx";
import { Cites } from "../foods/life/Sources.jsx";
import { Section, Tiles, Gaps } from "../foods/life/bits.jsx";
import { arr, list, text } from "./data.js";
import { Items, Name } from "./bits.jsx";
import { PeptideCut, Cascade, Mechanism, FRAME_LINES } from "./Diagrams.jsx";
import StructureViewer from "./StructureViewer.jsx";

const KEYS = [/bind/i, /attack/i, /tetra/i, /acyl/i, /water|hydroly/i, /releas/i];

/** which drawing goes with a step: by its id or title, else by its place */
function frameOf(step, i) {
  const hit = KEYS.findIndex((re) => re.test(step?.id || "") || re.test(step?.title || ""));
  return hit >= 0 ? hit : Math.min(i, FRAME_LINES.length - 1);
}

export default function Trypsin({ n, data }) {
  const steps = arr(data.steps), structures = arr(data.structures), family = arr(data.family);
  const [at, setAt] = useState(0);
  const [which, setWhich] = useState(0);
  const step = steps[at];
  const a = data.claim;
  return (
    <Section id="trypsin" n={n} title={data.title || "Trypsin, up close"} line={data.line} data={data}>
      {a?.said && (
        <div className="lf-panel dg-check">
          <blockquote>“{a.said}”</blockquote>
          <div className="dg-checks">
            {arr(a.right).length > 0 && <div className="is-right"><h3>Right</h3><Items items={a.right} /></div>}
            {arr(a.fix).length > 0 && <div className="is-fix"><h3>Sharpen</h3><Items items={a.fix} /></div>}
          </div>
          {a.line && <p className="dg-verdict"><Rich text={a.line} /> <Cites ids={list(a.src)} /></p>}
        </div>
      )}
      <h3 className="lf-h3">What it cuts</h3>
      <PeptideCut enzyme="trypsin" />
      <h3 className="lf-h3">How it is switched on</h3>
      <Cascade />
      {structures.length > 0 && (
        <>
          <h3 className="lf-h3">Its shape</h3>
          {structures.length > 1 && (
            <div className="lf-chips" role="group" aria-label="Structure">
              {structures.map((s, i) => <button key={s.id || i} type="button" aria-pressed={which === i} onClick={() => setWhich(i)}>{s.title || s.pdb}</button>)}
            </div>
          )}
          <StructureViewer key={which} structure={structures[which]} />
        </>
      )}
      {step && (
        <>
          <h3 className="lf-h3">The cut, step by step</h3>
          <div className="lf-chips dg-stepchips" role="group" aria-label="Step">
            {steps.map((s, i) => <button key={s.id || i} type="button" aria-pressed={at === i} aria-label={`Step ${i + 1}: ${s.title}`} onClick={() => setAt(i)}>{i + 1}</button>)}
          </div>
          <div className="lf-two">
            <Mechanism step={frameOf(step, at)} />
            <div className="lf-panel">
              <h4>{at + 1}. {step.title}</h4>
              <p className="dg-verdict"><Rich text={step.line} /></p>
              {step.detail && <p><Rich text={text(step.detail)} /> <Cites ids={list(step.src)} /></p>}
              <div className="lf-step">
                <button type="button" onClick={() => setAt(at - 1)} disabled={!at}>Back</button>
                <button type="button" className="lf-go" onClick={() => setAt((at + 1) % steps.length)}>{at === steps.length - 1 ? "Start over" : "Next step"}</button>
              </div>
            </div>
          </div>
        </>
      )}
      {family.length > 0 && (
        <details className="lf-drop">
          <summary>Its relatives</summary>
          <ul className="dg-actors">
            {family.map((f, i) => <li key={i}><Name id={f.card || f.id}>{f.name}</Name><span><Rich text={f.relation} /> <Cites ids={list(f.src)} /></span></li>)}
          </ul>
        </details>
      )}
      <Tiles ids={arr(data.cards).map((c) => c.id)} title="Cards" />
      <Gaps data={data} />
    </Section>
  );
}
