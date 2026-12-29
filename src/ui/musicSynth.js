// Relish music, the synth half: a tiny Web Audio step sequencer and the original looping themes it plays. Lazy-loaded
// by src/ui/music.js only after a viewer turns music on and a page has a `synth` theme. Pure synthesis (oscillators and
// one noise buffer), no samples, no files. Every theme below was written for Relish; none copies an existing tune.
// Rules and how to add a theme: docs/music.md. Check: node scripts/music/check-music.mjs
//
// Notation: one token per step (an eighth note); a bar has `steps` tokens (8 = 4/4, 6 = 3/4 or 6/8); bars split on "|".
//   melody  1-7 scale degree; ' octave up, , octave down; b / # prefix flattens / sharpens; "." holds; "-" rests
//   bass    R root, 3 third, 5 fifth, O octave, L fifth below (of that bar's chord); "." holds; "-" rests
//   drums   k kick, s brush snare, h hat, c shaker, t tok (a small hand drum); "-" nothing. `steps` chars per bar,
//           or 2 x steps for sixteenths
// `chords` are scale degrees, one per bar, cycled. `pad`: "triad" | "seventh" | "drone" (root + fifth) | false.
// `arp`: chord tones in sixteenths, { pattern: [chord-tone indexes, null = rest], gain, sound?: a LEADS key (bell),
// octave?: semitones above the chord (12) }. `leadOctave` shifts the melody (12 = an octave up).

const SCALES = {
  major: [0, 2, 4, 5, 7, 9, 11],
  minor: [0, 2, 3, 5, 7, 8, 10],
  harmonic: [0, 2, 3, 5, 7, 8, 11],
  dorian: [0, 2, 3, 5, 7, 9, 10],
  mixolydian: [0, 2, 4, 5, 7, 9, 10],
  lydian: [0, 2, 4, 6, 7, 9, 11],
  bhairav: [0, 1, 4, 5, 7, 8, 11],
};

// lead sounds. decay = a plucked note that dies away on its own (seconds); otherwise attack/sustain/release
const LEADS = {
  soft: { partials: [["triangle", 1, 1]], gain: 0.085, attack: 0.02, sustain: 0.7, release: 0.25, cutoff: 2400 },
  bell: { partials: [["sine", 1, 1], ["sine", 2, 0.28], ["sine", 3, 0.08]], gain: 0.075, attack: 0.004, decay: 0.9, cutoff: 5000 },
  chip: { partials: [["square", 1, 1]], gain: 0.04, attack: 0.005, sustain: 0.6, release: 0.08, cutoff: 1900 },
  reed: { partials: [["sawtooth", 1, 1]], gain: 0.05, attack: 0.04, sustain: 0.8, release: 0.2, cutoff: 1150, vibrato: 5 },
  flute: { partials: [["sine", 1, 1], ["triangle", 2, 0.12]], gain: 0.095, attack: 0.07, sustain: 0.85, release: 0.3, cutoff: 3200, vibrato: 4.5 },
  keys: { partials: [["triangle", 1, 1], ["sine", 2, 0.25]], gain: 0.08, attack: 0.006, decay: 1.4, cutoff: 2600 },
  uke: { partials: [["triangle", 1, 1], ["square", 2, 0.06]], gain: 0.05, attack: 0.003, decay: 0.32, cutoff: 2300 },
};
const BASSES = {
  round: { wave: "triangle", gain: 0.13, cutoff: 520, release: 0.12 },
  sub: { wave: "sine", gain: 0.15, cutoff: 400, release: 0.2 },
  pluck: { wave: "square", gain: 0.05, cutoff: 420, release: 0.06, decay: 0.35 },
};

// the welcome tune, shared by both worlds' versions
const WELCOME = "5, . 1 . 2 . 3 . | 5 . 3 . 2 . . . | 1 . 2 . 3 . 6 . | 5 . . . - - - - | 6 . 5 . 3 . 1' . | 7 . 5 . 6 . . . | 4 . 3 . 2 . 5, . | 1 . . . - - - -";
const WELCOME_CHORDS = [1, 3, 6, 5, 4, 5, 2, 1];

export const THEMES = {
  // the arcade hub: a bright, bouncy welcome
  arcade: {
    bpm: 112, steps: 8, root: 60, scale: "major", lead: "soft", bassSound: "round",
    chords: [1, 4, 6, 5, 1, 4, 5, 1],
    melody: "5 . 3 4 5 . 1' . | 6 . 5 4 3 . - - | 1 3 6 . 5 3 1 . | 2 . 3 4 5 . . - | 5 . 3 4 5 . 2' . | 1' . 6 5 4 . 6 . | 5 4 3 . 2 . 7, . | 1 . . . - - - -",
    bass: "R . 5 . O . 5 .",
    drums: "k-h-s-h-k-h-s-hh",
  },
  // Thali Crush: sparkly pentatonic with a bell arpeggio
  "thali-match": {
    bpm: 120, steps: 8, root: 67, scale: "major", lead: "bell", bassSound: "pluck", gain: 1.7,
    chords: [1, 6, 4, 5, 1, 4, 5, 1],
    melody: "1' . 6 5 3 . 5 . | 6 5 3 2 1 . - - | 2 3 5 . 6 . 5 3 | 2 . . - - - 5, . | 1' . 6 5 3 . 5 6 | 1' 2' 1' 6 5 . 3 . | 2 3 5 3 2 . 6, . | 1 . . . - - - -",
    bass: "R - R 5 - 5 R -",
    drums: "k-c-c-c-k-c-c-cc",
    arp: { pattern: [0, 1, 2, 1], gain: 0.022 },
  },
  // Twin Plates: a music box in three, lydian and turning over like cards
  "twin-plates": {
    bpm: 96, steps: 6, root: 65, scale: "lydian", lead: "bell", bassSound: "sub", pad: "triad",
    chords: [1, 2, 1, 5, 1, 2, 5, 1],
    melody: "3 . 5 . 1' . | 7 . 5 . 4 . | 3 . 2 . 5, . | 1 . . . - - | 3 . 5 . 2' . | 1' . 7 . 6 . | 5 . 4 . 2 . | 1 . . . . -",
    bass: "R . 5 . 3 .",
    drums: "",
  },
  // Order Up!: a busy kitchen line, quick mixolydian
  "kitchen-rush": {
    bpm: 138, steps: 8, root: 62, scale: "mixolydian", lead: "chip", bassSound: "round",
    chords: [1, 7, 1, 4, 1, 4, 7, 1],
    melody: "1 1 3 5 7 . 5 . | 6 5 4 3 2 . 1 . | 1 1 3 5 1' . 7 . | 6 . 5 . 4 3 2 . | 3 3 5 . 3 3 6 . | 5 4 3 . 2 3 4 . | 5 . 7 . 1' 7 5 . | 1 . 5, . 1 - - -",
    bass: "R - R 5 O - 5 R",
    drums: "k-hhs-hhk-hhs-hs",
  },
  // The Long Way Down: slow, curious, a little cavernous
  "gut-run": {
    bpm: 84, steps: 8, root: 57, scale: "dorian", lead: "flute", bassSound: "sub", pad: "triad",
    chords: [1, 4, 1, 4, 7, 4, 2, 1],
    melody: "1 . . 3 5 . . . | 4 . 3 . 2 . . . | 1 . . 3 6 . . 5 | 5 . . . - - - - | 7, . 1 . 3 . 5 . | 6 . 5 . 4 . 3 . | 2 . 3 . 4 . 2 . | 1 . . . - - - -",
    bass: "R . . . 5 . . .",
    drums: "k-----c-k-----c-",
  },
  // Guard the Night: a minor lullaby, no drums
  "sleep-defense": {
    bpm: 70, steps: 6, root: 64, scale: "minor", lead: "flute", bassSound: "sub", pad: "triad",
    chords: [1, 4, 6, 5, 1, 4, 5, 1],
    melody: "5 . . 3 1 . | 2 . 3 . 4 . | 3 . . 1 7, . | 1 . . . - - | 5 . 6 . 5 . | 4 . 3 . 2 . | 3 . 2 . 7, . | 1 . . . . -",
    bass: "R . . 5 . .",
    drums: "",
  },
  // Plot Twist: pastoral, lilting in six
  "garden-plot": {
    bpm: 132, steps: 6, root: 62, scale: "major", lead: "soft", bassSound: "round",
    chords: [1, 4, 1, 5, 4, 2, 5, 1],
    melody: "1 . 2 3 . 5 | 4 . 3 2 . . | 3 . 4 5 . 1' | 7 . 6 5 . . | 6 . 5 4 . 3 | 2 . 3 4 . 2 | 5, . 7, 2 . 7, | 1 . . . . -",
    bass: "R . 5 O . 5",
    drums: "k--c--s--c--",
  },
  // Which Has More?: a perky quiz-show bounce
  "more-or-less": {
    bpm: 124, steps: 8, root: 65, scale: "major", lead: "chip", bassSound: "pluck", gain: 1.7,
    chords: [1, 4, 2, 5, 6, 2, 5, 1],
    melody: "1 - 3 - 5 - 3 - | 4 - 6 - 5 . - - | 2 - 4 - 6 - 4 - | 5 - 7 - 1' . - - | 1' - 6 - 5 - 3 - | 4 - 2 - 5 . - - | 3 4 5 - 2 3 4 - | 1 - 5, - 1 . - -",
    bass: "R - 5 - R - 5 -",
    drums: "k-h-s-h-k-h-s-h-",
  },
  // Complete the Set: thoughtful, a minor puzzle with a turning arpeggio
  "complete-the-set": {
    bpm: 100, steps: 8, root: 62, scale: "harmonic", lead: "keys", bassSound: "sub",
    chords: [1, 6, 4, 5, 1, 4, 5, 1],
    melody: "1 . 5 . 4 3 2 . | 3 . . 1 7, . . . | 6, . 3 . 2 1 7, . | 1 . . . 5, . . . | 1 . 5 . 6 5 4 . | 5 . . 3 2 . . . | 4 3 2 . 7, . 5, . | 1 . . . - - - -",
    bass: "R . . . 5 . . .",
    drums: "k-----h-s-----h-",
    arp: { pattern: [0, 1, 2, 3], gain: 0.02 },
  },
  // Knead the Dough: warm and steady, with no drums so it never fights the game's own beat
  "knead-the-dough": {
    bpm: 90, steps: 8, root: 58, scale: "major", lead: "soft", bassSound: "sub", pad: "triad",
    chords: [1, 4, 1, 5, 6, 4, 5, 1],
    melody: "3 . 2 . 1 . 5, . | 6, . 1 . 2 . . . | 3 . 4 . 5 . 3 . | 2 . . . - - - - | 3 . 2 . 1 . 6 . | 5 . 4 . 3 . . . | 2 . 3 . 7, . 2 . | 1 . . . - - - -",
    bass: "R . . . 5 . . .",
    drums: "",
  },
  // Pantry Tetris: a driving minor packing tune
  "pantry-tetris": {
    bpm: 128, steps: 8, root: 64, scale: "harmonic", lead: "chip", bassSound: "pluck", gain: 1.7,
    chords: [1, 4, 6, 5, 6, 1, 5, 1],
    melody: "5 . 1' 7 6 . 5 3 | 4 . 5 6 5 . . . | 3 . 6 5 4 . 3 1 | 2 . 3 4 5 . . . | 1' . 7 6 5 . 6 7 | 1' . 5 . 3 . 4 5 | 6 5 4 3 2 . 7, . | 1 . 5, . 1 . - -",
    bass: "R O R O R O 5 O",
    drums: "k-h-s-h-k-k-s-h-",
  },
  // Spice Spell: a drone and a hand drum under a bhairav-coloured line
  "spice-spell": {
    bpm: 92, steps: 8, root: 62, scale: "bhairav", lead: "reed", bassSound: "sub", pad: "drone",
    chords: [1],
    melody: "1 . 2 3 4 . 3 2 | 1 . . 7, 1 . . . | 3 4 5 . 6 . 5 . | 4 3 2 . 1 . . . | 5 . 6 7 1' . 7 6 | 5 . 4 . 3 . . . | 4 . 3 2 1 . 7, . | 1 . . . - - - -",
    bass: "R . . 5 R . 5 .",
    drums: "k--t-tk-t--tk-t-",
  },
  // Cut Here: precise, a tick-tock pulse, bell notes like a pipette
  "enzyme-cut": {
    bpm: 100, steps: 8, root: 60, scale: "dorian", lead: "bell", bassSound: "round", pad: "soft",
    chords: [1, 4],
    melody: "1 . 3 . 5 . 3 . | 2 . 4 . 6 . 4 . | 1 . 3 5 . 3 . . | 2 . 1 . 7, . . . | 1 . 3 . 5 . 6 . | 5 . 3 . 2 . 1 . | 4 . 5 . 6 . 5 . | 1 . . . - - - -",
    bass: "R . . . 5 . . .",
    drums: "k---t---k---t---",
  },
  // Name That Microbe: soft and mysterious, a faint pulse under a flute line
  "name-that-microbe": {
    bpm: 84, steps: 8, root: 62, scale: "minor", lead: "flute", bassSound: "sub", pad: "drone",
    chords: [1],
    melody: "1 . 2 . 3 . . 5 | 4 . 3 . 2 . . 1 | 6 . 5 . 3 . 2 . | 1 . . . 2 . 1 . | 3 . 5 . 6 . 5 . | 4 . 3 . 2 . 1 . | 2 . 3 . 5 . 3 . | 1 . . . - - - -",
    bass: "R . . . 5 . . .",
    drums: "k-------k-------",
  },
  // Myth Busters: a swung, low-lit detective walk
  "myth-busters": {
    bpm: 88, steps: 8, root: 57, scale: "harmonic", lead: "reed", bassSound: "round", swing: 0.28,
    chords: [1, 4, 6, 5, 1, 6, 5, 1],
    melody: "1 . 3 . 5 4 3 . | 4 . b5 . 5 . - - | 6 . 5 . 3 . 1 . | 2 . . 7, 1 . - - | 1 . 3 . 5 . 1' . | 7 . 6 . 5 . b5 . | 4 . 3 . 2 . 7, . | 1 . . . - - - -",
    bass: "R . 3 . 5 . O .",
    drums: "k---s--hk-h-s---",
  },
  // Thali Deck: warm dorian, cards on the table
  "thali-deck": {
    bpm: 104, steps: 8, root: 60, scale: "dorian", lead: "keys", bassSound: "round",
    chords: [1, 7, 4, 4, 1, 4, 7, 1],
    melody: "5 . 4 3 4 . 5 . | 1' . 7 . 5 . . . | 4 . 3 2 3 . 4 . | 6 . 5 . 4 . . . | 5 . 6 7 1' . 7 6 | 5 . 4 . 3 . 5 . | 4 3 2 . 7, . 2 . | 1 . . . - - - -",
    bass: "R . 5 . R 3 5 .",
    drums: "k-h-s-hhk-h-s-h-",
  },
  // Kitchen Garden: a folk tune in three for the turning year
  "kitchen-garden": {
    bpm: 108, steps: 6, root: 67, scale: "major", lead: "flute", bassSound: "round",
    chords: [1, 6, 4, 5, 1, 2, 5, 1],
    melody: "1 . 3 . 5 . | 6 . 5 . 3 . | 4 . 6 . 1' . | 7 . 6 . 5 . | 3 . 5 . 1' . | 2' . 1' . 6 . | 5 . 4 . 2 . | 1 . . . . -",
    bass: "R . 3 . 5 .",
    drums: "k-c-c-",
  },
  // From Scratch: curious lydian with a bubbling arpeggio, for discovering things
  "from-scratch": {
    bpm: 100, steps: 8, root: 62, scale: "lydian", lead: "keys", bassSound: "sub",
    chords: [1, 2, 5, 2, 1, 2, 5, 1],
    melody: "1 . 2 3 4 . 5 . | 3 . . 2 1 . . . | 5 . 6 7 1' . 7 . | 6 . 4 . 5 . . . | 1 . 2 3 4 . 6 . | 5 . 4 . 3 . 2 . | 3 4 5 . 2 . 7, . | 1 . . . - - - -",
    bass: "R . . 5 . . R .",
    drums: "k---c---s---c-c-",
    arp: { pattern: [0, 2, 1, 2], gain: 0.02 },
  },
  // Build your plate: calm, swung, seventh chords
  "plate-build": {
    bpm: 82, steps: 8, root: 65, scale: "major", lead: "keys", bassSound: "sub", pad: "seventh", swing: 0.2,
    chords: [1, 6, 2, 5, 1, 6, 5, 1],
    melody: "3 . . 5 . 3 2 . | 1 . . . 6, . . . | 2 . . 4 . 3 2 . | 3 . . . - - - - | 5 . . 6 . 5 3 . | 2 . . 1 . 6, . . | 7, . 1 . 2 . 3 . | 1 . . . - - - -",
    bass: "R . . . 5 . . 3",
    drums: "k---s--k--k-s---",
  },
  // the atlas: wide and slow, a map unrolling
  atlas: {
    bpm: 80, steps: 8, root: 55, scale: "major", lead: "soft", bassSound: "sub", pad: "triad",
    chords: [1, 3, 4, 5, 6, 4, 5, 1],
    melody: "1 . . 5 . . 1' . | 7 . 5 . 3 . . . | 4 . . 6 . . 1' . | 2' . 1' . 5 . . . | 6 . . 5 . . 3 . | 4 . . 3 . . 2 . | 5 . . 2 . . 7, . | 1 . . . - - - -",
    bass: "R . . . . . 5 .",
    drums: "k-------s-------",
    arp: { pattern: [0, 1, 2, 1], gain: 0.016 },
  },
  // Welcome (home, story and any page without its own theme): one melody, two worlds. Hopeful and reassuring, a
  // rising line that settles home; never tense. Grounded = warm piano-ish keys over a soft pad and a light pulse.
  "welcome-real": {
    bpm: 88, steps: 8, root: 62, scale: "major", lead: "keys", bassSound: "sub", pad: "triad",
    chords: WELCOME_CHORDS,
    melody: WELCOME,
    bass: "R . . . 5 . . . | R . . . O . 5 .",
    drums: "k---c---k---c---",
  },
  // Approachable = the same tune, cute and bouncy: glockenspiel an octave up, a ukulele-ish strum, a skip in the step
  "welcome-cozy": {
    bpm: 100, steps: 8, root: 62, scale: "major", lead: "bell", leadOctave: 12, bassSound: "pluck", swing: 0.14, gain: 1.6,
    chords: WELCOME_CHORDS,
    melody: WELCOME,
    bass: "R - 5 - R - 5 -",
    drums: "k-c-s-cck-c-s-c-",
    arp: { sound: "uke", octave: 0, pattern: [0, null, 1, 2, null, 1, 2, null], gain: 0.045 },
  },
  // reading pages: broken chords, very quiet, no drums
  library: {
    bpm: 72, steps: 8, root: 60, scale: "major", lead: "keys", bassSound: "sub", pad: "triad", gain: 0.8,
    chords: [1, 4, 1, 5, 1, 2, 5, 1],
    melody: "1 . 3 . 5 . 3 . | 4 . 6 . 1' . 6 . | 5 . 3 . 1 . 3 . | 2 . . . 5, . . . | 1 . 3 . 5 . 1' . | 6 . 4 . 2 . 4 . | 3 . 5 . 2 . 7, . | 1 . . . - - - -",
    bass: "R . . . . . . .",
    drums: "",
  },
};

// ---------- compile ----------
const DEG = /^([b#]?)([1-7])([',]*)$/;
function degMidi(tok, root, scale) {
  const m = DEG.exec(tok);
  if (!m) throw new Error(`bad melody token "${tok}"`);
  const d = +m[2] - 1;
  const acc = m[1] === "b" ? -1 : m[1] === "#" ? 1 : 0;
  const oct = (m[3].match(/'/g) || []).length - (m[3].match(/,/g) || []).length;
  return root + scale[d] + acc + 12 * oct;
}
const scaleNote = (root, scale, i) => root + scale[((i % 7) + 7) % 7] + 12 * Math.floor(i / 7);
function chordTones(deg, root, scale) {
  const i = deg - 1;
  return [0, 2, 4, 6].map((k) => scaleNote(root, scale, i + k));
}
const bars = (s) => (s || "").split("|").map((b) => b.trim()).filter(Boolean);

// a line of tokens -> notes [{ step, len, tok }]; throws on a bar with the wrong number of steps
function parseLine(str, steps, name) {
  const out = [];
  let cur = null;
  bars(str).forEach((bar, bi) => {
    const toks = bar.split(/\s+/);
    if (toks.length !== steps) throw new Error(`${name} bar ${bi + 1} has ${toks.length} steps, wants ${steps}`);
    toks.forEach((t, si) => {
      const step = bi * steps + si;
      if (t === ".") { if (cur) cur.len++; return; }
      if (t === "-") { cur = null; return; }
      cur = { step, len: 1, tok: t };
      out.push(cur);
    });
  });
  return out;
}

export function compile(id) {
  const th = THEMES[id];
  if (!th) throw new Error(`no synth theme "${id}"`);
  const scale = SCALES[th.scale];
  if (!scale) throw new Error(`${id}: unknown scale ${th.scale}`);
  if (!LEADS[th.lead]) throw new Error(`${id}: unknown lead ${th.lead}`);
  if (!BASSES[th.bassSound]) throw new Error(`${id}: unknown bass ${th.bassSound}`);
  if (th.arp && !LEADS[th.arp.sound || "bell"]) throw new Error(`${id}: unknown arp sound ${th.arp.sound}`);
  const steps = th.steps;
  const mel = parseLine(th.melody, steps, `${id} melody`);
  const nBars = bars(th.melody).length;
  const total = nBars * steps;
  const chordAt = (bar) => th.chords[bar % th.chords.length];
  const melody = new Map(mel.map((n) => [n.step, { midi: degMidi(n.tok, th.root, scale), len: n.len }]));
  // bass: one or more bars, cycled over the melody's length
  const bassBars = bars(th.bass);
  const bassNotes = parseLine(th.bass, steps, `${id} bass`);
  const bass = new Map();
  for (let b = 0; b < nBars; b++) {
    const src = b % bassBars.length;
    const tones = chordTones(chordAt(b), th.root, scale);
    let low = tones[0] - 24;
    while (low > 52) low -= 12;
    while (low < 36) low += 12;
    const shift = low - tones[0];
    for (const n of bassNotes.filter((x) => Math.floor(x.step / steps) === src)) {
      const map = { R: tones[0], 3: tones[1], 5: tones[2], O: tones[0] + 12, L: tones[2] - 12 };
      if (!(n.tok in map)) throw new Error(`${id} bass: bad token "${n.tok}"`);
      bass.set(b * steps + (n.step % steps), { midi: map[n.tok] + shift, len: n.len });
    }
  }
  const drumBars = bars(th.drums);
  for (const d of drumBars) {
    if (d.length !== steps && d.length !== steps * 2) throw new Error(`${id} drums: bar "${d}" is ${d.length} chars, wants ${steps} or ${steps * 2}`);
    if (/[^kshct-]/.test(d)) throw new Error(`${id} drums: unknown hit in "${d}"`);
  }
  return { th, scale, steps, total, nBars, melody, bass, drumBars, chordAt, loopSeconds: (total * 60) / th.bpm / 2 };
}

// ---------- sounds ----------
const mtof = (m) => 440 * 2 ** ((m - 69) / 12);
const noiseCache = new WeakMap();
function noise(ctx) {
  let b = noiseCache.get(ctx);
  if (!b) {
    b = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    noiseCache.set(ctx, b);
  }
  return b;
}

function lead(ctx, out, midi, t, dur, p, gainMul = 1) {
  const f = mtof(midi);
  const env = ctx.createGain();
  const filt = ctx.createBiquadFilter();
  filt.type = "lowpass";
  filt.frequency.value = p.cutoff;
  filt.Q.value = 0.4;
  env.connect(filt).connect(out);
  const peak = p.gain * gainMul;
  let end;
  env.gain.setValueAtTime(0, t);
  env.gain.linearRampToValueAtTime(peak, t + p.attack);
  if (p.decay) {
    end = t + Math.max(p.decay, dur * 0.8);
    env.gain.exponentialRampToValueAtTime(0.0001, end);
  } else {
    const hold = Math.max(t + p.attack + 0.05, t + dur);
    env.gain.linearRampToValueAtTime(peak * p.sustain, t + p.attack + 0.05);
    env.gain.setValueAtTime(peak * p.sustain, hold);
    end = hold + p.release;
    env.gain.linearRampToValueAtTime(0, end);
  }
  let lfo = null;
  if (p.vibrato) {
    lfo = ctx.createOscillator();
    const depth = ctx.createGain();
    lfo.frequency.value = p.vibrato;
    depth.gain.setValueAtTime(0, t);
    depth.gain.linearRampToValueAtTime(f * 0.005, t + Math.min(0.4, dur));
    lfo.connect(depth);
    lfo.start(t);
    lfo.stop(end + 0.05);
    lfo._depth = depth;
  }
  for (const [wave, mult, g] of p.partials) {
    const o = ctx.createOscillator();
    o.type = wave;
    o.frequency.value = f * mult;
    if (lfo) lfo._depth.connect(o.frequency);
    const pg = ctx.createGain();
    pg.gain.value = g;
    o.connect(pg).connect(env);
    o.start(t);
    o.stop(end + 0.05);
  }
}

function bassNote(ctx, out, midi, t, dur, p) {
  const o = ctx.createOscillator();
  const env = ctx.createGain();
  const filt = ctx.createBiquadFilter();
  o.type = p.wave;
  o.frequency.value = mtof(midi);
  filt.type = "lowpass";
  filt.frequency.value = p.cutoff;
  env.gain.setValueAtTime(0, t);
  env.gain.linearRampToValueAtTime(p.gain, t + 0.012);
  const end = p.decay ? t + Math.min(p.decay, dur + p.release) : t + dur + p.release;
  if (p.decay) env.gain.exponentialRampToValueAtTime(0.0001, end);
  else { env.gain.setValueAtTime(p.gain * 0.85, t + Math.max(0.03, dur)); env.gain.linearRampToValueAtTime(0, end); }
  o.connect(filt).connect(env).connect(out);
  o.start(t);
  o.stop(end + 0.05);
}

function padChord(ctx, out, notes, t, dur) {
  for (const m of notes) {
    const o = ctx.createOscillator();
    const env = ctx.createGain();
    o.type = "sine";
    o.frequency.value = mtof(m);
    o.detune.value = (Math.random() - 0.5) * 8;
    env.gain.setValueAtTime(0, t);
    env.gain.linearRampToValueAtTime(0.022, t + Math.min(0.5, dur / 2));
    env.gain.setValueAtTime(0.022, t + dur);
    env.gain.linearRampToValueAtTime(0, t + dur + 0.6);
    o.connect(env).connect(out);
    o.start(t);
    o.stop(t + dur + 0.7);
  }
}

function hit(ctx, out, kind, t) {
  if (kind === "k" || kind === "t") {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    const [f0, f1, len, gain] = kind === "k" ? [110, 42, 0.22, 0.16] : [380, 240, 0.12, 0.06];
    o.frequency.setValueAtTime(f0, t);
    o.frequency.exponentialRampToValueAtTime(f1, t + len * 0.8);
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(g).connect(out);
    o.start(t);
    o.stop(t + len + 0.02);
    if (kind === "k") return;
  }
  const spec = { s: ["bandpass", 2000, 0.14, 0.045], h: ["highpass", 7000, 0.04, 0.02], c: ["highpass", 4500, 0.07, 0.018], t: ["bandpass", 3000, 0.03, 0.015] }[kind];
  if (!spec) return;
  const [type, freq, len, gain] = spec;
  const src = ctx.createBufferSource();
  src.buffer = noise(ctx);
  const f = ctx.createBiquadFilter();
  f.type = type;
  f.frequency.value = freq;
  f.Q.value = 0.7;
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(gain, t + 0.004);
  g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  src.connect(f).connect(g).connect(out);
  src.start(t, Math.random() * 0.5);
  src.stop(t + len + 0.02);
}

// ---------- the sequencer ----------
/** Start theme `id` on `ctx`, into `out` (a node the caller fades). Returns { stop }. */
export function play(ctx, id, out) {
  const C = compile(id);
  const { th, steps, total } = C;
  const bus = ctx.createGain();
  bus.gain.value = th.gain ?? 1;
  bus.connect(out);
  const L = LEADS[th.lead];
  const B = BASSES[th.bassSound];
  const stepDur = 60 / th.bpm / 2;
  const swing = th.swing || 0;
  let sub = 0;                         // sixteenth counter
  let next = ctx.currentTime + 0.08;
  const AHEAD = 0.18;

  function at(sixteenth, t) {
    const s = Math.floor(sixteenth / 2) % total;
    const half = sixteenth % 2;
    const bar = Math.floor(s / steps);
    const inBar = s % steps;
    const sw = s % 2 ? swing * stepDur : 0;
    const tt = t + sw * (half ? 0.5 : 1);
    if (!half) {
      const m = C.melody.get(s);
      if (m) lead(ctx, bus, m.midi + (th.leadOctave || 0), tt, m.len * stepDur, L);
      const b = C.bass.get(s);
      if (b) bassNote(ctx, bus, b.midi, tt, b.len * stepDur, B);
      if (inBar === 0 && th.pad) {
        const tones = chordTones(C.chordAt(bar), th.root, C.scale);
        let notes = th.pad === "drone" ? [th.root, th.root + 7] : th.pad === "seventh" ? tones : tones.slice(0, 3);
        notes = notes.map((n) => { let x = n - 12; while (x > 64) x -= 12; while (x < 48) x += 12; return x; });
        padChord(ctx, bus, notes, tt, steps * stepDur);
      }
    }
    if (C.drumBars.length) {
      const d = C.drumBars[bar % C.drumBars.length];
      const ch = d.length === steps * 2 ? d[inBar * 2 + half] : (half ? "-" : d[inBar]);
      if (ch && ch !== "-") hit(ctx, bus, ch, tt);
    }
    if (th.arp) {
      const tones = chordTones(C.chordAt(bar), th.root, C.scale);
      const pat = th.arp.pattern;
      const idx = pat[(inBar * 2 + half) % pat.length];
      const A = LEADS[th.arp.sound || "bell"];
      if (idx != null) lead(ctx, bus, tones[idx] + (th.arp.octave ?? 12), tt, stepDur * 0.5, A, th.arp.gain / A.gain);
    }
  }

  function tick() {
    if (ctx.state !== "running") return;
    if (next < ctx.currentTime) next = ctx.currentTime + 0.03;   // came back from a pause: don't burst to catch up
    while (next < ctx.currentTime + AHEAD) {
      at(sub, next);
      next += stepDur / 2;
      sub = (sub + 1) % (total * 2);
    }
  }
  tick();
  const timer = setInterval(tick, 30);
  return {
    stop() { clearInterval(timer); setTimeout(() => { try { bus.disconnect(); } catch { /* already gone */ } }, 1500); },
  };
}
