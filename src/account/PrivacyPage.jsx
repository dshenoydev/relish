// /privacy: plain-language privacy notice for Relish accounts. DRAFT: Diya must review (and ideally have a lawyer
// read) before accounts launch. It describes what the code in src/account does; it makes no claim of legal compliance.
// Keep it in step with src/account/sync.js (what syncs, what stays on the device) and firebase/firestore.rules.
// The lead adds the route: <Route path="/privacy" element={L(<PrivacyPage />)} /> (lazy, like AccountPage).
import { Link } from "react-router-dom";
import TopBar from "../ui/TopBar.jsx";
import { PageHead } from "../ui/Fold.jsx";
import SiteFooter from "../ui/SiteFooter.jsx";
import { W } from "../ui/world.jsx";
import "./account.css";

export default function PrivacyPage() {
  return (
    <div className="rl-page ac-page">
      <TopBar />
      <main className="rl-narrow ac-main">
        <PageHead icon="info" kicker={{ real: "Privacy", cozy: "Your data" }}
          title={{ real: "Privacy at Relish", cozy: "What we keep, and why" }}
          lede={{ real: "What an account stores, why, where, and how to take it back.", cozy: "The short, honest version of what an account keeps and how you take it back." }} />
        <p className="ac-draft" role="note">DRAFT — Diya must review before launch. This page is not legal advice and makes no claim of
          compliance with any law.</p>

        <div className="ac-prose">
          <h2>Without an account</h2>
          <p>Everything you do on Relish (your look, reading voice, plate plan, arcade stickers, Future You character) is saved
            only in this browser's storage. We do not see it. Clearing your browser data deletes it.</p>

          <h2>With an account: what we store</h2>
          <ul>
            <li>Your sign-in: your email address and, if you use Google, the Google account ID. There is no Relish password: Google, or a one-time link sent to your email, signs you in.</li>
            <li>A profile: that you said you are 13 or older, when you agreed to save progress and which version of the wording you agreed to, and your chosen look.</li>
            <li>Your progress: the same small settings this browser already keeps (reading voice and length, plate plan, arcade stickers and garden, Future You character).</li>
          </ul>
          <p><b>Never uploaded:</b> Future You height, weight and calendar busy times (they stay on your device by design); the
            atlas experiment tracker; and the weight and height in your plate plan, unless you separately tick "Also save my
            plate body numbers" on <Link to="/account">your account page</Link>. You can untick it at any time; the next save
            removes them from your account.</p>

          <h2>Active mode</h2>
          <p>Signed out, <Link to="/active">active mode</Link> lives only in this browser. Signed in, it is kept on Relish's
            own server (a Cloudflare D1 database), not in Firebase, so your calendar and your own AI agents can see it: your
            answers about your days, the missions you ticked or skipped, and a snapshot of your plate plan (meal names, dates
            and the shopping list) for your calendar link and agents. Agent keys are stored only as a scrambled fingerprint
            (a hash), never the key itself, and you can revoke any of them. Crews show only made-up names. The community jar
            is an anonymous weekly count with nothing that points back to you. "Download my data" includes all of it, and
            deleting your account deletes it.</p>

          <h2>Why</h2>
          <p>Only so you can pick up where you left off on another device. We do not use it for advertising, profiling or
            anything else.</p>

          <h2>Where</h2>
          <p>In Google Firebase (Authentication and Cloud Firestore), in a project owned by Relish, in the storage region
            Diya chose: <b>[REGION — Diya to fill in]</b>. Our access rules let each signed-in person read and write only their
            own records.</p>

          <h2>What we never do</h2>
          <ul>
            <li>We do not sell or rent your data, and we do not share it for advertising.</li>
            <li>Relish has no ads and no ad trackers.</li>
            <li>We do not put your email or progress in web addresses.</li>
          </ul>

          <h2>Store links</h2>
          <p>Some store links on shopping lists are affiliate links: if you buy through them, Relish may earn a commission.
            Each one is labelled right next to the links. No personal data is sent to stores, except the food names and amounts
            in a list you choose to send to Instacart.</p>

          <h2>Health-related information and your consent</h2>
          <p>Nutrition progress (for example, a plate plan) may count as consumer health data under some laws, such as
            Washington's My Health My Data Act. That is why saving it is a separate choice you make with its own box, and why
            body numbers need a second, separate box. You can withdraw either choice at any time: untick it, sign out, or
            delete your account.</p>

          <h2>Download or delete</h2>
          <p>On <Link to="/account">your account page</Link>, "Download my data" gives you a file with everything stored for
            your account. "Delete my account" removes your profile, all saved progress and your sign-in. Your browser keeps its
            own copy until you clear it.</p>

          <h2>Age</h2>
          <p>Accounts are for people 13 and older. If you believe a child under 13 has made an account, contact us and we will
            delete it.</p>

          <h2>Contact</h2>
          <p>hello@relish.org.uk <b>[Diya to confirm this mailbox exists and is read]</b></p>

          <p className="ac-quiet"><W real="Last updated: draft, 2026-11-02." cozy="Last updated: draft, 2026-11-02." /></p>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
