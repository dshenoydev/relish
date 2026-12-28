// "/consult": where every "Sign up for a free consultation" button goes (Amit, 2026-12-16; it used to land on a homepage
// section that no longer existed). The booking link is community.json -> diya.booking. Until Diya gives one the page
// says booking isn't open, instead of showing a button that does nothing. No claims about credentials, price or results.
import { useEffect } from "react";
import { Link } from "react-router-dom";
import TopBar from "../ui/TopBar.jsx";
import SiteFooter from "../ui/SiteFooter.jsx";
import { PageHead } from "../ui/Fold.jsx";
import Icon from "../ui/Icon.jsx";
import { W } from "../ui/world.jsx";
import COMMUNITY from "../content/community.json";
import "./home.css";

const D = COMMUNITY.diya;
const BOOKING = /^https:\/\//.test(D.booking || "") ? D.booking : null;
const BRING = [
  ["bowl", "A normal day of food", "What you really ate yesterday, takeaway included. A photo or two is plenty."],
  ["clock", "Your week", "When you cook, when you can't, and who else eats with you."],
  ["heart", "One thing you want to change", "One is enough. It can be as small as breakfast."],
  ["info", "Anything your doctor told you", "Allergies, test results you were given, and advice you want to fit around."],
];

export default function ConsultPage() {
  useEffect(() => {
    const prev = document.title;
    document.title = "Sign up for a free consultation \u00b7 Relish";
    return () => { document.title = prev; };
  }, []);
  return (
    <div className="rl-page consult">
      <TopBar here="/diya" />
      <PageHead keepLede icon="calendar" kicker={{ real: "Work with Diya", cozy: "Work with Diya" }}
        title={{ real: "Sign up for a free consultation", cozy: "Let's talk about your food" }}
        lede={{ real: "A one-to-one first conversation with Diya Shenoy. It costs nothing.", cozy: "A free first chat with Diya, just the two of you." }} />
      <main className="rl-narrow consult-main">
        <section className="consult-box" aria-label="Booking">
          {BOOKING ? <a className="rl-btn" href={BOOKING} rel="noopener">Pick a time</a> : <>
            <p className="consult-state"><Icon name="clock" size={20} /> Booking isn't open yet</p>
            <p>Diya's calendar will open on this page. Nothing to fill in until then.</p></>}
          <p><Link to="/diya" className="consult-meet">Meet Diya</Link></p>
        </section>
        <section aria-labelledby="consult-b">
          <h2 id="consult-b" className="rl-h2"><W real="Have these ready" cozy="Bring these along" /></h2>
          <ul className="consult-list">{BRING.map(([i, t, d]) => <li key={t}><Icon name={i} size={22} /><span><b>{t}</b>{d}</span></li>)}</ul>
        </section>
        <p className="consult-next"><Link className="rl-btn" to="/plate/build"><W real="Next: build your plate" cozy="Next: build your own plate" /></Link></p>
        <p className="diya-fine">{D.fineprint}</p>
      </main>
      <SiteFooter />
    </div>
  );
}
