// /survey and /hi/survey (draft, section 2 of relish-happy-path-1222.md). One question: tap a suggested answer or type your own.
// Text lives in strings.js; the answer box is the shared src/ui/AnswerBox.jsx; the language switch and head tags come from i18n/lang.js.
import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import TopBar from "../ui/TopBar.jsx";
import { PageHead } from "../ui/Fold.jsx";
import AnswerBox from "../ui/AnswerBox.jsx";
import { S } from "./strings.js";
import { langOf, otherLangPath, pick, useLangHead } from "../i18n/lang.js";
import "./survey.css";

export default function SurveyPage() {
  const { pathname } = useLocation();
  const lang = langOf(pathname);
  const t = pick(S, lang);
  const [answer, setAnswer] = useState(null);
  useLangHead(lang, pathname);
  const line = answer ? (answer.typed ? t.typed.result : t.result[answer.id]) : null;
  return (
    <div className={"rl-page sv-page" + (lang === "hi" ? " is-hi" : "")} lang={lang}>
      <TopBar here="/survey" />
      <PageHead keepLede title={t.q} lede={t.lede} />
      <main className="sv-main">
        {answer === null ? (
          <AnswerBox question={t.q} suggestions={t.options} typed={t.typed} onAnswer={setAnswer} />
        ) : (
          <section className="sv-result" aria-live="polite">
            <p className="sv-line">{line}</p>
            <p className="sv-draft">{t.draft}</p>
            <button type="button" className="rl-btn" onClick={() => setAnswer(null)}>{t.again}</button>
          </section>
        )}
        <p className="sv-switch"><Link to={otherLangPath(pathname)} hrefLang={lang === "hi" ? "en" : "hi"}>{S.en.switch}</Link></p>
      </main>
    </div>
  );
}
