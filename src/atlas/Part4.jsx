import { useEffect, useMemo, useState } from "react";
import {
  regionsData, minimumData, minimumSolved, timingData, tableData, treatsData, modelsData, costData, groceriesData,
  foodTable, nutrientById, nutrientName, has,
} from "./data";
import { Refs, Evidence, Snapshot, Chip, Fold } from "./ui";

const n0 = (x) => (Number.isFinite(x) ? x : 0);
const fmt = (x, d = 0) => (Number.isFinite(x) ? x.toLocaleString(undefined, { maximumFractionDigits: d }) : "—");

/* ================= Shared section card ================= */
export function SectionCard({ s }) {
  if (!s || !has(s.title)) return null;
  return (
    <article className="sec">
      <h3 className="sec-t">{s.title}</h3>
      {has(s.skim) && <p className="sec-skim">{s.skim}</p>}
      <div className="q-meta"><Evidence level={s.evidence} /></div>
      {has(s.numbers) && (
        <dl className="q-nums">
          {s.numbers.filter((x) => has(x.value)).map((x, i) => <div key={i}><dt>{x.label}</dt><dd>{x.value} <Refs ids={x.refs} inline /></dd></div>)}
        </dl>
      )}
      {has(s.rules) && (
        <ul className="rules">
          {s.rules.filter((r) => has(r.rule)).map((r, i) => (
            <li key={i}><b>{r.rule}</b> {has(r.why) && <span className="prose small">{r.why}</span>} <Evidence level={r.evidence} /> <Refs ids={r.refs} inline /></li>
          ))}
        </ul>
      )}
      {has(s.tryThis) && <p className="q-do"><span>Try this on yourself</span>{s.tryThis}</p>}
      <Fold title="The longer answer" level={2} when={has(s.body)}><p className="prose small">{s.body}</p></Fold>
      <Fold title="Sources" level={2} when={has(s.refs)}><Refs ids={s.refs} /></Fold>
    </article>
  );
}
export function Sections({ list }) {
  const l = (list || []).filter((s) => has(s.title));
  if (!l.length) return null;
  return <div className="secgrid">{l.map((s) => <SectionCard key={s.id || s.title} s={s} />)}</div>;
}

/* ================= Your body, other bodies ================= */
const EXP_KEY = "relish-experiment-v1";
function loadExp() { try { return JSON.parse(localStorage.getItem(EXP_KEY) || "null"); } catch { return null; } }

export function ExperimentTracker({ experiments }) {
  const [state, setState] = useState(loadExp);
  useEffect(() => { try { if (state) localStorage.setItem(EXP_KEY, JSON.stringify(state)); else localStorage.removeItem(EXP_KEY); } catch { /* private mode */ } }, [state]);
  const list = (experiments || []).filter((e) => has(e.title));
  if (!list.length) return null;
  if (!state) {
    return (
      <div className="exp">
        <p className="prose">Pick one change. Live as usual for seven days, then make the change for seven more. Rate a few things each evening. At the end, compare the two weeks. Your answers stay in this browser; nothing is sent anywhere.</p>
        <div className="exp-pick">
          {list.map((e) => (
            <button key={e.id} type="button" className="exp-card" onClick={() => setState({ id: e.id, start: new Date().toISOString().slice(0, 10), days: {} })}>
              <b>{e.title}</b><span>{e.change}</span>
            </button>
          ))}
        </div>
      </div>
    );
  }
  const e = list.find((x) => x.id === state.id) || list[0];
  const measures = (e.measure || ["energy", "sleep", "mood"]).slice(0, 4);
  const dayIndex = Math.min(13, Math.max(0, Math.floor((Date.now() - new Date(state.start).getTime()) / 86400000)));
  const rate = (d, m, v) => setState((s) => ({ ...s, days: { ...s.days, [d]: { ...(s.days[d] || {}), [m]: v } } }));
  const avg = (from, to, m) => { const v = []; for (let d = from; d <= to; d++) if (state.days[d]?.[m]) v.push(state.days[d][m]); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null; };
  return (
    <div className="exp">
      <div className="exp-head">
        <div><div className="dp-kicker">Your experiment</div><h4 className="exp-title">{e.title}</h4><p className="prose small">{e.change}</p></div>
        <button type="button" className="link small" onClick={() => setState(null)}>Choose a different one</button>
      </div>
      <p className="prose small">Day {dayIndex + 1} of 14. {dayIndex < 7 ? "Baseline week: live as usual." : "Change week: make the change."} Rate tonight; you can fill in a missed day.</p>
      <div className="exp-grid" role="table">
        <div className="exp-row exp-hdr" role="row"><span />{Array.from({ length: 14 }).map((_, d) => <span key={d} className={d === 7 ? "exp-split" : ""}>{d + 1}</span>)}</div>
        {measures.map((m) => (
          <div key={m} className="exp-row" role="row">
            <span className="exp-m">{m}</span>
            {Array.from({ length: 14 }).map((_, d) => (
              <select key={d} aria-label={`${m}, day ${d + 1}`} className={d === 7 ? "exp-split" : ""} value={state.days[d]?.[m] || ""} disabled={d > dayIndex} onChange={(ev) => rate(d, m, Number(ev.target.value) || undefined)}>
                <option value="">·</option>{[1, 2, 3, 4, 5].map((v) => <option key={v} value={v}>{v}</option>)}
              </select>
            ))}
          </div>
        ))}
      </div>
      <p className="prose small">1 is poor, 5 is great. There is no streak and nothing to lose by missing a day.</p>
      {dayIndex >= 7 && (
        <dl className="exp-result">
          {measures.map((m) => { const a = avg(0, 6, m), b = avg(7, 13, m); return (
            <div key={m}><dt>{m}</dt><dd>{a == null || b == null ? "Not enough ratings yet" : `${a.toFixed(1)} → ${b.toFixed(1)}`}</dd></div>
          ); })}
        </dl>
      )}
      {has(e.why) && <p className="prose small"><b>Why this one.</b> {e.why} <Refs ids={e.refs} inline /></p>}
    </div>
  );
}

export function ModelsPlate() {
  const m = modelsData;
  if (!m) return <p className="empty-note">This plate is being written.</p>;
  return (
    <div className="models">
      {has(m.intro) && <p className="models-intro">{m.intro}</p>}
      <Sections list={m.sections} />
      <Fold title="Case files: bodies that taught everyone else" meta={`${(m.cases || []).length}`} level={1} open when={has(m.cases)}>
        <div className="case-grid">
          {(m.cases || []).filter((c) => has(c.name)).map((c) => (
            <article key={c.id} className="case">
              <div className="case-top"><Snapshot wiki={c.wiki} size={72} alt={c.name} /><div><div className="dp-kicker">{c.kind}{c.year ? ` · ${c.year}` : ""}</div><h4 className="case-name">{c.name}</h4></div></div>
              {has(c.who) && <p className="prose small"><b>Who.</b> {c.who}</p>}
              {has(c.what) && <p className="prose small">{c.what}</p>}
              {has(c.shows) && <p className="prose small st-comp"><b>What it shows.</b> {c.shows}</p>}
              {has(c.caveat) && <p className="prose small"><b>What it doesn't.</b> {c.caveat}</p>}
              <Refs ids={c.refs} inline />
            </article>
          ))}
        </div>
      </Fold>
      <div className="subplate">
        <h3 className="subplate-h">Run a two-week experiment on yourself</h3>
        <ExperimentTracker experiments={m.experiments} />
      </div>
    </div>
  );
}

/* ================= Fill the gap where you live ================= */
function foodPortionAmount(cf, key) {
  const f = foodTable[cf.food];
  if (!f) return 0;
  const per = key === "omega3" ? n0(f.per100g.ala) + n0(f.per100g.epa) + n0(f.per100g.dha) : n0(f.per100g[CAMEL[key] || key]);
  return (per * n0(cf.portion?.grams)) / 100;
}
// atlas nutrient ids → food-table keys
const CAMEL = { "vitamin-a": "vitaminA", "vitamin-c": "vitaminC", "vitamin-d": "vitaminD", "vitamin-b12": "vitaminB12", "vitamin-k1": "vitaminK", "vitamin-b6": "vitaminB6", folate: "folate", iron: "iron", calcium: "calcium", magnesium: "magnesium", potassium: "potassium", zinc: "zinc", fiber: "fiber", sodium: "sodium", choline: "choline", "omega-3-dha": "omega3", "omega-3-ala": "omega3", "omega-3-epa": "omega3" };
const UNIT = { vitaminA: "µg", vitaminC: "mg", vitaminD: "µg", vitaminB12: "µg", vitaminK: "µg", vitaminB6: "mg", folate: "µg", iron: "mg", calcium: "mg", magnesium: "mg", potassium: "mg", zinc: "mg", fiber: "g", choline: "mg", omega3: "g" };
const FINDABLE = ["iron", "calcium", "vitamin-b12", "vitamin-d", "folate", "vitamin-c", "vitamin-a", "magnesium", "potassium", "zinc", "fiber", "omega-3-dha", "choline", "vitamin-k1"];

function RankedFoods({ nutrient, ids, tag, limit = 8 }) {
  const key = CAMEL[nutrient] || nutrient;
  const pool = (regionsData?.complementFoods || []).filter((c) => foodTable[c.food] && (!ids || ids.includes(c.food)) && (!tag || (c.tags || []).includes(tag)));
  const ranked = pool.map((c) => ({ c, amt: foodPortionAmount(c, nutrient) })).filter((x) => x.amt > 0).sort((a, b) => b.amt - a.amt).slice(0, limit);
  if (!ranked.length) return <p className="prose small">No food in our list carries meaningful {nutrientName(nutrient).toLowerCase()} for this filter.</p>;
  const max = ranked[0].amt;
  return (
    <ul className="ranked">
      {ranked.map(({ c, amt }) => (
        <li key={c.food}>
          <span className="rk-n">{c.label}<em>{c.portion?.label}</em></span>
          <span className="rk-bar"><span style={{ width: `${(amt / max) * 100}%` }} /></span>
          <span className="rk-v">{fmt(amt, amt < 10 ? 1 : 0)} {UNIT[key]}</span>
        </li>
      ))}
    </ul>
  );
}

export function RegionsPlate({ onOpenNutrient }) {
  const r = regionsData;
  const scopes = useMemo(() => [...new Set((r?.regions || []).map((x) => x.scope))], [r]);
  const [scope, setScope] = useState(scopes[0]);
  const list = (r?.regions || []).filter((x) => x.scope === scope);
  const [id, setId] = useState(null);
  useEffect(() => { if (list.length && !list.find((x) => x.id === id)) setId(list[0].id); }, [scope]); // eslint-disable-line
  const reg = (r?.regions || []).find((x) => x.id === id);
  const [nut, setNut] = useState("iron");
  const [tag, setTag] = useState("");
  const tags = useMemo(() => [...new Set((r?.complementFoods || []).flatMap((c) => c.tags || []))].sort(), [r]);
  if (!r) return <p className="empty-note">This plate is being researched.</p>;
  const SCOPE = { "us-region": "US regions", "us-state": "US states", "india-region": "India", country: "Countries and diasporas" };
  return (
    <div className="regions">
      <div className="chips">{scopes.map((s) => <Chip key={s} active={scope === s} onClick={() => setScope(s)}>{SCOPE[s] || s}</Chip>)}</div>
      <div className="reg-pick">{list.map((x) => <button key={x.id} type="button" className={`cp${x.id === id ? " is-active" : ""}`} onClick={() => setId(x.id)}><span className="cp-name">{x.name}</span></button>)}</div>
      {reg && (
        <div className="reg-view">
          <div className="case-top"><Snapshot wiki={reg.wiki} size={84} alt={reg.name} /><div><h3 className="cell-name">{reg.name}</h3>{has(reg.context) && <p className="prose small">{reg.context}</p>}</div></div>
          {has(reg.typical) && <p className="reg-typical"><span className="mini-k">What people eat</span>{reg.typical.map((t) => t.food).join(" · ")}</p>}
          <div className="reg-cols">
            <div>
              <h4 className="col-h">Where the plate runs short</h4>
              {!has(reg.gaps) && <p className="prose small">No sourced regional shortfall; see national data.</p>}
              <ul className="india-list">
                {(reg.gaps || []).map((g, i) => {
                  const comp = (reg.complements || []).find((c) => c.nutrient === g.nutrient);
                  return (
                    <li key={i}>
                      <button type="button" className="an-n" disabled={!nutrientById.has(g.nutrient)} onClick={() => onOpenNutrient(g.nutrient)}>{nutrientName(g.nutrient)}</button> <Evidence level={g.evidence} />
                      <p className="prose small">{g.finding} <Refs ids={g.refs} inline /></p>
                      {comp && (<><p className="prose small st-comp"><b>Fill it with.</b> {comp.why}</p><RankedFoods nutrient={g.nutrient} ids={comp.foods} limit={6} /></>)}
                    </li>
                  );
                })}
              </ul>
            </div>
            {has(reg.strengths) && (
              <div>
                <h4 className="col-h">What it does well</h4>
                <ul className="india-list">{reg.strengths.map((g, i) => <li key={i}><b>{nutrientName(g.nutrient)}</b><p className="prose small">{g.finding} <Refs ids={g.refs} inline /></p></li>)}</ul>
              </div>
            )}
          </div>
        </div>
      )}
      <div className="subplate">
        <h3 className="subplate-h">Fill any gap: what one ordinary portion gives you</h3>
        <div className="gapfind-ctl">
          <label className="ctl"><span>Nutrient</span><select value={nut} onChange={(e) => setNut(e.target.value)}>{FINDABLE.filter((x) => nutrientById.has(x)).map((x) => <option key={x} value={x}>{nutrientName(x)}</option>)}</select></label>
          <label className="ctl"><span>Kitchen</span><select value={tag} onChange={(e) => setTag(e.target.value)}><option value="">Any</option>{tags.map((t) => <option key={t} value={t}>{t.replace(/-/g, " ")}</option>)}</select></label>
        </div>
        <RankedFoods nutrient={nut} tag={tag || null} limit={12} />
        <p className="prose small">Amounts per portion are computed from USDA FoodData Central and India's Food Composition Tables.</p>
      </div>
    </div>
  );
}

/* ================= The bare-minimum three ================= */
const MKEYS = [["protein", "Protein", "g"], ["fiber", "Fibre", "g"], ["iron", "Iron", "mg"], ["calcium", "Calcium", "mg"], ["zinc", "Zinc", "mg"], ["magnesium", "Magnesium", "mg"], ["potassium", "Potassium", "mg"], ["folate", "Folate", "µg"], ["vitaminB12", "B12", "µg"], ["vitaminC", "Vitamin C", "mg"], ["vitaminA", "Vitamin A", "µg"], ["vitaminD", "Vitamin D", "µg"], ["vitaminK", "Vitamin K", "µg"], ["choline", "Choline", "mg"], ["vitaminB6", "B6", "mg"], ["omega3", "Omega-3", "g"]];
function Solution({ sol, label }) {
  if (!sol) return null;
  return (
    <div className="min-sol">
      <div className="min-meals">
        {sol.meals.map((m) => (
          <article key={m.id} className="rot-meal">
            <div className="rot-cuisine">{m.slot} · {m.cuisine}</div>
            <h4 className="rot-dish">{m.name}</h4>
            <ul className="min-items">{m.items.map((it, i) => <li key={i}><span>{it.as || foodTable[it.food]?.name}</span><b>{it.grams} g</b></li>)}</ul>
            {has(m.method) && <p className="prose small">{m.method}</p>}
            {has(m.keeps) && <p className="prose small st-comp">{m.keeps}</p>}
          </article>
        ))}
      </div>
      <ul className="covbars">
        {MKEYS.filter(([k]) => sol.coverage[k] != null).map(([k, l, u]) => {
          const r = sol.coverage[k] / 100;
          const cls = r >= 1 ? "ok" : r >= 0.7 ? "near" : "low";
          return (<li key={k} className={`cb cb-${cls}`}><span className="cb-l">{l}</span><span className="cb-track"><span className="cb-fill" style={{ width: `${(Math.min(1.5, r) / 1.5) * 100}%` }} /><span className="cb-mark" style={{ left: `${100 / 1.5}%` }} /></span><span className="cb-v">{fmt(sol.totals[k], u === "g" ? 0 : 1)} {u}<em> {sol.coverage[k]}%</em></span></li>);
        })}
      </ul>
      {sol.costPerDayUSD != null && <p className="q-do"><span>{label === "budget" ? "The cheapest way to cover the same ground" : "What it costs"}</span>About ${fmt(sol.costPerDayUSD, 2)} a day at US average prices. <Refs ids={[...new Set([...(costData?.prices || []), ...(groceriesData?.prices || [])].map((p) => p.source))]} inline /></p>}
    </div>
  );
}
export function MinimumPlate() {
  const solved = minimumSolved?.solutions || [];
  const [i, setI] = useState(0);
  const [mode, setMode] = useState("complete");
  if (!solved.length) return <p className="empty-note">The solver is still running.</p>;
  const s = solved[i] || solved[0];
  const sol = mode === "budget" && s.budget ? s.budget : s.complete;
  return (
    <div className="minimum">
      <div className="chips">{solved.map((x, k) => <Chip key={x.profile} active={k === i} onClick={() => setI(k)}>{x.label}</Chip>)}</div>
      <div className="seg seg-sm min-mode">
        <button type="button" className={mode === "complete" ? "is-active" : ""} onClick={() => setMode("complete")}>Cover everything</button>
        <button type="button" className={mode === "budget" ? "is-active" : ""} onClick={() => setMode("budget")} disabled={!s.budget}>Cover it cheaply</button>
      </div>
      <p className="prose small">We tried {s.combinationsTried} breakfast × lunch × dinner combinations and let a linear-programming solver choose the grams, aiming at {s.proteinGPerKg} g of protein per kg and every vitamin and mineral target, inside ordinary portions and under the safe upper limits. Anything below 100% is what three repeated meals honestly cannot reach.</p>
      <Solution sol={sol} label={mode} />
      <Sections list={minimumData?.sections} />
    </div>
  );
}

/* ================= When to eat ================= */
const VERDICT = { supported: "Supported", partly: "Partly", untested: "Untested", unsupported: "Not supported" };
export function TimingPlate() {
  const t = timingData;
  if (!t) return <p className="empty-note">This plate is being researched.</p>;
  return (
    <div className="timing">
      <Sections list={t.sections} />
      {has(t.ayurveda) && (
        <div className="subplate">
          <h3 className="subplate-h">Ayurveda, claim by claim</h3>
          {has(t.ayurvedaIntro) && <p className="prose">{t.ayurvedaIntro}</p>}
          <div className="table-wrap">
            <table className="lbl ayur">
              <thead><tr><th>What Ayurveda says</th><th>What the evidence says</th><th>Verdict</th></tr></thead>
              <tbody>
                {t.ayurveda.filter((a) => has(a.claim)).map((a) => (
                  <tr key={a.id}><td>{a.claim}</td><td className="small">{a.science} <Refs ids={a.refs} inline /></td><td><span className={`verdict v-${a.verdict === "supported" ? "supported" : a.verdict === "unsupported" ? "unsupported" : "mixed"}`}>{VERDICT[a.verdict] || a.verdict}</span></td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

/* ================= The body at the table ================= */
export function TablePlate() {
  const t = tableData;
  if (!t) return <p className="empty-note">This plate is being researched.</p>;
  return (
    <div className="tableplate">
      {has(t.digestion) && (
        <Fold title="The journey of a mouthful, and how long each step takes" meta={`${t.digestion.length} stops`} level={1} open>
          <ol className="journey">
            {t.digestion.map((d) => (
              <li key={d.step}><div className="j-no">{d.step}</div><div className="j-place">{d.place}</div>{has(d.timing) && <div className="st-time">{d.timing}</div>}<p className="prose small">{d.text} <Refs ids={d.refs} inline /></p></li>
            ))}
          </ol>
        </Fold>
      )}
      <Sections list={t.sections} />
      {has(t.eatingOut) && (
        <div className="subplate">
          <h3 className="subplate-h">Eating out, by kind of place</h3>
          <div className="case-grid">
            {t.eatingOut.filter((e) => has(e.name)).map((e) => (
              <article key={e.id} className="case">
                <h4 className="case-name">{e.name}</h4>
                {has(e.profile) && <p className="prose small">{e.profile}</p>}
                {has(e.numbers) && <dl className="q-nums">{e.numbers.map((x, i) => <div key={i}><dt>{x.label}</dt><dd>{x.value} <Refs ids={x.refs} inline /></dd></div>)}</dl>}
                {has(e.watch) && <p className="prose small"><b>Watch for.</b> {e.watch}</p>}
                {has(e.doThis) && <p className="q-do"><span>Do this</span>{e.doThis}</p>}
                <Refs ids={e.refs} inline />
              </article>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/* ================= Treats, and the escape room ================= */
export function EscapeRoom({ rooms }) {
  const list = (rooms || []).filter((r) => has(r.thought));
  const [i, setI] = useState(0);
  const [pick, setPick] = useState(null);
  if (!list.length) return null;
  const r = list[i];
  const next = () => { setPick(null); setI((i + 1) % list.length); };
  return (
    <div className="escape">
      <div className="esc-progress" aria-label={`Room ${i + 1} of ${list.length}`}>{list.map((_, k) => <span key={k} className={k === i ? "on" : k < i ? "done" : ""} />)}</div>
      <div className="esc-room">
        <div className="esc-door" aria-hidden="true"><span>{i + 1}</span></div>
        <div>
          <div className="dp-kicker">Room {i + 1} · {r.trigger}</div>
          <p className="esc-thought">“{r.thought}”</p>
          {!pick && (
            <div className="esc-choices">
              <span className="mini-k">What do you do?</span>
              {(r.choices || []).map((c, k) => <button key={k} type="button" className="esc-choice" onClick={() => setPick(c)}>{c.label}</button>)}
            </div>
          )}
          {pick && (
            <div className="esc-reveal">
              <p className="prose"><b>{pick.label}.</b> {pick.outcome}</p>
              <p className="prose small"><b>The trap.</b> {r.trap}</p>
              {has(r.evidence) && <p className="prose small"><b>What the research says.</b> {r.evidence} <Refs ids={r.refs} inline /></p>}
              {has(r.reframe) && <p className="prose small st-comp"><b>Another way to see it.</b> {r.reframe}</p>}
              {has(r.experiment) && <p className="q-do"><span>Test it on yourself</span>{r.experiment}</p>}
              <div className="esc-nav">
                <button type="button" className="btn-line" onClick={() => setPick(null)}>Try a different choice</button>
                <button type="button" className="btn-line" onClick={next}>{i + 1 < list.length ? "Next room" : "Back to the first room"}</button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function TreatsPlate() {
  const t = treatsData;
  if (!t) return <p className="empty-note">This plate is being researched.</p>;
  return (
    <div className="treats">
      <div className="subplate subplate-first">
        <h3 className="subplate-h">The thinking-trap escape room</h3>
        <p className="prose">Each room is a moment you will recognise. Choose what you would really do; every choice is allowed. Then see the pattern behind the thought, and one small test you can run tomorrow.</p>
        <EscapeRoom rooms={t.rooms} />
      </div>
      <Sections list={t.sections} />
      {has(t.nostalgia) && (
        <Fold title="The snacks we grew up on" meta={`${t.nostalgia.length}`} level={1}>
          <div className="nost">
            {t.nostalgia.filter((x) => has(x.snack)).map((x) => (
              <article key={x.snack} className="nost-card"><h4>{x.snack}</h4>{has(x.why) && <p className="prose small">{x.why}</p>}{has(x.doThis) && <p className="prose small st-comp">{x.doThis}</p>}<Refs ids={x.refs} inline /></article>
            ))}
          </div>
        </Fold>
      )}
    </div>
  );
}

/* ================= Cost, and eating away from home ================= */
export function CostPlate() {
  const c = costData;
  if (!c) return <p className="empty-note">This plate is being researched.</p>;
  return (
    <div className="cost">
      <Sections list={c.sections} />
      {has(c.travel) && (
        <div className="subplate">
          <h3 className="subplate-h">Away from home: trips, holidays, getaways</h3>
          <Sections list={c.travel} />
        </div>
      )}
      {has(c.prices) && (
        <Fold title="The price list behind the budget solve" meta={`${c.prices.length + (groceriesData?.prices?.length || 0)} foods`} level={1}>
          <div className="table-wrap">
            <table className="lbl"><thead><tr><th>Food</th><th>Price per 100 g</th><th>Where and when</th></tr></thead>
              <tbody>{[...c.prices, ...(groceriesData?.prices || [])].map((p, i) => <tr key={i}><td>{p.label}</td><td>{p.currency === "INR" ? "₹" : "$"}{fmt(p.pricePer100g, 2)}</td><td className="small">{p.year}{has(p.note) ? ` · ${p.note}` : ""} <Refs ids={[p.source]} inline /></td></tr>)}</tbody>
            </table>
          </div>
        </Fold>
      )}
    </div>
  );
}
