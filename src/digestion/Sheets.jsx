// The card sheets. The history stack, term bubbles and source boxes are the food life-cycle's own (../foods/life); the
// body is this page's, because these cards also carry a status label, evidence strength, per-claim status and, for
// enzymes, microbes and animals, their table row.
import { useEffect, useLayoutEffect, useRef } from "react";
import { createPortal } from "react-dom";
import Icon from "../ui/Icon.jsx";
import { useLife } from "../foods/life/data.js";
import { Rich } from "../foods/life/Text.jsx";
import { Cites, Source } from "../foods/life/Sources.jsx";
import { arr, list, text } from "./data.js";
import { Evidence, Items, Name, Status } from "./bits.jsx";
import { GutBar } from "./Animals.jsx";

export function Sheets({ stack, back, home }) {
  const n = stack.length;
  useEffect(() => {
    if (!n) return undefined;
    const root = document.documentElement, was = root.style.overflow;
    root.style.overflow = "hidden";
    const key = (e) => { if (e.key === "Escape") { e.preventDefault(); back(); } };
    window.addEventListener("keydown", key);
    return () => { root.style.overflow = was; window.removeEventListener("keydown", key); };
  }, [n, back]);
  if (!n || typeof document === "undefined") return null;
  return createPortal(
    <div className="lf-sheets dg-sheets">
      <div className="lf-scrim" onClick={back} />
      {stack.map((id, i) => <Sheet key={`${i}:${id}`} id={id} under={stack[i - 1]} level={i} count={n} back={back} home={home} />)}
    </div>, document.body);
}

function Sheet({ id, under, level, count, back, home }) {
  const { cards } = useLife();
  const card = cards[id], box = useRef(null), top = level === count - 1;
  useLayoutEffect(() => { if (top) box.current?.focus({ preventScroll: true }); }, [top]);
  const trap = (e) => {
    if (e.key !== "Tab") return;
    const f = [...box.current.querySelectorAll('button,a[href],summary,input,[tabindex="0"]')].filter((x) => x.offsetParent);
    if (!f.length) return;
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && (document.activeElement === first || document.activeElement === box.current)) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  };
  return (
    <div ref={box} className={`lf-sheet lf-sec-${card?.section || "journey"}${top ? " is-top" : ""}`} role="dialog" aria-modal="true" aria-label={card?.title || "Card"}
      tabIndex={-1} onKeyDown={trap} style={{ "--lf-under": Math.min(count - 1 - level, 3), zIndex: 2 + level }} {...(top ? {} : { inert: "" })}>
      <div className="lf-sheet-bar">
        <button type="button" onClick={back}><Icon name="back" size={18} /> <span>{cards[under]?.title || "Back"}</span></button>
        {level > 0 && <span className="lf-depth">{level + 1} deep</span>}
        <button type="button" aria-label="Close all cards" onClick={level ? home : back}><Icon name="close" size={18} /></button>
      </div>
      <div className="lf-sheet-body">{card ? <CardBody card={card} /> : <p>This card is not written yet.</p>}</div>
    </div>
  );
}

function CardBody({ card }) {
  const { cards, sources } = useLife();
  const paras = [...arr(card.more), ...arr(card.claims)];
  const order = [...new Set([
    ...list(card.src), ...arr(card.facts).flatMap((f) => list(f.src)), ...paras.flatMap((p) => list(p?.src)),
    ...list(card.row?.src), ...list(card.row?.ph?.src),
  ])].filter((s) => sources[s]);
  const links = list(card.links).filter((l) => cards[l]);
  const image = card.microbe?.image;
  return (
    <>
      <h2 className="lf-card-h">{card.title}</h2>
      <p className="dg-badges"><Status s={card.status} always /><Evidence e={card.evidence} /></p>
      {card.line && <p className="lf-card-line"><Rich text={card.line} /></p>}
      <Unknown of={card} />
      {image?.file && (
        <figure className="dg-photo">
          <img src={/^(https?:|\/)/.test(image.file) ? image.file : `/digestion/${image.file}`} alt={card.title} loading="lazy" />
          <figcaption data-no-gloss>
            {image.href ? <a href={image.href} target="_blank" rel="noreferrer">{image.credit || "Source"}</a> : image.credit}
            {image.licence ? `, ${image.licence}` : ""}
          </figcaption>
        </figure>
      )}
      {card.row && <RowFacts r={card.row} order={order} />}
      {card.microbe && <MicrobeFacts m={card.microbe} />}
      {card.fibre && <FibreFacts f={card.fibre} />}
      {card.animal && <AnimalFacts a={card.animal} />}
      {paras.map((p, i) => typeof p === "string"
        ? <p key={i}><Rich text={p} /></p>
        : (
          <div key={i} className={`dg-claim dg-claim-${p.status || "established"}`}>
            <p><Status s={p.status} /> <Rich text={p.text || p.claim} /> <Cites ids={list(p.src)} order={order} /></p>
            <Unknown of={p} />
          </div>
        ))}
      {arr(card.facts).length > 0 && (
        <dl className="lf-facts">
          {card.facts.map((f, i) => (
            <div key={i}>
              <dt><Rich text={f.k} /> <Status s={f.status} /></dt>
              <dd><strong>{f.v}</strong> <Cites ids={list(f.src)} order={order} /></dd>
              <Unknown of={f} />
            </div>
          ))}
        </dl>
      )}
      {card.after && <p className="lf-small">{card.after}</p>}
      {links.length > 0 && (
        <div className="lf-links">
          {links.map((l) => <Name key={l} id={l} className="dg-link">{cards[l].title}</Name>)}
        </div>
      )}
      {card.test?.hypothesis && <Test t={card.test} />}
      {order.length > 0 && (
        <details className="lf-drop">
          <summary>Sources ({order.length})</summary>
          {order.map((s, i) => <div key={s} className="lf-numbered"><b>{i + 1}</b><Source s={sources[s]} /></div>)}
        </details>
      )}
    </>
  );
}

/** what was searched, or who is working on it */
function Unknown({ of }) {
  const who = of.who || of.working || of.workingOn;
  return (
    <>
      {of.status === "not-found" && of.searched && <p className="lf-small"><b>Searched:</b> {text(of.searched)}</p>}
      {of.status === "open" && who && <p className="lf-small"><b>Working on it:</b> <Rich text={text(who)} /></p>}
    </>
  );
}

function Rows({ items }) {
  return (
    <dl className="dg-rows">
      {items.filter(([, v]) => v && (!Array.isArray(v) || v.length)).map(([k, v]) => (
        <div key={k}><dt>{k}</dt><dd>{typeof v === "string" ? <Rich text={v} /> : v}</dd></div>
      ))}
    </dl>
  );
}

function RowFacts({ r, order }) {
  return (
    <>
      <Rows items={[["Works on", text(r.substrate)], ["Bond cut", text(r.bond)], ["Where on the chain", text(r.preference)],
        ["Acidity (pH)", text(r.ph?.optimum) || (r.ph?.lo != null ? `${r.ph.lo} to ${r.ph.hi}` : "")], ["Made in", text(r.madeIn)],
        ["Acts in", text(r.actsIn)], ["Made as", text(r.precursor)], ["Switched on by", text(r.activator)],
        ["Family", text(r.family)], ["Cutting chemistry", text(r.catalytic)]]} />
      <p className="lf-small">Table sources: <Cites ids={[...list(r.src), ...list(r.ph?.src)]} order={order} /></p>
      <Unknown of={r.ph || {}} />
    </>
  );
}

function names(ids) {
  return list(ids).map((x, i) => {
    const isObj = x && typeof x === "object";
    return <span key={i} className="dg-inline"><Name id={isObj ? x.card || x.id : x}>{isObj ? text(x) : undefined}</Name></span>;
  });
}

function MicrobeFacts({ m }) {
  return <Rows items={[["Group (phylum)", text(m.phylum)], ["Shape", [text(m.shape), m.gram && `Gram ${String(m.gram).replace(/^gram[- ]?/i, "")}`].filter(Boolean).join(", ")],
    ["Lives", text(m.where)], ["Eats", text(m.eats)], ["Tools (enzymes)", arr(m.enzymes).length ? text(m.enzymes) : ""],
    ["Makes", arr(m.makes).length ? names(m.makes) : text(m.makes)], ["Also in", text(m.animals)]]} />;
}

function FibreFacts({ f }) {
  return <Rows items={[["Bonds our enzymes cannot cut", text(f["what bonds human enzymes cannot cut"] || f.bonds || f.what)], ["In", text(f.foods)],
    ["Broken down by", arr(f.breakers).length ? names(f.breakers) : ""], ["Enzyme families", text(f.families)]]} />;
}

function AnimalFacts({ a }) {
  return (
    <>
      <GutBar animal={a} />
      <Rows items={[["Parts", arr(a.gut).length ? <ul className="dg-items">{a.gut.map((g, i) => <li key={i}><b>{g.part}</b>: <Rich text={g.job} /></li>)}</ul> : ""],
        ["Microbes", text(a.microbes)], ["Gets from food", text(a.extracts)]]} />
    </>
  );
}

const CONTROLS = [["untreated", "Untouched comparison"], ["negative", "Should show nothing"], ["positive", "Should show something"]];
function Test({ t }) {
  return (
    <details className="lf-drop lf-test">
      <summary>How to test it</summary>
      <p className="lf-hyp"><Rich text={t.hypothesis} /></p>
      {t.procedure && <><h4>Steps</h4><p><Rich text={text(t.procedure)} /></p></>}
      <ul className="lf-controls">
        {CONTROLS.map(([k, label]) => t.controls?.[k]?.what && (
          <li key={k} className={`lf-ctl-${k}`}><b>{label}</b><span>{t.controls[k].what}</span>{t.controls[k].why && <small>{t.controls[k].why}</small>}</li>
        ))}
      </ul>
      {t.readout && <><h4>What you measure</h4><p>{t.readout}</p></>}
      <div className="lf-outcomes">
        {t.ifRight && <p className="is-right"><b>If the idea is right</b>{t.ifRight}</p>}
        {t.ifWrong && <p className="is-wrong"><b>If it is wrong</b>{t.ifWrong}</p>}
      </div>
      {t.cost && <p className="lf-small">Cost and time: {t.cost}</p>}
    </details>
  );
}
