// "/home-next" — a preview home beside "/": the story page (the original landing idea: fruit lettering, ten chapters,
// every fact sourced, something to try) with what the current home added nested inside it.
import StoryPage from "../story/StoryPage.jsx";
import FinderBox from "../articles/FinderBox.jsx";
import Peek from "./Peek.jsx";
import Intro from "../intro/Intro.jsx";
import Icon from "../ui/Icon.jsx";
import PixelIcon from "../ui/PixelIcon.jsx";
import { Link } from "react-router-dom";
import "./home.css";

const ENTRIES = [["/articles", "Read", "Three-minute articles, each with its sources."], ["/nutrients", "Nutrients", "What each one does for you, then as deep as you like."],
  ["/plate", "Plate", "Build a plate and see what it covers."], ["/diya", "Work with Diya", "Coaching with Diya Shenoy."]];

const PLACES = [["/articles", "book", "Library"], ["/atlas", "map", "Atlas"], ["/for", "people", "Your corner"], ["/play", "joystick", "Arcade"],
  ["/you", "runner", "Future you"], ["/glossary", "bubble", "Words"], ["/deep/niacin", "sprout", "Niacin, all the way down"], ["/certified", "people", "Get certified"],
  ["/home-diya", "sprout", "The first design"]];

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
    <nav className="home-places" aria-label="More places">
      {PLACES.map(([to, icon, label]) => <Link key={to} to={to}><PixelIcon name={icon} size={20} /> {label}</Link>)}
    </nav>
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
