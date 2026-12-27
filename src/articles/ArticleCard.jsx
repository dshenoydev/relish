// An article card: one link (one entity), a visual per world, kind, title, one-line dek, minutes.
// Grounded: the article's openly licensed photograph (art-real, credited on the article page), else its still life.
// Approachable: the still life. With neither, a flat panel with the kind's icon. Kept apart from the finder so article and audience pages can show
// cards without loading the finder's catalog and lexicon. Styles: finder.css (tokens only).
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { load, EVENT } from "../read/store.js";
import { artReal, artScene } from "./art";
import { KIND_LABEL, KIND_ICON } from "./meta";
import Icon from "../ui/Icon.jsx";
import { W, WorldIcon } from "../ui/world.jsx";
import "./finder.css";

export function ArticleThumb({ a, big = false }) {
  const kindIcon = KIND_ICON[a.kind] || "leaf";
  const art = artScene(a.slug);
  const still = art && <img src={art.src} alt="" width={art.w} height={art.h} loading="lazy" decoding="async" />;
  const photo = artReal(a.slug);
  const plain = photo
    ? <img className="ar-thumb-photo" src={photo.src} alt="" width={photo.w} height={photo.h} loading="lazy" decoding="async" />
    : still || <span className="ar-thumb-plain"><Icon name={kindIcon} size={big ? 40 : 30} /></span>;
  // every picture that is not drawn by us says where it came from: a photograph gives its author and licence; an
  // illustration says it was made with an image model (it decorates and claims nothing)
  const tag = (t) => <span className="ar-thumb-credit">{t}</span>;
  return (
    <span className={`ar-thumb${big ? " is-big" : ""}`} aria-hidden="true">
      <W real={<>{plain}{photo?.credit && tag(photo.credit)}</>} cozy={<>{still || <span className="ar-thumb-plain"><WorldIcon name={kindIcon} size={big ? 38 : 28} /></span>}{still && tag("Illustration: made with Gemini")}</>} />
    </span>
  );
}

// "Read" comes from the article's own read record (src/read/store.js), so a card shows the same tick the page does.
function useRead(slug) {
  const [done, setDone] = useState(() => !!load()[slug]?.done);
  useEffect(() => {
    const sync = () => setDone(!!load()[slug]?.done);
    sync(); window.addEventListener(EVENT, sync); return () => window.removeEventListener(EVENT, sync);
  }, [slug]);
  return done;
}

export function ArticleCard({ a, big = false, onPick }) {
  const done = useRead(a.slug);
  return (
    <Link to={`/articles/${a.slug}`} className={`ar-card${big ? " is-big" : ""}${done ? " is-read" : ""}`} data-entity="card" onClick={onPick}>
      <ArticleThumb a={a} big={big} />
      <span className="ar-card-b">
        <span className="ar-card-k">{KIND_LABEL[a.kind] || a.kind}<span aria-hidden="true"> · </span>{a.minutes || 3} min{done && <><span aria-hidden="true"> · </span><span className="ar-card-read">✓ Read</span></>}</span>
        <span className="ar-card-t">{a.title}</span>
        {a.dek && <span className="ar-card-d">{a.dek}</span>}
      </span>
    </Link>
  );
}
