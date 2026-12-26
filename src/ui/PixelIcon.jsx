// Pixel-art icons and stickers (10 × 10 bitmaps) that match the voxel mascots: food, movement and sleep motifs plus
// one per site section. <PixelIcon name="carrot" size={24} />; `sticker` adds the white die-cut outline.
// Each bitmap row is 10 characters; "." is transparent, every other letter is a colour from PAL.
const PAL = {
  k: "#2b2a26", w: "#ffffff", c: "#f6ead2", o: "#f08a2c", O: "#c45a14", g: "#5fae4a", G: "#2f7a35",
  y: "#f4c542", Y: "#d79b16", r: "#d9483b", R: "#a3302a", b: "#a0693a", B: "#6b4321", s: "#aab3bd", S: "#5f6871",
  u: "#4a78c9", U: "#2d4f8f", m: "#8a6cc9", p: "#f3a6b5",
};

const PX = {
  sprout: ["..........", "..gg..gg..", ".gGg..gGg.", ".ggGggGgg.", "...gGGg...", "....GG....", "....G.....", "..bbbbbb..", "..bBBBBb..", "...bbbb..."],
  book: ["..........", "..rrrrrrk.", ".rRrrrrrk.", ".rRrcccrk.", ".rRrrrrrk.", ".rRrcccrk.", ".rRrrrrrk.", ".rRrrrrrk.", ".rRwwwwwk.", "..kkkkkk.."],
  map: ["..........", ".gg.yy.uu.", ".gGyyYuUu.", ".ggyYyuuu.", ".gGyyyuUu.", ".ggyYyuuu.", ".gGyyyuUu.", ".ggyYyuuu.", ".gg.yy.uu.", ".........."],
  people: ["..w..w....", "...w..w...", ".rrrrrr...", ".rRrrrrrr.", ".rRrrrr.rr", ".rRrrrr.rr", ".rRrrrrrr.", ".rrrrrr...", "..rrrr....", ".........."],   // a mug: an object, not people
  joystick: ["....rr....", "...rRRr...", "...rRRr...", "....rr....", "....kk....", "....kk....", ".ssssssss.", "sSyySSrrSs", "sSSSSSSSSs", ".ssssssss."],
  runner: ["..........", "..........", "...kk.....", "..kwwk....", "..kwwkkk..", ".kwwwwwwk.", "kuuwwwwwwk", "kuuuuuuuuk", "kssssssssk", ".kkkkkkkk."],   // a sneaker: an object, not a person
  salt: ["...kkkk...", "..kwwwwk..", "..kskskk..", "..kwwwwk..", ".kwwwwwwk.", ".kwuuuuwk.", ".kwuuuuwk.", ".kwwwwwwk.", ".kwwwwwwk.", "..kkkkkk.."],
  chili: ["......gg..", ".....gG...", "....rrg...", "...rrRr...", "..rrRrr...", ".rrRrr....", ".rRrr.....", "rrRr......", "rrr.......", "rr........"],
  spoon: ["........bb", ".......bBb", ".......bb.", "......bb..", ".....bb...", "....bb....", "...bb.....", "..bbbb....", ".bbBBbb...", "..bbbb...."],
  tiffin: ["..kkkkkk..", ".kyyyyyyk.", ".kkkkkkkk.", ".kgggggGk.", ".kkkkkkkk.", ".krrrrrRk.", ".kkkkkkkk.", ".kbbbbbBk.", ".kkkkkkkk.", ".........."],
  bubble: ["..........", ".kkkkkkkk.", "kcccccccck", "kcckkcccck", "kckcckccck", "kckkkkccck", "kckcckccck", "kcccccccck", ".kkkkkkkk.", "..kk......"],
  carrot: ["......g.g.", ".....gGg..", "....ooGg..", "...oOoo...", "...ooOo...", "..oOoo....", "..ooo.....", ".oOo......", ".oo.......", "o........."],
  dumbbell: ["..........", "..........", "SS......SS", "SsS....SsS", "SsSkkkkSsS", "SsSkkkkSsS", "SsS....SsS", "SS......SS", "..........", ".........."],
  moon: ["...yyyy...", "..yyY...w.", ".yyY......", ".yY....w..", ".yY.......", ".yY.....w.", ".yyY....y.", "..yyYyyyy.", "...yyyyy..", ".........."],
  bowl: ["..w...w...", "...w...w..", "..w...w...", ".yyyyyyyy.", "bYyyyyyyYb", "bbbbbbbbbb", ".bBBBBBBb.", "..bbbbbb..", "...BBBB...", ".........."],
  egg: ["..........", "...cccc...", "..cccccc..", ".cccccccc.", ".ccyyyycc.", ".cyyYYyyc.", ".ccyyyycc.", ".cccccccc.", "..cccccc..", "...cccc..."],
  heart: ["..........", ".rr...rr..", "rrRr.rRrr.", "rwrrrrrrr.", "rrrrrrrrr.", ".rrrrrrr..", "..rrrrr...", "...rrr....", "....r.....", ".........."],
  star: ["....y.....", "....y.....", "...yYy....", "yyyyYyyyy.", ".yyYYYyy..", "..yyYyy...", "..yy.yy...", ".yy...yy..", ".y.....y..", ".........."],
};

// merge horizontal runs of one colour into single rects so each icon is a handful of nodes
const RECTS = {};
for (const [name, rows] of Object.entries(PX)) {
  const out = [];
  rows.forEach((row, y) => {
    for (let x = 0; x < row.length; ) {
      const ch = row[x];
      let w = 1;
      while (x + w < row.length && row[x + w] === ch) w++;
      if (ch !== ".") out.push([x, y, w, PAL[ch]]);
      x += w;
    }
  });
  RECTS[name] = out;
}

export const PIXEL_NAMES = Object.keys(PX);

export default function PixelIcon({ name, size = 20, sticker = false, label, className = "", style }) {
  const rects = RECTS[name] || RECTS.sprout;
  return (
    <svg className={`rl-px${sticker ? " rl-px-sticker" : ""} ${className}`} width={size} height={size} viewBox="0 0 10 10"
      shapeRendering="crispEdges" style={style} role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      {rects.map(([x, y, w, f], i) => <rect key={i} x={x} y={y} width={w} height={1} fill={f} />)}
    </svg>
  );
}
