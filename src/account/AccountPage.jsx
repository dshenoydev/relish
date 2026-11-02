// /account (docs/accounts.md). With VITE_ACCOUNTS unset this is all that ships: a "coming soon" page, no Firebase.
// The check is written inline on import.meta.env (not imported) so the build folds it to a constant and drops the
// live page, the sync code and the Firebase chunk entirely. With the flag on, AccountsLive.jsx loads lazily and it
// fetches the SDK. The SDK never enters the main or article bundles either way.
import { lazy, Suspense } from "react";
import TopBar from "../ui/TopBar.jsx";
import { PageHead } from "../ui/Fold.jsx";
import SiteFooter from "../ui/SiteFooter.jsx";
import { ACCOUNTS_ON } from "./config.js";
import "./account.css";

const Live = import.meta.env.VITE_ACCOUNTS === "1" ? lazy(() => import("./AccountsLive.jsx")) : null;

function Shell({ title, lede }) {
  return (
    <div className="rl-page ac-page">
      <TopBar />
      <main className="rl-narrow ac-main">
        <PageHead icon="user" kicker={{ real: "Account", cozy: "Your spot" }} title={title} lede={lede} />
      </main>
      <SiteFooter />
    </div>
  );
}

function ComingSoon() {
  return (
    <Shell title={{ real: "Accounts are coming soon", cozy: "Accounts are on their way" }}
      lede={{ real: "Your reading and plate progress is saved in this browser for now.", cozy: "Until then, everything you do here is saved right in this browser." }} />
  );
}

export default function AccountPage() {
  if (!Live || !ACCOUNTS_ON) return <ComingSoon />; // ACCOUNTS_ON also needs all four config values
  return (
    <Suspense fallback={<Shell title={{ real: "Your Relish account", cozy: "Your Relish corner" }} lede={null} />}>
      <Live />
    </Suspense>
  );
}
