import { nutrientById } from "../data";

// Each friend links to one nutrient whose own food list in the atlas names that food. Greetings are invitations only:
// no claims, no numbers. Where each pairing was checked (src/atlas/data/, `foods[].food` on the nutrient):
//   mango    → vitamin-a      nutrients-vitamins.json     "Mango, ripe (Banganapalli)"
//   amla     → vitamin-c      nutrients-vitamins.json     "Amla (Indian gooseberry)"
//   lemon    → vitamin-c      nutrients-vitamins.json     "Lemon juice"
//   tomato   → lycopene       nutrients-bioactives.json   "Tomato paste", "Tomatoes cooked in oil (gravies, chutneys)"
//   carrot   → beta-carotene  nutrients-bioactives.json   "Carrot juice"
//   chickpea → iron           nutrients-minerals.json     "Bengal gram (chana), whole"
//   peapod   → polyamines     nutrients-bioactives.json   "Mushrooms, peas, spinach, broccoli and green beans"
//   banana   → potassium      nutrients-minerals.json     "Banana"
// Okra is left out on purpose: no nutrient in the atlas lists it as a source yet.
const ALL = {
  mango:    { name: "Mango",    nutrient: "vitamin-a",     label: "vitamin A",     hi: "Hello! I'm a mango. Come and see what vitamin A gets up to?" },
  amla:     { name: "Amla",     nutrient: "vitamin-c",     label: "vitamin C",     hi: "Hi! I'm amla. Want to see where vitamin C goes?" },
  lemon:    { name: "Lemon",    nutrient: "vitamin-c",     label: "vitamin C",     hi: "Psst, I'm a lemon. Shall we go and find vitamin C?" },
  tomato:   { name: "Tomato",   nutrient: "lycopene",      label: "lycopene",      hi: "Hey there! I'm a tomato. Have you met lycopene yet?" },
  carrot:   { name: "Carrot",   nutrient: "beta-carotene", label: "beta-carotene", hi: "Hi! I'm a carrot. Want to read about beta-carotene with me?" },
  chickpea: { name: "Chickpea", nutrient: "iron",          label: "iron",          hi: "Hello, I'm a chickpea! Come and look at iron?" },
  peapod:   { name: "Pea pod",  nutrient: "polyamines",    label: "polyamines",    hi: "Hi from the pea pod! Curious about polyamines?" },
  banana:   { name: "Banana",   nutrient: "potassium",     label: "potassium",     hi: "Hiya! I'm a banana. Shall we see where potassium goes?" },
};
// guard: never ship a friend whose nutrient has gone missing from the data
export const FRIENDS = Object.fromEntries(Object.entries(ALL).filter(([, f]) => nutrientById.has(f.nutrient)));

const INK = "var(--ink)";

function Face({ x, y, s = 1 }) {
  const e = 6 * s;
  return (
    <g className="ff-face">
      <ellipse cx={x - e - 3.6 * s} cy={y + 4 * s} rx={2.8 * s} ry={1.8 * s} className="ff-cheek" />
      <ellipse cx={x + e + 3.6 * s} cy={y + 4 * s} rx={2.8 * s} ry={1.8 * s} className="ff-cheek" />
      <g className="ff-eyes">
        <ellipse cx={x - e} cy={y} rx={1.9 * s} ry={2.4 * s} fill={INK} />
        <ellipse cx={x + e} cy={y} rx={1.9 * s} ry={2.4 * s} fill={INK} />
        <circle cx={x - e + 0.6 * s} cy={y - 0.9 * s} r={0.6 * s} fill="#fbf7ee" />
        <circle cx={x + e + 0.6 * s} cy={y - 0.9 * s} r={0.6 * s} fill="#fbf7ee" />
      </g>
      <path d={`M${x - 4 * s} ${y + 4.6 * s} Q${x + 0.4 * s} ${y + 8.6 * s} ${x + 4.2 * s} ${y + 4.4 * s}`} fill="none" stroke={INK} strokeWidth="1.6" strokeLinecap="round" />
    </g>
  );
}

// Stubby leaf arms. The right one waves, pivoting at the shoulder.
function Arms({ l, r }) {
  return (
    <>
      <g transform={`translate(${l[0]} ${l[1]})`}>
        <path className="ff-leaf" d="M0 0 C-5 -3 -11 -1 -14 4 C-8 7 -3 5 0 0 Z" />
      </g>
      <g transform={`translate(${r[0]} ${r[1]})`}>
        <g className="ff-wave">
          <path className="ff-leaf" d="M0 0 C5 -3 11 -1 14 4 C8 7 3 5 0 0 Z" />
        </g>
      </g>
    </>
  );
}

// Bodies: hand-placed curves, a misregistered shadow print behind each (risograph), flat inks.
const BODY = {
  mango: (
    <>
      <path className="ff-shadow" d="M30 12 C44 10 56 24 54 42 C52 60 40 70 28 68 C16 66 10 54 12 42 C14 30 20 26 24 20 C26 16 26 13 30 12 Z" />
      <path className="ff-body" fill="var(--g-mango)" d="M30 12 C44 10 56 24 54 42 C52 60 40 70 28 68 C16 66 10 54 12 42 C14 30 20 26 24 20 C26 16 26 13 30 12 Z" />
      <ellipse cx="41" cy="27" rx="8" ry="6" fill="var(--oxblood)" opacity="0.38" />
      <path d="M17 50 C18 57 22 62 27 64" fill="none" stroke="#fbf7ee" strokeWidth="2.4" strokeLinecap="round" opacity="0.6" />
      <path d="M30 12 C30 8 31 6 33 4" fill="none" stroke={INK} strokeWidth="1.6" strokeLinecap="round" />
      <path className="ff-leaf" d="M32 7 C38 2 46 3 50 6 C44 10 37 10 32 7 Z" />
    </>
  ),
  amla: (
    <>
      <path className="ff-shadow" d="M32 14 C46 13 56 24 56 40 C56 56 45 66 32 66 C18 66 8 56 8 40 C8 25 18 15 32 14 Z" />
      <path className="ff-body" fill="var(--g-amla)" d="M32 14 C46 13 56 24 56 40 C56 56 45 66 32 66 C18 66 8 56 8 40 C8 25 18 15 32 14 Z" />
      <path d="M23 17 C18 30 18 50 23 63 M41 17 C46 30 46 50 41 63" fill="none" stroke="var(--olive)" strokeWidth="1.1" opacity="0.4" />
      <path d="M15 32 C16 27 19 23 23 21" fill="none" stroke="#fbf7ee" strokeWidth="2.4" strokeLinecap="round" opacity="0.7" />
      <path d="M32 14 L33 8" fill="none" stroke={INK} strokeWidth="1.6" strokeLinecap="round" />
      <path className="ff-leaf" d="M33 9 C36 5 41 5 43 7 C40 10 36 10 33 9 Z" />
    </>
  ),
  lemon: (
    <>
      <path className="ff-shadow" d="M6 40 C8 38 10 37 12 36 C16 22 28 16 34 16 C44 16 54 24 55 36 C57 37 59 38 60 40 C59 42 57 43 55 44 C53 56 44 64 33 64 C22 64 14 56 12 44 C10 43 8 42 6 40 Z" />
      <path className="ff-body" fill="var(--g-lemon)" d="M6 40 C8 38 10 37 12 36 C16 22 28 16 34 16 C44 16 54 24 55 36 C57 37 59 38 60 40 C59 42 57 43 55 44 C53 56 44 64 33 64 C22 64 14 56 12 44 C10 43 8 42 6 40 Z" />
      <path d="M19 30 C21 25 25 22 29 21" fill="none" stroke="#fbf7ee" strokeWidth="2.4" strokeLinecap="round" opacity="0.7" />
      <circle cx="44" cy="54" r="0.9" fill={INK} opacity="0.3" /><circle cx="22" cy="50" r="0.9" fill={INK} opacity="0.3" />
      <path className="ff-leaf" d="M34 16 C36 10 42 8 46 9 C44 14 39 16 34 16 Z" />
    </>
  ),
  tomato: (
    <>
      <path className="ff-shadow" d="M32 18 C46 17 58 26 58 42 C58 58 46 67 32 67 C18 67 6 58 6 42 C6 27 18 18 32 18 Z" />
      <path className="ff-body" fill="var(--g-tomato)" d="M32 18 C46 17 58 26 58 42 C58 58 46 67 32 67 C18 67 6 58 6 42 C6 27 18 18 32 18 Z" />
      <path d="M13 36 C14 30 18 26 23 24" fill="none" stroke="#fbf7ee" strokeWidth="2.6" strokeLinecap="round" opacity="0.6" />
      <path d="M32 19 L32 10" fill="none" stroke={INK} strokeWidth="1.8" strokeLinecap="round" />
      <path className="ff-leaf" d="M32 18 L25 12 L29 19 L19 18 L28 22 L23 28 L32 23 L41 28 L36 22 L45 18 L35 19 L39 12 Z" />
    </>
  ),
  carrot: (
    <>
      <path d="M28 17 C25 9 21 5 16 3 M32 16 C32 9 33 5 35 1 M36 17 C40 10 44 7 49 6" fill="none" stroke="var(--olive)" strokeWidth="3" strokeLinecap="round" />
      <path className="ff-leaf" d="M18 6 C14 6 12 9 13 11 C16 11 18 9 18 6 Z M46 8 C50 6 53 8 53 10 C50 11 47 10 46 8 Z" />
      <path className="ff-shadow" d="M18 18 C26 15 38 15 46 18 C46 30 42 46 36 62 C34 68 31 70 30 66 C24 50 18 32 18 18 Z" />
      <path className="ff-body" fill="var(--g-carrot)" d="M18 18 C26 15 38 15 46 18 C46 30 42 46 36 62 C34 68 31 70 30 66 C24 50 18 32 18 18 Z" />
      <path d="M21 42 L26 42 M41 47 L36 48 M27 56 L31 56" fill="none" stroke={INK} strokeWidth="1.2" strokeLinecap="round" opacity="0.4" />
    </>
  ),
  chickpea: (
    <>
      <path className="ff-shadow" d="M30 16 C40 14 47 18 52 13 C52 20 56 26 56 36 C57 54 46 66 32 66 C18 66 8 56 8 40 C8 26 18 17 30 16 Z" />
      <path className="ff-body" fill="var(--g-chick)" d="M30 16 C40 14 47 18 52 13 C52 20 56 26 56 36 C57 54 46 66 32 66 C18 66 8 56 8 40 C8 26 18 17 30 16 Z" />
      <path d="M17 29 C21 25 25 25 29 27 M40 59 C44 57 46 53 47 49 M44 21 C46 23 48 25 49 28" fill="none" stroke={INK} strokeWidth="1.1" strokeLinecap="round" opacity="0.32" />
      <path d="M14 46 C15 52 18 56 22 59" fill="none" stroke="#fbf7ee" strokeWidth="2.4" strokeLinecap="round" opacity="0.6" />
    </>
  ),
  peapod: (
    <>
      <path d="M30 9 C28 3 35 0 35 5 C35 8 31 8 32 5" fill="none" stroke="var(--olive)" strokeWidth="1.5" strokeLinecap="round" />
      <path className="ff-shadow" d="M30 8 C42 10 50 26 48 44 C46 60 38 70 30 70 C24 70 18 62 18 46 C18 28 22 12 30 8 Z" />
      <path className="ff-body" fill="var(--g-pea)" d="M30 8 C42 10 50 26 48 44 C46 60 38 70 30 70 C24 70 18 62 18 46 C18 28 22 12 30 8 Z" />
      <path d="M31 10 C38 22 41 44 36 66" fill="none" stroke="var(--teal)" strokeWidth="1.2" opacity="0.5" />
      <path d="M41 20 A5 5 0 0 1 44 29 M45 33 A5 5 0 0 1 46 43 M45 47 A5 5 0 0 1 43 57" fill="none" stroke="var(--teal)" strokeWidth="1.1" opacity="0.45" />
      <path d="M22 30 C23 24 25 19 28 15" fill="none" stroke="#fbf7ee" strokeWidth="2.2" strokeLinecap="round" opacity="0.55" />
    </>
  ),
  banana: (
    <>
      <path className="ff-shadow" d="M40 6 C44 6 47 9 45 14 C54 26 56 44 48 58 C42 68 28 72 16 68 C13 66 14 63 18 63 C26 62 32 54 32 40 C32 28 33 20 36 14 C35 10 36 6 40 6 Z" />
      <path className="ff-body" fill="var(--g-banana)" d="M40 6 C44 6 47 9 45 14 C54 26 56 44 48 58 C42 68 28 72 16 68 C13 66 14 63 18 63 C26 62 32 54 32 40 C32 28 33 20 36 14 C35 10 36 6 40 6 Z" />
      <path d="M36 14 C40 26 41 46 34 60" fill="none" stroke="var(--ochre)" strokeWidth="1.1" opacity="0.5" />
      <path d="M37 8 L41 3 L45 6 L42 10 Z" fill="var(--ink-2)" />
    </>
  ),
};

// where the face and shoulders sit on each body (viewBox 0 0 64 76)
const RIG = {
  mango:    { face: [33, 43, 1],    l: [13, 50], r: [53, 48] },
  amla:     { face: [32, 41, 1],    l: [9, 48],  r: [55, 48] },
  lemon:    { face: [33, 39, 1],    l: [13, 50], r: [53, 50] },
  tomato:   { face: [32, 44, 1],    l: [7, 50],  r: [57, 50] },
  carrot:   { face: [32, 29, 0.85], l: [21, 38], r: [43, 38] },
  chickpea: { face: [31, 41, 1],    l: [9, 48],  r: [55, 46] },
  peapod:   { face: [30, 42, 0.9],  l: [19, 50], r: [47, 48] },
  banana:   { face: [42, 38, 0.72], l: [33, 46], r: [51, 44] },
};

export function FriendArt({ kind }) {
  const rig = RIG[kind];
  return (
    <svg viewBox="0 0 64 76" className="ff-art" aria-hidden="true" focusable="false">
      <g className="ff-bob">
        {BODY[kind]}
        <Face x={rig.face[0]} y={rig.face[1]} s={rig.face[2]} />
        <Arms l={rig.l} r={rig.r} />
        <path d="M24 70 L23 76 M40 70 L41 76" stroke={INK} strokeWidth="2" strokeLinecap="round" />
      </g>
    </svg>
  );
}
