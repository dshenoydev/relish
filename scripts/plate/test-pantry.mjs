#!/usr/bin/env node
// The pantry (more-foods.json + world-foods.json): does a name people would type find a food, for every cuisine and diet?
// Also: no meat word behind a vegan mark, every dish ingredient resolves, missing stays missing.  node scripts/plate/test-pantry.mjs
import fs from "node:fs";
const J = (f) => JSON.parse(fs.readFileSync(new URL("../../src/plate/build/" + f, import.meta.url), "utf8"));
const core = J("foods.json").foods, world = J("world-foods.json"), more = J("more-foods.json");
const name = new Map([...core.map((f) => [f.k, [f.name, ...f.aka]]), ...[...world.foods, ...more.foods].map((f) => [f[0], [f[1], ...f[8].split("|")]])]);
for (const [k, v] of Object.entries(more.alias)) name.get(k)?.push(...v.split("|"));
const norm = (s) => s.toLowerCase().normalize("NFKD").replace(/[^a-z0-9 ]+/g, "").replace(/s\b/g, "");
const N = [...name.values()].map((l) => l.map(norm));
const WANT = {
  American: "cheeseburger;hot dog;macaroni cheese;pancakes;buffalo wings;clam chowder;cornbread;meatloaf;grits;biscuits and gravy;pulled pork;apple pie;bagel;philly cheesesteak;jambalaya;gumbo;lobster roll;tater tots;coleslaw;peanut butter and jelly;hush puppy;collard greens;chili;waffle;brownie",
  Vegan: "tofu;tempeh;seitan;soy milk;oat milk;vegan cheese;vegan mayonnaise;veggie burger;hummus;falafel;jackfruit;edamame;almond butter;vegan sausage;impossible burger;beyond burger;scrambled tofu;vegan chili;nutritional yeast",
  Mexican: "taco;burrito;tamale;pozole;mole;guacamole;quesadilla;enchilada;elote;horchata;nopales;chilaquiles", Caribbean: "jerk chicken;callaloo;roti;ackee;plantain;mofongo;oxtail;rice and beans;tostones;conch",
  "West African": "jollof rice;egusi;fufu;suya;okra stew;waakye;moi moi;puff puff;akara;groundnut stew", "East African": "injera;doro wat;teff;ugali;misir wat;shiro",
  "Middle Eastern": "shawarma;tabbouleh;labneh;baba ganoush;kibbeh;halva;baklava;dolma;fattoush;mansaf;tahini;kebab;shakshuka;ful medames",
  "East Asian": "ramen;sushi;kimchi;bibimbap;dim sum;mapo tofu;congee;miso soup;tteokbokki;char siu;natto;soba;mochi;bao;kimbap", "South-East Asian": "pho;banh mi;pad thai;adobo;rendang;satay;laksa;som tam;lumpia;nasi goreng;sinigang;halo halo;tom yum;durian",
  "South Asian": "dosa;idli;poha;upma;momo;dhokla;vada pav;pav bhaji;nihari;haleem;appam;puttu;rasam;khichdi;thepla;undhiyu;litti;ragi;jalebi;gulab jamun;paneer tikka;chole bhature;kothu roti;hilsa;bhorta;pesarattu;sabudana khichdi",
  European: "pierogi;borscht;paella;gazpacho;schnitzel;moussaka;risotto;ratatouille;haggis;gnocchi;sauerkraut;goulash;crepe;herring;spanakopita;bratwurst;tzatziki", "Latin American": "arepa;ceviche;empanada;pupusa;feijoada;pao de queijo;chimichurri;quinoa;yuca;acai;lomo saltado;churros",
  Indigenous: "fry bread;poi;salmon jerky;wild rice;seal;caribou;bison;acorn;agutuk;blue corn;three sisters", Pacific: "spam musubi;poke;kalua pork;taro;kava;breadfruit", Jewish: "matzo ball soup;latke;challah;gefilte fish;kugel;brisket;babka",
  Rare: "dragon fruit;rambutan;mangosteen;kangaroo;alligator;frog legs;ostrich;crickets;snail;sea urchin;octopus;bitter melon;moringa;amaranth;purslane;cherimoya;soursop;lotus root;seaweed;quail egg;emu;jicama;sea cucumber",
};
let hit = 0, all = 0; const gone = [];
for (const [c, list] of Object.entries(WANT)) { const miss = list.split(";").filter((t) => { const w = norm(t).split(" "); return !N.some((l) => l.some((n) => w.every((x) => n.split(" ").some((y) => y.startsWith(x))))); }); const t = list.split(";").length; all += t; hit += t - miss.length; gone.push(...miss); console.log(`${c}: ${t - miss.length}/${t}${miss.length ? "  missing: " + miss.join(", ") : ""}`); }
console.log(`${hit}/${all} everyday names find a food`);
const fail = [];
if (hit / all < 0.95) fail.push("under 95% of names found");
const vegan = new Set(more.diet.v.split(" ")), veg = new Set(more.diet.l.split(" "));
const ANIMAL = /\b(chicken|beef|pork|ham|bacon|turkey|lamb|mutton|goat|venison|salmon|tuna|shrimp|prawns?|crab|lobster|shark|piranha|hare|duck|cheeseburger|mcchicken|anchovy|gelatin|lard)\b/i, MILK = /\b(milk|cheese|yogurt|honey|ghee|paneer)\b|\beggs?\b/i, PLANT = /soy|coconut|almond|rice milk|oat milk|cashew|without|no meat|honeydew|soybean|crabapple|vegan|mushroom|^egg, duck/i;
for (const [set, re, what] of [[vegan, ANIMAL, "vegan"], [vegan, MILK, "vegan"], [veg, ANIMAL, "vegetarian"]]) for (const k of set) { const n = name.get(k)?.[0]; if (!n) fail.push(`${what} mark on unknown ${k}`); else if (re.test(n) && !PLANT.test(n)) fail.push(`${what}: ${n}`); }
for (const s of more.shelves) { if (new Set(s.foods).size !== s.foods.length) fail.push(`repeat on ${s.id}`); for (const k of s.foods) if (!name.has(k)) fail.push(`${s.id}: ${k}`); }
for (const [k, ing] of Object.entries(more.ing)) for (const [i, g] of ing) if (!name.has(i) || !(g > 0)) fail.push(`${k}: ingredient ${i}`);
for (const f of more.foods) if (f[5].length !== more.keys.length || f[5][0] == null || f[5][0] > 905 || f[5].some((v) => v != null && (!Number.isFinite(v) || v < 0))) fail.push(`numbers: ${f[1]}`);
const keys = [...world.foods, ...more.foods].map((f) => f[0]); if (new Set(keys).size !== keys.length) fail.push("repeated keys");
console.log(fail.length ? fail.slice(0, 40).join("\n") : `pantry ok: ${name.size} foods, ${vegan.size} vegan, ${veg.size} vegetarian, ${Object.keys(more.ing).length} worked-out dishes`);
process.exit(fail.length ? 1 : 0);
