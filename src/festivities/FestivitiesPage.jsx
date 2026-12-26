// /festivities and /festivities/:id. The index lists every festival in the research list, next date first; the ones with a
// page open; the rest are listed with their date and say a page is not yet written. An event page: what the food
// means (drop-downs), a menu for six with the traditional dish beside a lighter one, what changed and what the change
// rests on, the make-ahead timeline, the shopping list, vegetarian and hard-day notes, and the sources with how each was
// read. Content: ./events.js. Dates: ./calendar.json. Nothing here is a calorie number, a rule or a claim without a source.
import { Link, useParams } from "react-router-dom";
import TopBar from "../ui/TopBar.jsx";
import SiteFooter from "../ui/SiteFooter.jsx";
import calendar from "./calendar.json";
import { EVENTS, PAGED } from "./events.js";
import { BIGGER } from "./bigger.js";
import SRC from "./bigger-sources.json";
import "./festivities.css";


// [[glossary-id|shown words]] in the text becomes a link to that term's card in the glossary (src/content/glossary.json)
function R({ children }) {
  if (typeof children !== "string") return children;
  const out = []; let last = 0; const re = /\[\[([a-z0-9-]+)\|([^\]]+)\]\]/g; let m;
  while ((m = re.exec(children))) {
    if (m.index > last) out.push(children.slice(last, m.index));
    out.push(<Link key={m.index} to={"/glossary#" + m[1]} className="fz-term">{m[2]}</Link>);
    last = re.lastIndex;
  }
  if (last < children.length) out.push(children.slice(last));
  return out;
}

const TODAY = "2026-12-26";
const nextDate = (f) => {
  const ds = Object.entries(f.dates || {}).map(([y, d]) => d?.date).filter((d) => d && d >= TODAY).sort();
  return ds[0] || null;
};
const fmt = (iso) => (iso ? new Date(iso + "T12:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }) : "date not sourced");

function Index() {
  const list = (calendar.festivals || calendar).map((f) => ({ ...f, next: nextDate(f) })).sort((a, b) => (a.next || "9999").localeCompare(b.next || "9999"));
  return (
    <main className="fz rl-wrap">
      <header className="fz-head">
        <p className="fz-kick">Festivities</p>
        <h1>Festive food, lighter where it can be</h1>
        <p className="fz-lede">One page per festival. The next one comes first. Each page says what the food means, gives a menu for a table, and sets a lighter version beside the traditional one, with what changed and what the change rests on.</p>
      </header>
      <ul className="fz-list">
        <li className="fz-item"><Link to="/festivities/why-bigger" className="fz-card fz-why"><b>{BIGGER.title}</b><span>A card: what the evidence shows, what is argued, and what nobody has measured. About five minutes.</span></Link></li>
        {list.map((f) => {
          const open = PAGED.includes(f.id);
          return (
            <li key={f.id} className="fz-item">
              {open
                ? <Link to={"/festivities/" + f.id} className="fz-card"><b>{f.name}</b><span>Next: {fmt(f.next)}</span></Link>
                : <div className="fz-card fz-soon"><b>{f.name}</b><span>Next: {fmt(f.next)} · page not yet written</span></div>}
            </li>
          );
        })}
      </ul>
    </main>
  );
}

function Event({ id }) {
  const e = EVENTS[id];
  const f = (calendar.festivals || calendar).find((x) => x.id === id);
  return (
    <main className="fz rl-wrap">
      <nav className="fz-back"><Link to="/festivities">← All festivals</Link></nav>
      <header className="fz-head">
        <h1>{e.name}</h1>
        <p className="fz-alt">Also called {e.alsoCalled}</p>
        <p className="fz-lede"><R>{e.oneLine}</R></p>
        <p className="fz-date"><b>When:</b> {e.dateNote}</p>
        {f && <p className="fz-date"><b>Date rule:</b> {f.date_rule}</p>}
      </header>

      <section className="fz-sec" aria-labelledby="fz-m">
        <h2 id="fz-m">What the food means</h2>
        {e.meanings.map((m) => (
          <details key={m.t} className="fz-dd">
            <summary>{m.t}</summary>
            <p><R>{m.w}</R></p>
            {m.v && <p className="fz-var"><R>{m.v}</R></p>}
            <p className="fz-src">Source: {m.src}</p>
          </details>
        ))}
      </section>

      <section className="fz-sec" aria-labelledby="fz-t">
        <h2 id="fz-t">A menu for {e.menu.serves}</h2>
        <div className="fz-table" role="table" aria-label={`Menu for ${e.menu.serves}: traditional and lighter`}>
          <div className="fz-row fz-hd" role="row"><span role="columnheader">Course</span><span role="columnheader">Traditional</span><span role="columnheader">Lighter</span></div>
          {[["Main", e.menu.main], ["Sides", e.menu.sides], ["Sweet", e.menu.sweet]].map(([k, c]) => (
            <div className="fz-row" role="row" key={k}>
              <span role="rowheader"><b>{k}</b></span>
              <div role="cell" data-l="Traditional"><p><R>{c.dish}</R></p></div>
              <div role="cell" data-l="Lighter"><p><R>{c.lighter}</R></p></div>
            </div>
          ))}
        </div>
        {e.menu.main.note && <p className="fz-src">{e.menu.main.note}</p>}
      </section>

      <section className="fz-sec" aria-labelledby="fz-l">
        <h2 id="fz-l">What changed, and what it rests on</h2>
        <p className="fz-small">A lighter version has to taste right. Each line says what the oil, sugar or salt was doing, what changes, and how strong the evidence is.</p>
        {e.lighter.map((l) => (
          <details key={l.what} className="fz-dd">
            <summary>{l.what}</summary>
            <p><b>Traditional:</b> <R>{l.traditional}</R></p>
            <p><b>Change:</b> <R>{l.change}</R></p>
            <p className="fz-src"><b>How strong:</b> {l.evidence}</p>
          </details>
        ))}
      </section>

      <section className="fz-sec" aria-labelledby="fz-tl">
        <h2 id="fz-tl">Make ahead</h2>
        <ol className="fz-steps">{e.timeline.map((s) => <li key={s}>{s}</li>)}</ol>
      </section>

      <section className="fz-sec" aria-labelledby="fz-sh">
        <h2 id="fz-sh">Shopping list</h2>
        <ul className="fz-steps">{e.shopping.map((s) => <li key={s}>{s}</li>)}</ul>
      </section>

      <section className="fz-sec" aria-labelledby="fz-v">
        <h2 id="fz-v">Vegetarian, allergies and hard days</h2>
        <p>{e.veg}</p>
        <p>{e.hard}</p>
      </section>

      <section className="fz-sec" aria-labelledby="fz-g">
        <h2 id="fz-g">Not yet on this page</h2>
        <ul className="fz-steps">{e.gaps.map((g) => <li key={g}><R>{g}</R></li>)}</ul>
        <p className="fz-small">Recipe cards are not yet written: the recipes folder was not found on this machine.</p>
      </section>

      <section className="fz-sec" aria-labelledby="fz-s">
        <h2 id="fz-s">Sources and how each was read</h2>
        <ul className="fz-src-list">{e.sources.map((s) => <li key={s.n}>{s.n} <span className="fz-read">({s.k}; read: {s.read})</span></li>)}</ul>
      </section>
    </main>
  );
}

export default function FestivitiesPage() {
  const { id } = useParams();
  return (
    <div className="rl-page fz-page">
      <TopBar here="/festivities" />
      {id === "why-bigger" ? <Why /> : id && EVENTS[id] ? <Event id={id} /> : id ? <Missing /> : <Index />}
      <SiteFooter />
    </div>
  );
}

function Why() {
  const b = BIGGER;
  const items = (arr) => arr.map((x) => (
    <details key={x.t} className="fz-dd"><summary>{x.t}</summary><p><R>{x.w}</R></p></details>
  ));
  return (
    <main className="fz rl-wrap">
      <nav className="fz-back"><Link to="/festivities">← All festivals</Link></nav>
      <header className="fz-head"><p className="fz-kick">A card</p><h1>{b.title}</h1><p className="fz-lede"><R>{b.one}</R></p></header>
      <section className="fz-sec" aria-labelledby="w-s"><h2 id="w-s">What is shown</h2>{items(b.shown)}</section>
      <section className="fz-sec" aria-labelledby="w-a"><h2 id="w-a">What is argued</h2>
        {items([b.argued.strong, b.argued.reply])}
        <p className="fz-src"><R>{b.argued.survives}</R></p></section>
      <section className="fz-sec" aria-labelledby="w-r"><h2 id="w-r">Rival explanations</h2>{items(b.rivals)}</section>
      <section className="fz-sec" aria-labelledby="w-n"><h2 id="w-n">What nobody has measured</h2>
        <ul className="fz-steps">{b.unmeasured.map((t) => <li key={t}><R>{t}</R></li>)}</ul></section>
      <section className="fz-sec" aria-labelledby="w-src"><h2 id="w-src">Sources</h2>
        <details className="fz-dd"><summary>The {SRC.length} sources, with how each was read</summary>
          <ol className="fz-src-list">{SRC.map((r) => <li key={r.key}>{r.cite} <span className="fz-read">({r.read})</span></li>)}</ol></details>
        <p className="fz-src">{b.limits}</p></section>
    </main>
  );
}

function Missing() {
  return (
    <main className="fz rl-wrap">
      <h1>That festival has no page yet</h1>
      <p><Link to="/festivities">See all festivals</Link></p>
    </main>
  );
}
