// One liver cell with three human proteins. A map, not a movie: it shows where each protein is found, from published records.
// Route: /cell/liver (the lead wires it in src/App.jsx). Every fact comes from src/cellmap/facts.js.
import { useState } from "react";
import { W } from "../ui/world.jsx";
import { FACTS, PARTS } from "./facts.js";
import "./LiverCell.css";

const VERDICT_WORDS = {
  CONFIRMED: "Confirmed (the source says it)",
  PARTLY: "Partly confirmed (only the wording shown is supported)",
};
const READ_WORDS = {
  API: "API (read from the database's own record)",
  ABSTRACT: "ABSTRACT (only the paper's short summary was read)",
};
// Each part of the drawing opens one card. The card id is the part key.
const CARD_ID = (part) => `cm-card-${part}`;
const PART_ORDER = ["membrane", "cytoplasm", "granules"];

function FactRow({ fact }) {
  return (
    <li className="cm-fact">
      <p className="cm-fact-text"><strong>{fact.label}:</strong> {fact.text}</p>
      <p className="cm-meta">
        {VERDICT_WORDS[fact.verdict]}. Source: <a href={fact.sourceUrl} target="_blank" rel="noopener noreferrer">{fact.sourceName}</a>. Read by: {READ_WORDS[fact.readMethod]}.
      </p>
    </li>
  );
}

function PartCard({ part, open, onToggle }) {
  const meta = PARTS[part];
  const facts = FACTS.filter((f) => f.part === part);
  return (
    <details id={CARD_ID(part)} className="cm-card" open={open}
      onToggle={(e) => onToggle(part, e.currentTarget.open)}>
      <summary className="cm-card-sum">{meta.protein} ({meta.label.toLowerCase()})</summary>
      <div className="cm-card-body">
        <ul className="cm-facts">
          {facts.map((f) => <FactRow key={f.id} fact={f} />)}
        </ul>
        <p className="cm-left-out">Left out of this drawing: speed, amounts, and anything about your own genes.</p>
      </div>
    </details>
  );
}

// A part of the drawing: keyboard-reachable, opens its card on click, Enter or Space.
function Part({ part, label, onOpen, children, aria }) {
  const go = (e) => {
    if (e.type === "click" || e.key === "Enter" || e.key === " ") {
      if (e.key === " ") e.preventDefault();
      onOpen(part);
    }
  };
  return (
    <g className="cm-part" role="button" tabIndex={0} aria-controls={CARD_ID(part)} aria-label={aria}
      onClick={go} onKeyDown={go}>
      {children}
    </g>
  );
}

export default function LiverCell() {
  const [openId, setOpenId] = useState(null);
  const onOpen = (part) => {
    setOpenId(part);
    const el = document.getElementById(CARD_ID(part));
    if (el) el.scrollIntoView({ block: "nearest" });
  };
  const onToggle = (part, isOpen) => {
    setOpenId((prev) => (isOpen ? part : prev === part ? null : prev));
  };

  return (
    <main className="cm-page">
      <h1 className="cm-h1"><W real="One liver cell: where three proteins sit" cozy="One liver cell: where three proteins sit" /></h1>
      <p className="cm-intro">This drawing is a map, not a movie. It shows where each protein is found in the cell, from published records. It is not to scale and does not show speed or amounts.</p>

      <figure className="cm-figure">
        <svg className="cm-svg" viewBox="0 0 320 240" role="group" aria-labelledby="cm-svg-title">
          <title id="cm-svg-title">One liver cell. Three parts can be tapped: membrane, cytoplasm, glycogen granules.</title>
          {/* the cell body: not a tap target */}
          <ellipse className="cm-cell" cx="160" cy="120" rx="148" ry="110" />
          {/* cytoplasm: the inside of the cell, tap target behind the other parts */}
          <Part part="cytoplasm" onOpen={onOpen} aria={`${PARTS.cytoplasm.label}: ${PARTS.cytoplasm.protein}, open card`}>
            <ellipse className="cm-hit cm-vis-cyto" cx="160" cy="120" rx="130" ry="94" />
          </Part>
          <ellipse className="cm-nucleus" cx="96" cy="112" r="36" aria-hidden="true" />
          <text className="cm-label" x="160" y="222" textAnchor="middle">Cytoplasm: GCK</text>
          {/* glycogen granules: generic shapes, not a measured position */}
          <Part part="granules" onOpen={onOpen} aria={`${PARTS.granules.label}, open card`}>
            <g>
              <circle className="cm-hit" cx="222" cy="84" r="22" />
              <circle className="cm-vis cm-vis-gran" cx="222" cy="84" r="13" />
            </g>
            <g>
              <circle className="cm-hit" cx="246" cy="126" r="22" />
              <circle className="cm-vis cm-vis-gran" cx="246" cy="126" r="13" />
            </g>
            <g>
              <circle className="cm-hit" cx="214" cy="150" r="22" />
              <circle className="cm-vis cm-vis-gran" cx="214" cy="150" r="13" />
            </g>
          </Part>
          <text className="cm-label" x="236" y="62" textAnchor="middle">Glycogen granules</text>
          {/* membrane: a wide invisible stroke makes the tap target large */}
          <Part part="membrane" onOpen={onOpen} aria={`${PARTS.membrane.label}: ${PARTS.membrane.protein}, open card`}>
            <ellipse className="cm-hit-edge" cx="160" cy="120" rx="148" ry="110" />
            <ellipse className="cm-vis cm-vis-mem" cx="160" cy="120" rx="148" ry="110" />
          </Part>
          <text className="cm-label" x="96" y="46" textAnchor="middle">Membrane: GLUT2</text>
        </svg>
        <figcaption className="cm-caption">Illustrated, not to scale</figcaption>
      </figure>

      <p className="cm-hint">Tap a part of the drawing, or its name below, to see its facts and sources.</p>

      <div className="cm-cards">
        {PART_ORDER.map((part) => (
          <PartCard key={part} part={part} open={openId === part} onToggle={onToggle} />
        ))}
      </div>

      <section className="cm-words" aria-labelledby="cm-words-h">
        <h2 id="cm-words-h" className="cm-h2">Words on this page</h2>
        <dl className="cm-gloss">
          <dt>Gene symbol</dt><dd>The short official name of a gene. A protein is named after its gene.</dd>
          <dt>Cytosol, cytoplasm</dt><dd>The watery inside of the cell, outside the nucleus.</dd>
          <dt>Plasma membrane</dt><dd>The thin outer skin of the cell.</dd>
          <dt>Glycogen</dt><dd>The stored sugar chain that the liver keeps for later use.</dd>
          <dt>Hepatorenal</dt><dd>Of the liver and the kidney together.</dd>
          <dt>Hypoglycemia</dt><dd>Low blood sugar.</dd>
          <dt>GSD</dt><dd>Glycogen storage disease: a family of inherited conditions where storing or using glycogen goes wrong.</dd>
          <dt>FBS</dt><dd>Fanconi-Bickel syndrome, the name of the condition in the PubMed abstract.</dd>
          <dt>aa</dt><dd>Amino acids: the small units a protein chain is built from.</dd>
          <dt>API</dt><dd>Application programming interface: a database's own machine-readable record.</dd>
          <dt>ABSTRACT</dt><dd>Only the short summary of a paper was read, not the full paper.</dd>
          <dt>HPA</dt><dd>The Human Protein Atlas, a public database of where proteins are found in human tissue.</dd>
          <dt>UniProt</dt><dd>A public database of protein facts, with a record for each protein.</dd>
          <dt>PubMed</dt><dd>A public index of biomedical papers, with their summaries.</dd>
        </dl>
      </section>
    </main>
  );
}
