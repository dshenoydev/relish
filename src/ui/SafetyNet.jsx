// Nothing may blank the page (Amit, 2026-12-16: /plate/build "not showing up"). Two causes, two answers:
// a tab left open across a deploy asks for a code file that no longer exists -> reload once to get the new version;
// anything else that throws while rendering -> a plain message with a way on, and the rest of the site still works.
import { Component } from "react";

const KEY = "relish.reloaded-for";
const STALE = /dynamically imported module|preload CSS|module script|Importing a module|ChunkLoad/i;

function reloadOnce() {
  try {
    const last = Number(sessionStorage.getItem(KEY) || 0);
    if (Date.now() - last < 20000) return false;
    sessionStorage.setItem(KEY, String(Date.now()));
  } catch { return false; }
  location.reload();
  return true;
}

export default class SafetyNet extends Component {
  state = { err: null };
  static getDerivedStateFromError(err) { return { err }; }
  componentDidCatch(err) {
    window.__rlReady?.();
    if (STALE.test(String(err?.message || err))) reloadOnce();
  }
  componentDidUpdate(prev) { if (prev.at !== this.props.at && this.state.err) this.setState({ err: null }); }
  render() {
    if (!this.state.err) return this.props.children;
    return (
      <div className="rl-page"><main className="rl-narrow" style={{ padding: "64px 20px" }}>
        <h1 className="rl-head-title">This page didn't open.</h1>
        <p style={{ fontSize: 18, lineHeight: 1.6 }}>It's our fault, not yours. Loading it again usually fixes it, and anything you saved is still here.</p>
        <p style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
          <button type="button" className="rl-btn" onClick={() => location.reload()}>Load it again</button>
          <a className="rl-btn is-ghost" href="/">Go to the front page</a>
        </p>
      </main></div>
    );
  }
}
