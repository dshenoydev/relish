// "The Short Version": a scroll story on top of the atlas, at /story. Copy lives in ./copy.js (CHAPTERS, UI);
// this file only lays it out. Each chapter = plain kicker + handwritten title + sticky scene with steps + a checkpoint.
// The top bar always says where you are ("3 of 10 · Food pairings"); tapping it opens the chapter list.
import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { MotionConfig, motion, useScroll } from "framer-motion";
import { useReducedMotion, FORCE_MOTION } from "./motion";
import "../atlas/atlas.css";
import "./story.css";
import { CHAPTERS, UI } from "./copy";
import { Chapter, Scrolly, NerdOut } from "./scrolly";
import { SCENES, CoverHero } from "./scenes";
import { ICONS } from "./scenes/icons";
import { CHECKPOINTS } from "./checkpoints";
import GardenBed from "./GardenBed";
import { BasketDrawer } from "./Basket";
import AskRelish from "../atlas/chat/AskRelish";
import TopBar from "../ui/TopBar.jsx";
import { Fold } from "../ui/Fold.jsx";
import Icon from "../ui/Icon.jsx";

/** The chapter whose section crosses the upper third of the viewport (null on the cover). */
function useCurrentChapter(ids) {
  const [cur, setCur] = useState(null);
  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    const els = ids.map((id) => document.getElementById(`ch-${id}`)).filter(Boolean);
    const io = new IntersectionObserver((es) => {
      for (const e of es) if (e.isIntersecting) setCur(e.target.id.slice(3));
    }, { rootMargin: "-30% 0px -69% 0px", threshold: 0 });
    els.forEach((el) => io.observe(el));
    const onTop = () => { if (window.scrollY < window.innerHeight * 0.5) setCur(null); };
    window.addEventListener("scroll", onTop, { passive: true });
    return () => { io.disconnect(); window.removeEventListener("scroll", onTop); };
  }, [ids.join(",")]);
  return cur;
}

/** Slim "where am I" label + progress line; a native <details> so the chapter list works without JS. */
function WhereBar({ chapters, cur, ui, reduced }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll();
  const ch = chapters.find((c) => c.id === cur);
  const total = chapters.length;
  const close = () => { if (ref.current) ref.current.open = false; };
  return (
    <div className="st-where">
      <details ref={ref} className="st-where-d">
        <summary className="st-where-sum" aria-label={ch ? `${ch.n} ${ui.of || "of"} ${total}: ${ch.label || ch.title}. Show all chapters` : "Show all chapters"}>
          {ch ? (
            <>
              <span className="st-where-n">{ch.n} {ui.of || "of"} {total}</span>
              <span className="st-where-t">{ch.label || ch.title}</span>
            </>
          ) : (
            <span className="st-where-t">{ui.contents?.title || "What's inside"}</span>
          )}
          <Icon name="chevron" size={16} className="st-where-chev" />
        </summary>
        <ol className="st-where-list">
          {chapters.map((c) => (
            <li key={c.id} className={c.id === cur ? "is-cur" : ""}>
              <a href={`#ch-${c.id}`} onClick={close} aria-current={c.id === cur ? "location" : undefined}>
                <span className="st-where-n">{String(c.n).padStart(2, "0")}</span> {c.label || c.title}
              </a>
            </li>
          ))}
        </ol>
      </details>
      {!reduced && <motion.span className="st-where-line" style={{ scaleX: scrollYProgress }} aria-hidden="true" />}
    </div>
  );
}

export default function StoryPage({ nest = null, top = null }) {
  const navigate = useNavigate();
  const reduced = useReducedMotion();
  useEffect(() => {
    const prev = document.title;
    document.title = "The Short Version · Relish";
    return () => { document.title = prev; };
  }, []);

  const cover = CHAPTERS.find((c) => c.id === "cover" || c.scene === "cover");
  const rest = CHAPTERS.filter((c) => c !== cover);
  const ui = UI || {};
  const cur = useCurrentChapter(rest.map((c) => c.id));

  return (
    <MotionConfig reducedMotion={FORCE_MOTION ? "never" : "user"}>
      <div className={`story st-page${FORCE_MOTION ? " force-motion" : ""}`}>
        <a className="st-skip" href="#ch-main">Skip to the story</a>
        {top || <TopBar here="/story" />}
        <div className="st-where-strip">
          <WhereBar chapters={rest} cur={cur} ui={ui} reduced={reduced} />
        </div>

        <CoverHero chapter={cover} hint={cover?.checkpoint?.type === "intro" ? cover.checkpoint : null} lede={ui.lede} />
        <div className="st-contents">
          <Fold icon="list" title={ui.contents?.title || "What's inside"} preview={ui.contents?.preview} className="st-fold">
            <ol className="st-contents-list">
              {rest.map((c) => (
                <li key={c.id}>
                  <a href={`#ch-${c.id}`}><span className="st-where-n">{String(c.n).padStart(2, "0")}</span> <b>{c.label || c.title}</b> <span className="st-contents-t">{c.title}</span></a>
                </li>
              ))}
            </ol>
          </Fold>
        </div>
        {nest}
        {cover?.steps?.length > 0 && (
          <section className="st-chapter st-ch-cover" aria-label={cover.title}>
            <Scrolly steps={cover.steps} side="right" Scene={SCENES.cover} sceneProps={{ chapter: cover }} icons={ICONS.cover} />
            <NerdOut links={cover.nerdOut} label={ui.buttons?.nerdOut || "Nerd out"} />
          </section>
        )}

        <main id="ch-main">
          {rest.map((ch, i) => {
            const Cp = CHECKPOINTS[ch.checkpoint?.type];
            return (
              <Chapter key={ch.id} chapter={ch} side={i % 2 ? "right" : "left"} Scene={SCENES[ch.scene] || SCENES[ch.id]} icons={ICONS[ch.scene] || []}
                total={rest.length} ui={{ ...ui, nerdOut: ui.buttons?.nerdOut }}>
                {Cp && <Cp cp={ch.checkpoint} id={`cp-${ch.id}`} ui={ui} chapters={CHAPTERS} />}
              </Chapter>
            );
          })}
        </main>

        <footer className="st-foot">
          {ui.footer?.disclaimer && <p>{ui.footer.disclaimer}</p>}
          {ui.footer?.credits && <p className="st-foot-small">{ui.footer.credits}</p>}
          {reduced && ui.reducedMotion && <p className="st-foot-small">{ui.reducedMotion}</p>}
          <p><Link to="/articles">Short reads for every season →</Link> · <Link to="/atlas">{ui.footer?.atlas || "The full atlas"} →</Link></p>
        </footer>

        <GardenBed ui={ui} />
        <BasketDrawer ui={ui} />
        {/* Ask Relish is the atlas chat; its styles are scoped under .atlas, so it gets a zero-size .atlas wrapper. */}
        <div className="atlas st-chat">
          <AskRelish onOpenNutrient={(id) => navigate(`/atlas#n=${id}`)} onJump={(id) => navigate(`/atlas#${id}`)} />
        </div>
      </div>
    </MotionConfig>
  );
}
