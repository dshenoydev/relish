// Thumbnails move by default (Amit, 2026-12-18): a slow loop made from the thumbnail's own picture. One observer marks the
// ones on screen, so nothing off screen animates; reduced motion gets stills. Add a new thumbnail class to THUMBS.
import { useEffect } from "react";
import "./motion.css";

const THUMBS = ".ar-thumb, .np-glyph, .aud-tile, .diya-vis, .ff-art, .fd-thumb, .short-thumb, .start-art, .track-art, .tp-art, .cover-art, .element-tile, .goal-article-ph";

export default function Motion() {
  useEffect(() => {
    if (!("IntersectionObserver" in window)) return;
    let n = 0;
    const io = new IntersectionObserver((es) => es.forEach((e) => e.target.toggleAttribute("data-live", e.isIntersecting)), { rootMargin: "40px" });
    const seen = new WeakSet();
    const scan = () => document.querySelectorAll(THUMBS).forEach((el) => { if (seen.has(el)) return; seen.add(el); el.dataset.mv = String(n++ % 4); io.observe(el); });
    let t = 0; const mo = new MutationObserver(() => { clearTimeout(t); t = setTimeout(scan, 120); });
    mo.observe(document.body, { childList: true, subtree: true }); scan();
    return () => { clearTimeout(t); mo.disconnect(); io.disconnect(); };
  }, []);
  return null;
}
