// Reader moods (Amit: "frantic last minute reader vs. researcher vs. learner"): one tap sets BOTH the words (a reading
// voice) and the length (short or full), so every article is offered the mood x depth cross without new text. A mood only
// uses voices the article really has; it never changes a fact, a source or a safety line. Sensitive articles show no moods
// (they keep the careful default). Saved by the voice and length settings themselves, nothing extra is stored.
import { voiceOk } from "./voices";

export const MOODS = [
  { id: "hurry", name: "In a hurry", say: "The move and the reason, nothing else.", voice: "quick", full: false },
  { id: "curious", name: "Just curious", say: "Plain words, short.", voice: "easy", full: false },
  { id: "learn", name: "Here to learn", say: "Didi's walk-through, every part in full.", voice: "sister", full: true },
  { id: "research", name: "Researcher", say: "How sure we are, with every part in full.", voice: "deep", full: true },
];

/** the voice a mood really gets on this article: its own voice if the article has it, else the default voice */
export const moodVoice = (m, has, sensitive, tags) => (m.voice === "sister" || (has(m.voice) && voiceOk(m.voice, sensitive, tags)) ? m.voice : null);

export default function MoodRow({ explicit, full, setVoice, setFull, has, sensitive, tags }) {
  if (sensitive) return null;
  const mine = MOODS.map((m) => ({ m, v: moodVoice(m, has, sensitive, tags) })).filter((x) => x.v);
  if (mine.length < 2) return null;
  const on = mine.find(({ m, v }) => (explicit || "sister") === v && full === m.full);
  return (
    <div className="ar2-mood" role="group" aria-label="How do you want to read this?">
      <span className="ar2-mood-q">How do you want to read this?</span>
      <span className="ar2-mood-chips">
        {mine.map(({ m, v }) => (
          <button key={m.id} type="button" className="ar2-mood-chip" aria-pressed={on?.m.id === m.id} title={m.say}
            onClick={() => { setVoice(v); setFull(m.full); }}>{m.name}</button>
        ))}
      </span>
      {on && <span className="ar2-mood-say" role="status">{on.m.say}</span>}
    </div>
  );
}
