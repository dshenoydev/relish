// "Articles for you" (lazy: recommend.js is the big finder bundle, so /active's first paint never waits for it).
// Built from the person's focus, life stage and likes, plus the articles behind their last few done missions.
import { useMemo } from "react";
import { recommend, BY_SLUG } from "../articles/recommend.js";
import { ArticleCard } from "../articles/ArticleCard.jsx";

const FOCUS_Q = { move: "move more", cook: "learn to cook", setup: "routine", sleep: "sleep better", kind: "stress" };
const BAND_Q = { hs: "high school", college: "college dorm", young: "first apartment", adult: "busy parent" };

export default function ActiveArticles({ prefs, recentSlugs = [] }) {
  const list = useMemo(() => {
    const out = [], seen = new Set(recentSlugs);
    const add = (a) => { if (a && !seen.has(a.slug) && out.length < 3) { out.push(a); seen.add(a.slug); } };
    if (prefs?.edSafe) {
      const r = recommend("recovery kindness rest");
      add(BY_SLUG["recovery-first"]); add(r.best); r.more.forEach(add);
      return out;
    }
    // what the last missions pointed at: their related reads
    for (const s of recentSlugs) for (const rel of BY_SLUG[s]?.related || []) add(BY_SLUG[rel]);
    const q = [BAND_Q[prefs?.band], ...(prefs?.focus || []).map((f) => FOCUS_Q[f]), ...(prefs?.likes || [])].filter(Boolean).join(" ");
    const r = recommend(q);
    const ordered = [r.best, ...r.more];
    // interleave: one from the stated goals first, then the mission-related ones
    const fromGoals = ordered.filter(Boolean);
    const merged = [];
    while (fromGoals.length || out.length) { if (fromGoals.length) merged.push(fromGoals.shift()); if (out.length) merged.push(out.shift()); }
    const final = [], seen2 = new Set(recentSlugs);
    for (const a of merged) if (a && !seen2.has(a.slug) && final.length < 3) { final.push(a); seen2.add(a.slug); }
    return final;
  }, [prefs, recentSlugs.join(",")]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!list.length) return <p className="am-soft">Nothing to suggest yet.</p>;
  return <div className="am-arts">{list.map((a) => <ArticleCard key={a.slug} a={a} />)}</div>;
}
