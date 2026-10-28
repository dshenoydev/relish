// The sticky scene for every mini-article: a seasonal stage (gradient + drifting motif particles), the article's art,
// and a sticker that pops in for each step's `cue` ("☕ last cup 2 pm"). Driven by Scrolly's { active, cue, count }.
import { motion, AnimatePresence } from "framer-motion";
import ArticleArt from "./ArticleArt";
import { artReady } from "./art";

const GLYPHS = {
  snow: ["❄", "✻", "·"], leaves: ["🍁", "🍂", "🍃"], petals: ["🌸", "✿", "🌼"], sun: ["☀", "✦", "·"],
  diyas: ["🪔", "✦", "✨"], stars: ["✦", "★", "☾"], rain: ["╱", "╱", "·"], confetti: ["▪", "●", "▲"], none: [],
};
const COLORS = ["var(--g-mango)", "var(--oxblood)", "var(--olive)", "var(--indigo)", "var(--g-lemon)", "var(--g-tomato)"];

// deterministic pseudo-random so particles don't jump between renders
const rnd = (i, k) => { const x = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return x - Math.floor(x); };

export function Motif({ motif = "none", count = 18, reduced }) {
  const g = GLYPHS[motif] || [];
  if (!g.length) return null;
  const n = reduced ? Math.min(6, count) : count;
  return (
    <div className={`ar-motif ar-motif-${motif}${reduced ? " is-still" : ""}`} aria-hidden="true">
      {Array.from({ length: n }, (_, i) => (
        <span key={i} className="ar-p" style={{
          left: `${Math.round(rnd(i, 1) * 100)}%`,
          top: reduced ? `${Math.round(rnd(i, 4) * 90)}%` : undefined,
          fontSize: `${Math.round(10 + rnd(i, 2) * 18)}px`,
          animationDuration: `${(9 + rnd(i, 3) * 10).toFixed(1)}s`,
          animationDelay: `-${(rnd(i, 5) * 12).toFixed(1)}s`,
          color: motif === "confetti" ? COLORS[i % COLORS.length] : undefined,
          "--drift": `${Math.round((rnd(i, 6) - 0.5) * 120)}px`,
        }}>{g[i % g.length]}</span>
      ))}
    </div>
  );
}

const splitCue = (cue = "") => {
  const m = String(cue).match(/^(\p{Extended_Pictographic}(?:️|‍\p{Extended_Pictographic})*)\s*(.*)$/u);
  return m ? { glyph: m[1], label: m[2] } : { glyph: "", label: cue };
};

export default function ArticleScene({ cue, active, count, reduced, article }) {
  const hasArt = artReady(article?.art);
  const { glyph, label } = splitCue(cue);
  const tilt = active % 2 ? 3 : -3;
  return (
    <div className={`ar-stage ar-season-${article?.season || "any"}${hasArt ? " has-art" : ""}`}>
      <Motif motif={article?.motif} reduced={reduced} />
      <div className="ar-stage-art">
        {hasArt ? <ArticleArt name={article.art} /> : <span className="ar-stage-glyph" aria-hidden="true">{glyph || "🍲"}</span>}
      </div>
      <AnimatePresence mode="popLayout">
        {cue && (
          <motion.div key={`${active}-${cue}`} className="ar-sticker"
            initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.4, rotate: tilt * 4, y: 30 }}
            animate={{ opacity: 1, scale: 1, rotate: tilt, y: 0 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.7, y: -20 }}
            transition={{ type: "spring", stiffness: 300, damping: 18 }}>
            {glyph && <span className="ar-sticker-g">{glyph}</span>}
            {label && <span className="ar-sticker-t">{label}</span>}
          </motion.div>
        )}
      </AnimatePresence>
      {count > 1 && (
        <div className="ar-dots" aria-hidden="true">
          {Array.from({ length: count }, (_, i) => <span key={i} className={i === active ? "is-on" : i < active ? "is-past" : ""} />)}
        </div>
      )}
    </div>
  );
}
