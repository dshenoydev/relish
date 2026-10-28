// meals-export: the solver's three meals (src/atlas/data/minimum-solved.json) as cards, then take them away:
// Copy for Notion (Markdown with headings, checkboxes and a table), .md, .csv, .ics prep days, Google Calendar, print.
// The starting solution follows the reader's eating pattern from the shared plan. Plants a fruit on any export.
import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useReducedMotion } from "../motion";
import { CheckpointCard, ExportRow } from "../bits";
import { plant, stash } from "../gardenStore";
import { minimumSolved } from "../../atlas/data";
import { usePlanState } from "../../atlas/planner/planStore";
import { MEAL_TARGETS, mealsMarkdown, mealsHtml, mealsCsv, mealsIcs, mealsGcalUrl, mealsPrintHtml } from "../exports";

import { Fold } from "../../ui/Fold.jsx";
import Icon from "../../ui/Icon.jsx";
import { EXPORT_ICONS } from "../scrolly";

const SLOT = { breakfast: "Breakfast", lunch: "Lunch", dinner: "Dinner" };
const SLOT_ICON = { breakfast: "spark", lunch: "bowl", dinner: "moon" };
const byPattern = (p) => (p === "vegan" ? "strength-woman-vegan" : ["vegetarian", "eggetarian"].includes(p) ? "strength-woman-vegetarian" : "strength-man-omnivore");

export default function MealsExport({ cp, id, ui }) {
  const sols = minimumSolved?.solutions || [];
  const [s] = usePlanState();
  const reduced = useReducedMotion();
  const [pick, setPick] = useState(null);
  const [fire, setFire] = useState(0);
  const [saved, setSaved] = useState(false);
  const f = cp.formats || {};
  const labels = { notion: f.notion, md: f.markdown || f.md, csv: f.csv, ics: f.ics, gcal: f.gcal, print: f.print };
  const cur = pick || byPattern(s.pattern);
  const sol = sols.find((x) => x.profile === cur) || sols[0];
  const title = cp.exportTitle || cp.title || "The bare-minimum three";
  const payload = useMemo(() => {
    if (!sol) return null;
    const markdown = mealsMarkdown(sol, title);
    return { title, text: markdown, markdown, html: mealsHtml(sol, title), csv: mealsCsv(sol), ics: mealsIcs(sol, cp.calendarTitle), gcalUrl: mealsGcalUrl(sol, cp.calendarTitle), printHtml: mealsPrintHtml(sol, title), slug: "relish-three-meals" };
  }, [sol, title, cp.calendarTitle]);
  if (!sol) return null;

  return (
    <CheckpointCard kicker={cp.kicker} title={cp.title} intro={cp.intro} success={fire} className="st-cp-meals">
      {cp.sub && <p className="st-cp-sub">{cp.sub}</p>}
      {sols.length > 1 && (
        <div className="st-seg" role="tablist" aria-label={cp.pickLabel || "Whose three meals"}>
          {sols.map((x) => (
            <button key={x.profile} type="button" role="tab" aria-selected={x.profile === sol.profile} className={x.profile === sol.profile ? "is-on" : ""} onClick={() => setPick(x.profile)}>
              {x.label}
            </button>
          ))}
        </div>
      )}
      <div className="st-meals">
        <AnimatePresence mode="popLayout">
          {(sol.complete?.meals || []).map((m, i) => (
            <motion.article key={`${sol.profile}-${m.slot}`} className="st-meal"
              initial={reduced ? false : { opacity: 0, y: 30, rotate: i % 2 ? 2 : -2 }} animate={{ opacity: 1, y: 0, rotate: 0 }}
              exit={reduced ? undefined : { opacity: 0, y: -20 }} transition={{ type: "spring", stiffness: 220, damping: 20, delay: i * 0.08 }}>
              <p className="st-meal-slot"><Icon name={SLOT_ICON[m.slot] || "bowl"} size={16} /> {SLOT[m.slot] || m.slot}</p>
              <h4>{m.name}</h4>
              {m.cuisine && <p className="st-meal-c">{m.cuisine}</p>}
              <details className="st-meal-how">
                <summary>
                  <span>{cp.recipeLabel || "Ingredients and method"}</span>
                  <span className="st-meal-peek">{(m.items || []).length} items</span>
                  <Icon name="chevron" size={16} className="st-meal-chev" />
                </summary>
                <ul className="st-meal-items">
                  {(m.items || []).map((it) => <li key={it.food + it.as}><b>{Math.max(1, Math.round(it.grams))} g</b> <span>{it.as}</span></li>)}
                </ul>
                {m.method && <p className="st-meal-method">{m.method}</p>}
                {m.keeps && <p className="st-meal-keeps"><i>{m.keeps}</i></p>}
              </details>
            </motion.article>
          ))}
        </AnimatePresence>
      </div>
      <Fold icon="download" title={cp.takeTitle || "Take them with you"} preview={cp.takePreview} className="st-fold st-take" level={4}>
        <ExportRow ids={MEAL_TARGETS} ui={ui} getPayload={() => payload} labels={labels} icons={EXPORT_ICONS}
          onDone={() => { plant(id, "fruit"); stash("meals", { title, text: payload.markdown, markdown: payload.markdown, html: payload.html, kind: "meals" }); setFire((f) => f + 1); setSaved(true); }} />
      </Fold>
      {saved && <p className="st-cp-done" role="status">{cp.success || ui?.checkpoint?.exportDone}</p>}
    </CheckpointCard>
  );
}
