// An article card: one link (one entity), a visual per world, kind, title, one-line dek, minutes.
// Grounded: the article's openly licensed photograph (art-real, credited on the article page), else a flat panel with
// the kind's line icon. Approachable: the article's illustration (a still; videos show their poster). Kept apart from the finder so article and audience pages can show
// cards without loading the finder's catalog and lexicon. Styles: finder.css (tokens only).
import { Link } from "react-router-dom";
import { artReady, artPoster, artEntry, artReal } from "./art";
import { KIND_LABEL, KIND_ICON } from "./meta";
import Icon from "../ui/Icon.jsx";
import { W, WorldIcon } from "../ui/world.jsx";
import "./finder.css";

export function ArticleThumb({ a, big = false }) {
  const kindIcon = KIND_ICON[a.kind] || "leaf";
  const art = artReady(a.art) && artEntry(a.art)?.kind !== "clip" ? artPoster(a.art) : null;
  const photo = artReal(a.slug);
  const plain = photo
    ? <img className="ar-thumb-photo" src={photo.src} alt="" width={photo.w} height={photo.h} loading="lazy" decoding="async" />
    : <span className="ar-thumb-plain"><Icon name={kindIcon} size={big ? 40 : 30} /></span>;
  return (
    <span className={`ar-thumb${big ? " is-big" : ""}`} aria-hidden="true">
      <W real={plain} cozy={art ? <img src={art} alt="" loading="lazy" decoding="async" /> : <span className="ar-thumb-plain"><WorldIcon name={kindIcon} size={big ? 38 : 28} /></span>} />
    </span>
  );
}

export function ArticleCard({ a, big = false, onPick }) {
  return (
    <Link to={`/articles/${a.slug}`} className={`ar-card${big ? " is-big" : ""}`} data-entity="card" onClick={onPick}>
      <ArticleThumb a={a} big={big} />
      <span className="ar-card-b">
        <span className="ar-card-k">{KIND_LABEL[a.kind] || a.kind}<span aria-hidden="true"> · </span>{a.minutes || 3} min</span>
        <span className="ar-card-t">{a.title}</span>
        {a.dek && <span className="ar-card-d">{a.dek}</span>}
      </span>
    </Link>
  );
}
