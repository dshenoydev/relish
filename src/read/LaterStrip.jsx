// The reading list in the library. Shown only when something is saved, so a new reader sees nothing empty.
import { Link } from "react-router-dom";
import { useLater, toggleLater } from "./later.js";
import Icon from "../ui/Icon.jsx";
import "./marks.css";

export default function LaterStrip({ catalog }) {
  const by = new Map(catalog.map((a) => [a.slug, a]));
  const items = useLater().filter((s) => by.has(s));
  if (!items.length) return null;
  return (
    <section className="rd-strip rd-saved" aria-label="Saved for later">
      <h2>Saved for later <small>on this device only</small></h2>
      <ul>{items.map((s) => (
        <li key={s}>
          <Link to={`/articles/${s}`}><b>{by.get(s).title}</b><span>{by.get(s).minutes || 3} min</span></Link>
          <button type="button" onClick={() => toggleLater(s)} aria-label={`Remove ${by.get(s).title} from saved`}><Icon name="close" size={16} /></button>
        </li>
      ))}</ul>
    </section>
  );
}
