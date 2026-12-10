// The music on/off switch (docs/music.md). Lives in the TopBar's menus (variant "menu") and, on arcade pages, next to
// the sound-effects toggle (variant "key"). Never an always-visible control of its own (the 6-entity rule).
import Icon from "./Icon.jsx";
import { setMusic, useMusic, useMusicTitle } from "./music.js";

export default function MusicSwitch({ variant = "menu", className = "" }) {
  const on = useMusic();
  const title = useMusicTitle();
  const now = title ? `Now: ${title}` : "This page is quiet";
  const label = on ? `Music on. ${now}. Turn off` : "Music off. Turn on";
  if (variant === "key") {
    return (
      <button type="button" className={`rl-key rl-music-key ${className}`} aria-pressed={on} aria-label={label} title={on ? now : "Music (off)"}
        onClick={() => setMusic(!on)}>
        <Icon name="music" size={18} /><span>{on ? "Music on" : "Music off"}</span>
      </button>
    );
  }
  return (
    <button type="button" className={`rl-music-menu ${className}`} aria-pressed={on} aria-label={label} onClick={() => setMusic(!on)}>
      <Icon name="music" size={18} />
      <span>{on ? "Music: on" : "Music: off"}</span>
      <small>{on ? now : "Quiet, one tune per page"}</small>
    </button>
  );
}
