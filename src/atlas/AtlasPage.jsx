import { useCallback, useEffect, useRef, useState } from "react";
import "./atlas.css";
import "./atlas-part2.css";
import "./planner/planner.css";
import PlanBuilder from "./planner/PlanBuilder";
import QuickStart from "./planner/QuickStart";
import "./atlas-part4.css";
import { MythsPlate, AppetitePlate, ShortsPlate, TriagePlate, GroceriesPlate } from "./Part6";
import { ModelsPlate, RegionsPlate, MinimumPlate, TimingPlate, TablePlate, TreatsPlate, CostPlate } from "./Part4";
import { counts, nutrients, CLASS_LABEL, nutrientClasses } from "./data";
import { Plate, CredibilitySummary } from "./ui";
import { RelishLogo } from "../logo";
import NutrientIndex from "./NutrientIndex";
import WorldMap from "./WorldMap";
import BodyMap from "./BodyMap";
import { FieldQuestions, Rotation, CellAtlas, Chemistry, Cases } from "./Part2";
import { HiddenHunger, IndiaLens, LivingThings, ThoughtExperiments, Civilizations, LabelsAndShelf, NextProtein, MindAtTable } from "./Sections";
import Tour from "./Tour";
import { GrassStrip, GrowingVine, Sprout, Art } from "./garden";
import AskRelish from "./chat/AskRelish";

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

// The first thing a visitor sees after the cover: what this page will do for them, as doors.
const DOORS = [
  ["plan", "Plan my month of cooking", "Tell it how you live and cook; get 24 dishes, shopping lists, a kitchen checklist and a prompt that emails you before each prep."],
  ["minimum", "Cover everything with three meals", "The same breakfast, lunch and dinner every day, solved so every micronutrient is met, even while lifting."],
  ["regions", "Fill the gap where I live", "What people around you tend to run short of, and the everyday foods that close it."],
  ["timing", "When, and how much, to eat", "Breakfast size, late dinners, sugar at night, fasting, fullness: what the trials show."],
  ["appetite", "Hungry, not hungry, or overfull", "Fasting, skipping dinner after a huge lunch, and schedules for flexible days and two-hour commutes."],
  ["myths", "Is that thing I saw true?", "Lemon water, juice cleanses, sleepy-girl mocktails and a hundred more claims, checked."],
  ["treats", "Enjoy treats without the spiral", "Ice cream, bakery runs, nostalgic snacks, and a small game about the thoughts that come first."],
  ["cost", "Eat well on a budget, or away", "What is worth paying for, which stores win, and how to eat on a trip."],
];

// Smooth only for short hops: the page is very long, and a smooth scroll across it is slow and easily interrupted.
const behaviorFor = (top) => (Math.abs(top - window.scrollY) > 3 * window.innerHeight ? "instant" : "smooth");
function scrollTo(id) {
  const el = document.getElementById(id);
  if (!el) return;
  const top = el.getBoundingClientRect().top + window.scrollY - 64;
  window.scrollTo({ top, behavior: behaviorFor(top) });
}

export default function AtlasPage({ embedded = false }) {
  const [mapNutrient, setMapNutrient] = useState("all");
  const [indexFocus, setIndexFocus] = useState(null);
  const [bodyNutrient, setBodyNutrient] = useState(null);
  const [bodySite, setBodySite] = useState(null);
  const [active, setActive] = useState("index");
  const [cellFocus, setCellFocus] = useState(null);
  const [pathFocus, setPathFocus] = useState(null);

  useEffect(() => {
    document.title = "An Atlas of Nutrients · Relish";
    const els = CONTENTS.map(([id]) => document.getElementById(id)).filter(Boolean);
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

  const openNutrient = useCallback((id) => jump(() => {
    setIndexFocus(id);
    setTimeout(() => {
      const el = document.getElementById(`n-${id}`);
      if (!el) return;
      const top = el.getBoundingClientRect().top + window.scrollY - 72;
      window.scrollTo({ top, behavior: behaviorFor(top) });
    }, 60);
  }), [jump]);
  // Arriving from a link like /atlas#timing (the story's "Nerd out" links) or /atlas#n=iron: go there once laid out.
  useEffect(() => {
    const h = decodeURIComponent(window.location.hash.slice(1));
    if (!h) return;
    const t = setTimeout(() => {
      const n = h.match(/^n=([a-z0-9-]+)$/);
      if (n) { setIndexFocus(n[1]); setTimeout(() => document.getElementById(`n-${n[1]}`)?.scrollIntoView({ block: "start" }), 80); }
      else if (/^[a-z0-9-]+$/.test(h)) scrollTo(h);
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

  return (
    <div className="atlas">
      <nav className="atlas-bar" aria-label="Atlas contents">
        {!embedded && <a href="/" className="ab-home" aria-label="Relish home"><RelishLogo variant="pom" size={0.62} /></a>}
        <span className="ab-title">An Atlas of Nutrients</span>
        <Sprout />
        <Tour meta={PLATE_META} onJump={scrollTo} />
        <div className="ab-links">
          {CONTENTS.map(([id, n, label]) => (
            <button key={id} type="button" className={active === id ? "is-active" : ""} onClick={() => go(id)} title={label}>{n}</button>
          ))}
        </div>
      </nav>

      <header className="cover">
        <div className="cover-frame">
          <div className="cover-kicker">Relish · Field atlas · First edition, 2026</div>
          <a href="/story" className="cover-short">The short version →</a>
          <h1 className="cover-title">An Atlas of<br /><em>Nutrients</em></h1>
          <p className="cover-dek">
            Where the molecules we cannot make are made, where on Earth they gather, why some peoples run short and others adapted,
            and where each one goes once it is swallowed.
          </p>
          <Art name="cover-hero" className="cover-art" />
          <div className="cover-stats">
            <div><b>{counts.nutrients}</b><span>nutrients indexed</span></div>
            <div><b>{counts.species}</b><span>living things</span></div>
            <div><b>{counts.zones}</b><span>places explained</span></div>
            <div><b>{counts.refs}</b><span>sources linked</span></div>
          </div>
          <ol className="cover-contents">
            {CONTENTS.map(([id, n, label]) => (
              <li key={id}><button type="button" onClick={() => go(id)}><span className="cc-n">{n}</span>{label}</button></li>
            ))}
          </ol>
        </div>
        <svg className="cover-rose" viewBox="0 0 200 200" aria-hidden="true">
          <circle cx="100" cy="100" r="92" /><circle cx="100" cy="100" r="70" /><circle cx="100" cy="100" r="3" />
          <path d="M100 4 L108 100 L100 196 L92 100 Z" /><path d="M4 100 L100 92 L196 100 L100 108 Z" />
          <path className="rose-fine" d="M32 32 L168 168 M168 32 L32 168" />
          <text x="100" y="22" textAnchor="middle">N</text>
        </svg>
      </header>
      <GrassStrip at="cover" onOpenNutrient={openNutrient} />

      <section className="start" id="start" aria-label="Start here">
        <p className="start-promise">
          <b>Start here.</b> Relish turns the science of eating into a plan for <em>your</em> body: what to cook this month, what you are
          probably short of, when to eat, and how to enjoy the treats. Every claim links to its source. No calorie counting, no supplements to sell.
        </p>
        <Art name="start-garden" className="start-art" />
        <QuickStart onOpenNutrient={openNutrient} onJump={go} />
        <div className="doors">
          {DOORS.map(([id, t, d]) => (
            <button key={id} type="button" className="door" onClick={() => go(id)}>
              <span className="door-n">{PLATE_NO[id]}</span><b>{t}</b><span>{d}</span>
            </button>
          ))}
        </div>
        <p className="start-more">Curious rather than busy? The atlas underneath maps every nutrient: where it comes from, where it goes in the body, and why whole peoples adapted to it.</p>
      </section>

      <main className="atlas-main">
        <Plate n={PLATE_NO["index"]} id="index" kicker="Every nutrient a human needs, and a few we are glad of" title="The index of nutrients"
          dek={`Open any entry, then keep opening. ${nutrientClasses.map((c) => `${nutrients.filter((n) => n.class === c).length} ${CLASS_LABEL[c].toLowerCase()}`).join(", ")}.`}>
          <NutrientIndex onMap={showOnMap} onBody={showInBody} onCell={showCell} onPathway={showPathway} focus={indexFocus} />
        </Plate>

        <Plate n={PLATE_NO["models"]} id="models" kicker="Before any rule in this atlas" title="Your body, other bodies"
          dek="Every body is different, so the goal is to find what works for yours. Here is why other people's bodies are still good models for your own, and how to test anything on yourself.">
          <ModelsPlate />
        </Plate>

        <Plate n={PLATE_NO["questions"]} id="questions" kicker="Plain answers, with the evidence underneath" title="Questions people actually ask"
          dek="How often takeout is too often, the least vegetable effort that still works, what your ancestry changes, and a rotation that keeps the plate new every week.">
          <FieldQuestions group="everyday" onOpenNutrient={openNutrient} />
          <div className="subplate">
            <h3 className="subplate-h">A rotation: new tastes every week, every nutrient covered</h3>
            <Rotation onOpenNutrient={openNutrient} />
          </div>
        </Plate>

        <Plate n={PLATE_NO["gametime"]} id="gametime" kicker="Decisions made in thirty seconds" title="Gametime decisions"
          dek="Eat now or wait. Trust the craving or not. Feel fine, or only feel fine.">
          <FieldQuestions group="gametime" onOpenNutrient={openNutrient} />
        </Plate>

        <Plate n={PLATE_NO["myths"]} id="myths" kicker="From ancient remedies to this week's feed" title="Mythbusters"
          dek="Lemon water, juice cleanses, the sleepy-girl mocktail, carbs after six, ghee, eggs, and the claims your grandmother swore by: where each came from and what is actually true.">
          <MythsPlate />
        </Plate>

        <GrassStrip at="plan" onOpenNutrient={openNutrient} />
        <Plate n={PLATE_NO["plan"]} id="plan" kicker="Prototypes you can stack" title="Build your plan"
          dek="Stack the lives you lead, the weightlifter and the thinker, the night-shift runner, turn the knobs, and the month rebuilds itself: eight cooking sessions, twenty-four dishes, portions sized to you.">
          <PlanBuilder onOpenNutrient={openNutrient} />
        </Plate>

        <Plate n={PLATE_NO["triage"]} id="triage" kicker="Recipes are written for taste, not for you" title="When not to listen to a recipe"
          dek="AI recipes, the oil you can halve, the ingredients you can skip, what to drop first when the week falls apart, and which kind of cook you are.">
          <TriagePlate />
        </Plate>

        <Plate n={PLATE_NO["minimum"]} id="minimum" kicker="Three meals, every day" title="The bare-minimum three"
          dek="If you ate the same breakfast, lunch and dinner every day while lifting to get stronger, which three would cover everything? A solver picked the grams.">
          <MinimumPlate />
        </Plate>

        <Plate n={PLATE_NO["regions"]} id="regions" kicker="Region by region" title="Fill the gap where you live"
          dek="What people typically eat in each region, where that plate runs short, and familiar foods that fill the gap.">
          <RegionsPlate onOpenNutrient={openNutrient} />
        </Plate>

        <Plate n={PLATE_NO["timing"]} id="timing" kicker="Meals, snacks and the clock" title="When to eat"
          dek="Are we built to snack? Should breakfast be the biggest meal? What does sugar at midnight do? And what an old Indian tradition got right, and wrong.">
          <TimingPlate />
        </Plate>

        <GrassStrip at="appetite" onOpenNutrient={openNutrient} />
        <Plate n={PLATE_NO["appetite"]} id="appetite" kicker="Listening to hunger without obeying every signal" title="Hunger, fullness and fasting"
          dek="How often to fast, if at all. Eat when you're not hungry? Wait when you are? What to do after a huge lunch, and days that look like yours, from the flexible riser to the two-hour commuter.">
          <AppetitePlate />
        </Plate>

        <Plate n={PLATE_NO["table"]} id="table" kicker="Digestion, fullness, water" title="The body at the table"
          dek="How a mouthful becomes you, how fullness arrives and how differently it arrives for different people, and what water, tea, coffee, screens and speed change.">
          <TablePlate />
        </Plate>

        <Plate n={PLATE_NO["treats"]} id="treats" kicker="Cravings, nostalgia and the stories we tell ourselves" title="Treats and thinking traps"
          dek="Ice cream, brownie mix, the snacks you grew up on. How they make you feel an hour and a day later, and a small escape room for the thoughts that lead there.">
          <TreatsPlate />
        </Plate>

        <Plate n={PLATE_NO["shorts"]} id="shorts" kicker="Protein muffins, pancakes and cookies from short videos" title="It's too good to be true"
          dek="The healthy-treat videos, checked against the food tables: what they get right, what the numbers really are, and the ones worth baking.">
          <ShortsPlate />
        </Plate>

        <Plate n={PLATE_NO["cost"]} id="cost" kicker="Money, stores and trips" title="Cost, and eating away from home"
          dek="What a tight budget changes, what extra money actually buys, how to cook big and cheap, and how not to lose the plot on holiday.">
          <CostPlate />
        </Plate>

        <GrassStrip at="groceries" onOpenNutrient={openNutrient} />
        <Plate n={PLATE_NO["groceries"]} id="groceries" kicker="Delivery, in-store, warehouse, Indian grocer" title="Where to buy, and who you feed"
          dek="What Instacart, delivery apps and the store each really cost, when to check the coupons, containers and freezer rules, and cooking for kids and allergies.">
          <GroceriesPlate />
        </Plate>

        <Plate n={PLATE_NO["hunger"]} id="hunger" kicker="The deficiency you cannot see" title="Hidden hunger"
          dek="A person can eat enough calories and still starve of something smaller. These are the numbers at the scale of the planet.">
          <HiddenHunger />
        </Plate>

        <Plate n={PLATE_NO["world"]} id="world" kicker="Geology, climate, ocean, season" title="The world, and why"
          dek="Nutrients are not scattered evenly. Young mountains lose their iodine to the rain, cold seas grow the oils, and the sun's angle decides who makes vitamin D in January.">
          <WorldMap nutrient={mapNutrient} setNutrient={setMapNutrient} onOpenNutrient={openNutrient} />
        </Plate>

        <Plate n={PLATE_NO["india"]} id="india" kicker="Where most of our readers begin" title="The India lens"
          dek="A subcontinent of monsoon soils, vegetarian traditions and old adaptations. What the surveys measure, what the land gives, and what ancestry changes.">
          <IndiaLens onOpenNutrient={openNutrient} />
        </Plate>

        <Plate n={PLATE_NO["living"]} id="living" kicker="Bacteria to whales" title="Living things"
          dek="Almost nothing we eat made its own nutrients for our sake. Each one is a solution to some older problem: cold water, bright sun, a missing gene.">
          <LivingThings onOpenNutrient={openNutrient} />
        </Plate>

        <GrassStrip at="experiments" onOpenNutrient={openNutrient} />
        <Plate n={PLATE_NO["experiments"]} id="experiments" kicker="Move one creature, change one thing" title="Thought experiments"
          dek="Some of these have been run, by accident or by design. Others are reasoned from what we know. Each is labelled.">
          <ThoughtExperiments />
        </Plate>

        <Plate n={PLATE_NO["civilizations"]} id="civilizations" kicker="Diets that shaped peoples" title="Civilizations"
          dek="Societies cut off from a nutrient, societies that gave one up on purpose, and societies that learned the hard way what their food was missing.">
          <Civilizations onOpenNutrient={openNutrient} />
        </Plate>

        <Plate n={PLATE_NO["body"]} id="body" kicker="The lives we choose decide what we burn" title="The body and the lives we lead"
          dek="Where each nutrient ends up, and how a runner, a new mother, a night-shift nurse or a vegetarian grandmother draws down different stores.">
          <BodyMap focusNutrient={bodyNutrient} setFocusNutrient={setBodyNutrient} focusSite={bodySite} onOpenNutrient={openNutrient} />
        </Plate>

        <Plate n={PLATE_NO["cells"]} id="cells" kicker="Organ, tissue, cell, organelle" title="The cell atlas"
          dek="Most of what a nutrient does, it does inside a particular kind of cell. Zoom from the organ to the cell, see what runs inside it, and watch what happens when a supply runs out.">
          <CellAtlas focus={cellFocus} onOpenNutrient={openNutrient} onPathway={showPathway} />
        </Plate>

        <Plate n={PLATE_NO["chemistry"]} id="chemistry" kicker="The reactions, side by side" title="The chemistry"
          dek="The pathways that keep a body running, step by step, with the vitamin or mineral each step cannot do without. Put any two side by side.">
          <Chemistry focus={pathFocus} onOpenNutrient={openNutrient} onCell={showCell} />
        </Plate>

        <GrassStrip at="cases" onOpenNutrient={openNutrient} />
        <Plate n={PLATE_NO["cases"]} id="cases" kicker="Infection, inheritance, treatment" title="When illness changes the arithmetic"
          dek="A disease can raise a need, block an absorption, or turn a nutrient into a hazard. These case files show how, and where only a clinician should decide.">
          <Cases onOpenNutrient={openNutrient} />
        </Plate>

        <Plate n={PLATE_NO["mind"]} id="mind" kicker="Psychology of eating" title="The mind at the table"
          dek="Knowing where a nutrient lives is half of it. The other half is why people with the food in reach still do not eat it, and what reliably changes that.">
          <MindAtTable onOpenNutrient={openNutrient} />
        </Plate>

        <Plate n={PLATE_NO["labels"]} id="labels" kicker="A side study" title="The label and the shelf"
          dek="What a nutrition label promises, how it was measured, how far it may drift, and how much of the vitamin survives the journey from field to pan.">
          <LabelsAndShelf />
        </Plate>

        <Plate n={PLATE_NO["frontier"]} id="frontier" kicker="Twenty years ago it was protein" title="The next protein"
          dek="Candidates for the next nutrient everyone talks about, graded without enthusiasm. Most will not make it. One or two might.">
          <NextProtein onOpenNutrient={openNutrient} />
        </Plate>

        <GrassStrip at="method" onOpenNutrient={openNutrient} />
        <Plate n={PLATE_NO["method"]} id="method" kicker="How this atlas was made" title="Method and sources">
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
