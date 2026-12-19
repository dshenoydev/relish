// The per-field snapshot: known, unknown, unexplained (three bins, for/against cards, answer hidden), the papers-per-year
// graph, the map of groups (institutions only) and the zeitgeist. Everything cited; "ours" is labelled.
import { useMemo, useState } from "react";
import { geoNaturalEarth1, geoPath } from "d3-geo";
import { feature } from "topojson-client";
import land from "world-atlas/land-110m.json";
import { Fold } from "../ui/Fold.jsx";

const Cite = ({ c }) => c ? <a className="fa-cite" href={c.url} target="_blank" rel="noopener noreferrer">{c.title} ({c.journal}, {c.year}) <i>read: {c.readMethod}</i></a> : null;

function Bars({ counts }) {
  const ys = Object.keys(counts), max = Math.max(...Object.values(counts));
  const W = 640, H = 200, bw = W / ys.length;
  return (
    <svg viewBox={`0 0 ${W} ${H + 24}`} role="img" aria-label={`Papers per year, ${ys[0]} to ${ys.at(-1)}, rising from ${counts[ys[0]]} to ${max}`} className="fa-bars">
      {ys.map((y, i) => { const h = (counts[y] / max) * H; return <rect key={y} x={i * bw + 1} y={H - h} width={bw - 2} height={h} fill="var(--rl-chart-2)"><title>{y}: {counts[y]}</title></rect>; })}
      {[0, Math.floor(ys.length / 2), ys.length - 1].map((i) => <text key={i} x={i * bw} y={H + 16} fontSize="12" fill="currentColor">{ys[i]}{ys[i] === "2026" ? "*" : ""}</text>)}
      <text x={W} y="12" fontSize="12" textAnchor="end" fill="currentColor">max {max}</text>
    </svg>
  );
}

function Map({ groups }) {
  const [sel, setSel] = useState(null);
  const { d, pts } = useMemo(() => {
    const proj = geoNaturalEarth1().fitSize([800, 420], { type: "Sphere" });
    const path = geoPath(proj);
    const f = feature(land, land.objects.land);
    return { d: path(f), pts: groups.map((g) => ({ ...g, xy: proj([g.lon, g.lat]) })) };
  }, [groups]);
  return (
    <div>
      <svg viewBox="0 0 800 420" role="group" aria-label="Map of research groups" className="fa-map">
        <path d={d} fill="var(--rl-accent-soft)" stroke="var(--rl-line)" />
        {pts.map((g, i) => (
          <circle key={i} cx={g.xy[0]} cy={g.xy[1]} r={sel === i ? 9 : 6} fill="var(--rl-warm)" stroke="#fff" strokeWidth="1.5" tabIndex={0} role="button"
            aria-label={`${g.institution}, ${g.city}`} onClick={() => setSel(i)} onFocus={() => setSel(i)} style={{ cursor: "pointer" }} />
        ))}
      </svg>
      <p className="fa-note" aria-live="polite">{sel == null ? "Tap a dot." : <><b>{pts[sel].institution}</b>, {pts[sel].city}: {pts[sel].topic}</>}</p>
      <p className="fa-note">Institutions only, picked from affiliations on the cited papers. Dot positions are approximate (city level) and set by us, not by the papers. This is a sample of groups, not every group.</p>
    </div>
  );
}

function Unexplained({ u }) {
  const [shown, setShown] = useState(false);
  return (
    <Fold title={u.title} preview={u.observation} level={5}>
      <p>{u.observation}</p>
      <p><b>Guess first:</b> what would you test to decide it?</p>
      <button className="fa-reveal" aria-expanded={shown} onClick={() => setShown(!shown)}>{shown ? "Hide" : "Show"} candidate explanations and the deciding test</button>
      {shown && <div><ul>{u.candidates.map((c, i) => <li key={i}>{c}</li>)}</ul><p><b>Deciding test:</b> {u.test}</p></div>}
      <div className="fa-ev">
        {["for", "against", "context"].map((side) => u.evidence.filter((e) => e.side === side).length > 0 && (
          <div key={side} className={"fa-evcol fa-ev-" + side}><h6>{side === "for" ? "Evidence for" : side === "against" ? "Evidence against" : "Context"}</h6>
            {u.evidence.filter((e) => e.side === side).map((e, i) => <p key={i}><Cite c={e} /><br />{e.says}</p>)}</div>
        ))}
      </div>
    </Fold>
  );
}

export default function Snapshot({ s }) {
  const bins = ["no idea", "hypotheses", "conflicting untested hypotheses"];
  return (
    <div className="fa-snap">
      <p className="fa-note">{s.readNote}</p>
      <Fold title={`What we understand well (${s.known.length})`} preview={s.known[0].name} level={3}>
        {s.known.map((k, i) => <Fold key={i} title={k.name} preview={k.layman} level={5}><p>{k.mechanism}</p><p><Cite c={k.source} /></p></Fold>)}
      </Fold>
      <Fold title={`What we barely understand (${s.unknown.length})`} preview={s.unknown[0].area} level={3}>
        {s.unknown.map((k, i) => <Fold key={i} title={k.area} preview={k.why} level={5}>{k.sources.map((c, j) => <p key={j}><Cite c={c} /></p>)}</Fold>)}
      </Fold>
      <Fold title={`Unexplained observations (${s.unexplained.length})`} preview="Three bins: no idea, hypotheses, conflicting hypotheses nobody has tested." level={3}>
        {bins.map((b) => { const L = s.unexplained.filter((u) => u.bin === b); return L.length ? <section key={b}><h4 className="fa-bin">{b}</h4>{L.map((u, i) => <Unexplained key={i} u={u} />)}</section> : null; })}
      </Fold>
      <Fold title="How fast the field is moving" preview={`Papers per year, ${Object.keys(s.papers.counts)[0]} to ${Object.keys(s.papers.counts).at(-1)}`} level={3}>
        <Bars counts={s.papers.counts} />
        <p className="fa-note">Source: {s.papers.db}, run {s.papers.run}. Query: <code>{s.papers.query}</code>. * 2026 is a partial year.</p>
        <ul className="fa-note">{s.papers.caveats.map((c, i) => <li key={i}>{c}</li>)}</ul>
      </Fold>
      <Fold title="Where the work is done" preview={`${s.groups.length} institutions on a map`} level={3}><Map groups={s.groups} /></Fold>
      <Fold title="The zeitgeist: what the field says holds it back" preview={s.zeitgeist.summary} level={3}>
        {s.zeitgeist.bottlenecks.map((b, i) => <Fold key={i} title={b.name} preview={b.claim} level={5}>{b.sources.map((c, j) => <p key={j}><Cite c={c} /></p>)}</Fold>)}
        <p className="fa-note"><b>Checking a guess:</b> {s.zeitgeist.guess}</p>
      </Fold>
      <p className="fa-cover"><b>Exhaustive?</b> {s.coverage}</p>
    </div>
  );
}
