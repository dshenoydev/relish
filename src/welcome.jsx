// /welcome — landing page after confirm / unsubscribe links (see functions/api/confirm.js, unsubscribe.js)
import { RelishLogo } from './logo';

const STATES = {
  confirmed: {
    h: "Confirmed.",
    p: "Expect new articles, a recipe and a short letter. Unsubscribe in one click, any time.",
  },
  unsubscribed: {
    h: "You're unsubscribed.",
    p: "You won't get another email from us. The site has no sign-up form right now, so there is nothing else you need to do.",
  },
  unknown: {
    h: "We couldn't find that link.",
    p: "It may have expired or already been used. The site has no sign-up form right now, so we can't send a fresh one from here.",
  },
  error: {
    h: "Something went wrong on our side.",
    p: "Nothing was changed. Try the link again in a minute; if it keeps failing, reply to any Relish email and a human will fix it.",
  },
};

export default function WelcomePage() {
  const state = new URLSearchParams(window.location.search).get("state") || "confirmed";
  const s = STATES[state] || STATES.confirmed;
  return (
    <>
      <nav className="nav">
        <div className="shell nav-row">
          <a href="/" className="brand-link" aria-label="Relish — home"><RelishLogo variant="pom" size={0.78} /></a>
          
        </div>
      </nav>
      <main>
        <section className="hero" style={{ minHeight: "60vh" }}>
          <div className="shell" style={{ maxWidth: 720 }}>
            
            <h1 className="h-hero">{s.h}</h1>
            <p className="lede" style={{ marginTop: 24 }}>{s.p}</p>
            <p style={{ marginTop: 32 }}><a href="/" className="btn btn-terracotta btn-arrow">Read something now</a></p>
          </div>
        </section>
      </main>
    </>
  );
}
