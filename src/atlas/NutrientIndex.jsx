import { useEffect, useMemo, useState } from "react";
import { nutrients, nutrientClasses, CLASS_LABEL, STATUS_LABEL, has, speciesById, nutrientName } from "./data";
import { Fold, Refs, Evidence, Verdict, Structure, Chip, Text } from "./ui";
import { CascadeTakeaway, Cascade } from "./Part2";

const SITE_LABEL = {
  brain: "Brain", eyes: "Eyes", thyroid: "Thyroid", heart: "Heart", lungs: "Lungs", liver: "Liver", stomach: "Stomach",
  gut: "Gut", pancreas: "Pancreas", kidneys: "Kidneys", adrenals: "Adrenals", bones: "Bones", muscle: "Muscle",
  blood: "Blood", skin: "Skin", immune: "Immune system", reproductive: "Reproductive", nerves: "Nerves", teeth: "Teeth", joints: "Joints",
};
export { SITE_LABEL };

const nd = (v) => (has(v) ? v : <span className="na" title="Not reported in the sources we checked">not documented</span>);

function Reactions({ n }) {
  const rows = (n.reactions || []).filter((r) => has(r.name));
  if (!rows.length) return null;
  return (
    <div className="table-wrap">
      <table className="rx">
        <thead>
          <tr><th>Reaction</th><th>Enzyme / partner</th><th>Where</th><th>Cell state</th><th>How often</th></tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>
              <td><b>{r.name}</b>{has(r.role) && <div className="rx-role">{r.role}</div>}</td>
              <td>{nd(r.enzyme)}</td>
              <td>{nd([r.tissue, r.compartment].filter(has).join(" · "))}</td>
              <td>{nd(r.cellState)}</td>
              <td>{nd(r.frequency)} <Refs ids={r.refs} local={n._refs} inline /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Requirement({ n }) {
  const q = n.requirement;
  if (!has(q)) return null;
  const rows = [
    ["Adults", q.adult], ["India (ICMR-NIN)", q.india], ["Upper limit", q.ul], ["On the label", q.labelDV], ["Turnover", q.turnover],
  ].filter(([, v]) => has(v));
  if (!rows.length) return null;
  return (
    <dl className="req">
      {rows.map(([k, v]) => (<div key={k}><dt>{k}</dt><dd>{v}</dd></div>))}
      {has(q.refs) && <div className="req-refs"><Refs ids={q.refs} local={n._refs} inline /></div>}
    </dl>
  );
}

function NutrientDetail({ n, onMap, onBody, onCell, onPathway }) {
  const foods = (n.foods || []).filter((f) => has(f.food));
  const cond = (n.conditional || []).filter((c) => has(c.state));
  const anc = (n.ancestry || []).filter((a) => has(a.claim));
  const deeper = (n.deeper || []).filter((d) => has(d.title) && has(d.body));
  const concSpecies = (n.concentrators?.species || []).map((id) => speciesById.get(id)).filter(Boolean);
  const links = (n.links || []).filter((l) => has(l.url));

  return (
    <div className="nd">
      <div className="nd-top">
        <Structure nutrient={n} />
        <div className="nd-lede">
          <p className="nd-why">{n.why}</p>
          <CascadeTakeaway nutrientId={n.id} />
          <div className="nd-sites">
            {(n.bodySites || []).map((s) => (
              <Chip key={s} onClick={() => onBody(s)}>{SITE_LABEL[s] || s}</Chip>
            ))}
          </div>
          <div className="nd-actions">
            <button type="button" className="btn-line" onClick={() => onMap(n.id)}>See it on the map</button>
            <button type="button" className="btn-line" onClick={() => onBody(n.bodySites?.[0], n.id)}>Follow it through the body</button>
          </div>
        </div>
        <Requirement n={n} />
      </div>

      <Fold title="What it does, reaction by reaction" meta={`${(n.reactions || []).length}`} level={2} when={has(n.reactions)}>
        <Reactions n={n} />
      </Fold>

      <Cascade nutrientId={n.id} onCell={onCell} onPathway={onPathway} />

      <Fold title="Where to find it" meta={`${foods.length} foods`} level={2} when={foods.length > 0}>
        <ul className="foods">
          {foods.map((f, i) => (
            <li key={i} className={f.southAsian ? "is-sa" : ""}>
              <span className="food-name">{f.food}</span>
              <span className="food-amt">{f.amount}</span>
              {f.southAsian && <span className="sa-tag" title="Common in South Asian kitchens">South Asian</span>}
              <Refs ids={f.refs} local={n._refs} inline />
            </li>
          ))}
        </ul>
      </Fold>

      <Fold title="When you need more of it" meta={`${cond.length}`} level={2} when={cond.length > 0}>
        <ul className="cond">
          {cond.map((c, i) => (
            <li key={i}>
              <div className="cond-state">{c.state} <Evidence level={c.evidence} /></div>
              <div className="cond-effect">{c.effect} <Refs ids={c.refs} local={n._refs} inline /></div>
            </li>
          ))}
        </ul>
      </Fold>

      <Fold title={n.deficiency?.name ? `When it runs short: ${n.deficiency.name}` : "When it runs short"} level={2} when={has(n.deficiency)}>
        <Text>{n.deficiency?.signs}</Text>
        {has(n.deficiency?.global) && <p className="prose"><b>Worldwide.</b> {n.deficiency.global}</p>}
        {has(n.deficiency?.india) && <p className="prose"><b>India.</b> {n.deficiency.india}</p>}
        <Refs ids={n.deficiency?.refs} local={n._refs} />
      </Fold>

      <Fold title="Too much" level={2} when={has(n.excess?.text)}>
        <Text>{n.excess?.text}</Text>
        <Refs ids={n.excess?.refs} local={n._refs} />
      </Fold>

      <Fold title="Why we cannot simply make it" level={2} when={has(n.evolution?.text)}>
        <Text>{n.evolution?.text}</Text>
        <Refs ids={n.evolution?.refs} local={n._refs} />
      </Fold>

      <Fold title="The creatures that carry it" level={2} when={has(n.concentrators?.text) || concSpecies.length > 0}>
        <Text>{n.concentrators?.text}</Text>
        {concSpecies.length > 0 && (
          <div className="conc">
            {concSpecies.map((s) => (<span key={s.id} className="chip tone-k" title={s.latin}>{s.name}</span>))}
          </div>
        )}
        <Refs ids={n.concentrators?.refs} local={n._refs} />
      </Fold>

      <Fold title="Ancestry and inheritance" meta={`${anc.length}`} level={2} when={anc.length > 0}>
        <ul className="anc">
          {anc.map((a, i) => (
            <li key={i}>
              <div className="anc-head"><b>{a.population}</b> <Verdict v={a.verdict} /></div>
              <p className="prose">{a.claim} <Refs ids={a.refs} local={n._refs} inline /></p>
              {has(a.practical) && <p className="prose anc-practical">{a.practical}</p>}
            </li>
          ))}
        </ul>
      </Fold>

      {deeper.map((d, i) => (
        <Fold key={i} title={d.title} level={2}>
          <Text>{d.body}</Text>
          <Refs ids={d.refs} local={n._refs} />
        </Fold>
      ))}

      <Fold title="Sources" meta={`${(n.refs || []).length}`} level={2} when={has(n.refs)}>
        <Refs ids={(n.refs || []).map((r) => r.id)} local={n._refs} />
        {links.length > 0 && (
          <p className="read-more">Read further: {links.map((l, i) => (
            <a key={i} href={l.url} target="_blank" rel="noreferrer">{l.label || l.url}</a>
          ))}</p>
        )}
      </Fold>
    </div>
  );
}

export default function NutrientIndex({ onMap, onBody, onCell, onPathway, focus }) {
  const [cls, setCls] = useState("all");
  const [status, setStatus] = useState("all");
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(() => new Set());
  const [all, setAll] = useState(false);

  useEffect(() => {
    const m = window.location.hash.match(/n=([a-z0-9-]+)/);
    if (m) { setOpen(new Set([m[1]])); setAll(true); }
  }, []);
  useEffect(() => {
    if (focus) { setOpen((s) => new Set([...s, focus])); setAll(true); }
  }, [focus]);

  const list = useMemo(() => {
    const t = q.trim().toLowerCase();
    return nutrients.filter(
      (n) =>
        (cls === "all" || n.class === cls) &&
        (status === "all" || n.status === status) &&
        (!t || [n.name, ...(n.aka || []), n.oneLiner, n.subclass].filter(Boolean).join(" ").toLowerCase().includes(t))
    );
  }, [cls, status, q]);

  const toggle = (id) =>
    setOpen((s) => {
      const next = new Set(s);
      if (next.has(id)) next.delete(id);
      else {
        next.add(id);
        history.replaceState(null, "", `#n=${id}`);
      }
      return next;
    });

  // a preview of the index until the reader filters, searches, asks for all, or arrives at an entry
  const PREVIEW = 8;
  const filtered = !!q.trim() || cls !== "all" || status !== "all";
  const shown = all || filtered || list.length <= PREVIEW + 1 ? list : list.slice(0, PREVIEW);
  const statuses = [...new Set(nutrients.map((n) => n.status))].filter(Boolean);

  if (!nutrients.length) return <p className="empty-note">The index is being compiled.</p>;

  return (
    <div className="index">
      <div className="index-controls">
        <div className="chips" role="group" aria-label="Filter by class">
          <Chip active={cls === "all"} onClick={() => setCls("all")}>All {nutrients.length}</Chip>
          {nutrientClasses.map((c) => (
            <Chip key={c} active={cls === c} onClick={() => setCls(c)}>
              {CLASS_LABEL[c]} <span className="chip-n">{nutrients.filter((n) => n.class === c).length}</span>
            </Chip>
          ))}
        </div>
        <div className="index-row2">
          <label className="search">
            <span className="sr-only">Search nutrients</span>
            <input type="search" placeholder="Search: iron, B12, amla, collagen…" value={q} onChange={(e) => setQ(e.target.value)} />
          </label>
          <select value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filter by status">
            <option value="all">Any status</option>
            {statuses.map((s) => (<option key={s} value={s}>{STATUS_LABEL[s] || s}</option>))}
          </select>
        </div>
      </div>

      <ol className="index-list">
        {shown.map((n) => {
          const isOpen = open.has(n.id);
          return (
            <li key={n.id} id={`n-${n.id}`} className={`nrow cls-${n.class}${isOpen ? " is-open" : ""}`}>
              <button type="button" className="nrow-head" onClick={() => toggle(n.id)} aria-expanded={isOpen}>
                <span className="nrow-glyph" aria-hidden="true">
                  {n.element ? n.element.symbol : n.name.replace(/^(Vitamin |Omega-3 )/, "").slice(0, 3)}
                </span>
                <span className="nrow-name">
                  <span>{n.name}</span>
                  {has(n.aka) && <span className="nrow-aka"><span>{n.aka.slice(0, 2).join(", ")}</span></span>}
                </span>
                <span className="nrow-line">{n.oneLiner}</span>
                <span className={`nrow-status st-${n.status}`}>{STATUS_LABEL[n.status] || n.status}</span>
                <span className="nrow-chev" aria-hidden="true" />
              </button>
              {isOpen && <NutrientDetail n={n} onMap={onMap} onBody={onBody} onCell={onCell} onPathway={onPathway} />}
            </li>
          );
        })}
      </ol>
      {shown.length < list.length && (
        <button type="button" className="more-btn" onClick={() => setAll(true)}>
          Show all {list.length} nutrients <span className="more-n">+{list.length - shown.length}</span>
        </button>
      )}
      {list.length === 0 && <p className="empty-note">Nothing matches “{q}”. Try a food, a mineral, or a body part.</p>}
    </div>
  );
}

export { nutrientName };
