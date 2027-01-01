// Myth Busters (detective). Six case files drawn from the atlas myth table (src/atlas/data/myths.json): the claim, and
// clues you may open (where it started, when, how strong the evidence is). You make a call; the case file then shows
// the table's own verdict, what the evidence says, the kernel of truth, and every reference with its link.
// Only myths with no stated harm and no medical or pregnancy advice are dealt (see POOL); nothing is reworded.
// Ungraded: a call that differs from the evidence just opens the evidence.
import { useMemo, useRef, useState } from "react";
import { useReducedMotion } from "../../story/motion";
import { burstAt } from "../kit/fx";
import { sfx } from "../kit/sfx";
import SourceButton from "../../sources/SourceButton.jsx";
import { W } from "../../ui/world.jsx";
import Sources, { fromRef, photoCredits } from "../kit/Sources";
import MYTHS from "../data/atlas-myths.json";
import "./MythBusters.css";

const REF = Object.fromEntries(MYTHS.refs.map((r) => [r.id, r]));
// everyday kitchen beliefs; dangerous / risky-for-some / money harms and medical or pregnancy claims are left out
const IDS = ["spinach-iron-decimal", "carrots-night-vision", "apple-a-day", "chicken-soup-cold", "water-with-meals", "msg-headache",
  "eight-glasses", "coffee-dehydrates", "microwave-kills-nutrients", "frozen-worse-than-fresh", "raw-always-better", "milk-mucus",
  "chew-32-times", "spicy-food-ulcers", "vegetarian-protein", "soaked-almonds", "shatapawali", "honey-cough-kids", "juice-equals-fruit",
  "copper-pot-water", "haldi-doodh-cold", "milk-fish-vitiligo", "fibre-only-constipation", "protein-30g-limit", "sugar-hyper-kids", "honey-healthier-sugar"];
const POOL = MYTHS.myths.filter((m) => IDS.includes(m.id) && (m.harm === "none" || m.harm === "displaces-food"));
const CAT = Object.fromEntries(MYTHS.categories.map((c) => [c.id, c.label]));
const CALLS = [
  { id: "holds", label: "Holds up", cozy: "True!", verdicts: ["mostly-true"] },
  { id: "partly", label: "Partly true", cozy: "Kind of", verdicts: ["partly-true"] },
  { id: "false", label: "Doesn't hold up", cozy: "Nope", verdicts: ["mostly-false", "busted"] },
  { id: "open", label: "Not settled", cozy: "Who knows?", verdicts: ["unsettled"] },
];
const VERDICT = { "mostly-true": "Mostly true", "partly-true": "Partly true", "mostly-false": "Mostly false", busted: "Busted", unsettled: "Unsettled" };
const callFor = (v) => CALLS.find((c) => c.verdicts.includes(v));

function shuffle(a) { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; }
// six cases, at least two that are not plain "doesn't hold up", so the call is a real choice
function deal() {
  for (let k = 0; k < 50; k++) {
    const d = shuffle(POOL).slice(0, 6);
    if (d.filter((m) => callFor(m.verdict).id !== "false").length >= 2) return d;
  }
  return shuffle(POOL).slice(0, 6);
}

export default function MythBusters({ onFinish }) {
  const reduced = useReducedMotion();
  const [cases] = useState(deal);
  const [n, setN] = useState(0);
  const [clues, setClues] = useState({});
  const [call, setCall] = useState(null);
  const [log, setLog] = useState([]); // { id, call, match }
  const fileRef = useRef(null);
  const done = useRef(false);
  const m = cases[n];
  const truth = callFor(m.verdict);

  const make = (c) => {
    if (call) return;
    const match = c.id === truth.id;
    setCall(c.id);
    setLog((l) => [...l, { id: m.id, call: c.id, match }]);
    match ? sfx.good() : sfx.tap();
    if (match && !reduced && fileRef.current) burstAt(fileRef.current, { n: 14, colors: ["#e9c84d", "#86a24c", "#fff3c4"] });
  };
  const next = () => {
    if (n + 1 >= cases.length) {
      if (done.current) return;
      done.current = true;
      const hits = log.filter((x) => x.match).length;
      const learned = cases.slice(0, 3).map((c) => `“${c.claim}” ${VERDICT[c.verdict]}: ${c.kernel || c.truth}`);
      onFinish({ score: hits, shiny: hits >= 4, learned });
      return;
    }
    setN(n + 1); setCall(null); setClues({});
    setTimeout(() => fileRef.current?.focus(), 30);
  };
  const open = (k) => { setClues((c) => ({ ...c, [k]: true })); sfx.tap(); };

  const refs = useMemo(() => [...new Set(cases.flatMap((c) => c.refs))].map((id) => fromRef(REF[id])), [cases]);
  const hits = log.filter((x) => x.match).length;

  return (
    <section className="pk-game pk-g-myth-busters" aria-label="Myth Busters">
      <div className="pk-hud">
        <span className="pk-chip">Case <b>{n + 1}/{cases.length}</b></span>
        <span className="pk-chip"><W real="Matched the evidence" cozy="Nailed it" /> <b>{hits}</b></span>
      </div>

      <article ref={fileRef} tabIndex={-1} className={`mb-file${call ? " is-open" : ""}`} aria-labelledby="mb-claim">
        <header className="mb-head">
          <span className="mb-no">Case file {String(n + 1).padStart(2, "0")}</span>
          <span className="mb-cat">{CAT[m.category]}</span>
        </header>
        <p className="mb-label"><W real="The claim" cozy="They say…" /></p>
        <h3 id="mb-claim" className="mb-claim">“{m.claim}”</h3>

        <div className="mb-clues">
          {[["origin", "Where it started", m.origin], ["era", "When", m.era], ["evidence", "Strength of the evidence", m.evidence && `${m.evidence[0].toUpperCase()}${m.evidence.slice(1)}`]]
            .filter(([, , v]) => v)
            .map(([k, label, v]) => (
              <div key={k} className={`mb-clue${clues[k] || call ? " is-open" : ""}`}>
                {clues[k] || call
                  ? <><b>{label}</b><span>{v}</span></>
                  : <button type="button" className="pk-tile mb-clue-btn" onClick={() => open(k)}><W real={`Open clue: ${label.toLowerCase()}`} cozy={`🔍 ${label}`} /></button>}
              </div>
            ))}
        </div>

        {!call ? (
          <div className="mb-calls" role="group" aria-label="Your call">
            {CALLS.map((c) => (
              <button key={c.id} type="button" className="pk-tile mb-call" onClick={() => make(c)}><W real={c.label} cozy={c.cozy} /></button>
            ))}
          </div>
        ) : (
          <div className="mb-verdict" role="status">
            <p className="mb-stamp" data-v={truth.id}>{VERDICT[m.verdict]}</p>
            <p className="mb-you">
              {call === truth.id
                ? <W real="Your call matches the evidence." cozy="You called it!" />
                : <>You said “{CALLS.find((c) => c.id === call).label}”. <W real="The evidence says otherwise:" cozy="Here's what the studies found:" /></>}
            </p>
            <p className="mb-truth">{m.truth}</p>
            {m.kernel && <p className="mb-kernel"><b>The useful part:</b> {m.kernel}</p>}
            <ul className="mb-refs">{m.refs.map((id) => REF[id] && <li key={id}><SourceButton className="src-link" src={{ url: REF[id].url, title: REF[id].title }}>{REF[id].title}</SourceButton> <small>{REF[id].publisher}{REF[id].year ? `, ${REF[id].year}` : ""}</small></li>)}</ul>
            <button type="button" className="pk-btn" onClick={next}>{n + 1 >= cases.length ? "Close the last case" : "Next case"}</button>
          </div>
        )}
      </article>

      <Sources items={[
        { label: "Relish atlas myth table (src/atlas/data/myths.json): claims, verdicts and evidence summaries", url: "/atlas" },
        ...refs,
        ...photoCredits(["Boiled egg"]),
      ]} intro="Verdict labels are the myth table's own. “Doesn't hold up” covers its “mostly false” and “busted”." />
    </section>
  );
}
