// Active mode on/off, a row in the TopBar's menus (like MusicSwitch). Off with no preferences yet -> a link to /active
// to set it up; off with preferences -> /active to start; on -> switches off right here. Light on purpose: it reads
// localStorage through peek.js and loads the store only when it switches something off.
import { Link } from "react-router-dom";
import Icon from "./Icon.jsx";
import { usePeek } from "../active/peek.js";

export default function ActiveSwitch({ className = "" }) {
  const { prefs, on } = usePeek();
  if (!on) {
    return (
      <Link to="/active" className={`rl-music-menu ${className}`} aria-label={prefs ? "Active mode off. Start it" : "Active mode off. Set it up"}>
        <Icon name="bolt" size={18} />
        <span>Active mode: off</span>
        <small>{prefs ? "Small missions for this week" : "Tell me about your days"}</small>
      </Link>
    );
  }
  const off = () => import("../active/store.js").then((s) => { s.startSync(); s.setMode(false); }).catch(() => {});
  return (
    <button type="button" className={`rl-music-menu ${className}`} aria-pressed="true" aria-label="Active mode on. Turn off" onClick={off}>
      <Icon name="bolt" size={18} />
      <span>Active mode: on</span>
      <small>Tap to turn off</small>
    </button>
  );
}
