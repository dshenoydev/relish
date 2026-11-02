// The two reusable blocks at the end of every article. Text lives in src/content/community.json: edit it once and
// every article updates. Each block's optional `real` object holds the Grounded-world words (same facts, plainer);
// anything it leaves out falls back to the main (Approachable) text. The family-results line is hidden on sensitive
// articles. v2: no springs or tilts; tokens only (src/articles/reader.css).
import { Link } from "react-router-dom";
import COMMUNITY from "../content/community.json";
import { Fold } from "../ui/Fold.jsx";
import { W, WorldIcon } from "../ui/world.jsx";

const Href = ({ href, className, children }) => (/^\//.test(href || "") && !/#/.test(href)
  ? <Link to={href} className={className}>{children}</Link>
  : <a href={href || "/#community"} className={className}>{children}</a>);
// a { real, cozy } pair from a block and its `real` overrides
const pair = (o, k) => ({ real: o.real?.[k] ?? o[k], cozy: o[k] });

export function AgentsCant() {
  const c = COMMUNITY.agentsCant;
  if (!c?.enabled) return null;
  return (
    <Fold icon={<WorldIcon name="people" size={20} />} title={pair(c, "title")} preview={pair(c, "intro")} className="ar2-agents">
      <ul className="ar2-agents-list">
        {(c.items || []).map((x, i) => <li key={i}>{x}</li>)}
      </ul>
      {c.outro && <p className="ar2-agents-outro"><W {...pair(c, "outro")} /></p>}
    </Fold>
  );
}

export function DiyaBlock({ sensitive = false }) {
  const d = COMMUNITY.diya;
  if (!d?.enabled) return null;
  return (
    <section className="ar2-diya" aria-labelledby="ar2-diya-t">
      <div className="ar2-diya-face" aria-hidden="true">{d.photo ? <img src={d.photo} alt="" /> : <span>{(d.name || "D")[0]}</span>}</div>
      <div className="ar2-diya-body">
        <p className="ar2-kicker"><W {...pair(d, "kicker")} /></p>
        <h2 id="ar2-diya-t" className="ar2-h">{d.name}</h2>
        {d.role && <p className="ar2-diya-role">{d.role}</p>}
        <p>{d.bio}{!sensitive && d.results?.text ? ` ${d.results.text}` : ""}</p>
        {!sensitive && d.results?.note && <p className="ar2-fine">{d.results.note}</p>}
        {d.invite && <p className="ar2-diya-invite"><W {...pair(d, "invite")} /></p>}
        <div className="ar2-diya-cta" data-group="diya-cta">
          {d.cta?.label && <Href href={d.cta.href} className="rl-btn">{d.cta.label}</Href>}
          {d.secondary?.label && <Href href={d.secondary.href} className="ar2-link">{d.secondary.label}</Href>}
        </div>
        {d.fineprint && <p className="ar2-fine">{d.fineprint}</p>}
      </div>
    </section>
  );
}
