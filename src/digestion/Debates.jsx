// Live disputes: every side in its own words, with links, and what would settle it. No verdict.
import { useLife } from "../foods/life/data.js";
import { Rich } from "../foods/life/Text.jsx";
import { Cites } from "../foods/life/Sources.jsx";
import { Section, Tiles, Gaps } from "../foods/life/bits.jsx";
import { arr, list, text } from "./data.js";
import { Status } from "./bits.jsx";

export default function Debates({ n, data }) {
  const { sources } = useLife();
  return (
    <Section id="debates" n={n} title={data.title || "Still argued"} line={data.line} data={data}>
      {arr(data.debates).map((d, i) => (
        <details key={d.id || i} className="lf-drop dg-debate">
          <summary><span>{d.question}</span></summary>
          {d.status && <p><Status s={d.status} always /></p>}
          {d.line && <p className="lf-lead"><Rich text={d.line} /></p>}
          <div className="dg-sides">
            {arr(d.sides).map((s, k) => (
              <div key={k}>
                <h4><Rich text={s.position} /></h4>
                <p><Rich text={s.text} /> <Cites ids={list(s.src)} /></p>
                {arr(s.quotes).map((q, j) => (
                  <figure key={j} className="dg-quote">
                    <blockquote>“{q.text}”</blockquote>
                    <figcaption data-no-gloss>
                      {list(q.src).map((id) => sources[id] && <a key={id} href={sources[id].href} target="_blank" rel="noreferrer">{sources[id].label || id}</a>)}
                      {" "}<Cites ids={list(q.src)} />
                    </figcaption>
                  </figure>
                ))}
              </div>
            ))}
          </div>
          {d.settle && <p className="dg-settle"><b>What would settle it</b> <Rich text={text(d.settle)} /></p>}
        </details>
      ))}
      <Tiles ids={arr(data.cards).map((c) => c.id)} title="Cards" />
      <Gaps data={data} />
    </Section>
  );
}
