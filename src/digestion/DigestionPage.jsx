// /digestion — one egg bite followed from mouth to colon, down to the molecule. Each section is drawn only when its
// file in ./data exists.
import { useEffect, useMemo, useState } from "react";
import TopBar from "../ui/TopBar.jsx";
import { PageHead } from "../ui/Fold.jsx";
import SiteFooter from "../ui/SiteFooter.jsx";
import { LifeCtx, reducedMotion } from "../foods/life/data.js";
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
    if (s.animals) parts.push(["animals", "Animals", (n) => <Animals n={n} data={s.animals} />]);
    if (s.variation) parts.push(["variation", "People differ", (n) => <Variation n={n} data={s.variation} />]);
    if (arr(s.debates?.debates).length) parts.push(["debates", "Debates", (n) => <Debates n={n} data={s.debates} />]);
  }

  return (
    <div className="rl-page dg-page">
      <TopBar here="/digestion" />
      <PageHead kicker="Digestion" title="What happens to a bite" lede="One mouthful of egg, mouth to colon, down to the molecule." />
      <main className="lf dg">
        {!sections && <p className="lf-small" aria-busy="true">Loading…</p>}
        {sections && !parts.length && <p>This page is being written.</p>}
        {ctx && parts.length > 0 && (
          <LifeCtx.Provider value={ctx}>
            <Nav parts={parts} />
            <p className="dg-legend"><Status s="established" always /><Status s="not-found" always /><Status s="open" always /></p>
            {parts.map(([id, , draw], i) => <div key={id}>{draw(i + 1)}</div>)}
            <p className="dg-doctor">Stomach or bowel symptoms that worry you: talk to a clinician.</p>
            <Sheets stack={stack} back={back} home={home} />
          </LifeCtx.Provider>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}

function Nav({ parts }) {
  const [at, setAt] = useState(parts[0]?.[0]);
  const ids = parts.map((p) => p[0]).join(" ");
  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return undefined;
    const io = new IntersectionObserver((es) => { es.forEach((e) => { if (e.isIntersecting) setAt(e.target.id.replace("life-", "")); }); }, { rootMargin: "-30% 0px -60% 0px" });
    ids.split(" ").forEach((id) => { const el = document.getElementById(`life-${id}`); if (el) io.observe(el); });
    return () => io.disconnect();
  }, [ids]);
  const jump = (id) => document.getElementById(`life-${id}`)?.scrollIntoView({ behavior: reducedMotion() ? "auto" : "smooth", block: "start" });
  return (
    <nav className="lf-nav" aria-label="Sections">
      {parts.map(([id, label]) => <button key={id} type="button" aria-current={at === id ? "true" : undefined} onClick={() => jump(id)}>{label}</button>)}
    </nav>
  );
}
