// One article section, v2 (docs/v2-plan.md): plain paragraphs, no scroll-driven beats, highlighter or sticky art.
// Default is the trimmed text for each world (Grounded: Quick, Approachable: Playful/Didi; see voices.js worldVoice);
// "Full version" swaps in the original Didi text. Both worlds' words are in the DOM and CSS picks one (<W>), so the UV
// lens shows the other world's words. Every step keeps its source link in both views, and steps that carry a safety
// line, helpline or a number the trimmed text dropped always show the original words (ArticlePage decides that).
// File name kept from v1 (the "big read" engine) so history stays in one place.
import { W } from "../ui/world.jsx";
import Icon from "../ui/Icon.jsx";
import { lazy, Suspense } from "react";
import SourceButton from "../sources/SourceButton.jsx";
import { useFigs } from "./Figs.jsx";

const PicStrip = lazy(() => import("./pics/PicStrip.jsx"));

/** A source pill. It opens the source panel here (src/sources); `rest` is the sentence on the page that rests on it. */
export function Src({ src, rest }) {
  if (!src?.url) return null;
  return (
    <SourceButton className="ar2-src" src={src} rest={rest}>
      <Icon name="source" size={13} /> <span className="ar2-src-t">{src.title || "Source"}</span>
    </SourceButton>
  );
}

/** `steps`: the original steps (text + resolved fact.src). `real`/`cozy`: the trimmed text per step for each world
 *  (null = that world shows the original). `gloss(variant, text, key)` underlines glossary words per variant. */
export default function SectionText({ steps = [], real, cozy, full, onFull, gloss, k = "", pics, slug }) {
  const figs = useFigs();
  const para = (text, j, variant) => figs(text, (s, key) => gloss(variant, s, key), `${variant}:${k}.${j}`);
  // a step with a picture strip: the pictures lead, the sentence sits under them as one block
  const wrap = (j, p) => (pics?.[`${k}.${j}`]
    ? <div className="ar2-step" key={j}><Suspense fallback={null}><PicStrip strip={pics[`${k}.${j}`]} slug={slug} k={`${k}.${j}`} /></Suspense>{p}</div> : p);
  const short = (
    <div className="ar2-text">
      {steps.map((st, j) => {
        const r = real ? real[j] : st.text, c = cozy ? cozy[j] : st.text;
        return wrap(j, (
          <p key={j} data-g={`${k}.${j}`}>
            {r === c ? para(r, j, real ? "real" : "full") : <W real={para(r, j, "real")} cozy={para(c, j, "cozy")} />}
            {st.fact?.src?.url && <> <Src src={st.fact.src} rest={st.text} /></>}
          </p>
        ));
      })}
    </div>
  );
  const long = (
    <div className="ar2-text is-full">
      {steps.map((st, j) => wrap(j, (
        <p key={j} data-g={`${k}.${j}`}>{para(st.text, j, "full")}{st.fact?.src?.url && <> <Src src={st.fact.src} rest={st.text} /></>}</p>
      )))}
    </div>
  );
  // the toggle exists only in a world whose default text differs from the original
  const btn = (
    <button type="button" className="ar2-full-btn" aria-pressed={!!full} onClick={() => onFull(!full)}>
      <Icon name={full ? "list" : "text"} size={15} />
      {full ? <W real="Short version" cozy="Back to the short one" /> : <W real="Full version" cozy="Read Didi's full version" />}
    </button>
  );
  return (
    <>
      {full ? long : short}
      {(real || cozy) && <W real={real ? btn : null} cozy={cozy ? btn : null} />}
    </>
  );
}
