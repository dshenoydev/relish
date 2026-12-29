// Name That Microbe. Each round shows the clues for one real microbe, hardest first, one at a time. Fewer clues used
// means more points. Once you answer, the microbe's card opens in place with its evidence and how strong that evidence is.
// Data: src/digestion/data/microbes.json (schema in D:/scratch/relish-digestion/CONTRACT.md). Nothing here is typed by hand.
import { useMemo, useState } from "react";
import { AMOUNTS } from "../../insights/nourish.js";
import { burstAt } from "../kit/fx";
import { sfx } from "../kit/sfx";
import Sources from "../kit/Sources";
import { LifeCtx } from "../../foods/life/data.js";
import { Sheets, useStack } from "../../foods/life/Sheet.jsx";
import { Rich } from "../../foods/life/Text.jsx";
import "../../foods/life/life.css";
import MICRO from "../../digestion/data/microbes.json";
import GAME from "../../digestion/data/game-enzymes.json";
import "./NameThatMicrobe.css";

const ALL = MICRO.microbes || [];
const PRODUCTS = Object.fromEntries((MICRO.products || []).map((p) => [p.id, p]));
const LEVEL_NAME = { 1: "Well known", 2: "Less known", 3: "Obscure" };
const LEVELS = [1, 1, 2, 2, 3, 3];          // six rounds, famous first
const CLUE_CAP = 5;                         // the five written clues, hardest first
const shuffle = (a) => a.map((x) => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map((p) => p[1]);
const list = (v) => (Array.isArray(v) && v.length ? v.join(", ") : typeof v === "string" && v ? v : "not stated");
export const pointsFor = (used) => Math.max(1, 6 - used);   // 1 clue = 5 points, 5 clues = 1 point
const ROUNDS_MAX_POINTS = LEVELS.length * pointsFor(1);     // 6 rounds x 5 = 30 points, the most a run can score
const ARCADE_CEILING = Number(AMOUNTS.arcade) || 5;         // the arcade's nourishment amount (nourish-amounts.json "arcade")
/** nourishment for one whole run: scales with the points, so fewer clues per round gives more; at least 1 for finishing */
export const nourishFor = (score) => Math.max(1, Math.round((ARCADE_CEILING * score) / ROUNDS_MAX_POINTS));

/** the card id the sheet opens for a microbe (its own `card` field when the data gives one) */
const cardId = (m) => m.card || `microbe-${m.id}`;

/** the card a microbe opens to: what it is, what it does, how strong the evidence is */
function cardOf(m) {
  const status = m.status || "established";
  const facts = [
    { k: "Phylum", v: list(m.phylum) },
    { k: "Shape and Gram stain", v: `${list(m.shape)}; Gram ${list(m.gram)}` },
    { k: "Eats", v: list(m.eats) },
    { k: "Enzyme families it carries", v: list(m.enzymes) },
    { k: "Makes", v: list(m.makes) },
    { k: "Where in the gut", v: list(m.where) },
    { k: "Carried by", v: list(m.animals) },
    { k: "Evidence (how it was tested)", v: list(m.evidence) },
    { k: "Status", v: status === "not-found" ? `Not found by ${list(m.searched)}` : status === "open" ? "Actively unknown" : "Established" },
  ];
  return {
    id: cardId(m), section: "anatomy", title: m.name, line: `Level ${m.level}: ${LEVEL_NAME[m.level] || ""}. Evidence: ${list(m.evidence)}.`,
    more: [m.note || "Real species, named as in the microbe card. Its clues are on the round; this card is the evidence behind them."],
    facts, links: (Array.isArray(m.makes) ? m.makes : []).map((x) => x).filter((x) => PRODUCTS[x]),
  };
}
const CARDS = Object.fromEntries(ALL.map((m) => [cardId(m), cardOf(m)]));
for (const p of Object.values(PRODUCTS)) if (!CARDS[p.id]) CARDS[p.id] = { id: p.id, section: "anatomy", title: p.name || p.id, line: p.what || "", more: [], facts: [] };

/** three rounds of easy microbes, two middle, one obscure: each round four names to choose from */
function deal() {
  const used = new Set();
  return LEVELS.map((lv) => {
    const pick = shuffle(ALL.filter((m) => m.level === lv && !used.has(m.id)))[0] || shuffle(ALL.filter((m) => !used.has(m.id)))[0];
    if (!pick) return null;
    used.add(pick.id);
    const same = shuffle(ALL.filter((m) => m.id !== pick.id && m.level === lv));
    const other = shuffle(ALL.filter((m) => m.id !== pick.id && m.level !== lv));
    return { m: pick, choices: shuffle([pick, ...[...same, ...other].slice(0, 3)]) };
  }).filter(Boolean);
}

/** the clues in order: the written ones, hardest first, then the micrograph if the licence allowed one */
function ladderOf(m) {
  const clues = (Array.isArray(m.clues) ? m.clues : []).slice(0, CLUE_CAP).map((text) => ({ kind: "clue", text }));
  return m.image?.file ? [...clues, { kind: "picture" }] : clues;
}

function Clue({ step, n, total }) {
  if (step.kind === "picture") {
    return (
      <figure className="nm-picture">
        <img src={step.file} alt="" loading="lazy" />
        <figcaption>Clue {n} of {total}: the micrograph. Picture: {step.credit || "credit in the card"}{step.licence ? `, ${step.licence}` : ""}.</figcaption>
      </figure>
    );
  }
  return (
    <li className="nm-clue">
      <span className="nm-n">Clue {n} of {total}{n === 1 ? " (hardest)" : ""}</span>
      <Rich text={step.text} />
    </li>
  );
}

export default function NameThatMicrobe({ onFinish }) {
  const [rounds] = useState(deal);
  const [runId] = useState(() => `run-${Date.now().toString(36)}`);   // one nourishment award per run, keyed by this
  const [n, setN] = useState(0);
  const [shownClues, setShownClues] = useState(1);
  const [answer, setAnswer] = useState(null);       // { id, ok, used, pts }
  const [results, setResults] = useState([]);
  const [over, setOver] = useState(false);
  const { stack, open, back, home } = useStack();
  const ctx = useMemo(() => ({ cards: CARDS, sources: {}, terms: GAME.terms || {}, open }), [open]);
  const R = rounds[n];
  const ladder = R ? ladderOf(R.m) : [];
  const picture = ladder.find((s) => s.kind === "picture");
  const total = ladder.length;
  const score = results.reduce((s, r) => s + r.pts, 0);

  const reveal = (i) => {
    const step = ladder[i];
    return <Clue key={i} step={step.kind === "picture" ? { ...step, file: R.m.image.file, credit: R.m.image.credit, licence: R.m.image.licence } : step} n={i + 1} total={total} />;
  };

  const pick = (id, el) => {
    if (answer) return;
    const ok = id === R.m.id, used = shownClues, pts = ok ? pointsFor(used) : 0;
    setAnswer({ id, ok, used, pts });
    setResults((rs) => [...rs, { ok, used, pts, name: R.m.name, level: R.m.level }]);
    if (ok) { sfx.good(); if (el) burstAt(el, { n: 12 }); } else sfx.bad();
    open(cardId(R.m));                    // the card opens in place with the evidence and its strength
  };

  const next = () => {
    if (n + 1 >= rounds.length) {
      if (over) return;
      setOver(true);
      const shiny = results.filter((r) => r.ok && r.used <= 2).length >= 4;   // registry challenge: 4 of 6 with two clues or fewer
      const learned = [...new Set(results.map((r) => `${r.name} is a ${LEVEL_NAME[r.level]?.toLowerCase() || "real"} gut microbe; ${r.ok ? `you named it with ${r.used} ${r.used === 1 ? "clue" : "clues"}` : "this round went to the answer"}.`))].slice(-3);
      onFinish({ score, shiny, learned, nourish: { ref: runId, points: nourishFor(score) } });
      return;
    }
    setN(n + 1); setShownClues(1); setAnswer(null);
  };

  const sourceItems = useMemo(() => rounds.flatMap((r) => [
    ...(Array.isArray(r.m.sources) ? r.m.sources : []).map((s) => ({ label: s.label, url: s.href || s.url, quotes: [] })),
    ...(r.m.image?.href ? [{ label: `Picture: ${r.m.image.credit || "credit in the card"} (${r.m.image.licence || "licence in the card"})`, url: r.m.image.href, quotes: [] }] : []),
  ]), [rounds]);

  if (!R) return <section className="pk-game pk-g-name-microbe" aria-label="Name That Microbe"><p>No microbes are loaded yet.</p></section>;

  return (
    <LifeCtx.Provider value={ctx}>
      <section className="pk-game pk-g-name-microbe" aria-label="Name That Microbe">
        <div className="pk-hud">
          <span className="pk-chip">Round <b>{n + 1}/{rounds.length}</b></span>
          <span className="pk-chip">Level <b>{LEVEL_NAME[R.m.level]}</b></span>
          <span className="pk-chip">Points <b>{score}</b></span>
        </div>

        <div className="nm-board" key={n}>
          <h3 className="nm-ask">Which microbe is this? Clues come one at a time, hardest first. Fewer clues, more points.</h3>
          <ol className="nm-clues" aria-label="Clues shown so far">
            {ladder.slice(0, shownClues).map((s, i) => (s.kind === "picture" ? <li key={i} className="nm-clue-pic">{reveal(i)}</li> : reveal(i)))}
          </ol>
          {!answer && shownClues < total && (
            <button type="button" className="pk-btn nm-more" onClick={() => setShownClues(shownClues + 1)}>
              Another clue <small>(next one scores {pointsFor(shownClues + 1)} at most)</small>
            </button>
          )}
          {!answer && (
            <div className="nm-hand" role="group" aria-label="Microbe names">
              {R.choices.map((m) => (
                <button key={m.id} type="button" className="pk-tile nm-choice" onClick={(ev) => pick(m.id, ev.currentTarget)}><i>{m.name}</i></button>
              ))}
            </div>
          )}
          {answer && (
            <div className="nm-why" role="status">
              <p className="nm-verdict" data-ok={answer.ok}>
                {answer.ok ? <>Yes: <i>{R.m.name}</i>. {answer.used} {answer.used === 1 ? "clue" : "clues"}, {answer.pts} {answer.pts === 1 ? "point" : "points"}.</> : <>It was <i>{R.m.name}</i>. No points this round.</>}
              </p>
              <p><b>Evidence:</b> {list(R.m.evidence)}. Strength: {R.m.status === "not-found" ? `not found by ${list(R.m.searched)}` : R.m.status === "open" ? "actively unknown" : "established"}.</p>
              <div className="nm-row">
                <button type="button" className="pk-tile nm-open" onClick={() => open(cardId(R.m))}>Open the card again</button>
                <button type="button" className="pk-btn" onClick={next}>{n + 1 >= rounds.length ? "Finish" : "Next"}</button>
              </div>
            </div>
          )}
        </div>

        <Sources items={sourceItems} intro="Each microbe's card lists its own evidence. Clues are the card's own words; picture credits are on the picture." />
        <Sheets stack={stack} back={back} home={home} />
      </section>
    </LifeCtx.Provider>
  );
}
