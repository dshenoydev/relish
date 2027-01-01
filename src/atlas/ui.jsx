import { useState } from "react";
import { has, resolveRefs, imageFor, tierOf, TIERS, allRefs } from "./data";
import Art from "./garden/Illustration";
import { plateArt } from "./garden/art";
import Info from "../ui/Info.jsx";

/** A collapsible section that renders NOTHING when it has no content. This is the guard against empty dropdowns. */
export function Fold({ title, meta, children, open = false, level = 1, when = true }) {
  if (!when) return null;
  const kids = Array.isArray(children) ? children.filter(Boolean) : children;
  if (!kids || (Array.isArray(kids) && kids.length === 0)) return null;
  return (
    <details className={`fold fold-l${level}`} open={open}>
      <summary>
        <span className="fold-title">{title}</span>
        {meta != null && <span className="fold-meta">{meta}</span>}
        <span className="fold-chev" aria-hidden="true" />
      </summary>
      <div className="fold-body">{kids}</div>
    </details>
  );
}

/** Text with blank lines in it becomes one <p> per paragraph (same words, same order). `tail` sits at the end of the last one. */
export function Paras({ text, className = "prose small", tail = null }) {
  const parts = String(text || "").split(/\n\s*\n/).map((s) => s.trim()).filter(Boolean);
  return parts.map((s, i) => (
    <p key={i} className={className}>{s}{i === parts.length - 1 && tail ? <> {tail}</> : null}</p>
  ));
}

export function Refs({ ids, local, inline = false }) {
  const refs = resolveRefs(ids, local);
  if (!refs.length) return null;
  if (inline)
    return (
      <span className="refs-inline">
        {refs.map((r, i) => (
          <a key={r.id + i} href={r.url} target="_blank" rel="noreferrer" title={`${TIERS[tierOf(r)]}: ${r.title}${r.authors ? " · " + r.authors : ""}${r.publisher ? " · " + r.publisher : ""}${r.year ? " · " + r.year : ""}`}>
            [{i + 1}]
          </a>
        ))}
      </span>
    );
  const item = (r) => (
    <li key={r.id}>
      <span className={`cred cred-${tierOf(r)}`}>{TIERS[tierOf(r)]}</span>
      <a href={r.url} target="_blank" rel="noreferrer">{r.title}</a>
      {(r.authors || r.expertise) && <span className="ref-who">{[r.authors, r.expertise].filter(Boolean).join(". ")}</span>}
      <span className="ref-meta">{[r.publisher, r.year].filter(Boolean).join(" · ")}</span>
    </li>
  );
  // long source lists show the first few; the rest stay one tap away (numbering continues)
  const FIRST = 6;
  return (
    <>
      <ol className="refs">{refs.slice(0, FIRST).map(item)}</ol>
      {refs.length > FIRST + 1 && (
        <details className="refs-more">
          <summary>All {refs.length} sources</summary>
          <ol className="refs" start={FIRST + 1}>{refs.slice(FIRST).map(item)}</ol>
        </details>
      )}
      {refs.length === FIRST + 1 && <ol className="refs" start={FIRST + 1}>{refs.slice(FIRST).map(item)}</ol>}
    </>
  );
}

/** A long grid or list: the first `initial` items, then one button to show the rest in place (keeps the grid layout). */
export function MoreGrid({ items, render, initial = 6, className = "", as: Tag = "div", noun = "" }) {
  const [all, setAll] = useState(false);
  const list = items || [];
  const shown = all || list.length <= initial + 1 ? list : list.slice(0, initial);
  return (
    <>
      <Tag className={className}>{shown.map(render)}</Tag>
      {shown.length < list.length && (
        <button type="button" className="more-btn" onClick={() => setAll(true)}>
          Show all {list.length}{noun ? ` ${noun}` : ""} <span className="more-n">+{list.length - shown.length}</span>
        </button>
      )}
    </>
  );
}

/** A sub-section inside a plate: a titled drop-down, closed unless `open`. */
export function Sub({ title, meta, open = false, first = false, children }) {
  return (
    <details className={`subplate sub-fold${first ? " subplate-first" : ""}`} open={open || undefined}>
      <summary>
        <h3 className="subplate-h">{title}</h3>
        {meta != null && <span className="fold-meta">{meta}</span>}
        <span className="fold-chev" aria-hidden="true" />
      </summary>
      <div className="sub-body">{children}</div>
    </details>
  );
}

const EVIDENCE = { strong: "Strong evidence", moderate: "Moderate evidence", weak: "Weak evidence", none: "No good evidence" };
export function Evidence({ level }) {
  if (!level) return null;
  return <span className={`ev ev-${level}`}>{EVIDENCE[level] || level}</span>;
}

const VERDICT = { supported: "Supported", mixed: "Mixed", unsupported: "Not supported" };
export function Verdict({ v }) {
  if (!v) return null;
  return <span className={`verdict v-${v}`}>{VERDICT[v] || v}</span>;
}

/** Circular photographic snapshot resolved from a Wikipedia page title. Renders nothing if no image was resolved. */
export function Snapshot({ wiki, size = 120, alt, className = "" }) {
  const img = imageFor(wiki);
  if (!img) return null;
  return (
    <figure className={`snap ${className}`} style={{ width: size }}>
      <a href={img.page} target="_blank" rel="noreferrer" className="snap-ring" style={{ width: size, height: size }}>
        <img src={img.thumb} alt={alt || wiki} loading="lazy" width={size} height={size} />
      </a>
      <figcaption>
        <a href={img.page} target="_blank" rel="noreferrer">{img.credit || "Wikipedia"}</a>
      </figcaption>
    </figure>
  );
}

export function Structure({ nutrient, size = 132 }) {
  if (nutrient.element) {
    const { symbol, number } = nutrient.element;
    return (
      <div className="element-tile" style={{ width: size, height: size }} aria-label={`Element ${symbol}, atomic number ${number}`}>
        <span className="el-num">{number}</span>
        <span className="el-sym">{symbol}</span>
        <span className="el-name">{nutrient.name}</span>
      </div>
    );
  }
  if (nutrient.pubchemCid) {
    const src = `https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/cid/${nutrient.pubchemCid}/PNG?image_size=300x300`;
    return (
      <a className="structure" href={`https://pubchem.ncbi.nlm.nih.gov/compound/${nutrient.pubchemCid}`} target="_blank" rel="noreferrer"
        style={{ width: size, height: size }} title="Structure from PubChem">
        <img src={src} alt={`Chemical structure of ${nutrient.name}`} loading="lazy" width={size} height={size} />
      </a>
    );
  }
  return (
    <div className="element-tile element-tile-mol" style={{ width: size, height: size }}>
      <span className="el-sym">{nutrient.name.slice(0, 2)}</span>
      <span className="el-name">{nutrient.name}</span>
    </div>
  );
}

export function Text({ children }) {
  if (!has(children)) return null;
  return <p className="prose">{children}</p>;
}

export function Chip({ children, onClick, active, tone }) {
  const cls = `chip${active ? " is-active" : ""}${tone ? " tone-" + tone : ""}`;
  return onClick ? (
    <button type="button" className={cls} onClick={onClick} aria-pressed={!!active}>{children}</button>
  ) : (
    <span className={cls}>{children}</span>
  );
}

// `art` names an illustration in garden/art.js; by default a plate shows "plate-<id>" once that file is ready.
// Each plate is a native <details>: closed it is a one-line preview (numeral, title, kicker, count); open it is the plate.
// AtlasPage's scrollTo/jump open the plate (and any closed ancestor) before scrolling to something inside it.
export function Plate({ n, id, kicker, title, dek, art, meta, open = false, children }) {
  const artName = art === undefined ? plateArt(id) : art;
  return (
    <details className="plate" id={id} open={open || undefined}>
      <summary className="plate-sum">
        <span className="plate-no" aria-hidden="true">{n}</span>
        <span className="plate-text">
          <h2 className="plate-title" aria-label={`Plate ${n}: ${title}`}>{title}</h2>
          {kicker && <span className="plate-kicker">{kicker}</span>}
        </span>
        {meta != null && <span className="plate-meta">{meta}</span>}
        <span className="fold-chev" aria-hidden="true" />
      </summary>
      <div className="plate-body">
        {(dek || artName) && (
          <div className="plate-head">
            {dek && <div className="plate-dek"><Info about={title}>{dek}</Info></div>}
            {artName && <Art name={artName} className="plate-art" />}
          </div>
        )}
        {children}
      </div>
    </details>
  );
}

export function CredibilitySummary() {
  const byTier = [1, 2, 3, 4, 5].map((t) => [t, allRefs.filter((r) => tierOf(r) === t).length]).filter(([, n]) => n > 0);
  if (!byTier.length) return null;
  return (
    <div>
      <p className="prose small">Sources by evidence strength:</p>
      <div className="cred-summary">
        {byTier.map(([t, n]) => (
          <span key={t}><b>{n}</b><span className={`cred cred-${t}`}>{TIERS[t]}</span></span>
        ))}
      </div>
    </div>
  );
}
