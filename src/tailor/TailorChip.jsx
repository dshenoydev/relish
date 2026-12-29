// The small "why am I seeing this" chip under a tailored line. Its label says what a tap will do:
// unpressed, it gives the reason; pressed, it offers the way back to the reader's own version.
// The parent owns the toggle state, so the line text and the chip always agree.
import "./tailor.css";

export default function TailorChip({ t, showDefault, onToggle }) {
  if (!t.reason) return null;
  return (
    <button type="button" className="tl-chip" onClick={onToggle}>
      {showDefault ? "Show the version for me" : t.reason}
    </button>
  );
}
