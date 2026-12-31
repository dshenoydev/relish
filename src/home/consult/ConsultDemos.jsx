// The three animated examples on "Work with Diya" (/diya): chat threads, a short illustrated call, a community channel.
// Every scene is an invented example (demo-data.json) and says so on screen. One stepper drives all three: it reveals
// one item at a time, pauses on demand, loops, and under reduced motion shows the finished scene with no timers.
// Each scene also has a plain-text version ("Read as text") so nothing depends on the animation.
import { useEffect, useState } from "react";
import { useReducedMotion } from "../../story/motion";
import DATA from "./demo-data.json";
import "./consult-demos.css";

// Reveal items 0..total-1 one at a time. gap(n) = ms to wait before item n is shown. `run` restarts the sequence.
function useStepper({ total, playing, gap, run, loop = true }) {
  const calm = useReducedMotion();
  const [n, setN] = useState(calm ? total : 0);
  useEffect(() => { setN(calm ? total : 0); }, [run, calm, total]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (calm || !playing) return undefined;
    if (n >= total) {
      if (!loop) return undefined;
      const t = setTimeout(() => setN(0), 3500);
      return () => clearTimeout(t);
    }
    const t = setTimeout(() => setN((x) => x + 1), gap(n));
    return () => clearTimeout(t);
  }, [n, playing, calm, total, run]); // eslint-disable-line react-hooks/exhaustive-deps
  return { n, calm };
}

// Shared pause / play and restart buttons; each scene owns its own playing flag and run counter.
function Controls({ playing, onToggle, onRestart, label }) {
  return (
    <div className="cd-controls">
      <button type="button" className="cd-btn" aria-pressed={!playing} onClick={onToggle}>{playing ? "Pause" : "Play"} {label}</button>
      <button type="button" className="cd-btn cd-btn-quiet" onClick={onRestart}>Restart</button>
    </div>
  );
}

function usePlayback() {
  const [playing, setPlaying] = useState(true);
  const [run, setRun] = useState(0);
  return { playing, toggle: () => setPlaying((p) => !p), restart: () => { setRun((r) => r + 1); setPlaying(true); }, run };
}

function Photo({ src, alt, caption }) {
  return (
    <figure className="cd-photo">
      {src && <img src={src} alt={alt} loading="lazy" decoding="async" />}
      <figcaption>{caption} <span className="cd-tag">invented</span></figcaption>
    </figure>
  );
}

function ThreadView({ thread, playing, run }) {
  const msgs = thread.messages;
  const gap = (n) => (n === 0 ? 500 : msgs[n].type === "photo" || msgs[n].type === "forward" ? 1700 : 1250);
  const { n, calm } = useStepper({ total: msgs.length, playing, gap, run });
  const typing = playing && !calm && n < msgs.length;
  return (
    <div className="cd-thread" role="group" aria-label={`${thread.title}, example conversation`}>
      <div className="cd-thread-head"><span className="cd-avatar" aria-hidden="true">D</span><span><b>Diya</b><small>Example conversation</small></span></div>
      {/* every message is laid out from the start and the ones not yet sent wait hidden (visibility keeps their room), so
          the thread never grows or collapses under a reader scrolling past: it used to push the rest of /diya down with each
          message and pull it back up on every loop (relish-motion-qa, 31 Dec 2026) */}
      <ol className="cd-msgs">
        {msgs.map((m, i) => {
          const wait = i >= n;
          // a client message shows double ticks once Diya has replied after it
          const read = m.from === "client" && msgs.slice(i + 1, n).some((x) => x.from === "diya");
          return (
            <li key={i} className={`cd-msg is-${m.from}${m.type === "forward" ? " is-forward" : ""}${wait ? " is-wait" : ""}`} aria-hidden={wait || undefined}>
              {wait && typing && i === n && <span className="cd-dots cd-typing-dots" aria-hidden="true"><i /><i /><i /></span>}
              {m.type === "photo" && <Photo src={m.src || thread.photo?.src} alt={m.alt || thread.photo?.alt || ""} caption={m.caption || thread.photo?.caption || "Photo"} />}
              {m.type === "forward" && <span className="cd-fwd-label">Forwarded</span>}
              {m.text && <p>{m.text}</p>}
              <span className="cd-meta">{m.time}{m.from === "client" && <span className={`cd-ticks${read ? " is-read" : ""}`} aria-hidden="true">{read ? "\u2713\u2713" : "\u2713"}</span>}</span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

function textOf(m, thread) {
  const pic = m.type === "photo" ? `[${m.caption || thread.photo?.caption || "photo"}: ${m.alt || thread.photo?.alt || ""}]`.replace(/: \]$/, "]") : "";
  return [pic, m.text].filter(Boolean).join(" ");
}

function ChatScenes() {
  const threads = DATA.threads;
  const [idx, setIdx] = useState(0);
  const pb = usePlayback();
  const thread = threads[idx];
  return (
    <section className="cd-scene" aria-labelledby="cd-chat-h">
      <h3 id="cd-chat-h" className="cd-h">A chat, message by message</h3>
      <p className="cd-label">{DATA.label}</p>
      <div className="cd-chips" role="group" aria-label="Choose an example conversation">
        {threads.map((t, i) => (
          <button key={t.id} type="button" aria-pressed={i === idx} className="cd-chip" onClick={() => setIdx(i)}>{t.title}</button>
        ))}
      </div>
      <ThreadView key={thread.id} thread={thread} playing={pb.playing} run={pb.run} />
      <Controls playing={pb.playing} onToggle={pb.toggle} onRestart={pb.restart} label="chat" />
      <details className="cd-text">
        <summary>Read as text</summary>
        <p className="cd-kind">{thread.kind}</p>
        <ul>{thread.messages.map((m, i) => <li key={i}><b>{m.from === "diya" ? "Diya" : "Client"}, {m.time}:</b> {textOf(m, thread)}</li>)}</ul>
      </details>
    </section>
  );
}

function CallScene() {
  const { beats, title, label, clientName, diyaName } = DATA.call;
  const pb = usePlayback();
  const gap = (n) => ((beats[n + 1] ? beats[n + 1].at : beats[n].at + 2.2) - beats[n].at) * 1000;
  const { n, calm } = useStepper({ total: beats.length, playing: pb.playing, gap, run: pb.run });
  const i = Math.max(0, Math.min(n, beats.length) - 1);
  const showPlate = n >= 3;
  const diyaSpeaks = n >= 4;
  return (
    <section className="cd-scene" aria-labelledby="cd-call-h">
      <h3 id="cd-call-h" className="cd-h">{title}</h3>
      <p className="cd-label">{label}</p>
      <div className={`cd-call${showPlate ? " has-plate" : ""}${pb.playing && !calm ? " is-live" : ""}`} aria-hidden="true">
        <div className="cd-tile cd-tile-client">
          <svg viewBox="0 0 80 80" className="cd-silhouette"><circle cx="40" cy="30" r="13" /><path d="M14 74c3-17 14-24 26-24s23 7 26 24z" /></svg>
          <span className="cd-name">{clientName}</span>
          {showPlate && <img className="cd-plate" src="/plate/dishes/dal-tadka-rice.webp" alt="" />}
        </div>
        <div className={`cd-tile cd-tile-diya${diyaSpeaks ? " is-speaking" : ""}`}>
          <span className="cd-monogram">D</span>
          <span className="cd-name">{diyaName}</span>
        </div>
        <div className="cd-call-bar"><span className="cd-ctl" /><span className="cd-ctl" /><span className="cd-ctl is-end" /></div>
      </div>
      {/* all captions share one cell and only the current one shows, so the box is always the longest one's height */}
      <p className="cd-caption" aria-live="off">{beats.map((b, k) => <span key={k} className={k === i ? "is-now" : undefined} aria-hidden={k === i ? undefined : true}>{b.caption}</span>)}</p>
      <Controls playing={pb.playing} onToggle={pb.toggle} onRestart={pb.restart} label="call" />
      <details className="cd-text">
        <summary>Read as text</summary>
        <ol>{beats.map((b, k) => <li key={k}>{b.caption}</li>)}</ol>
      </details>
    </section>
  );
}

function CommunityScene() {
  const C = DATA.community;
  const items = [{ kind: "post", ...C.post }, ...C.replies.map((r) => ({ kind: "reply", ...r })), { kind: "reply", ...C.diyaReply, diya: true }];
  const pb = usePlayback();
  const gap = (n) => (n === 0 ? 500 : 1400);
  const { n } = useStepper({ total: items.length, playing: pb.playing, gap, run: pb.run });
  return (
    <section className="cd-scene" aria-labelledby="cd-comm-h">
      <h3 id="cd-comm-h" className="cd-h">{C.title}</h3>
      <p className="cd-label">{C.label}</p>
      <div className="cd-channel" role="group" aria-label={`Channel ${C.channel}, example`}>
        <div className="cd-channel-head"># {C.channel}</div>
        <ul className="cd-posts">
          {items.map((m, k) => (
            <li key={k} className={`cd-post${m.kind === "post" ? " is-main" : ""}${m.diya ? " is-diya" : ""}${k >= n ? " is-wait" : ""}`} aria-hidden={k >= n || undefined}>
              <span className="cd-avatar" aria-hidden="true">{m.author[0]}</span>
              <div>
                <b>{m.author}</b> <small>{m.time}</small>
                <p>{m.text}</p>
                {m.reactions && <span className="cd-stack" aria-label={`${m.reactions.length} reactions`}>{m.reactions.map((e, j) => <span key={j} className="cd-emoji">{e}</span>)}</span>}
              </div>
            </li>
          ))}
        </ul>
      </div>
      <Controls playing={pb.playing} onToggle={pb.toggle} onRestart={pb.restart} label="channel" />
      <details className="cd-text">
        <summary>Read as text</summary>
        <ul>{items.map((m, k) => <li key={k}><b>{m.author}, {m.time}:</b> {m.text}{m.reactions ? ` (reactions: ${m.reactions.join(" ")})` : ""}</li>)}</ul>
      </details>
    </section>
  );
}

export default function ConsultDemos() {
  return (
    <div className="cd-wrap">
      <ChatScenes />
      <CallScene />
      <CommunityScene />
    </div>
  );
}
