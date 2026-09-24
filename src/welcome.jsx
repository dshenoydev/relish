// /welcome — landing page after confirm / unsubscribe links (see functions/api/confirm.js, unsubscribe.js)
import { RelishLogo } from './logo';

const STATES = {
  confirmed: {
    eyebrow: "You're in",
    h: "Confirmed. Welcome to Relish.",
    p: "You'll hear from us when there's something worth reading: a new article, a couple of related ones, a recipe to try, and a short letter. Unsubscribe in one click, any time.",
  },
  unsubscribed: {
    eyebrow: "Unsubscribed",
    h: "Done. No hard feelings.",
    p: "You won't get another email from us. If that was a mistake, sign up again from the homepage and we'll pick up where we left off.",
  },
  unknown: {
    eyebrow: "Hmm",
    h: "We couldn't find that link.",
    p: "It may have expired or already been used. If you were trying to confirm, sign up again from the homepage and we'll send a fresh one.",
  },
  error: {
    eyebrow: "Sorry",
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
          <a href="/" className="nav-cta">Back to Relish</a>
        </div>
      </nav>
      <main>
        <section className="hero" style={{ minHeight: "60vh" }}>
          <div className="shell" style={{ maxWidth: 720 }}>
            <div className="eyebrow">{s.eyebrow}</div>
            <h1 className="h-hero" style={{ marginTop: 16 }}>{s.h}</h1>
            <p className="lede" style={{ marginTop: 24 }}>{s.p}</p>
            <p style={{ marginTop: 32 }}><a href="/" className="btn btn-terracotta btn-arrow">Read something now</a></p>
          </div>
        </section>
      </main>
    </>
  );
}
