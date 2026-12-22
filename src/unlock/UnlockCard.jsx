// A collectible insight card (Amit, 2026-12-22): picture on the front, the idea and its source on the back. It turns in 3D
// (CSS perspective and rotateY) when tapped or when a key is pressed. Reduced motion: it changes face at once, no turn.
// Relish supplies the content; a card with no source is not made (the back always names where the idea comes from).
import { useState } from "react";
import "./unlock.css";

export default function UnlockCard({ front, back, label = "Insight card" }) {
  const [flipped, setFlipped] = useState(false);
  return (
    <div className={`uc${flipped ? " is-flipped" : ""}`}>
      <button type="button" className="uc-tap" aria-pressed={flipped} aria-label={`${label}: ${flipped ? "showing the idea and its source" : "showing the picture"}. Turn card.`}
        onClick={() => setFlipped((f) => !f)}>
        <span className="uc-inner">
          <span className="uc-face uc-front">{front}</span>
          <span className="uc-face uc-back">{back}</span>
        </span>
      </button>
    </div>
  );
}
