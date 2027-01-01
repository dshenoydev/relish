// Calendar and agents (docs/active-mode-plan.md). "Download .ics" works for everyone (built here with ics.js).
// Signed in: a subscribable calendar URL (POST /api/active/cal) and personal agent tokens for Relish's MCP server
// (POST /api/mcp, Bearer rlsh_…). The token is shown once; the server keeps only its hash.
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Icon from "../ui/Icon.jsx";
import { authedFetch, getState, batchMissions, today } from "./store.js";
import { SITE } from "../config/site.js";

export function CopyBtn({ text, label = "Copy" }) {
  const [ok, setOk] = useState(false);
  const copy = async () => { try { await navigator.clipboard.writeText(text); setOk(true); setTimeout(() => setOk(false), 1800); } catch { /* clipboard blocked */ } };
  return <button type="button" className="am-copy" onClick={copy} aria-label={`${label}${ok ? " (copied)" : ""}`}><Icon name={ok ? "check" : "copy"} size={16} /> {ok ? "Copied" : label}</button>;
}

function Code({ children }) {
  return (
    <div className="am-code-block">
      <pre><code>{children}</code></pre>
      <CopyBtn text={children} />
    </div>
  );
}

async function downloadIcs() {
  const [{ buildIcs }, snapMod] = await Promise.all([import("./core/ics.js"), import("./snap.js").catch(() => null)]);
  const s = getState();
  let meals = s.snap?.meals || [];
  if (!meals.length && snapMod) { try { meals = snapMod.buildSnap().meals; } catch { /* no plan */ } }
  const ics = buildIcs({ calName: "Relish", url: `${location.origin}/active`, missions: batchMissions(s), start: today(), meals });
  const url = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));
  const a = document.createElement("a");
  a.href = url; a.download = "relish-week.ics";
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

const when = (ms) => (ms ? new Date(Number(ms)).toLocaleString(undefined, { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" }) : "never");

function Tokens({ onToken }) {
  const [list, setList] = useState(null);
  const [label, setLabel] = useState("");
  const [write, setWrite] = useState(false);
  const [adult, setAdult] = useState(false);
  const [fresh, setFresh] = useState(null);
  const [msg, setMsg] = useState(null);
  const [busy, setBusy] = useState(false);
  const load = useCallback(async () => {
    const r = await authedFetch("/api/active/tokens");
    if (r.ok) setList(Array.isArray(r.data) ? r.data : r.data?.tokens || []);
  }, []);
  useEffect(() => { load(); }, [load]);
  const create = async (e) => {
    e.preventDefault();
    if (!adult) return;
    setBusy(true); setMsg(null);
    const r = await authedFetch("/api/active/tokens", { method: "POST", body: { label: label.trim() || "My agent", scopes: write ? "read,write" : "read", adult: true } });
    setBusy(false);
    if (!r.ok || !r.data?.token) { setMsg(r.data?.error === "too_many_tokens" ? "You have ten keys already; revoke one first." : "That didn't work. Try again?"); return; }
    setFresh(r.data.token); onToken(r.data.token); setLabel("");
    load();
  };
  const revoke = async (id) => {
    const r = await authedFetch(`/api/active/tokens/${encodeURIComponent(id)}`, { method: "DELETE" });
    if (r.ok || r.status === 404) load(); else setMsg("Couldn't revoke it just now. Try again?");
  };
  return (
    <div className="am-tokens">
      <form className="am-stack" onSubmit={create}>
        <label className="am-lbl">Name it <input className="am-input" value={label} onChange={(e) => setLabel(e.target.value)} maxLength={40} placeholder="e.g. Gemini on my laptop" /></label>
        <fieldset className="am-field">
          <legend>What it may do</legend>
          <div className="am-chips" role="radiogroup" aria-label="What it may do">
            <button type="button" className="am-chip" role="radio" aria-checked={!write} onClick={() => setWrite(false)}>Read only</button>
            <button type="button" className="am-chip" role="radio" aria-checked={write} onClick={() => setWrite(true)}>Read and tick missions</button>
          </div>
        </fieldset>
        <label className="am-check"><input type="checkbox" checked={adult} onChange={(e) => setAdult(e.target.checked)} required /> <span>I'm 18 or older.</span></label>
        <button type="submit" className="rl-btn" disabled={!adult || busy}>Make a key</button>
      </form>
      {msg && <p className="am-msg" role="status">{msg}</p>}
      {fresh && (
        <div className="am-fresh" role="status">
          <p><b>Your key. It's shown this once</b>, so copy it now. Treat it like a password.</p>
          <Code>{fresh}</Code>
        </div>
      )}
      {list && list.length > 0 && (
        <ul className="am-toklist">
          {list.map((t) => (
            <li key={t.id}>
              <span><b>{t.label}</b> · {String(t.scopes).includes("write") ? "read and tick" : "read only"} · last used {when(t.last_used)}</span>
              <button type="button" className="am-link" onClick={() => revoke(t.id)}>Revoke</button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function Connect({ signedIn }) {
  const [cal, setCal] = useState(null);
  const [calMsg, setCalMsg] = useState(null);
  const [token, setToken] = useState("");
  const origin = typeof location !== "undefined" ? location.origin : SITE;
  const mcp = `${origin}/api/mcp`;
  const key = token || "rlsh_YOUR_KEY";
  const makeCal = async () => {
    setCalMsg(null);
    const r = await authedFetch("/api/active/cal", { method: "POST" });
    if (r.ok && r.data?.url) setCal(r.data.url); else setCalMsg(r.status === 0 ? "No connection right now." : "Couldn't make the link just now.");
  };
  const gemini = JSON.stringify({ mcpServers: { relish: { httpUrl: mcp, headers: { Authorization: `Bearer ${key}` } } } }, null, 2);
  return (
    <div className="am-connect">
      <h3 className="am-h3">Your calendar</h3>
      <p className="am-soft">This week's missions as all-day events, plus your plate plan's meals if you made one.</p>
      <div className="am-row">
        <button type="button" className="rl-btn is-ghost" onClick={() => downloadIcs().catch(() => {})}><Icon name="download" size={16} /> Download .ics</button>
        {signedIn && <button type="button" className="rl-btn is-ghost" onClick={makeCal}><Icon name="calendar" size={16} /> {cal ? "Make a new link" : "Add to your calendar"}</button>}
      </div>
      {calMsg && <p className="am-msg" role="status">{calMsg}</p>}
      {cal && (
        <div className="am-fresh">
          <p>Subscribe to this link in your calendar app and it keeps itself up to date. Making a new link stops this one.</p>
          <Code>{cal}</Code>
          <p><a href={cal.replace(/^https?:/, "webcal:")}>Open in my calendar app</a></p>
        </div>
      )}

      <h3 className="am-h3">Connect an agent</h3>
      {!signedIn ? (
        <p className="am-soft"><Link to="/account">Sign in</Link> to get a calendar link that updates itself, or to let your own AI agent read your missions.</p>
      ) : (
        <>
          <p className="am-soft">Make a key, then give it to an AI agent so it can see your missions and plate plan (and, if you allow it, tick missions off). It can't do anything this page can't.</p>
          <Tokens onToken={setToken} />
          <h4 className="am-h4">Setting it up</h4>
          <p className="am-soft">Relish speaks MCP over HTTP. These work for clients that support remote MCP servers with a custom header.</p>
          <p className="am-soft"><b>Claude Code</b> (in a terminal):</p>
          <Code>{`claude mcp add --transport http relish ${mcp} --header "Authorization: Bearer ${key}"`}</Code>
          <p className="am-soft"><b>Gemini CLI</b>: add this to <code>~/.gemini/settings.json</code> (merge it with what's there):</p>
          <Code>{gemini}</Code>
          <p className="am-soft"><b>Any other MCP client</b>: server URL <code>{mcp}</code>, transport "streamable HTTP", header <code>Authorization: Bearer {key}</code>.</p>
        </>
      )}
    </div>
  );
}
