import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "./motion";
import { STORY_ART, storyArtReady, storyArtSrc, storyPoster } from "./art";

// Renders a registered piece of art, or nothing while it is not ready (or if the file fails to load).
// Images are lazy; videos are muted, inline, looping, preload="none", and play only while on screen.
export default function StoryArt({ name, className = "", alt }) {
  const a = STORY_ART[name];
  const [failed, setFailed] = useState(false);
  const reduced = useReducedMotion();
  const vid = useRef(null);
  const ok = storyArtReady(name) && !failed;

  useEffect(() => {
    const v = vid.current;
    if (!ok || !v || a.kind !== "video" || reduced) return;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { v.play?.().catch(() => {}); } else v.pause?.();
    }, { rootMargin: "100px 0px", threshold: 0.15 });
    io.observe(v);
    return () => { io.disconnect(); v.pause?.(); };
  }, [ok, a, reduced]);

  if (!ok) return null;
  const text = alt ?? a.alt ?? "";
  return (
    <figure className={`st-art st-art-${a.kind} ${className}`} style={{ aspectRatio: a.aspect }} aria-hidden={text ? undefined : "true"}>
      {a.kind === "video" ? (
        <video ref={vid} src={storyArtSrc(name)} poster={storyPoster(name)} muted playsInline loop preload="none"
          aria-label={text || undefined} onError={() => setFailed(true)} />
      ) : (
        <img src={storyArtSrc(name)} alt={text} loading="lazy" decoding="async" onError={() => setFailed(true)} />
      )}
    </figure>
  );
}
