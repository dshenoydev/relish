// "/home-next" — a preview home beside "/": the story page (the original landing idea: fruit lettering, ten chapters,
// every fact sourced, something to try) with what the current home added nested inside it.
import StoryPage from "../story/StoryPage.jsx";
import FinderBox from "../articles/FinderBox.jsx";
import Peek from "./Peek.jsx";
import Intro from "../intro/Intro.jsx";
import Icon from "../ui/Icon.jsx";
import { Link } from "react-router-dom";
import "./home.css";

const ENTRIES = [["/articles", "Read", "Three-minute articles, each with its sources."], ["/nutrients", "Nutrients", "What each one does for you, then as deep as you like."],
  ["/plate", "Plate", "Build a plate and see what it covers."], ["/diya", "Work with Diya", "Coaching with Diya Shenoy."]];

const nest = (
  <section className="home-nest rl-wrap" aria-labelledby="home-nest-t">
    <h2 id="home-nest-t">Or jump straight in</h2>
    <FinderBox className="home-search" />
    <div className="home-grid">
      {ENTRIES.map(([to, title, line], i) => (
        <div key={to} className="pk-card" data-entity="card" style={{ "--d": `${i * -1.7}s`, "--ry": `${(1.5 - i) * 2.5}deg` }}>
          <Peek section={to} order={i} />
          <Link to={to} className="pk-body"><span className="home-card-t">{title} <Icon name="arrow" size={16} /></span><span className="home-card-d">{line}</span></Link>
        </div>
      ))}
    </div>
    <details>
      <summary>More on Relish</summary>
      <p><Link to="/deep/niacin">Niacin, all the way down</Link> · <Link to="/certified">Get certified</Link> · <Link to="/play">Arcade</Link> · <Link to="/you">Future you</Link> · <Link to="/glossary">Words</Link></p>
    </details>
  </section>
);

export default function HomeNext() {
  return (
    <>
      <StoryPage nest={nest} />
      <Intro />
    </>
  );
}
