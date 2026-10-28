// Story chapters on top of the scroll engine in scrollyCore.jsx (re-exported here).
import { Link } from "react-router-dom";
import HandTitle from "./HandTitle";
import { Cameo } from "./bits";
import { Scrolly, HandSprinkle } from "./scrollyCore";
import { Fold } from "../ui/Fold.jsx";
import Icon from "../ui/Icon.jsx";
export { useSectionProgress, useActiveStep, Scrolly, HandSprinkle } from "./scrollyCore";

const CAMEOS = ["mango", "lemon", "dal", "carrot"];

/** Icons for the export buttons (ExportRow `icons`), by EXPORT_TARGETS id. */
export const EXPORT_ICONS = {
  copy: "copy", notion: "copy", md: "download", csv: "download", txt: "download", ics: "calendar", gcal: "calendar",
  print: "print", share: "share", notes: "list", reminders: "check", keep: "list", anylist: "list", alexa: "cart",
  amazon: "cart", instacart: "cart", chatgpt: "chat", claude: "chat", gemini: "chat",
};

/** Deeper atlas pages, folded: one line closed, the links open. */
export function NerdOut({ links = [], label = "Nerd out" }) {
  if (!links.length) return null;
  return (
    <div className="st-nerd">
      <Fold icon="book" title={label} preview={links.map(([id, text]) => text || id).join(" · ")} className="st-fold">
        <nav className="st-nerd-links" aria-label={label}>
          {links.map(([id, text]) => (
            <Link key={id} to={`/atlas#${id}`} className="st-nerd-link">{text || id}<Icon name="arrow" size={14} /></Link>
          ))}
        </nav>
      </Fold>
    </div>
  );
}

/** "4 sourced facts, then a quick quiz": what this chapter holds, counted from the copy. */
function whatsHere(chapter, ui) {
  const facts = (chapter.steps || []).filter((s) => s.fact?.src?.url).length;
  const then = ui?.then?.[chapter.checkpoint?.type];
  const f = facts && ui?.facts ? ui.facts(facts) : "";
  if (f && then) return `${f}, then ${then}.`;
  return f ? `${f}.` : then ? `${then[0].toUpperCase()}${then.slice(1)}.` : "";
}

/** One chapter: plain kicker ("Chapter 3 of 10 · Food pairings"), handwritten title, what's here, the scrolly, the checkpoint. */
export function Chapter({ chapter, side, Scene, icons, ui, total, children }) {
  const what = whatsHere(chapter, ui);
  return (
    <section className={`st-chapter st-ch-${chapter.id}`} id={`ch-${chapter.id}`} aria-labelledby={`t-${chapter.id}`} data-label={chapter.label || chapter.title} data-n={chapter.n}>
      <header className={`st-ch-head st-side-${side}`}>
        {chapter.n != null && (
          <p className="st-ch-n">
            <span className="st-ch-num">{String(chapter.n).padStart(2, "0")}</span>
            <span className="st-ch-kick">
              {ui?.chapterWord || "Chapter"} {chapter.n}{total ? ` ${ui?.of || "of"} ${total}` : ""}{chapter.label ? ` · ${chapter.label}` : ""}
            </span>
          </p>
        )}
        <HandTitle id={`t-${chapter.id}`} text={chapter.title} />
        <HandSprinkle hand={chapter.hand} />
        {what && <p className="st-ch-what">{what}</p>}
        <Cameo kind={CAMEOS[(chapter.n || 0) % CAMEOS.length]} from={side === "right" ? "left" : "right"} className={`st-ch-cameo st-ch-cameo-${side === "right" ? "l" : "r"}`} size={72} voxel />
      </header>
      <Scrolly steps={chapter.steps || []} side={side} Scene={Scene} sceneProps={{ chapter }} icons={icons} />
      {children}
      <NerdOut links={chapter.nerdOut} label={ui?.nerdOut || "Nerd out"} />
    </section>
  );
}
