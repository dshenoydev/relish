// /articles: the library (v2). Head, one search box, a tab row of five topic groups, three cards per tab and "Show more".
// Narrow scope (docs/v2-plan.md): each tab leads with a hand-picked core set; the rest of the tab sits behind "Show more"
// and everything is reachable by search. Reads catalog-lite.json only; the finder (recommend.js) loads when the reader
// searches. A search shows one best article + up to three more, with the safety help card first when it applies.
import { useEffect, useMemo, lazy, Suspense } from "react";
import { useSearchParams } from "react-router-dom";
import TopBar from "../ui/TopBar.jsx";
import SiteFooter from "../ui/SiteFooter.jsx";
import { PageHead, MoreList } from "../ui/Fold.jsx";
import { W, w } from "../ui/world.jsx";
import Icon from "../ui/Icon.jsx";
import FinderBox, { FinderResults, useFinderModule, useDebounced } from "./FinderBox.jsx";
import { ArticleCard } from "./ArticleCard.jsx";
const CookHub = lazy(() => import("./go/CookHub.jsx"));
import ReadCount from "../read/ReadCount.jsx";
import ContinueStrip from "../read/ContinueStrip.jsx";
import LaterStrip from "../read/LaterStrip.jsx";
import LITE from "./catalog-lite.json";
import { unlearnShelf } from "./unlearn.js";
import "./library.css";

// five groups mapped from article kinds; `core` leads each tab (none of them marked sensitive)
export const GROUPS = [
  { id: "start", label: { real: "Start here", cozy: "Start here" }, kinds: ["start", "goal"],
    core: ["get-lean-without-losing-it", "gym-beginner-plate", "prediabetes-first-steps", "first-time-cook", "read-the-back", "after-the-diet"] },
  { id: "kitchen", label: { real: "Kitchen", cozy: "Kitchen" }, kinds: ["cook", "home", "festival", "season", "vacation", "stretch"],
    core: ["sunday-pot", "budget-desi-week", "pressure-cooker-rules", "one-pot-three-plates", "winter-dark-at-4", "festival-season"] },
  { id: "body", label: { real: "How it works", cozy: "Body stuff" }, kinds: ["science", "train", "sleep"],
    core: ["how-we-know", "journey-of-an-apple", "protein-spread-or-total", "sleep-is-training", "gym-myths-checked", "rda-label-decoded"] },
  { id: "life", label: { real: "Work & life", cozy: "Real life" }, kinds: ["work", "life", "mind", "quest"],
    core: ["meeting-day-plate", "night-shift-plate", "decide-before-youre-hungry", "feeding-a-parent", "rules-that-bend", "strong-at-65"] },
  { id: "rescue", label: { real: "Back on track", cozy: "Oops days" }, kinds: ["rescue"],
    core: ["back-on-track", "one-slip-not-the-day", "nothing-in-the-fridge", "the-11pm-reset-plan", "after-the-buffet", "forgot-to-defrost"] },
];
// read by scripts/seo/prerender.mjs (extractConst) for the static library page; keep them plain literals
export const KIND_ORDER = ["rescue", "train", "cook", "sleep", "quest", "mind", "science", "season", "festival", "vacation", "stretch", "work", "life", "goal", "home", "start"];
export const KIND_PLURAL = { rescue: "When it goes off the rails", train: "Train", cook: "Kitchen life", sleep: "Sleep", quest: "Side quests", mind: "Mindset", science: "How it works", season: "Seasons", festival: "Festivals & fasts", vacation: "Getaways", stretch: "Hard stretches", work: "Work", life: "Life stages", goal: "Goals & conditions", home: "Home & culture", start: "Start here" };
const BY = Object.fromEntries(LITE.map((a) => [a.slug, a]));
const groupOfKind = (k) => GROUPS.find((g) => g.kinds.includes(k))?.id;
function itemsOf(g) {
  const core = g.core.map((s) => BY[s]).filter(Boolean);
  const seen = new Set(core.map((a) => a.slug));
  return [...core, ...LITE.filter((a) => g.kinds.includes(a.kind) && !seen.has(a.slug))];
}
const card = (a) => <ArticleCard key={a.slug} a={a} />;
// "Unlearn it": the myth checks, picked by rule (unlearn.js; checked by scripts/articles/test-unlearn.mjs)
const UNLEARN = unlearnShelf(LITE);

export default function LibraryPage() {
  const [params, setParams] = useSearchParams();
  const q = params.get("q") || "";
  const tab = GROUPS.some((g) => g.id === params.get("tab")) ? params.get("tab") : groupOfKind(params.get("kind")) || "start";
  const setQ = (v) => setParams((p) => { const n = new URLSearchParams(p); if (v) n.set("q", v); else n.delete("q"); n.delete("kind"); return n; }, { replace: true });
  const setTab = (id) => setParams(() => (id === "start" ? {} : { tab: id }), { replace: true });
  const shown = useDebounced(q, 200);
  const m = useFinderModule(!!q.trim());
  const group = GROUPS.find((g) => g.id === tab);
  const items = useMemo(() => itemsOf(group), [group]);

  useEffect(() => {
    const prev = document.title;
    document.title = "Library · Relish";
    return () => { document.title = prev; };
  }, []);

  // more matches beyond the best + three, for readers who want them
  const extra = useMemo(() => {
    if (!m || !shown.trim()) return [];
    const r = m.recommend(shown);
    if (r.safety === "crisis" || r.safety === "medical") return [];
    const top = new Set([r.best?.slug, ...r.more.slice(0, 3).map((a) => a.slug)]);
    return m.search(shown).filter((a) => !top.has(a.slug));
  }, [m, shown]);

  return (
    <div className="rl-page lib">
      <TopBar here="/articles" />
      <PageHead className="lib-head" title={{ real: "Library", cozy: "The reading nook" }}
        lede={{ real: `${LITE.length} three-minute articles on food, training, sleep and everyday life.`, cozy: `${LITE.length} three-minute reads for real days, each with its sources at the end.` }} />

      <main className="rl-wrap lib-main">
        <FinderBox value={q} onChange={setQ} results={false} remember={false} className="lib-search" />

        {q.trim() ? (
          <section className="lib-results" aria-label="Search results">
            <FinderResults q={shown} m={m}>
              {extra.length > 0 && (
                <details className="rl-more-rest">
                  <summary className="rl-more-btn"><W real="More matches" cozy="Even more matches" /> ({extra.length}) <Icon name="chevron" size={16} /></summary>
                  <div className="fd-grid">{extra.map(card)}</div>
                </details>
              )}
              <p className="fd-none"><button type="button" className="lib-clear" onClick={() => setQ("")}><W real="Clear the search" cozy="Clear it" /></button></p>
            </FinderResults>
          </section>
        ) : (
          <section className="lib-browse" aria-label="Browse by topic">
            <ContinueStrip catalog={LITE} />
            <LaterStrip catalog={LITE} />
            <div className="rl-tabs lib-tabs" role="tablist" aria-label="Topics" data-group="tabs">
              {GROUPS.map((g) => (
                <button key={g.id} type="button" role="tab" id={`lib-t-${g.id}`} aria-selected={g.id === tab} aria-controls="lib-panel" onClick={() => setTab(g.id)}>
                  {w(g.label)}
                </button>
              ))}
            </div>
            <div id="lib-panel" role="tabpanel" aria-labelledby={`lib-t-${tab}`}>
              <ReadCount items={items} label={w(GROUPS.find((g) => g.id === tab).label)} />
              {tab === "kitchen" && <Suspense fallback={null}><CookHub /></Suspense>}
              <MoreList key={tab} items={items} initial={3} render={card} className="lib-grid"
                label={<W real="Show more" cozy="Show me more" />} />
            </div>
            <section className="lib-unlearn" aria-labelledby="lib-unlearn-h">
              <h2 id="lib-unlearn-h" className="rl-h2 lib-unlearn-h"><W real="Unlearn it" cozy="Things to unlearn" /></h2>
              <p className="lib-unlearn-lede">
                <W real="The food rules we picked up from running jokes, forwards and the dinner table, each checked against the studies. Some hold up, some don't, and some are half right."
                  cozy="The food lines we all grew up laughing about, checked one by one. The joke can stay; the rule might not. Some hold up, some are half right." />
              </p>
              <MoreList items={UNLEARN} initial={3} render={card} className="lib-grid"
                label={<W real="Show more" cozy="Show me more" />} />
            </section>
          </section>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}
