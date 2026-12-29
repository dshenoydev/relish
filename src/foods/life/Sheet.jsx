// Cards open as sheets over the page and stack. Each open card is one history entry, so Back, the close button, Escape
// and the phone's back gesture all go down exactly one level.
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Icon from "../../ui/Icon.jsx";
import { closeAll as closeWords } from "../../glossary/stack.js";
import { arr, useLife } from "./data.js";
import { Rich } from "./Text.jsx";
import { Cites, Source } from "./Sources.jsx";

export function useStack() {
  const [view, setView] = useState({ ids: [], depth: 0 });
  const openers = useRef([]), depth = useRef(0);
  depth.current = view.depth;
  const open = useCallback((id) => {
    const d = depth.current;
    openers.current[d] = document.activeElement;
    depth.current = d + 1;
    // react-router keeps its own keys in history.state; they are carried over unchanged
    window.history.pushState({ ...window.history.state, lifeDepth: d + 1 }, "");
    setView((v) => ({ ids: [...v.ids.slice(0, d), id], depth: d + 1 }));
  }, []);
  const back = useCallback(() => window.history.back(), []);
  const home = useCallback(() => { if (depth.current) window.history.go(-depth.current); }, []);
  useEffect(() => {
    const pop = (e) => {
      closeWords();
      const want = e.state?.lifeDepth || 0;
      setView((v) => {
        const d = Math.min(want, v.ids.length);
        if (d < v.depth) { const el = openers.current[d]; setTimeout(() => el?.focus?.({ preventScroll: true }), 0); }
        return { ids: v.ids, depth: d };
      });
    };
    window.addEventListener("popstate", pop);
    return () => window.removeEventListener("popstate", pop);
  }, []);
  return { stack: view.ids.slice(0, view.depth), open, back, home };
}

export function Sheets({ stack, back, home }) {
  const n = stack.length;
  useEffect(() => {
    if (!n) return undefined;
    const root = document.documentElement, was = root.style.overflow;
    root.style.overflow = "hidden";
    // an open word card (glossary) stops Escape before it gets here
    const key = (e) => { if (e.key === "Escape") { e.preventDefault(); back(); } };
    window.addEventListener("keydown", key);
    return () => { root.style.overflow = was; window.removeEventListener("keydown", key); };
  }, [n, back]);
  if (!n || typeof document === "undefined") return null;
  return createPortal(
    <div className="lf-sheets">
      <div className="lf-scrim" onClick={back} />
      {stack.map((id, i) => <Sheet key={`${i}:${id}`} id={id} under={stack[i - 1]} level={i} count={n} back={back} home={home} />)}
    </div>, document.body);
}

function Sheet({ id, under, level, count, back, home }) {
  const { cards, open } = useLife();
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
    <div ref={box} className={`lf-sheet lf-sec-${card?.section || "anatomy"}${top ? " is-top" : ""}`} role="dialog" aria-modal="true" aria-label={card?.title || "Card"}
      tabIndex={-1} onKeyDown={trap} style={{ "--lf-under": Math.min(count - 1 - level, 3), zIndex: 2 + level }} {...(top ? {} : { inert: "" })}>
      <div className="lf-sheet-bar">
        <button type="button" onClick={back}><Icon name="back" size={18} /> <span>{cards[under]?.title || "Back"}</span></button>
        {level > 0 && <span className="lf-depth">{level + 1} deep</span>}
        <button type="button" aria-label="Close all cards" onClick={level ? home : back}><Icon name="close" size={18} /></button>
      </div>
      <div className="lf-sheet-body">
        {card ? <CardBody card={card} open={open} /> : <p>This card is not written yet.</p>}
      </div>
    </div>
  );
}

function CardBody({ card, open }) {
  const { cards, sources } = useLife();
  const order = [...new Set([...arr(card.src), ...arr(card.facts).flatMap((f) => arr(f.src))])].filter((s) => sources[s]);
  const links = arr(card.links).filter((l) => cards[l]);
  return (
    <>
      <h2 className="lf-card-h">{card.title}</h2>
      {card.line && <p className="lf-card-line"><Rich text={card.line} /></p>}
      {arr(card.more).map((p, i) => <p key={i}><Rich text={p} /></p>)}
      {arr(card.facts).length > 0 && (
        <dl className="lf-facts">
          {card.facts.map((f, i) => (
            <div key={i}>
              <dt><Rich text={f.k} /></dt>
              <dd><strong>{f.v}</strong> <Cites ids={f.src} order={order} /></dd>
            </div>
          ))}
        </dl>
      )}
      {card.after && <p className="lf-small">{card.after}</p>}
      {links.length > 0 && (
        <div className="lf-links">
          {links.map((l) => <button key={l} type="button" onClick={() => open(l)}>{cards[l].title} <Icon name="arrow" size={14} /></button>)}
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

const CONTROLS = [["untreated", "Untouched comparison"], ["negative", "Should show nothing"], ["positive", "Should show something"]];
function Test({ t }) {
  return (
    <details className="lf-drop lf-test">
      <summary>Test it yourself</summary>
      <p className="lf-hyp"><Rich text={t.hypothesis} /></p>
      {t.procedure && <><h4>Steps</h4><p><Rich text={t.procedure} /></p></>}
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
