// An article card (thumb, kind, title, minutes). Kept apart from the finder so article and audience pages can show
// cards without loading the finder's catalog and lexicon. Styles live in finder.css.
import { Link } from "react-router-dom";
import ArticleArt from "./ArticleArt";
import { artReady } from "./art";
import { KIND_LABEL } from "./meta";
import "./finder.css";

const GLYPH = { winter: "❄️", spring: "🌸", summer: "☀️", fall: "🍁", any: "🍲" };

export function ArticleThumb({ a, big = false }) {
  return (
    <span className={`rl-thumb rl-s-${a.season}${big ? " is-big" : ""}`} aria-hidden="true">
      {artReady(a.art) ? <ArticleArt name={a.art} /> : <span className="rl-thumb-g">{GLYPH[a.season] || "🍲"}</span>}
    </span>
  );
}

export function ArticleCard({ a, big = false, onPick }) {
  return (
    <Link to={`/articles/${a.slug}`} className={`rl-card${big ? " is-big" : ""}`} onClick={onPick}>
      <ArticleThumb a={a} big={big} />
      <span className="rl-card-b">
        <span className="rl-card-k">{KIND_LABEL[a.kind] || a.kind} · {a.when}</span>
        <span className="rl-card-t">{a.title}</span>
        {big && <span className="rl-card-d">{a.dek}</span>}
        <span className="rl-card-m">{a.minutes} min scroll →</span>
      </span>
    </Link>
  );
}
