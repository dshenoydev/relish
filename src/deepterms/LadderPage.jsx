// /deep/:id - one term followed downwards: plain line, question drop-downs, deeper layers, a word origin, and
// guess-first puzzles. Data: ./<id>.json; every source there carries quotes checked by scripts/deepterms/check.py.
import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import niacin from "./niacin.json";
import Chain from "./Chain.jsx";
import TopBar from "../ui/TopBar.jsx";
import "./ladder.css";
import SourceButton from "../sources/SourceButton.jsx";

const LADDERS = { niacin };

function Cites({ ids, sources }) {
  if (!ids.length) return null;
  return (
    <p className="ld-src">
      Read: {ids.map((id, i) => <span key={id}>{i > 0 && "; "}<SourceButton className="src-link" src={sources[id]}>{sources[id].title}</SourceButton></span>)}
    </p>
  );
}

export default function LadderPage({ id = "niacin" }) {
  const d = LADDERS[id];
  const { hash } = useLocation();
  const [shown, setShown] = useState(false);
  useEffect(() => { if (hash) document.getElementById(hash.slice(1))?.scrollIntoView(); else window.scrollTo(0, 0); }, [hash, id]);
  const w = d.word;
  return (
    <>
    <TopBar />
    <main className="ld">
      <h1>{d.title}</h1>
      <p className="ld-lede">{d.lede}</p>
      <nav className="ld-nav" aria-label="Layers">
        {d.sections.map((s) => <a key={s.id} href={`#${s.id}`}>{s.title}</a>)}
        <a href={`#${w.id}`}>The word “{w.term.toLowerCase()}”</a>
        <a href="#puzzles">Puzzles</a>
      </nav>
      {d.sections.map((s, i) => (
        <section key={s.id} id={s.id} className="ld-sec" style={{ "--depth": i }}>
          <p className="ld-layer">{s.layer}</p>
          <h2>{s.title}</h2>
          <p className="ld-line">{s.line}</p>
          {s.anim === "chain" && <Chain />}
          {s.qs.map((q) => (
            <details key={q.q}>
              <summary>{q.q}</summary>
              {q.a.map((p) => <p key={p}>{p}</p>)}
              <Cites ids={q.src} sources={d.sources} />
            </details>
          ))}
        </section>
      ))}
      <section id={w.id} className="ld-sec ld-word">
        <p className="ld-layer">Where the word comes from</p>
        <h2>{w.term}</h2>
        <p className="ld-line">{w.line}</p>
        <div className="ld-parts">{w.parts.map((p) => <span key={p.part}><b>{p.part}</b>{p.means}</span>)}</div>
        <p>{w.note}</p>
        <p className="ld-rule">{w.rule}</p>
        <ul>{w.same.map((x) => <li key={x.word}><b>{x.word}</b>: {x.means}</li>)}</ul>
        <details open={shown} onToggle={(e) => setShown(e.currentTarget.open)}>
          <summary>{w.guess.q}</summary>
          <p>{w.guess.a}</p>
        </details>
        <Cites ids={w.src} sources={d.sources} />
      </section>
      <section id="puzzles" className="ld-sec">
        <p className="ld-layer">Guess first</p>
        <h2>Puzzles, solved and not</h2>
        {d.puzzles.map((p) => (
          <article key={p.q} className="ld-puz">
            <span className="ld-state">{p.state}</span>
            <p>{p.q}</p>
            <details>
              <summary>I have a guess. Show what is known</summary>
              <p>{p.a}</p>
              <Cites ids={p.src} sources={d.sources} />
            </details>
          </article>
        ))}
      </section>
      <p className="ld-foot">Sources read on {d.read}. Sentences with no source line are plain explanations of the words.</p>
    </main>
    </>
  );
}
