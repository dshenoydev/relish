// The end of an article, as a finale (Amit, 26 Dec 2026): the moment (the guide arrives, the nourishment counter fills, the
// one takeaway), the doorway (one big next step, with swipe-able others, each a different KIND), and a trail of stepping
// stones. Quiet articles (eating disorders, crisis, grief) get a calm version: no celebration, one gentle step.
// The doors are data: src/articles/finale/<slug>.json, built and checked by scripts/articles/{build,check}-finale.mjs.
// Nothing leaves this device: the trail and "last time" live in localStorage (relish.trail, relish.finale.last).
import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import Icon from "../ui/Icon.jsx";
import Sprite from "../guide/Sprite.jsx";
import { getLook } from "../guide/look.js";
import { isStill } from "../ui/still.js";
import { total, EVENT as NOURISH } from "../insights/nourish.js";
import { BY_SLUG } from "./meta";
import { artReal, artScene } from "./art";
import { W } from "../ui/world.jsx";
import { useSituation } from "../tailor/useTailor.js";
import { situationsFor } from "../tailor/variants/index.js";
import { favourSituation } from "./finaleOrder.js";
import { load as wantLoad, save as wantSave } from "../start/want.js";
import "./finale.css";

const FILES = import.meta.glob("./finale/*.json", { import: "default" });
const KIND = {
  read: { verb: "Read on", icon: "book" }, play: { verb: "Play it", icon: "play" }, inside: { verb: "Go inside", icon: "spark" },
  anatomy: { verb: "Cut it open", icon: "leaf" }, festival: { verb: "A festival", icon: "calendar" },
  plate: { verb: "Build it on a plate", icon: "bowl" }, words: { verb: "Look a word up", icon: "type" }, home: { verb: "There is more", icon: "heart" },
};
const get = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const put = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode: lasts for this page */ } };

/** Doors in the order to show: never the same first kind as last time; the data already keeps kinds from sitting side by side. */
function arrange(doors, last) {
  const i = doors.findIndex((d) => d.kind !== last && d.kind !== "words");
  if (i <= 0) return doors;
  const r = [...doors.slice(i), ...doors.slice(0, i)];
  for (let j = 1; j < r.length; j++) if (r[j].kind === r[j - 1].kind) return doors;   // a rotation must not break the rule
  return r;
}

function Pic({ slug, k, big }) {
  const ph = slug && artReal(slug), sc = slug && artScene(slug);
  // the credit is not drawn on the picture: a disclosure under it keeps it one tap away
  const img = (x, credit) => x && <><img className="fin-img" src={x.src} alt="" width={x.w} height={x.h} loading="lazy" decoding="async" />{credit && x.credit && <details className="fin-credit"><summary>Photo credit</summary><span>{x.credit}</span></details>}</>;
  return (
    <span className="fin-pic">
      <W real={img(ph, true) || img(sc)} cozy={img(sc) || img(ph, true)} />
      <span className="fin-glyph"><Icon name={k.icon} size={big ? 54 : 38} /></span><i /><i /><i />
    </span>
  );
}

function Door({ d, big, here }) {
  const k = KIND[d.kind] || KIND.read;
  return (
    <li className={`fin-door fin-k-${d.kind}${big ? " is-big" : ""}`}>
      <Link to={d.to} className="fin-door-link" data-kind={d.kind} onClick={() => put("relish.finale.last", d.kind)}>
        <Pic slug={d.slug || here} k={k} big={big} />
        <span className="fin-verb">{k.verb}</span>
        <span className="fin-title">{d.title}</span>
        
        <span className="fin-go">Go <Icon name="arrow" size={16} /></span>
      </Link>
    </li>
  );
}

export default function Finale({ a, quiet, first }) {
  const slug = a.slug;
  const [doors, setDoors] = useState(null);
  const [pts, setPts] = useState(() => total());
  const [gain, setGain] = useState(0);
  const [shown, setShown] = useState(false);
  const root = useRef(null), rail = useRef(null);
  const [look] = useState(getLook);
  const [trail, setTrail] = useState([]);
  const sit = useSituation();   // the reader's own situation: read doors for it move up (nothing hidden)
  const ordered = useMemo(() => favourSituation(doors, sit, situationsFor, get("relish.finale.last", "")), [doors, sit]);

  useEffect(() => {
    let live = true;
    FILES[`./finale/${slug}.json`]?.().then((d) => { if (live) setDoors(arrange(d, get("relish.finale.last", ""))); }).catch(() => {});
    return () => { live = false; };
  }, [slug]);
  useEffect(() => {
    const t = get("relish.trail", []).filter((s) => s !== slug && BY_SLUG[s]);
    t.push(slug); put("relish.trail", t.slice(-12)); setTrail(t.slice(-6));
  }, [slug]);
  useEffect(() => {
    const on = (e) => { setGain(e.detail?.n || 0); setPts(e.detail?.total ?? total()); };
    window.addEventListener(NOURISH, on); return () => window.removeEventListener(NOURISH, on);
  }, []);
  useEffect(() => {      // the moment plays once, when the finale is first on screen
    if (!root.current || typeof IntersectionObserver === "undefined") { setShown(true); return; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setShown(true); io.disconnect(); } }, { threshold: 0.35 });
    io.observe(root.current); return () => io.disconnect();
  }, []);
  useEffect(() => {      // the guide's last Next lands here
    const go = () => root.current?.scrollIntoView({ behavior: isStill() || matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
    window.addEventListener("relish-guide-done", go); return () => window.removeEventListener("relish-guide-done", go);
  }, []);

  const lead = useMemo(() => {
    if (!ordered) return [];
    const d = quiet ? ordered.filter((x) => x.kind === "read").slice(0, 1) : ordered;
    return first && !quiet ? [{ kind: "home", to: "/?start=0", title: "Take me to Relish", reason: "The rest of the kitchen." }, ...d] : d;
  }, [ordered, quiet, first]);
  const point = a.arc?.point || (a.skim || [])[0] || a.dek;
  const still = typeof document !== "undefined" && isStill();
  const next = (dir) => { const r = rail.current; if (r) r.scrollBy({ left: dir * (r.firstChild?.getBoundingClientRect().width || 280), behavior: still ? "auto" : "smooth" }); };
  const ahead = (ordered || []).filter((d) => d.kind !== "words").slice(0, 3);

  if (quiet) return (
    <section ref={root} className="fin fin-quiet" id="finale" aria-labelledby="fin-t">
      <h2 id="fin-t">Take your time</h2>
      <p className="fin-line">There is nothing to finish. When you are ready, here is one gentle place to go next.</p>
      {lead[0] && <ul className="fin-rail is-single"><Door d={lead[0]} big here={slug} /></ul>}
      <p className="fin-alt"><Link to="/articles">Browse the library</Link></p>
    </section>
  );

  return (
    <section ref={root} className={`fin${shown ? " is-on" : ""}`} id="finale" aria-label="The end of this article">
      <div className="fin-moment">
        <div className="fin-sprite" aria-hidden="true"><Sprite body={look.body} costume={look.costume} pose="cheer" size={88} />{!still && <span className="fin-pop"><i /><i /><i /><i /><i /><i /></span>}</div>
        <div className="fin-said">
          
          <p className="fin-take"><b>One thing to keep:</b> {point}</p>
          <p className="fin-nour" role="status">
            <span className="fin-nour-n">{pts}</span> nourishment{gain > 0 && <b className="fin-gain"> +{gain} for this one</b>}
            <span className="fin-meter" aria-hidden="true"><span style={{ "--w": `${(pts % 50) * 2}%` }} /></span>
          </p>
        </div>
      </div>

      {lead.length > 0 && (
        <div className="fin-doorway">
          <h3 className="fin-h">Where to next?</h3>
          <ul className="fin-rail" ref={rail} tabIndex={0} aria-label="Next steps, swipe sideways for more">{lead.map((d, i) => <Door key={d.to + d.kind} d={d} big={i === 0} here={slug} />)}</ul>
          {lead.length > 1 && <div className="fin-arrows"><button type="button" onClick={() => next(-1)} aria-label="Previous next step"><Icon name="back" size={18} /></button><button type="button" onClick={() => next(1)} aria-label="More next steps"><Icon name="arrow" size={18} /></button></div>}
        </div>
      )}

      <div className="fin-trail">
        <h3 className="fin-h">Your trail</h3>
        <ol className="fin-stones" aria-label="The path you have walked, and where it could go">
          {trail.slice(0, -1).map((s) => <li key={s} className="fin-stone is-past"><Link to={`/articles/${s}`}>{BY_SLUG[s]?.title}</Link></li>)}
          <li className="fin-stone is-here" aria-current="step"><span>{a.title}</span></li>
          {ahead.map((d) => <li key={d.to} className="fin-stone is-ahead"><Link to={d.to}>{d.title}</Link></li>)}
        </ol>
        <p className="fin-thread"><Link to="/plate/build">Build a plate</Link></p>
      </div>
    </section>
  );
}
