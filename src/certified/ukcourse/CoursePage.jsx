// /certified/uk-dietitian/course: the outline of the official UK standard, one details block per numbered standard.
// Words come from outline.js (copied from the HCPC standard; checked by scripts/certified/check-ukcourse.mjs).
import TopBar from "../../ui/TopBar.jsx";
import { PageHead } from "../../ui/Fold.jsx";
import { W } from "../../ui/world.jsx";
import { MODULES, SOURCE } from "./outline.js";
import "./course.css";

export default function CoursePage() {
  return (
    <>
      <TopBar here="/certified" />
      <main className="uk-main">
        <PageHead
          icon="book"
          kicker="Get certified"
          title="UK dietitian standards: the outline"
          keepLede
          lede="This is the outline of the HCPC standards of proficiency. It is not a teaching course, and it does not guarantee a place or a registration. The standards of education and training are not covered here."
        />
        <p className="uk-intro">
          <W
            real="Each part below is one numbered standard of proficiency that the Health and Care Professions Council (HCPC, the UK regulator for dietitians) sets. A dietitian must meet them to register."
            cozy="Each part below is one numbered standard that the Health and Care Professions Council (HCPC, the UK regulator for dietitians) sets."
          />
        </p>
        <p className="uk-source">
          Source: <a href={SOURCE.url} target="_blank" rel="noopener noreferrer">{SOURCE.title}</a> (opens in a new tab).
        </p>
        <ul className="uk-version">
          <li>{SOURCE.coverLine}</li>
          <li>{SOURCE.footerLine}</li>
          <li>{SOURCE.pubLine}</li>
        </ul>
        <p className="uk-read">We read this standard in full on {SOURCE.read}.</p>
        <ol className="uk-list">
          {MODULES.map((m) => (
            <li key={m.id} className="uk-item">
              <details className="uk-fold">
                <summary>
                  <span className="uk-num">Standard {m.section}</span>
                </summary>
                <div className="uk-body">
                  <p className="uk-title">{m.title}</p>
                  <blockquote className="uk-req">
                    <p className="uk-label">What the standard says</p>
                    {m.requirement.split(/\s(?=\d{1,2}\.\d{1,2}\s)/).map((part) => (
                      <p key={part.slice(0, 12)}>{part}</p>
                    ))}
                  </blockquote>
                  <div className="uk-plain">
                    <p className="uk-label">In plain words</p>
                    <p>{m.plainWords}</p>
                  </div>
                  <p className="uk-meta">Read on {m.read}, {m.method === "FULL" ? "in full" : m.method}.</p>
                  <p className="uk-go">
                    <a href={m.url} target="_blank" rel="noopener noreferrer">Read the standard</a>
                    <span className="rl-sr"> (opens in a new tab)</span>
                  </p>
                </div>
              </details>
            </li>
          ))}
        </ol>
      </main>
    </>
  );
}
