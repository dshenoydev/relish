// /for and /for/:id — landing pages that put one kind of reader's whole world on a page, in their words: the jargon
// they already use (translated), the questions they're asking, shelves of articles, the fridge and pantry, and tools.
// Content: src/content/audiences.json (no claims of its own; every claim lives in a linked, sourced article).
// Layout: plain head, then folds (preview first, open if curious); docs/ui-mobile.md.
import { useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { FORCE_MOTION } from "../story/motion";
import "../story/story.css";
import "./articles.css";
import ArNav from "./ArNav";
import { PageHead, Fold, MoreList } from "../ui/Fold.jsx";
import { ArticleCard } from "./ArticleCard";
import { BY_SLUG } from "./meta";
import { VOICES, useVoice } from "./voices";
import DATA from "../content/audiences.json";

const AUD = DATA.audiences;

function Shell({ title, children }) {
  useEffect(() => {
    const prev = document.title;
    document.title = `${title} · Relish`;
    window.scrollTo(0, 0);
    return () => { document.title = prev; };
  }, [title]);
  return (
    <div className={`story ar ar-aud${FORCE_MOTION ? " force-motion" : ""}`}>
      <a className="st-skip" href="#ar-aud-main">Skip to the page</a>
      <ArNav here="/for" />
      {children}
      <footer className="st-foot">
        <p>Relish explains food; it doesn't diagnose or treat. If something here doesn't fit your body or your medicines, your doctor wins.</p>
        <p><Link to="/articles">All articles</Link> · <Link to="/story">The short version</Link> · <Link to="/atlas">The full atlas</Link></p>
      </footer>
    </div>
  );
}

function Index() {
  return (
    <Shell title="Find your corner">
      <PageHead icon="people" kicker="Your corner" title="Find your corner" lede="Pick the one that sounds like you. Same evidence, your language." />
      <main id="ar-aud-main" className="ar-aud-grid">
        {AUD.map((p) => (
          <Link key={p.id} to={`/for/${p.id}`} className="ar-aud-tile">
            <span className="ar-aud-emoji" aria-hidden="true">{p.emoji}</span>
            <b>{p.name}</b>
            <span>{p.kicker}</span>
          </Link>
        ))}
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
      <main id="ar-aud-main" className="ar-missing"><h1 className="st-hand-title">Hmm, no page for that.</h1><p><Link to="/for">See every corner</Link>.</p></main>
    </Shell>
  );
  const v = VOICES.find((x) => x.id === p.voice);
  const card = (slug) => BY_SLUG[slug] && <ArticleCard key={slug} a={BY_SLUG[slug]} />;
  const asks = p.asks.filter((x) => BY_SLUG[x.slug]);
  return (
    <Shell title={p.name}>
      <PageHead icon="people" kicker={p.kicker} title={p.title} lede={p.dek}>
        {v && v.id !== "sister" && (
          <p className="ar-aud-voice">
            {voice === v.id ? <>Reading in <b>{v.name}</b>.</> : <button type="button" onClick={() => setVoice(v.id)}>Read these in {v.name}</button>}
            <span>{v.blurb}</span>
          </p>
        )}
      </PageHead>

      <main id="ar-aud-main" className="ar-aud-main">
        {asks.length > 0 && (
          <Fold id="asking" icon="chat" title="You're asking" meta={String(asks.length)} preview={asks[0].q} defaultOpen>
            <ul className="ar-aud-asks">
              {asks.map((x) => (
                <li key={x.q}><Link to={`/articles/${x.slug}`}><span>{x.q}</span><small>{BY_SLUG[x.slug].title} →</small></Link></li>
              ))}
            </ul>
          </Fold>
        )}

        {p.shelves.map((s, i) => {
          const items = s.slugs.filter((x) => BY_SLUG[x]);
          if (!items.length) return null;
          return (
            <Fold key={s.title} id={`shelf-${i + 1}`} icon="book" title={s.title} meta={String(items.length)}
              preview={items.slice(0, 3).map((x) => BY_SLUG[x].title).join(" · ")}>
              <MoreList items={items} initial={6} render={card} className="ar-grid" />
            </Fold>
          );
        })}

        {p.jargon?.length > 0 && (
          <Fold id="words" icon="type" title="Your words, our version" meta={String(p.jargon.length)} preview={p.jargon.slice(0, 4).map((j) => j.word).join(" · ")}>
            <dl className="ar-aud-jargon">
              {p.jargon.map((j) => (
                <div key={j.word}>
                  <dt>{j.word}</dt>
                  <dd>{j.ours}{BY_SLUG[j.slug] && <> · <Link to={`/articles/${j.slug}`}>{BY_SLUG[j.slug].title}</Link></>}</dd>
                </div>
              ))}
            </dl>
          </Fold>
        )}

        {p.kit && (
          <Fold id="kit" icon="bowl" title="Keep this around" preview={[...p.kit.fridge, ...p.kit.pantry].slice(0, 4).join(" · ")}>
            <div className="ar-aud-kit">
              <div><h3>Fridge</h3><ul>{p.kit.fridge.map((x) => <li key={x}>{x}</li>)}</ul></div>
              <div><h3>Pantry</h3><ul>{p.kit.pantry.map((x) => <li key={x}>{x}</li>)}</ul></div>
            </div>
          </Fold>
        )}

        {p.tools?.length > 0 && (
          <Fold id="tools" icon="play" title="Tools" meta={String(p.tools.length)} preview={p.tools.map((t) => t.label).join(" · ")}>
            <ul className="ar-aud-tools">{p.tools.map((t) => <li key={t.href}><Link to={t.href}>{t.label} →</Link></li>)}</ul>
          </Fold>
        )}
      </main>
    </Shell>
  );
}
