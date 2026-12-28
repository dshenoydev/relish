// /account (docs/accounts.md). With VITE_ACCOUNTS unset this is all that ships: a "coming soon" page, no Firebase.
// The check is written inline on import.meta.env (not imported) so the build folds it to a constant and drops the
// live page, the sync code and the Firebase chunk entirely. With the flag on, AccountsLive.jsx loads lazily and it
// fetches the SDK. The SDK never enters the main or article bundles either way.
import { lazy, Suspense, useState } from "react";
import TopBar from "../ui/TopBar.jsx";
import { PageHead } from "../ui/Fold.jsx";
import SiteFooter from "../ui/SiteFooter.jsx";
import { ACCOUNTS_ON, ACCOUNTS_DEMO } from "./config.js";
import "./account.css";

// VITE_ACCOUNTS_DEMO=1 (previews only) shows the live page on a simulated backend with a "Test, not connected" label.
const Live = import.meta.env.VITE_ACCOUNTS === "1" || import.meta.env.VITE_ACCOUNTS_DEMO === "1" ? lazy(() => import("./AccountsLive.jsx")) : null;

function Shell({ title, lede, children }) {
  return (
    <div className="rl-page ac-page">
      <TopBar />
      <main className="rl-narrow ac-main">
        <PageHead keepLede icon="user" kicker={{ real: "Account", cozy: "Your spot" }} title={title} lede={lede} />
        {children}
      </main>
      <SiteFooter />
    </div>
  );
}

// Accounts are off, so everything Relish keeps is in this browser: one button removes it, after a second tap.
function WipeDevice() {
  const [ask, setAsk] = useState(false);
  const [done, setDone] = useState(false);
  const wipe = () => {
    try {
      for (const s of [localStorage, sessionStorage]) {
        for (const k of Object.keys(s)) if (/^(relish|rl-)/.test(k)) s.removeItem(k);
      }
      setDone(true);
      setTimeout(() => window.location.reload(), 1200);
    } catch { /* storage blocked: nothing is stored either */ }
  };
  return (
    <section className="ac-card" aria-label="Delete what this browser has saved">
      {done ? <p role="status">Deleted from this browser.</p> : !ask ? (
        <button type="button" className="rl-btn is-ghost ac-danger" onClick={() => setAsk(true)}>Delete what this browser has saved</button>
      ) : (
        <div className="ac-confirm">
          <p>Saved plates, plans, reading marks, points and settings on this device will be gone. This cannot be undone.</p>
          <div className="ac-row">
            <button type="button" className="rl-btn ac-danger-solid" onClick={wipe}>Yes, delete it</button>
            <button type="button" className="rl-btn is-ghost" onClick={() => setAsk(false)}>Keep it</button>
          </div>
        </div>
      )}
    </section>
  );
}

function ComingSoon() {
  return (
    <Shell title={{ real: "Accounts are coming soon", cozy: "Accounts are on their way" }}
      lede={{ real: "Your reading and plate progress is saved in this browser for now.", cozy: "Until then, everything you do here is saved right in this browser." }}>
      <WipeDevice />
    </Shell>
  );
}

export default function AccountPage() {
  if (!Live || !(ACCOUNTS_ON || ACCOUNTS_DEMO)) return <ComingSoon />; // ACCOUNTS_ON also needs all four config values
  return (
    <Suspense fallback={<Shell title={{ real: "Your Relish account", cozy: "Your Relish corner" }} lede={null} />}>
      <Live />
    </Suspense>
  );
}
