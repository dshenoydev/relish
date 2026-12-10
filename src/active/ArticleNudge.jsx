// End-of-article nudge (docs/active-mode-plan.md): when active mode is on, ONE small mission card before the
// community blocks. This wrapper is import-free apart from React and peek.js, so article pages stay small; the card
// (and with it the store and mission catalogue) loads only when active mode is on. Never imports recommend.js or
// the atlas data (CLAUDE.md article bundle rules).
import { lazy, Suspense } from "react";
import { usePeek } from "./peek.js";

const NudgeCard = lazy(() => import("./NudgeCard.jsx"));

export default function ArticleNudge({ slug }) {
  const { on } = usePeek();
  if (!on) return null;
  return <Suspense fallback={null}><NudgeCard slug={slug} /></Suspense>;
}
