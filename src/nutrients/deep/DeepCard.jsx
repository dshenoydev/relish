// The deep card on /nutrients/:id: what the molecule is, a 3D viewer, its name and journey up front; everything else in
// drop-downs (docs: C:/Temp/relish-nutrient-cards/deliver/SCHEMA.md). Every claim carries numbered citations that open the
// exact quoted passage; only sources read in full (or database records) are ever in the data (scripts/nutrients/import-deep.mjs).
import { lazy, Suspense, useState, createContext, useContext } from "react";
import { Link } from "react-router-dom";
import { Fold } from "../../ui/Fold.jsx";
import "./deep.css";
import index from "../data/index.json";
import { canSee } from "../lib.js";
import SourceButton from "../../sources/SourceButton.jsx";
const Viewer = lazy(() => import("./Viewer.jsx"));
import moving from "../motion/have.json";
const MotionBlock = lazy(() => import("../motion/MotionBlock.jsx"));
// A close relative that has its own Relish page gets a link to it. Matched on the whole name only, after dropping a
// bracketed note, anything past a comma, "ion" and a charge: "Zinc ion (Zn2+)" is zinc, "Calcium pantothenate" is not.
const bare = (s) => s.toLowerCase().replace(/\([^)]*\)/g, "").split(",")[0].replace(/\bion\b/g, "").trim();
const PAGES = new Map(index.nutrients.flatMap((n) => [[bare(n.name), n], [n.id, n]]));
for (const [alias, id] of [["eicosapentaenoic acid", "omega-3-epa"], ["docosahexaenoic acid", "omega-3-dha"], ["alpha-linolenic acid", "omega-3-ala"], ["lutein", "lutein-zeaxanthin"], ["zeaxanthin", "lutein-zeaxanthin"]]) {
  const n = index.nutrients.find((x) => x.id === id); if (n) PAGES.set(alias, n);
}
const Ctx = createContext({ n: () => 0, src: () => null });

function Cite({ refs }) {
  const { n, src, open, setOpen } = useContext(Ctx);
  if (!refs?.length) return null;
  const by = new Map();   // one number per source; its popover lists every passage this claim rests on
  for (const r of refs) { const [sid, k] = r.split(":"); if (!src(sid)) continue; (by.get(sid) || by.set(sid, []).get(sid)).push(k); }
  const key = refs.join();
  return (
    <span className="dc-cites">
      {[...by.entries()].map(([sid, ks]) => { const s = src(sid); return <SourceButton key={sid} className="dc-cite" src={s} label={`Source ${n(sid)}: ${s.title}. Opens here.`} quotes={[...new Set(ks)].filter((k) => k != null && s.passages?.[+k]).map((k) => s.passages[+k])}>{n(sid)}</SourceButton>; })}
    </span>
  );
}
const Claim = ({ c, as: As = "p" }) => (c?.text ? <><As>{c.text}<Cite refs={c.refs} /></As><More v={c} /></> : null);
// The rest of a long paragraph: the card's first paragraph stays short; its remaining sentences sit in a closed drop-down
// right under it (v.more = [{ text, refs }], each paragraph under 80 words). Nothing is removed from the card.
const More = ({ v }) => (v?.more?.length ? <Fold title="Read on" level={4}>{v.more.map((m, i) => <p key={i}>{m.text}<Cite refs={m.refs} /></p>)}</Fold> : null);

// a text field may be plain or carry its own citations ({ text, refs }): card writers do both
const plain = (v) => (v && typeof v === "object" ? v.text : v);
// a placeholder for something the sources did not say is left out of a one-line list
const stated = (v) => !!v && v !== "not stated" && !v.honestGap;
const T = ({ v }) => (v && typeof v === "object" ? <>{v.text}<Cite refs={v.refs} /></> : v ?? null);

const STAGES = ["food", "mouth", "stomach", "small-intestine", "enterocyte", "lymph", "blood", "liver", "tissue", "cell", "exit"];
const STAGE_LABEL = { food: "Food", mouth: "Mouth", stomach: "Stomach", "small-intestine": "Small intestine", enterocyte: "Gut lining cell", lymph: "Lymph", blood: "Blood", liver: "Liver", tissue: "Tissues", cell: "Inside cells", exit: "Out of the body" };
const EVL = { strong: "Strong evidence", moderate: "Moderate evidence", weak: "Weak evidence" };

function Journey({ j }) {
  const used = STAGES.filter((s) => j.steps.some((x) => x.stage === s)); const [sel, setSel] = useState(used[0]);
  return (
    <>
      <ol className="dc-strip" aria-label="Where it goes">{used.map((s) => <li key={s}><button type="button" aria-pressed={sel === s} onClick={() => setSel(s)}>{STAGE_LABEL[s] || s}</button></li>)}</ol>
      {j.steps.filter((x) => x.stage === sel).map((x, i) => (
        <div key={i} className="dc-step">
          <p>{x.what}<Cite refs={x.refs} /></p><More v={x} />
          <p className="dc-meta">{[x.where && `where: ${x.where}`, x.mover && x.mover !== "none" && `carried by: ${x.mover}`, x.time && `time: ${x.time}`, x.fraction && `how much: ${x.fraction}`, x.species && `measured in: ${x.species}`].filter(Boolean).join(" · ")}</p>
        </div>
      ))}
    </>
  );
}

export default function DeepCard({ card }) {
  const [open, setOpen] = useState(null), views = card.structure.views, [vi, setVi] = useState(Math.max(0, views.findIndex((v) => v.id === card.structure.defaultView)));
  const view = views[vi], order = new Map(card.sources.map((s, i) => [s.id, i + 1])), byId = new Map(card.sources.map((s) => [s.id, s]));
  const ctx = { n: (id) => order.get(id), src: (id) => byId.get(id), open, setOpen };
  const nm = card.name, ch = card.chemistry, un = card.unexplained;
  return (
    <Ctx.Provider value={ctx}>
      <section className="dc" aria-label={`${card.name.short ? "The molecule" : ""}`}>
        <h2 className="dc-h">Under the hood</h2>
        <Claim c={card.answer} as="p" />
        <div className="dc-views" role="tablist" aria-label="Views of the structure">
          {views.map((v, i) => <button key={v.id} role="tab" aria-selected={i === vi} className="dc-chip" onClick={() => setVi(i)}>{v.label}</button>)}
        </div>
        <Suspense fallback={<div className="dc-viewer"><p className="dc-vmsg">Loading…</p></div>}><Viewer key={view.id} view={view} label={`${view.label}: ${view.caption.text.slice(0, 120)}`} /></Suspense>
        <p className="dc-cap">{view.caption.text}<Cite refs={view.caption.refs} /></p><More v={view.caption} />
        <p className="dc-meta">{view.sourceDb} {view.sourceId} · {view.origin.replace(/-/g, " ")}{view.resolution ? ` · ${view.resolution}` : ""}{view.organism ? ` · ${view.organism}` : ""} · <SourceButton className="src-link" src={{ url: view.url, title: `${view.sourceDb} record ${view.sourceId}` }}>record</SourceButton> · {view.licence.split(";")[0].slice(0, 90)}</p>
        {moving.includes(card.id) && <Suspense fallback={null}><MotionBlock id={card.id} /></Suspense>}
        <h3 className="dc-h3">The name</h3><p>{nm.short}</p>
        <h3 className="dc-h3">Its journey</h3>
        <Claim c={card.journey.summary} />
        <Journey j={card.journey} />
        {card.journey.correction?.text && <p className="dc-note"><b>Common belief, corrected.</b> {card.journey.correction.text}<Cite refs={card.journey.correction.refs} /></p>}{card.journey.correction && <More v={card.journey.correction} />}
        <div className="dc-folds">
          <Fold title="The name, part by part" level={3}>
            <ul className="dc-list">{nm.parts.map((p, i) => <li key={i}><b>{p.part}</b>: {p.meaning}<Cite refs={p.refs} /></li>)}</ul>
            <Claim c={nm.namedBy} /><Claim c={nm.whyThisName} />
            {nm.conflicts?.map((c, i) => <Claim key={i} c={c} />)}
            {nm.gaps?.length > 0 && <p className="dc-meta">Gaps: {nm.gaps.map((g) => g.text || g).join(" · ")}</p>}
          </Fold>
          <Fold title="Structure: the atoms that matter" level={3}>
            <div className="dc-table"><table><thead><tr><th>Atoms</th><th>Element</th><th>Charge</th><th>What it does</th></tr></thead><tbody>
              {card.structure.atoms.map((a, i) => <tr key={i}><td><T v={a.atoms} /></td><td><T v={a.element} /></td><td><T v={a.charge} /></td><td><T v={a.role} /><Cite refs={a.refs} /></td></tr>)}</tbody></table></div>
            {card.structure.notes?.map((c, i) => <Claim key={i} c={c} />)}
          </Fold>
          <Fold title="The journey in detail" level={3}>
            {STAGES.filter((s) => card.journey.steps.some((x) => x.stage === s)).map((s) => <div key={s}><h4 className="dc-h4">{STAGE_LABEL[s]}</h4>{card.journey.steps.filter((x) => x.stage === s).map((x, i) => <div key={i}><p>{x.what}<Cite refs={x.refs} /> <span className="dc-meta">{[x.mover !== "none" && x.mover, x.time, x.fraction, x.species].filter(Boolean).join(" · ")}</span></p><More v={x} /></div>)}</div>)}
          </Fold>
          <Fold title="Proteins that grip it" meta={`${card.binders.items.length}`} level={3}>
            <Claim c={card.binders.note} />
            {card.binders.items.map((b, i) => (
              <div key={i} className="dc-item"><h4 className="dc-h4">{b.protein} <small>{b.gene} · {b.role}</small></h4>
                <Claim c={b.contacts} />
                {b.affinity?.length > 0 && <ul className="dc-list">{b.affinity.map((a, k) => <li key={k}><b>{a.measure} {a.value} {a.units}</b> · {a.species}. <span className="dc-meta">{a.conditions}</span><Cite refs={a.refs} /></li>)}</ul>}
                {b.structures?.length > 0 && <p className="dc-meta">Structures: {b.structures.map((s) => `${s.pdb} (${s.method}${s.resolution ? ", " + s.resolution : ""})${s.note ? " " + s.note : ""}`).join("; ")}</p>}
              </div>))}
            {card.binders.notBinders?.length > 0 && <><h4 className="dc-h4">Shown NOT to bind</h4>{card.binders.notBinders.map((b, i) => <p key={i}>{b.protein && <b>{plain(b.protein)}. </b>}{b.text}<Cite refs={b.refs} /></p>)}</>}
          </Fold>
          <Fold title="Pathways" meta={`${card.pathways.length}`} level={3}>
            {card.pathways.map((p, i) => (
              <div key={i} className="dc-item"><h4 className="dc-h4">{p.name}</h4>{p.reactome && <p className="dc-meta"><SourceButton className="src-link" src={{ url: `https://reactome.org/content/detail/${p.reactome}`, title: `Reactome pathway ${p.reactome}` }}>Reactome {p.reactome}</SourceButton></p>}
                <Claim c={p.summary} />
                <ol className="dc-list">{p.steps.map((s) => <li key={s.n}><b>{s.reaction}</b> · {[["", s.enzyme], ["cofactor ", s.cofactor], ["", s.compartment], ["", s.tissue]].filter(([, v]) => stated(v)).map(([label, v], k) => <span key={k}>{k > 0 && " · "}{label}<T v={v} /></span>)}<Cite refs={s.refs} />{s.ifFails?.text && <><br /><small><b>If it fails:</b> {s.ifFails.text}<Cite refs={s.ifFails.refs} /></small></>}</li>)}</ol>
              </div>))}
          </Fold>
          <Fold title="Close relatives" meta={`${card.relatives.length}`} level={3}>
            <ul className="dc-list">{card.relatives.map((r, i) => { const page = PAGES.get(bare(r.name)); return <li key={i}><b>{r.name}</b> {r.formula && <small>{r.formula}</small>}{r.pubchemCid && <> <SourceButton className="src-link" src={{ url: `https://pubchem.ncbi.nlm.nih.gov/compound/${r.pubchemCid}`, title: `PubChem compound ${r.pubchemCid}` }}>PubChem</SourceButton></>}<br /><T v={r.differs} /> <i><T v={r.changes} /></i><Cite refs={r.refs} />{page && page.id !== card.id && canSee(page.id) && <><br /><Link to={`/nutrients/${page.id}`}>Open the {page.name} card</Link></>}</li>; })}</ul>
          </Fold>
          <Fold title="Still unexplained" meta={`${un.items.length}`} level={3}>
            {un.items.map((u, i) => (
              <div key={i} className="dc-item"><h4 className="dc-h4">{u.title} {EVL[plain(u.evidence)] && <small className="dc-ev">{EVL[plain(u.evidence)]}</small>}</h4>
                <p><T v={u.observation} /><Cite refs={u.refs} /></p><More v={u} /><p className="dc-meta">Who was studied: <T v={u.who} /></p>
                {u.hypotheses?.map((h, k) => <p key={k}><b>Idea:</b> <T v={h.idea} /> <small>({plain(h.proposedBy)})</small><Cite refs={h.refs} /></p>)}
                {u.wouldSettle && <p><b>What would settle it:</b> <T v={u.wouldSettle} /></p>}
              </div>))}
            {un.aiHypotheses?.length > 0 && <aside className="dc-ai"><h4 className="dc-h4">AI hypotheses <small>made by a model, not established facts</small></h4>
              {un.aiHypotheses.map((a, i) => <div key={i} className="dc-item"><p><b><T v={a.idea} /></b></p><p><i>How it was put together:</i> <T v={a.synthesis} /> <small>(joins {a.joins.map((s) => ctx.n(s)).filter(Boolean).map((x) => `[${x}]`).join(" ")})</small></p><More v={a} /><p><i>A test:</i> <T v={a.test} /></p><p><i>Why it may not have been tried:</i> <T v={a.whyNotTried} /></p></div>)}</aside>}
            <p className="dc-meta">Where we looked: {un.searched.join(" ")}</p>
          </Fold>
          <Fold title="Chemistry" level={3}>
            <dl className="dc-dl">{Object.entries(ch).map(([k, v]) => k === "cooking" ? null : k === "stability" ? Object.entries(v).map(([kk, vv]) => <div key={kk}><dt>stability: {kk}</dt><dd><T v={vv} /></dd></div>) : <div key={k}><dt>{k}</dt><dd>{Array.isArray(v) ? v.map((x, i) => <div key={i}><T v={x} /></div>) : <T v={v} />}<More v={v} /></dd></div>)}</dl>
            {ch.cooking?.map((c, i) => <Claim key={i} c={c} />)}
          </Fold>
          <Fold title="Words used here" meta={`${card.glossary.length}`} level={3}>
            <dl className="dc-dl">{card.glossary.map((g, i) => <div key={i}><dt>{g.term}</dt><dd>{g.plain}</dd></div>)}</dl>
          </Fold>
          <Fold id="dc-sources" title="Sources for this card" meta={`${card.sources.length}`} level={3}>
            <p className="dc-meta">Every source was read in full or is a database record we opened. Numbers in the text open the exact passage.</p>
            <ol className="dc-src">{card.sources.map((s) => <li key={s.id} id={`dc-src-${s.id}`}>{s.authors}{s.authors ? " " : ""}({s.year}). <SourceButton className="src-link" src={s} quotes={s.passages}>{s.title}</SourceButton>. <i>{s.venue}</i> <small>· {s.read === "DATABASE" ? "database record" : "full text"} · {s.licence}</small></li>)}</ol>
            <p className="dc-meta">Checked by {card.check?.by || "—"} on {card.check?.date || "—"}. Card updated {card.updated}. <Link to="/nutrients">All nutrients</Link></p>
          </Fold>
        </div>
      </section>
    </Ctx.Provider>
  );
}
