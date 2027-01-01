// /how-we-grade: what the evidence badges on Relish mean, and how a claim gets one (Amit's ask A086, 2026-09-23:
// "three-signal evidence rating and /how-we-grade page"). It describes what the site does today: the four badge levels
// are the `evidence` vocabulary of research/atlas/PROTOCOL.md (strong | moderate | weak | none), shown by
// src/atlas/ui.jsx, src/nutrients/NutrientPage.jsx and src/plate/PlatePage.jsx, and the atlas verdict
// (supported | mixed | unsupported). Background research: research/02-nutrition-science-data/raw/evidence-grading-systems.md.
// The two method sources below were opened and read on 2027-01-01. Keep the labels in step with those files.
import { Link } from "react-router-dom";
import TopBar from "../ui/TopBar.jsx";
import { PageHead, Fold } from "../ui/Fold.jsx";
import SiteFooter from "../ui/SiteFooter.jsx";
import { W } from "../ui/world.jsx";
import "./how-we-grade.css";

const LEVELS = [
  ["strong", "Strong evidence", "Lots of good studies",
    "Several good studies, or a careful review of them, point the same way for the thing the card names, in people."],
  ["moderate", "Moderate evidence", "Some good studies",
    "Good studies exist and mostly agree, but there are fewer of them, they are smaller or shorter, or they studied people unlike you."],
  ["weak", "Weak evidence", "Early hints only",
    "Small or early studies, studies in animals or cells, or results that disagree. Worth knowing, not worth betting on."],
  ["none", "No good evidence", "Not backed by good studies",
    "We looked and found no good study on this question. That is not the same as proof that it does nothing."],
];

export default function HowWeGrade() {
  return (
    <div className="rl-page hg-page">
      <TopBar />
      <main className="rl-narrow hg-main">
        <PageHead keepLede icon="info"
          title={{ real: "How we grade evidence", cozy: "How sure are we?" }}
          lede={{ real: "Claims in the atlas and on the nutrient and plate pages carry a badge that says how sure the research is. Here is what each badge means, and what it does not.",
            cozy: "Those little badges say how sure the studies are. Here is how to read them." }} />

        <section className="hg-prose" aria-labelledby="hg-three">
          <h2 id="hg-three">Three questions for any claim</h2>
          <p>A good answer to "does this food help?" keeps three questions apart, because mixing them up is how headlines
            go wrong:</p>
          <ol className="hg-three">
            <li><b>How sure are we?</b> Is there enough good research to trust the answer? This is the badge.</li>
            <li><b>How big is it?</b> A result can be certain and still tiny. Where a study gives a size, the card says it
              in plain words and numbers, with the group that was studied.</li>
            <li><b>What do we make of it?</b> Our call, after weighing the first two. In the atlas this shows as
              Supported, Mixed or Not supported.</li>
          </ol>
          <p>Where a card shows a badge, it answers the first question. The second and third appear in the card's words where
            the sources give us enough to say them; we do not fill them in when they don't.</p>
        </section>

        <section className="hg-prose" aria-labelledby="hg-levels">
          <h2 id="hg-levels">The four badges</h2>
          <ul className="hg-levels">
            {LEVELS.map(([id, real, cozy, means]) => (
              <li key={id} className={`hg-level hg-${id}`}>
                <span className={`hg-badge hg-b-${id}`}><W real={real} cozy={cozy} /></span>
                <p>{means}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="hg-prose" aria-labelledby="hg-how">
          <h2 id="hg-how">How a claim gets its badge</h2>
          <Fold level={3} icon="book" title="What we ask of the studies" preview="Kind of study, how many agree, and whether they fit the claim.">
            <ul>
              <li><b>What kind of study?</b> Trials that assign people at random to eat one way or another tell us more
                about cause than studies that only watch what people already eat.</li>
              <li><b>Do they agree?</b> One surprising study is a lead, not an answer.</li>
              <li><b>Do they fit the claim?</b> Same kind of people, a realistic amount of food, and the outcome the card
                names, not a stand-in for it.</li>
              <li><b>Are they big and precise enough?</b> A result that could easily be zero is not a strong result.</li>
              <li><b>Who paid, and what went missing?</b> Studies that found nothing are published less often, and funding
                can tilt conclusions.</li>
            </ul>
            <p>Most of these are what the GRADE method, used by Cochrane, checks before it lowers its certainty in a body
              of evidence; asking who paid is our own addition (<a href="https://www.cochrane.org/authors/handbooks-and-manuals/handbook/current/chapter-14"
              target="_blank" rel="noopener noreferrer">Cochrane Handbook, chapter 14</a>).</p>
          </Fold>
          <Fold level={3} icon="leaf" title="Why food studies are hard" preview="Most diet research watches people instead of testing them.">
            <p>Few people can be asked to eat one way for twenty years, so much of nutrition rests on studies that watch
              what people already eat. People who eat more vegetables also tend to move more and smoke less, and no
              statistics remove that fully. So a result from watching alone rarely earns our top badge on its own.
              GRADE starts such evidence lower than randomised trials for the same reason
              (<a href="https://www.cochrane.org/authors/handbooks-and-manuals/handbook/current/chapter-14"
              target="_blank" rel="noopener noreferrer">Cochrane Handbook, 14.2.1</a>).</p>
          </Fold>
          <Fold level={3} icon="spark" title={'"We don\'t know" is an answer'} preview="No good evidence is said out loud, not hidden.">
            <p>When the research has not been done, we say so with the "No good evidence" badge instead of leaving a gap
              or guessing. The US Preventive Services Task Force does the same with its "I" grade, which means the
              evidence is not enough to weigh benefits against harms
              (<a href="https://uspstf.ahrq.gov/uspstf/about-uspstf/methods-and-processes/grade-definitions"
              target="_blank" rel="noopener noreferrer">USPSTF grade definitions</a>).</p>
          </Fold>
        </section>

        <section className="hg-prose" aria-labelledby="hg-not">
          <h2 id="hg-not">What a badge does not mean</h2>
          <ul>
            <li>A strong badge is not a promise for you. Studies report what happens across groups of people.</li>
            <li>A weak badge does not mean false. It means not yet shown well.</li>
            <li>The badge is for the claim on the card, not for a whole food or a whole diet.</li>
            <li>No badge replaces advice from your own doctor, above all with a health condition, pregnancy or medicines.</li>
          </ul>
        </section>

        <section className="hg-prose" aria-labelledby="hg-change">
          <h2 id="hg-change">Checking and changing a grade</h2>
          <p>Every source is opened and read before it is cited, and we run second readings in which someone who did not
            write a card checks its claims against the sources. A grade changes when a newer or better study or review appears, or when a
            check finds we read a source wrongly. Sources appear beside each claim so you can check them yourself; the{" "}
            <Link to="/glossary">glossary</Link> explains the study words.</p>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
