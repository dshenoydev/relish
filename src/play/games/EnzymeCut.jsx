// Cut Here. Pick an enzyme card, tap the bond it cuts (or name the enzyme from a cut), then the pocket shows why.
// Peptides are slices of UniProt sequences and every cut position is computed from the enzyme's rule in
// src/digestion/data/game-enzymes.json, where each rule carries its sources and exceptions. No position is typed by hand.
import { useMemo, useRef, useState } from "react";
import { burstAt } from "../kit/fx";
import { sfx } from "../kit/sfx";
import Sources from "../kit/Sources";
import { LifeCtx } from "../../foods/life/data.js";
import { Sheets, useStack } from "../../foods/life/Sheet.jsx";
import { Rich } from "../../foods/life/Text.jsx";
import "../../foods/life/life.css";
import DATA from "../../digestion/data/game-enzymes.json";
import "./EnzymeCut.css";

const { residues: AA, enzymes: LIST, enzymeNames, peptides, others, cards, sources, terms } = DATA;
const ENZ = Object.fromEntries(LIST.map((e) => [e.id, e]));
const enzName = (id) => ENZ[id]?.name || enzymeNames[id];
const shuffle = (a) => a.map((x) => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map((p) => p[1]);

/** bond i sits between residue i-1 and residue i (0-based). Returns { i: "cut" | "maybe" } */
export function sites(enzyme, seq) {
  const r = enzyme.rule, n = seq.length, out = {};
  if (r.after) for (let i = 1; i < n; i++) if (r.after.includes(seq[i - 1])) out[i] = r.maybeBeforeP && seq[i] === "P" ? "maybe" : "cut";
  if (r.between) for (let i = 1; i < n; i++) if (r.between.includes(seq[i - 1]) && r.between.includes(seq[i])) out[i] = "cut";
  if (r.cEnd) { const hit = r.set.includes(seq[n - 1]); if (r.cEnd === "only" ? hit : !hit) out[n - 1] = "cut"; }
  if (r.nEnd) out[1] = "cut";
  if (r.dipeptide && seq[1] === r.dipeptide && seq[2] !== r.dipeptide) out[2] = "cut";
  return out;
}
const sure = (e, seq) => Object.entries(sites(e, seq)).filter(([, v]) => v === "cut").map(([k]) => Number(k));

// three cut rounds, one "name the enzyme" round, two other foods
function deal() {
  const used = new Set();
  const peps = shuffle(peptides);
  const cut = (pep) => {
    const able = shuffle(LIST.filter((e) => sure(e, pep.seq).length));
    const hand = [...able.filter((e) => !used.has(e.id)), ...able.filter((e) => used.has(e.id))].slice(0, 3);
    hand.forEach((e) => used.add(e.id));
    return { kind: "cut", pep, hand: hand.map((e) => e.id) };
  };
  const name = (pep) => {
    const e = shuffle(LIST.filter((x) => sure(x, pep.seq).length))[0];
    const at = shuffle(sure(e, pep.seq))[0];
    const wrong = shuffle(LIST.filter((x) => !sites(x, pep.seq)[at])).slice(0, 3);
    return { kind: "name", pep, at, answer: e.id, hand: shuffle([e, ...wrong]).map((x) => x.id) };
  };
  const [a, b] = shuffle(others).map((o) => ({ kind: "other", o, hand: o.mode === "name" ? shuffle(o.options) : [] }));
  return [cut(peps[0]), cut(peps[1]), a, name(peps[2]), b, cut(peps[3])];
}

function Pocket({ enzyme, letter }) {
  const charge = "KR".includes(letter) ? "+" : "DE".includes(letter) ? "−" : "";
  return (
    <figure className={`ec-pocket is-${enzyme.pocket}`}>
      <svg viewBox="0 0 200 150" role="img" aria-label={`Sketch: ${AA[letter]} settling into the pocket of ${enzyme.name}`}>
        <path className="ec-enz" d="M6 40 H62 C62 96 70 134 100 134 C130 134 138 96 138 40 H194 V146 H6 Z" />
        <path className="ec-chain" d="M10 30 H190" />
        <g className="ec-drop">
          <path className="ec-stalk" d="M100 30 V84" />
          <circle className="ec-res" cx="100" cy="92" r="19" />
          <text x="100" y="98" textAnchor="middle">{letter}{charge && <tspan dy="-7">{charge}</tspan>}</text>
        </g>
        {enzyme.pocket === "acid" && <g className="ec-neg"><circle cx="100" cy="123" r="9" /><text x="100" y="128" textAnchor="middle">−</text></g>}
        {enzyme.pocket === "greasy" && <g className="ec-oil">{[[74, 66], [126, 66], [76, 96], [124, 96], [86, 120], [114, 120]].map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r="4" />)}</g>}
      </svg>
      <figcaption>{AA[letter]} at the enzyme. A sketch, not a measured shape.</figcaption>
    </figure>
  );
}

function Ribbon({ seq, onBond, marks, picked, done, pep }) {
  return (
    <div className="ec-ribbon" role="group" aria-label={`Peptide, left end to right end: ${[...seq].map((c) => AA[c]).join(", ")}`}>
      {[...seq].map((c, i) => (
        <span key={i} className="ec-unit">
          {i > 0 && (
            <button type="button" className={`ec-bond${marks[i] ? ` is-${marks[i]}` : ""}${picked === i ? " is-picked" : ""}`} disabled={done || !onBond}
              onClick={(ev) => onBond(i, ev.currentTarget)} aria-label={`Bond between ${AA[seq[i - 1]]} ${pep.from + i - 1} and ${AA[c]} ${pep.from + i}${marks[i] === "cut" ? ", cut" : marks[i] === "maybe" ? ", sometimes cut" : ""}`}>
              <i aria-hidden="true">{marks[i] ? "✂" : ""}</i>
            </button>
          )}
          <abbr className={`ec-aa${"KR".includes(c) ? " is-plus" : "DE".includes(c) ? " is-minus" : ""}`} title={AA[c]}>{c}</abbr>
        </span>
      ))}
    </div>
  );
}

export default function EnzymeCut({ onFinish }) {
  const [rounds] = useState(deal);
  const [n, setN] = useState(0);
  const [card, setCard] = useState(null);
  const [answer, setAnswer] = useState(null); // { ok, at?, choice?, maybe? }
  const [score, setScore] = useState(0);
  const [over, setOver] = useState(false);
  const log = useRef([]);
  const top = useRef(null);
  const { stack, open, back, home } = useStack();
  const ctx = useMemo(() => ({ cards, sources, terms, open }), [open]);
  const R = rounds[n];

  const settle = (a, el, learned) => {
    setAnswer(a);
    if (a.ok) { setScore((s) => s + 1); sfx.good(); if (el) burstAt(el, { n: 12 }); } else sfx.bad();
    if (learned) log.current.push(learned);
  };
  const tapPeptide = (i, el) => {
    const e = ENZ[card], state = sites(e, R.pep.seq)[i], s = R.pep.seq;
    sfx.chop();
    settle({ ok: !!state, at: i, maybe: state === "maybe" }, el,
      `${e.name} ${e.short}. In ${R.pep.food}, ${state ? "it can cut" : "it does not cut"} between ${AA[s[i - 1]]} and ${AA[s[i]]}.`);
  };
  const pickName = (id, el) => {
    const s = R.pep.seq;
    settle({ ok: id === R.answer, choice: id }, el, `The cut between ${AA[s[R.at - 1]]} and ${AA[s[R.at]]} fits ${enzName(R.answer)}, which ${ENZ[R.answer].short}.`);
  };
  const pickOther = (choice, el) => {
    const o = R.o;
    const ok = o.mode === "name" ? choice === o.enzyme : o.sites[choice] === "cut";
    settle({ ok, choice }, el, `${o.title}: ${o.why.split(". ")[0]}.`);
  };
  const next = () => {
    if (n + 1 >= rounds.length) {
      if (over) return;
      setOver(true);
      onFinish({ score, shiny: score >= 5, learned: [...new Set(log.current)].slice(-3) });
      return;
    }
    setN(n + 1); setCard(null); setAnswer(null);
    setTimeout(() => top.current?.focus(), 30);
  };

  // which enzyme the reveal is about, and which residue sits at its pocket
  const shown = R.kind === "cut" ? card : R.kind === "name" ? R.answer : R.o.enzyme;
  const enzyme = ENZ[shown];
  const bondAt = R.kind === "cut" ? answer?.at : R.at;
  const allSites = answer && R.kind !== "other" ? sites(enzyme, R.pep.seq) : {};
  const fit = answer && R.kind !== "other" ? (allSites[bondAt] ? bondAt : Number(Object.keys(allSites).find((k) => allSites[k] === "cut"))) : null;
  const letter = fit == null ? null : enzyme.rule.cEnd ? R.pep.seq[fit] : enzyme.rule.dipeptide ? R.pep.seq[1] : R.pep.seq[fit - 1];

  const used = useMemo(() => {
    const ids = rounds.flatMap((r) => (r.kind === "other" ? [...r.o.src] : [...r.pep.src, ...(r.kind === "name" ? [r.answer] : r.hand).flatMap((e) => ENZ[e].src)]));
    return [...new Set(ids)].map((id) => sources[id]).filter(Boolean).map((s) => ({ label: s.label, url: s.href, quotes: s.quote ? [s.quote] : [] }));
  }, [rounds]);

  return (
    <LifeCtx.Provider value={ctx}>
      <section className="pk-game pk-g-enzyme-cut" aria-label="Cut Here">
        <div className="pk-hud">
          <span className="pk-chip">Round <b>{n + 1}/{rounds.length}</b></span>
          <span className="pk-chip">Right first try <b>{score}</b></span>
        </div>

        <div className="ec-board" key={n} ref={top} tabIndex={-1}>
          {R.kind !== "other" && (
            <p className="ec-from">
              A piece of {R.pep.food}: positions {R.pep.from} to {R.pep.from + R.pep.seq.length - 1}. {R.pep.note}
            </p>
          )}
          {R.kind === "cut" && (
            <>
              <h3 className="ec-ask">{card ? "Now tap the bond it cuts." : "Pick an enzyme card."}</h3>
              <div className="ec-hand" role="group" aria-label="Enzyme cards">
                {R.hand.map((id) => (
                  <button key={id} type="button" className="pk-tile ec-card" aria-pressed={card === id} disabled={!!answer} onClick={() => { setCard(id); sfx.tap(); }}>{ENZ[id].name}</button>
                ))}
              </div>
              <Ribbon seq={R.pep.seq} pep={R.pep} onBond={card ? tapPeptide : null} done={!!answer} picked={answer?.at} marks={allSites} />
            </>
          )}
          {R.kind === "name" && (
            <>
              <h3 className="ec-ask">Who made this cut?</h3>
              <Ribbon seq={R.pep.seq} pep={R.pep} done marks={answer ? allSites : { [R.at]: "cut" }} picked={R.at} />
              <div className="ec-hand" role="group" aria-label="Enzyme choices">
                {R.hand.map((id) => (
                  <button key={id} type="button" className={`pk-tile ec-card${answer && id === R.answer ? " is-right" : ""}${answer?.choice === id && !answer.ok ? " is-wrong" : ""}`} disabled={!!answer} onClick={(ev) => pickName(id, ev.currentTarget)}>{ENZ[id].name}</button>
                ))}
              </div>
            </>
          )}
          {R.kind === "other" && (
            <>
              <p className="ec-from">{R.o.title} (think {R.o.food}).</p>
              <h3 className="ec-ask">{R.o.mode === "name" ? "Which enzyme cuts this link?" : R.o.ask}</h3>
              <div className={`ec-chainrow${R.o.id === "fat" ? " is-fat" : ""}`}>
                {R.o.id === "fat" ? (
                  <>
                    <span className="ec-sugar">glycerol</span>
                    {R.o.bonds.map((b, i) => (
                      <button key={b} type="button" className={`ec-link${answer && R.o.sites[i] ? " is-cut" : ""}${answer?.choice === i ? " is-picked" : ""}`} disabled={!!answer} onClick={(ev) => pickOther(i, ev.currentTarget)}>
                        {b} <small>+ fatty acid tail</small>
                      </button>
                    ))}
                  </>
                ) : R.o.units.map((u, i) => (
                  <span key={i} className="ec-unit">
                    {i > 0 && (
                      <button type="button" className={`ec-link${answer && R.o.sites[i - 1] ? " is-cut" : ""}${answer?.choice === i - 1 ? " is-picked" : ""}`} disabled={!!answer || R.o.mode === "name"}
                        aria-label={`Link ${i}: ${R.o.bonds[i - 1]}`} onClick={(ev) => pickOther(i - 1, ev.currentTarget)}>{R.o.bonds[i - 1]}</button>
                    )}
                    <span className="ec-sugar">{u}</span>
                  </span>
                ))}
              </div>
              {R.o.mode === "name" && (
                <div className="ec-hand" role="group" aria-label="Enzyme choices">
                  {R.hand.map((id) => (
                    <button key={id} type="button" className={`pk-tile ec-card${answer && id === R.o.enzyme ? " is-right" : ""}${answer?.choice === id && !answer.ok ? " is-wrong" : ""}`} disabled={!!answer} onClick={(ev) => pickOther(id, ev.currentTarget)}>{enzName(id)}</button>
                  ))}
                </div>
              )}
            </>
          )}

          {answer && (
            <div className="ec-why" role="status">
              <p className="ec-verdict" data-ok={answer.ok}>
                {answer.maybe ? "Sometimes, yes." : answer.ok ? "That's the one." : R.kind === "cut" ? `Not there. ${enzyme.name} ${enzyme.short}.` : `Not that one. It is ${enzName(shown)}.`}
              </p>
              {answer.maybe && <p>A proline comes next. The old rule says no cut there; larger measurements say it often happens.</p>}
              {R.kind === "cut" && !Object.values(allSites).includes("maybe") ? null : R.kind !== "other" && <p className="ec-key">Scissors mark every place in this piece where the rule fits; dashed means sometimes.</p>}
              {letter && <Pocket enzyme={enzyme} letter={letter} />}
              <p><Rich text={R.kind === "other" ? R.o.why : enzyme.pocketText} /></p>
              <div className="ec-row">
                <button type="button" className="pk-tile ec-open" onClick={() => open(shown)}>Open the {enzName(shown)} card</button>
                {!over && <button type="button" className="pk-btn" onClick={next}>{n + 1 >= rounds.length ? "Finish" : "Next"}</button>}
              </div>
            </div>
          )}
        </div>

        <Sources items={used} intro="Enzyme preferences are what each usually does; real digestion has exceptions and many enzymes working at once." />
        <Sheets stack={stack} back={back} home={home} />
      </section>
    </LifeCtx.Provider>
  );
}
