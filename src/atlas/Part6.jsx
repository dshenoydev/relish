// Part 6 plates: mythbusters, appetite and schedules, creator treats, recipe triage, grocery channels,
// and the household. Each renders nothing until its data file exists.
import { useMemo, useState } from "react";
import { mythsData, appetiteData, shortsData, triageData, groceriesData, householdData, kitchenData, has, usesPowder } from "./data";
import { Refs, Evidence, Chip, Fold } from "./ui";
import { Sections } from "./Part4";

const Empty = ({ what }) => <p className="empty-note">{what} is being researched.</p>;

/* ================= Mythbusters ================= */
const VERDICTS = [
  ["busted", "Busted"], ["mostly-false", "Mostly false"], ["partly-true", "Partly true"],
  ["mostly-true", "Mostly true"], ["true", "True"], ["unsettled", "Nobody knows yet"],
];
const VERDICT_LABEL = Object.fromEntries(VERDICTS);
const HARM = { money: "Costs money, not health", "displaces-food": "Can crowd out real food", "risky-for-some": "Risky for some people", dangerous: "Can be dangerous" };

export function MythsPlate() {
  const d = mythsData;
  const [cat, setCat] = useState("all");
  const [verdict, setVerdict] = useState("all");
  const [q, setQ] = useState("");
  const list = useMemo(() => (d?.myths || []).filter((m) =>
    (cat === "all" || m.category === cat) && (verdict === "all" || m.verdict === verdict) &&
    (!q || `${m.claim} ${m.truth} ${m.origin || ""}`.toLowerCase().includes(q.toLowerCase()))), [d, cat, verdict, q]);
  if (!d) return <Empty what="The mythbusters file" />;
  return (
    <div className="myths">
      {has(d.intro) && <p className="prose">{d.intro}</p>}
      <div className="myth-filters">
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search a claim, e.g. lemon water" aria-label="Search myths" />
        <div className="chips">
          <Chip active={cat === "all"} onClick={() => setCat("all")}>All</Chip>
          {(d.categories || []).map((c) => <Chip key={c.id} active={cat === c.id} onClick={() => setCat(c.id)}>{c.label}</Chip>)}
        </div>
        <div className="chips">
          <Chip active={verdict === "all"} onClick={() => setVerdict("all")}>Any verdict</Chip>
          {VERDICTS.filter(([k]) => d.myths.some((m) => m.verdict === k)).map(([k, l]) => <Chip key={k} active={verdict === k} onClick={() => setVerdict(k)}>{l}</Chip>)}
        </div>
      </div>
      <p className="prose small">{list.length} of {d.myths.length} claims.</p>
      <div className="mythgrid">
        {list.map((m) => (
          <article key={m.id} className={`myth v-${m.verdict}`}>
            <div className="myth-top"><span className="myth-v">{VERDICT_LABEL[m.verdict] || m.verdict}</span>{has(m.era) && <span className="myth-era">{m.era}</span>}</div>
            <h4 className="myth-claim">“{m.claim}”</h4>
            <p className="prose small">{m.truth}</p>
            {has(m.kernel) && <p className="myth-kernel"><span>The grain of truth</span>{m.kernel}</p>}
            {m.harm && m.harm !== "none" && <p className="myth-harm">{HARM[m.harm] || m.harm}{has(m.who) ? `: ${m.who}` : ""}</p>}
            <div className="q-meta"><Evidence level={m.evidence} /> <Refs ids={m.refs} inline /></div>
            <Fold title="Where it came from" level={2} when={has(m.origin)}><p className="prose small">{m.origin}</p></Fold>
          </article>
        ))}
      </div>
    </div>
  );
}

/* ================= Hunger, fullness, fasting, and your schedule ================= */
function Scenario({ s }) {
  return (
    <article className="scen">
      <h4 className="scen-t">{s.title}</h4>
      {has(s.situation) && <p className="prose small">{s.situation}</p>}
      {has(s.timeline) && (
        <ol className="tl">{s.timeline.map((t, i) => <li key={i}><b>{t.time}</b> {t.event}</li>)}</ol>
      )}
      {has(s.options) && (
        <div className="scen-opts">
          {s.options.map((o, i) => (
            <div key={i} className="scen-opt">
              <b>{o.label}</b>
              {has(o.what) && <span className="prose small">{o.what}</span>}
              {has(o.whenFine) && <span className="prose small"><em>Fine when:</em> {o.whenFine}</span>}
              {has(o.watch) && <span className="prose small"><em>Watch:</em> {o.watch}</span>}
            </div>
          ))}
        </div>
      )}
      {has(s.bestBet) && <p className="q-do"><span>Best bet</span>{s.bestBet}</p>}
      {has(s.math) && <p className="scen-math"><span>The arithmetic</span>{s.math}</p>}
      <Refs ids={s.refs} inline />
    </article>
  );
}

function Persona({ p }) {
  return (
    <article className="persona">
      <h4 className="persona-n">{p.name}</h4>
      {has(p.day) && <p className="prose small">{p.day}</p>}
      {has(p.schedule) && (
        <table className="sched">
          <tbody>{p.schedule.map((r, i) => <tr key={i}><th>{r.time}</th><td>{r.what}{has(r.food) && <em> · {r.food}</em>}</td></tr>)}</tbody>
        </table>
      )}
      {has(p.challenges) && <p className="prose small"><b>Hard parts:</b> {p.challenges.join("; ")}.</p>}
      {has(p.rules) && (
        <ul className="rules">{p.rules.filter((r) => has(r.rule)).map((r, i) => <li key={i}><b>{r.rule}</b> {has(r.why) && <span className="prose small">{r.why}</span>} <Evidence level={r.evidence} /> <Refs ids={r.refs} inline /></li>)}</ul>
      )}
      {has(p.packing) && <p className="q-do"><span>Packing</span>{p.packing}</p>}
      <Refs ids={p.refs} inline />
    </article>
  );
}

export function AppetitePlate() {
  const d = appetiteData;
  const [who, setWho] = useState(0);
  if (!d) return <Empty what="The hunger and fasting file" />;
  const personas = d.personas || [];
  return (
    <div>
      {has(d.intro) && <p className="prose">{d.intro}</p>}
      <Sections list={d.sections} />
      {has(d.scenarios) && (
        <div className="subplate">
          <h3 className="subplate-h">When the day goes differently</h3>
          <div className="scengrid">{d.scenarios.map((s) => <Scenario key={s.id} s={s} />)}</div>
        </div>
      )}
      {personas.length > 0 && (
        <div className="subplate">
          <h3 className="subplate-h">Days that look like yours</h3>
          <div className="chips">{personas.map((p, i) => <Chip key={p.id} active={who === i} onClick={() => setWho(i)}>{p.name}</Chip>)}</div>
          {personas[who] && <Persona p={personas[who]} />}
        </div>
      )}
    </div>
  );
}

/* ================= Creator treats (official embeds only) ================= */
function Embed({ s }) {
  const [on, setOn] = useState(false);
  if (s.platform === "youtube" && s.embedId) {
    return on ? (
      <iframe className="short-frame" src={`https://www.youtube-nocookie.com/embed/${s.embedId}?autoplay=1`} title={s.title}
        allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen loading="lazy" />
    ) : (
      <button type="button" className="short-thumb" onClick={() => setOn(true)} aria-label={`Play ${s.title}`}>
        {s.thumbnail && <img src={s.thumbnail} alt="" loading="lazy" />}<span className="short-play">▶</span>
      </button>
    );
  }
  return <a className="short-thumb short-link" href={s.url} target="_blank" rel="noreferrer">Watch on {s.platform === "tiktok" ? "TikTok" : "the creator's page"}</a>;
}

export function ShortsPlate() {
  const d = shortsData;
  const [cuisine, setCuisine] = useState("all");
  if (!d) return <Empty what="The creator treats file" />;
  const shorts = d.shorts || [];
  const cuisines = [...new Set(shorts.map((s) => s.cuisine).filter(Boolean))];
  const list = shorts.filter((s) => cuisine === "all" || s.cuisine === cuisine);
  return (
    <div>
      <Sections list={d.sections} />
      <div className="subplate">
        <h3 className="subplate-h">Treats worth making</h3>
        <p className="prose small">Videos play from the creator's own channel. Ingredients come from the recipe the creator wrote down; the steps are ours. The plan builder can slot these in as extras.</p>
        <div className="chips">
          <Chip active={cuisine === "all"} onClick={() => setCuisine("all")}>All</Chip>
          {cuisines.map((c) => <Chip key={c} active={cuisine === c} onClick={() => setCuisine(c)}>{c}</Chip>)}
        </div>
        <div className="shortgrid">
          {list.map((s) => (
            <article key={s.id} className="short">
              <Embed s={s} />
              <h4 className="dish-name">{s.title}</h4>
              <div className="dish-meta"><span>{s.creator}</span>{s.cuisine && <span>{s.cuisine}</span>}{s.servings && <span>makes {s.servings}</span>}</div>
              {has(s.creatorClaim) && <p className="prose small"><em>The creator says:</em> {s.creatorClaim}</p>}
              {usesPowder(s) && <p className="myth-harm">Uses protein powder. Relish recommends food, not supplements, so this one stays out of your plan; a whole-food version swaps in Greek yogurt, ricotta or paneer and carries less protein.</p>}
              {/#ad|brand/i.test(s.recipeWhere || "") && <p className="prose small"><em>Sponsored:</em> {s.recipeWhere}</p>}
              {has(s.why) && <p className="prose small">{s.why}</p>}
              <Fold title="Ingredients and steps" level={2} when={has(s.ingredients)}>
                <ul className="shop">{s.ingredients.map((g, i) => <li key={i}><span>{g.as}</span><b>{Math.round(g.grams)} g</b></li>)}</ul>
                {has(s.steps) && <ol className="dish-steps">{s.steps.map((x, i) => <li key={i}>{x}</li>)}</ol>}
                {has(s.recipeSource) && <p className="prose small"><a href={s.recipeSource} target="_blank" rel="noreferrer">The creator's written recipe</a></p>}
              </Fold>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ================= When not to listen to a recipe ================= */
export function TriagePlate() {
  const d = triageData;
  if (!d) return <Empty what="The recipe triage file" />;
  return (
    <div>
      <Sections list={d.sections} />
      {has(d.dropFirst) && (
        <div className="subplate">
          <h3 className="subplate-h">When things hit the fan, drop these first</h3>
          <ol className="dropfirst">
            {[...d.dropFirst].sort((a, b) => a.rank - b.rank).map((x) => (
              <li key={x.rank}><b>{x.item}</b>{has(x.keep) && <span className="df-keep">Keep: {x.keep}</span>} {has(x.why) && <span className="prose small">{x.why}</span>} <Refs ids={x.refs} inline /></li>
            ))}
          </ol>
        </div>
      )}
      {has(d.cookTypes) && (
        <div className="subplate">
          <h3 className="subplate-h">Which cook are you?</h3>
          <div className="secgrid">
            {d.cookTypes.map((c) => (
              <article key={c.id} className="sec">
                <h3 className="sec-t">{c.name}</h3>
                {has(c.portrait) && <p className="sec-skim">{c.portrait}</p>}
                {has(c.timePerWeek) && <p className="prose small"><b>Time:</b> {c.timePerWeek}</p>}
                {has(c.strategy) && <p className="prose small">{c.strategy}</p>}
                {has(c.pitfalls) && <p className="prose small"><em>Watch for:</em> {c.pitfalls}</p>}
                <Refs ids={c.refs} inline />
              </article>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/* ================= Where to buy groceries, and the household ================= */
export function GroceriesPlate() {
  const g = groceriesData, h = householdData, k = kitchenData;
  if (!g && !h && !k) return <Empty what="The groceries and household file" />;
  return (
    <div>
      {has(g?.channels) && (
        <div className="chan-grid">
          {g.channels.map((c) => (
            <article key={c.id} className="sec">
              <h3 className="sec-t">{c.name}</h3>
              {has(c.howPricesWork) && <p className="prose small">{c.howPricesWork}</p>}
              {has(c.numbers) && <dl className="q-nums">{c.numbers.filter((x) => has(x.value)).map((x, i) => <div key={i}><dt>{x.label}</dt><dd>{x.value} <Refs ids={x.refs} inline /></dd></div>)}</dl>}
              {has(c.bestFor) && <p className="prose small"><b>Best for:</b> {c.bestFor}</p>}
              {has(c.watch) && <p className="prose small"><em>Watch:</em> {c.watch}</p>}
              <Refs ids={c.refs} inline />
            </article>
          ))}
        </div>
      )}
      <Sections list={g?.sections} />
      {has(h?.sections) && <div className="subplate"><h3 className="subplate-h">Cooking for a household</h3><Sections list={h.sections} /></div>}
      {has(h?.allergens) && (
        <div className="subplate">
          <h3 className="subplate-h">Allergens: where they hide, what to swap</h3>
          <table className="atab">
            <thead><tr><th>Allergen</th><th>Labelled</th><th>Hides in</th><th>Swap</th></tr></thead>
            <tbody>{h.allergens.map((a) => <tr key={a.id}><th>{a.name}</th><td>{a.labelled}</td><td>{a.hides}</td><td>{a.swap} <Refs ids={a.refs} inline /></td></tr>)}</tbody>
          </table>
        </div>
      )}
      {has(k?.pantrySections) && <div className="subplate"><h3 className="subplate-h">Stocking a pantry</h3><Sections list={k.pantrySections} /></div>}
      {has(k?.containers) &&<div className="subplate"><h3 className="subplate-h">Containers</h3><Sections list={k.containers} /></div>}
      {has(k?.storage) && <div className="subplate"><h3 className="subplate-h">Fridge, freezer, thawing</h3><Sections list={k.storage} /></div>}
    </div>
  );
}
