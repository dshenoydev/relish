import { useEffect, useMemo, useState } from "react";
import {
  cascadeByNutrient, pathways, pathwayById, pathwayName, cells, cellById, cellName, questions, rotation, cases,
  nutrientById, nutrientName, has, imageFor,
} from "./data";
import { Refs, Evidence, Snapshot, Chip, Fold, MoreGrid, Paras } from "./ui";
import CellDiagram from "./CellDiagram";

const go = (id) => {
  const el = document.getElementById(id);
  if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 72, behavior: "smooth" });
};

function NutrientButtons({ ids, onOpenNutrient }) {
  const list = (ids || []).filter(Boolean);
  if (!list.length) return null;
  return (
    <div className="dp-nutrients">
      {list.map((id) => (
        <button key={id} type="button" className="chip" disabled={!nutrientById.has(id)} onClick={() => onOpenNutrient(id)}>{nutrientName(id)}</button>
      ))}
    </div>
  );
}

/* ================= Cascade (used inside each index entry) ================= */
export function CascadeTakeaway({ nutrientId }) {
  const c = cascadeByNutrient.get(nutrientId);
  if (!c || !has(c.takeaway)) return null;
  return (
    <p className="takeaway"><span className="takeaway-k">If you go without it</span>{c.takeaway}</p>
  );
}

export function Cascade({ nutrientId, onCell, onPathway }) {
  const c = cascadeByNutrient.get(nutrientId);
  if (!c) return null;
  const stages = (c.stages || []).filter((s) => has(s.whatHappens));
  return (
    <Fold title="When you run out: what fails, and how the body copes" meta={stages.length ? `${stages.length} stages` : null} level={2}
      when={stages.length > 0 || has(c.stores) || has(c.whoFirst) || has(c.bodyCanMake)}>
      <div className="cascade">
        {has(c.firstToFail) && <p className="prose"><b>First to fail.</b> {c.firstToFail}</p>}
        {has(c.stores) && <p className="prose small"><b>Stores.</b> {c.stores}</p>}
        {stages.length > 0 && (
          <ol className="stages">
            {stages.map((s, i) => (
              <li key={i}>
                <div className="st-head"><span className="st-n">{i + 1}</span><b>{s.stage}</b>{has(s.timescale) && <span className="st-time">{s.timescale}</span>}</div>
                <p className="prose small">{s.whatHappens}</p>
                {has(s.compensation) && <p className="prose small st-comp"><b>The body compensates.</b> {s.compensation}</p>}
                {has(s.cells) && (
                  <div className="dp-nutrients">
                    {s.cells.map((id) => (<button key={id} type="button" className="chip chip-cell" disabled={!cellById.has(id)} onClick={() => onCell(id)}>{cellName(id)}</button>))}
                  </div>
                )}
              </li>
            ))}
          </ol>
        )}
        {has(c.whoFirst) && <p className="prose small"><b>Who runs short first.</b> {c.whoFirst}</p>}
        {has(c.bodyCanMake) && <p className="prose small"><b>Can the body make it?</b> {c.bodyCanMake}</p>}
        {has(c.pathways) && (
          <div className="dp-nutrients">
            <span className="mini-k">Pathways</span>
            {c.pathways.map((id) => (<button key={id} type="button" className="chip chip-path" disabled={!pathwayById.has(id)} onClick={() => onPathway(id)}>{pathwayName(id)}</button>))}
          </div>
        )}
        <Refs ids={c.refs} />
      </div>
    </Fold>
  );
}

/* ================= Field questions ================= */
function QuestionCard({ q, onOpenNutrient }) {
  return (
    <article className="qcard" id={`q-${q.id}`}>
      <h3 className="q-q">{q.question}</h3>
      {has(q.fullQuestion) && <Fold title="The full question" level={2}><Paras text={q.fullQuestion} /></Fold>}
      <p className="q-short">{q.short}</p>
      {has(q.numbers) && (
        <dl className="q-nums">
          {q.numbers.filter((n) => has(n.value)).map((n, i) => (
            <div key={i}><dt>{n.label}</dt><dd>{n.value} <Refs ids={n.refs} inline /></dd></div>
          ))}
        </dl>
      )}
      {has(q.doThis) && <p className="q-do"><span>Rule of thumb</span>{q.doThis}</p>}
      <div className="q-meta"><Evidence level={q.evidence} /></div>
      <Fold title="The longer answer" level={2} when={has(q.answer)}><Paras text={q.answer} /></Fold>
      <Fold title="What this doesn't cover" level={2} when={has(q.caveats)}><p className="prose small">{q.caveats}</p></Fold>
      <Fold title="Nutrients involved" level={2} when={has(q.nutrients)}><NutrientButtons ids={q.nutrients} onOpenNutrient={onOpenNutrient} /></Fold>
      <Fold title="Sources" level={2} when={has(q.refs)}><Refs ids={q.refs} /></Fold>
    </article>
  );
}

export function FieldQuestions({ group, onOpenNutrient }) {
  const list = questions.filter((q) => q.group === group && has(q.question) && has(q.short));
  if (!list.length) return <p className="empty-note">These answers are being researched.</p>;
  return <MoreGrid className="qgrid" items={list} initial={6} noun="questions" render={(q) => <QuestionCard key={q.id} q={q} onOpenNutrient={onOpenNutrient} />} />;
}

export function Rotation({ onOpenNutrient }) {
  const [wk, setWk] = useState(0);
  const weeks = (rotation?.weeks || []).filter((w) => has(w.meals));
  const allN = useMemo(() => {
    const c = new Map();
    weeks.forEach((w) => w.meals.forEach((m) => (m.keyNutrients || []).forEach((n) => c.set(n, (c.get(n) || 0) + 1))));
    return [...c.entries()].sort((a, b) => b[1] - a[1]).map(([n]) => n);
  }, [weeks]);
  if (!weeks.length) return null;
  const w = weeks[wk] || weeks[0];
  return (
    <div className="rotation">
      {has(rotation.intro) && <Paras text={rotation.intro} className="prose" />}
      <div className="seg rot-seg">
        {weeks.map((x, i) => (<button key={i} type="button" className={i === wk ? "is-active" : ""} onClick={() => setWk(i)}>Week {x.week}</button>))}
      </div>
      {has(w.theme) && <p className="rot-theme">{w.theme}</p>}
      <div className="rot-meals">
        {w.meals.filter((m) => has(m.dish)).map((m, i) => (
          <article key={i} className="rot-meal">
            <div className="rot-cuisine">{m.cuisine}</div>
            <h4 className="rot-dish">{m.dish}</h4>
            {has(m.why) && <p className="prose small">{m.why} <Refs ids={m.refs} inline /></p>}
            <NutrientButtons ids={m.keyNutrients} onOpenNutrient={onOpenNutrient} />
          </article>
        ))}
      </div>
      <Fold title="Coverage: which nutrients each week carries" level={1} when={allN.length > 0}>
        <div className="matrix-wrap">
          <table className="matrix rot-matrix">
            <thead><tr><th />{allN.map((n) => <th key={n}><span>{nutrientName(n)}</span></th>)}</tr></thead>
            <tbody>
              {weeks.map((x, i) => {
                const have = new Set(x.meals.flatMap((m) => m.keyNutrients || []));
                return (
                  <tr key={i}><th>Week {x.week}</th>{allN.map((n) => <td key={n}>{have.has(n) ? <span className="mx-dot" style={{ background: "var(--teal)" }} /> : null}</td>)}</tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {has(rotation.coverage) && <p className="prose small">{rotation.coverage}</p>}
        <Refs ids={rotation.refs && typeof rotation.refs[0] === "string" ? rotation.refs : []} />
      </Fold>
    </div>
  );
}

/* ================= Cell atlas ================= */
function ZoomLadder({ zoom, name }) {
  const steps = [["Organ", zoom?.organWiki], ["Tissue", zoom?.tissueWiki], ["Cell", zoom?.cellWiki]].filter(([, w]) => imageFor(w));
  if (!steps.length) return null;
  return (
    <ol className="zoom">
      {steps.map(([k, w], i) => (
        <li key={k}>
          <Snapshot wiki={w} size={i === steps.length - 1 ? 132 : 104} alt={`${name}: ${k.toLowerCase()}`} />
          <span className="zoom-k">{k}</span>
        </li>
      ))}
    </ol>
  );
}

export function CellAtlas({ focus, onOpenNutrient, onPathway }) {
  const [id, setId] = useState(cells[0]?.id || null);
  useEffect(() => { if (focus && cellById.has(focus)) setId(focus); }, [focus]);
  const c = cellById.get(id);
  const [pathFocus, setPathFocus] = useState(null);
  useEffect(() => setPathFocus(null), [id]);
  if (!cells.length) return <p className="empty-note">The cell atlas is being drawn.</p>;
  const shownPaths = (c?.pathways || []).filter((p) => !pathFocus || p.id === pathFocus);
  const lit = new Set(shownPaths.flatMap((p) => p.compartments || []));
  return (
    <div className="cellatlas">
      <div className="cell-picker" role="tablist" aria-label="Choose a cell">
        {cells.map((x) => (
          <button key={x.id} type="button" role="tab" aria-selected={x.id === id} className={`cp${x.id === id ? " is-active" : ""}`} onClick={() => setId(x.id)}>
            <span className="cp-name">{x.name}</span><span className="cp-site">{x.tissue}</span>
          </button>
        ))}
      </div>
      {c && (
        <div className="cell-view">
          <div className="cell-top">
            <div>
              <div className="dp-kicker">{c.tissue}</div>
              <h3 className="cell-name">{c.name}</h3>
              <p className="cell-skim">{c.skim}</p>
              <dl className="cell-facts">
                {has(c.count) && <div><dt>How many</dt><dd>{c.count}</dd></div>}
                {has(c.turnover) && <div><dt>How often</dt><dd>{c.turnover}</dd></div>}
              </dl>
            </div>
            <ZoomLadder zoom={c.zoom} name={c.name} />
          </div>
          <div className="cell-mid">
            <CellDiagram shape={c.shape} lit={lit} name={c.name} />
            <div className="cell-paths">
              <div className="mini-k">What runs inside it</div>
              <ul>
                {(c.pathways || []).map((p) => (
                  <li key={p.id} className={pathFocus === p.id ? "is-on" : ""}>
                    <button type="button" className="cpath" onClick={() => setPathFocus(pathFocus === p.id ? null : p.id)}>
                      <b>{pathwayName(p.id)}</b>
                      {has(p.compartments) && <span className="cpath-where">{p.compartments.join(" · ")}</span>}
                    </button>
                    {has(p.note) && <p className="prose small">{p.note}</p>}
                    {pathwayById.has(p.id) && <button type="button" className="link small" onClick={() => onPathway(p.id)}>See the reactions</button>}
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <Fold title="What it consumes" meta={`${(c.nutrients || []).length}`} level={1} when={has(c.nutrients)}>
            <ul className="site-nutrients">
              {(c.nutrients || []).filter((n) => has(n.role)).map((n, i) => (
                <li key={i}><button type="button" className="an-n" disabled={!nutrientById.has(n.id)} onClick={() => onOpenNutrient(n.id)}>{nutrientName(n.id)}</button><span className="prose small">{n.role}</span></li>
              ))}
            </ul>
          </Fold>
          <Fold title="When it goes without, and how it copes" meta={`${(c.whenLacking || []).length}`} level={1} when={has(c.whenLacking)}>
            <ul className="lacking">
              {(c.whenLacking || []).filter((w) => has(w.effect)).map((w, i) => (
                <li key={i}>
                  <button type="button" className="an-n" disabled={!nutrientById.has(w.nutrient)} onClick={() => onOpenNutrient(w.nutrient)}>Without {nutrientName(w.nutrient).toLowerCase()}</button>
                  <p className="prose small">{w.effect}</p>
                  {has(w.compensation) && <p className="prose small st-comp"><b>It copes by</b> {w.compensation.replace(/^[A-Z]/, (m) => m.toLowerCase())}</p>}
                </li>
              ))}
            </ul>
          </Fold>
          <Fold title="Sources" level={1} when={has(c.refs)}><Refs ids={c.refs} /></Fold>
        </div>
      )}
    </div>
  );
}

/* ================= Chemistry ================= */
const CAT = { energy: "Energy", biosynthesis: "Building", defence: "Defence", signalling: "Signalling", structure: "Structure", sensing: "Sensing" };

function Steps({ p, onOpenNutrient }) {
  const steps = (p.steps || []).filter((s) => has(s.reaction));
  if (p.shape === "cycle" && steps.length > 2) {
    const R = 92, cx = 120, cy = 120;
    return (
      <div className="pw-cycle">
        <svg viewBox="0 0 240 240" className="pw-ring" aria-hidden="true">
          <circle cx={cx} cy={cy} r={R} className="ring" />
          {steps.map((s, i) => {
            const a = (i / steps.length) * 2 * Math.PI - Math.PI / 2;
            const x = cx + R * Math.cos(a), y = cy + R * Math.sin(a);
            return (
              <g key={i}>
                <circle cx={x} cy={y} r="11" className={`ring-node${has(s.cofactors) ? " has-co" : ""}`} />
                <text x={x} y={y + 4} textAnchor="middle" className="ring-n">{s.n || i + 1}</text>
              </g>
            );
          })}
          <path d={`M ${cx + 14} ${cy - R - 2} l 8 -4 l -2 8`} className="ring-arrow" />
          <text x={cx} y={cy + 5} textAnchor="middle" className="ring-label">{p.name.split(" ")[0]}</text>
        </svg>
        <StepList steps={steps} onOpenNutrient={onOpenNutrient} />
      </div>
    );
  }
  return <StepList steps={steps} onOpenNutrient={onOpenNutrient} linear />;
}

function StepList({ steps, onOpenNutrient, linear }) {
  return (
    <ol className={`pw-steps${linear ? " is-linear" : ""}`}>
      {steps.map((s, i) => (
        <li key={i}>
          <span className="pw-n">{s.n || i + 1}</span>
          <div>
            <div className="pw-rx">{s.reaction}</div>
            {has(s.enzyme) && <div className="pw-enz">{s.enzyme}</div>}
            {has(s.cofactors) && (
              <div className="pw-co">
                {s.cofactors.map((c) => (<button key={c} type="button" className="co" disabled={!nutrientById.has(c)} onClick={() => onOpenNutrient(c)}>{nutrientName(c)}</button>))}
              </div>
            )}
            {has(s.note) && <div className="pw-note">{s.note}</div>}
          </div>
        </li>
      ))}
    </ol>
  );
}

function PathwayPanel({ p, onOpenNutrient, onCell }) {
  if (!p) return null;
  return (
    <div className="pw-panel">
      <div className="dp-kicker">{CAT[p.category] || p.category}{has(p.compartments) ? ` · ${p.compartments.join(", ")}` : ""}</div>
      <h3 className="pw-name">{p.name}</h3>
      <p className="prose">{p.what || p.oneLiner}</p>
      {has(p.flux) && <p className="pw-flux"><span>How often</span>{p.flux}</p>}
      <Steps p={p} onOpenNutrient={onOpenNutrient} />
      {has(p.whenBlocked) && <p className="prose small st-comp"><b>When a cofactor is missing.</b> {p.whenBlocked}</p>}
      {has(p.cells) && (
        <div className="dp-nutrients"><span className="mini-k">Runs in</span>
          {p.cells.map((id) => (<button key={id} type="button" className="chip chip-cell" disabled={!cellById.has(id)} onClick={() => onCell(id)}>{cellName(id)}</button>))}
        </div>
      )}
      <Fold title="Sources and further reading" level={2} when={has(p.refs) || has(p.links)}>
        <Refs ids={p.refs} />
        {has(p.links) && <p className="read-more">{p.links.map((l, i) => <a key={i} href={l.url} target="_blank" rel="noreferrer">{l.label}</a>)}</p>}
      </Fold>
    </div>
  );
}

export function Chemistry({ focus, onOpenNutrient, onCell }) {
  const [a, setA] = useState(pathways[0]?.id || null);
  const [b, setB] = useState(null);
  const [cat, setCat] = useState("all");
  useEffect(() => { if (focus && pathwayById.has(focus)) setA(focus); }, [focus]);
  const cats = [...new Set(pathways.map((p) => p.category))].filter(Boolean);
  const list = pathways.filter((p) => cat === "all" || p.category === cat);
  const matrix = useMemo(() => {
    const ns = new Map();
    pathways.forEach((p) => (p.steps || []).forEach((s) => (s.cofactors || []).forEach((n) => ns.set(n, (ns.get(n) || 0) + 1))));
    return [...ns.entries()].sort((x, y) => y[1] - x[1]).map(([n]) => n);
  }, []);
  if (!pathways.length) return <p className="empty-note">The chemistry is being drawn.</p>;
  return (
    <div className="chem">
      <div className="chips">
        <Chip active={cat === "all"} onClick={() => setCat("all")}>All {pathways.length}</Chip>
        {cats.map((c) => (<Chip key={c} active={cat === c} onClick={() => setCat(c)}>{CAT[c] || c}</Chip>))}
      </div>
      <div className="pw-list">
        {list.map((p) => (
          <button key={p.id} type="button" className={`pw-pick${p.id === a ? " is-a" : ""}${p.id === b ? " is-b" : ""}`}
            onClick={() => setA(p.id)}>
            <span className="pw-pick-name">{p.name}</span><span className="pw-pick-line">{p.oneLiner}</span>
          </button>
        ))}
      </div>
      <div className="pw-compare-ctl">
        <label className="ctl"><span>Side by side with</span>
          <select value={b || ""} onChange={(e) => setB(e.target.value || null)}>
            <option value="">Nothing, just one</option>
            {pathways.filter((p) => p.id !== a).map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
        </label>
      </div>
      <div className={`pw-stage${b ? " is-pair" : ""}`}>
        <PathwayPanel p={pathwayById.get(a)} onOpenNutrient={onOpenNutrient} onCell={onCell} />
        {b && <PathwayPanel p={pathwayById.get(b)} onOpenNutrient={onOpenNutrient} onCell={onCell} />}
      </div>
      <Fold title="The cofactor matrix: which nutrients each pathway cannot run without" level={1} when={matrix.length > 0}>
        <div className="matrix-wrap">
          <table className="matrix">
            <thead><tr><th />{matrix.map((n) => <th key={n}><span>{nutrientName(n)}</span></th>)}</tr></thead>
            <tbody>
              {pathways.map((p) => {
                const have = new Set((p.steps || []).flatMap((s) => s.cofactors || []));
                return (
                  <tr key={p.id}><th><button type="button" className="link" onClick={() => { setA(p.id); go("chemistry"); }}>{p.name}</button></th>
                    {matrix.map((n) => <td key={n}>{have.has(n) ? <span className="mx-dot" style={{ background: "var(--oxblood)" }} title={`${p.name} needs ${nutrientName(n)}`} /> : null}</td>)}</tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Fold>
    </div>
  );
}

/* ================= Disease cases ================= */
const KIND = { infection: "Infection", genetic: "Inherited", autoimmune: "Autoimmune", chronic: "Chronic condition", treatment: "Treatment or surgery" };
const DIRS = { "needs-more": "Needs more", "needs-less": "Needs less", "absorbs-less": "Absorbs less", "loses-more": "Loses more", "toxic-risk": "Risk of toxicity", "no-change": "No change needed", depends: "Depends on context" };
export function Cases({ onOpenNutrient }) {
  const [kind, setKind] = useState("all");
  const kinds = [...new Set(cases.map((c) => c.kind))].filter(Boolean);
  const list = cases.filter((c) => kind === "all" || c.kind === kind);
  if (!cases.length) return <p className="empty-note">The case files are being written.</p>;
  return (
    <div className="cases">
      <div className="chips">
        <Chip active={kind === "all"} onClick={() => setKind("all")}>All {cases.length}</Chip>
        {kinds.map((k) => (<Chip key={k} active={kind === k} onClick={() => setKind(k)}>{KIND[k] || k}</Chip>))}
      </div>
      <MoreGrid className="case-grid" items={list} initial={6} noun="case files" render={(c) => (
          <article key={c.id} className="case">
            <div className="case-top">
              <Snapshot wiki={c.wiki} size={76} alt={c.name} />
              <div><div className="dp-kicker">{KIND[c.kind] || c.kind}</div><h3 className="case-name">{c.name}</h3></div>
            </div>
            <p className="prose small">{c.skim}</p>
            <ul className="case-changes">
              {(c.changes || []).filter((x) => has(x.mechanism)).map((x, i) => (
                <li key={i}>
                  <button type="button" className="an-n" disabled={!nutrientById.has(x.nutrient)} onClick={() => onOpenNutrient(x.nutrient)}>{nutrientName(x.nutrient)}</button>
                  <span className={`an-dir d-${x.direction}`}>{DIRS[x.direction] || x.direction}</span>
                  <p className="prose small">{x.mechanism}</p>
                </li>
              ))}
            </ul>
            <Fold title="What to do with this" level={2} when={has(c.practical) || has(c.clinician)}>
              {has(c.practical) && <p className="prose small">{c.practical}</p>}
              {has(c.clinician) && <p className="prose small st-comp"><b>For your clinician.</b> {c.clinician}</p>}
            </Fold>
            <Fold title="How common" level={2} when={has(c.prevalence)}><p className="prose small">{c.prevalence}</p></Fold>
            <Fold title="Sources" level={2} when={has(c.refs)}><Refs ids={c.refs} /></Fold>
          </article>
        )}
      />
    </div>
  );
}
