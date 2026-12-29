import Info from "../ui/Info.jsx";
// "/diya" — Work with Diya. Every word about Diya comes from src/content/community.json (the same block that closes every
// article): no invented credentials, prices or testimonials. The button goes to /consult,
// which holds the booking link once there is one. ≤ 6 entities on the first screen.
import { useEffect } from "react";
import { Link } from "react-router-dom";
import TopBar from "../ui/TopBar.jsx";
import SiteFooter from "../ui/SiteFooter.jsx";
import { PageHead, Fold } from "../ui/Fold.jsx";
import Icon from "../ui/Icon.jsx";
import { W, WorldIcon } from "../ui/world.jsx";
import COMMUNITY from "../content/community.json";
import "./home.css";

const D = COMMUNITY.diya;
const AG = COMMUNITY.agentsCant;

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
      <PageHead keepLede icon="user" kicker={{ real: "Work with Diya", cozy: D.kicker }} title={{ real: D.name, cozy: `Meet ${D.name.split(" ")[0]}` }}
        lede={{ real: D.role, cozy: D.invite }} />
      <main className="rl-narrow diya-main">
        <section className="diya-card" aria-label={D.name}>
          <div className="diya-vis">
            <W real={D.photo ? <img src={D.photo} alt={D.name} /> : <span className="diya-mono" aria-hidden="true">{initial}</span>}
              cozy={<img src="/articles/scene/page-diya.webp" alt="" loading="eager" decoding="async" />} />
          </div>
          <div className="diya-body">
            <p className="diya-name">{D.name}</p>
            <p className="diya-role">{D.role}</p>
            <p className="diya-bio">{D.bio}</p>
            <Link className="rl-btn" to="/consult">{D.cta.label}</Link>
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

        <p><Link className="rl-btn" to="/plate/build"><W real="Build your plate" cozy="Build your plate" /></Link></p>

        <p className="diya-fine"><Info about="medical questions">{D.fineprint}</Info></p>
      </main>
      <SiteFooter />
    </div>
  );
}
