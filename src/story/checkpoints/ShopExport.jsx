// shop-export: the shopping list from the shared plan's first cooking batch (usePlanModel), or the week of the solver's
// three meals. Tick "already have" to drop items; every export sends only what is left. Each item also gets an Amazon
// search link (story-exports.md §4: no cart API, so search is the honest path). Any export plants a fruit.
// Copy shape: { intro, rules: [{ rule, why, src }], success, sourceLabels?: { plan, meals } }
import { useMemo, useState } from "react";
import { CheckpointCard, SourcePill, ExportRow } from "../bits";
import { plant, stash, toggleHave, useGarden } from "../gardenStore";
import { usePlanState, usePlanModel } from "../../atlas/planner/planStore";
import { minimumSolved } from "../../atlas/data";
import { EXPORT_TARGETS, SHOP_TARGETS, shopRows, shopText, shopTitle } from "../exports";
import { Fold } from "../../ui/Fold.jsx";
import Icon from "../../ui/Icon.jsx";
import { labelChecks, mergeChecks } from "../../lib/labelCheck.js";
import { EXPORT_ICONS } from "../scrolly";

const FIRST = 6;

const byPattern = (p) => (p === "vegan" ? "strength-woman-vegan" : ["vegetarian", "eggetarian"].includes(p) ? "strength-woman-vegetarian" : "strength-man-omnivore");
const fmtG = (g) => (g >= 1000 ? `${(Math.round(g / 100) / 10).toLocaleString()} kg` : `${Math.max(1, Math.round(g))} g`);

function mealsWeekRows(pattern) {
  const sols = minimumSolved?.solutions || [];
  const sol = sols.find((x) => x.profile === byPattern(pattern)) || sols[0];
  const acc = new Map();
  for (const m of sol?.complete?.meals || []) for (const it of m.items || []) {
    const name = String(it.as).split(",")[0].replace(/\s*\([^)]*\)/g, "").trim();
    const prev = acc.get(it.food) || { id: it.food, name, display: it.as, grams: 0 };
    prev.grams += it.grams * 7;
    acc.set(it.food, prev);
  }
  return [...acc.values()].map((r) => ({ ...r, grams: Math.round(r.grams) })).sort((a, b) => b.grams - a.grams);
}

export default function ShopExport({ cp, id, ui }) {
  const [s] = usePlanState();
  const model = usePlanModel(s);
  const g = useGarden();
  const [from, setFrom] = useState("plan");
  const [fire, setFire] = useState(0);
  const b = model.plan?.batches?.[0];
  const rows = useMemo(() => (from === "meals" || !b ? mealsWeekRows(s.pattern) : shopRows(b)), [from, b, s.pattern]);
  const left = rows.filter((r) => !g.have[r.id]);
  const title = from === "meals" || !b ? "Relish shopping list: a week of the three meals" : shopTitle(b);
  const check = from === "meals" || !b ? labelChecks(rows.map((r) => r.display)) : mergeChecks([...b.dishes, ...b.addons]);
  const src = cp.sourceLabels || {};
  const amazon = EXPORT_TARGETS.amazon;
  const item = (r) => (
    <li key={r.id} className={g.have[r.id] ? "is-have" : ""}>
      <label>
        <input type="checkbox" checked={!!g.have[r.id]} onChange={() => toggleHave(r.id)} />
        <span className="st-list-name">{r.display}</span>
        <span className="st-list-g">{fmtG(r.grams)}</span>
      </label>
      <a className="st-list-search" href={amazon.search(r.name)} target="_blank" rel="noopener noreferrer" aria-label={`Search Amazon for ${r.name}`}><Icon name="search" size={16} /></a>
    </li>
  );

  return (
    <CheckpointCard kicker={cp.kicker} title={cp.title} intro={cp.intro} success={fire} className="st-cp-shop">
      {Array.isArray(cp.rules) && cp.rules.length > 0 && (
        <Fold icon="info" title={cp.rulesTitle || "Three money rules"} preview={cp.rules[0].rule} className="st-fold" level={4}>
          <ol className="st-rules">
            {cp.rules.map((r, i) => (
              <li key={i}><b>{r.rule}</b> {r.why} <SourcePill src={r.src} /></li>
            ))}
          </ol>
        </Fold>
      )}
      {b && (
        <div className="st-seg" role="tablist" aria-label="Which list">
          <button type="button" role="tab" aria-selected={from === "plan"} className={from === "plan" ? "is-on" : ""} onClick={() => setFrom("plan")}>{src.plan || "My plan's first cook"}</button>
          <button type="button" role="tab" aria-selected={from === "meals"} className={from === "meals" ? "is-on" : ""} onClick={() => setFrom("meals")}>{src.meals || "A week of the three meals"}</button>
        </div>
      )}
      <fieldset className="st-list">
        <legend className="st-list-l"><Icon name="list" size={18} /> {cp.listTitle || "Shopping list"} <span className="st-list-count">{left.length} of {rows.length} left</span></legend>
        <p className="st-list-help">{cp.haveLabel || "Tick what you already have"}</p>
        <ul>{rows.slice(0, FIRST).map(item)}</ul>
        {rows.length > FIRST && (
          <details className="st-list-more">
            <summary className="st-list-more-btn">Show all ({rows.length - FIRST} more) <Icon name="chevron" size={16} /></summary>
            <ul>{rows.slice(FIRST).map(item)}</ul>
          </details>
        )}
      </fieldset>
      {check.length > 0 && <p className="st-cp-note">Check the label: {check.join("; ")}.</p>}
      <Fold icon="share" title={cp.takeTitle || "Send the list"} preview={cp.takePreview} className="st-fold st-take" level={4}>
        <ExportRow ids={SHOP_TARGETS} ui={ui} icons={EXPORT_ICONS}
          getPayload={() => ({ title, text: shopText(left, title, check), items: left, slug: "relish-shopping-list" })}
          onDone={() => { plant(id, "fruit"); stash("shop", { title, text: shopText(left, title, check), kind: "shop" }); setFire((f) => f + 1); }} />
      </Fold>
    </CheckpointCard>
  );
}
