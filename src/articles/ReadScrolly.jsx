// One article section, v2 (docs/v2-plan.md): plain paragraphs, no scroll-driven beats, highlighter or sticky art.
// Default is the trimmed text for each world (Grounded: Quick, Approachable: Playful/Didi; see voices.js worldVoice);
// "Full version" swaps in the original Didi text. Both worlds' words are in the DOM and CSS picks one (<W>), so the UV
// lens shows the other world's words. Every step keeps its source link in both views, and steps that carry a safety
// line, helpline or a number the trimmed text dropped always show the original words (ArticlePage decides that).
// File name kept from v1 (the "big read" engine) so history stays in one place.
import { W } from "../ui/world.jsx";
import Icon from "../ui/Icon.jsx";
import Para from "../verbs/Para.jsx";

export function Src({ src }) {
  if (!src?.url) return null;
  return (
    <a className="ar2-src" href={src.url} target="_blank" rel="noopener noreferrer" title={src.title}
      aria-label={`Source: ${src.title || src.url} (opens in a new tab)`}>
      <Icon name="source" size={13} /> <span className="ar2-src-t">{src.title || "Source"}</span>
    </a>
  );
}

/** `steps`: the original steps (text + resolved fact.src). `real`/`cozy`: the trimmed text per step for each world
 *  (null = that world shows the original). `gloss(variant, text, key)` underlines glossary words per variant. */
export default function SectionText({ steps = [], real, cozy, full, onFull, gloss, k = "", slug, mode }) {
  const para = (text, j, variant) => gloss(variant, text, `${variant}:${k}.${j}`);
  const short = (
    <div className="ar2-text">
      {steps.map((st, j) => {
        const r = real ? real[j] : st.text, c = cozy ? cozy[j] : st.text;
        return (
          <Para key={j} slug={slug} k={`${k}.${j}`} text={st.text} mode={mode}>
            {r === c ? para(r, j, real ? "real" : "full") : <W real={para(r, j, "real")} cozy={para(c, j, "cozy")} />}
            {st.fact?.src?.url && <> <Src src={st.fact.src} /></>}
          </Para>
        );
      })}
    </div>
  );
  const long = (
    <div className="ar2-text is-full">
      {steps.map((st, j) => (
        <Para key={j} slug={slug} k={`${k}.${j}`} text={st.text} mode={mode}>{para(st.text, j, "full")}{st.fact?.src?.url && <> <Src src={st.fact.src} /></>}</Para>
      ))}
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
