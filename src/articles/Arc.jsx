// The instructive top of an article: the point, the proof, why it happens, what to do this week, and what it means
// for women when the evidence is mostly from men. Data: `arc` in the article JSON (scripts/articles/merge-arc.mjs).
import { W } from "../ui/world.jsx";

const TAG = { "men-only": "Main study: men only", "mostly-men": "Main studies: mostly men", tested: "Women were tested too", "women-only": "Tested in women", unclear: "Who was tested isn't clear" };

function Src({ ids, refs, order }) {
  const l = (ids || []).filter((k) => refs[k]).map((k) => ({ ...refs[k], n: order.indexOf(k) + 1 }));
  if (!l.length) return null;
  return <span className="arc-src">{l.map((r) => <a key={r.url} href={r.url} target="_blank" rel="noopener noreferrer" title={r.title} aria-label={`Source: ${r.title}`}>{r.n}</a>)}</span>;
}

export default function Arc({ arc, refs, gloss }) {
  // One number per paper for the whole block, so "2" always means the same study.
  const order = [...new Set([arc.proof, arc.why, arc.women].flatMap((x) => x?.src || []).filter((k) => refs[k]))];
  const g = (t, k) => <W real={gloss("real", t, k)} cozy={gloss("cozy", t, k)} />;
  return (
    <div className="arc">
      <section className="arc-plan" data-g="plan"><h2><W real="Your plan this week" cozy="Do this, this week" /></h2><ol>{arc.plan.map((x, i) => <li key={i} data-g={`plan.${i}`}>{x}</li>)}</ol></section>
      <p className="arc-point" data-g="point">{arc.point}</p>
      <section data-g="proof"><h2><W real="The proof" cozy="How we know" /></h2><p>{g(arc.proof.text, "arc-p")} <Src ids={arc.proof.src} refs={refs} order={order} /></p></section>
      <section data-g="why"><h2><W real="Why it happens" cozy="What's going on inside" /></h2><p>{g(arc.why.text, "arc-y")} <Src ids={arc.why.src} refs={refs} order={order} /></p></section>
      {arc.women && (
        <section className="arc-women" data-g="women"><h2>For women <span className="arc-tag">{TAG[arc.women.status]}</span></h2>
          <p>{g(arc.women.text, "arc-w")} <Src ids={arc.women.src} refs={refs} order={order} /></p></section>
      )}
    </div>
  );
}
