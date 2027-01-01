// /simulate: a short list of every study simulation. Route wired by the lead in src/App.jsx.
import { Link } from "react-router-dom";
import TopBar from "../ui/TopBar.jsx";
import { PageHead } from "../ui/Fold.jsx";
import { W } from "../ui/world.jsx";
import "./simulate.css";

export const SIMS = [
  { to: "/simulate/small-study", real: "Why a small study can mislead", cozy: "Why a tiny study can fool you",
    line: "Run fifty pretend studies and see how far small ones stray from the truth." },
  { to: "/simulate/confounding", real: "When a third thing makes two others look linked", cozy: "When something hidden fakes a link",
    line: "Find the hidden cause behind a food and health link that is not real." },
  { to: "/simulate/regression-to-the-mean", real: "Why extreme results look better next time", cozy: "Why the worst results bounce back",
    line: "Watch the worst blood tests improve with no treatment, and see why trials need a control group." },
  { to: "/simulate/relative-and-absolute-risk", real: "Relative risk and absolute risk", cozy: "When 50% more means one more person",
    line: "Slide a baseline risk and see how an 18% rise can be many extra people or a fraction of one." },
  { to: "/simulate/many-tests", real: "Why testing many things finds false links", cozy: "Test twenty things, one will fool you",
    line: "Check a do-nothing food against twenty outcomes, then switch on a stricter bar and watch the false findings go." },
];

export default function SimIndex() {
  return (
    <div className="rl-page ss-page">
      <TopBar />
      <main className="ss-main">
        <PageHead keepLede icon="spark"
          kicker={{ real: "How evidence works", cozy: "Chance, up close" }}
          title={{ real: "Study simulations", cozy: "Play with pretend studies" }}
          lede={{
            real: "Small, seeded simulations with made-up numbers, each beside a real case, to show how studies can mislead.",
            cozy: "Tiny pretend worlds with made-up numbers, each next to a real story, to show how studies can trick you.",
          }} />
        <ul className="si-list">
          {SIMS.map((s) => (
            <li key={s.to} className="ss-card si-item">
              <Link to={s.to} className="si-link"><W real={s.real} cozy={s.cozy} /></Link>
              <p className="ss-small">{s.line}</p>
            </li>
          ))}
        </ul>
      </main>
    </div>
  );
}
