// The BODY adapter for today's 2D sprite (the world's actor canvas and puppet limbs). Tricks only call these
// methods, so the coming 3D model needs only its own body3d with the same shape (see README.md):
//   box(), hand("L"|"R"), eye("L"|"R"), set({ x, feet, rot, sx, sy, face, flip, alpha }), reach(L, R), legs(L, R),
//   over(fn), hop(to, lift), render(), tall
// x is the body's centre line, feet the y of the soles (document px). Not a behaviour.
import { puppet } from "../world/perch-kit.js";
import { leap } from "../world/flight.js";

export function body2d(actor, tween, tall, start) {
  const me = puppet(actor, tall), { small } = me;
  const leg = tall * 0.1;
  const st = { x: start.x, feet: start.feet, rot: 0, sx: 1, sy: 1, face: "idle", flip: false, alpha: 1 };
  let arms = null, legs, extra = null;
  // the puppet's state: centre of the body, the body leaning about its feet
  const state = () => {
    const h = small.h * st.sy, w = small.w * st.sx, half = h / 2 + leg;
    // free-floating (swimming, spinning in the air): turned about its own centre
    if (st.c) return { x: st.c.x, y: st.c.y, w, h, rot: st.rot, flip: st.flip, alpha: st.alpha };
    return { x: st.x + Math.sin(st.rot) * half, y: st.feet - Math.cos(st.rot) * half, w, h, rot: st.rot, flip: st.flip, alpha: st.alpha };
  };
  const pt = (p) => (typeof p === "function" ? p() : p);
  const B = {
    kind: "2d", tall, small, st,
    box() { const s = state(); return { x: s.x - s.w / 2, y: s.y - s.h / 2, w: s.w, h: s.h }; },
    /** where a hand is now: the arm's end if it reaches, else the mitt at its side */
    hand(side = "R") {
      const i = side === "R" ? 1 : 0, a = arms?.[i] && pt(arms[i]);
      return a || me.at(state(), i ? 1.04 : -0.04, 0.72, st.face);
    },
    shoulder(side = "R") { return me.at(state(), side === "R" ? 0.88 : 0.12, 0.56, st.face); },
    eye(side = "R") { return me.at(state(), side === "R" ? 0.64 : 0.36, 0.36, st.face); },
    head() { return me.at(state(), 0.5, 0.02, st.face); },
    set(o) { Object.assign(st, o); return B; },
    /** arm ends (points or functions returning points), null for a resting arm */
    reach(L, R) { arms = L || R ? [L || null, R || null] : null; return B; },
    legs(L, R) { legs = L === undefined ? undefined : [L, R]; return B; },
    /** extra drawing in front of the body (bubbles, steam), same document px */
    over(fn) { extra = fn; return B; },
    render() {
      const s = state();
      const a = arms && arms.map((p) => (p ? pt(p) : null));
      const lg = legs === undefined && st.c ? undefined : legs === undefined ? [0, 1].map((i) => ({ x: st.x + (i ? 1 : -1) * small.w * 0.17, y: st.feet })) : legs && legs.map((p) => (p ? pt(p) : null));
      me.draw(s, { face: st.face, arms: a, legs: lg, extra: extra ? (g, t) => extra(g, t) : undefined });
    },
    /** a jump to { x, feet } (and size: tall of the far end, for the hop in from full size) */
    async hop(to, lift = 30, { fromFull = null, toFull = null, settle = false } = {}) {
      const a = fromFull || { ...state(), feet: st.feet };
      const b = toFull || { x: to.x, y: to.feet - small.h / 2 - leg, w: small.w, h: small.h, rot: 0 };
      await leap(tween, actor, { x: a.x, y: a.y ?? a.feet - small.h / 2 - leg, w: a.w ?? small.w, h: a.h ?? small.h }, b, { lift, frame: 3, settle });
      if (!toFull) Object.assign(st, { x: to.x, feet: to.feet, rot: 0, sx: 1, sy: 1, c: null });
    },
  };
  return B;
}
