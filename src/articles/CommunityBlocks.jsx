// The two reusable blocks at the end of every article. Text lives in src/content/community.json: edit it once and
// every article updates. The family-results line is hidden on sensitive articles.
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { useReducedMotion } from "../story/motion";
import COMMUNITY from "../content/community.json";
import { Fold } from "../ui/Fold.jsx";

const pop = (reduced, i = 0) => (reduced ? {} : {
  initial: { opacity: 0, y: 24, rotate: i % 2 ? 1.5 : -1.5 }, whileInView: { opacity: 1, y: 0, rotate: 0 },
  viewport: { once: true, amount: 0.5 }, transition: { type: "spring", stiffness: 220, damping: 18, delay: i * 0.07 },
});

const Href = ({ href, className, children }) => (/^\//.test(href || "") && !/#/.test(href)
  ? <Link to={href} className={className}>{children}</Link>
  : <a href={href || "/#community"} className={className}>{children}</a>);

export function AgentsCant({ folded = false }) {
  const c = COMMUNITY.agentsCant;
  const reduced = useReducedMotion();
  if (!c?.enabled) return null;
  // compact: a fold with the title as its heading and the intro as the preview
  if (folded) return (
    <Fold icon="people" title={c.title} preview={c.intro} className="ar-agents-fold">
      <ul className="ar-agents-list">
        {(c.items || []).map((x, i) => <li key={i}><span aria-hidden="true">✗</span> {x}</li>)}
      </ul>
      {c.outro && <p className="ar-agents-outro">{c.outro}</p>}
    </Fold>
  );
  return (
    <section className="ar-block ar-agents" aria-labelledby="ar-agents-t">
      <span className="st-cp-kicker">{c.kicker}</span>
      <h3 id="ar-agents-t" className="ar-block-title">{c.title}</h3>
      {c.intro && <p className="ar-block-intro">{c.intro}</p>}
      <ul className="ar-agents-list">
        {(c.items || []).map((x, i) => <motion.li key={i} {...pop(reduced, i)}><span aria-hidden="true">✗</span> {x}</motion.li>)}
      </ul>
      {c.outro && <p className="ar-agents-outro">{c.outro}</p>}
    </section>
  );
}

export function DiyaBlock({ sensitive = false }) {
  const d = COMMUNITY.diya;
  const reduced = useReducedMotion();
  if (!d?.enabled) return null;
  return (
    <motion.section className="ar-block ar-diya" aria-labelledby="ar-diya-t" {...pop(reduced)}>
      <div className="ar-diya-face" aria-hidden="true">{d.photo ? <img src={d.photo} alt="" /> : <span>{(d.name || "D")[0]}</span>}</div>
      <div className="ar-diya-body">
        <span className="st-cp-kicker">{d.kicker}</span>
        <h3 id="ar-diya-t" className="ar-block-title">{d.name}</h3>
        {d.role && <p className="ar-diya-role">{d.role}</p>}
        <p className="ar-block-intro">{d.bio}{!sensitive && d.results?.text ? ` ${d.results.text}` : ""}</p>
        {!sensitive && d.results?.note && <p className="ar-diya-note">{d.results.note}</p>}
        {d.invite && <p className="ar-diya-invite">{d.invite}</p>}
        <div className="ar-diya-cta">
          {d.cta?.label && <Href href={d.cta.href} className="st-btn st-btn-ink st-btn-big">{d.cta.label} →</Href>}
          {d.secondary?.label && <Href href={d.secondary.href} className="ar-diya-2">{d.secondary.label}</Href>}
        </div>
        {d.fineprint && <p className="ar-diya-fine">{d.fineprint}</p>}
      </div>
    </motion.section>
  );
}
