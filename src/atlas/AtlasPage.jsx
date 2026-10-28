import { useCallback, useEffect, useRef, useState } from "react";
import "./atlas.css";
import "./atlas-part2.css";
import "./planner/planner.css";
import PlanBuilder from "./planner/PlanBuilder";
import QuickStart from "./planner/QuickStart";
import "./atlas-part4.css";
import { MythsPlate, AppetitePlate, ShortsPlate, TriagePlate, GroceriesPlate } from "./Part6";
import { ModelsPlate, RegionsPlate, MinimumPlate, TimingPlate, TablePlate, TreatsPlate, CostPlate } from "./Part4";
import { counts, nutrients, CLASS_LABEL, nutrientClasses, mythsData, cases, questions } from "./data";
import { Plate, CredibilitySummary, Sub } from "./ui";
import TopBar from "../ui/TopBar.jsx";
import NutrientIndex from "./NutrientIndex";
import WorldMap from "./WorldMap";
import BodyMap from "./BodyMap";
import { FieldQuestions, Rotation, CellAtlas, Chemistry, Cases } from "./Part2";
import { HiddenHunger, IndiaLens, LivingThings, ThoughtExperiments, Civilizations, LabelsAndShelf, NextProtein, MindAtTable } from "./Sections";
import Tour from "./Tour";
import { GrassStrip, GrowingVine, Sprout, Art } from "./garden";
import AskRelish from "./chat/AskRelish";
import Icon from "../ui/Icon.jsx";
import { Fold as UIFold, PageHead } from "../ui/Fold.jsx";

// Keep ids stable: src/atlas/chat/sections.js copies this list by hand (chat deep links), and jump() uses it.
const CONTENTS = [
  ["index", "I", "The index of nutrients"],
  ["models", "II", "Your body, other bodies"],
  ["questions", "III", "Questions people actually ask"],
  ["gametime", "IV", "Gametime decisions"],
  ["myths", "V", "Mythbusters"],
  ["plan", "VI", "Build your plan"],
  ["triage", "VII", "When not to listen to a recipe"],
  ["minimum", "VIII", "The bare-minimum three"],
  ["regions", "IX", "Fill the gap where you live"],
  ["timing", "X", "When to eat"],
  ["appetite", "XI", "Hunger, fullness and fasting"],
  ["table", "XII", "The body at the table"],
  ["treats", "XIII", "Treats and thinking traps"],
  ["shorts", "XIV", "It's too good to be true"],
  ["cost", "XV", "Cost, and eating away from home"],
  ["groceries", "XVI", "Where to buy, and who you feed"],
  ["hunger", "XVII", "Hidden hunger"],
  ["world", "XVIII", "The world, and why"],
  ["india", "XIX", "The India lens"],
  ["living", "XX", "Living things"],
  ["experiments", "XXI", "Thought experiments"],
  ["civilizations", "XXII", "Civilizations"],
  ["body", "XXIII", "The body and the lives we lead"],
  ["cells", "XXIV", "The cell atlas"],
  ["chemistry", "XXV", "The chemistry"],
  ["cases", "XXVI", "When illness changes the arithmetic"],
  ["mind", "XXVII", "The mind at the table"],
  ["labels", "XXVIII", "The label and the shelf"],
  ["frontier", "XXIX", "The next protein"],
  ["method", "XXX", "Method and sources"],
];
const PLATE_NO = Object.fromEntries(CONTENTS.map(([id, n]) => [id, n]));
const PLATE_META = Object.fromEntries(CONTENTS.map(([id, n, label]) => [id, { n, label }]));

// The first thing a visitor sees after the head: what this page will do for them, as doors.
const DOORS = [
  ["plan", "bowl", "Plan my month of cooking", "24 dishes, shopping lists and a prep checklist, fitted to how you live."],
  ["minimum", "check", "Cover everything with three meals", "One breakfast, lunch and dinner that meet every micronutrient, even while lifting."],
  ["regions", "globe", "Fill the gap where I live", "What your region runs short of, and everyday foods that close it."],
  ["timing", "clock", "When, and how much, to eat", "Breakfast size, late dinners, fasting: what the trials show."],
  ["appetite", "heart", "Hungry, not hungry, or overfull", "Fasting, the day after a huge lunch, and schedules like yours."],
  ["myths", "search", "Is that thing I saw true?", "Lemon water, juice cleanses and a hundred more claims, checked."],
  ["treats", "spark", "Enjoy treats without the spiral", "Ice cream, bakery runs, and the thoughts that come first."],
  ["cost", "cart", "Eat well on a budget, or away", "What is worth paying for, which stores win, eating on a trip."],
];

// Smooth only for short hops: the page can be long, and a smooth scroll across it is slow and easily interrupted.
const behaviorFor = (top) => (Math.abs(top - window.scrollY) > 3 * window.innerHeight ? "instant" : "smooth");
// Plates and sub-sections are <details>: open every closed ancestor of a target before measuring where it is.
function reveal(el) {
  for (let p = el; p; p = p.parentElement) if (p.tagName === "DETAILS" && !p.open) p.open = true;
}
// clearance for the sticky site bar plus the "you are in" pill
const TOP_GAP = 128;
function scrollTo(id) {
  const el = document.getElementById(id);
  if (!el) return;
  reveal(el);
  const top = el.getBoundingClientRect().top + window.scrollY - TOP_GAP;
  window.scrollTo({ top, behavior: behaviorFor(top) });
}
const whereOf = (id) => (PLATE_META[id] ? { n: PLATE_META[id].n, label: PLATE_META[id].label } : { n: null, label: "Start here" });

function ContentsSheet({ active, onPick, onClose }) {
  const ref = useRef(null);
  useEffect(() => {
    ref.current?.querySelector(".is-active, button.acs-item")?.focus();
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
  return (
    <div className="acs-scrim" onClick={onClose}>
      <div className="acs" role="dialog" aria-modal="true" aria-label="Atlas contents" ref={ref} onClick={(e) => e.stopPropagation()}>
        <div className="acs-head">
          <b>Contents</b><span>{CONTENTS.length} plates</span>
          <button type="button" className="acs-close" onClick={onClose} aria-label="Close contents"><Icon name="close" size={20} /></button>
        </div>
        <ol className="acs-list">
          {CONTENTS.map(([id, n, label]) => (
            <li key={id}>
              <button type="button" className={`acs-item${active === id ? " is-active" : ""}`} aria-current={active === id ? "location" : undefined} onClick={() => onPick(id)}>
                <span className="cc-n">{n}</span><span>{label}</span>
              </button>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

export default function AtlasPage({ embedded = false }) {
  const [mapNutrient, setMapNutrient] = useState("all");
  const [indexFocus, setIndexFocus] = useState(null);
  const [bodyNutrient, setBodyNutrient] = useState(null);
  const [bodySite, setBodySite] = useState(null);
  const [active, setActive] = useState("start");
  const [cellFocus, setCellFocus] = useState(null);
  const [pathFocus, setPathFocus] = useState(null);
  const [sheet, setSheet] = useState(false);

  useEffect(() => {
    document.title = "An Atlas of Nutrients · Relish";
    const els = ["start", ...CONTENTS.map(([id]) => id)].map((id) => document.getElementById(id)).filter(Boolean);
    const io = new IntersectionObserver((es) => {
      const v = es.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
      if (v) setActive(v.target.id);
    }, { rootMargin: "-20% 0px -70% 0px" });
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, []);

  // The back trail: every jump across the page remembers where the reader was, so "Back to ..." (or the
  // browser's own back button) returns them there. Each jump is a same-URL history entry.
  // Positions are stored relative to the section the reader was in, so entries opening or closing above
  // it do not throw the return off.
  const [trail, setTrailState] = useState([]);
  const trailRef = useRef([]);
  const setTrail = (t) => { trailRef.current = t; setTrailState(t); };
  useEffect(() => {
    const prev = history.scrollRestoration;
    history.scrollRestoration = "manual";
    const onPop = (e) => {
      const at = e.state?.atlasAt;
      if (!at) return;
      const el = document.getElementById(at.id);
      const top = el ? el.getBoundingClientRect().top + window.scrollY + at.offset : at.y;
      window.scrollTo({ top, behavior: behaviorFor(top) });
      setTrail(trailRef.current.slice(0, -1));
    };
    window.addEventListener("popstate", onPop);
    return () => { window.removeEventListener("popstate", onPop); history.scrollRestoration = prev; };
  }, []);
  const jump = useCallback((go) => {
    const y = window.scrollY;
    const last = trailRef.current[trailRef.current.length - 1];
    if (!last || Math.abs(last.y - y) >= 200) {
      const here = [...CONTENTS].reverse().find(([id]) => { const el = document.getElementById(id); return el && el.getBoundingClientRect().top + window.scrollY <= y + 120; });
      const id = here ? here[0] : "start";
      const el = document.getElementById(id);
      const at = { id, y, offset: el ? y - (el.getBoundingClientRect().top + y) : 0 };
      history.replaceState({ ...history.state, atlasAt: at }, "");
      history.pushState({ ...history.state, atlasAt: null }, "");
      setTrail([...trailRef.current, { y, label: here ? here[2].replace(/^The /, "the ") : "the start" }].slice(-20));
    }
    go();
  }, []);
  const back = useCallback(() => history.back(), []);
  const go = useCallback((id) => jump(() => scrollTo(id)), [jump]);
  const closeSheet = useCallback(() => setSheet(false), []);
  const pickFromSheet = useCallback((id) => { setSheet(false); go(id); }, [go]);

  const openNutrient = useCallback((id) => jump(() => {
    setIndexFocus(id);
    setTimeout(() => {
      const el = document.getElementById(`n-${id}`);
      if (!el) return;
      reveal(el);
      const top = el.getBoundingClientRect().top + window.scrollY - TOP_GAP;
      window.scrollTo({ top, behavior: behaviorFor(top) });
    }, 60);
  }), [jump]);
  // Arriving from a link like /atlas#timing (the story's "Nerd out" links) or /atlas#n=iron: open it and go there once laid out.
  useEffect(() => {
    const h = decodeURIComponent(window.location.hash.slice(1));
    if (!h) return;
    const t = setTimeout(() => {
      const n = h.match(/^n=([a-z0-9-]+)$/);
      if (n) {
        setIndexFocus(n[1]);
        setTimeout(() => { const el = document.getElementById(`n-${n[1]}`); if (el) { reveal(el); window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - TOP_GAP }); } }, 80);
      } else if (/^[a-z0-9-]+$/.test(h)) scrollTo(h);
    }, 120);
    return () => clearTimeout(t);
  }, []);

  const showCell = useCallback((id) => jump(() => { setCellFocus(id); scrollTo("cells"); }), [jump]);
  const showPathway = useCallback((id) => jump(() => { setPathFocus(id); scrollTo("chemistry"); }), [jump]);
  const showOnMap = useCallback((id) => jump(() => { setMapNutrient(id); scrollTo("world"); }), [jump]);
  const showInBody = useCallback((site, nutrientId) => jump(() => {
    if (site) setBodySite(site);
    if (nutrientId) setBodyNutrient(nutrientId);
    scrollTo("body");
  }), [jump]);

  const where = whereOf(active);
  const everyday = questions.filter((q) => q.group === "everyday").length;

  return (
    <div className="atlas">
      {!embedded && <TopBar here="/atlas" extra={<Tour meta={PLATE_META} onJump={scrollTo} />} />}
      {/* "You are in": a slim pill pinned under the site bar; tap it for the contents sheet */}
      <div className={`atlas-where-strip${embedded ? " is-embedded" : ""}${where.n ? "" : " is-top"}`}>
        <button type="button" className="ab-where" onClick={() => setSheet(true)} aria-haspopup="dialog"
          aria-label={`Contents. You are in ${where.n ? `plate ${where.n}, ` : ""}${where.label}`}>
          <Sprout />
          <Icon name="list" size={18} />
          {where.n && <span className="ab-where-n">{where.n}</span>}
          <span className="ab-where-t">{where.label}</span>
          <Icon name="chevron" size={16} className="ab-where-chev" />
        </button>
      </div>
      {sheet && <ContentsSheet active={active} onPick={pickFromSheet} onClose={closeSheet} />}

      <div className="cover">
        <PageHead icon="map" kicker="Atlas · field guide" title="An Atlas of Nutrients" className="atlas-head">
          <p className="cover-dek">Every nutrient your body cannot make: where it comes from, what it does inside you, and how to eat for it.</p>
          <a href="/story" className="cover-short">The short version →</a>
          <div className="cover-stats">
            <div><b>{counts.nutrients}</b><span>nutrients</span></div>
            <div><b>{counts.species}</b><span>living things</span></div>
            <div><b>{counts.zones}</b><span>places</span></div>
            <div><b>{counts.refs}</b><span>sources</span></div>
          </div>
          <UIFold icon="list" title="All 30 plates" preview="From the nutrient index to method and sources." meta={`${CONTENTS.length}`} className="cover-toc" level={2}>
            <ol className="cover-contents">
              {CONTENTS.map(([id, n, label]) => (
                <li key={id}><button type="button" onClick={() => go(id)}><span className="cc-n">{n}</span>{label}</button></li>
              ))}
            </ol>
          </UIFold>
        </PageHead>
        <Art name="cover-hero" className="cover-art" />
      </div>
      <GrassStrip at="cover" onOpenNutrient={openNutrient} />

      <section className="start" id="start" aria-labelledby="start-h">
        <h2 className="start-h" id="start-h"><Icon name="bowl" size={20} /> Start here: your plan, already built</h2>
        <p className="start-promise">
          What to cook, what you are probably short of, and when to eat, for <em>your</em> body. Every claim links to its source.
          No calorie counting, no supplements to sell.
        </p>
        <Art name="start-garden" className="start-art" />
        <QuickStart onOpenNutrient={openNutrient} onJump={go} />
        <h2 className="start-h start-h2"><Icon name="arrow" size={20} /> Jump to what you need</h2>
        <div className="doors">
          {DOORS.map(([id, icon, t, d]) => (
            <button key={id} type="button" className="door" onClick={() => go(id)}>
              <span className="door-n"><Icon name={icon} size={16} /> Plate {PLATE_NO[id]}</span><b>{t}</b><span>{d}</span>
            </button>
          ))}
        </div>
      </section>

      <main className="atlas-main">
        <div className="plates-head">
          <h2 className="start-h"><Icon name="book" size={20} /> The 30 plates</h2>
          <p className="start-more">The atlas itself: every nutrient, from source to cell. Tap a plate to open it.</p>
        </div>

        <Plate n={PLATE_NO["index"]} id="index" open kicker="Every nutrient a human needs, and a few we are glad of" title="The index of nutrients"
          meta={`${counts.nutrients} nutrients`}
          dek={`Tap any entry to open it. ${nutrientClasses.map((c) => `${nutrients.filter((n) => n.class === c).length} ${CLASS_LABEL[c].toLowerCase()}`).join(", ")}.`}>
          <NutrientIndex onMap={showOnMap} onBody={showInBody} onCell={showCell} onPathway={showPathway} focus={indexFocus} />
        </Plate>

        <Plate n={PLATE_NO["models"]} id="models" kicker="Before any rule in this atlas" title="Your body, other bodies"
          dek="Every body differs. Why other bodies are still good models for yours, and how to test anything on yourself.">
          <ModelsPlate />
        </Plate>

        <Plate n={PLATE_NO["questions"]} id="questions" kicker="Plain answers, with the evidence underneath" title="Questions people actually ask"
          meta={everyday ? `${everyday} questions` : null}
          dek="How often takeout is too often, the least vegetable effort that works, what ancestry changes, and a weekly rotation.">
          <FieldQuestions group="everyday" onOpenNutrient={openNutrient} />
          <Sub title="A rotation: new tastes every week, every nutrient covered">
            <Rotation onOpenNutrient={openNutrient} />
          </Sub>
        </Plate>

        <Plate n={PLATE_NO["gametime"]} id="gametime" kicker="Decisions made in thirty seconds" title="Gametime decisions"
          dek="Eat now or wait. Trust the craving or not. Feel fine, or only feel fine.">
          <FieldQuestions group="gametime" onOpenNutrient={openNutrient} />
        </Plate>

        <Plate n={PLATE_NO["myths"]} id="myths" kicker="From ancient remedies to this week's feed" title="Mythbusters"
          meta={mythsData?.myths?.length ? `${mythsData.myths.length} claims` : null}
          dek="Lemon water, juice cleanses, carbs after six, ghee, eggs: where each claim came from, and what is actually true.">
          <MythsPlate />
        </Plate>

        <GrassStrip at="plan" onOpenNutrient={openNutrient} />
        <Plate n={PLATE_NO["plan"]} id="plan" kicker="Prototypes you can stack" title="Build your plan"
          dek="Stack the lives you lead, turn the knobs, and the month rebuilds: eight cooking sessions, twenty-four dishes, portions sized to you.">
          <PlanBuilder onOpenNutrient={openNutrient} />
        </Plate>

        <Plate n={PLATE_NO["triage"]} id="triage" kicker="Recipes are written for taste, not for you" title="When not to listen to a recipe"
          dek="AI recipes, the oil you can halve, what to skip, what to drop first in a bad week, and which cook you are.">
          <TriagePlate />
        </Plate>

        <Plate n={PLATE_NO["minimum"]} id="minimum" kicker="Three meals, every day" title="The bare-minimum three"
          dek="The same three meals every day while lifting: which three cover everything? A solver picked the grams.">
          <MinimumPlate />
        </Plate>

        <Plate n={PLATE_NO["regions"]} id="regions" kicker="Region by region" title="Fill the gap where you live"
          dek="What each region eats, where that plate runs short, and familiar foods that fill the gap.">
          <RegionsPlate onOpenNutrient={openNutrient} />
        </Plate>

        <Plate n={PLATE_NO["timing"]} id="timing" kicker="Meals, snacks and the clock" title="When to eat"
          dek="Snacking, breakfast size, sugar at midnight, and what an old Indian tradition got right, and wrong.">
          <TimingPlate />
        </Plate>

        <GrassStrip at="appetite" onOpenNutrient={openNutrient} />
        <Plate n={PLATE_NO["appetite"]} id="appetite" kicker="Listening to hunger without obeying every signal" title="Hunger, fullness and fasting"
          dek="How often to fast, if at all; eating when not hungry; the evening after a huge lunch; and days like yours.">
          <AppetitePlate />
        </Plate>

        <Plate n={PLATE_NO["table"]} id="table" kicker="Digestion, fullness, water" title="The body at the table"
          dek="How a mouthful becomes you, how fullness arrives, and what water, tea, coffee, screens and speed change.">
          <TablePlate />
        </Plate>

        <Plate n={PLATE_NO["treats"]} id="treats" kicker="Cravings, nostalgia and the stories we tell ourselves" title="Treats and thinking traps"
          dek="How treats feel an hour and a day later, and a small escape room for the thoughts that lead there.">
          <TreatsPlate />
        </Plate>

        <Plate n={PLATE_NO["shorts"]} id="shorts" kicker="Protein muffins, pancakes and cookies from short videos" title="It's too good to be true"
          dek="Healthy-treat videos checked against the food tables, and the ones worth baking.">
          <ShortsPlate />
        </Plate>

        <Plate n={PLATE_NO["cost"]} id="cost" kicker="Money, stores and trips" title="Cost, and eating away from home"
          dek="What a tight budget changes, what extra money buys, cooking big and cheap, and holidays.">
          <CostPlate />
        </Plate>

        <GrassStrip at="groceries" onOpenNutrient={openNutrient} />
        <Plate n={PLATE_NO["groceries"]} id="groceries" kicker="Delivery, in-store, warehouse, Indian grocer" title="Where to buy, and who you feed"
          dek="What delivery and stores really cost, coupons, containers, freezer rules, and cooking for kids and allergies.">
          <GroceriesPlate />
        </Plate>

        <Plate n={PLATE_NO["hunger"]} id="hunger" kicker="The deficiency you cannot see" title="Hidden hunger"
          dek="A person can eat enough calories and still starve of something smaller. The numbers, planet-wide.">
          <HiddenHunger />
        </Plate>

        <Plate n={PLATE_NO["world"]} id="world" kicker="Geology, climate, ocean, season" title="The world, and why"
          meta={`${counts.zones} places`}
          dek="Young mountains lose their iodine to the rain, cold seas grow the oils, and the sun's angle decides who makes vitamin D in January.">
          <WorldMap nutrient={mapNutrient} setNutrient={setMapNutrient} onOpenNutrient={openNutrient} />
        </Plate>

        <Plate n={PLATE_NO["india"]} id="india" kicker="Where most of our readers begin" title="The India lens"
          dek="Monsoon soils, vegetarian traditions, old adaptations: what the surveys measure and what ancestry changes.">
          <IndiaLens onOpenNutrient={openNutrient} />
        </Plate>

        <Plate n={PLATE_NO["living"]} id="living" kicker="Bacteria to whales" title="Living things"
          meta={`${counts.species}`}
          dek="Each nutrient is a solution to some older problem: cold water, bright sun, a missing gene.">
          <LivingThings onOpenNutrient={openNutrient} />
        </Plate>

        <GrassStrip at="experiments" onOpenNutrient={openNutrient} />
        <Plate n={PLATE_NO["experiments"]} id="experiments" kicker="Move one creature, change one thing" title="Thought experiments"
          dek="Some were run, by accident or design; others are reasoned. Each is labelled.">
          <ThoughtExperiments />
        </Plate>

        <Plate n={PLATE_NO["civilizations"]} id="civilizations" kicker="Diets that shaped peoples" title="Civilizations"
          dek="Societies cut off from a nutrient, that gave one up, or learned the hard way what their food was missing.">
          <Civilizations onOpenNutrient={openNutrient} />
        </Plate>

        <Plate n={PLATE_NO["body"]} id="body" kicker="The lives we choose decide what we burn" title="The body and the lives we lead"
          dek="Where each nutrient ends up, and how a runner, a new mother or a night-shift nurse draws down different stores.">
          <BodyMap focusNutrient={bodyNutrient} setFocusNutrient={setBodyNutrient} focusSite={bodySite} onOpenNutrient={openNutrient} />
        </Plate>

        <Plate n={PLATE_NO["cells"]} id="cells" kicker="Organ, tissue, cell, organelle" title="The cell atlas"
          dek="Most of what a nutrient does, it does inside a particular kind of cell. Zoom in, and see what fails when supply runs out.">
          <CellAtlas focus={cellFocus} onOpenNutrient={openNutrient} onPathway={showPathway} />
        </Plate>

        <Plate n={PLATE_NO["chemistry"]} id="chemistry" kicker="The reactions, side by side" title="The chemistry"
          dek="The pathways step by step, with the vitamin or mineral each step cannot do without. Compare any two.">
          <Chemistry focus={pathFocus} onOpenNutrient={openNutrient} onCell={showCell} />
        </Plate>

        <GrassStrip at="cases" onOpenNutrient={openNutrient} />
        <Plate n={PLATE_NO["cases"]} id="cases" kicker="Infection, inheritance, treatment" title="When illness changes the arithmetic"
          meta={cases.length ? `${cases.length} cases` : null}
          dek="A disease can raise a need, block an absorption, or turn a nutrient into a hazard. These case files show how, and where only a clinician should decide.">
          <Cases onOpenNutrient={openNutrient} />
        </Plate>

        <Plate n={PLATE_NO["mind"]} id="mind" kicker="Psychology of eating" title="The mind at the table"
          dek="Why people with the food in reach still do not eat it, and what reliably changes that.">
          <MindAtTable onOpenNutrient={openNutrient} />
        </Plate>

        <Plate n={PLATE_NO["labels"]} id="labels" kicker="A side study" title="The label and the shelf"
          dek="What a label promises, how it was measured, how far it may drift, and how much vitamin survives to the pan.">
          <LabelsAndShelf />
        </Plate>

        <Plate n={PLATE_NO["frontier"]} id="frontier" kicker="Twenty years ago it was protein" title="The next protein"
          dek="Candidates for the next nutrient everyone talks about, graded without enthusiasm. Most will not make it.">
          <NextProtein onOpenNutrient={openNutrient} />
        </Plate>

        <GrassStrip at="method" onOpenNutrient={openNutrient} />
        <Plate n={PLATE_NO["method"]} id="method" kicker="How this atlas was made" title="Method and sources" meta={`${counts.refs} sources`}>
          <div className="method">
            <p className="prose">
              A lead researcher set the questions; fifteen research teams each took a territory (vitamins, minerals, fats and amino acids,
              beneficial compounds, geography, living things, the body, the psychology of eating, practical questions, what fails
              when each nutrient runs out, the chemistry, the cell atlas, and illness) and every claim was tied to a source that was opened and read.
              A second pass re-checked every link and every number, and removed anything that could not be verified. Country shading comes
              from the World Bank's World Development Indicators (WHO and UNICEF source data), latest year per country. Structures are drawn
              by PubChem. Photographs come from Wikipedia and Wikimedia Commons; each links to its file page and licence.
              The painted illustrations were generated with Google Gemini from our own briefs, then trimmed and set by hand; they decorate and
              claim nothing. The fruit friends and the grass are drawn in code.
            </p>
            <p className="prose">
              This atlas explains; it does not prescribe. If you are pregnant, managing a condition, or taking medication, talk to a clinician
              who can see your bloodwork before changing what you take.
            </p>
            <CredibilitySummary />
            <p className="prose small">
              The research logs, the verification reports for every data file, and the protocol each team followed live in the
              Relish repository under <code>research/atlas/</code>.
            </p>
          </div>
        </Plate>
      </main>

      {trail.length > 0 && (
        <button type="button" className="back-pill" onClick={back} title="Return to where you were">
          <span aria-hidden="true">↩</span><span>Back to {trail[trail.length - 1].label}</span>
        </button>
      )}

      <GrowingVine />
      <AskRelish onOpenNutrient={openNutrient} onJump={go} />

      <footer className="atlas-foot">
        <span>An Atlas of Nutrients · Relish · 2026</span>
        <span>Every claim is linked. If one is wrong, tell us and we will correct it in public.</span>
      </footer>
    </div>
  );
}
