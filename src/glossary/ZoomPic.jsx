// A vocab-card picture that opens larger. Tap the picture: it pops out of the card into a full-screen view with its
// caption and credit kept. Closes with Close, Escape, or a tap outside the picture. Escape and outside taps are ignored by
// the card underneath while the view is open (see the `.lb-back` checks in Term.jsx and GlossaryPage.jsx).
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

export function ZoomPic({ src, alt, credit, creditUrl, width, height }) {
  const [big, setBig] = useState(false);
  return (
    <>
      <figure className="gl-pop-fig">
        <button type="button" className="gl-zoom" onClick={() => setBig(true)} aria-label={`Enlarge picture: ${alt}`}>
          <img src={src} alt="" loading="lazy" decoding="async" width={width} height={height} />
        </button>
        <figcaption>{creditUrl ? <a href={creditUrl} target="_blank" rel="noopener noreferrer">{credit}</a> : credit}</figcaption>
      </figure>
      {big && <Lightbox src={src} alt={alt} credit={credit} creditUrl={creditUrl} onClose={() => setBig(false)} />}
    </>
  );
}

function Lightbox({ src, alt, credit, creditUrl, onClose }) {
  const closeRef = useRef(null);
  useEffect(() => {
    const before = document.activeElement;
    closeRef.current?.focus();
    const key = (ev) => { if (ev.key === "Escape") { ev.preventDefault(); ev.stopPropagation(); onClose(); } };
    document.addEventListener("keydown", key, true);
    return () => { document.removeEventListener("keydown", key, true); before?.focus?.({ preventScroll: true }); };
  }, [onClose]);
  return createPortal(
    <div className="lb-back" role="dialog" aria-modal="true" aria-label={`Picture: ${alt}`}
      onPointerDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <figure className="lb-fig">
        <img src={src} alt={alt} />
        <figcaption>{creditUrl ? <a href={creditUrl} target="_blank" rel="noopener noreferrer">{credit}</a> : credit}</figcaption>
      </figure>
      <button ref={closeRef} type="button" className="lb-close" onClick={onClose}>Close picture</button>
    </div>,
    document.body
  );
}
