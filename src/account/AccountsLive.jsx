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
import { BODY_OK, MARK, META, BASE, PENDING, EMAIL_LINK_ON, ACCOUNTS_DEMO, lsGet, lsSet, lsDel } from "./config.js";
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
  "active/left": { real: "Relish's server still shows some active mode data after deleting. Nothing else was touched. Please try again.", cozy: "Our server still had some active mode stuff after deleting. Nothing else was touched. Try again?" },
  "docs/left": { real: "Some saved progress was still there when we checked. Your sign-in is kept so you can try again.", cozy: "Some saved progress was still there when we checked. You're still signed in, so you can try again." },
  "signin/left": { real: "Your saved data is deleted, but your sign-in still answers. Please try again.", cozy: "Your data is gone, but your sign-in is still hanging on. Try again?" },
  "permission-denied": { real: "The account couldn't be saved. Please try again.", cozy: "That didn't save. Please try again." },
};
const errText = (e) => {
  const code = e?.code || "";
  if (code in ERR) return ERR[code];
  return { real: "Something went wrong. Please try again.", cozy: "Something went wrong. Mind trying again?" };
};

// The demo build (VITE_ACCOUNTS_DEMO=1, previews only) swaps in demo.js: same interface, nothing leaves the page.
// Written inline on import.meta.env so the build keeps only one of the two.
const loadBackend = () => (import.meta.env.VITE_ACCOUNTS_DEMO === "1"
  ? import("./demo.js").then((m) => [m.fbm, m.sync])
  : Promise.all([import("./firebase.js"), import("./sync.js")]));

// Active mode keeps its data on Relish's own server (Cloudflare D1 via /api/active/*), not in Firestore. 503 = that
// server isn't set up yet; a non-JSON answer = the endpoint isn't deployed. Both mean "nothing stored there".
async function activeMe(user, method, fbm) {
  if (fbm?.activeMe) return fbm.activeMe(method); // demo
  let token;
  try { token = await user.getIdToken(); } catch { return { offline: true }; }
  let res;
  try { res = await fetch("/api/active/me", { method, headers: { Authorization: `Bearer ${token}` }, cache: "no-store" }); }
  catch { return { offline: true }; }
  let data = null;
  try { data = await res.json(); } catch { data = null; }
  // "nothing stored there" only when it is certain: our server says it isn't set up, or the route isn't deployed (the
  // site answers with its HTML page instead of JSON). A Cloudflare error page or any other failure is a failure.
  if (res.status === 503 && data?.error === "not_configured") return { skip: true };
  if (data == null && (res.ok || res.status === 404 || res.status === 405) && /text\/html/.test(res.headers.get("content-type") || "")) return { skip: true };
  if (data == null) return { error: res.status || 0 };
  return res.ok ? { data } : { error: res.status };
}
/** true when the active-mode export holds nothing for this person (the read-back after deleting). */
const activeEmpty = (d) => !!d && d.user == null && !d.calendar
  && ["tokens", "crews_owned", "crew_memberships", "crew_counts"].every((k) => !Array.isArray(d[k]) || d[k].length === 0);

// The three parts of deleting an account, in the order they must run: the sign-in goes last, because deleting the
// other two needs it. Each part is proven by reading back afterwards.
const PARTS = [
  { id: "active", label: { real: "Active mode data on Relish's server", cozy: "Your active mode stuff on our server" } },
  { id: "docs", label: { real: "Everything saved to your account", cozy: "Everything saved to your account" } },
  { id: "signin", label: { real: "Your sign-in", cozy: "Your sign-in" } },
];
const PART_STATE = {
  todo: { real: "waiting", cozy: "waiting" },
  run: { real: "deleting…", cozy: "deleting…" },
  ok: { real: "deleted, checked: nothing left", cozy: "gone (we checked)" },
  skip: { real: "nothing was stored there", cozy: "nothing was ever there" },
  fail: { real: "not deleted", cozy: "didn't go through" },
};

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
  const [parts, setParts] = useState(null);         // { active, docs, signin } while deleting: todo | run | ok | skip | fail
  const [done, setDone] = useState(false);          // the account is deleted and proven
  const started = useRef(false);

  useEffect(() => {
    const prev = document.title; document.title = "Your account · Relish";
    return () => { document.title = prev; };
  }, []);

  // load the SDK (this page only), finish any email link or redirect, then watch the session
  useEffect(() => {
    let off = () => {}, alive = true;
    loadBackend().then(async ([fbm, sync]) => {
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
    lsDel(MARK); lsDel(BASE); // the merge base belongs to this account: another account on this device starts fresh
    await api.fbm.signOut();
    started.current = false;
    setMode("start");
    setNote({ real: "Signed out. Your progress stays on this device.", cozy: "Signed out! Everything you did is still on this device." });
  });
  const download = () => run(async () => {
    await api.sync.syncNow();
    const data = await api.fbm.exportAll(user);
    const act = await activeMe(user, "GET", api.fbm);
    if (act.data) data.activeMode = act.data;
    const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }));
    const a = document.createElement("a");
    a.href = url; a.download = "relish-my-data.json";
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  });
  const toggleBody = (on) => { setBodyOk(on); if (on) lsSet(BODY_OK, "1"); else lsDel(BODY_OK); };

  // Delete: re-sign-in first if the last one is older than Firebase allows, then the three parts in order, each proven
  // by reading back. A part that fails stops the run and says which; "Try again" resumes from it.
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
    // stop active mode's own background saves first, so a pending one can't re-create what we delete
    if (!fbm.activeMe) { try { await (await import("../active/store.js")).halt(); } catch { /* not loaded: nothing pending */ } }
    // "skip" is never carried over: it is checked again on every run
    const prev = parts || {};
    const st = { active: prev.active === "ok" ? "ok" : "todo", docs: prev.docs === "ok" ? "ok" : "todo", signin: "todo" };
    const show = (id, v) => { st[id] = v; setParts({ ...st }); };
    const fail = (id, code) => { show(id, "fail"); throw Object.assign(new Error(code), { code }); };

    // 1. active mode on our server (missions, crews, agent keys, calendar link), then read it back
    if (st.active !== "ok") {
      show("active", "run");
      const d = await activeMe(user, "DELETE", fbm);
      if (d.skip) show("active", "skip");
      else if (d.offline || d.error) fail("active", "active/delete");
      else {
        const back = await activeMe(user, "GET", fbm);
        if (back.skip || activeEmpty(back.data)) show("active", "ok"); else fail("active", "active/left");
      }
    }
    // 2. every Firestore document, then read each one back
    if (st.docs !== "ok") {
      show("docs", "run");
      await api.sync.halt();
      let left;
      try { left = await fbm.deleteData(user.uid); } catch (e) { fail("docs", e?.code || "docs/delete"); }
      if (left.length) fail("docs", "docs/left");
      show("docs", "ok");
    }
    // 3. the sign-in, then ask Google's servers about it: "no such user" is the proof
    show("signin", "run");
    let gone;
    try { gone = await fbm.deleteAuthUser(user); }
    catch (e) {
      const stale = e?.code === "auth/requires-recent-login" || e?.code === "auth/user-token-expired";
      if (!stale || fbm.providerOf(user) !== "google.com") fail("signin", e?.code || "signin/delete");
      try { await fbm.reauthGoogle(user); gone = await fbm.deleteAuthUser(user); } catch (e2) { fail("signin", e2?.code || "signin/delete"); }
    }
    if (!gone) fail("signin", "signin/left");
    show("signin", "ok");
    // last look at the server copy (another tab could have saved in between); the old sign-in pass still works for
    // a few minutes, and the server refuses new saves for a deleted account
    if (st.active === "ok") {
      const back = await activeMe(user, "GET", fbm);
      if (back.data && !activeEmpty(back.data)) { await activeMe(user, "DELETE", fbm); }
    }

    [MARK, PENDING, BODY_OK, META, BASE].forEach(lsDel);
    started.current = false;
    setConfirmDel(false); setDelReady(false); setProfile(undefined); setDone(true);
    setNote({ real: "Your account is deleted. We checked each part afterwards and nothing is left. Progress in this browser is untouched.", cozy: "All gone from your account, and we double-checked. Whatever's in this browser is still here." });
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
        {ACCOUNTS_DEMO && (
          <p className="ac-draft" role="note">Test, not connected. This preview shows how accounts will look. Nothing you
            do here is sent or saved anywhere; signing in is simulated.</p>
        )}

        {err && <p className="ac-msg is-err" role="alert">{w(err)}</p>}
        {note && <p className="ac-msg" role="status">{w(note)}</p>}

        {(user === undefined || (user && profile === undefined)) && !err &&<p className="ac-quiet" aria-busy="true"><W real="Checking…" cozy="One sec…" /></p>}

        {!done && parts && !(user && profile) && (
          <section className="ac-card" aria-label={words({ real: "Deleting", cozy: "Deleting" })}>
            <h2 className="ac-h"><W real="Deleting your account" cozy="Deleting your account" /></h2>
            <Parts parts={parts} />
            {Object.values(parts).includes("fail") && (
              <p className="ac-quiet"><W real="If you can't sign in again to finish, we can do it for you:" cozy="Can't get back in to finish? We can do it for you:" />{" "}
                <Link to="/privacy#delete" className="ac-link"><W real="ask by email" cozy="ask us by email" /></Link></p>
            )}
          </section>
        )}

        {done && parts && (
          <section className="ac-card" aria-label={words({ real: "Deleted", cozy: "Deleted" })}>
            <h2 className="ac-h"><W real="Account deleted" cozy="All deleted" /></h2>
            <Parts parts={parts} />
          </section>
        )}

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
                {!EMAIL_LINK_ON ? null : mode === "email" ? (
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
            <p className="ac-hint"><W real="Signing in is optional: everything on Relish works without it." cozy="Signing in is totally optional. Everything works without it." /></p>
            <p className="ac-hint"><W real="Had an account but can't sign in any more?" cozy="Had an account but can't get in?" />{" "}
              <Link to="/privacy#delete" className="ac-link"><W real="Ask us to delete it by email" cozy="Ask us to delete it" /></Link></p>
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
                  <p><W real="This deletes, in this order: your active mode data on Relish's server, every document saved to your account, then your sign-in. Each part is checked afterwards. It can't be undone."
                    cozy="This deletes your active mode stuff on our server, everything saved to your account, then your sign-in, and checks each one. It's for good." /></p>
                  <p className="ac-quiet"><W real="Want a copy first? It's optional."
                    cozy="Want a copy first? Totally optional." />{" "}
                    <button className="ac-linkbtn" type="button" onClick={download} disabled={busy}><W real="Download my data" cozy="Download my stuff" /></button></p>
                  {parts && <Parts parts={parts} />}
                  {parts && Object.values(parts).includes("fail") && (
                    <p className="ac-quiet"><W real="Still failing? We can delete it for you:" cozy="Still stuck? We can do it for you:" />{" "}
                      <Link to="/privacy#delete" className="ac-link"><W real="ask by email" cozy="ask us by email" /></Link></p>
                  )}
                  <div className="ac-row">
                    <button className="rl-btn ac-danger-solid" type="button" onClick={del} disabled={busy}>
                      {parts && Object.values(parts).includes("fail")
                        ? <W real="Try again" cozy="Try again" />
                        : <W real="Yes, delete everything" cozy="Yes, delete it all" />}
                    </button>
                    {!parts && <button className="rl-btn is-ghost" type="button" onClick={() => setConfirmDel(false)} disabled={busy}><W real="Keep my account" cozy="Wait, keep it" /></button>}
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

function Parts({ parts }) {
  return (
    <ol className="ac-parts">
      {PARTS.map((p) => (
        <li key={p.id} data-state={parts[p.id] || "todo"}>
          <span className="ac-part-dot" aria-hidden="true" />
          <span>{w(p.label)}: <b>{w(PART_STATE[parts[p.id] || "todo"])}</b></span>
        </li>
      ))}
    </ol>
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
        <W real="Stays on this device only: which sensitive articles you read (eating disorders, body image, weight, mental health, crisis help) and the parts, insights and points that would name them; your first-visit answers; Future You height, weight and calendar busy times; the atlas experiment tracker; and your plate weight and height unless you tick the box below."
          cozy="Never leaves this device: which private-topic articles you read (eating disorders, body image, weight, mental health, crisis help), your first-visit answers, your Future You height, weight and calendar, the atlas experiment tracker, and your plate weight and height unless you tick the box below." />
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
