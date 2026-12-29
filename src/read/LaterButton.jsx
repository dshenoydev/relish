// Save this article for later (or take it off the list).
import { useLater, toggleLater } from "./later.js";
import "./marks.css";

export default function LaterButton({ slug }) {
  const saved = useLater().includes(slug);
  return (
    <button type="button" className="rd-later" aria-pressed={saved} onClick={() => toggleLater(slug)}
      title="The list is kept in this browser only; you'll find it in the Library.">
      {saved ? "✓ Saved for later" : "Save for later"}
    </button>
  );
}
