// Legacy entry point for "I'm coming to Relish because…" (the v1 homepage at /home lazy-loads it). v2 dropped the
// preset chips and their branching trips (docs/v2-plan.md); the box and its results live in FinderBox.jsx, which loads
// recommend.js only when the reader types. HelpCard and ArticleCard are re-exported for older imports.
import FinderBox from "./FinderBox.jsx";
import HelpCard from "./HelpCard.jsx";
import { ArticleCard, ArticleThumb } from "./ArticleCard.jsx";
import { w } from "../ui/world.jsx";
import "../ui/ui.css";

export { HelpCard, ArticleCard, ArticleThumb };

export default function IntentFinder({ title = "What brings you to Relish?", initial = "" }) {
  return (
    <section className="rl-narrow" style={{ padding: "32px 20px" }} aria-label="Find an article">
      {title && <h2 className="rl-h2" style={{ marginTop: 0 }}>{w(title)}</h2>}
      <FinderBox initial={initial} />
    </section>
  );
}
