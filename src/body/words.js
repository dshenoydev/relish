// Words for the digestion simulator, in both worlds (Grounded `real`, Approachable `cozy`). Same facts in both.
// No numbers are typed here: scripts/body/check-rates.mjs fails on a free-standing digit in these strings. Each organ's
// job cites the rates.json entries it rests on (`src`), which the Sources fold lists.
import { RATE } from "./sim.js";

export const ORGANS = {
  brain: {
    name: { real: "Brain", cozy: "Brain" }, src: ["brain-glucose"],
    job: { real: `Uses about ${RATE["brain-glucose"].value}% of the body's energy at rest, day and night.`, cozy: `Your brain uses about ${RATE["brain-glucose"].value}% of your resting energy, even while you sleep.` },
  },
  mouth: {
    name: { real: "Mouth", cozy: "Mouth" }, src: ["uniprot-amy1a", "chew-haber", "chew-ranawana"],
    job: { real: "Teeth break the fruit into pieces and saliva wets them; salivary amylase starts on any starch. Chewing more makes smaller pieces.", cozy: "Teeth chop, saliva splashes, and an enzyme starts on starch. More chewing, smaller bits." },
  },
  oesophagus: {
    name: { real: "Oesophagus", cozy: "Food pipe" }, src: ["oes-transit"],
    job: { real: `Waves of muscle push each swallow down; the whole swallow of solid food takes about ${RATE["oes-transit"].value} to ${RATE["oes-transit"].valueMax} seconds.`, cozy: `A squeeze-wave slides each swallow down in about ${RATE["oes-transit"].value} to ${RATE["oes-transit"].valueMax} seconds.` },
  },
  stomach: {
    name: { real: "Stomach", cozy: "Stomach" }, src: ["gastric-emptying"],
    job: { real: `Churns the pieces into chyme and lets it out a little at a time, over about ${RATE["gastric-emptying"].value} to ${RATE["gastric-emptying"].valueMax} hours for a meal.`, cozy: `A churning bag that lets food out bit by bit, over about ${RATE["gastric-emptying"].value} to ${RATE["gastric-emptying"].valueMax} hours.` },
  },
  pancreas: {
    name: { real: "Pancreas", cozy: "Pancreas" }, src: ["uniprot-gck"],
    job: { real: "Senses rising glucose (glucokinase in its beta cells) and releases insulin, which tells liver, muscle and fat to take glucose up.", cozy: "The sugar sensor: when glucose rises it sends out insulin, the 'come and get it' signal." },
  },
  small: {
    name: { real: "Small intestine", cozy: "Small intestine" }, src: ["uniprot-si", "uniprot-sglt1", "uniprot-glut5", "uniprot-glut2", "fat-lymph", "si-transit", "fructose-mice"],
    job: { real: "Where nearly everything is absorbed. Sucrase splits sucrose; SGLT1 brings glucose in, GLUT5 fructose, GLUT2 lets them out to the portal vein. Fat goes to the lymph instead.", cozy: "The long, twisty absorber. Little doors let glucose and fructose in and pass them to the blood; fat takes the lymph road." },
  },
  liver: {
    name: { real: "Liver", cozy: "Liver" }, src: ["taylor-liver", "fructose-fate", "circulation"],
    job: { real: "First stop for blood from the gut. Stores glucose as glycogen and turns much of the fructose into glucose and other fuels.", cozy: "The first stop. Saves glucose as glycogen and turns most fructose into fuel the body can use." },
  },
  heart: {
    name: { real: "Heart", cozy: "Heart" }, src: ["circulation"],
    job: { real: "Pumps the blood that carries what was absorbed to every organ; it beats faster when you move.", cozy: "The delivery pump: it sends the goodies everywhere, faster when you move." },
  },
  muscle: {
    name: { real: "Muscle", cozy: "Muscles" }, src: ["muscle-uptake", "glycogen-muscle-share", "fuel-mix"],
    job: { real: "Takes up glucose and stores it as glycogen. Working muscle pulls in much more, through GLUT4, even without extra insulin.", cozy: "Muscles grab glucose and stash it. When they work, they grab way more, no insulin needed." },
  },
  adipose: {
    name: { real: "Adipose tissue", cozy: "Fat stores" }, src: ["fat-store", "dnl-after-glycogen"],
    job: { real: "The long-term store. Takes in dietary fat; makes fat from carbohydrate mainly when glycogen is already full; gives fuel back between meals.", cozy: "The long-term pantry: tucks fat away and hands fuel back between meals." },
  },
  kidneys: {
    name: { real: "Kidneys", cozy: "Kidneys" }, src: ["renal-threshold", "renal-sglt", "urine-glucose"],
    job: { real: `Filter the blood and take back all the glucose, unless blood glucose rises above about ${RATE["renal-threshold"].value} mg/dL. They make urine from water and waste, not from spare energy.`, cozy: `Blood cleaners. They catch all the sugar and send it back unless blood sugar goes over about ${RATE["renal-threshold"].value} mg/dL. Spare energy is never flushed.` },
  },
  colon: {
    name: { real: "Colon", cozy: "Colon" }, src: ["scfa-cummings", "colon-transit", "transit-varies", "fao-fibre"],
    job: { real: "Microbes ferment the fibre into short-chain fatty acids (SCFA), which you absorb; the colon takes back water, and the rest leaves.", cozy: "Gut microbes feast on the fibre and make SCFA for you; water gets soaked back up; the rest says bye." },
  },
};
// labels in 3D, top to bottom
export const ORGAN_ORDER = ["brain", "mouth", "oesophagus", "heart", "liver", "stomach", "pancreas", "small", "colon", "kidneys", "adipose", "muscle"];

export const TEAM = {
  title: { real: "How the organs work as a team", cozy: "The team" },
  body: {
    real: "Mouth and stomach break food down, the small intestine absorbs it, the liver sorts it, the heart delivers it, muscle and fat store or burn it, the kidneys keep it, and the colon's microbes get the fibre. Tap an organ.",
    cozy: "Chop, churn, absorb, sort, deliver, burn or save, and the microbes get the fibre. Tap any organ to meet it.",
  },
};

export const CHEW_WORDS = { quick: { real: "Quick", cozy: "Gulp" }, normal: { real: "Normal", cozy: "Normal" }, thorough: { real: "Thorough", cozy: "Slow" } };
export const ACT_WORDS = { rest: { real: "Resting", cozy: "Chilling" }, walk: { real: "Walking", cozy: "Walking" }, lift: { real: "Lifting", cozy: "Lifting" } };
export const PORTION_WORDS = { half: { real: "Half a portion", cozy: "half" }, one: { real: "One portion", cozy: "one" }, two: { real: "Two portions", cozy: "two" } };

// ledger rows: id (sim.ledgerAt), colour key (body.css .bd-k-*), emoji (Approachable only), flag = a model output
export const LEDGER_ROWS = [
  { id: "gut", key: "gut", emoji: "🍎", label: { real: "Still in the gut", cozy: "Still on the trip" } },
  { id: "fibreLost", key: "lost", emoji: "💨", label: { real: "Fibre energy you never get (gas, heat, microbes)", cozy: "Fibre energy the microbes keep" } },
  { id: "tef", key: "heat", emoji: "🔥", label: { real: "Thermic effect: heat of digesting and storing", cozy: "Heat from digesting" }, flag: true },
  { id: "pool", key: "glucose", emoji: "🩸", label: { real: "In the blood, not yet used", cozy: "Floating in the blood" }, flag: true },
  { id: "burned", key: "now", emoji: "⚡", label: { real: "Burned for energy", cozy: "Burned for go-power" }, flag: true },
  { id: "gly", key: "gly", emoji: "🔋", label: { real: "Stored as glycogen", cozy: "Saved as glycogen" }, flag: true },
  { id: "fat", key: "stored", emoji: "🧈", label: { real: "Stored as fat", cozy: "Tucked into the fat store" }, flag: true },
  { id: "build", key: "amino", emoji: "🧱", label: { real: "Amino acids used for building", cozy: "Used to build and repair" }, flag: true },
  { id: "urine", key: "urine", emoji: "🚽", label: { real: "Glucose in urine", cozy: "Sugar in pee" } },
];
