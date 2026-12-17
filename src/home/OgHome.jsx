// "/" on feat/og-cutesy (Diya, 2026-12-03, docs/feedback/2026-12-03-diya-design.md): her ORIGINAL homepage's order
// (hero with "why are you here" paths -> diets -> myths -> her three plans -> who's behind it -> newsletter), wearing
// the cutesy palette, background and illustrations, with the v2 features linked in (finder, nutrients, plate
// builder, Work with Diya). It scrolls all the way down, as hers did.
// Left out on purpose, because Relish's hard rules forbid them (CLAUDE.md "Do not add fake social proof"): the
// "438 articles / 27 contributors" counters, the "Latest from Relish" card by a fictional author, the three
// fictional experts and the three invented reader quotes. "Meet Diya" and "How Relish works" stand in their place.
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import TopBar from "../ui/TopBar.jsx";
import SiteFooter from "../ui/SiteFooter.jsx";
import Icon from "../ui/Icon.jsx";
import FinderBox from "../articles/FinderBox.jsx";
import { DietsSection, MythsSection } from "../home-part1";
import { useSubscribeForm } from "../lib/useSubscribeForm";
import LiveThumb from "./LiveThumb.jsx";
import WhyPopup from "./WhyPopup.jsx";
import IntroWorld from "./IntroWorld.jsx";
import "./intro-world.css";
import "./og-home.css";
import { lazy, Suspense } from "react";
import { wantStart } from "../start/want.js";
import { wantTour } from "../tour/want.js";
const Tour = lazy(() => import("../tour/Tour.jsx"));
const First = lazy(() => import("../first/First.jsx"));

// First visit (Amit, 2026-12-13): the guided flow in src/start/ replaces the 2026-12-10 intro (IntroWorld) and the
// "Why are you coming" popup (WhyPopup), which asked the same question a second time. To go back to those two, set
// FIRST_VISIT = "intro". Changelog: devdash/curated/changelog.md, 2026-12-13 "first-visit flow".
// 2026-12-15: "tour" is the guided tour (src/tour/); its last card offers the question flow ("start").
// 2026-12-17: "first" is the short version (src/first/: 3 questions at most, one answer). The tour now plays only when
// asked for (menu, "Show me around", or ?tour=1). Older values: "tour", "intro".
const FIRST_VISIT = "first";

// her three "why are you here" paths (the "playful" set she had switched on)
const PATHS = [
  "I want to fix my relationship with food.",
  "I'm trying to feel good in my body",
  "I've been lied to and I want the truth",
];

// the v2 features, as the "links to the different articles" row she saw, kept and continued below
const START = [
  ["/articles", "/articles/a-tiffin.webp", "Read something short", "Little reads for real days, sources at the bottom. Always."],
  ["/nutrients", "/atlas/garden/plate-cells.webp", "Meet the nutrients", "What each one does for you, and the atlas of all of them."],
  ["/plate/build", "/atlas/garden/plate-plan.webp", "Build your own plate", "Pick your foods and watch the nutrients fill in."],
  ["/diya", "/articles/scene/page-diya.webp", "Work with Diya", "Your older sister in your corner."],
];

// her three plans, in her words first ("the long game, just lean out, just strength training by itself")
const PLANS = [
  { to: "/longevity", name: "The Long Game", title: "Optimum Health", chip: "Longevity", tone: "green", img: "/articles/v-spring.webp",
    desc: "Eat now for the body you want at 70. Fiber, polyphenols, sleep, the quiet boring things that work.",
    bullets: ["The 30-plants-a-week rule, explained", "Inflammation, the version that's real", "What to actually test for, by decade"] },
  { to: "/lean", name: "Just Lean Out", title: "Lean Out & Feel Light", chip: "Composition", tone: "red", img: "/articles/a-skin.webp",
    desc: "Fat loss without starving, crashing, or hating breakfast. Built for steady, repeatable progress.",
    bullets: ["Fat loss without counting", "Protein floors, not ceilings", "Habits that survive a bad week"],
    // fat-loss content carries the lapse-is-not-relapse line and a referral (CLAUDE.md "Health safety")
    care: "A slip is one meal, not a verdict: the next meal is a normal one. If food or weight starts to feel out of control, talk to your doctor." },
  { to: "/strength", name: "Just Strength Training", title: "Build Strength From the Inside", chip: "Performance", tone: "gold", img: "/articles/a-lift.webp",
    desc: "Muscle, energy, recovery. Eat to train. Train to live longer.",
    bullets: ["Real protein math, by bodyweight", "Carbs that actually fuel sessions", "Recovery is when you actually grow"] },
];

const HOW = [
  ["source", "Every claim has a source", "If we say it, we show you where it came from."],
  ["heart", "Nothing to sell you", "No pills, no powders, no ads. Just food."],
  ["bowl", "Dal, rice, roti, sabzi first", "We start from what's already in your kitchen."],
];

const JUMPS = [["diets", "Diets"], ["myths", "Myths"], ["plans", "Plans"], ["diya", "Diya"]];

function jump(id) {
  const el = document.getElementById(id);
  if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 72, behavior: "smooth" });
}

function Newsletter() {
  const { email, setEmail, status, confirm, error, onSubmit, honeypotProps, turnstileRef } = useSubscribeForm("homepage");
  const sent = status === "sent";
  return (
    <section className="ogc-news rl-wrap" aria-labelledby="ogc-news-t">
      <div className="ogc-news-card">
        <img src="/story/char-mango.webp" alt="" className="ogc-news-pic" loading="lazy" />
        <div>
          <h2 id="ogc-news-t" className="ogc-h2">Letters from your older sister</h2>
          <p className="ogc-lede">One email when there's something worth reading. Unsubscribe in one click. We don't sell anything to anyone.</p>
          {!sent ? (
            <form className="ogc-news-form" onSubmit={onSubmit}>
              <label className="rl-sr" htmlFor="ogc-email">Your email</label>
              <input id="ogc-email" type="email" required placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
              <input type="text" {...honeypotProps} />
              <div ref={turnstileRef}></div>
              <button type="submit" className="ogc-btn" disabled={status === "sending"}>{status === "sending" ? "Sending…" : "Sign me up"}</button>
              {status === "error" && <small role="alert" className="ogc-err">{error}</small>}
            </form>
          ) : (
            <p className="ogc-lede"><b>{confirm ? "One more click." : "You're in."}</b> {confirm ? "We sent a confirmation link; check your inbox." : "We'll write when there's something worth reading."}</p>
          )}
        </div>
      </div>
    </section>
  );
}

export default function OgHome() {
  const [why, setWhy] = useState("");
  useEffect(() => {
    const prev = document.title;
    document.title = "Relish · whole foods, honestly";
    return () => { document.title = prev; };
  }, []);
  const ask = (text) => { setWhy(text); setTimeout(() => jump("finder"), 30); };
  const [tour, setTour] = useState(() => (FIRST_VISIT === "tour" ? wantTour() : /[?&]tour=1/.test(location.search)));
  const [start, setStart] = useState(() => FIRST_VISIT !== "intro" && wantStart() && !/[?&]tour=1/.test(location.search));

  return (
    <div className="rl-page ogc">
      <TopBar here="/" />
      <main>
        {/* 01 · hero: her headline, her three paths, the finder they feed */}
        <header id="top" className="rl-wrap ogc-hero">
          <div className="ogc-hero-text">
            <p className="ogc-kicker">Honest whole-foods nutrition</p>
            <h1 className="ogc-h1">The noise stopped here.</h1>
            <p className="ogc-lede">A whole-foods nutrition library run by Diya Shenoy. Sources cited. No supplements to sell. No tribes to join.</p>
            <div className="ogc-paths">
              {PATHS.map((p, i) => (
                <button key={i} type="button" className="ogc-path" onClick={() => ask(p)}>
                  <span className="ogc-path-n">0{i + 1}</span><span>{p}</span><Icon name="arrow" size={16} />
                </button>
              ))}
            </div>
          </div>
          <img className="ogc-hero-pic" src="/story/title-fruit.webp" alt="" width="520" height="520" />
        </header>

        <nav className="rl-wrap ogc-jumps" aria-label="On this page">
          {JUMPS.map(([id, l]) => <button key={id} type="button" onClick={() => jump(id)}>{l}</button>)}
        </nav>

        <section id="finder" className="rl-wrap ogc-finder" aria-label="I'm coming to Relish because…">
          <FinderBox initial={why} remember={false} />
        </section>

        <section className="rl-wrap" aria-label="Start here">
          <div className="ogc-start" id="start-here">
            {START.map(([to, , t, d]) => (
              <Link key={to} to={to} className="ogc-start-card">
                <LiveThumb to={to} />
                <span><b>{t} <Icon name="arrow" size={14} /></b><small>{d}</small></span>
              </Link>
            ))}
          </div>
        </section>

        {/* 02 · 03 · her diets and myths sections, unchanged in words */}
        <DietsSection />
        <MythsSection />

        {/* 04 · her three plans */}
        <section id="plans" className="rl-wrap ogc-plans" aria-labelledby="ogc-plans-t">
          <p className="ogc-kicker">Choose your path</p>
          <h2 id="ogc-plans-t" className="ogc-h2">What are you actually here for?</h2>
          <p className="ogc-lede">Three honest tracks. Pick the one that matches where you are right now, and switch later if life changes its mind.</p>
          <div className="ogc-plan-grid">
            {PLANS.map((p) => (
              <Link key={p.to} to={p.to} className={"ogc-plan ogc-plan-" + p.tone}>
                <img src={p.img} alt="" loading="lazy" />
                <span className="ogc-chip">{p.chip}</span>
                <h3 className="ogc-plan-name">{p.name}</h3>
                <p className="ogc-plan-title">{p.title}</p>
                <p>{p.desc}</p>
                <ul>{p.bullets.map((b) => <li key={b}>{b}</li>)}</ul>
                {p.care && <p className="ogc-care">{p.care}</p>}
                <span className="ogc-btn">Start here <Icon name="arrow" size={14} /></span>
              </Link>
            ))}
          </div>
        </section>

        {/* 05 · who's behind it (her real self, in place of the placeholder experts) */}
        <section id="diya" className="rl-wrap ogc-diya" aria-labelledby="ogc-diya-t">
          <img src="/articles/scene/page-diya.webp" alt="" loading="lazy" />
          <div>
            <p className="ogc-kicker">The person behind it</p>
            <h2 id="ogc-diya-t" className="ogc-h2">Like advice from your older sister. The one who reads.</h2>
            <p className="ogc-lede">Relish is Diya Shenoy's. Every article is checked against its sources before it goes up, and you can work with her one-to-one, starting with a free consultation.</p>
            <p className="ogc-diya-act"><Link to="/diya" className="ogc-btn">Work with Diya <Icon name="arrow" size={14} /></Link>
              <Link to="/demo/chat" className="ogc-demo">See a sample chat (demo)</Link></p>
          </div>
        </section>

        <p className="rl-wrap ogc-again"><button type="button" onClick={() => { window.scrollTo(0, 0); setTour(true); }}><Icon name="play" size={16} /> Take the tour again</button></p>

        <section className="rl-wrap ogc-how" aria-label="How Relish works">
          <ul>
            {HOW.map(([icon, t, d]) => (
              <li key={icon}><span className="ogc-how-i" aria-hidden="true"><Icon name={icon} size={20} /></span><span><b>{t}</b><small>{d}</small></span></li>
            ))}
          </ul>
        </section>

        <Newsletter />
      </main>
      <SiteFooter />
      {FIRST_VISIT === "intro" && <WhyPopup onAsk={ask} />}
      {FIRST_VISIT === "intro" && <IntroWorld />}
      {tour && <Suspense fallback={null}><Tour onClose={() => setTour(false)} onQuestions={() => { setTour(false); setStart(true); }} /></Suspense>}
      {start && <Suspense fallback={null}><First mode="overlay" onClose={() => setStart(false)} /></Suspense>}
    </div>
  );
}
