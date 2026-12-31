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
        <PageHead keepLede icon="info"
          title={{ real: "Privacy at Relish", cozy: "What we keep, and why" }} />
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
            <li><b>Your sign-in:</b> your email address, the Google account number, and the name and profile picture link your
              Google account shares (Firebase keeps these with every Google sign-in), plus when you signed up and last signed in.</li>
            <li><b>A profile:</b> that you said you are 13 or older, when you agreed to save progress and which version of
              the wording you agreed to, and your chosen look.</li>
            <li><b>Your progress:</b> the same things this browser already keeps: settings (look, sound, calm-screen
              settings), articles you read and the parts you finished, your insights basket, your plate plan, saved
              plates and meal plan, arcade stickers and garden, your /certified checklists and notes, your Future You
              character, the body simulator, and the guide's switches, points and certificates.</li>
          </ul>

          <h2 id="never">What never leaves your device</h2>
          <p>Even with an account, these stay in this browser only:</p>
          <ul>
            <li><b>Sensitive reading.</b> Which articles you read about eating disorders, body image, weight, mental health
              or crisis help, and anything that would name them (parts read, insights, glossary terms). Points you earn
              from them are saved only as a plain number with nothing attached, so your total stays right on your other
              devices.</li>
            <li><b>Body numbers, calendar and your note.</b> Future You height, weight, calendar busy times and the free-text
              note you write there. The weight and height in
              your plate plan stay too, and so does its goal (for example "lean out"), unless you tick the separate "Also save my plate body numbers" box on <Link to="/account">your
              account page</Link>; untick it and the next save removes them.</li>
            <li><b>Your first-visit answers</b> about why you came to Relish.</li>
            <li><b>The atlas experiment tracker</b>, and anything you type into Ask Relish or the article finder.</li>
          </ul>
          <p>Relish has no calorie log and no food diary, so there is none to store. Meal photos are not part of accounts.</p>
          <p><Link to="/plate/scan">Scan your plate</Link> reads your photo on your device; the photo is not sent or stored. The first time, your
            browser fetches the picture model from Hugging Face, a model library, which sees the usual request details (such as
            your internet address), never your photo.</p>

          <h2>Active mode</h2>
          <p>Signed out, <Link to="/active">active mode</Link> lives only in this browser. Signed in, it is kept on Relish's
            own server (a Cloudflare database), not in Firebase, so your calendar and your own AI agents can see it.</p>
          <ul>
            <li><b>Stored:</b> your answers about your days, the missions you ticked or skipped, and a snapshot of your plate
              plan (meal names, dates, shopping list) for your calendar link and agents.</li>
            <li><b>Agent keys</b> are kept only as a scrambled fingerprint (a hash), never the key itself. You can revoke any.</li>
            <li><b>Crews</b> show only made-up names. The community jar is an anonymous weekly count.</li>
          </ul>

          <h2>The bot check</h2>
          <p>To stop automated programs from filling our database, a signed-in browser proves it is a real browser before
            saving. It is invisible: no puzzles.</p>
          <ul>
            <li><b>What:</b> Google's reCAPTCHA Enterprise, through Firebase App Check.</li>
            <li><b>When:</b> from the moment you sign in, on the pages you visit while signed in. Never for people who are
              not signed in.</li>
            <li><b>What Google sees:</b> its script reads signals from your browser and device and sends them to Google,
              under <a href="https://policies.google.com/privacy" rel="noopener noreferrer" target="_blank">Google's Privacy
              Policy</a> and <a href="https://policies.google.com/terms" rel="noopener noreferrer" target="_blank">Terms</a>.</li>
            <li>Deleting your active mode data from our own server never needs it. Once the check is fully switched on,
              Firebase asks for it when your browser reads, saves or deletes your progress; if your browser blocks Google's
              script, <a href="#delete">ask us by email</a> and we delete it for you.</li>
          </ul>

          <h2>Why</h2>
          <p>Only so you can pick up where you left off on another device. We do not use it for advertising, profiling or
            anything else.</p>

          <h2>Where, and who can read it</h2>
          <ul>
            <li><b>Sign-in and progress:</b> Google Firebase (Authentication and Cloud Firestore), in a project owned by
              Relish, stored in this region: <Blank>REGION, chosen when the database is created</Blank>.</li>
            <li><b>Active mode:</b> Cloudflare.</li>
            <li><b>Who can read it:</b> our database rules let each signed-in person read and write only their own records;
              nobody can list other people's accounts from a browser. People who run Relish can see the database in
              Firebase's own console, and look only to answer your request or fix a fault.</li>
          </ul>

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
          <h3>If you can sign in</h3>
          <p>On <Link to="/account">your account page</Link>, open "Delete my account". One button deletes, in this order:</p>
          <ol>
            <li>your active mode data on our server,</li>
            <li>every document saved to your account,</li>
            <li>your sign-in.</li>
          </ol>
          <p>Before starting, the page stops your other saves on this device. After each part it checks that nothing is
            left and shows the result. If one part fails, it says which,
            and you can try again. The copy in your own browser stays until you clear it.</p>
          <h3>If you can't sign in</h3>
          <p>For example, you lost the Google account. Email <Blank>CONTACT EMAIL</Blank> from
            the address you signed up with, subject "Delete my Relish account". We delete everything listed above and reply
            to confirm, within <Blank>NUMBER</Blank> days.</p>
          <p>Can't use that address? Tell us what you can, and we will work out with you how to confirm it is your
            account.</p>
          <h3>Afterwards</h3>
          <p>Deleting removes your data from our live databases at once. For two hours afterwards our server keeps one
            note, the deleted account's random id and the time, so that a browser tab still open somewhere cannot save new
            data to it; then the note is removed too. <Blank>BACKUPS: confirm that no Firestore backups
            or point-in-time recovery are switched on, or say how long they keep data</Blank></p>

          <h2>Contact</h2>
          <p><Blank>CONTACT EMAIL</Blank></p>

          <p className="ac-quiet"><W real="Last updated: draft, 2026-12-26." cozy="Last updated: draft, 2026-12-26." /></p>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
