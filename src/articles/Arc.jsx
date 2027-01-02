// The instructive top of an article: the point, the proof, why it happens, what to do this week, and what it means
// for women when the evidence is mostly from men. Data: `arc` in the article JSON (scripts/articles/merge-arc.mjs).
// Each plan step is a button: it opens the tool that fits it, in place (src/articles/go/). The sentence itself is
// never changed, and before the step types load (or without JavaScript) the plan reads as the plain list it was.
import { Figs, useFigs } from "./Figs.jsx";
import { halves } from "./halves.js";
import { lazy, Suspense, useEffect, useState } from "react";
import { W } from "../ui/world.jsx";
import SourceButton from "../sources/SourceButton.jsx";
import Icon from "../ui/Icon.jsx";
import { useGo, stepKey } from "./go/store.js";
import { TalkChoice } from "./go/Talk.jsx";
import { loadSteps } from "./go/steps.js";
import "./go/go.css";
import ActionTools from "./actions/ActionTools.jsx";
import { actionFor } from "./actions/forSituation.js";
import { getVariantBlock } from "../tailor/variants/index.js";
import { useTailorPick } from "../tailor/useTailor.js";
import TailorChip from "../tailor/TailorChip.jsx";

const GoSheet = lazy(() => import("./go/GoSheet.jsx"));
const CookHere = lazy(() => import("./go/CookHere.jsx"));
const PicStrip = lazy(() => import("./pics/PicStrip.jsx"));
const Pic = ({ pics, slug, k }) => (pics?.[k] ? <Suspense fallback={null}><PicStrip strip={pics[k]} slug={slug} k={k} /></Suspense> : null);
const TAG = { "men-only": "Main study: men only", "mostly-men": "Main studies: mostly men", tested: "Women were tested too", "women-only": "Tested in women", unclear: "Who was tested isn't clear" };
// label and icon per step type, kept here so the list does not wait for the tools to download
const CHIP = { choose: ["Choose", "list"], card: ["Write", "type"], stock: ["Stock up", "cart"], shop: ["Shop", "cart"], cook: ["Cook", "bowl"], prep: ["Prep", "clock"],
  eat: ["At the meal", "bowl"], move: ["Move", "run"], reach: ["Call or book", "chat"], say: ["Say it", "chat"], notice: ["Notice", "search"], set: ["Do once", "check"],
  safety: ["For the moment", "info"], none: ["No task", "heart"] };

function Src({ ids, refs, order, rest }) {
  const l = (ids || []).filter((k) => refs[k]).map((k) => ({ ...refs[k], n: order.indexOf(k) + 1 }));
  if (!l.length) return null;
  return <span className="arc-src">{l.map((r) => <SourceButton key={r.url} src={r} n={r.n} rest={rest} />)}</span>;
}

function useSteps(slug) {
  const [steps, setSteps] = useState(null);
  useEffect(() => {
    let live = true;
    loadSteps().then((all) => { if (live) setSteps(all[slug] || null); }).catch(() => {});
    return () => { live = false; };
  }, [slug]);
  return steps;
}

function Plan({ a, pics }) {
  const arc = a.arc;
  const steps = useSteps(a.slug);
  const go = useGo();
  const [open, setOpen] = useState(null); // null, "week" or a step number
  const pick = useTailorPick(a.slug); // the reader's own version of a line, when they chose a situation
  const [seeDefault, setSeeDefault] = useState({}); // plan index -> true when the reader asked for the default text
  useEffect(() => { setSeeDefault({}); }, [pick]); // a new setting starts from the reader's version again
  const ready = !!steps && steps.every(Boolean);
  return (
    <section className={`arc-plan${ready ? " is-go" : ""}`} data-g="plan">
      <h2><W real="Your plan this week" cozy="Do this, this week" /></h2>
      <ol>
        {arc.plan.map((x, i) => {
          const t = pick(`arc.plan.${i}`, x);
          const shown = seeDefault[i] ? t.default : t.text;
          const chip = <TailorChip t={t} showDefault={!!seeDefault[i]} onToggle={() => setSeeDefault((s) => ({ ...s, [i]: !s[i] }))} />;
          const situation = seeDefault[i] ? null : t.situation;
          // the pictures draw the article's own action, so they go when the reader's line is a different one
          const own = actionFor(null, getVariantBlock(a.slug, `arc.plan.${i}`), situation).own;
          const pic = own ? <Pic pics={pics} slug={a.slug} k={`plan.${i}`} /> : null;
          if (!ready) return <li key={i} data-g={`plan.${i}`}>{shown}{chip}{pic}</li>;
          const [label, icon] = CHIP[steps[i].t] || CHIP.none, done = !!go.done[stepKey(a.slug, i)];
          return (
            <li key={i} className={done ? "is-done" : ""}>
              <button type="button" className="arc-step" onClick={() => setOpen(i)} aria-haspopup="dialog">
                <span className="arc-step-t" data-g={`plan.${i}`}>{shown}</span>
                <span className={`go-chip is-${steps[i].t}`}><Icon name={done ? "check" : icon} size={13} /> {done ? "Done" : label}</span>
              </button>
              {chip}
              {pic}
              <ActionTools a={a} i={i} text={shown} strip={pics?.[`plan.${i}`]} situation={situation} />
              {steps[i].t === "cook" && <Suspense fallback={null}><CookHere step={steps[i]} text={shown} /></Suspense>}
            </li>
          );
        })}
      </ol>
      {ready && <button type="button" className="rl-btn arc-go" onClick={() => setOpen("week")} aria-haspopup="dialog"><Icon name="arrow" size={17} /> Let's go</button>}
      <TalkChoice a={a} where="start" />
      {open !== null && <Suspense fallback={null}><GoSheet key={`${a.slug}:${open}`} a={a} steps={steps} at={open} onClose={() => setOpen(null)} /></Suspense>}
    </section>
  );
}

export default function Arc({ a, arc, refs, gloss, pics }) {
  // One number per paper for the whole block, so "2" always means the same study.
  const order = [...new Set([arc.proof, arc.why, arc.women].flatMap((x) => x?.src || []).filter((k) => refs[k]))];
  const figs = useFigs();
  const g = (t, k) => <W real={figs(t, (s, key) => gloss("real", s, key), k)} cozy={figs(t, (s, key) => gloss("cozy", s, key), k)} />;
  // a long claim reads as two short paragraphs; its sources sit at the end of the second
  const paras = (x, k) => halves(x.text, 40).map((t, i, all) => (
    <p key={i}>{g(t, i ? `${k}${i}` : k)} {i === all.length - 1 && <Src ids={x.src} refs={refs} order={order} rest={x.text} />}</p>
  ));
  return (
    <div className="arc">
      {a ? <Plan a={a} pics={pics} /> : <section className="arc-plan" data-g="plan"><h2><W real="Your plan this week" cozy="Do this, this week" /></h2><ol>{arc.plan.map((x, i) => <li key={i} data-g={`plan.${i}`}><Figs text={x} /></li>)}</ol></section>}
      <p className="arc-point" data-g="point">{arc.point}</p>
      <section data-g="proof"><h2><W real="The proof" cozy="How we know" /></h2>{paras(arc.proof, "arc-p")}</section>
      <section data-g="why"><h2><W real="Why it happens" cozy="What's going on inside" /></h2>{paras(arc.why, "arc-y")}</section>
      {arc.women && (
        <section className="arc-women" data-g="women"><h2>For women <span className="arc-tag">{TAG[arc.women.status]}</span></h2>
          {paras(arc.women, "arc-w")}</section>
      )}
    </div>
  );
}
