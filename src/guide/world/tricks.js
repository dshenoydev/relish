// relish-sprite-tricks' one file in the world: offers "swim" and one behaviour per letter trick ("trick-<name>") to
// the planner, and starts the tap nudge. Everything else lives in ../tricks/ (see its README for the contract).
// The planner's gates hold for all of these: calm, reduced motion, hidden tab, a card up, the sentence being read.
import { sfx } from "../tricks/sfx.js";
import { canClone, cloneLayer } from "../tricks/clones.js";
import { body2d } from "../tricks/body2d.js";
import { makeKit, stages, homeStage, coverStages, borrow, clamp } from "../tricks/kit.js";
import { keepOut } from "../tricks/safe.js";
import { swimSpots, swim } from "../tricks/swim.js";
import { markSeen, seenTricks } from "../tricks/seen.js";
import { startNudge } from "../tricks/nudge.js";
import { LIBRARY } from "../tricks/library/index.js";
import { MIN_BODY } from "./room.js";

const TALL = () => clamp(Math.round(innerWidth < 720 ? 54 : 60), MIN_BODY, 64);
const watchOf = (el) => () => { const r = el.getBoundingClientRect(); return [r.left + scrollX, r.top + scrollY]; };
const unionRect = (rs, pad) => ({
  left: Math.min(...rs.map((r) => r.left)) - pad, right: Math.max(...rs.map((r) => r.right)) + pad,
  top: Math.min(...rs.map((r) => r.top)) - pad, bottom: Math.max(...rs.map((r) => r.bottom)) + pad,
});
const fromRect = (ctx, full) => (ctx.from ? { left: ctx.from.x - full, right: ctx.from.x + full, top: ctx.from.y - full, bottom: ctx.from.y + full } : null);

const HINT = {
  still: "Reduced motion is on (this device or browser) or a calm level is set; tricks stay off then.",
  busy: "A card, sheet or dialog is open; close it and try again.",
  "no candidate": "No safe room on screen; scroll to a paragraph of body text and try again.",
};

// the first time a trick is seen on this device: a small count by the head ("new! 4 of 17")
async function badge(k, name) {
  const { first, count } = markSeen(name);
  if (!first) return;
  sfx("ta");
  await k.act(1100, (u) => { k.body.set({ face: "cheer" }); k.say(`new! ${count} of ${LIBRARY.length + 1}`, u); });
  k.say(null);
}

/** the hop in from where the real sprite stands (full size), or a fade in if it is off screen */
async function arrive(body, actor, from, to) {
  const full = from ? { x: from.x, y: from.y, w: actor.full.w, h: actor.full.h } : null;
  await body.hop(to, 36, { fromFull: full || { x: to.x, y: to.feet - body.small.h / 2 - body.tall * 0.1, w: body.small.w, h: body.small.h } });
}
async function leave(body, actor, from) {
  if (!from) return;
  await body.hop(null, 40, { toFull: { x: from.x, y: from.y, w: actor.full.w, h: actor.full.h, rot: 0 }, settle: true });
}

function letterAct(t) {
  return {
    name: "trick-" + t.name,
    title: t.title,
    maxMs: 16000,
    // tricks this device has not seen yet come up more often, so a returning visitor meets something new
    get weight() { return seenTricks()[t.name] ? 0.3 : 1.1; },
    features(map, ctx, opts = {}) {
      if (!canClone()) return [];
      const tall = TALL(), outs = keepOut(), found = [], width = tall * (t.width || 2);
      // blank paper first; else where the sprite already stands; else, only when the reader asked, on the words
      let spots = stages(map, tall, width, outs).slice(0, 10);
      if (!spots.length && ctx.from) spots = [homeStage(ctx.from, { w: ctx.cell * 0.7, h: ctx.cell * 0.7 }, width)];
      if (!spots.length && opts.cover) spots = coverStages(map, tall, width, outs).slice(0, 10);
      for (const st of spots) {
        if (opts.in && st.line && !st.line.el.closest(opts.in)) continue;
        const chars = borrow(map, st, t.want, { pair: t.pair });
        if (chars) found.push({ el: st.line?.el || null, stage: st, chars, tall });
        if (found.length >= 4) break;
      }
      return found;
    },
    plan(c) { return { stage: c.stage, chars: c.chars, tall: c.tall, area: c.stage.rect, watch: c.stage.line ? watchOf(c.stage.line.el) : undefined }; },
    bounds(p, ctx) {
      const rs = [p.stage.rect, ...p.chars.map((c) => c.rect)];
      const f = fromRect(ctx, ctx.cell);
      if (f) rs.push(f);
      return unionRect(rs, p.tall * 1.6);
    },
    async run(p, { actor, tween }) {
      const layer = cloneLayer();
      try {
        const L = p.chars.map((c) => layer.clone(c));
        const body = body2d(actor, tween, p.tall, { x: p.stage.x, feet: p.stage.feet });
        const k = makeKit({ body, layer, tween, stage: p.stage });
        await arrive(body, actor, p.from, { x: p.stage.x, feet: p.stage.feet });
        await t.run(k, L);
        sfx("pop");
        await k.homeAll();             // anything a trick left out goes home
        await badge(k, t.name);
        await leave(body, actor, p.from);
        return { silent: !p.from };
      } catch (e) {
        if (e.message !== "cut") console.warn("sprite trick", t.name, e.stack);
        throw e;
      } finally {
        layer.restore();               // cut or done: the printed letters show, the copies go
      }
    },
  };
}

const swimAct = {
  name: "swim",
  title: "Swims through a paragraph; the letters part like water and drift back",
  maxMs: 14000,
  get weight() { return seenTricks().swim ? 0.5 : 1.2; },
  features(map, ctx, opts = {}) {
    if (!canClone()) return [];
    return swimSpots(map).filter((s) => !opts.in || s.el.closest(opts.in)).slice(0, 4).map((spot) => ({ el: spot.el, spot }));
  },
  plan(c) { return { water: c.spot, tall: clamp(Math.round(c.spot.lh * 1.7), MIN_BODY, 56), area: c.spot.rect, watch: watchOf(c.spot.el) }; },
  bounds(p, ctx) {
    const rs = [p.water.rect];
    const f = fromRect(ctx, ctx.cell);
    if (f) rs.push(f);
    return unionRect(rs, p.tall * 1.8);
  },
  async run(p, { actor, tween }) {
    const layer = cloneLayer();
    try {
      const home = p.from ? { x: p.from.x, y: p.from.y } : null;
      const body = body2d(actor, tween, p.tall, { x: p.water.left, feet: p.water.y });
      const k = makeKit({ body, layer, tween, stage: { x: p.water.left, feet: p.water.y, rect: p.water.rect } });
      await swim(k, p.water, home, actor.full);
      await badge(k, "swim");
      return { silent: !p.from };
    } catch (e) {
      if (e.message !== "cut") console.warn("sprite trick swim", e.stack);
      throw e;
    } finally {
      layer.restore();
    }
  },
  // once, when the world starts: the tap nudge, the dev picker (?tricks=lab) and a console handle
  setup(api) {
    const stops = [startNudge()];
    const names = ["swim", ...LIBRARY.map((t) => "trick-" + t.name)];
    window.__gdTricks = { names, play: (n, o = {}) => api.play(n.startsWith("trick-") || n === "swim" ? n : "trick-" + n, { allowKey: true, cover: true, ...o }).then((r) => {
      // a refusal is an answer, not an error: say it, so a tester sees "still" (reduced motion or calm), "busy" (a card or
      // sheet is open) or "no candidate" (no room here: scroll to body text) instead of a trick that silently never came
      if (r && !r.ok) console.info(`sprite trick ${n}: not now (${r.reason}).`, HINT[r.reason] || "");
      return r;
    }), seen: seenTricks, why };
    if (/[?&]tricks=lab\b/.test(location.search)) import("../tricks/lab.js").then((m) => stops.push(m.mountLab(api, names, LIBRARY))).catch(() => {});
    return () => { stops.forEach((f) => f?.()); delete window.__gdTricks; };
  },
};

/** Testing: why a trick finds no place on the screen as it is now (counts at each rule). Nothing is drawn. */
async function why(name = "binoculars") {
  const { prepare } = await import("./map.js");
  const { free } = await import("./room.js");
  const { fair, careful, OFF } = await import("../tricks/safe.js");
  const map = await prepare();
  if (!map) return { map: null };
  const tall = TALL(), outs = keepOut(), v = map.view;
  const t = LIBRARY.find((x) => x.name === name.replace(/^trick-/, ""));
  const n = { lines: map.lines.length, keepOut: outs.length, view: v, off: 0, geom: 0, notFree: 0, keptOut: 0, stages: 0 };
  for (const line of map.lines) {
    if (line.el.closest(OFF)) { n.off++; continue; }
    const feet = line.bottom - (line.bottom - line.top) * 0.2;
    for (const side of [1, -1]) {
      const width = tall * (t?.width || 2), left = side > 0 ? line.right + 6 : line.left - 6 - width;
      const rect = { left, right: left + width, top: feet - tall * 1.9, bottom: feet + 4 };
      if (rect.left < v.left + 4 || rect.right > v.right - 4 || rect.top < v.top + 12 || rect.bottom > v.bottom - 36) { n.geom++; continue; }
      if (!free(map, rect)) { n.notFree++; continue; }
      if (outs.some((q) => rect.left < q.right && rect.right > q.left && rect.top < q.bottom && rect.bottom > q.top)) { n.keptOut++; continue; }
      n.stages++;
    }
  }
  const chars = map.chars(/[a-z]/);
  n.stagesAll = stages(map, tall, tall * (t?.width || 2), outs).length;
  const cs = coverStages(map, tall, tall * (t?.width || 2), outs);
  n.cover = cs.length;
  n.bigControls = [...document.querySelectorAll("main :is(button, summary, label, input, select, textarea, a[href])")].map((e) => [e, e.getBoundingClientRect()]).filter(([, r]) => r.width * r.height > 12000 && r.bottom > 0 && r.top < innerHeight).slice(0, 6).map(([e, r]) => `${e.tagName}.${e.className} ${Math.round(r.width)}x${Math.round(r.height)}@${Math.round(r.top)}`);
  n.outsList = outs.slice(0, 10).map((q) => [Math.round(q.left), Math.round(q.top - scrollY), Math.round(q.right - q.left), Math.round(q.bottom - q.top)]);
  n.borrow = t ? cs.slice(0, 5).map((st) => !!borrow(map, st, t.want, { pair: t.pair })) : null;
  n.chars = chars.length; n.fair = fair(chars).length;
  n.careBlocks = [...new Set(chars.map((c) => c.el.closest("p,li,h1,h2,h3,div")))].filter((b) => b && careful(b)).length;
  n.paras = swimSpots(map, outs).length;
  // per paragraph near the screen: why the swim would or would not take it
  n.swimWhy = [...document.querySelectorAll("main p, main li")].filter((p) => { const r = p.getBoundingClientRect(); return r.bottom > 60 && r.top < innerHeight; }).slice(0, 8).map((p) => {
    const qs = map.lines.filter((q) => q.el === p || p.contains(q.el));
    const r = p.getBoundingClientRect();
    return { t: p.textContent.slice(0, 30), lines: qs.length, top: Math.round(r.top), h: Math.round(r.height), off: !!p.closest(OFF), care: careful(p), key: !!p.querySelector("[data-gd-key]"), size: getComputedStyle(p).fontSize };
  });
  n.blocks = map.blocks.length;
  n.sampleLine = map.lines[0] && { tag: map.lines[0].el.tagName, cls: map.lines[0].el.className, off: !!map.lines[0].el.closest(OFF) };
  return n;
}

export default [swimAct, ...LIBRARY.map(letterAct)];
