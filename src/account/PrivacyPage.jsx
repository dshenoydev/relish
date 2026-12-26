// /privacy: plain-language privacy notice for Relish accounts. DRAFT until the owner fills the marked blanks and has it
// read: it describes what the code in src/account and functions/ really does; it makes no claim of legal compliance.
// Keep it in step with src/account/specs.js (what is saved), merge.js (what never leaves the device),
// firebase/firestore.rules (who can read what) and functions/_lib/auth.js (the bot check on our own server).
// Blanks are written [LIKE THIS] and listed in SWITCH-ON.md; the page must not go live with any left.
import { Link } from "react-router-dom";
import TopBar from "../ui/TopBar.jsx";
import { PageHead } from "../ui/Fold.jsx";
import SiteFooter from "../ui/SiteFooter.jsx";
import { W } from "../ui/world.jsx";
import { EMAIL_LINK_ON } from "./config.js";
import "./account.css";

const Blank = ({ children }) => <b className="ac-blank">[{children}]</b>;

export default function PrivacyPage() {
  return (
    <div className="rl-page ac-page">
      <TopBar />
      <main className="rl-narrow ac-main">
        <PageHead icon="info" kicker={{ real: "Privacy", cozy: "Your data" }}
          title={{ real: "Privacy at Relish", cozy: "What we keep, and why" }}
          lede={{ real: "What an account stores, why, where, and how to take it back.", cozy: "The short, honest version of what an account keeps and how you take it back." }} />
        <p className="ac-draft" role="note">DRAFT: the parts in [brackets] are still to be filled in and checked before accounts
          open. This page is not legal advice and makes no claim of compliance with any law.</p>

        <div className="ac-prose">
          <h2>The short version</h2>
          <ul>
            <li>You never need an account. Everything on Relish works without one.</li>
            <li>An account only lets your progress follow you to another device.</li>
            <li>Some things never leave your device, even with an account: which sensitive articles you read, your weight,
              height and calendar, and your first-visit answers.</li>
            <li>One button deletes everything, and you can ask by email if you can't sign in.</li>
            <li>No ads, no selling, no trackers.</li>
          </ul>

          <h2>Without an account</h2>
          <p>Everything you do on Relish (your look, reading progress, plate plan, stickers, Future You character) is saved
            only in this browser's storage. We do not see it. Clearing your browser data deletes it.</p>

          <h2>Who can have an account</h2>
          <p>People aged 13 and older. You tick a box to say so before an account is made; without it, no account is
            created. If you believe a child under 13 has an account, <a href="#delete">tell us</a> and we will delete it.</p>

          <h2>How you sign in</h2>
          <p>With your Google account. Google tells us your email address and a Google account number; we never see your
            Google password. There is no Relish password.
            {EMAIL_LINK_ON ? " You can also sign in with a one-time link sent to your email." : ""}</p>

          <h2>What an account stores</h2>
          <ul>
            <li><b>Your sign-in:</b> your email address and the Google account number.</li>
            <li><b>A profile:</b> that you said you are 13 or older, when you agreed to save progress and which version of
              the wording you agreed to, and your chosen look.</li>
            <li><b>Your progress:</b> the same things this browser already keeps: settings (look, sound, calm-screen
              settings), articles you read and the parts you finished, your insights basket, your plate plan, saved
              plates and meal plan, arcade stickers and garden, your /certified checklists and notes, your Future You
              character, the body simulator, and the guide's switches, points and certificates.</li>
          </ul>

          <h2 id="never">What never leaves your device</h2>
          <ul>
            <li><b>Sensitive reading.</b> Which articles you read about eating disorders, body image, weight, mental health
              or crisis help, and anything that would name them (parts read, insights, glossary terms). Points you earn
              from them are saved only as a plain number with nothing attached, so your total stays right on your other
              devices.</li>
            <li><b>Body numbers and calendar.</b> Future You height, weight and calendar busy times. The weight and height in
              your plate plan stay too, unless you tick the separate "Also save my plate body numbers" box on <Link to="/account">your
              account page</Link>; untick it and the next save removes them.</li>
            <li><b>Your first-visit answers</b> about why you came to Relish.</li>
            <li><b>The atlas experiment tracker</b>, and anything you type into Ask Relish or the article finder.</li>
          </ul>
          <p>Relish has no calorie log and no food diary, so there is none to store. Meal photos are not part of accounts.</p>

          <h2>Active mode</h2>
          <p>Signed out, <Link to="/active">active mode</Link> lives only in this browser. Signed in, it is kept on Relish's
            own server (a Cloudflare D1 database), not in Firebase, so your calendar and your own AI agents can see it: your
            answers about your days, the missions you ticked or skipped, and a snapshot of your plate plan (meal names, dates
            and the shopping list) for your calendar link and agents. Agent keys are stored only as a scrambled fingerprint
            (a hash), never the key itself, and you can revoke any of them. Crews show only made-up names. The community jar
            is an anonymous weekly count with nothing that points back to you.</p>

          <h2>The bot check</h2>
          <p>To stop automated programs from filling our database, a signed-in browser proves it is a real browser before
            saving. We use Google's reCAPTCHA Enterprise through Firebase App Check. It runs <b>only</b> when you sign in
            or when a signed-in browser saves progress; it is never loaded for people who are not signed in. It is
            invisible: no puzzles. To do its job, Google's script looks at signals from your browser and device and
            sends them to Google, under <a href="https://policies.google.com/privacy" rel="noopener noreferrer" target="_blank">Google's
            Privacy Policy</a> and <a href="https://policies.google.com/terms" rel="noopener noreferrer" target="_blank">Terms</a>.
            Deleting your account never needs the bot check.</p>

          <h2>Why</h2>
          <p>Only so you can pick up where you left off on another device. We do not use it for advertising, profiling or
            anything else.</p>

          <h2>Where, and who can read it</h2>
          <p>Your sign-in and progress are in Google Firebase (Authentication and Cloud Firestore), in a project owned by
            Relish, stored in this region: <Blank>REGION, chosen when the database is created</Blank>. Active mode is on
            Cloudflare. Our database rules let each signed-in person read and write only their own records; nobody can list
            other people's accounts from a browser. People who run Relish can see the database in Firebase's own console;
            they look only to answer a request from you or to fix a fault.</p>

          <h2>What we never do</h2>
          <ul>
            <li>We do not sell or rent your data, and we do not share it for advertising.</li>
            <li>Relish has no ads and no ad trackers. The bot check above is the only third-party script accounts add.</li>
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
            delete your account. <Blank>LEGAL READING: to be reviewed before launch</Blank></p>

          <h2>Download your data</h2>
          <p>On <Link to="/account">your account page</Link>, "Download my data" gives you a file with everything stored for
            your account, including active mode. You never have to download before deleting; it is offered, not required.</p>

          <h2 id="delete">Delete your account</h2>
          <p><b>If you can sign in:</b> on <Link to="/account">your account page</Link>, open "Delete my account". One button
            deletes, in order, your active mode data on our server, every document saved to your account, and your sign-in.
            After each part the page checks that nothing is left and shows you the result. If one part fails, it says which
            and you can try again; nothing is left half-done without you knowing. The copy in your own browser stays until
            you clear it.</p>
          <p><b>If you can't sign in</b> (for example, you lost the Google account): email <Blank>CONTACT EMAIL</Blank> from
            the address you signed up with, with the subject "Delete my Relish account". If you can't use that address,
            tell us what you can and we will work out with you how to confirm it is your account. We delete everything
            listed above and reply to confirm, within <Blank>NUMBER</Blank> days.</p>
          <p>Deleting removes your data from our live database at once. <Blank>BACKUPS: confirm that no Firestore backups or
            point-in-time recovery are switched on, or say how long they keep data</Blank></p>

          <h2>Contact</h2>
          <p><Blank>CONTACT EMAIL</Blank></p>

          <p className="ac-quiet"><W real="Last updated: draft, 2026-12-26." cozy="Last updated: draft, 2026-12-26." /></p>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
