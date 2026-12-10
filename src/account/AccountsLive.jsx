// /account when accounts are on (loaded by AccountPage.jsx only if VITE_ACCOUNTS=1; docs/accounts.md): sign in with
// Google or an email link, then see what is saved, download it, delete it. The SDK chunk (firebase.js) is fetched
// here by dynamic import only.
// The 13+ box and the consent line are required: firestore.rules refuses a profile without ageOk and consentAt.
// Both worlds: words through <W>/w(), styles through tokens (account.css). At most 6 entities in the first viewport.
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import TopBar from "../ui/TopBar.jsx";
import { PageHead, Fold } from "../ui/Fold.jsx";
import SiteFooter from "../ui/SiteFooter.jsx";
import { W, w, useWorld, useWords } from "../ui/world.jsx";
import { BODY_OK, MARK, META, PENDING, lsGet, lsSet, lsDel } from "./config.js";
import "./account.css";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DAY = 24 * 60 * 60 * 1000;
const readPending = () => {
  try {
    const p = JSON.parse(lsGet(PENDING) || "null");
    return p && Date.now() - (p.at || 0) < DAY ? p : null;
  } catch { return null; }
};
const savePending = (p) => lsSet(PENDING, JSON.stringify({ ...readPending(), ...p, at: Date.now() }));
const RECENT = 4 * 60 * 1000; // Firebase asks for a sign-in within the last 5 minutes before deleting an account

const ERR = {
  "auth/popup-closed-by-user": { real: "The Google window was closed before signing in.", cozy: "The Google window closed before we got you in. Try again?" },
  "auth/cancelled-popup-request": null,
  "auth/invalid-email": { real: "That email address doesn't look right.", cozy: "Hmm, that email doesn't look quite right." },
  "auth/invalid-action-code": { real: "That sign-in link has expired or was already used. Ask for a new one.", cozy: "That link has expired or was already used. Let's send a fresh one." },
  "auth/expired-action-code": { real: "That sign-in link has expired. Ask for a new one.", cozy: "That link has expired. Let's send a fresh one." },
  "auth/network-request-failed": { real: "No connection. Your progress is still saved on this device.", cozy: "No internet right now. Everything is still safe on this device." },
  "auth/too-many-requests": { real: "Too many tries. Wait a few minutes and try again.", cozy: "Too many tries. Take a breather and try again in a few minutes." },
  "auth/unauthorized-domain": { real: "Sign-in isn't enabled for this web address yet.", cozy: "Sign-in isn't switched on for this address yet." },
  "active/delete": { real: "Couldn't reach Relish's server to delete your active mode data, so nothing was deleted. Please try again.", cozy: "Couldn't reach Relish's server to clear your active mode stuff, so nothing was deleted yet. Try again?" },
  "permission-denied": { real: "The account couldn't be saved. Please try again.", cozy: "That didn't save. Please try again." },
};
const errText = (e) => {
  const code = e?.code || "";
  if (code in ERR) return ERR[code];
  return { real: "Something went wrong. Please try again.", cozy: "Something went wrong. Mind trying again?" };
};

// Active mode keeps its data on Relish's own server (Cloudflare D1 via /api/active/*), not in Firestore. 503 = that
// server isn't set up yet; a non-JSON answer = the endpoint isn't deployed. Both mean "nothing stored there".
async function activeMe(user, method) {
  let token;
  try { token = await user.getIdToken(); } catch { return { skip: true }; }
  let res;
  try { res = await fetch("/api/active/me", { method, headers: { Authorization: `Bearer ${token}` } }); }
  catch { return { offline: true }; }
  if ([404, 405, 503].includes(res.status)) return { skip: true };
  let data = null;
  try { data = await res.json(); } catch { return { skip: true }; }
  return res.ok ? { data } : { error: res.status };
}

export default function Accounts() {
  const words = useWords();
  const [world] = useWorld();
  const [api, setApi] = useState(null);       // { fbm: firebase.js, sync: sync.js } once loaded
  const [user, setUser] = useState(undefined); // undefined = still checking
  const [profile, setProfile] = useState(undefined);
  const [mode, setMode] = useState("start");   // start | email | sent | needEmail | setup
  const [email, setEmail] = useState("");
  const [ageOk, setAgeOk] = useState(false);
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(null);
  const [note, setNote] = useState(null);
  const [status, setStatus] = useState({ state: "off" });
  const [bodyOk, setBodyOk] = useState(() => lsGet(BODY_OK) === "1");
  const [confirmDel, setConfirmDel] = useState(false);
  const [delReady, setDelReady] = useState(false); // re-signed in for deletion via a fresh email link
  const started = useRef(false);

  useEffect(() => {
    const prev = document.title; document.title = "Your account · Relish";
    return () => { document.title = prev; };
  }, []);

  // load the SDK (this page only), finish any email link or redirect, then watch the session
  useEffect(() => {
    let off = () => {}, alive = true;
    Promise.all([import("./firebase.js"), import("./sync.js")]).then(async ([fbm, sync]) => {
      if (!alive) return;
      fbm.fb();
      setApi({ fbm, sync });
      off = sync.subscribe(setStatus);
      setStatus(sync.getStatus());
      if (fbm.isLink(location.href)) {
        const p = readPending();
        if (p?.email) await finishLinkWith(fbm, p.email);
        else setMode("needEmail");
      }
      fbm.finishRedirect().catch((e) => { if (alive) setErr(errText(e)); });
      const offUser = fbm.onUser((u) => { if (alive) setUser(u || null); });
      const prevOff = off; off = () => { prevOff(); offUser(); };
    }).catch(() => { if (alive) setErr({ real: "Couldn't load sign-in. Check your connection.", cozy: "Sign-in didn't load. Is the internet on?" }); });
    return () => { alive = false; off(); };
  }, []);

  async function finishLinkWith(fbm, addr) {
    setBusy(true);
    try {
      await fbm.finishLink(addr, location.href);
      history.replaceState(null, "", "/account"); // drop Firebase's one-time code from the address bar
      const p = readPending();
      if (p?.del) {
        setDelReady(true);
        setNote({ real: "Confirmed. Open \"Delete my account\" below to finish.", cozy: "You're confirmed! Open \"Delete my account\" below to finish." });
      }
      setMode("start");
    } catch (e) { setErr(errText(e)); setMode("needEmail"); }
    finally { setBusy(false); }
  }

  // signed in: make sure the profile exists (needs the 13+ box and consent), then sync
  useEffect(() => {
    if (!api || !user) { if (user === null) { setProfile(undefined); started.current = false; } return; }
    let alive = true;
    (async () => {
      try {
        let p = await api.fbm.getProfile(user.uid);
        const pend = readPending();
        if (!p && pend?.ageOk && pend?.consent) {
          await api.fbm.createProfile(user.uid, { world });
          p = await api.fbm.getProfile(user.uid);
        }
        if (!alive) return;
        setProfile(p);
        if (!p) { setMode("setup"); return; }
        if (pend && !pend.del) lsDel(PENDING);
        lsSet(MARK, "1");
        if (!started.current) { started.current = true; api.sync.start(user); }
      } catch (e) { if (alive) setErr(errText(e)); }
    })();
    return () => { alive = false; };
  }, [api, user]); // eslint-disable-line react-hooks/exhaustive-deps

  const gateOk = ageOk && consent;
  const run = async (fn) => { setErr(null); setNote(null); setBusy(true); try { await fn(); } catch (e) { const t = errText(e); if (t) setErr(t); } finally { setBusy(false); } };

  // must start the popup straight from the tap (iOS Safari blocks popups opened after an await)
  const google = () => {
    if (!api || !gateOk) return;
    savePending({ ageOk, consent });
    run(() => api.fbm.signInGoogle());
  };
  const sendLink = () => run(async () => {
    const addr = email.trim();
    if (!EMAIL_RE.test(addr)) { setErr(ERR["auth/invalid-email"]); return; }
    savePending({ email: addr, ageOk, consent });
    await api.fbm.sendLink(addr);
    setMode("sent");
  });
  const finishSetup = () => run(async () => {
    await api.fbm.createProfile(user.uid, { world });
    const p = await api.fbm.getProfile(user.uid);
    setProfile(p); setMode("start");
    lsSet(MARK, "1");
    if (!started.current) { started.current = true; api.sync.start(user); }
  });
  const signOut = () => run(async () => {
    api.sync.stop();
    lsDel(MARK);
    await api.fbm.signOut();
    started.current = false;
    setMode("start");
    setNote({ real: "Signed out. Your progress stays on this device.", cozy: "Signed out! Everything you did is still on this device." });
  });
  const download = () => run(async () => {
    await api.sync.syncNow();
    const data = await api.fbm.exportAll(user);
    const act = await activeMe(user, "GET");
    if (act.data) data.activeMode = act.data;
    const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }));
    const a = document.createElement("a");
    a.href = url; a.download = "relish-my-data.json";
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  });
  const toggleBody = (on) => { setBodyOk(on); if (on) lsSet(BODY_OK, "1"); else lsDel(BODY_OK); };

  // Delete: re-sign-in first if the last one is older than Firebase allows, then Firestore docs, then the sign-in.
  const del = () => run(async () => {
    const fbm = api.fbm;
    const fresh = Date.now() - new Date(user.metadata?.lastSignInTime || 0).getTime() < RECENT;
    if (!fresh && !delReady) {
      if (fbm.providerOf(user) === "google.com") await fbm.reauthGoogle(user);
      else {
        savePending({ email: user.email, del: true });
        await fbm.sendLink(user.email);
        setNote({ real: "To confirm it's you, we emailed you a link. Open it on this device to finish deleting.", cozy: "Quick check that it's really you: we emailed a link. Open it on this device to finish." });
        return;
      }
    }
    // active mode's server data first (missions, crews, agent keys, calendar link); skipped when that server isn't set up
    const act = await activeMe(user, "DELETE");
    if (act.offline || act.error) throw Object.assign(new Error("active_delete_failed"), { code: "active/delete" });
    api.sync.stop();
    await fbm.deleteData(user.uid);
    try { await fbm.deleteAuthUser(user); }
    catch (e) {
      if (e?.code !== "auth/requires-recent-login" || fbm.providerOf(user) !== "google.com") throw e;
      await fbm.reauthGoogle(user);
      await fbm.deleteAuthUser(user);
    }
    [MARK, PENDING, BODY_OK, META].forEach(lsDel);
    started.current = false;
    setConfirmDel(false); setDelReady(false); setProfile(undefined);
    setNote({ real: "Your account and everything saved to it are deleted. Progress in this browser is untouched.", cozy: "All gone from your account. Whatever's in this browser is still here." });
  });

  const signedIn = !!user && !!profile;
  const head = signedIn
    ? { kicker: { real: "Account", cozy: "Your spot" }, title: { real: "Your Relish account", cozy: "Your Relish corner" },
        lede: { real: `Signed in as ${user.email || "you"}. Your progress saves to your account.`, cozy: `Hi, ${user.email || "you"}! Your progress saves as you go.` } }
    : { kicker: { real: "Account", cozy: "Your spot" }, title: { real: "Save your progress", cozy: "Keep your progress safe" },
        lede: { real: "Sign in to keep your reading and plate on any device.", cozy: "Sign in and pick up right where you left off, on any device." } };

  return (
    <div className="rl-page ac-page">
      <TopBar />
      <main className="rl-narrow ac-main">
        <PageHead icon="user" {...head} />

        {err && <p className="ac-msg is-err" role="alert">{w(err)}</p>}
        {note && <p className="ac-msg" role="status">{w(note)}</p>}

        {(user === undefined || (user && profile === undefined)) && !err &&<p className="ac-quiet" aria-busy="true"><W real="Checking…" cozy="One sec…" /></p>}

        {user === null && mode !== "sent" && (
          <section className="ac-card" aria-label={words({ real: "Sign in", cozy: "Sign in" })}>
            {mode === "needEmail" ? (
              <p className="ac-quiet"><W real="Type the email the link was sent to, to finish signing in."
                cozy="Pop in the email we sent the link to, and you're in." /></p>
            ) : (
              <Gate ageOk={ageOk} setAgeOk={setAgeOk} consent={consent} setConsent={setConsent} />
            )}
            {mode === "needEmail" ? (
              <form className="ac-row" onSubmit={(e) => { e.preventDefault(); if (EMAIL_RE.test(email.trim())) finishLinkWith(api.fbm, email.trim()); else setErr(ERR["auth/invalid-email"]); }}>
                <EmailField email={email} setEmail={setEmail} />
                <button className="rl-btn" type="submit" disabled={busy || !api}><W real="Finish signing in" cozy="Let me in" /></button>
              </form>
            ) : (
              <div className="ac-actions">
                <button className="rl-btn ac-wide" type="button" onClick={google} disabled={!api || !gateOk || busy}>
                  <GoogleMark /><W real="Continue with Google" cozy="Continue with Google" />
                </button>
                {mode === "email" ? (
                  <form className="ac-row" onSubmit={(e) => { e.preventDefault(); if (gateOk) sendLink(); }}>
                    <EmailField email={email} setEmail={setEmail} autoFocus />
                    <button className="rl-btn" type="submit" disabled={!api || !gateOk || busy}><W real="Send link" cozy="Send it" /></button>
                  </form>
                ) : (
                  <button className="rl-btn is-ghost ac-wide" type="button" onClick={() => setMode("email")} disabled={!api}>
                    <W real="Email me a sign-in link" cozy="Email me a magic link" />
                  </button>
                )}
              </div>
            )}
            {!gateOk && mode !== "needEmail" && (
              <p className="ac-hint"><W real="Tick both boxes to continue." cozy="Tick both boxes and you're good to go." /></p>
            )}
          </section>
        )}

        {user === null && mode === "sent" && (
          <section className="ac-card">
            <h2 className="ac-h"><W real="Check your email" cozy="Check your inbox!" /></h2>
            <p><W real="We sent a sign-in link. Open it on this device; it works once and expires soon."
              cozy="A sign-in link is on its way. Open it on this device; it works once, so don't wait too long." /></p>
            <button className="rl-btn is-ghost" type="button" onClick={() => setMode("email")}><W real="Use a different email" cozy="Try another email" /></button>
          </section>
        )}

        {user && profile === null && mode === "setup" && (
          <section className="ac-card">
            <p className="ac-quiet"><W real="One step left before anything is saved." cozy="Almost there! One last step before we save anything." /></p>
            <Gate ageOk={ageOk} setAgeOk={setAgeOk} consent={consent} setConsent={setConsent} />
            <div className="ac-actions">
              <button className="rl-btn ac-wide" type="button" onClick={finishSetup} disabled={!gateOk || busy}><W real="Start saving" cozy="Start saving" /></button>
              <button className="rl-btn is-ghost ac-wide" type="button" onClick={signOut} disabled={busy}><W real="Not now, sign out" cozy="Not now, sign me out" /></button>
            </div>
          </section>
        )}

        {signedIn && (
          <>
            <p className="ac-status" role="status"><SyncLine status={status} /></p>
            <Fold icon="book" title={{ real: "What's saved", cozy: "What we keep for you" }}
              preview={{ real: "Your reading, plate and arcade progress; what stays on this device.", cozy: "Your reading, your plate, your stickers, and what never leaves this device." }}>
              <Saved list={api ? api.sync.savedList() : []} />
              <label className="ac-check">
                <input type="checkbox" checked={bodyOk} onChange={(e) => toggleBody(e.target.checked)} />
                <span><W real="Also save my plate body numbers (weight and height). Off by default; untick to remove them from your account."
                  cozy="Also save the weight and height I typed into the plate. It's off unless you tick it, and unticking removes them." /></span>
              </label>
            </Fold>
            <div className="ac-actions">
              <button className="rl-btn ac-wide" type="button" onClick={download} disabled={busy}><W real="Download my data" cozy="Download my stuff" /></button>
              <button className="rl-btn is-ghost ac-wide" type="button" onClick={signOut} disabled={busy}><W real="Sign out" cozy="Sign out" /></button>
            </div>
            <Fold icon="info" title={{ real: "Delete my account", cozy: "Delete my account" }}
              preview={{ real: "Removes everything saved to your account. This device keeps its own copy.", cozy: "Wipes your account clean. This browser keeps its own copy." }}>
              {!confirmDel ? (
                <button className="rl-btn is-ghost ac-danger" type="button" onClick={() => setConfirmDel(true)} disabled={busy}>
                  <W real="Delete my account" cozy="Delete my account" />
                </button>
              ) : (
                <div className="ac-confirm">
                  <p><W real="This deletes your profile, every saved state and your sign-in. It can't be undone."
                    cozy="This deletes your profile, all your saved progress and your sign-in, for good." /></p>
                  <div className="ac-row">
                    <button className="rl-btn ac-danger-solid" type="button" onClick={del} disabled={busy}><W real="Yes, delete everything" cozy="Yes, delete it all" /></button>
                    <button className="rl-btn is-ghost" type="button" onClick={() => setConfirmDel(false)} disabled={busy}><W real="Keep my account" cozy="Wait, keep it" /></button>
                  </div>
                </div>
              )}
            </Fold>
          </>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}

function Gate({ ageOk, setAgeOk, consent, setConsent }) {
  return (
    <div className="ac-gate">
      <label className="ac-check">
        <input type="checkbox" checked={ageOk} onChange={(e) => setAgeOk(e.target.checked)} required />
        <span><W real="I am 13 or older." cozy="I'm 13 or older." /></span>
      </label>
      <div className="ac-check" data-group="consent">
        <input id="ac-consent" type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} required />
        <label htmlFor="ac-consent">
          <W real="Save my reading and plate progress to my account." cozy="Save my reading and plate progress to my account." />{" "}
          <Link to="/privacy" className="ac-link"><W real="Privacy" cozy="How we keep it safe" /></Link>
        </label>
      </div>
    </div>
  );
}

function EmailField({ email, setEmail, autoFocus }) {
  const words = useWords();
  return (
    <input className="ac-input" type="email" inputMode="email" autoComplete="email" required autoFocus={autoFocus}
      value={email} onChange={(e) => setEmail(e.target.value)}
      placeholder={words({ real: "you@example.com", cozy: "your email" })}
      aria-label={words({ real: "Email address", cozy: "Your email" })} />
  );
}

function SyncLine({ status }) {
  if (status.state === "syncing") return <W real="Saving…" cozy="Saving…" />;
  if (status.state === "error") return <W real="Couldn't reach your account just now; changes stay on this device and save next time." cozy="Couldn't reach your account just now. Don't worry, it'll catch up next time." />;
  if (status.state === "synced") {
    const t = new Date(status.at).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
    return <W real={`Saved to your account at ${t}.`} cozy={`All saved at ${t}.`} />;
  }
  return null;
}

function Saved({ list }) {
  return (
    <div className="ac-saved">
      {list.length ? (
        <ul>{list.map((x) => <li key={x.key}>{w(x.what)}</li>)}</ul>
      ) : (
        <p className="ac-quiet"><W real="Nothing yet. Read an article or build a plate and it saves here." cozy="Nothing yet! Read something or build a plate and it lands here." /></p>
      )}
      <p className="ac-quiet">
        <W real="Active mode (your answers, mission log, crews, agent keys and the plan snapshot your calendar and agents read) is kept on Relish's own server, not here; it is included in the download and deleted with your account."
          cozy="Active mode (your answers, missions, crews, agent keys and the plan your calendar and agents see) lives on Relish's own server instead. It's in your download and goes when you delete your account." />
      </p>
      <p className="ac-quiet">
        <W real="Stays on this device only: Future You height, weight and calendar busy times (by design), the atlas experiment tracker, and your plate weight and height unless you tick the box below."
          cozy="Never leaves this device: your Future You height, weight and calendar (that's on purpose), the atlas experiment tracker, and your plate weight and height unless you tick the box below." />
      </p>
    </div>
  );
}

function GoogleMark() {
  // the four-colour G is Google's sign-in button mark; it sits on a white chip so it reads in both worlds
  return (
    <span className="ac-g" aria-hidden="true">
      <svg width="16" height="16" viewBox="0 0 48 48">
        <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.6 5.4 2.7 13.3l7.9 6.1C12.5 13.6 17.8 9.5 24 9.5z" />
        <path fill="#4285F4" d="M46.1 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.4c-.5 2.9-2.2 5.3-4.6 6.9l7.4 5.7c4.3-4 6.9-9.9 6.9-17.1z" />
        <path fill="#FBBC05" d="M10.6 28.6c-.5-1.4-.8-3-.8-4.6s.3-3.2.8-4.6l-7.9-6.1C1 16.6 0 20.2 0 24s1 7.4 2.7 10.7l7.9-6.1z" />
        <path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.4-5.7c-2.1 1.4-4.8 2.3-8.5 2.3-6.2 0-11.5-4.1-13.4-9.9l-7.9 6.1C6.6 42.6 14.6 48 24 48z" />
      </svg>
    </span>
  );
}
