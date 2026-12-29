import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "../story/motion";
import { artEntry, artReady, artSrc, artPoster } from "./art";

// Renders a registered piece of art (article manifest first, then the story's), or nothing while it is not ready.
// Images are lazy; videos are muted, inline, looping, preload="none", and play only while on screen.
export default function ArticleArt({ name, className = "", alt, eager = false }) {
  const a = artEntry(name);
  const [failed, setFailed] = useState(false);
  const reduced = useReducedMotion();
  const vid = useRef(null);
  const [paused, setPaused] = useState(false);
  const ok = artReady(name) && !failed;

  useEffect(() => {
    const v = vid.current;
    if (!ok || !v || a.kind !== "video" || reduced || paused) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) v.play?.().catch(() => {}); else v.pause?.(); }, { rootMargin: "100px 0px", threshold: 0.15 });
    io.observe(v);
    return () => { io.disconnect(); v.pause?.(); };
  }, [ok, a, reduced, paused]);

  if (!ok) return null;
  const text = alt ?? a.alt ?? "";
  return (
    <figure className={`st-art st-art-${a.kind}${a.framed ? " is-framed" : ""} ${className}`} style={{ aspectRatio: a.aspect }} aria-hidden={text ? undefined : "true"}>
      {a.kind === "video" ? (
        <>
          <video ref={vid} src={artSrc(name)} poster={artPoster(name)} muted playsInline loop preload="none" aria-label={text || undefined} onError={() => setFailed(true)} />
          {/* WCAG 2.2.2: anything that moves for more than five seconds gets a pause control */}
          {!reduced && (
            <button type="button" className="st-art-pause" aria-label={paused ? "Play the animation" : "Pause the animation"} aria-pressed={paused}
              onClick={() => { const v = vid.current; if (!v) return; if (paused) { setPaused(false); } else { v.pause?.(); setPaused(true); } }}>
              {paused ? "▶" : "❚❚"}
            </button>
          )}
        </>
      ) : (
        <img src={artSrc(name)} alt={text} loading={eager ? "eager" : "lazy"} decoding="async" onError={() => setFailed(true)} />
      )}
    </figure>
  );
}
