// /for and /for/:id — landing pages that put one kind of reader's whole world on a page, in their words: the jargon
// they already use (translated), the questions they're asking, shelves of articles, the fridge and pantry, and tools.
// Content: src/content/audiences.json (no claims of its own; every claim lives in a linked, sourced article).
import { useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { MotionConfig } from "framer-motion";
import { FORCE_MOTION } from "../story/motion";
import "../story/story.css";
import "./articles.css";
import HandTitle from "../story/HandTitle";
import { RelishLogo } from "../logo";
import { ArticleCard } from "./ArticleCard";
import ArticleArt from "./ArticleArt";
import { BY_SLUG } from "./meta";
import { artReady } from "./art";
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
    <MotionConfig reducedMotion={FORCE_MOTION ? "never" : "user"}>
      <div className={`story ar ar-aud${FORCE_MOTION ? " force-motion" : ""}`}>
        <a className="st-skip" href="#ar-aud-main">Skip to the page</a>
        <nav className="st-bar" aria-label="Relish">
          <Link to="/" className="st-bar-home" aria-label="Relish home"><RelishLogo variant="pom" size={0.56} /></Link>
          <span className="ar-bar-r">
            <Link to="/for" className="st-bar-atlas">Find your corner</Link>
            <Link to="/play" className="st-bar-atlas">Arcade</Link>
            <Link to="/you" className="st-bar-atlas">Future you</Link>
            <Link to="/articles" className="st-bar-atlas">All articles →</Link>
          </span>
        </nav>
        {children}
        <footer className="st-foot">
          <p>Relish explains food; it doesn't diagnose or treat. If something here doesn't fit your body or your medicines, your doctor wins.</p>
          <p><Link to="/articles">All articles</Link> · <Link to="/story">The short version</Link> · <Link to="/atlas">The full atlas</Link></p>
        </footer>
      </div>
    </MotionConfig>
  );
}

function Index() {
  return (
    <Shell title="Find your corner">
      <header className="ar-hero ar-aud-hero">
        <div className="ar-hero-inner">
          <span className="st-kicker">Same evidence, your world</span>
          <HandTitle as="h1" text="Find your corner" className="ar-title" />
          <p className="ar-dek">Pick the one that sounds like you. Each page speaks your language and puts what you need on one screen.</p>
        </div>
      </header>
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
  return (
    <Shell title={p.name}>
      <header className="ar-hero">
        <div className="ar-hero-inner">
          <span className="st-kicker">{p.kicker}</span>
          <HandTitle as="h1" text={p.title} className="ar-title ar-aud-title" />
          <p className="ar-dek">{p.dek}</p>
          {v && v.id !== "sister" && (
            <p className="ar-aud-voice">
              {voice === v.id ? <>Reading in <b>{v.name}</b>. </> : <button type="button" onClick={() => setVoice(v.id)}>Read these in {v.name}</button>}
              <span>{v.blurb} You can switch on any article.</span>
            </p>
          )}
        </div>
        {p.art && artReady(p.art) && <div className="ar-hero-art"><ArticleArt name={p.art} eager /></div>}
      </header>

      <main id="ar-aud-main" className="ar-aud-main">
        <section aria-labelledby="ar-aud-ask">
          <h2 id="ar-aud-ask" className="ar-block-title">You're asking</h2>
          <ul className="ar-aud-asks">
            {p.asks.filter((x) => BY_SLUG[x.slug]).map((x) => (
              <li key={x.q}><Link to={`/articles/${x.slug}`}><span>{x.q}</span><small>{BY_SLUG[x.slug].title} →</small></Link></li>
            ))}
          </ul>
        </section>

        {p.jargon?.length > 0 && (
          <section aria-labelledby="ar-aud-j">
            <h2 id="ar-aud-j" className="ar-block-title">Your words, our version</h2>
            <dl className="ar-aud-jargon">
              {p.jargon.map((j) => (
                <div key={j.word}>
                  <dt>{j.word}</dt>
                  <dd>{j.ours}{BY_SLUG[j.slug] && <> · <Link to={`/articles/${j.slug}`}>{BY_SLUG[j.slug].title}</Link></>}</dd>
                </div>
              ))}
            </dl>
          </section>
        )}

        {p.shelves.map((s) => (
          <section key={s.title} className="ar-shelf" aria-label={s.title}>
            <h2 className="ar-block-title">{s.title}</h2>
            <div className="ar-grid">{s.slugs.map(card)}</div>
          </section>
        ))}

        {p.kit && (
          <section aria-labelledby="ar-aud-kit" className="ar-aud-kit">
            <h2 id="ar-aud-kit" className="ar-block-title">Keep this around</h2>
            <div>
              <h3>Fridge</h3><ul>{p.kit.fridge.map((x) => <li key={x}>{x}</li>)}</ul>
            </div>
            <div>
              <h3>Pantry</h3><ul>{p.kit.pantry.map((x) => <li key={x}>{x}</li>)}</ul>
            </div>
          </section>
        )}

        {p.tools?.length > 0 && (
          <section aria-labelledby="ar-aud-tools">
            <h2 id="ar-aud-tools" className="ar-block-title">Tools</h2>
            <ul className="ar-aud-tools">{p.tools.map((t) => <li key={t.href}><Link to={t.href}>{t.label} →</Link></li>)}</ul>
          </section>
        )}
      </main>
    </Shell>
  );
}
