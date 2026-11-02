// "/diya" — Work with Diya. Every word about Diya comes from src/content/community.json (the same block that closes every
// article): no invented credentials, prices or testimonials. Booking: when diya.cta.href is a real external link it
// becomes the button; until then the page says "Booking opens soon". ≤ 6 entities on the first screen.
import { useEffect } from "react";
import TopBar from "../ui/TopBar.jsx";
import SiteFooter from "../ui/SiteFooter.jsx";
import { PageHead, Fold } from "../ui/Fold.jsx";
import Icon from "../ui/Icon.jsx";
import { W, WorldIcon } from "../ui/world.jsx";
import COMMUNITY from "../content/community.json";
import "./home.css";

const D = COMMUNITY.diya;
const AG = COMMUNITY.agentsCant;
const BOOKING = /^https?:\/\//.test(D.cta?.href || "") ? D.cta.href : null;

export default function DiyaPage() {
  useEffect(() => {
    const prev = document.title;
    document.title = "Work with Diya · Relish";
    return () => { document.title = prev; };
  }, []);
  const initial = (D.name || "D").trim()[0];
  return (
    <div className="rl-page diya">
      <TopBar here="/diya" />
      <PageHead icon="user" kicker={{ real: "Work with Diya", cozy: D.kicker }} title={{ real: D.name, cozy: `Meet ${D.name.split(" ")[0]}` }}
        lede={{ real: D.role, cozy: D.invite }} />
      <main className="rl-narrow diya-main">
        <section className="diya-card" aria-label={D.name}>
          <div className="diya-vis">
            <W real={D.photo ? <img src={D.photo} alt={D.name} /> : <span className="diya-mono" aria-hidden="true">{initial}</span>}
              cozy={<img src="/story/scene-coach.webp" alt="" loading="eager" decoding="async" />} />
          </div>
          <div className="diya-body">
            <p className="diya-name">{D.name}</p>
            <p className="diya-role">{D.role}</p>
            <p className="diya-bio">{D.bio}</p>
            {BOOKING ? (
              <a className="rl-btn" href={BOOKING} rel="noopener">{D.cta.label}</a>
            ) : (
              <p className="diya-soon"><Icon name="calendar" size={18} /><span>{D.cta.label}: <W real="booking opens soon" cozy="booking opens soon, promise" /></span></p>
            )}
          </div>
        </section>

        {D.results?.text && (
          <Fold id="story" icon={<WorldIcon name="heart" size={20} />} title={{ real: "Her family's results", cozy: "Where it started" }} preview={D.results.note}>
            <p>{D.results.text}</p>
            <p className="diya-note">{D.results.note}</p>
          </Fold>
        )}

        {AG?.enabled && (
          <Fold id="people" icon={<WorldIcon name="people" size={20} />} title={{ real: AG.title, cozy: AG.title }} preview={AG.intro}>
            <p>{AG.intro}</p>
            <ul className="diya-list">{AG.items.map((x) => <li key={x}>{x}</li>)}</ul>
            <p><b>{AG.outro}</b></p>
          </Fold>
        )}

        <p className="diya-fine">{D.fineprint}</p>
      </main>
      <SiteFooter />
    </div>
  );
}
