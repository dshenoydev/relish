// Thumbnails move by default (Amit, 2026-12-18): a slow loop made from the thumbnail's own picture. One observer marks the
// ones on screen, so nothing off screen animates; reduced motion gets stills. Add a new thumbnail class to THUMBS.
import { useEffect } from "react";
import "./motion.css";

const THUMBS = ".ar-thumb, .np-glyph, .aud-tile, .diya-vis, .ff-art, .fd-thumb, .short-thumb, .start-art, .track-art, .tp-art, .cover-art, .element-tile, .goal-article-ph";

export default function Motion() {
  useEffect(() => {
    if (!("IntersectionObserver" in window)) return;
    let n = 0;
    // starts within 40px of the screen, stops only past 400px: one line for both restarted every loop from its first frame
    // (a visible snap) each time a fast scroll crossed it back and forth (relish-motion-qa, 31 Dec 2026)
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) e.target.setAttribute("data-live", ""); }), { rootMargin: "40px" });
    const far = new IntersectionObserver((es) => es.forEach((e) => { if (!e.isIntersecting) e.target.removeAttribute("data-live"); }), { rootMargin: "400px" });
    const seen = new WeakSet();
    const scan = () => document.querySelectorAll(THUMBS).forEach((el) => { if (seen.has(el)) return; seen.add(el); el.dataset.mv = String(n++ % 4); io.observe(el); far.observe(el); });
    let t = 0; const mo = new MutationObserver(() => { clearTimeout(t); t = setTimeout(scan, 120); });
    mo.observe(document.body, { childList: true, subtree: true }); scan();
    return () => { clearTimeout(t); mo.disconnect(); io.disconnect(); far.disconnect(); };
  }, []);
  return null;
}
