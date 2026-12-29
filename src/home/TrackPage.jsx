// "/longevity", "/lean", "/strength": Diya's three plans. The old pages were empty picture boxes, buttons that went
// nowhere and uncited advice (supplements included), so each track is now an ordered set of real, sourced articles.
// This page makes no health claims of its own; the words about each article come from that article.
import { useEffect } from "react";
import { Link } from "react-router-dom";
import TopBar from "../ui/TopBar.jsx";
import SiteFooter from "../ui/SiteFooter.jsx";
import { PageHead } from "../ui/Fold.jsx";
import Icon from "../ui/Icon.jsx";
import { ArticleCard } from "../articles/ArticleCard.jsx";
import LITE from "../articles/catalog-lite.json";
import TRACKS from "./tracks.json";
import CopyPlan from "./CopyPlan.jsx";
import "../articles/library.css";
import "../articles/actions/actions.css";
import "./home.css";

const BY = new Map((Array.isArray(LITE) ? LITE : Object.values(LITE)).map((a) => [a.slug, a]));

export default function TrackPage({ id }) {
  const t = TRACKS[id];
  useEffect(() => {
    const prev = document.title;
    document.title = `${t.name} \u00b7 Relish`;
    window.scrollTo(0, 0);
    return () => { document.title = prev; };
  }, [t]);
  return (
    <div className="rl-page track">
      <TopBar here="/articles" />
      <PageHead icon={t.icon} title={{ real: t.name, cozy: t.name }} lede={{ real: t.point, cozy: t.point }} />
      <main className="rl-wrap track-main">
        <img className="track-art" src={`/articles/scene/track-${id}.webp`} alt="" width="1024" height="720" decoding="async" />
        {t.care && <p className="track-care"><Icon name="heart" size={20} /><span>{t.care} <Link to="/articles/is-this-binge-eating">Is this binge eating?</Link></span></p>}
        <CopyPlan t={t} />
        <ol className="track-steps">
          {t.steps.map((s, i) => (
            <li key={s.slug}>
              <div className="track-say"><span className="track-n" aria-hidden="true">{i + 1}</span><h2 className="rl-h2">{s.do}</h2></div>
              <ArticleCard a={BY.get(s.slug)} />
            </li>
          ))}
        </ol>
        <p className="track-next">{Object.entries(TRACKS).filter(([k]) => k !== id).map(([k, x]) => <Link key={k} className="rl-btn is-ghost" to={x.to}>{x.name}</Link>)}
          <Link className="rl-btn" to="/consult">Do this with Diya</Link></p>
      </main>
      <SiteFooter />
    </div>
  );
}
