// /survey and /hi/survey (draft, section 2 of relish-happy-path-1222.md). One question: tap a suggested answer or type your own.
// Text lives in strings.js; the answer box is the shared src/ui/AnswerBox.jsx; the language switch and head tags come from i18n/lang.js.
// Below it: three optional questions (where meals come from, how often you cook, what you cook with). They are saved on the device
// only and change the tailored advice. English only for now; hidden on /hi/survey until translated.
import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import TopBar from "../ui/TopBar.jsx";
import { PageHead } from "../ui/Fold.jsx";
import AnswerBox from "../ui/AnswerBox.jsx";
import { S } from "./strings.js";
import { langOf, otherLangPath, pick, useLangHead } from "../i18n/lang.js";
import { SITUATIONS, SURVEY_SETTING } from "../tailor/situations.js";
import { setSituation, setProfileField, useProfile } from "../tailor/useTailor.js";
import { readProfile } from "../tailor/profile.js";
import "./survey.css";

export default function SurveyPage() {
  const { pathname } = useLocation();
  const lang = langOf(pathname);
  const t = pick(S, lang);
  const [answer, setAnswer] = useState(null);
  const profile = useProfile();
  const [cleared, setCleared] = useState(false);
  useLangHead(lang, pathname);
  const line = answer ? (answer.typed ? t.typed.result : t.result[answer.id]) : null;
  const sv = S.en.setting; // English until a fluent reader translates the setting
  const choose = (id) => { setCleared(false); setSituation(id); };
  const clear = () => { setSituation(null); setCleared(true); };
  const toggleEquip = (id) => {
    setCleared(false);
    const now = readProfile(window.localStorage).equipment || [];
    let next;
    if (id === "none") next = now.includes("none") ? [] : ["none"];
    else next = now.includes(id) ? now.filter((x) => x !== id) : [...now.filter((x) => x !== "none"), id];
    setProfileField("equipment", next.length ? next : null);
  };
  const equipOn = (id) => (profile.equipment || []).includes(id);
  return (
    <div className={"rl-page sv-page" + (lang === "hi" ? " is-hi" : "")} lang={lang}>
      <TopBar here="/survey" />
      <PageHead keepLede title={t.q} />
      <main className="sv-main">
        {answer === null ? (
          <AnswerBox hideQuestion question={t.q} suggestions={t.options} typed={t.typed} onAnswer={setAnswer} />
        ) : (
          <section className="sv-result" aria-live="polite">
            <p className="sv-line">{line}</p>
            <p className="sv-draft">{t.draft}</p>
            <button type="button" className="rl-btn" onClick={() => setAnswer(null)}>{t.again}</button>
          </section>
        )}
        {lang === "en" && (
          <section className="sv-setting" aria-labelledby="sv-setting-q">
            <h2 id="sv-setting-q" className="sv-setting-q">{sv.q}</h2>
            <ul className="sv-setting-list">
              {SURVEY_SETTING.map((id) => (
                <li key={id}>
                  <button type="button" className="rl-btn" aria-pressed={profile.situation === id} onClick={() => choose(id)}>
                    {SITUATIONS[id].answer}
                  </button>
                </li>
              ))}
            </ul>

            <h2 className="sv-setting-q">{sv.cooksQ}</h2>
            <ul className="sv-setting-list">
              {sv.cooks.map(([id, label]) => (
                <li key={id}>
                  <button type="button" className="rl-btn" aria-pressed={profile.cooks === id} onClick={() => { setCleared(false); setProfileField("cooks", id); }}>
                    {label}
                  </button>
                </li>
              ))}
            </ul>

            <h2 className="sv-setting-q">{sv.equipQ}</h2>
            <ul className="sv-setting-list">
              {sv.equip.map(([id, label]) => (
                <li key={id}>
                  <button type="button" className="rl-btn" aria-pressed={equipOn(id)} onClick={() => toggleEquip(id)}>
                    {label}
                  </button>
                </li>
              ))}
            </ul>

            <button type="button" className="rl-btn" aria-pressed={profile.situation === null && !profile.cooks && !profile.equipment} onClick={() => { clear(); setProfileField("cooks", null); setProfileField("equipment", null); }}>{sv.skip}</button>
            <p className="sv-setting-note" aria-live="polite">
              {cleared ? sv.cleared : profile.situation || profile.cooks || profile.equipment ? sv.saved : ""}
            </p>
          </section>
        )}
        <p className="sv-switch"><Link to={otherLangPath(pathname)} hrefLang={lang === "hi" ? "en" : "hi"}>{S.en.switch}</Link></p>
      </main>
    </div>
  );
}
