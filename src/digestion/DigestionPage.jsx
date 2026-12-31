// /digestion — one egg bite followed from mouth to colon, down to the molecule. Each section is drawn only when its
// file in ./data exists. The bite stays on the page; every other part opens over it as a window (docs/windows.md), so a
// tap never throws the reader down the page and Back returns to the same spot.
import { useMemo } from "react";
import TopBar from "../ui/TopBar.jsx";
import { PageHead } from "../ui/Fold.jsx";
import SiteFooter from "../ui/SiteFooter.jsx";
import Windows, { useWindows } from "../ui/Windows.jsx";
import { LifeCtx } from "../foods/life/data.js";
import { useStack } from "../foods/life/Sheet.jsx";
import { useDigestion, merge, arr } from "./data.js";
import { Status } from "./bits.jsx";
import { Sheets } from "./Sheets.jsx";
import Journey from "./Journey.jsx";
import FollowNutrient from "./FollowNutrient.jsx";
import Enzymes from "./Enzymes.jsx";
import Trypsin from "./Trypsin.jsx";
import Microbes from "./Microbes.jsx";
import Animals from "./Animals.jsx";
import Variation from "./Variation.jsx";
import Debates from "./Debates.jsx";
import "../foods/life/life.css";
import "./digestion.css";

export default function DigestionPage() {
  const sections = useDigestion();
  const merged = useMemo(() => (sections ? merge(sections) : null), [sections]);
  const { stack, open, back, home } = useStack();
  const ctx = useMemo(() => (merged ? { ...merged, open } : null), [merged, open]);

  // [id, label, draw, line]
  const parts = [];
  if (sections) {
    const s = sections;
    const enzymes = [s["protein-enzymes"], s["other-enzymes"]].filter(Boolean);
    if (arr(s.journey?.stops).length) parts.push(["journey", "The bite", (n) => <Journey n={n} data={s.journey} />]);
    const follow = ["follow-calcium", "follow-sodium", "follow-potassium", "follow-phosphorus", "follow-iron", "follow-vitamin-c", "follow-folate", "follow-vitamin-b12", "follow-magnesium", "follow-zinc", "follow-iodine", "follow-selenium", "follow-thiamine", "follow-riboflavin", "follow-niacin", "follow-b6", "follow-biotin", "follow-pantothenate", "follow-copper", "follow-manganese", "follow-chromium", "follow-molybdenum", "follow-fluoride", "follow-choline"].map((k) => s[k]).filter(Boolean);
    if (follow.length) parts.push(["follow", "Follow a nutrient", (n) => <FollowNutrient n={n} files={follow} />]);
    if (merged.rows.length) parts.push(["enzymes", "Enzymes", (n) => <Enzymes n={n} sections={enzymes} rows={merged.rows} />]);
    if (s.trypsin) parts.push(["trypsin", "Trypsin", (n) => <Trypsin n={n} data={s.trypsin} />]);
    if (s.microbes) parts.push(["microbes", "Fibre + microbes", (n) => <Microbes n={n} data={s.microbes} />]);
    if (s.animals) parts.push(["animals", "Animals", (n) => <Animals n={n} data={s.animals} />, s.animals.line]);
    if (s.variation) parts.push(["variation", "People differ", (n) => <Variation n={n} data={s.variation} />, s.variation.line]);
    if (arr(s.debates?.debates).length) parts.push(["debates", "Debates", (n) => <Debates n={n} data={s.debates} />, s.debates.line]);
  }
  const here = parts.filter(([id]) => id === "journey"), doors = parts.filter(([id]) => id !== "journey");
  const win = useWindows({ valid: (id, i) => i === 0 && doors.some((d) => d[0] === id) });
  const at = parts.findIndex(([id]) => id === win.stack[0]), part = parts[at];

  return (
    <div className="rl-page dg-page">
      <TopBar here="/digestion" />
      <div data-win-home><PageHead kicker="Digestion" title="What happens to a bite" lede="One mouthful of egg, mouth to colon, down to the molecule." /></div>
      <main className="lf dg">
        {!sections && <p className="lf-small" aria-busy="true">Loading…</p>}
        {sections && !parts.length && <p>This page is being written.</p>}
        {ctx && parts.length > 0 && (
          <LifeCtx.Provider value={ctx}>
            <div data-win-home>
              <nav className="lf-nav dg-nav" aria-label="Parts of this page" data-no-gloss data-opens-skip>
                {doors.map(([id, label]) => <button key={id} type="button" onClick={(e) => win.open(id, e.currentTarget)}>{label}</button>)}
              </nav>
              <p className="dg-legend"><Status s="established" always /><Status s="not-found" always /><Status s="open" always /></p>
              {here.map(([id, , draw]) => <div key={id}>{draw(1)}</div>)}
              {/* the same parts again, where a reader who has scrolled past the bite arrives */}
              <div className="lf-tiles dg-doors">
                {doors.map(([id, label, , line]) => (
                  <button key={id} type="button" className={`lf-tile lf-sec-${id}`} data-no-gloss data-opens-skip onClick={(e) => win.open(id, e.currentTarget)}>
                    <span className="lf-tile-t">{label}</span>{line && <span className="lf-tile-l">{line}</span>}
                  </button>
                ))}
              </div>
              <p className="dg-doctor">Stomach or bowel symptoms that worry you: talk to a clinician.</p>
            </div>
            <Windows win={win} layers={part ? [{ strip: "What happens to a bite" },
              { id: part[0], label: part[1], strip: null, body: <div className="dg-win" ref={titled}>{part[2](at + 1)}</div> }] : [{}]} />
            <Sheets stack={stack} back={back} home={home} />
          </LifeCtx.Provider>
        )}
      </main>
      <div data-win-home><SiteFooter /></div>
    </div>
  );
}

// the window puts focus on its heading; the shared Section draws that heading, so it is marked here
function titled(el) {
  const h = el?.querySelector("h2");
  if (h) { h.tabIndex = -1; h.dataset.winTitle = ""; }
}
