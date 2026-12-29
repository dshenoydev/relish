// A source, opened where it is cited: who, the exact words relied on, and how much of it was read.
import { useState } from "react";
import { arr, useLife } from "./data.js";
import { Rich } from "./Text.jsx";

const READ = { FULL: "read in full", PART: "read in part", ABSTRACT: "summary (abstract) only", SUMMARY: "a machine digest, not quoted" };

export function Source({ s }) {
  return (
    <div className="lf-source" data-no-gloss>
      <p className="lf-source-label">
        {/^https?:/.test(s.href || "") ? <a href={s.href} target="_blank" rel="noreferrer"><Rich text={s.label || s.href} /></a> : <Rich text={s.label} />}
      </p>
      {s.quote && s.read !== "SUMMARY" && <blockquote>{s.quote}</blockquote>}
      <p className="lf-tags">
        {s.type && <span>{s.type}</span>}
        {s.year && <span>{s.year}</span>}
        {s.read && <span className={`lf-read lf-read-${s.read}`}>{READ[s.read] || s.read}</span>}
      </p>
    </div>
  );
}

/** numbered buttons; the chosen source opens right underneath */
export function Cites({ ids, order }) {
  const { sources } = useLife();
  const [open, setOpen] = useState(null);
  const list = arr(ids).filter((id) => sources[id]);
  if (!list.length) return null;
  return (
    <>
      <span className="lf-cites" data-no-gloss>
        {list.map((id, i) => (
          <button key={id} type="button" aria-expanded={open === id} aria-label={`Source: ${sources[id].label || id}`} onClick={() => setOpen(open === id ? null : id)}>
            {order ? order.indexOf(id) + 1 || i + 1 : i + 1}
          </button>
        ))}
      </span>
      {open && <Source s={sources[open]} />}
    </>
  );
}
