// relish-sprite-tricks' one file in the world: offers "swim" and one behaviour per letter trick ("trick-<name>") to
// the planner, and starts the tap nudge. Everything else lives in ../tricks/ (see its README for the contract).
// The planner's gates hold for all of these: calm, reduced motion, hidden tab, a card up, the sentence being read.
import { canClone, cloneLayer } from "../tricks/clones.js";
import { body2d } from "../tricks/body2d.js";
import { makeKit, stages, borrow, clamp } from "../tricks/kit.js";
import { keepOut } from "../tricks/safe.js";
import { swimSpots, swim } from "../tricks/swim.js";
import { markSeen, seenTricks } from "../tricks/seen.js";
import { startNudge } from "../tricks/nudge.js";
import { LIBRARY } from "../tricks/library/index.js";
import { MIN_BODY } from "./room.js";

const TALL = () => clamp(Math.round(innerWidth < 720 ? 46 : 54), MIN_BODY, 60);
const watchOf = (el) => () => { const r = el.getBoundingClientRect(); return [r.left + scrollX, r.top + scrollY]; };
const unionRect = (rs, pad) => ({
  left: Math.min(...rs.map((r) => r.left)) - pad, right: Math.max(...rs.map((r) => r.right)) + pad,
  top: Math.min(...rs.map((r) => r.top)) - pad, bottom: Math.max(...rs.map((r) => r.bottom)) + pad,
});
const fromRect = (ctx, full) => (ctx.from ? { left: ctx.from.x - full, right: ctx.from.x + full, top: ctx.from.y - full, bottom: ctx.from.y + full } : null);

// the first time a trick is seen on this device: a small count by the head ("new! 4 of 17")
async function badge(k, name) {
  const { first, count } = markSeen(name);
  if (!first) return;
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
      const tall = TALL(), outs = keepOut(), found = [];
      for (const st of stages(map, tall, tall * (t.width || 2), outs).slice(0, 10)) {
        if (opts.in && !st.line.el.closest(opts.in)) continue;
        const chars = borrow(map, st, t.want, { pair: t.pair });
        if (chars) found.push({ el: st.line.el, stage: st, chars, tall });
        if (found.length >= 4) break;
      }
      return found;
    },
    plan(c) { return { stage: c.stage, chars: c.chars, tall: c.tall, area: c.stage.rect, watch: watchOf(c.stage.line.el) }; },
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
        await k.homeAll();             // anything a trick left out goes home
        await badge(k, t.name);
        await leave(body, actor, p.from);
        return { silent: !p.from };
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
  plan(c) { return { spot: c.spot, tall: clamp(Math.round(c.spot.lh * 1.7), MIN_BODY, 56), area: c.spot.rect, watch: watchOf(c.spot.el) }; },
  bounds(p, ctx) {
    const rs = [p.spot.rect];
    const f = fromRect(ctx, ctx.cell);
    if (f) rs.push(f);
    return unionRect(rs, p.tall * 1.8);
  },
  async run(p, { actor, tween }) {
    const layer = cloneLayer();
    try {
      const home = p.from ? { x: p.from.x, y: p.from.y } : null;
      const body = body2d(actor, tween, p.tall, { x: p.spot.left, feet: p.spot.y });
      const k = makeKit({ body, layer, tween, stage: { x: p.spot.left, feet: p.spot.y, rect: p.spot.rect } });
      await swim(k, p.spot, home, actor.full);
      await badge(k, "swim");
      return { silent: !p.from };
    } finally {
      layer.restore();
    }
  },
  // once, when the world starts: the tap nudge, the dev picker (?tricks=lab) and a console handle
  setup(api) {
    const stops = [startNudge()];
    const names = ["swim", ...LIBRARY.map((t) => "trick-" + t.name)];
    window.__gdTricks = { names, play: (n, o = {}) => api.play(n.startsWith("trick-") || n === "swim" ? n : "trick-" + n, { allowKey: true, ...o }), seen: seenTricks };
    if (/[?&]tricks=lab\b/.test(location.search)) import("../tricks/lab.js").then((m) => stops.push(m.mountLab(api, names, LIBRARY))).catch(() => {});
    return () => { stops.forEach((f) => f?.()); delete window.__gdTricks; };
  },
};

export default [swimAct, ...LIBRARY.map(letterAct)];
