// A picture strip for one step: a few frames that play once when the strip comes into view and can be tapped through.
// Data: src/articles/pics/data/<slug>.json (docs/picture-steps.md). The picture shows the action and its amounts; the
// sentence beside it is never changed.
//  - "I have this": where a step offers a choice (lemon OR vinegar OR dahi) the reader picks what is in the kitchen and
//    the frames follow. The pick is remembered on this device per choice id, and shared by every strip that uses it.
//  - Still form: with reduced motion, "keep things still" or calm mode, nothing plays; all frames are laid out as a
//    numbered storyboard. The same storyboard is the enlarged view.
//  - Quiet pages (eating disorders, crisis) never get a strip: ArticlePage does not load pictures for them.
import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Icon from "../../ui/Icon.jsx";
import { useReducedMotion } from "../../story/motion";
import { glossify } from "../../glossary/glossify.jsx";
import { add as addInsight, load as loadInsights } from "../../insights/store.js";
import Frame from "./frames.jsx";
import "./pics.css";

const HAVE = "relish.pics.have", EVT = "relish-pics-have";
const readHave = () => { try { return JSON.parse(localStorage.getItem(HAVE)) || {}; } catch { return {}; } };
function useHave(id, fallback) {
  const [v, set] = useState(() => (id && readHave()[id]) || fallback);
  useEffect(() => {
    if (!id) return undefined;
    const sync = () => set(readHave()[id] || fallback);
    window.addEventListener(EVT, sync);
    return () => window.removeEventListener(EVT, sync);
  }, [id, fallback]);
  const pick = (x) => { set(x); try { localStorage.setItem(HAVE, JSON.stringify({ ...readHave(), [id]: x })); } catch { /* private mode */ } window.dispatchEvent(new Event(EVT)); };
  return [v, pick];
}

const plain = (cap = "") => cap.replace(/\*\*/g, "");
// Frames are lettered, never numbered: the only numbers in an action block are the plan steps. One frame, no letter.
const letter = (i) => String.fromCharCode(97 + i);
/** "Wait **5 minutes**." -> words with the bold part bold, and glossary words tappable. */
function Cap({ text = "" }) {
  return text.split("**").map((part, i) => (i % 2 ? <b key={i}>{part}</b> : <span key={i}>{glue(glossify(part, { key: `pic${i}` }))}</span>));
}
// a glossary word is a button, so a line could break between it and the "?" after it: keep the two together
function glue(nodes) {
  if (!Array.isArray(nodes)) return nodes;
  const out = [];
  for (let i = 0; i < nodes.length; i++) {
    const n = nodes[i], next = nodes[i + 1], m = typeof n !== "string" && typeof next === "string" && next.match(/^[?!.,;:)]+/);
    if (m) { out.push(<span key={`g${i}`} className="pic-glue">{n}{m[0]}</span>, next.slice(m[0].length)); i++; } else out.push(n);
  }
  return out;
}

const calmNow = () => typeof document !== "undefined" && (Number(document.documentElement.dataset.calm || 0) >= 1 || document.documentElement.dataset.still === "1");

function Board({ frames, uid, big }) {
  return (
    <ol className={`pic-board${big ? " is-big" : ""}`}>
      {frames.map((f, i) => (
        <li key={i}>
          <div className="pic-stage"><Frame f={f} label={plain(f.cap)} id={`${uid}-b${big ? "z" : ""}${i}`} />{frames.length > 1 && <span className="pic-n" aria-hidden="true">{letter(i)}</span>}</div>
          <p className="pic-cap"><Cap text={f.cap} /></p>
        </li>
      ))}
    </ol>
  );
}

function Zoom({ title, frames, uid, onClose }) {
  const ref = useRef(null);
  useEffect(() => {
    const prev = document.activeElement;
    ref.current?.focus();
    const key = (e) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", key);
    return () => { document.removeEventListener("keydown", key); prev?.focus?.({ preventScroll: true }); };
  }, [onClose]);
  return createPortal(
    <div className="pic-zoom" role="dialog" aria-modal="true" aria-label={title} onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="pic-zoom-in" ref={ref} tabIndex={-1}>
        <header><h3>{title}</h3><button type="button" className="pic-x" onClick={onClose} aria-label="Close the pictures"><Icon name="close" size={20} /></button></header>
        <Board frames={frames} uid={uid} big />
      </div>
    </div>,
    document.body,
  );
}

const BADGE = { tested: ["check", "Tested swap"], tradition: ["info", "Kitchen tradition, not lab-tested"] };

export default function PicStrip({ strip, slug, k }) {
  const uid = useId().replace(/:/g, "");
  const reduced = useReducedMotion();
  const still = reduced || calmNow();
  const ch = strip.choice;
  const [have, setHave] = useHave(ch?.id, ch?.options[0].id);
  const frames = (ch ? strip.frames[have] || strip.frames[ch.options[0].id] : strip.frames) || [];
  const [at, setAt] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [zoom, setZoom] = useState(false);
  const [saved, setSaved] = useState(() => typeof window !== "undefined" && loadInsights().some((x) => x.id === `swap:${slug}:${k}`));
  const box = useRef(null), played = useRef(false);
  const n = frames.length, i = Math.min(at, n - 1), f = frames[i];

  // play once, the first time most of the strip is on screen
  useEffect(() => {
    if (still || !box.current || played.current) return undefined;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !played.current) { played.current = true; setAt(0); setPlaying(true); io.disconnect(); }
    }, { threshold: 0.65 });
    io.observe(box.current);
    return () => io.disconnect();
  }, [still]);
  useEffect(() => {
    if (!playing) return undefined;
    if (i >= n - 1) { setPlaying(false); return undefined; }
    const t = setTimeout(() => setAt(i + 1), (frames[i].secs || 2.8) * 1000);
    return () => clearTimeout(t);
  }, [playing, i, n, frames]);

  if (!n) return null;
  const go = (j) => { played.current = true; setPlaying(false); setAt((j + n) % n); };
  const pick = (id) => { setHave(id); played.current = true; setAt(0); setPlaying(!still); };
  const save = () => {
    addInsight({ id: `swap:${slug}:${k}`, kind: "article", ref: slug, title: strip.title, text: frames.map((x) => plain(x.cap)).join(" ") });
    setSaved(true);
  };
  const [bIcon, bText] = BADGE[strip.badge] || [];

  return (
    <figure className={`pic${still ? " is-still" : ""}`} ref={box} data-pic={k}>
      {(bText || ch) && (
        <div className="pic-top">
          {bText && <span className={`pic-badge is-${strip.badge}`}><Icon name={bIcon} size={13} /> {bText}</span>}
          {ch && (
            <div className="pic-have" role="group" aria-label={ch.ask || "I have this"}>
              <span className="pic-have-q">{ch.ask || "I have"}</span>
              {ch.options.map((o) => <button key={o.id} type="button" aria-pressed={o.id === have} onClick={() => pick(o.id)}>{o.label}</button>)}
            </div>
          )}
        </div>
      )}
      {still ? <Board frames={frames} uid={uid} /> : (
        <>
          <button type="button" className="pic-stage" onClick={() => go(i + 1)} aria-label={`Picture ${i + 1} of ${n}: ${plain(f.cap)}. Next picture`}>
            <Frame key={`${have}-${i}`} f={f} label="" id={`${uid}-${i}`} />
          </button>
          <figcaption className="pic-cap" aria-live="polite">{n > 1 && <span className="pic-n is-in" aria-hidden="true">{letter(i)}</span>} <Cap text={f.cap} /></figcaption>
        </>
      )}
      <div className="pic-bar">
        {!still && n > 1 && (
          <>
            <button type="button" className="pic-ctl" onClick={() => (playing ? setPlaying(false) : (played.current = true, setAt(i >= n - 1 ? 0 : i), setPlaying(true)))} aria-label={playing ? "Pause the pictures" : "Play the pictures"}>
              {playing ? <span className="pic-pause" aria-hidden="true" /> : <Icon name="play" size={15} />}
            </button>
            <span className="pic-dots">
              {frames.map((_, j) => <button key={j} type="button" aria-label={`Picture ${j + 1} of ${n}`} aria-current={j === i ? "step" : undefined} onClick={() => go(j)}><i /></button>)}
            </span>
          </>
        )}
        <span className="pic-sp" />
        {strip.save !== false && strip.badge && <button type="button" className="pic-ctl is-text" onClick={save} disabled={saved}><Icon name={saved ? "check" : "heart"} size={14} /> {saved ? "Saved" : "Save"}</button>}
        {!still && <button type="button" className="pic-ctl is-text" onClick={() => setZoom(true)} aria-haspopup="dialog"><Icon name="search" size={14} /> All {n}</button>}
      </div>
      {zoom && <Zoom title={strip.title} frames={frames} uid={uid} onClose={() => setZoom(false)} />}
    </figure>
  );
}
