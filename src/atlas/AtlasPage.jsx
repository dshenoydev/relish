import { useCallback, useEffect, useState } from "react";
import "./atlas.css";
import "./atlas-part2.css";
import "./planner/planner.css";
import PlanBuilder from "./planner/PlanBuilder";
import { counts, nutrients, CLASS_LABEL, nutrientClasses } from "./data";
import { Plate, CredibilitySummary } from "./ui";
import { RelishLogo } from "../logo";
import NutrientIndex from "./NutrientIndex";
import WorldMap from "./WorldMap";
import BodyMap from "./BodyMap";
import { FieldQuestions, Rotation, CellAtlas, Chemistry, Cases } from "./Part2";
import { HiddenHunger, IndiaLens, LivingThings, ThoughtExperiments, Civilizations, LabelsAndShelf, NextProtein, MindAtTable } from "./Sections";

const CONTENTS = [
  ["index", "I", "The index of nutrients"],
  ["questions", "II", "Questions people actually ask"],
  ["gametime", "III", "Gametime decisions"],
  ["plan", "IV", "Build your plan"],
  ["hunger", "V", "Hidden hunger"],
  ["world", "VI", "The world, and why"],
  ["india", "VII", "The India lens"],
  ["living", "VIII", "Living things"],
  ["experiments", "IX", "Thought experiments"],
  ["civilizations", "X", "Civilizations"],
  ["body", "XI", "The body and the lives we lead"],
  ["cells", "XII", "The cell atlas"],
  ["chemistry", "XIII", "The chemistry"],
  ["cases", "XIV", "When illness changes the arithmetic"],
  ["mind", "XV", "The mind at the table"],
  ["labels", "XVI", "The label and the shelf"],
  ["frontier", "XVII", "The next protein"],
  ["method", "XVIII", "Method and sources"],
];

function scrollTo(id) {
  const el = document.getElementById(id);
  if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 64, behavior: "smooth" });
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

  const openNutrient = useCallback((id) => {
    setIndexFocus(id);
    setTimeout(() => {
      const el = document.getElementById(`n-${id}`);
      if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 72, behavior: "smooth" });
    }, 60);
  }, []);
  const showCell = useCallback((id) => { setCellFocus(id); scrollTo("cells"); }, []);
  const showPathway = useCallback((id) => { setPathFocus(id); scrollTo("chemistry"); }, []);
  const showOnMap = useCallback((id) => { setMapNutrient(id); scrollTo("world"); }, []);
  const showInBody = useCallback((site, nutrientId) => {
    if (site) setBodySite(site);
    if (nutrientId) setBodyNutrient(nutrientId);
    scrollTo("body");
  }, []);

  return (
    <div className="atlas">
      <nav className="atlas-bar" aria-label="Atlas contents">
        {!embedded && <a href="/" className="ab-home" aria-label="Relish home"><RelishLogo variant="pom" size={0.62} /></a>}
        <span className="ab-title">An Atlas of Nutrients</span>
        <div className="ab-links">
          {CONTENTS.map(([id, n, label]) => (
            <button key={id} type="button" className={active === id ? "is-active" : ""} onClick={() => scrollTo(id)} title={label}>{n}</button>
          ))}
        </div>
      </nav>

      <header className="cover">
        <div className="cover-frame">
          <div className="cover-kicker">Relish · Field atlas · First edition, 2026</div>
          <h1 className="cover-title">An Atlas of<br /><em>Nutrients</em></h1>
          <p className="cover-dek">
            Where the molecules we cannot make are made, where on Earth they gather, why some peoples run short and others adapted,
            and where each one goes once it is swallowed.
          </p>
          <div className="cover-stats">
            <div><b>{counts.nutrients}</b><span>nutrients indexed</span></div>
            <div><b>{counts.species}</b><span>living things</span></div>
            <div><b>{counts.zones}</b><span>places explained</span></div>
            <div><b>{counts.refs}</b><span>sources linked</span></div>
          </div>
          <ol className="cover-contents">
            {CONTENTS.map(([id, n, label]) => (
              <li key={id}><button type="button" onClick={() => scrollTo(id)}><span className="cc-n">{n}</span>{label}</button></li>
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

      <main className="atlas-main">
        <Plate n="I" id="index" kicker="Every nutrient a human needs, and a few we are glad of" title="The index of nutrients"
          dek={`Open any entry, then keep opening. ${nutrientClasses.map((c) => `${nutrients.filter((n) => n.class === c).length} ${CLASS_LABEL[c].toLowerCase()}`).join(", ")}.`}>
          <NutrientIndex onMap={showOnMap} onBody={showInBody} onCell={showCell} onPathway={showPathway} focus={indexFocus} />
        </Plate>

        <Plate n="II" id="questions" kicker="Plain answers, with the evidence underneath" title="Questions people actually ask"
          dek="How often takeout is too often, the least vegetable effort that still works, what your ancestry changes, and a rotation that keeps the plate new every week.">
          <FieldQuestions group="everyday" onOpenNutrient={openNutrient} />
          <div className="subplate">
            <h3 className="subplate-h">A rotation: new tastes every week, every nutrient covered</h3>
            <Rotation onOpenNutrient={openNutrient} />
          </div>
        </Plate>

        <Plate n="III" id="gametime" kicker="Decisions made in thirty seconds" title="Gametime decisions"
          dek="Eat now or wait. Trust the craving or not. Feel fine, or only feel fine.">
          <FieldQuestions group="gametime" onOpenNutrient={openNutrient} />
        </Plate>

        <Plate n="IV" id="plan" kicker="Prototypes you can stack" title="Build your plan"
          dek="Stack the lives you lead, the weightlifter and the thinker, the night-shift runner, turn the knobs, and the month rebuilds itself: eight cooking sessions, twenty-four dishes, portions sized to you.">
          <PlanBuilder />
        </Plate>

        <Plate n="V" id="hunger" kicker="The deficiency you cannot see" title="Hidden hunger"
          dek="A person can eat enough calories and still starve of something smaller. These are the numbers at the scale of the planet.">
          <HiddenHunger />
        </Plate>

        <Plate n="VI" id="world" kicker="Geology, climate, ocean, season" title="The world, and why"
          dek="Nutrients are not scattered evenly. Young mountains lose their iodine to the rain, cold seas grow the oils, and the sun's angle decides who makes vitamin D in January.">
          <WorldMap nutrient={mapNutrient} setNutrient={setMapNutrient} onOpenNutrient={openNutrient} />
        </Plate>

        <Plate n="VII" id="india" kicker="Where most of our readers begin" title="The India lens"
          dek="A subcontinent of monsoon soils, vegetarian traditions and old adaptations. What the surveys measure, what the land gives, and what ancestry changes.">
          <IndiaLens onOpenNutrient={openNutrient} />
        </Plate>

        <Plate n="VIII" id="living" kicker="Bacteria to whales" title="Living things"
          dek="Almost nothing we eat made its own nutrients for our sake. Each one is a solution to some older problem: cold water, bright sun, a missing gene.">
          <LivingThings onOpenNutrient={openNutrient} />
        </Plate>

        <Plate n="IX" id="experiments" kicker="Move one creature, change one thing" title="Thought experiments"
          dek="Some of these have been run, by accident or by design. Others are reasoned from what we know. Each is labelled.">
          <ThoughtExperiments />
        </Plate>

        <Plate n="X" id="civilizations" kicker="Diets that shaped peoples" title="Civilizations"
          dek="Societies cut off from a nutrient, societies that gave one up on purpose, and societies that learned the hard way what their food was missing.">
          <Civilizations onOpenNutrient={openNutrient} />
        </Plate>

        <Plate n="XI" id="body" kicker="The lives we choose decide what we burn" title="The body and the lives we lead"
          dek="Where each nutrient ends up, and how a runner, a new mother, a night-shift nurse or a vegetarian grandmother draws down different stores.">
          <BodyMap focusNutrient={bodyNutrient} setFocusNutrient={setBodyNutrient} focusSite={bodySite} onOpenNutrient={openNutrient} />
        </Plate>

        <Plate n="XII" id="cells" kicker="Organ, tissue, cell, organelle" title="The cell atlas"
          dek="Most of what a nutrient does, it does inside a particular kind of cell. Zoom from the organ to the cell, see what runs inside it, and watch what happens when a supply runs out.">
          <CellAtlas focus={cellFocus} onOpenNutrient={openNutrient} onPathway={showPathway} />
        </Plate>

        <Plate n="XIII" id="chemistry" kicker="The reactions, side by side" title="The chemistry"
          dek="The pathways that keep a body running, step by step, with the vitamin or mineral each step cannot do without. Put any two side by side.">
          <Chemistry focus={pathFocus} onOpenNutrient={openNutrient} onCell={showCell} />
        </Plate>

        <Plate n="XIV" id="cases" kicker="Infection, inheritance, treatment" title="When illness changes the arithmetic"
          dek="A disease can raise a need, block an absorption, or turn a nutrient into a hazard. These case files show how, and where only a clinician should decide.">
          <Cases onOpenNutrient={openNutrient} />
        </Plate>

        <Plate n="XV" id="mind" kicker="Psychology of eating" title="The mind at the table"
          dek="Knowing where a nutrient lives is half of it. The other half is why people with the food in reach still do not eat it, and what reliably changes that.">
          <MindAtTable onOpenNutrient={openNutrient} />
        </Plate>

        <Plate n="XVI" id="labels" kicker="A side study" title="The label and the shelf"
          dek="What a nutrition label promises, how it was measured, how far it may drift, and how much of the vitamin survives the journey from field to pan.">
          <LabelsAndShelf />
        </Plate>

        <Plate n="XVII" id="frontier" kicker="Twenty years ago it was protein" title="The next protein"
          dek="Candidates for the next nutrient everyone talks about, graded without enthusiasm. Most will not make it. One or two might.">
          <NextProtein onOpenNutrient={openNutrient} />
        </Plate>

        <Plate n="XVIII" id="method" kicker="How this atlas was made" title="Method and sources">
          <div className="method">
            <p className="prose">
              A lead researcher set the questions; fifteen research teams each took a territory (vitamins, minerals, fats and amino acids,
              beneficial compounds, geography, living things, the body, the psychology of eating, practical questions, what fails
              when each nutrient runs out, the chemistry, the cell atlas, and illness) and every claim was tied to a source that was opened and read.
              A second pass re-checked every link and every number, and removed anything that could not be verified. Country shading comes
              from the World Bank's World Development Indicators (WHO and UNICEF source data), latest year per country. Structures are drawn
              by PubChem. Photographs come from Wikipedia and Wikimedia Commons; each links to its file page and licence.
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

      <footer className="atlas-foot">
        <span>An Atlas of Nutrients · Relish · 2026</span>
        <span>Every claim is linked. If one is wrong, tell us and we will correct it in public.</span>
      </footer>
    </div>
  );
}
