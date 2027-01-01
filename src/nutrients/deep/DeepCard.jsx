// The deep card on /nutrients/:id: what the molecule is, a 3D viewer, its name and journey up front; everything else in
// drop-downs (docs: C:/Temp/relish-nutrient-cards/deliver/SCHEMA.md). Every claim carries numbered citations that open the
// exact quoted passage; only sources read in full (or database records) are ever in the data (scripts/nutrients/import-deep.mjs).
import { lazy, Suspense, useState, createContext, useContext, Fragment } from "react";
import { Link } from "react-router-dom";
import { Fold } from "../../ui/Fold.jsx";
import "./deep.css";
import index from "../data/index.json";
import { canSee } from "../lib.js";
import SourceButton from "../../sources/SourceButton.jsx";
import Pct from "../../sources/Pct.jsx";
import { PCT_RE } from "../Pcts.jsx";
import { checked } from "../../sources/checked.js";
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

// ---- splitLong:start (pure; scripts/nutrients/test-split-long.mjs cuts this block out and tests it) ----
// Splits a text over `max` words into parts for reading: a first part of at most `keep` words (or one whole first
// sentence, if that alone is longer, up to `max`), then parts of at most `max` words. Cuts only at a single space, so
// parts.join(" ") === text: no word is changed, dropped or moved. Cut order: sentence ends (., ? or ! then a space and a
// capital, digit, quote or bracket; never after "e.g.", "i.e.", "U.S.", "et al." and the like; decimals have no space so
// are never cut); inside a sentence over the limit, the " -> " (or " → ") nearest its middle, then "; ", then ", ",
// then the space nearest the middle. Never inside a [[term|card]] link.
export function splitLong(text, { keep = 60, max = 80 } = {}) {
  if (typeof text !== "string") return [text];
  const wc = (s) => (s.match(/\S+/g) || []).length;
  if (wc(text) <= max) return [text];
  const inLink = (s, i) => s.lastIndexOf("[[", i) > s.lastIndexOf("]]", i);
  const ABBR = /^\(?(?:e\.g|i\.e|cf|vs|al|approx|etc|ca|Fig|fig|figs|No|Dr|St|Ref|refs?|viz|resp)\.$/;
  const cut = (s, at) => { const out = []; let from = 0; for (const i of at) { out.push(s.slice(from, i)); from = i + 1; } out.push(s.slice(from)); return out; };
  // 1. sentences
  const ends = [];
  for (const m of text.matchAll(/[.?!]["'”’)\]]* (?=[A-Z0-9"'“‘(\[])/g)) {
    const sp = m.index + m[0].length - 1;
    const tok = text.slice(text.lastIndexOf(" ", m.index) + 1, m.index + 1);
    if (ABBR.test(tok) || /^\(?(?:[A-Za-z]\.){2,}$/.test(tok) || inLink(text, sp)) continue;
    ends.push(sp);
  }
  // 2. a sentence over the limit: halve it at the best cut nearest its middle, again until it fits
  const halve = (s, limit) => {
    if (wc(s) <= limit) return [s];
    const mid = wc(s) / 2;
    for (const re of [/ (?:->|→) /g, /; /g, /, /g, / /g]) {
      const at = [...s.matchAll(re)].map((m) => m.index + m[0].length - 1).filter((i) => i > 0 && i < s.length - 1 && !inLink(s, i));
      if (!at.length) continue;
      const i = at.reduce((b, x) => (Math.abs(wc(s.slice(0, x)) - mid) < Math.abs(wc(s.slice(0, b)) - mid) ? x : b));
      if (!wc(s.slice(0, i)) || !wc(s.slice(i + 1))) continue;
      return [...halve(s.slice(0, i), limit), ...halve(s.slice(i + 1), limit)];
    }
    return [s];
  };
  const units = cut(text, ends).flatMap((s) => halve(s, max));
  // 3. pack whole units into parts
  const parts = [];
  let cur = [], n = 0, limit = keep;
  for (const u of units) {
    const k = wc(u);
    if (cur.length && n + k > limit) { parts.push(cur.join(" ")); cur = []; n = 0; limit = max; }
    cur.push(u); n += k;
  }
  if (cur.length) parts.push(cur.join(" "));
  return parts;
}
// ---- splitLong:end ----
// on the page the limit leaves room for citation numbers and "unverified" labels, which the page gate also counts
const READ = { keep: 60, max: 72 };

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
// a percentage in a claim opens the passage the claim rests on. "verified": the card passed its independent check AND the
// figure is in a quoted passage; otherwise it shows as unverified.
const numbers = (s) => (s.match(/\d+(?:[.,]\d+)?/g) || []).map((x) => x.replace(/,/g, ""));
// `whole`: when t is one part of a split paragraph, the full text (checked figures are keyed on it)
function P({ t, refs, whole }) {
  const { src } = useContext(Ctx);
  const full = whole || t;
  if (typeof t !== "string") return t ?? null;
  const found = [...t.matchAll(PCT_RE)];
  if (!found.length) return t;
  const cited = (refs || []).map((r) => { const [sid, k] = r.split(":"); const s = src(sid); const q = s?.passages?.[+k]; return s && { s, q: typeof q === "string" ? q : q?.quote }; }).filter(Boolean);
  const out = [];
  let at = 0;
  for (const m of found) {
    const fig = m[0], want = numbers(fig);
    const hit = cited.find((c) => c.q && want.every((n) => numbers(c.q).includes(n)));
    const c = hit || cited[0];
    const rec = c && { id: `deep-${m.index}-${fig}`, fig, status: hit ? "verified" : "unverified", url: c.s.url, title: c.s.title, read: c.s.read, means: full, quote: hit?.q };
    out.push(t.slice(at, m.index), <Pct key={m.index} rec={checked(full, fig) || rec || { fig }} rest={full}>{fig}</Pct>);
    at = m.index + fig.length;
  }
  out.push(t.slice(at));
  return <>{out}</>;
}
const Claim = ({ c, as = "p", className }) => (c?.text ? <Long v={c} as={as} className={className} /> : null);
// The rest of a long paragraph: the card's first paragraph stays short; its remaining sentences sit in a closed drop-down
// right under it (v.more = [{ text, refs }], each paragraph under 80 words). Nothing is removed from the card.
// `extra` = the later parts of a paragraph split on the page (splitLong); they come first and keep the figure links.
const More = ({ v, extra = [], wrap = (x) => x }) => {
  const items = [...extra, ...(v?.more || [])];
  return items.length ? <Fold title="Read on" level={4} className="dc-readon">{items.map((m, i) => <p key={i}>{m.whole ? wrap(<P t={m.text} whole={m.whole} refs={m.refs} />) : m.text}{(m.cites || [m.refs]).map((r, k) => <Cite key={k} refs={r} />)}</p>)}</Fold> : null;
};

// a text field may be plain or carry its own citations ({ text, refs }): card writers do both
const plain = (v) => (v && typeof v === "object" ? v.text : v);

// One text block, split for reading when it is over 80 words (splitLong): the first part is the paragraph, the rest sit
// in a closed "Read on" drop-down right under it, before any v.more the card already has. Every part keeps the
// citations. fold={false} (caveats, AI syntheses): all parts stay on screen as separate paragraphs. `v` is a string or
// { text, refs }; `refs` are the block's own citations (cited after v.refs, as T + Cite did). `as={null}`: a short text
// renders inline with no wrapper (table cells, definition lists). `lead` goes before the first part only; `wrap`
// styles the text of every part (e.g. italics). `more` overrides v.more; `cite={false}` drops the block-level citation.
function Long({ v, refs, as = "p", className, lead, wrap = (x) => x, fold = true, more, cite = true }) {
  const text = plain(v);
  if (typeof text !== "string" || !text) return null;
  const own = v && typeof v === "object" ? v.refs : null;
  const pRefs = own?.length ? own : refs;
  const cites = [own, cite ? refs : null].filter((r) => r?.length);
  const parts = splitLong(text, READ);
  const whole = parts.length > 1 ? text : undefined;
  const moreV = { more: more ?? (v && typeof v === "object" ? v.more : undefined) };
  const C = cites.map((r, k) => <Cite key={k} refs={r} />);
  const body = (t, first) => <>{first && lead}{wrap(<P t={t} whole={whole} refs={pRefs} />)}{C}</>;
  if (parts.length === 1 && as === null) return <>{body(text, true)}<More v={moreV} wrap={wrap} /></>;
  const As = as || "p";
  if (!fold) return <>{parts.map((t, i) => <As key={i} className={className}>{body(t, i === 0)}</As>)}<More v={moreV} wrap={wrap} /></>;
  return <><As className={className}>{body(parts[0], true)}</As><More v={moreV} wrap={wrap} extra={parts.slice(1).map((t) => ({ text: t, whole: text, refs: pRefs, cites }))} /></>;
}
// a placeholder for something the sources did not say is left out of a one-line list
const stated = (v) => !!v && v !== "not stated" && !v.honestGap;
const T = ({ v, refs }) => (v && typeof v === "object" ? <><P t={v.text} refs={v.refs?.length ? v.refs : refs} /><Cite refs={v.refs} /></> : <P t={v} refs={refs} />);

const STAGES = ["food", "mouth", "stomach", "small-intestine", "enterocyte", "lymph", "blood", "liver", "tissue", "cell", "exit"];
const STAGE_LABEL = { food: "Food", mouth: "Mouth", stomach: "Stomach", "small-intestine": "Small intestine", enterocyte: "Gut lining cell", lymph: "Lymph", blood: "Blood", liver: "Liver", tissue: "Tissues", cell: "Inside cells", exit: "Out of the body" };
const EVL = { strong: "Strong evidence", moderate: "Moderate evidence", weak: "Weak evidence" };

// A journey step's record line (where · carried by · time · species · how much). Over the page limit, each item gets
// its own line (and an item still too long is split at sentence ends), so no line is a wall; nothing is dropped.
function StepMeta({ items, fraction, label = "", refs }) {
  const list = items.filter(Boolean);
  const wc = (s) => (String(s || "").match(/\S+/g) || []).length;
  if (wc(list.join(" ")) + wc(label) + wc(fraction) <= READ.max) return <p className="dc-meta"><P t={list.join(" · ")} refs={refs} />{fraction && <>{list.length ? " · " : ""}{label}<P t={fraction} refs={refs} /></>}</p>;
  return <>{list.flatMap((t, i) => { const parts = splitLong(t, READ); return parts.map((x, k) => <p key={`${i}-${k}`} className="dc-meta"><P t={x} whole={parts.length > 1 ? t : undefined} refs={refs} /></p>); })}{fraction && <p className="dc-meta">{label}<P t={fraction} refs={refs} /></p>}</>;
}

function Journey({ j }) {
  const used = STAGES.filter((s) => j.steps.some((x) => x.stage === s)); const [sel, setSel] = useState(used[0]);
  return (
    <>
      <ol className="dc-strip" aria-label="Where it goes">{used.map((s) => <li key={s}><button type="button" aria-pressed={sel === s} onClick={() => setSel(s)}>{STAGE_LABEL[s] || s}</button></li>)}</ol>
      {j.steps.filter((x) => x.stage === sel).map((x, i) => (
        <div key={i} className="dc-step">
          <Long v={x.what} refs={x.refs} more={x.more} />
          <StepMeta items={[x.where && `where: ${x.where}`, x.mover && x.mover !== "none" && `carried by: ${x.mover}`, x.time && `time: ${x.time}`, x.species && `measured in: ${x.species}`]} fraction={x.fraction} label="how much: " refs={x.refs} />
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
        <Claim c={view.caption} className="dc-cap" />
        <p className="dc-meta">{view.sourceDb} {view.sourceId} · {view.origin.replace(/-/g, " ")}{view.resolution ? ` · ${view.resolution}` : ""}{view.organism ? ` · ${view.organism}` : ""} · <SourceButton className="src-link" src={{ url: view.url, title: `${view.sourceDb} record ${view.sourceId}` }}>record</SourceButton> · {view.licence.split(";")[0].slice(0, 90)}</p>
        {moving.includes(card.id) && <Suspense fallback={null}><MotionBlock id={card.id} /></Suspense>}
        <h3 className="dc-h3">The name</h3><p><P t={nm.short} /></p>
        <h3 className="dc-h3">Its journey</h3>
        <Claim c={card.journey.summary} />
        <Journey j={card.journey} />
        {card.journey.correction?.text ? <Long v={card.journey.correction} className="dc-note" lead={<><b>Common belief, corrected.</b> </>} /> : card.journey.correction && <More v={card.journey.correction} />}
        <div className="dc-folds">
          <Fold title="The name, part by part" level={3}>
            <ul className="dc-list">{nm.parts.map((p, i) => <li key={i}><b>{p.part}</b>: <P t={p.meaning} refs={p.refs} /><Cite refs={p.refs} /></li>)}</ul>
            <Claim c={nm.namedBy} /><Claim c={nm.whyThisName} />
            {nm.conflicts?.map((c, i) => <Claim key={i} c={c} />)}
            {nm.gaps?.length > 0 && <p className="dc-meta">Gaps: {nm.gaps.map((g) => g.text || g).join(" · ")}</p>}
          </Fold>
          <Fold title="Structure: the atoms that matter" level={3}>
            <div className="dc-table"><table><thead><tr><th>Atoms</th><th>Element</th><th>Charge</th><th>What it does</th></tr></thead><tbody>
              {card.structure.atoms.map((a, i) => <tr key={i}><td><T v={a.atoms} /></td><td><T v={a.element} /></td><td><T v={a.charge} /></td><td><Long v={a.role} refs={a.refs} as={null} className="dc-tdp" more={[]} /></td></tr>)}</tbody></table></div>
            {card.structure.notes?.map((c, i) => <Claim key={i} c={c} />)}
          </Fold>
          <Fold title="The journey in detail" level={3}>
            {STAGES.filter((s) => card.journey.steps.some((x) => x.stage === s)).map((s) => <div key={s}><h4 className="dc-h4">{STAGE_LABEL[s]}</h4>{card.journey.steps.filter((x) => x.stage === s).map((x, i) => <Fragment key={i}><Long v={x.what} refs={x.refs} more={[]} /><StepMeta items={[x.mover !== "none" && x.mover, x.time, x.species]} fraction={x.fraction} refs={x.refs} /></Fragment>)}</div>)}
          </Fold>
          <Fold title="Proteins that grip it" meta={`${card.binders.items.length}`} level={3}>
            <Claim c={card.binders.note} />
            {card.binders.items.map((b, i) => (
              <div key={i} className="dc-item"><h4 className="dc-h4">{b.protein} <small>{b.gene}</small></h4>{b.role && <p className="dc-role"><P t={b.role} refs={b.contacts?.refs} /></p>}
                <Claim c={b.contacts} />
                {b.affinity?.length > 0 && <ul className="dc-list">{b.affinity.map((a, k) => <li key={k}><b><P t={`${a.measure} ${a.value} ${a.units}`} refs={a.refs} /></b> · {a.species}. <span className="dc-meta"><P t={a.conditions} refs={a.refs} /></span><Cite refs={a.refs} /></li>)}</ul>}
                {b.structures?.length > 0 && splitLong("Structures: " + b.structures.map((s) => `${s.pdb} (${s.method}${s.resolution ? ", " + s.resolution : ""})${s.note ? " " + s.note : ""}`).join("; "), READ).map((t, k) => <p key={k} className="dc-meta">{t}</p>)}
              </div>))}
            {card.binders.notBinders?.length > 0 && <><h4 className="dc-h4">Shown NOT to bind</h4>{card.binders.notBinders.map((b, i) => <p key={i}>{b.protein && <b>{plain(b.protein)}. </b>}<P t={b.text} refs={b.refs} /><Cite refs={b.refs} /></p>)}</>}
          </Fold>
          <Fold title="Pathways" meta={`${card.pathways.length}`} level={3}>
            {card.pathways.map((p, i) => (
              <div key={i} className="dc-item"><h4 className="dc-h4">{p.name}</h4>{p.reactome && <p className="dc-meta"><SourceButton className="src-link" src={{ url: `https://reactome.org/content/detail/${p.reactome}`, title: `Reactome pathway ${p.reactome}` }}>Reactome {p.reactome}</SourceButton></p>}
                <Claim c={p.summary} />
                <ol className="dc-list">{p.steps.map((s) => <li key={s.n}><p className="dc-li-p"><b><P t={s.reaction} refs={s.refs} /></b> · {[["", s.enzyme], ["cofactor ", s.cofactor], ["", s.compartment], ["", s.tissue]].filter(([, v]) => stated(v)).map(([label, v], k) => <span key={k}>{k > 0 && " · "}{label}<T v={v} /></span>)}<Cite refs={s.refs} /></p>{s.ifFails?.text && <Long v={s.ifFails} className="dc-li-p dc-small" more={[]} lead={<><b>If it fails:</b> </>} />}</li>)}</ol>
              </div>))}
          </Fold>
          <Fold title="Close relatives" meta={`${card.relatives.length}`} level={3}>
            <div className="dc-rels">{card.relatives.map((r, i) => { const page = PAGES.get(bare(r.name)); return <div key={i} className="dc-rel"><p><b>{r.name}</b> {r.formula && <small>{r.formula}</small>}{r.pubchemCid && <> <SourceButton className="src-link" src={{ url: `https://pubchem.ncbi.nlm.nih.gov/compound/${r.pubchemCid}`, title: `PubChem compound ${r.pubchemCid}` }}>PubChem</SourceButton></>}</p><Long v={r.differs} refs={r.refs} cite={false} more={[]} /><Long v={r.changes} refs={r.refs} wrap={(x) => <i>{x}</i>} more={[]} />{page && page.id !== card.id && canSee(page.id) && <p><Link data-no-gloss to={`/nutrients/${page.id}`}>Open the {page.name} card</Link></p>}</div>; })}</div>
          </Fold>
          <Fold title="Still unexplained" meta={`${un.items.length}`} level={3}>
            {un.items.map((u, i) => (
              <div key={i} className="dc-item"><h4 className="dc-h4">{u.title}</h4>{EVL[plain(u.evidence)] && <p className="dc-ev-line"><small className="dc-ev">{EVL[plain(u.evidence)]}</small></p>}
                <Long v={u.observation} refs={u.refs} more={u.more} /><p className="dc-meta">Who was studied: <T v={u.who} refs={u.refs} /></p>
                {u.hypotheses?.map((h, k) => <p key={k}><b>Idea:</b> <T v={h.idea} refs={h.refs} /> <small>({plain(h.proposedBy)})</small><Cite refs={h.refs} /></p>)}
                {u.wouldSettle && <Long v={u.wouldSettle} refs={u.refs} cite={false} more={[]} lead={<><b>What would settle it:</b> </>} />}
              </div>))}
            {un.aiHypotheses?.length > 0 && <aside className="dc-ai"><h4 className="dc-h4">AI hypotheses <small>made by a model, not established facts</small></h4>
              {un.aiHypotheses.map((a, i) => <div key={i} className="dc-item"><p><b><T v={a.idea} /></b></p><Long v={a.synthesis} fold={false} more={[]} lead={<><i>How it was put together:</i> </>} /><p className="dc-meta"><small>Joins sources {a.joins.map((s) => ctx.n(s)).filter(Boolean).map((x) => `[${x}]`).join(" ")}</small></p>{a.more?.map((m, k) => <p key={`m${k}`}>{m.text}<Cite refs={m.refs} /></p>)}<p><i>A test:</i> <T v={a.test} /></p><p><i>Why it may not have been tried:</i> <T v={a.whyNotTried} /></p></div>)}</aside>}
            <p className="dc-meta">Where we looked:</p>{un.searched.map((s, i) => <Fragment key={i}>{splitLong(s, READ).map((t, k) => <p key={k} className="dc-meta">{t}</p>)}</Fragment>)}
          </Fold>
          <Fold title="Chemistry" level={3}>
            <dl className="dc-dl">{Object.entries(ch).map(([k, v]) => k === "cooking" ? null : k === "stability" ? Object.entries(v).map(([kk, vv]) => <div key={kk}><dt>stability: {kk}</dt><dd><T v={vv} /></dd></div>) : <div key={k}><dt>{k}</dt><dd>{Array.isArray(v) ? v.map((x, i) => <div key={i}><T v={x} /></div>) : <Long v={v} as={null} />}{Array.isArray(v) && <More v={v} />}</dd></div>)}</dl>
            {ch.cooking?.map((c, i) => <Claim key={i} c={c} />)}
          </Fold>
          <Fold title="Words used here" meta={`${card.glossary.length}`} level={3}>
            <dl className="dc-dl">{card.glossary.map((g, i) => <div key={i}><dt>{g.term}</dt><dd><P t={g.plain} /></dd></div>)}</dl>
          </Fold>
          <Fold id="dc-sources" title="Sources for this card" meta={`${card.sources.length}`} level={3}>
            <p className="dc-meta">Every source was read in full or is a database record we opened.</p>
            <ol className="dc-src">{card.sources.map((s) => <li key={s.id} id={`dc-src-${s.id}`}>{s.authors}{s.authors ? " " : ""}({s.year}). <SourceButton className="src-link" src={s} quotes={s.passages}>{s.title}</SourceButton>. <i>{s.venue}</i> <small>· {s.read === "DATABASE" ? "database record" : "full text"} · {s.licence}</small></li>)}</ol>
            <p className="dc-meta">Checked by {card.check?.by || "—"} on {card.check?.date || "—"}. Card updated {card.updated}. <Link to="/nutrients">All nutrients</Link></p>
          </Fold>
        </div>
      </section>
    </Ctx.Provider>
  );
}
