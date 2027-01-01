// /nutrients/:id: one nutrient as a short, layered article (docs/v2-plan.md "Bite-sized articles").
//   1 What it does for you   one or two sentences + one image
//   2 Where to get it        everyday foods, South Asian first, with a to-scale bar where the basis matches
//   3 How much               the reference intakes, with a to-scale bar of each row's first figure
//   4 Signs you're short     the deficiency in brief and who needs more (with the evidence level)
//   5 Deep dive              the original atlas entry, in full (folded)
// Every sentence is atlas text (src/atlas/data/nutrients-*.json) or its shortened / Approachable twin from
// src/nutrients/words.json; [n] numbers point at the Sources fold. Data: src/nutrients/data/<id>.json (generated).
import { lazy, Suspense, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import TopBar from "../ui/TopBar.jsx";
import { PageHead, Fold, MoreList } from "../ui/Fold.jsx";
import SiteFooter from "../ui/SiteFooter.jsx";
import { W, w, WorldImage } from "../ui/world.jsx";
import index from "./data/index.json";
import { PREVIEW, isOut, fmtDate, loadNutrient } from "./lib.js";
import TabIntro from "../alive/TabIntro.jsx";
import FoodList from "./FoodList.jsx";
import NutrientRead from "./NutrientRead.jsx";
import { GlossaryScope, Glossed } from "../glossary/glossify";
import Icon from "../ui/Icon.jsx";
import Info from "../ui/Info.jsx";
import { cardForNutrient, loadCard } from "../refcards/index.js";
import "./nutrients.css";
import { splitLong, READ } from "./splitLong.js";
import Pcts, { PctRecords } from "./Pcts.jsx";
import SourceButton from "../sources/SourceButton.jsx";

// reference card (docs/card-depth-schema.md): tap the name and its carousel and tap-to-deepen layers open under the head
const RefCard = lazy(() => import("../refcards/RefCard.jsx"));
function RefPanel({ id }) {
  const [card, setCard] = useState(null);
  useEffect(() => { let on = true; loadCard(id).then((c) => { if (on) setCard(c); }); return () => { on = false; }; }, [id]);
  if (!card) return null;
  return (
    <section className="rc-panel" id="rc-panel" aria-label={`${card.term}, card by card`}>
      <Suspense fallback={null}><RefCard card={card} /></Suspense>
      <p className="rc-panel-foot"><Link to={`/deep/${id}`}>Open the whole card, every layer</Link></p>
    </section>
  );
}

// deep cards (src/nutrients/deep, imported by scripts/nutrients/import-deep.mjs): loaded only on the page that has one
const DEEP = import.meta.glob("./deep/*.json");
const DeepCard = lazy(() => import("./deep/DeepCard.jsx"));
function Deep3({ id }) {
  const [card, setCard] = useState(null);
  useEffect(() => { let on = true; setCard(null); const f = DEEP[`./deep/${id}.json`]; if (f) f().then((m) => { if (on) setCard(m.default); }); return () => { on = false; }; }, [id]);
  return card ? <Suspense fallback={null}><DeepCard card={card} /></Suspense> : null;
}
// the checked record behind each percentage: a first reader found it in the source, a second tried to disprove it
const PCTS = import.meta.glob("./pct/*.json", { import: "default" });
const cited = (ids, refs) => (ids || []).map((i) => refs[i - 1]).filter(Boolean);
const META = new Map(index.nutrients.map((n) => [n.id, n]));
// link only to foods that have an anatomy page (src/foods/data/<id>.json); atlas species ids that differ are mapped
const ANATOMY = new Set(Object.keys(import.meta.glob("../foods/data/*.json")).map((p) => p.split("/").pop().replace(".json", "")));
const ANATOMY_ID = { "common-wheat": "wheat" };

// a citation marker: plain text (not a link, so it is not an entity); the numbers match the Sources fold
function Sup({ ids, refs }) {
  if (!ids?.length) return null;
  const title = ids.map((i) => `${i}. ${refs[i - 1]?.title || ""}`).join("\n");
  return <sup className="np-ref" title={title}>[{ids.join(", ")}]</sup>;
}

const EV = {
  strong: { real: "Strong evidence", cozy: "Lots of good studies" },
  moderate: { real: "Moderate evidence", cozy: "Some good studies" },
  weak: { real: "Weak evidence", cozy: "Early hints only" },
  none: { real: "No good evidence", cozy: "Not backed by good studies" },
};
const Evidence = ({ level }) => (level && EV[level] ? <span className={`np-ev np-ev-${level}`}>{w(EV[level])}</span> : null);

// a to-scale bar list; tokens give each world its own look (thin ruled bars ↔ chunky rounded ones)
function Bars({ rows, label, note }) {
  const max = Math.max(...rows.filter((r) => r.value != null).map((r) => r.value), 0);
  return (
    <figure className="np-chart" data-entity="chart" aria-label={label}>
      <ul className="np-bars">
        {rows.map((r, i) => (
          <li key={i} className="np-bar-row">
            <span className="np-bar-head">
              <span className="np-bar-label">{r.label}{r.sa && <span className="np-sa"><W real="South Asian" cozy="Desi kitchen" /></span>}</span>
              <span className="np-bar-val">{r.text}{r.sup}</span>
            </span>
            {r.value != null && max > 0 && (
              <span className="np-bar-track" aria-hidden="true"><span className="np-bar-fill" style={{ width: `${Math.max(2, (r.value / max) * 100)}%` }} /></span>
            )}
          </li>
        ))}
      </ul>
      {note && <figcaption>{note}</figcaption>}
    </figure>
  );
}

const SECTION = {
  does: { real: "What it does for you", cozy: "Why your body wants it" },
  foods: { real: "Where to get it", cozy: "Where to find it in your kitchen" },
  need: { real: "How much", cozy: "How much you need" },
  risk: { real: "Signs you're short, and who's at risk", cozy: "When you might be running low" },
};
const H2 = ({ k }) => <h2 className="np-h2">{w(SECTION[k])}</h2>;

function Layers({ n, focus }) {
  const refs = n.refs;
  const foods = n.foods.slice(0, 5);
  const bars = foods.some((f) => f.bar);
  const unit = foods.find((f) => f.bar)?.bar.unit;
  const figs = n.need?.rows.filter((r) => r.fig) || [];
  const cond = n.risk?.conditional || [];
  const img = n.image;
  return (
    <>
      <section className="np-sec np-does" aria-labelledby="np-does">
        <div className="np-does-text">
          <h2 className="np-h2" id="np-does">{w(SECTION.does)}</h2>
          {/* one <p> per look (both stay in the page, the hidden one display:none), so each paragraph holds one version */}
          {n.does.real && (n.does.cozy && n.does.cozy !== n.does.real
            ? <><div className="rl-w-real"><p className="np-lead"><Pcts text={n.does.real} refs={refs} /></p></div><div className="rl-w-cozy"><p className="np-lead"><Pcts text={n.does.cozy} refs={refs} /></p></div></>
            : <p className="np-lead"><Pcts text={n.does.real} refs={refs} /></p>)}
        </div>
        {(img.real || img.cozy) && (
          <WorldImage className={`np-fig np-fig-${img.real?.kind || "art"}`} loading="eager"
            real={img.real && { src: img.real.src, alt: img.real.alt, credit: img.real.credit }}
            cozy={img.cozy && { src: img.cozy.src, alt: img.cozy.alt, w: img.cozy.w, h: img.cozy.h }}
            caption={{ real: img.real?.caption, cozy: img.real ? "An illustration from the Relish atlas garden." : img.real?.caption }} />
        )}
      </section>

      {foods.length > 0 && (
        <section className="np-sec" aria-label="Where to get it">
          <H2 k="foods" />
          <Bars label={`Foods with ${n.name}`}
            rows={foods.map((f) => ({ label: f.food, sa: f.sa, text: <Pcts text={f.amount} refs={cited(f.refs, refs)} />, value: f.bar?.value ?? null, sup: <Sup ids={f.refs} refs={refs} /> }))}
            note={null} />

          <FoodList id={n.id} name={n.name} show={focus === "foods"} />
          <nav className="np-links" data-group="food-links" aria-label="Foods and plate">
            {n.foodLinks.map((f) => ({ ...f, to: ANATOMY_ID[f.id] || f.id })).filter((f) => ANATOMY.has(f.to)).slice(0, 3)
              .map((f) => <Link key={f.id} to={`/foods/${f.to}`}>{f.name}</Link>)}
            <Link to="/plate"><W real="Build a plate with it" cozy="Put it on your plate" /></Link>
          </nav>
        </section>
      )}

      {n.need && n.need.rows.length > 0 && (
        <section className="np-sec" aria-label="How much">
          <H2 k="need" />
          <dl className="np-need">
            {n.need.rows.map((r) => (<div key={r.key}><dt>{r.label}</dt><dd><Pcts text={r.text} refs={cited(n.need.refs, refs)} /></dd></div>))}
          </dl>
          <p className="np-src-line"><W real="Sources" cozy="Where these numbers come from" /> <Sup ids={n.need.refs} refs={refs} /></p>
          {figs.length >= 2 && (
            <Bars label={`How much ${n.name}, to scale`}
              rows={figs.map((r) => ({ label: r.label, text: <Pcts text={r.fig.text} refs={cited(n.need.refs, refs)} />, value: r.fig.value }))} />
          )}
        </section>
      )}

      {n.risk && (
        <section className="np-sec" aria-label="Signs you're short, and who's at risk">
          <H2 k="risk" />
          {n.risk.signs && <p>{n.risk.name && <b>{n.risk.name}. </b>}<Pcts text={n.risk.signs} refs={cited(n.risk.refs, refs)} /> <Sup ids={n.risk.refs} refs={refs} /></p>}
          {n.risk.india && <p><b><W real="In India." cozy="Back home in India:" /></b> <Pcts text={n.risk.india} refs={cited(n.risk.refs, refs)} /> <Sup ids={n.risk.refs} refs={refs} /></p>}
          {cond.length > 0 && (
            <>
              <h3 className="np-h3"><W real="Who needs more" cozy="Who needs a bit extra" /></h3>
              <MoreList items={cond} initial={3} className="np-cond" label={<W real="All situations" cozy="See every situation" />}
                render={(c, i) => (
                  <div key={i} className="np-cond-row">
                    <p className="np-cond-state">{c.state} <Evidence level={c.evidence} /></p>
                    <p className="np-cond-effect"><Pcts text={c.effect} refs={cited(c.refs, refs)} /> <Sup ids={c.refs} refs={refs} /></p>
                  </div>
                )} />
            </>
          )}
        </section>
      )}
    </>
  );
}

function Deep({ n }) {
  const d = n.deep, refs = n.refs;
  const T = (text, ids) => <Pcts text={text} refs={cited(ids, refs)} />;
  // a blank line in the text starts a new paragraph (keeps long bodies under the 80-word paragraph rule)
  // a paragraph over 72 words is split at sentence ends into visible paragraphs (splitLong: every word kept, in order);
  // the citation marks stay at the end of the last one, as before
  const P = ({ text, ids }) => (text ? <>{String(text).split("\n\n").flatMap((t) => splitLong(t, READ)).map((t, i, a) => <p key={i}>{T(t, ids)}{i === a.length - 1 && <> <Sup ids={ids} refs={refs} /></>}</p>)}</> : null);
  return (
    <Fold id="deep" icon="book" title={{ real: "Deep dive: the full atlas entry", cozy: "The nerdy deep dive" }}>
      <div className="np-deep">
        {d.why && <><h3 className="np-h3">Why it matters</h3><p>{T(d.why)}</p></>}
        {d.reactions.length > 0 && (
          <><h3 className="np-h3">What it does, reaction by reaction</h3>
            <ul className="np-list">{d.reactions.map((r, i) => (
              <li key={i}><b>{r.name}</b>{r.role && <>: {T(r.role, r.refs)}</>}{r.enzyme && <>. <i>{r.enzyme}</i></>}{r.where && <>. {T(r.where, r.refs)}</>}{r.cellState && <>. {T(r.cellState, r.refs)}</>}{r.frequency && <>. {T(r.frequency, r.refs)}</>} <Sup ids={r.refs} refs={refs} /></li>
            ))}</ul></>
        )}
        {n.foods.length > 0 && (
          <><h3 className="np-h3">Where to find it</h3>
            <ul className="np-list">{n.foods.map((f, i) => (<li key={i}><b>{f.food}</b>: {T(f.amount, f.refs)}{f.sa && " (South Asian)"} <Sup ids={f.refs} refs={refs} /></li>))}</ul></>
        )}
        {n.need && (
          <><h3 className="np-h3">How much</h3>
            <dl className="np-need">{n.need.rows.map((r) => (<div key={r.key}><dt>{r.label}</dt><dd>{T(r.text, n.need.refs)}</dd></div>))}
              {n.need.turnover && <div><dt>Turnover</dt><dd>{T(n.need.turnover, n.need.refs)}</dd></div>}</dl>
            <p className="np-src-line">Sources <Sup ids={n.need.refs} refs={refs} /></p></>
        )}
        {n.risk?.conditional.length > 0 && (
          <><h3 className="np-h3">When you need more of it</h3>
            <ul className="np-list">{n.risk.conditional.map((c, i) => (<li key={i}><b>{c.state}</b> <Evidence level={c.evidence} />: {T(c.effect, c.refs)} <Sup ids={c.refs} refs={refs} /></li>))}</ul></>
        )}
        {d.deficiency && (
          <><h3 className="np-h3">{d.deficiency.name ? `When it runs short: ${d.deficiency.name}` : "When it runs short"}</h3>
            {d.deficiency.signs && <p>{T(d.deficiency.signs, d.deficiency.refs)}</p>}
            {d.deficiency.global && <p><b>Worldwide.</b> {T(d.deficiency.global, d.deficiency.refs)}</p>}
            {d.deficiency.india && <p><b>India.</b> {T(d.deficiency.india, d.deficiency.refs)}</p>}
            <p className="np-src-line">Sources <Sup ids={d.deficiency.refs} refs={refs} /></p></>
        )}
        {d.excess && <><h3 className="np-h3">Too much</h3><P text={d.excess.text} ids={d.excess.refs} /></>}
        {d.evolution && <><h3 className="np-h3">Why we cannot simply make it</h3><P text={d.evolution.text} ids={d.evolution.refs} /></>}
        {d.concentrators && (
          <><h3 className="np-h3">The creatures that carry it</h3>
            <P text={d.concentrators.text} ids={d.concentrators.refs} />
            {d.concentrators.species.length > 0 && <p className="np-muted">{d.concentrators.species.map((s) => s.latin ? `${s.name} (${s.latin})` : s.name).join(" · ")}</p>}</>
        )}
        {d.ancestry.length > 0 && (
          <><h3 className="np-h3">Ancestry and inheritance</h3>
            {d.ancestry.map((a, i) => (
              <div key={i}><p><b>{T(a.population, a.refs)}</b>{a.verdict && <span className="np-ev">{a.verdict === "supported" ? "Supported" : a.verdict === "mixed" ? "Mixed" : "Not supported"}</span>}</p>
                <P text={a.claim} ids={a.refs} />{a.practical && <p>{T(a.practical, a.refs)}</p>}</div>
            ))}</>
        )}
        {d.deeper.map((x, i) => (<div key={i}><h3 className="np-h3">{x.title}</h3><P text={x.body} ids={x.refs} /></div>))}
        {d.links.length > 0 && <p className="np-muted">Read further: {d.links.map((l, i) => <span key={i}>{i ? " · " : ""}<SourceButton className="src-link" src={{ url: l.url, title: l.label }}>{l.label}</SourceButton></span>)}</p>}
      </div>
    </Fold>
  );
}

function Sources({ refs }) {
  if (!refs.length) return null;
  return (
    <Fold id="sources" icon="source" title={{ real: "Sources", cozy: "Where this comes from" }} meta={`${refs.length}`}>
      <ol className="np-refs">
        {refs.map((r) => (
          <li key={r.n} id={`src-${r.n}`}>
            <span className={`np-tier np-tier-${r.tier}`}>{r.tierLabel}</span>
            <SourceButton className="src-link" src={r}>{r.title}</SourceButton>
            {(r.publisher || r.year) && <span className="np-muted"> · {[r.publisher, r.year].filter(Boolean).join(", ")}</span>}
          </li>
        ))}
      </ol>
    </Fold>
  );
}

// sheetId: the same page inside a pop-up (src/sheet/NutrientSheets.jsx): no top bar, footer, intro or title change
export default function NutrientPage({ sheetId, focus }) {
  const { id: routeId } = useParams();
  const id = sheetId || routeId;
  const bar = sheetId ? null : <TopBar here="/nutrients" />, foot = sheetId ? null : <SiteFooter />;
  const meta = META.get(id);
  const [n, setN] = useState(null), [ref, setRef] = useState(false);
  const [pcts, setPcts] = useState({});
  useEffect(() => {
    let on = true;
    setN(null); setRef(false);
    setPcts({});
    if (meta) Promise.all([loadNutrient(id), PCTS[`./pct/${id}.json`]?.() || {}]).then(([d, p]) => { if (on) { setPcts(p); setN(d); } });
    return () => { on = false; };
  }, [id]);
  useEffect(() => { if (!sheetId) document.title = `${meta ? meta.name : "Nutrient"} · Relish`; }, [meta, sheetId]);

  if (!meta) {
    return (
      <div className="rl-page np-page">
        {bar}
        <PageHead keepLede icon="leaf" kicker="Nutrients" title="We don't have that one" lede={<>Try the <Link to="/nutrients">list of nutrients</Link>.</>} />
        {foot}
      </div>
    );
  }
  const out = isOut(id);
  const rcId = cardForNutrient(id);
  if (!out && !PREVIEW) {
    return (
      <div className="rl-page np-page">
        {bar}
        <PageHead keepLede icon="leaf" kicker={meta.classLabel} title={meta.name}
          lede={{ real: `This article comes out on ${fmtDate(meta.release)}.`, cozy: `This one's still in the oven: it comes out on ${fmtDate(meta.release)}.` }} />
        <main className="rl-narrow"><p><Link className="rl-btn is-ghost" to="/nutrients"><W real="All nutrients" cozy="See the ones that are out" /></Link></p></main>
        {foot}
      </div>
    );
  }

  return (
    <div className="rl-page np-page">
      {bar}
      <PageHead keepLede icon="leaf" kicker={n ? `${n.classLabel} · ${n.statusLabel}` : meta.classLabel} lede={meta.line}
        title={rcId ? <button type="button" className="rc-name" aria-expanded={ref} aria-controls={ref ? "rc-panel" : undefined} onClick={() => setRef(!ref)}>{meta.name}<Icon name="chevron" size={20} /><span className="gl-vh"> : explore it card by card</span></button> : meta.name}>
        {!out && <p className="np-sched">Scheduled · {fmtDate(meta.release)}</p>}
      </PageHead>
      {rcId && ref && <RefPanel id={rcId} />}
      <main className="rl-narrow np-article" aria-busy={!n}>
        {n ? (
          <GlossaryScope resetKey={id}>
          <PctRecords.Provider value={pcts}>
            {!sheetId && <TabIntro key={n.id} n={n} />}
            <Layers focus={focus} n={n} />
            <Deep3 id={id} />
            <div className="np-folds">
              <Deep n={n} />
              <Sources refs={n.refs} />
            </div>
            <nav className="np-links np-end" data-group="end-links" aria-label="More">
              <Link to="/nutrients"><W real="All nutrients" cozy="More nutrients" /></Link>
              <Link to="/plate"><W real="The plate" cozy="Build your plate" /></Link>
              <a href={`/atlas#n=${n.id}`}><W real="In the full atlas" cozy="See it in the big atlas" /></a>
            </nav>
            <NutrientRead id={n.id} name={n.name} />
          </PctRecords.Provider>
          </GlossaryScope>
        ) : <div className="np-skeleton" />}
      </main>
      {foot}
    </div>
  );
}
