// "/" — the v2 landing (docs/v2-plan.md "Scope"): a head, one search box ("I'm coming to Relish because…") and the four
// core sections as single-link cards, each with its own pages peeking out (Peek.jsx). First viewport: nav + search + 4 cards = 6 entities at 390 and 1280 wide.
// Below the fold, a short "how Relish works" row (text only) and the footer. Both worlds: words as {real, cozy} pairs,
// The finder's catalog loads only on focus.
import { useEffect } from "react";
import { Link } from "react-router-dom";
import TopBar from "../ui/TopBar.jsx";
import SiteFooter from "../ui/SiteFooter.jsx";
import Icon from "../ui/Icon.jsx";
import { W, w } from "../ui/world.jsx";
import FinderBox from "../articles/FinderBox.jsx";
import Peek from "./Peek.jsx";
import BasketStory from "../basket/BasketStory.jsx";
import "./home.css";

// [path, title pair, one-line pair]
const ENTRIES = [
  ["/articles", { real: "Read", cozy: "Read something short" },
    { real: "Three-minute articles on food, training, sleep and everyday life, each with its sources.", cozy: "Little reads for real days, with the sources at the bottom. Always." }],
  ["/nutrients", { real: "Nutrients", cozy: "Meet the nutrients" },
    { real: "One short article per nutrient, starting with what it does for you.", cozy: "What each one does for you, basics first, deep dives if you want them." }],
  ["/plate", { real: "Plate", cozy: "Play with a plate" },
    { real: "Build a plate and see which nutrients it covers.", cozy: "Pick your foods and watch the nutrient bar fill up." }],
  ["/diya", { real: "Work with Diya", cozy: "Work with Diya" },
    { real: "Coaching with Diya Shenoy, Relish's in-house expert.", cozy: "Your older sister in your corner, starting with a free consultation." }],
];

const HOW = [
  ["source", { real: "Every claim cited", cozy: "Every claim has a source" },
    { real: "Articles link the studies and guidelines behind them, at the end of every page.", cozy: "If we say it, we show you where it came from." }],
  ["heart", { real: "No supplements, no ads", cozy: "Nothing to sell you" },
    { real: "Relish sells no supplements and runs no ads.", cozy: "No pills, no powders, no ads. Just food." }],
  ["bowl", { real: "Whole foods, South Asian kitchens first", cozy: "Dal, rice, roti, sabzi first" },
    { real: "Advice starts from the food already in your kitchen.", cozy: "We start from what's already in your kitchen." }],
  ["user", { real: "Search stays private", cozy: "Your searches are yours" },
    { real: "What you type in the search box is matched in your own browser.", cozy: "What you type in the search box is matched right here, in your browser." }],
];

function EntryCard({ to, title, line, order }) {
  return (
    // one fan for all four: the outer cards lean -3.75deg, the inner -1.25deg (Plate and Work with Diya's angles, now for Read and Nutrients too)
    <div className="pk-card" data-entity="card" style={{ "--d": `${order * -1.7}s`, "--ry": `${-2.5 * Math.abs(1.5 - order)}deg` }}>
      <Peek section={to} order={order} />
      <Link to={to} className="pk-body">
        <span className="home-card-t">{w(title)} <Icon name="arrow" size={16} /></span>
        <span className="home-card-d">{w(line)}</span>
      </Link>
    </div>
  );
}

export default function Home() {
  useEffect(() => {
    const prev = document.title;
    document.title = "Relish · whole foods, honestly";
    return () => { document.title = prev; };
  }, []);
  return (
    <div className="rl-page home">
      <TopBar here="/" />
      <main>
        <header className="rl-wrap home-head">
          <h1 className="home-title"><W real="Whole foods, explained with evidence." cozy="Eating well, explained like your older sister would." /></h1>
          <FinderBox className="home-search" />
          <p className="home-tour-row"><button type="button" className="rl-btn home-tour" onClick={() => window.dispatchEvent(new Event("relish:tour-replay"))}>Take the tour</button></p>
        </header>

        <BasketStory />
        <section className="rl-wrap" aria-label="Start here">
          <div className="home-grid">
            {ENTRIES.map(([to, title, line], i) => <EntryCard key={to} order={i} to={to} title={title} line={line} />)}
          </div>
        </section>

        <section className="rl-wrap home-how" aria-labelledby="home-how-t">
          <details className="home-how-more">
          <summary id="home-how-t" className="home-how-t"><W real="How Relish works" cozy="How we do things" /></summary>
          <ul className="home-how-row">
            {HOW.map(([icon, t, d]) => (
              <li key={icon}>
                <span className="home-how-i" aria-hidden="true"><Icon name={icon} size={20} /></span>
                <span><b>{w(t)}</b><span className="home-how-d">{w(d)}</span></span>
              </li>
            ))}
          </ul>
          </details>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
