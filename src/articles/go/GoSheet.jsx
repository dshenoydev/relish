// The "Let's go" sheet: one place where every step of an article's plan can be done without leaving the page.
// It opens on the week (all three steps, the blocks they ask for, one tap to put them in a calendar) or straight on a
// step. A native <dialog>, so focus is held inside, Escape closes it, and the page behind does not scroll.
import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Icon from "../../ui/Icon.jsx";
import Remind, { fromSaved } from "./Remind.jsx";
import { TOOLS, TIMED, blocksFor, bare } from "./tools.jsx";
import { useGo, toggleDone, stepKey, clearGo, setTalk } from "./store.js";
import { TalkChoice } from "./Talk.jsx";
import { articleUrl } from "../articleExports.js";
import "./go.css";

function Week({ a, steps, slug, url, onStep }) {
  const go = useGo();
  const [blocks, setBlocks] = useState(() => {
    const taken = [];
    return a.arc.plan.flatMap((text, i) => (steps[i] && TIMED.has(steps[i].t) && !steps[i].c ? blocksFor({ step: steps[i], text, slug, i, a, taken }) : []));
  });
  const others = useMemo(() => Object.entries(go.planned).filter(([k]) => !blocks.some((b) => b.id === k)).map(([k, p]) => ({ id: k, ...fromSaved(p) })).filter((b) => b.day != null), [go.planned, blocks]);
  return (
    <div className="go-weekview">
      <ol className="go-steps">
        {a.arc.plan.map((text, i) => {
          const s = steps[i], T = TOOLS[s?.t] || TOOLS.none, done = !!go.done[stepKey(slug, i)];
          return (
            <li key={i} className={done ? "is-done" : ""}>
              <button type="button" className="go-step" onClick={() => onStep(i)}>
                <span className={`go-chip is-${s?.t}`}><Icon name={T.icon} size={13} /> {T.label}</span>
                <span className="go-step-t">{text}</span>
                <Icon name="arrow" size={16} />
              </button>
            </li>
          );
        })}
      </ol>
      {blocks.length > 0 ? <>
        <h3 className="go-h"><Icon name="calendar" size={17} /> Time for it this week</h3>
        <p className="go-fine">A first guess around your day. Drag a block, or change its day and time.</p>
        <Remind blocks={blocks} onChange={setBlocks} url={url} slug={slug} others={others} />
      </> : <p className="go-fine">Nothing in this plan needs a calendar slot. Open a step to do it here.</p>}
    </div>
  );
}

export default function GoSheet({ a, steps, at, onClose }) {
  const ref = useRef(null);
  const [view, setView] = useState(at); // "week" or a step number
  const [wipe, setWipe] = useState(false); // "Clear everything" asks twice
  const titleRef = useRef(null);
  const go = useGo();
  const slug = a.slug, url = articleUrl(a);
  useEffect(() => { const d = ref.current; if (d && !d.open) d.showModal(); return () => { if (d?.open) d.close(); }; }, []);
  useEffect(() => { ref.current?.querySelector(".go-body")?.scrollTo(0, 0); titleRef.current?.focus({ preventScroll: true }); }, [view]);
  const n = a.arc.plan.length;
  const step = typeof view === "number" ? steps[view] : null;
  const T = step ? TOOLS[step.t] || TOOLS.none : null;
  const done = step ? !!go.done[stepKey(slug, view)] : false;
  // rendered at the end of <body>, so the article's own text styles do not reach into the sheet
  return createPortal(
    <dialog ref={ref} className="go-sheet" aria-labelledby="go-title" onClose={onClose} onClick={(e) => { if (e.target === ref.current) ref.current.close(); }}>
      <div className="go-in">
        <header className="go-top">
          {step ? <button type="button" className="go-mini" onClick={() => setView("week")}><Icon name="back" size={14} /> Your week</button> : <span className="go-kicker">Your plan this week</span>}
          <button type="button" className="go-x" onClick={() => ref.current.close()} aria-label="Close and go back to the article"><Icon name="close" size={18} /></button>
        </header>
        <div className="go-body">
          {step ? <>
            <p className="go-count"><span className={`go-chip is-${step.t}`}><Icon name={T.icon} size={13} /> {T.label}</span> Step {view + 1} of {n}</p>
            <h2 id="go-title" ref={titleRef} tabIndex={-1} className="go-title">{a.arc.plan[view]}</h2>
            <p className="go-hint">{T.hint}</p>
            <T.C key={`${slug}:${view}`} step={step} text={a.arc.plan[view]} a={a} slug={slug} i={view} url={url} />
          </> : <>
            <h2 id="go-title" ref={titleRef} tabIndex={-1} className="go-title">Let's go: {a.title}</h2>
            <p className="go-hint">Three steps. Each one opens here, so you never have to leave the page.</p>
            <Week a={a} steps={steps} slug={slug} url={url} onStep={setView} />
            <TalkChoice a={a} where="sheet" />
            <details className="go-how"><summary>What's kept, and where</summary>
              <p><b>Everything stays on this device:</b> your ticks, picks, cards, drawings, notes and times. Relish's servers never see them.</p>
              {wipe ? <p className="go-actions"><span>Delete every tick, pick, card, drawing, note and time on this device? This cannot be undone.</span>
                <button type="button" className="go-mini" onClick={() => { clearGo(); setWipe(false); }}>Yes, delete everything</button>
                <button type="button" className="go-mini" onClick={() => setWipe(false)}>Keep it</button></p>
                : <button type="button" className="go-mini" onClick={() => setWipe(true)}><Icon name="close" size={14} /> Clear everything saved by these tools</button>}
            </details>
          </>}
        </div>
        {step && (
          <footer className="go-foot">
            <button type="button" className="go-mini" disabled={view === 0} onClick={() => setView(view - 1)}><Icon name="back" size={14} /> Back</button>
            <button type="button" className={`go-done${done ? " is-on" : ""}`} aria-pressed={done} onClick={() => toggleDone(stepKey(slug, view))}><Icon name="check" size={16} /> {done ? "Done" : "Mark done"}</button>
            {view < n - 1 ? <button type="button" className="go-mini is-next" onClick={() => setView(view + 1)}>Next <Icon name="arrow" size={14} /></button>
              : <button type="button" className="go-mini is-next" onClick={() => { if (go.talk[slug]) setTalk(slug, true); ref.current.close(); }}>Finish <Icon name="check" size={14} /></button>}
          </footer>
        )}
      </div>
    </dialog>,
    document.body,
  );
}
export { bare };
