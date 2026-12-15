// /nutrients: the bite-sized atlas, one short article per nutrient (docs/v2-plan.md).
// First viewport stays at six entities: top bar, one tab row (a data-group), three cards and "Show more".
// Only released articles are listed (src/content/release.json); preview builds also list scheduled ones, labelled.
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import TopBar from "../ui/TopBar.jsx";
import { PageHead, MoreList } from "../ui/Fold.jsx";
import SiteFooter from "../ui/SiteFooter.jsx";
import { W, w } from "../ui/world.jsx";
import index from "./data/index.json";
import { PREVIEW, isOut, fmtDate, today } from "./lib.js";
import AtlasLite from "./AtlasLite.jsx";
import TabIntro from "../alive/TabIntro.jsx";
import "./nutrients.css";
import "./atlas-lite.css";

const glyph = (n) => n.symbol || n.name.replace(/^(Vitamin |Omega-3 )/, "").replace(/[^A-Za-z0-9]/g, "").slice(0, 3);

export function NutrientCard({ n }) {
  const out = isOut(n.id);
  return (
    <Link to={`/nutrients/${n.id}`} className="rl-card np-card">
      <span className="np-glyph" aria-hidden="true">{glyph(n)}</span>
      <span className="np-card-text">
        <h3>{n.name}</h3>
        <p>{w(n.line)}</p>
        {!out && <span className="np-sched">Scheduled · {fmtDate(n.release)}</span>}
      </span>
    </Link>
  );
}

export default function NutrientsIndex() {
  const t = today();
  const list = useMemo(() => index.nutrients.filter((n) => PREVIEW || isOut(n.id, t)), [t]);
  const groups = index.groups.filter((g) => list.some((n) => n.group === g.id));
  const [tab, setTab] = useState(() => {
    const h = typeof location !== "undefined" ? location.hash.slice(1) : "";
    return groups.some((g) => g.id === h) ? h : groups[0]?.id;
  });
  useEffect(() => { document.title = "Nutrients · Relish"; }, []);
  const shown = list.filter((n) => n.group === tab)
    // released first (newest release first), then scheduled by date
    .sort((a, b) => (isOut(b.id, t) - isOut(a.id, t)) || (isOut(a.id, t) ? (b.release || "").localeCompare(a.release || "") : (a.release || "").localeCompare(b.release || "")));
  const next = index.nutrients.filter((n) => n.release && n.release > t).sort((a, b) => a.release.localeCompare(b.release));
  const nextDay = next[0]?.release;
  const nextUp = next.filter((n) => n.release === nextDay);

  // the chosen tab stays in view on a phone, and links to /nutrients#minerals work from this page too
  useEffect(() => { const el = document.querySelector(".np-tabs [aria-selected=true]"), p = el?.parentElement; if (p) p.scrollLeft = el.offsetLeft - p.offsetLeft - 24; }, [tab]);
  useEffect(() => {
    const on = () => { const h = location.hash.slice(1); if (index.groups.some((g) => g.id === h)) setTab(h); };
    addEventListener("hashchange", on); return () => removeEventListener("hashchange", on);
  }, []);
  const pick = (id) => { setTab(id); try { history.replaceState(null, "", `#${id}`); } catch {} };

  return (
    <div className="rl-page np-page">
      <TopBar here="/nutrients" />
      <PageHead icon="leaf" kicker={{ real: "Nutrients", cozy: "Nutrients" }}
        title={{ real: "One nutrient at a time", cozy: "Meet your nutrients" }}
        lede={{ real: "Short, sourced articles: what each nutrient does, where to get it and how much you need.",
          cozy: "Little articles, one nutrient each: what it does for you, where to find it, and how much you need." }} />
      <main className="rl-narrow np-index">
        <AtlasLite />
        {groups.length > 1 && (
          <div className="rl-tabs np-tabs" role="tablist" aria-label="Kinds of nutrient" data-group="tabs">
            {groups.map((g) => (
              <button key={g.id} type="button" role="tab" aria-selected={tab === g.id} aria-controls="np-list" onClick={() => pick(g.id)}>
                <W real={g.label} cozy={g.cozy} />
              </button>
            ))}
          </div>
        )}
        <TabIntro key={tab} id={`nutrients-${tab}`} />
        <div id="np-list" role="tabpanel" className="np-cards">
          <MoreList items={shown} initial={3} label={<W real="Show more" cozy="Show me more" />}
            render={(n) => <NutrientCard key={n.id} n={n} />} />
        </div>
        {!PREVIEW && nextUp.length > 0 && (
          <p className="np-next">
            <W real="Next, on " cozy="Coming " />{fmtDate(nextDay)}: {nextUp.map((n) => n.name).join(" and ")}.
          </p>
        )}
        {PREVIEW && <p className="np-next">Preview build: scheduled articles are listed with their release date.</p>}
      </main>
      <SiteFooter />
    </div>
  );
}
