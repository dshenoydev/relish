// Small pieces shared by the sections.
import Icon from "../../ui/Icon.jsx";
import { Fold } from "../../ui/Fold.jsx";
import { arr, useLife } from "./data.js";
import { Rich } from "./Text.jsx";

export function Section({ id, n, title, line, data, children }) {
  return (
    <section id={`life-${id}`} className={`lf-section lf-sec-${id}`} aria-labelledby={`life-${id}-h`}>
      <header className="lf-section-head">
        <span className="lf-num" aria-hidden="true">{n}</span>
        <div>
          <h2 id={`life-${id}-h`}>{title}</h2>
          {line && <p>{line}</p>}
        </div>
      </header>
      {children}
    </section>
  );
}

export function CardButton({ id, label, sub, className = "lf-tile" }) {
  const { cards, open } = useLife();
  const c = cards[id];
  if (!c) return null;
  return (
    <button type="button" className={className} onClick={() => open(id)} aria-haspopup="dialog" data-no-gloss>
      <span className="lf-tile-t">{label || c.title}</span>
      {(sub ?? c.line) && <span className="lf-tile-l">{sub ?? c.line}</span>}
    </button>
  );
}

export function Tiles({ ids, title }) {
  const { cards } = useLife();
  const list = [...new Set(arr(ids))].filter((id) => cards[id]);
  if (!list.length) return null;
  return (
    <>
      {title && <h3 className="lf-h3">{title}</h3>}
      <div className="lf-tiles">{list.map((id) => <CardButton key={id} id={id} />)}</div>
    </>
  );
}

/** cards of a section that no picture above already offers, so none is unreachable */
export const rest = (data, used) => arr(data?.cards).map((c) => c.id).filter((id) => !used.includes(id));

/** A ledger note whose record IDs are plain links: write {ID} in the note and list {id, href} in `links`.
 *  Notes without `links` render exactly as before. */
function Note({ text, links }) {
  const map = new Map(arr(links).map((k) => [k.id, k.href]));
  if (!map.size) return <Rich text={text} />;
  return String(text ?? "").split(/\{([^{}]+)\}/).map((p, i) => {
    if (i % 2 === 0) return <Rich key={i} text={p} />;
    const href = map.get(p);
    return href ? <a key={i} href={href} target="_blank" rel="noreferrer">{p}</a> : <Rich key={i} text={`{${p}}`} />;
  });
}

export function Gaps({ data }) {
  const unknown = arr(data?.unknown), ledger = arr(data?.ledger);
  if (!unknown.length && !ledger.length) return null;
  return (
    <div className="lf-gaps">
      {unknown.length > 0 && (
        <Fold level={3} icon={<Icon name="info" size={18} />} title="What we do not know">
          <ul className="lf-list">{unknown.map((u, i) => <li key={i}>{typeof u === "string" ? <Rich text={u} /> : <Note text={u.text} links={u.links} />}</li>)}</ul>
        </Fold>
      )}
      {ledger.length > 0 && (
        <Fold level={3} icon={<Icon name="search" size={18} />} title="Where we looked">
          <ul className="lf-ledger">
            {ledger.map((l, i) => (
              <li key={i}>
                <b>{l.kind}</b>
                <span className={`lf-st lf-st-${String(l.status).split(/[ ,]/)[0]}`}>{l.status}</span>
                {l.note && <small><Note text={l.note} links={l.links} /></small>}
              </li>
            ))}
          </ul>
        </Fold>
      )}
    </div>
  );
}
