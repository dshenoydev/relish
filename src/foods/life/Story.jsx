// Its life: wild ancestor to breeding to engineering, a season in the orchard, what is left on the fruit, and the road
// to the shop.
import { useState } from "react";
import { arr, num } from "./data.js";
import { Cites } from "./Sources.jsx";
import { Rich } from "./Text.jsx";
import { CardButton, Gaps, Section, Tiles, rest } from "./bits.jsx";
import Orchard from "./Orchard.jsx";
import Truck from "./Truck.jsx";

export default function Story({ genes, orchard, after, n }) {
  return (
    <Section id="life" n={n} title="Its life">
      {genes && <Lineage data={genes} />}
      {orchard && <Orchard data={orchard} />}
      {after && <Road data={after} />}
    </Section>
  );
}

const KINDS = { wild: "Wild ancestor", domestication: "Domestication", breeding: "Breeding", engineered: "Genetic engineering" };
function Lineage({ data }) {
  const timeline = arr(data.timeline), varieties = arr(data.varieties);
  const [show, setShow] = useState("all");
  const list = varieties.filter((v) => show === "all" || (show === "eng") === !!v.engineered);
  const count = varieties.filter((v) => v.engineered).length;
  return (
    <div className="lf-sub lf-sec-genes">
      <h3 className="lf-h3">From wild tree to today</h3>
      {data.line && <p className="lf-lead">{data.line}</p>}
      <ol className="lf-timeline">
        {timeline.map((t) => (
          <li key={t.id} className={`is-${t.kind}`}>
            <p className="lf-when"><span>{KINDS[t.kind] || t.kind}</span> <Rich text={t.when} /></p>
            <CardButton id={t.card} label={t.name} />
            {!data.cards?.some((c) => c.id === t.card) && <p><b>{t.name}</b></p>}
            {arr(t.genes).length > 0 && (
              <details className="lf-drop">
                <summary>Genes: {t.genes.map((g) => g.symbol).join(", ")}</summary>
                <ul className="lf-list">{t.genes.map((g, i) => <li key={i}><b>{g.symbol}</b> <Rich text={g.what} />{g.method && <small>How: <Rich text={g.method} /></small>}</li>)}</ul>
              </details>
            )}
            {t.onSale && <p className="lf-sale">On sale: <Rich text={t.onSale} /></p>}
          </li>
        ))}
      </ol>
      {varieties.length > 0 && (
        <>
          <h3 className="lf-h3">Bred or engineered?</h3>
          <div className="lf-chips">
            {[["all", `All (${varieties.length})`], ["bred", `Bred (${varieties.length - count})`], ["eng", `Engineered (${count})`]].map(([k, l]) => (
              <button key={k} type="button" aria-pressed={show === k} onClick={() => setShow(k)}>{l}</button>
            ))}
          </div>
          <div className="lf-tiles">
            {list.map((v) => <Variety key={v.name} v={v} />)}
          </div>
        </>
      )}
      <Tiles ids={rest(data, timeline.map((t) => t.card))} />
      <Gaps data={data} />
    </div>
  );
}

function Variety({ v }) {
  return (
    <details className={`lf-variety${v.engineered ? " is-eng" : ""}`}>
      <summary><b>{v.name}</b><span>{v.engineered ? "genetically engineered" : "bred"}</span></summary>
      {v.parents && <p>Parents: {v.parents}</p>}
      {v.note && <p><Rich text={v.note} /></p>}
      <VarietySources ids={[].concat(v.src || [])} />
    </details>
  );
}
function VarietySources({ ids }) {
  return ids.length ? <p>Source <Cites ids={ids} /></p> : null;
}

function Road({ data }) {
  const steps = arr(data.steps);
  return (
    <div className="lf-sub lf-sec-after">
      <h3 className="lf-h3">From tree to shop</h3>
      {data.line && <p className="lf-lead">{data.line}</p>}
      <ol className="lf-road">
        {steps.map((s, i) => (
          <li key={s.id || i}>
            <span className="lf-num" aria-hidden="true">{i + 1}</span>
            <CardButton id={s.card} label={s.title} sub={s.line} />
            {!data.cards?.some((c) => c.id === s.card) && <p><b>{s.title}</b> {s.line}</p>}
            {num(s.days) !== null || s.days ? <span className="lf-dur">{num(s.days) !== null ? `${s.days} days` : s.days}</span> : null}
          </li>
        ))}
      </ol>
      {data.truck && <Truck truck={data.truck} />}
      <Tiles ids={rest(data, steps.map((s) => s.card))} />
      <Gaps data={data} />
    </div>
  );
}
