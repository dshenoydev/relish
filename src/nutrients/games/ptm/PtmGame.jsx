// Game C: spot the modification site.
// Reads ./data.json (built from UniProt, CC BY 4.0; credit: "UniProt Consortium, CC BY 4.0").
// Each round: a 25-residue window with the centre residue boxed (not named). The reader picks a modification
// type or "Not sure". After the guess, the record is shown: enzyme, evidence, detection, study counts, status, link.
//
// Only types with at least THRESHOLD distinct sites become rounds. Predicted and by-similarity sites
// (data.not_rounds) are never rounds, and this component never reads them.
//
// Mounted in the arcade as "ptm-sites" (src/play/registry.js, via src/play/games/PtmGame.jsx). The frame gives
// { onFinish, relaxed }; relaxed does nothing here (no clock). One run = RUN rounds, then onFinish once.
import { useRef, useState } from "react";
import data from "./data.json";
import { Fold } from "../../../ui/Fold.jsx";
import Icon from "../../../ui/Icon.jsx";
import SourceButton from "../../../sources/SourceButton.jsx";
import "./PtmGame.css";

const THRESHOLD = 3;
const RUN = 10;            // rounds in one run
const CHALLENGE_RIGHT = 8; // right answers for the shiny sticker (matches the registry's challenge text)
const NOT_SURE = "not sure";

const LABEL = {
  phosphorylation: "Phosphorylation",
  "gamma-carboxylation": "Gamma-carboxylation",
  glycosylation: "Glycosylation",
  acetylation: "Acetylation",
  hydroxylation: "Hydroxylation",
};

// A type is a game type only if it has enough distinct sites. Counted from the rounds themselves.
const siteCounts = {};
for (const r of data.rounds) {
  if (r.status !== "established") continue;
  siteCounts[r.answer_type] = (siteCounts[r.answer_type] || 0) + 1;
}
const GAME_TYPES = Object.keys(LABEL).filter((t) => (siteCounts[t] || 0) >= THRESHOLD);

// Thin types: named, with the note and the search that was run. Never a round.
const THIN = Object.keys(siteCounts)
  .filter((t) => !GAME_TYPES.includes(t))
  .map((t) => ({
    type: t,
    n: siteCounts[t],
    searched: data.thin_types?.[t]?.searched || null,
  }));
for (const [t, v] of Object.entries(data.thin_types || {})) {
  if (!THIN.some((x) => x.type === t)) THIN.push({ type: t, n: v.distinct_sites, searched: v.searched || null });
}

// A round is playable only if its residue really sits at the stated window position.
const PLAYABLE = data.rounds.filter((r) => {
  if (r.status !== "established") return false;
  if (!GAME_TYPES.includes(r.answer_type)) return false;
  const i = r.show.position - r.window.from;
  return r.window.residues[i] === r.show.residue;
});

function shuffled(list) {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function acceptedFor(round) {
  return round.accept && round.accept.length ? round.accept : [round.answer_type];
}

function studiesText(s) {
  const t = s?.targeted ?? 0;
  const l = s?.large_scale ?? 0;
  return `${t} targeted (a paper set out to test this site), ${l} large-scale (a screen of many sites)`;
}

const STATUS_WORDS = {
  established: "established: an experimental record exists in UniProt for this site",
  "not-found": "not found: searched, no experimental record",
  open: "open: actively unknown",
};

export default function PtmGame({ onFinish } = {}) {
  const [order, setOrder] = useState(() => shuffled(PLAYABLE.map((_, i) => i)));
  const [cursor, setCursor] = useState(0);
  const [guess, setGuess] = useState(null);
  // One entry per round answered in this run.
  const [log, setLog] = useState([]);
  const finished = useRef(false);

  const round = PLAYABLE.length ? PLAYABLE[order[cursor % order.length]] : null;
  const asked = log.filter((e) => e.asked).length;
  const right = log.filter((e) => e.right).length;
  const runOver = log.length >= RUN;

  const choose = (g) => {
    if (guess || !round) return;
    setGuess(g);
    setLog((l) => [...l, {
      asked: g !== NOT_SURE,
      right: g !== NOT_SURE && acceptedFor(round).includes(g),
      targeted: round.reveal.studies?.targeted ?? 0,
    }]);
  };

  // Called once, when the last round's record has been read.
  const finish = () => {
    if (finished.current) return;
    finished.current = true;
    const targeted = log.reduce((s, e) => s + e.targeted, 0);
    onFinish?.({
      score: right,
      shiny: right >= CHALLENGE_RIGHT,
      learned: [
        asked
          ? `You placed ${right} of ${asked} sites with the tag UniProt records for them.`
          : "You were not sure about every site, so there is no score. The records are the lesson.",
        `These ${log.length} sites had ${targeted} targeted studies between them: experiments that set out to test that exact residue.`,
      ],
    });
  };

  const next = () => {
    if (runOver) { finish(); return; }
    setGuess(null);
    if (cursor + 1 >= order.length) {
      setOrder(shuffled(PLAYABLE.map((_, i) => i)));
      setCursor(0);
    } else {
      setCursor(cursor + 1);
    }
  };

  const centre = round ? round.show.position - round.window.from : -1;
  const residues = round ? round.window.residues.split("") : [];
  const accepted = round ? acceptedFor(round) : [];
  const isRight = guess && guess !== NOT_SURE && accepted.includes(guess);

  return (
    <section className="pk-game pk-g-ptm-sites ptm-game" aria-label="Spot the mark: modification sites">
      <p className="ptm-score" aria-live="polite">
        {log.length} of {RUN} sites · {right} right
      </p>

      {!round && <p className="ptm-note">No playable rounds in this set.</p>}

      {round && (
        <>
          <p className="ptm-prompt">
            Which tag sits on the boxed residue? The window is 25 amino acids from a human protein,
            one-letter codes.
          </p>

          <div className="ptm-window" role="img"
            aria-label={`Window of ${residues.length} residues; the centre residue is boxed`}>
            {residues.map((ch, i) => (
              <span key={i} className={"ptm-res" + (i === centre ? " is-centre" : "")}
                aria-hidden="true">{ch}</span>
            ))}
          </div>

          <div className="ptm-choices" role="group" aria-label="Modification type">
            {GAME_TYPES.map((t) => {
              const picked = guess === t;
              const good = guess && accepted.includes(t);
              return (
                <button key={t} type="button"
                  className={"ptm-btn" + (picked ? " is-picked" : "") + (guess && good ? " is-answer" : "")}
                  aria-pressed={picked}
                  disabled={!!guess}
                  onClick={() => choose(t)}>
                  {LABEL[t]}
                </button>
              );
            })}
            <button type="button"
              className={"ptm-btn ptm-btn-wide" + (guess === NOT_SURE ? " is-picked" : "")}
              aria-pressed={guess === NOT_SURE}
              disabled={!!guess}
              onClick={() => choose(NOT_SURE)}>
              Not sure
            </button>
          </div>

          {guess && (
            <div className="ptm-reveal" aria-live="polite">
              <p className={"ptm-verdict" + (isRight ? " is-right" : "")}>
                {guess === NOT_SURE
                  ? "No score for not sure. Here is the record."
                  : isRight
                    ? `Right: ${LABEL[guess] || guess}.`
                    : `Not this one. The record says ${accepted.map((a) => LABEL[a] || a).join(" or ")}.`}
              </p>

              <dl className="ptm-facts">
                <dt>Residue</dt>
                <dd>{round.show.residue} at position {round.show.position} of {round.protein.gene} ({round.protein.name}, {round.protein.length} residues)</dd>

                <dt>UniProt name for the site</dt>
                <dd>{round.reveal.uniprot_record_text.join("; ")}</dd>

                <dt>Enzyme</dt>
                <dd>{round.reveal.enzyme || "not stated in the UniProt record"}</dd>

                <dt>Evidence</dt>
                <dd>
                  {round.reveal.evidence.map((e) => (
                    <span key={e.code} className="ptm-code">{e.name} <span className="ptm-muted">({e.code})</span></span>
                  ))}
                </dd>

                <dt>Detection method</dt>
                <dd>{round.reveal.detection?.length ? round.reveal.detection.join("; ") : "not stated in the paper's record"}</dd>

                <dt>Studies</dt>
                <dd>{studiesText(round.reveal.studies)}</dd>

                <dt>Status</dt>
                <dd>{STATUS_WORDS[round.status] || round.status}</dd>

                <dt>Record</dt>
                <dd><SourceButton className="src-link" src={{ url: round.reveal.uniprot || round.protein.uniprot || round.uniprot, title: `UniProt entry ${round.protein.acc}` }}>
                  UniProt entry {round.protein.acc} <Icon name="external" size={14} /></SourceButton></dd>
              </dl>

              {round.ambiguous && (
                <Fold id={`ptm-amb-${round.id}`} icon="info" title="More than one name at this residue"
                  preview="Each game type listed here counts as right">
                  <p>{round.ambiguous_note}</p>
                  <ul className="ptm-alts">
                    {(round.reveal.alternates || []).map((a) => (
                      <li key={a.uniprot_record_text}>
                        {a.uniprot_record_text}: {accepted.includes(a.type) ? "accepted" : "shown only, not a game type"}
                      </li>
                    ))}
                  </ul>
                </Fold>
              )}

              {round.note && <p className="ptm-muted">{round.note}</p>}

              <button type="button" className="ptm-btn ptm-btn-next" onClick={next}>{runOver ? "See my result" : "Next site"}</button>
            </div>
          )}
        </>
      )}

      {THIN.length > 0 && (
        <Fold id="ptm-thin" icon="list" title="Types too thin for a round"
          preview="Not enough sites to make a round">
          <ul className="ptm-thin">
            {THIN.map((t) => (
              <li key={t.type}>
                <strong>{t.type}</strong>: {t.n} distinct site{t.n === 1 ? "" : "s"}. Not enough sites to make a round.
                {t.searched && <span className="ptm-muted"> Searched: {t.searched}.</span>}
              </li>
            ))}
          </ul>
        </Fold>
      )}

      <p className="ptm-credit">
        Data: UniProt Consortium, CC BY 4.0 (uniprot.org). Predicted and by-similarity sites are not rounds.
      </p>
    </section>
  );
}
