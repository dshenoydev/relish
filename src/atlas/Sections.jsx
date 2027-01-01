import { useMemo, useState } from "react";
import {
  species, KINGDOMS, nutrientName, nutrientById, thoughtExperiments, civilizations, hiddenHunger, indiaStates, zones, ancestry,
  labels, nextProtein, has, speciesById, behavior,
} from "./data";
import { Refs, Evidence, Verdict, Snapshot, Chip, Fold, MoreGrid, Paras } from "./ui";
import { KINGDOM_COLOR } from "./WorldMap";

/* ---------------- Hidden hunger ---------------- */
export function HiddenHunger() {
  const stats = hiddenHunger.filter((s) => has(s.stat) && has(s.value));
  if (!stats.length) return null;
  return (
    <div className="hh">
      {stats.map((s, i) => (
        <figure key={i} className="hh-stat">
          <div className="hh-value">{s.value}</div>
          <figcaption>
            <span>{s.stat}</span>
            {has(s.population) && <span className="hh-pop">{s.population}{s.year ? `, ${s.year}` : ""}</span>}
            <Refs ids={s.refs} inline />
          </figcaption>
        </figure>
      ))}
    </div>
  );
}

/* ---------------- India lens ---------------- */
export function IndiaLens({ onOpenNutrient }) {
  const inds = (indiaStates?.indicators || []).filter((x) => x.values && Object.keys(x.values).length > 0);
  const [ind, setInd] = useState(inds[0]?.id || null);
  const cur = inds.find((x) => x.id === ind);
  const rows = cur ? Object.entries(cur.values).filter(([, v]) => typeof v === "number").sort((a, b) => b[1] - a[1]) : [];
  const max = rows.length ? Math.max(...rows.map((r) => r[1])) : 1;
  const iz = zones.filter((z) => z.india);
  const ia = ancestry.filter((a) => /india|south asia|indian/i.test(`${a.population} ${a.claim}`));

  return (
    <div className="india">
      {cur && (
        <div className="india-bars">
          <div className="chips">
            {inds.map((x) => (<Chip key={x.id} active={ind === x.id} onClick={() => setInd(x.id)}>{x.label}</Chip>))}
          </div>
          <p className="prose small">{cur.label} ({cur.unit}), {cur.year}. States ranked highest to lowest. <Refs ids={cur.refs} inline /></p>
          <ol className="bars">
            {rows.map(([state, v]) => (
              <li key={state}>
                <span className="bar-label">{state}</span>
                <span className="bar-track"><span className="bar-fill" style={{ width: `${(v / max) * 100}%` }} /></span>
                <span className="bar-val">{v}</span>
              </li>
            ))}
          </ol>
        </div>
      )}
      <div className="india-cols">
        {iz.length > 0 && (
          <div>
            <h4 className="col-h">Where India's soil and water decide</h4>
            <ul className="india-list">
              {iz.map((z) => (
                <li key={z.id}>
                  <b>{z.name}</b> <button type="button" className="chip" onClick={() => nutrientById.has(z.nutrient) && onOpenNutrient(z.nutrient)}>{nutrientName(z.nutrient)}</button>
                  <p className="prose small">{z.cause} <Refs ids={z.refs} inline /></p>
                </li>
              ))}
            </ul>
          </div>
        )}
        {ia.length > 0 && (
          <div>
            <h4 className="col-h">What ancestry changes</h4>
            <ul className="india-list">
              {ia.map((a) => (
                <li key={a.id}>
                  <b>{a.population}</b> <Verdict v={a.verdict} />
                  <p className="prose small">{a.claim} <Refs ids={a.refs} inline /></p>
                  {has(a.practical) && <p className="prose small anc-practical">{a.practical}</p>}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}

/* ---------------- Living things ---------------- */
export function LivingThings({ onOpenNutrient }) {
  const [kingdom, setKingdom] = useState("all");
  const [nf, setNf] = useState("all");
  const kingdomsPresent = KINGDOMS.filter((k) => species.some((s) => s.kingdom === k));
  const list = species.filter((s) => (kingdom === "all" || s.kingdom === kingdom) && (nf === "all" || (s.nutrients || []).includes(nf)));
  const matrixNutrients = useMemo(() => {
    const c = new Map();
    species.forEach((s) => (s.nutrients || []).forEach((n) => c.set(n, (c.get(n) || 0) + 1)));
    return [...c.entries()].sort((a, b) => b[1] - a[1]).map(([n]) => n).slice(0, 24);
  }, []);
  const [openId, setOpenId] = useState(null);

  if (!species.length) return <p className="empty-note">The field guide is being compiled.</p>;
  return (
    <div className="living">
      <div className="living-controls">
        <div className="chips">
          <Chip active={kingdom === "all"} onClick={() => setKingdom("all")}>Every kingdom</Chip>
          {kingdomsPresent.map((k) => (
            <Chip key={k} active={kingdom === k} onClick={() => setKingdom(k)}><i className="dot dot-sq" style={{ background: KINGDOM_COLOR[k] }} />{k}</Chip>
          ))}
        </div>
        <select value={nf} onChange={(e) => setNf(e.target.value)} aria-label="Filter by nutrient">
          <option value="all">Any nutrient</option>
          {matrixNutrients.map((n) => (<option key={n} value={n}>{nutrientName(n)}</option>))}
        </select>
      </div>

      <MoreGrid className="gallery" items={list} initial={8} noun="living things" render={(s) => (
          <article key={s.id} className={`sp${openId === s.id ? " is-open" : ""}`}>
            <button type="button" className="sp-head" onClick={() => setOpenId(openId === s.id ? null : s.id)} aria-expanded={openId === s.id}>
              <Snapshot wiki={s.wiki} size={104} alt={s.name} />
              <span className="sp-k" style={{ color: KINGDOM_COLOR[s.kingdom] }}>{s.kingdom}{s.group ? ` · ${s.group}` : ""}</span>
              <span className="sp-name">{s.name}</span>
              {has(s.latin) && <span className="latin">{s.latin}</span>}
            </button>
            {openId === s.id && (
              <div className="sp-body">
                {has(s.habitat) && <p className="prose small">{s.habitat}</p>}
                {has(s.system) && <p className="prose small"><b>Machinery.</b> {s.system}</p>}
                {has(s.why) && <p className="prose small"><b>Why.</b> {s.why}</p>}
                <div className="dp-nutrients">
                  {(s.nutrients || []).map((id) => (
                    <button key={id} type="button" className="chip" disabled={!nutrientById.has(id)} onClick={() => onOpenNutrient(id)}>{nutrientName(id)}</button>
                  ))}
                </div>
                <Refs ids={(s.refs || []).map((r) => r.id)} local={s._refs} />
              </div>
            )}
          </article>
        )}
      />

      <Fold title="The concentration matrix: which living things carry which nutrients" level={1} when={matrixNutrients.length > 0}>
        <div className="matrix-wrap">
          <table className="matrix">
            <thead>
              <tr><th />{matrixNutrients.map((n) => (<th key={n}><span>{nutrientName(n)}</span></th>))}</tr>
            </thead>
            <tbody>
              {[...list].sort((a, b) => KINGDOMS.indexOf(a.kingdom) - KINGDOMS.indexOf(b.kingdom)).map((s) => (
                <tr key={s.id}>
                  <th><i className="dot dot-sq" style={{ background: KINGDOM_COLOR[s.kingdom] }} />{s.name}</th>
                  {matrixNutrients.map((n) => (
                    <td key={n}>{(s.nutrients || []).includes(n) ? <span className="mx-dot" style={{ background: KINGDOM_COLOR[s.kingdom] }} title={`${s.name}: ${nutrientName(n)}`} /> : null}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Fold>
    </div>
  );
}

/* ---------------- Thought experiments ---------------- */
const BASIS = { literature: "Documented", mechanism: "Reasoned from mechanism", speculative: "Speculative" };
export function ThoughtExperiments() {
  const list = thoughtExperiments.filter((t) => has(t.title) && has(t.prediction));
  if (!list.length) return null;
  return (
    <div className="tx">
      {list.map((t) => {
        const sp = speciesById.get(t.species);
        return (
          <Fold key={t.id || t.title} title={t.title} meta={BASIS[t.basis] || t.basis} level={2}>
            <div className="tx-body">
              {sp && <Snapshot wiki={sp.wiki} size={84} alt={sp.name} />}
              <div>
                {(has(t.from) || has(t.to)) && <p className="tx-route"><span>{t.from}</span><span className="tx-arrow" aria-hidden="true" /><span>{t.to}</span></p>}
                <Paras text={t.prediction} className="prose" />
                <Refs ids={t.refs} />
              </div>
            </div>
          </Fold>
        );
      })}
    </div>
  );
}

/* ---------------- Civilizations ---------------- */
const CIV_KIND = { isolated: "Cut off", abstaining: "Abstaining by choice", adapted: "Adapted", "historical-deficiency": "Learned by deficiency" };
export function Civilizations({ onOpenNutrient }) {
  const [kind, setKind] = useState("all");
  const kinds = [...new Set(civilizations.map((c) => c.kind))].filter(Boolean);
  const list = civilizations.filter((c) => kind === "all" || c.kind === kind);
  if (!civilizations.length) return <p className="empty-note">The chronicle is being compiled.</p>;
  return (
    <div className="civ">
      <div className="chips">
        <Chip active={kind === "all"} onClick={() => setKind("all")}>All</Chip>
        {kinds.map((k) => (<Chip key={k} active={kind === k} onClick={() => setKind(k)}>{CIV_KIND[k] || k}</Chip>))}
      </div>
      <MoreGrid className="civ-grid" items={list} initial={6} noun="civilizations" render={(c) => (
          <article key={c.id} className={`civ-card k-${c.kind}`}>
            <Snapshot wiki={c.wiki} size={96} alt={c.name} />
            <div className="dp-kicker">{CIV_KIND[c.kind] || c.kind}{c.period ? ` · ${c.period}` : ""}</div>
            <h3 className="civ-name">{c.name}</h3>
            {has(c.story) && <p className="prose small">{c.story}</p>}
            {has(c.lesson) && <p className="prose small civ-lesson">{c.lesson}</p>}
            <div className="dp-nutrients">
              {(c.nutrients || []).map((id) => (<button key={id} type="button" className="chip" disabled={!nutrientById.has(id)} onClick={() => onOpenNutrient(id)}>{nutrientName(id)}</button>))}
            </div>
            <Refs ids={c.refs} inline />
          </article>
        )}
      />
    </div>
  );
}

/* ---------------- Labels & shelf ---------------- */
export function LabelsAndShelf() {
  const rows = labels.rows.filter((r) => has(r.nutrient));
  const acc = labels.accuracy.filter((r) => has(r.finding));
  const shelf = labels.shelfLoss.filter((r) => has(r.food) && has(r.loss));
  if (!rows.length && !acc.length && !shelf.length) return <p className="empty-note">This side study is being compiled.</p>;
  return (
    <div className="labels">
      {rows.length > 0 && (
        <div className="table-wrap">
          <table className="lbl">
            <thead><tr><th>Nutrient</th><th>What adults need (RDA/AI)</th><th>What the label assumes (DV)</th><th>India (ICMR-NIN)</th><th>The gap</th></tr></thead>
            <tbody>
              {rows.map((r, i) => (
                <tr key={i}>
                  <td><b>{nutrientName(r.nutrient)}</b></td><td>{r.rda || "Not set"}</td><td>{r.dv || "Not set"}</td><td>{r.india || "Not set"}</td>
                  <td className="small">{r.note || ""} <Refs ids={r.refs} inline /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <div className="labels-cols">
        {acc.length > 0 && (
          <div>
            <h4 className="col-h">How honest is the label?</h4>
            <ul className="plain">{acc.map((a, i) => (<li key={i}><p className="prose small">{a.finding} <Refs ids={a.refs} inline /></p></li>))}</ul>
          </div>
        )}
        {shelf.length > 0 && (
          <div>
            <h4 className="col-h">From the field to the shelf to the pan</h4>
            <ul className="plain">
              {shelf.map((s, i) => (
                <li key={i}><b>{s.food}</b>, {nutrientName(s.nutrient)}: {s.loss}{has(s.conditions) ? ` (${s.conditions})` : ""} <Refs ids={s.refs} inline /></li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}

/* ---------------- Next protein ---------------- */
export function NextProtein({ onOpenNutrient }) {
  const list = nextProtein.filter((x) => has(x.nutrient) && has(x.claim));
  if (!list.length) return <p className="empty-note">The frontier is being surveyed.</p>;
  return (
    <MoreGrid className="np" items={list} initial={6} noun="candidates" render={(x) => (
        <article key={x.nutrient} className="np-card">
          <div className="np-top">
            <button type="button" className="np-name" onClick={() => nutrientById.has(x.nutrient) && onOpenNutrient(x.nutrient)}>{nutrientName(x.nutrient)}</button>
            <Evidence level={x.evidence} />
          </div>
          <p className="prose">{x.claim}</p>
          {has(x.whyMaybe) && <p className="prose small"><b>Why it might matter.</b> {x.whyMaybe}</p>}
          {has(x.whyNotYet) && <p className="prose small"><b>Why not yet.</b> {x.whyNotYet}</p>}
          <Refs ids={x.refs} inline />
        </article>
      )}
    />
  );
}

/* ---------------- The mind at the table ---------------- */
export function MindAtTable({ onOpenNutrient }) {
  const list = behavior.filter((b) => has(b.title) && has(b.idea));
  if (!list.length) return <p className="empty-note">This plate is being compiled.</p>;
  return (
    <MoreGrid className="mind" items={list} initial={6} noun="barriers" render={(b) => (
        <article key={b.id} className="mind-card">
          <div className="mind-top">
            <Snapshot wiki={b.wiki} size={72} alt={b.title} />
            <div>
              {has(b.field) && <div className="mind-field">{b.field}</div>}
              <h3 className="mind-title">{b.title}</h3>
            </div>
          </div>
          <p className="prose small">{b.idea}</p>
          <div><Evidence level={b.evidence} /></div>
          <Fold title="How it works" level={2} when={has(b.mechanism)}><p className="prose small">{b.mechanism}</p></Fold>
          <Fold title="What to do with it" level={2} when={has(b.practical)}><p className="prose small">{b.practical}</p></Fold>
          {has(b.nutrients) && (
            <div className="dp-nutrients">
              {b.nutrients.map((id) => (<button key={id} type="button" className="chip" disabled={!nutrientById.has(id)} onClick={() => onOpenNutrient(id)}>{nutrientName(id)}</button>))}
            </div>
          )}
          <Fold title="Sources" level={2} when={has(b.refs)}><Refs ids={b.refs} /></Fold>
        </article>
      )}
    />
  );
}
