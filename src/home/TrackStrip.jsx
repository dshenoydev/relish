// Home, below the "Start here" cards: Diya's three goal tracks (/longevity, /lean, /strength) as a sideways strip
// (her ask, docs/feedback/2026-12-03-diya-design.md: "restore scrolling through The Long Game / Just Lean Out / Just
// Strength Training"). Titles, one-liners and the lean care line come from tracks.json, the same file the track pages
// read, so this strip makes no claims of its own. Plain links in a scroll-snap row: no JavaScript, no autoplay; it moves
// only when the reader scrolls it. Both worlds through <W>/WorldIcon and --rl-* tokens (docs/v2-plan.md).
import { Link } from "react-router-dom";
import Icon from "../ui/Icon.jsx";
import { W, WorldIcon } from "../ui/world.jsx";
import TRACKS from "./tracks.json";
import "./track-strip.css";

const ORDER = ["longevity", "lean", "strength"];
const PIXEL = { bolt: "dumbbell" };

export default function TrackStrip() {
  return (
    <section className="rl-wrap home-tracks" aria-labelledby="home-tracks-t">
      <h2 id="home-tracks-t" className="home-tracks-t"><W real="Pick a goal" cozy="Got a goal in mind?" /></h2>
      <ul className="home-tracks-row">
        {ORDER.map((id) => {
          const t = TRACKS[id];
          return (
            <li key={id} className="home-track" data-entity="card">
              <Link to={t.to} className="home-track-a">
                <span className="home-track-i" aria-hidden="true"><WorldIcon name={t.icon} pixel={PIXEL[t.icon]} size={20} /></span>
                <span className="home-track-t" data-no-gloss>{t.name} <Icon name="arrow" size={16} /></span>
                <span className="home-track-d" data-no-gloss>{t.point}</span>
              </Link>
              {t.care && <p className="home-track-care">{t.care}</p>}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
