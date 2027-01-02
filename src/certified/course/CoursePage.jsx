// /certified/us-dietitian/course: the outline of the official accreditation standard, one fold per required content area.
// Words come from outline.js (copied from the standard; checked by scripts/certified/check-course.mjs).
import TopBar from "../../ui/TopBar.jsx";
import { PageHead, Fold } from "../../ui/Fold.jsx";
import { W } from "../../ui/world.jsx";
import { MODULES, SOURCE } from "./outline.js";
import "./course.css";

export default function CoursePage() {
  return (
    <>
      <TopBar here="/certified" />
      <main className="cs-main">
        <PageHead
          icon="book"
          kicker="Get certified"
          title="Short course: what a US dietitian programme must teach"
          lede="This is the outline of the official standard. It is not a teaching course, and it does not guarantee a pass or a place."
        />
        <p className="cs-intro">
          <W
            real="Each part below is one requirement from the curriculum section (3.1) of the standard that the Accreditation Council for Education in Nutrition and Dietetics (ACEND, the US body that accredits dietetics programmes) sets. Open a part to read the requirement and the official section."
            cozy="Each part below is one requirement from the curriculum section (3.1) of the standard, which the ACEND council (the US body that approves dietetics training programmes) sets. Open a part to see the exact words and the official section."
          />
        </p>
        <p className="cs-source">
          Source: <a href={SOURCE.url} target="_blank" rel="noopener noreferrer">{SOURCE.title}</a> (opens in a new tab). {SOURCE.version} We read its curriculum section (Standard 3) in full on {SOURCE.read}.
        </p>
        <ol className="cs-list">
          {MODULES.map((m) => (
            <li key={m.id} className="cs-item">
              <Fold id={m.id} title={m.title} meta={`Section ${m.section}`} className="cs-fold">
                <blockquote className="cs-req">
                  <p className="cs-label">What the standard says</p>
                  <p>{m.requirement}</p>
                </blockquote>
                <div className="cs-plain">
                  <p className="cs-label">In plain words</p>
                  <p>{m.plainWords}</p>
                </div>
                <p className="cs-go">
                  <a href={m.url} target="_blank" rel="noopener noreferrer">Read the standard, section {m.section}</a>
                  <span className="rl-sr"> (opens in a new tab)</span>
                </p>
                <p className="cs-meta">Read on {m.read}, {m.method === "FULL" ? "in full" : m.method}.</p>
              </Fold>
            </li>
          ))}
        </ol>
      </main>
    </>
  );
}
