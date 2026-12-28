// A rapid, persona-sorted walkthrough of the atlas. Pick what brought you here, then watch the
// shape of the site go by in well under two minutes — one card per stop, each with a jump-in button.
// Auto-advances unless the viewer has asked for reduced motion, in which case it waits for a click.
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

const STEP_MS = 5200;

// What each plate actually offers, independent of why someone came. Reused across every persona.
const WHAT = {
  index: "Every nutrient humans need: what it does, how much, and which foods carry it.",
  models: "Why someone else's data can still predict your body, and how to test anything on yourself.",
  questions: "Fast, sourced answers to the questions people actually type.",
  gametime: "Thirty-second calls: eat now or wait, trust the craving or not.",
  myths: "85 claims, ancient to this week's feed, checked against the evidence.",
  plan: "Tell it how you train and cook; get a month of batch-cooked meals.",
  triage: "What a recipe gets wrong, and what to cut first when the week falls apart.",
  minimum: "One breakfast, one lunch, one dinner — solved to cover every nutrient at once.",
  regions: "What people near you tend to run short of, and the everyday foods that close it.",
  timing: "Breakfast size, late dinners, fasting windows: what the trials actually show.",
  appetite: "Hunger, fullness, and whether skipping a meal is actually a problem.",
  table: "What happens after you swallow: digestion, water, chewing, screens.",
  treats: "Ice cream and bakery runs, and the thoughts that show up right before.",
  shorts: "Protein treats from short-form video, checked against the real food tables.",
  cost: "Where the money actually goes, and how to eat well on a budget.",
  groceries: "Delivery, in-store, warehouse club: what each really costs, and who you're feeding.",
  hunger: "The deficiency that shows no symptom until it's severe.",
  world: "A living map of geology and climate explaining why some soils, and peoples, run short.",
  india: "The same nutrition data, mapped state by state.",
  living: "The same molecules, borrowed and bent across bacteria, plants and animals.",
  experiments: "Small thought experiments that make a mechanism click.",
  civilizations: "Diets that built, and sometimes broke, whole peoples.",
  body: "How the life you lead changes what your body burns and needs.",
  cells: "A tour of the cell, organelle by organelle, nutrient by nutrient.",
  chemistry: "The reactions nutrients actually run, side by side.",
  cases: "When infection, inheritance or treatment changes the arithmetic.",
  mind: "The psychology of eating: habits, cues, and the stories we tell ourselves.",
  labels: "What a nutrition label hides, and how to read it anyway.",
  frontier: "What might sit beside, or replace, protein in twenty years.",
  method: "How every claim in this atlas was sourced, graded and checked.",
};

// Four doors in. Each stop pairs a plate id with one sentence of "why this one, for you".
const PERSONAS = [
  {
    id: "physique",
    label: "A leaner, stronger look",
    blurb: "Training hard, watching the mirror, want the food to actually support it.",
    stops: [
      ["plan", "Start here: a month of meals sized to how you actually train, not a generic macro split."],
      ["minimum", "The floor under any cut or bulk — three meals that can't leave you short on anything."],
      ["timing", "Is 8pm too late to eat? Does breakfast size matter? The trial data, not the gym-bro version."],
      ["appetite", "Overate at lunch and not hungry for dinner? What your body actually does either way."],
      ["body", "What a lifting day burns differently from a desk day, and what that changes about your plate."],
      ["treats", "A treat doesn't have to become a spiral. The thinking traps that show up right before, named."],
      ["cost", "Eating to build a physique doesn't have to be expensive. What's actually worth paying for."],
    ],
  },
  {
    id: "scientist",
    label: "The mechanism, not just the rule",
    blurb: "You want to know why, down to the reaction and the receptor.",
    stops: [
      ["index", "78 nutrients, each with its biochemistry, its deficiency and its sources. Start anywhere."],
      ["chemistry", "The actual reactions: which enzyme, which cofactor, which pathway."],
      ["cells", "Zoom into the cell and watch exactly where each nutrient goes to work."],
      ["world", "Geology and climate explain why some soils, and some peoples, run short."],
      ["civilizations", "Pellagra, beriberi, cretinism: diets that taught us what a nutrient does by its absence."],
      ["myths", "85 claims run back to their original studies, including the ones everyone has backwards."],
      ["frontier", "Fermentation, cultivated protein, insects: what's credible, and what's hype."],
    ],
  },
  {
    id: "nutritionist",
    label: "Nutrition, studied properly",
    blurb: "Coaching it, studying it, or just want it to finally stick.",
    stops: [
      ["index", "Every nutrient's requirement, upper limit and evidence grade, in one place to teach from."],
      ["hunger", "The deficiency that shows no symptom until it's severe — and how to spot it earlier."],
      ["regions", "What a population actually tends to run short of, by place, with the complement foods."],
      ["minimum", "A worked example of solving a day's plate against every target at once, not one at a time."],
      ["groceries", "Portions by age, allergens that hide in a kitchen, and what each grocery channel costs."],
      ["cases", "When illness changes the arithmetic: infection, inheritance, treatment."],
      ["method", "How every claim here was sourced, graded and checked — a model for your own citations."],
    ],
  },
  {
    id: "overview",
    label: "Just show me the shape of it",
    blurb: "No agenda. What is this whole thing, fast.",
    stops: [
      ["index", "Every nutrient humans need, and a few we're glad of."],
      ["questions", "Fast, sourced answers to the questions people actually type."],
      ["plan", "Tell it how you live; get a month of batch-cooked meals."],
      ["myths", "85 claims, old and new, checked against the evidence."],
      ["timing", "Breakfast size, late dinners, fasting: what the trials show."],
      ["body", "How the lives we lead change what the body needs."],
      ["cases", "When illness changes the arithmetic."],
      ["method", "How every claim in this atlas was checked."],
    ],
  },
];

export default function Tour({ meta, onJump }) {
  const [open, setOpen] = useState(false);
  const [personaId, setPersonaId] = useState(null);
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const dialogRef = useRef(null);
  const reduceMotion = useRef(typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches).current;

  const persona = PERSONAS.find((p) => p.id === personaId) || null;
  const stops = persona?.stops || [];
  const atEnd = persona && i === stops.length - 1;

  useEffect(() => {
    if (!open || !persona || paused || reduceMotion) return;
    const t = setTimeout(() => setI((x) => (x + 1 < stops.length ? x + 1 : x)), STEP_MS);
    return () => clearTimeout(t);
  }, [open, persona, i, paused, reduceMotion, stops.length]);

  useEffect(() => { if (open) dialogRef.current?.focus(); }, [open, personaId]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === "Escape") close();
      else if (persona && e.key === "ArrowRight") setI((x) => Math.min(stops.length - 1, x + 1));
      else if (persona && e.key === "ArrowLeft") setI((x) => Math.max(0, x - 1));
      else if (persona && e.key === " ") { e.preventDefault(); setPaused((p) => !p); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, persona, stops.length]);

  const close = () => { setOpen(false); setPersonaId(null); setI(0); setPaused(false); };
  const pick = (id) => { setPersonaId(id); setI(0); setPaused(false); };
  const jump = (plateId) => { close(); onJump(plateId); };

  return (
    <>
      <button type="button" className="tour-launch" onClick={() => setOpen(true)}>
        <span className="tour-launch-ring" aria-hidden="true" />
        <span className="tour-long">Take the tour</span><span className="tour-short">Tour</span>
      </button>
      {/* Out of the top bar: its backdrop-filter would make position:fixed centre on the bar and cut the dialog off. */}
      {open && createPortal(
        <div className="tour-scrim" onClick={close}>
          <div className="tour-dialog" role="dialog" aria-modal="true" aria-label="Guided tour of the atlas" ref={dialogRef} tabIndex={-1} onClick={(e) => e.stopPropagation()}>
            <button type="button" className="tour-close" onClick={close} aria-label="Close tour">×</button>

            {!persona ? (
              <div className="tour-pick">
                <p className="tour-kicker">Under two minutes, four ways in</p>
                <h2 className="tour-h">What brought you here?</h2>
                <div className="tour-personas">
                  {PERSONAS.map((p) => (
                    <button key={p.id} type="button" className="tour-persona" onClick={() => pick(p.id)}>
                      <b>{p.label}</b>
                      <span>{p.blurb}</span>
                      <em>{p.stops.length} stops</em>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="tour-play" onPointerDown={() => setPaused(true)} onPointerUp={() => setPaused(false)} onPointerLeave={() => setPaused(false)}>
                <div className="tour-play-head">
                  <span className="tour-persona-tag">{persona.label}</span>
                  <button type="button" className="link small" onClick={() => setPersonaId(null)}>Pick a different path</button>
                </div>
                <div className="tour-bars" role="tablist" aria-label="Stops">
                  {stops.map((_, k) => (
                    <button key={k} type="button" role="tab" aria-selected={k === i} className="tour-bar" onClick={() => setI(k)}>
                      <span
                        className={`tour-bar-fill${k < i ? " is-done" : k === i ? " is-live" : ""}`}
                        style={k === i && !reduceMotion ? { animationDuration: `${STEP_MS}ms`, animationPlayState: paused ? "paused" : "running" } : k === i ? { width: "40%" } : undefined}
                      />
                    </button>
                  ))}
                </div>
                <div className="tour-stage">
                  <button type="button" className="tour-arrow tour-arrow-l" aria-label="Previous stop" disabled={i === 0} onClick={() => setI((x) => Math.max(0, x - 1))}>‹</button>
                  <article className="tour-card" key={i}>
                    <span className="tour-card-n">{meta[stops[i][0]]?.n}</span>
                    <h3 className="tour-card-title">{meta[stops[i][0]]?.label}</h3>
                    <p className="tour-card-angle">{stops[i][1]}</p>
                    <p className="tour-card-what">{WHAT[stops[i][0]]}</p>
                    <div className="tour-card-actions">
                      <button type="button" className="btn-line" onClick={() => jump(stops[i][0])}>Open this section</button>
                      {atEnd ? (
                        <button type="button" className="link small" onClick={() => setI(0)}>Watch it again</button>
                      ) : (
                        <button type="button" className="link small" onClick={() => setI((x) => x + 1)}>Skip ahead</button>
                      )}
                    </div>
                  </article>
                  <button type="button" className="tour-arrow tour-arrow-r" aria-label="Next stop" disabled={i === stops.length - 1} onClick={() => setI((x) => Math.min(stops.length - 1, x + 1))}>›</button>
                </div>
              </div>
            )}
          </div>
        </div>,
        document.querySelector(".atlas") || document.body
      )}
    </>
  );
}
