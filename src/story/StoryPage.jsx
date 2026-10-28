// "The Short Version": a scroll story on top of the atlas, at /story. Copy lives in ./copy.js (CHAPTERS, UI);
// this file only lays it out. Each chapter = handwritten title + sticky scene with steps + a checkpoint.
import { useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { MotionConfig } from "framer-motion";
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
import { RelishLogo } from "../logo";

export default function StoryPage() {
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

  return (
    <MotionConfig reducedMotion={FORCE_MOTION ? "never" : "user"}>
      <div className={`story${FORCE_MOTION ? " force-motion" : ""}`}>
        <a className="st-skip" href="#ch-main">Skip to the story</a>
        <nav className="st-bar" aria-label="Relish">
          <Link to="/" className="st-bar-home" aria-label="Relish home"><RelishLogo variant="pom" size={0.56} /></Link>
          <Link to="/atlas" className="st-bar-atlas">{ui.footer?.atlas || "The full atlas"} →</Link>
        </nav>

        <CoverHero chapter={cover} hint={cover?.checkpoint?.type === "intro" ? cover.checkpoint : null} />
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
                ui={{ nerdOut: ui.buttons?.nerdOut }}>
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
