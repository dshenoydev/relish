// Playing with letters. The page's words are never changed: the guide copies one glyph's look and place from a Range,
// hides the original with a CSS custom highlight (paint only: copy, search, screen readers and layout see the same
// text), plays with a solid 3D copy, and puts it back. Any scroll, resize, tab change or fault restores it at once.
import { Vector3 } from "three";
import { makeLetter } from "./letter3d.js";
import { burst } from "../moves.js";
import { CRUMBS } from "./support.js";

export const canPlay = () => !!(window.CSS?.highlights && window.Highlight);

// ---- which letters may be touched: only in plain lowercase words (so never a name), never near a number, unit, dose or
// warning, and never on the sentence being read
const OFF = "a,button,input,select,textarea,label,code,sup,sub,table,nav,footer,[data-gd-safe],[data-gd-safe-on],.ar2-care,.sf-card,.help-card,[data-gd-key],[data-no-gloss],[aria-hidden=true],[contenteditable]";
const NEVER = new Set(("mg mcg gram grams kilo kilos litre litres liter liters cup cups spoon spoons teaspoon tablespoon unit units dose doses dosage percent half quarter "
  + "one two three four five six seven eight nine ten dozen twice once daily weekly monthly hour hours minute minutes day days week weeks month months year years "
  + "not never stop avoid warning danger allergy allergic emergency urgent doctor call help risk harm toxic poison raw weight calorie calories fat diet lose").split(" "));
const CARE = /\b(allerg|emergency|helpline|overdose|poison|suicid|choking|warning|do not|never\b|call 9|call 1)/i;

/** Letters on screen that are fair game, as { range, ch, rect, word, el }. */
export function letters(root = document.querySelector("main"), { want, skip } = {}) {
  const out = [];
  if (!root) return out;
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const el = node.parentElement;
    if (!el || el.closest(OFF) || (skip && el.closest(skip))) continue;
    const box = el.getBoundingClientRect();
    if (box.bottom < 70 || box.top > innerHeight - 90 || !box.width) continue;
    if (CARE.test(el.closest("p,li,h1,h2,h3,figcaption,div")?.textContent.slice(0, 600) || "")) continue;
    const cs = getComputedStyle(el);
    if (cs.visibility === "hidden" || +cs.opacity === 0 || parseFloat(cs.fontSize) < 14 || cs.textTransform !== "none") continue;
    const words = [...node.data.matchAll(/\S+/g)];
    words.forEach((m, i) => {
      const bare = m[0].replace(/[.,;:!?]+$/, "");
      if (!/^[a-z]{3,}$/.test(bare) || NEVER.has(bare)) return;
      if (/\d/.test((words[i - 1]?.[0] || "") + (words[i + 1]?.[0] || ""))) return;
      for (let j = 0; j < m[0].length; j++) {
        const ch = m[0][j];
        if (want ? !want.includes(ch) : !/[a-z]/.test(ch)) continue;
        const range = document.createRange(); range.setStart(node, m.index + j); range.setEnd(node, m.index + j + 1);
        const rect = range.getBoundingClientRect();
        if (rect.width < 3 || rect.top < 70 || rect.bottom > innerHeight - 90) continue;
        out.push({ range, ch, rect, word: bare, el, size: parseFloat(cs.fontSize) });
      }
    });
  }
  return out;
}

export const WANT = { tug: "oaegsbdpq", peek: "o", balance: "tldhkbf", lean: "ldhkbt", juggle: "oaecs", dust: ".", give: "gaeosk" };
export const KINDS = Object.keys(WANT);

// ---- a tiny timeline that any scroll or resize can cut off
function timeline(stage) {
  const live = new Set();
  let dead = false, each = null;
  stage.frame((dt) => {
    for (const t of live) {
      t.at += dt * 1000;
      const u = Math.min(1, t.at / t.ms);
      t.fn(u);
      if (u >= 1) { live.delete(t); t.done(); }
    }
    each?.(dt);
  });
  return {
    tween(ms, fn = () => {}) { return new Promise((done, fail) => { if (dead) return fail(new Error("cut")); live.add({ ms, fn, done, fail, at: 0 }); }); },
    each(fn) { each = fn; },
    cut() { if (dead) return; dead = true; live.forEach((t) => t.fail(new Error("cut"))); live.clear(); each = null; },
    get dead() { return dead; },
  };
}
const io = (u) => u * u * (3 - 2 * u);
const out = (u) => 1 - (1 - u) ** 3;
const back = (u) => 1 + 2.7 * (u - 1) ** 3 + 1.7 * (u - 1) ** 2;
const mix = (a, b, u) => a + (b - a) * u;
const Z = 0.78;   // letters are held in front of the body

/**
 * Play one trick. home: { x, y, size } = the guide's cell in page pixels, where it starts and ends.
 * pick: from letters(). Returns { done: Promise<boolean>, stop() }; the text is always restored.
 */
export function perform(stage, kind, pick, home, { body = "cardamom", other = null, onTap } = {}) {
  const who = Symbol("trick"), host = document.createElement("div");
  host.className = "gd-stage"; host.setAttribute("aria-hidden", "true"); host.dataset.trick = kind;
  document.body.appendChild(host);
  const release = stage.attach(host, who);
  const time = timeline(stage);
  const made = [];
  const picks = [pick, other].filter(Boolean);
  const size = home.size, sx = scrollX, sy = scrollY;

  const cleanup = () => {
    time.cut();
    window.CSS?.highlights?.delete("gd-gone");
    made.forEach((l) => { stage.scene.remove(l.group); l.group.userData.dispose(); });
    made.length = 0;
    window.removeEventListener("scroll", onScroll);
    window.removeEventListener("resize", stop);
    document.removeEventListener("visibilitychange", stop);
    window.removeEventListener("keydown", onKey);
    release(); host.remove();
  };
  function stop() { cleanup(); }
  const onScroll = () => { if (Math.abs(scrollX - sx) + Math.abs(scrollY - sy) > 3) stop(); };
  const onKey = (e) => { if (e.key === "Escape") stop(); };

  const run = async () => {
    if (document.hidden) throw new Error("cut");      // nobody is looking: lift nothing
    const page = (r) => ({ x: r.left + scrollX, y: r.top + scrollY, w: r.width, h: r.height, cx: r.left + scrollX + r.width / 2, cy: r.top + scrollY + r.height / 2 });
    const at = page(pick.range.getBoundingClientRect());
    const vw = document.documentElement.clientWidth;
    // which side of the letter the guide stands on: the one with room
    const side = at.cx - 0.83 * size > -0.18 * size ? 1 : -1;      // 1: the letter is on its right
    const spot = { x: at.cx - (side > 0 ? 0.83 : 0.17) * size, y: at.y - 0.77 * size };
    spot.x = Math.max(-0.2 * size, Math.min(spot.x, vw - 0.8 * size));
    if (kind === "balance") { spot.x = at.cx - size / 2; spot.y = at.y - 0.86 * size; }
    // one canvas round everything that will be drawn, never wider than the page
    const x0 = Math.max(0, Math.min(home.x, spot.x, at.x - 80) - size * 0.25), x1 = Math.min(vw, Math.max(home.x, spot.x, at.x) + size * 1.25);
    const y0 = Math.max(0, Math.min(home.y, spot.y, at.y) - size * 0.9), y1 = Math.max(home.y + size, spot.y + size, at.y + 60) + size * 0.15;
    const pos = { x: home.x, y: home.y };
    const put = () => stage.moveCell(pos.x - x0, pos.y - y0);
    stage.layout({ x: x0, y: y0, w: x1 - x0, h: y1 - y0 }, { x: pos.x - x0, y: pos.y - y0, size });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", stop);
    document.addEventListener("visibilitychange", stop);
    window.addEventListener("keydown", onKey);

    const hop = async (to, ms = 620) => {
      const from = { ...pos };
      stage.play("hop");
      stage.lookAt(Math.sign(to.x - from.x), 0, ms);
      await time.tween(ms, (u) => {
        // a thrown body: steady across, a parabola up and down; the shadow runs along the ground under it
        const v = Math.max(0, Math.min(1, (u - 0.16) / 0.68)), air = 4 * v * (1 - v) * size * 0.28;
        pos.x = mix(from.x, to.x, v); pos.y = mix(from.y, to.y, v) - air;
        stage.hover(air); put();
      });
    };
    const dir = () => ({ x: side, y: -0.75 });

    // a solid copy lying exactly on the printed letter
    const copy = (p) => {
      const l = makeLetter(p.ch, getComputedStyle(p.el));
      if (!l) throw new Error("no glyph");
      const r = page(p.range.getBoundingClientRect());
      const base = r.y + (l.ascent / (l.ascent + l.descent)) * r.h;
      l.home = { x: r.x + l.ink.x, y: base + l.ink.y };            // page px of the ink's centre
      l.at = { x: l.home.x, y: l.home.y, s: 1, rx: 0, ry: 0, rz: 0, sx: 1, sy: 1, z: 0.05 };
      l.range = p.range; l.ch = p.ch; l.group.visible = false;
      stage.scene.add(l.group); made.push(l);
      return l;
    };
    const place = (l) => {
      const a = l.at, g = l.group, u = stage.unit(a.z);
      stage.toWorld(a.x - x0, a.y - y0, a.z, g.position);
      g.quaternion.copy(stage.camera.quaternion);
      g.rotateZ(a.rz); g.rotateY(a.ry); g.rotateX(a.rx);
      g.scale.set(u * a.s * a.sx, u * a.s * a.sy, u * a.s);
    };
    const lift = () => {   // swap the printed letter for the solid one
      const h = new window.Highlight(...made.map((l) => l.range));
      made.forEach((l) => { l.group.visible = true; place(l); });
      CSS.highlights.set("gd-gone", h);
    };
    const redraw = () => made.forEach((l) => { if (l.range.toString() !== l.ch) stop(); else place(l); });

    const main = copy(pick);
    const second = kind === "juggle" && other ? copy(other) : null;
    time.each(redraw);
    const big = (l, k = 0.34) => Math.min(5, Math.max(1.2, (size * k) / Math.max(10, l.height)));
    // where the guide's hand is now, in page px
    const hand = (S = side > 0 ? "R" : "L") => { const h = stage.boneAt("hand_" + S); return { x: h.x + x0 + (S === "R" ? 1 : -1) * size * 0.05, y: h.y + y0 - size * 0.09 }; };
    const flyTo = (l, to, ms, { arc = 0, ry = 0, rx = 0, ease = io } = {}) => {
      const from = { ...l.at };
      return time.tween(ms, (u) => {
        const v = ease(u), t = typeof to === "function" ? to() : to;
        for (const k of ["x", "y", "s", "z"]) if (t[k] !== undefined) l.at[k] = mix(from[k], t[k], v);
        l.at.y -= Math.sin(Math.min(1, u) * Math.PI) * arc;
        l.at.ry = mix(from.ry, t.ry ?? 0, v) + ry * v * Math.PI * 2;
        l.at.rx = mix(from.rx, t.rx ?? 0, v) + rx * v * Math.PI * 2;
        l.at.rz = mix(from.rz, t.rz ?? 0, v); l.at.sx = mix(from.sx, 1, v); l.at.sy = mix(from.sy, 1, v);
      });
    };
    const settle = async (l) => {   // home again, with a small bounce
      await flyTo(l, { ...l.home, s: 1, z: 0.05 }, 300, { arc: size * 0.12, ry: 1, ease: out });
      const y = l.home.y;
      await time.tween(220, (u) => { const b = Math.sin(u * Math.PI * 2) * (1 - u); l.at.y = y - Math.max(0, b) * 7; l.at.sy = 1 - Math.max(0, -b) * 0.3; l.at.sx = 1 + Math.max(0, -b) * 0.2; });
      Object.assign(l.at, { y, sx: 1, sy: 1, ry: 0, rx: 0 });
    };
    const pop = (l) => burst(l.at.x, l.at.y, body, false, CRUMBS[body]);
    const pluck = async (l) => {    // reach, take hold, pull: it resists, then gives
      stage.play("reach", dir());
      await time.tween(300);
      lift();
      stage.stop("reach"); stage.play("tug", dir());
      const { x, y } = l.home;
      await time.tween(380, (u) => {
        const pull = io(u) * (0.75 + 0.25 * Math.sin(u * 14));
        l.at.x = x - side * pull * 7; l.at.y = y - pull * 9;
        l.at.sy = 1 + pull * 0.42; l.at.sx = 1 - pull * 0.18; l.at.rz = side * Math.sin(u * 40) * 0.12 * u;
      });
      pop(l);
      stage.stop("tug");
    };

    await hop(spot);

    if (kind === "tug" || kind === "juggle" || kind === "peek" || kind === "give") {
      await pluck(main);
      stage.play("hold");
      await flyTo(main, () => ({ ...hand("R"), s: big(main), z: Z }), 220, { ry: 1, ease: back });
    }
    if (kind === "tug") {
      await time.tween(300, (u) => { const h = hand("R"); main.at.x = h.x; main.at.y = h.y; main.at.ry = io(u) * Math.PI * 2; main.at.rx = Math.sin(u * Math.PI * 2) * 0.35; });
      stage.stop("hold"); stage.play("toss");
      const from = hand("R");
      await time.tween(440, (u) => { main.at.x = from.x; main.at.y = from.y - 4 * u * (1 - u) * Math.max(10, Math.min(size * 0.55, from.y - scrollY - 90));  /* never up behind the top bar */ main.at.rx = io(u) * Math.PI * 2; });
      stage.play("reach", dir());
      await settle(main);
      stage.stop("reach");
    } else if (kind === "peek") {
      // held up to one eye like a spyglass: the eye looks through the hole
      stage.stop("hold"); stage.play("reach", { x: 0.3, y: 0.4 });
      const eye = () => { const e = stage.boneAt("pupil_R"); return { x: e.x + x0, y: e.y + y0, s: (size * 0.3) / Math.max(8, main.height), z: 1.0 }; };
      await flyTo(main, eye, 260);
      await time.tween(600, (u) => { const e = eye(); main.at.x = e.x + Math.sin(u * 9) * 2; main.at.y = e.y; main.at.rz = Math.sin(u * 7) * 0.1; });
      stage.play("proud");
      await time.tween(250);
      stage.stop("reach"); stage.play("reach", dir());
      await settle(main);
      stage.stop("reach");
    } else if (kind === "give") {
      // handed to the reader: it grows and waits; a tap spins it, then it goes home either way
      stage.stop("hold"); stage.play("point", { x: side, y: -0.2 });
      const near = { x: pos.x + size * (side > 0 ? 0.95 : 0.05), y: pos.y + size * 0.55, s: big(main, 0.42), z: 1.1 };
      await flyTo(main, near, 300, { ry: 1 });
      const tap = document.createElement("button");
      tap.type = "button"; tap.className = "gd-take"; tap.setAttribute("aria-label", "Spin the letter");
      Object.assign(tap.style, { left: `${near.x - 34}px`, top: `${near.y - 34}px` });
      document.body.appendChild(tap);
      let tapped = false;
      tap.addEventListener("click", () => { tapped = true; onTap?.(); });
      try {
        const y = near.y;
        for (let i = 0; i < 15 && !tapped; i++) await time.tween(100, (u) => { main.at.y = y + Math.sin((i + u) * 0.35) * 5; main.at.ry = Math.sin((i + u) * 0.22) * 0.5; });
      } finally { tap.remove(); }
      if (tapped) { stage.play("cheer"); await flyTo(main, near, 600, { ry: 2 }); }
      stage.stop("point"); stage.play("reach", dir());
      await settle(main);
      stage.stop("reach");
    } else if (kind === "juggle" && second) {
      lift();
      const c = hand("R"), a = { x: pos.x + size * 0.2, y: c.y }, b = { x: pos.x + size * 0.8, y: c.y };
      await flyTo(second, { x: a.x, y: a.y, s: big(second, 0.2), z: Z }, 220, { arc: Math.min(size * 0.3, 24), ry: 1 });
      stage.stop("hold"); stage.play("clap");
      const s0 = main.at.s;
      await time.tween(900, (u) => {
        const t = u * Math.PI * 2;
        [main, second].forEach((l, i) => {
          const q = t + i * Math.PI;
          l.at.x = mix(a.x, b.x, (1 - Math.cos(q)) / 2); l.at.y = c.y - Math.abs(Math.sin(q)) * Math.max(14, Math.min(size * 0.62, c.y - scrollY - 90));
          l.at.ry = q * 1.3; l.at.rz = Math.sin(q) * 0.4; l.at.s = mix(l === main ? s0 : big(second, 0.2), big(l, 0.2), Math.min(1, u * 5)); l.at.z = Z;
        });
      });
      stage.play("proud");
      await Promise.all([settle(main), settle(second)]);
    } else if (kind === "lean") {
      stage.play("reach", dir()); await time.tween(360); lift();
      const { x, y } = main.home, foot = main.height / 2, tilt = (a) => { main.at.rz = a; main.at.x = x - Math.sin(a) * foot; main.at.y = y + (1 - Math.cos(a)) * foot; };
      stage.stop("reach"); stage.play("think");
      await time.tween(520, (u) => tilt(-side * back(u) * 0.42));
      await time.tween(600);
      stage.stop("think"); stage.play("tug", dir());
      await time.tween(760, (u) => tilt(-side * 0.42 * (1 - io(u)) - Math.sin(u * 22) * 0.03 * (1 - u)));
      stage.stop("tug"); tilt(0); pop(main); stage.play("proud");
      await time.tween(700);
    } else if (kind === "balance") {
      lift();
      const { x, y } = main.home, foot = main.height / 2;
      // feet right on top of the ink, wherever this typeface puts it
      const perch = y - foot - size * 0.875 + size * 0.025, was = pos.y;
      await time.tween(200, (u) => { pos.y = mix(was, perch, u * u); put(); });
      pop(main);
      const from = { ...pos };
      await time.tween(2000, (u) => {
        const a = Math.sin(u * 17) * 0.27 * Math.sin(u * Math.PI);
        main.at.rz = a; main.at.x = x - Math.sin(a) * foot; main.at.y = y + (1 - Math.cos(a)) * foot;
        stage.turn.z = a; pos.x = from.x - Math.sin(a) * (main.height + size * 0.05); pos.y = from.y + (1 - Math.cos(a)) * main.height; put();
      });
      stage.turn.z = 0; stage.play(pos.y - scrollY > size * 0.6 ? "cheer" : "proud"); await time.tween(1400);
    } else if (kind === "dust") {
      stage.play("dust", dir());
      for (let i = 0; i < 3; i++) { await time.tween(260); burst(main.home.x, main.home.y - 4, body, false, "#cbbd92"); }
      lift();
      await time.tween(420, (u) => { main.at.s = 1 + Math.sin(u * Math.PI) * 1.4; main.at.ry = u * Math.PI * 4; main.at.z = 0.05 + Math.sin(u * Math.PI) * 0.6; });
      stage.play("proud"); await time.tween(600);
    }

    window.CSS.highlights.delete("gd-gone"); made.forEach((l) => { l.group.visible = false; });
    await hop(home);
  };

  const done = run().then(() => true, (e) => { if (e.message !== "cut") console.warn("letter play stopped:", e.message); return false; }).finally(cleanup);
  return { done, stop, host };
}

void Vector3;

/** Would the guide, standing by this letter, sit on a button, a link or the bubble? Then pick another letter. */
export function clearOfControls(pick, size) {
  const cx = pick.rect.left + pick.rect.width / 2, side = cx - 0.83 * size > -0.18 * size ? 1 : -1;
  const x = cx - (side > 0 ? 0.83 : 0.17) * size, y = pick.rect.top - 0.77 * size;
  const me = { l: x + size * 0.25, r: x + size * 0.75, t: y + size * 0.16, b: y + size * 0.87 };
  return ![...document.querySelectorAll("button, a[href], summary, .gd-bubble, .gd-bar")].some((el) => {
    if (el.matches(".gd-poke")) return false;
    const q = el.getBoundingClientRect();
    return q.width && q.left < me.r && q.right > me.l && q.top < me.b && q.bottom > me.t;
  }) && me.t > 60;
}
