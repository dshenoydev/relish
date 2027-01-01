// /certified: pick a track. Each panel opens its own page: people first, then "will this be fun?", then the checklists.
import { useEffect } from "react";
import { Link } from "react-router-dom";
import TopBar from "../ui/TopBar.jsx";
import { PageHead } from "../ui/Fold.jsx";
import { TRACKS, PEOPLE } from "./tracks.js";
import { ROUTES, COUNTRIES } from "./routes.js";
import Scene from "./Scene.jsx";
import Field from "./Field.jsx";
import FirstStep from "./FirstStep.jsx";
import { unlockState } from "./unlock.js";
import { WordsProvider, Words } from "./Words.jsx";
import "./certified.css";
import "./tracks.css";

export default function LandingPage() {
  useEffect(() => { const prev = document.title; document.title = "Get certified in nutrition · Relish"; return () => { document.title = prev; }; }, []);
  const lock = unlockState();
  return (
    <div className="ct-page rl-page">
      <TopBar here="/certified" />
      <PageHead title="Get certified in nutrition" lede="Four kinds of work. Meet who does each, try a piece of it, then see the steps." />
      <WordsProvider>
        <main className="tk-land">
          {lock.locked ? (
            <section className="tk-lock" aria-labelledby="tk-lock">
              <h2 id="tk-lock">Read {lock.need} articles to open this</h2>
              <progress max={lock.need} value={lock.read} aria-label="Articles read" />
              <p>{lock.read} of {lock.need} read</p>
              <p><Link className="rl-btn" to="/articles">Pick an article</Link></p>
            </section>
          ) : (<>
          <ul className="tk-panels">
            {TRACKS.map((t) => (
              <li key={t.id} className={"tk-panel tk-" + t.scene}>
                <Scene name={t.scene} whole />
                <Link className="tk-go" to={`/certified/track/${t.id}`} aria-label={`${t.name}: open this track`} />
                <div className="tk-copy">
                  <h2>{t.name}</h2>
                  <p>{t.line}</p>
                  <div className="tk-more">
                    <p><Words text={t.degree} /></p>
                    <p className="tk-who">Meet: {t.people.map((p) => PEOPLE[p].name).join(", ")}</p>
                  </div>
                  <FirstStep track={t} />
                  <span className="tk-enter" aria-hidden="true">Step inside →</span>
                </div>
              </li>
            ))}
          </ul>
          <Field />
          <section className="tk-straight" aria-labelledby="tk-straight">
            <h2 id="tk-straight">Already decided? Go straight to a checklist</h2>
            {COUNTRIES.map(([c, l]) => (
              <p key={c}><b>{l}:</b> {ROUTES.filter((r) => r.country === c).map((r, i) => <span key={r.id}>{i > 0 && " · "}<Link to={`/certified/${r.id}`}>{r.short}</Link></span>)}</p>
            ))}
            <p className="tk-note">Canada is held back: the bodies that run it ask AI tools not to read their sites, so we did not.</p>
          </section>
          </>)}
        </main>
      </WordsProvider>
    </div>
  );
}
