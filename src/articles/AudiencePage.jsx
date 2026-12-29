// /for and /for/:id — one kind of reader's world on a page, in their words: the questions they're asking, shelves of
// articles, the jargon they already use (translated), the fridge and pantry, and tools.
// Content: src/content/audiences.json (no claims of its own; every claim lives in a linked, sourced article).
// v2 layout (docs/v2-plan.md): head, then closed folds; the index shows four corners and "Show more". Tokens only.
import { useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import TopBar from "../ui/TopBar.jsx";
import SiteFooter from "../ui/SiteFooter.jsx";
import { PageHead, Fold, MoreList } from "../ui/Fold.jsx";
import { W, WorldIcon } from "../ui/world.jsx";
import { ArticleCard } from "./ArticleCard.jsx";
import { BY_SLUG } from "./meta";
import { artScene } from "./art";
import { VOICES, useVoice } from "./voices";
import Info from "../ui/Info.jsx";
import DATA from "../content/audiences.json";
import "./finder.css";
import "./library.css";

const AUD = DATA.audiences;
const ICON = { lifters: "spark", endurance: "run", curious: "brain", dads: "heart", teens: "book", students: "bowl", pros: "clock", elders: "heart", "no-plan": "moon", cooks: "bowl" };
// the page head takes one sentence of lede; the rest of the dek follows as body text
const firstSentence = (s = "") => { const m = /^(.+?[.!?])\s+(.*)$/s.exec(s); return m ? [m[1], m[2]] : [s, ""]; };

function Shell({ title, children }) {
  useEffect(() => {
    const prev = document.title;
    document.title = `${title} · Relish`;
    window.scrollTo(0, 0);
    return () => { document.title = prev; };
  }, [title]);
  return (
    <div className="rl-page aud">
      <TopBar here="/for" />
      {children}
      <SiteFooter />
    </div>
  );
}

function TileVisual({ p }) {
  const icon = <WorldIcon name={ICON[p.id] || "people"} size={26} />;
  const s = artScene(`for-${p.id}`);
  const art = s ? <img src={s.src} alt="" width={s.w} height={s.h} loading="lazy" decoding="async" /> : icon;
  return <span className="aud-tile-v" aria-hidden="true"><W real={<WorldIcon name={ICON[p.id] || "people"} size={26} />} cozy={art} /></span>;
}

function Index() {
  const tile = (p) => (
    <Link key={p.id} to={`/for/${p.id}`} className="aud-tile" data-entity="card">
      <TileVisual p={p} />
      <span><b>{p.name}</b><span className="aud-tile-k">{p.kicker}</span></span>
    </Link>
  );
  return (
    <Shell title="Pages by audience">
      <PageHead title={{ real: "Pages by audience", cozy: "Find your corner" }}
        lede={{ real: "The same evidence, gathered for one kind of reader at a time.", cozy: "Pick the one that sounds like you. Same evidence, your language." }} />
      <main className="rl-narrow aud-main">
        <MoreList items={AUD} initial={3} render={tile} className="aud-main" label={<W real="Show all" cozy="Show me all" />} />
      </main>
    </Shell>
  );
}

export default function AudiencePage() {
  const { id } = useParams();
  const { voice, setVoice } = useVoice();
  if (!id) return <Index />;
  const p = AUD.find((x) => x.id === id);
  if (!p) return (
    <Shell title="Not here">
      <PageHead title={{ real: "No page for that", cozy: "Hmm, no page for that" }} />
      <main className="rl-narrow aud-missing"><p><Link to="/for"><W real="See every audience page" cozy="See every corner" /></Link>.</p></main>
    </Shell>
  );
  const v = VOICES.find((x) => x.id === p.voice);
  const card = (slug) => <ArticleCard key={slug} a={BY_SLUG[slug]} />;
  const asks = p.asks.filter((x) => BY_SLUG[x.slug]);
  const shelves = p.shelves.map((s) => ({ ...s, items: s.slugs.filter((x) => BY_SLUG[x]) })).filter((s) => s.items.length);
  const nShelf = new Set(shelves.flatMap((s) => s.items)).size;
  const [lede, rest] = firstSentence(p.dek);
  const kitOrTools = p.kit || p.tools?.length > 0;
  return (
    <Shell title={p.name}>
      <PageHead icon="user" kicker={p.kicker} title={p.title} lede={lede}>
        {rest && <p className="aud-dek">{rest}</p>}
        {v && v.id !== "sister" && (
          <p className="aud-voice">
            {voice === v.id ? <>Reading in <b>{v.name}</b>.</> : <button type="button" className="rl-btn is-ghost" onClick={() => setVoice(v.id)}>Read these in {v.name}</button>}
            <Info about={v.name}>{v.blurb}</Info>
          </p>
        )}
      </PageHead>

      <main className="rl-narrow aud-main">
        {asks.length > 0 && (
          <Fold id="asking" icon="chat" title={{ real: "Questions people ask", cozy: "You're asking" }} meta={String(asks.length)} preview={asks[0].q}>
            <ul className="aud-asks">
              {asks.map((x) => (
                <li key={x.q}><Link to={`/articles/${x.slug}`}><span>{x.q}</span><small>{BY_SLUG[x.slug].title} →</small></Link></li>
              ))}
            </ul>
          </Fold>
        )}

        {shelves.length > 0 && (
          <Fold id="shelves" icon={<WorldIcon name="book" size={20} />} title={{ real: "Reading shelves", cozy: "Your shelves" }} meta={String(nShelf)} preview={shelves.map((s) => s.title).join(" · ")}>
            {shelves.map((s, i) => (
              <Fold key={s.title} id={`shelf-${i + 1}`} title={s.title} meta={String(s.items.length)} level={3}
                preview={s.items.slice(0, 3).map((x) => BY_SLUG[x].title).join(" · ")}>
                <MoreList items={s.items} initial={3} render={card} className="lib-grid aud-fold-grid" label={<W real="Show more" cozy="Show me more" />} />
              </Fold>
            ))}
          </Fold>
        )}

        {p.jargon?.length > 0 && (
          <Fold id="words" icon="type" title={{ real: "Your words, translated", cozy: "Your words, our version" }} meta={String(p.jargon.length)} preview={p.jargon.slice(0, 4).map((j) => j.word).join(" · ")}>
            <dl className="aud-jargon">
              {p.jargon.map((j) => (
                <div key={j.word}>
                  <dt>{j.word}</dt>
                  <dd>{!BY_SLUG[j.slug] ? j.ours : j.ours.startsWith(BY_SLUG[j.slug].title) ? <Link to={`/articles/${j.slug}`}>{j.ours}</Link> : <>{j.ours} · <Link to={`/articles/${j.slug}`}>{BY_SLUG[j.slug].title}</Link></>}</dd>
                </div>
              ))}
            </dl>
          </Fold>
        )}

        {kitOrTools && (
          <Fold id="kit" icon={<WorldIcon name="bowl" size={20} />} title={{ real: "Kitchen kit and tools", cozy: "Keep this around" }}
            preview={[...(p.kit ? [...p.kit.fridge, ...p.kit.pantry].slice(0, 3) : []), ...(p.tools || []).map((t) => t.label)].slice(0, 4).join(" · ")}>
            {p.kit && (
              <div className="aud-kit">
                <div><h3>Fridge</h3><ul>{p.kit.fridge.map((x) => <li key={x}>{x}</li>)}</ul></div>
                <div><h3>Pantry</h3><ul>{p.kit.pantry.map((x) => <li key={x}>{x}</li>)}</ul></div>
              </div>
            )}
            {p.tools?.length > 0 && (
              <>
                <h3 className="aud-sub">Tools</h3>
                <ul className="aud-tools">{p.tools.map((t) => <li key={t.href}><Link to={t.href}>{t.label} →</Link></li>)}</ul>
              </>
            )}
          </Fold>
        )}
      </main>
    </Shell>
  );
}
