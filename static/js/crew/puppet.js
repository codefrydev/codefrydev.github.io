/**
 * What the drawings of the crew share: a little geometry, and poses that melt into one another.
 *
 * Every figure is drawn facing right, in units of its own, with 0,0 on the ground between its feet. An angle of
 * a limb is 0 when it hangs straight down, and grows as it swings forward.
 */
export const TAU = Math.PI * 2;
export const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
export const mix = (a, b, t) => a + (b - a) * t;
export const smooth = (t) => t * t * (3 - 2 * t);
export const ramp = (v, from, to) => smooth(clamp((v - from) / (to - from), 0, 1));
export const toward = (v, goal, by) => (v < goal ? Math.min(goal, v + by) : Math.max(goal, v - by));
export const between = (lo, hi) => lo + Math.random() * (hi - lo);
export const oneOf = (list) => list[Math.floor(Math.random() * list.length)];
export const deg = (rad) => ((rad * 180) / Math.PI).toFixed(1);
export const n1 = (v) => v.toFixed(1);

/** A point turned about 0,0, clockwise as seen on the screen. */
export const turned = (x, y, a) => ({ x: x * Math.cos(a) - y * Math.sin(a), y: x * Math.sin(a) + y * Math.cos(a) });

/** The end of a bone. */
export const along = (from, length, a) => ({ x: from.x + Math.sin(a) * length, y: from.y + Math.cos(a) * length });

/** How far the first bone turns away from the straight line, so that two of them span this distance. */
function opening(first, second, far) {
  const d = clamp(far, Math.abs(first - second) + 0.5, first + second - 0.05);
  return Math.acos(clamp((first * first + d * d - second * second) / (2 * first * d), -1, 1));
}

/** The joint between two bones from a to b. bend 1 is a knee, which points forward; -1 is an elbow. */
export function joint(a, b, first, second, bend) {
  const line = Math.atan2(b.x - a.x, b.y - a.y);
  return along(a, first, line + bend * opening(first, second, Math.hypot(b.x - a.x, b.y - a.y)));
}

/** The two angles of an arm whose hand is at a point: the shoulder, and how far the elbow is bent. */
export function reach(shoulder, hand, first, second) {
  const elbow = joint(shoulder, hand, first, second, -1);
  const upper = Math.atan2(elbow.x - shoulder.x, elbow.y - shoulder.y);
  let bent = Math.atan2(hand.x - elbow.x, hand.y - elbow.y) - upper;
  while (bent < 0) bent += TAU;
  return [upper, bent > Math.PI * 1.2 ? 0 : bent];
}

/**
 * Walking and running. ph goes from 0 to 1 while both feet take a step. gait: on, the share of that time a foot is
 * on the ground; far, how far the body gets; lift; toe and heel, from the ankle. The answer is where the ankle is
 * and how the foot is turned. While a foot is down it moves back exactly as fast as the body moves on.
 */
export function footfall(ph, { on, far, lift, toe, heel, ankle, roll = 0.6, strike = 0.35 }) {
  const range = on * far;
  const down = (u) => {
    const x = range * (0.5 - u);
    const tip = u < 0.18 ? -strike * (1 - u / 0.18) : roll * ramp(u, 0.55, 1);
    const pivot = tip > 0 ? toe : -heel;
    const p = turned(-pivot, -ankle, tip);
    return { x: x + pivot + p.x, y: p.y, turn: tip };
  };
  ph -= Math.floor(ph);
  if (ph < on) return down(ph / on);
  const q = (ph - on) / (1 - on);
  const a = down(1);
  const b = down(0);
  const t = smooth(q);
  return { x: mix(a.x, b.x, t), y: mix(a.y, b.y, t) - Math.sin(q * Math.PI) * lift, turn: mix(a.turn, b.turn, smooth(clamp(q * 1.25, 0, 1))) };
}

/** Finds the moving parts of a drawing, and writes to them only what has changed. */
export function partsOf(root) {
  const part = {};
  root.querySelectorAll('[data-p]').forEach((el) => (part[el.dataset.p] = el));
  const drawn = {};
  return {
    part,
    set(name, attr, value) {
      const key = `${name} ${attr}`;
      if (drawn[key] === value) return;
      drawn[key] = value;
      part[name].setAttribute(attr, value);
    },
    show(name, on) {
      this.set(name, 'visibility', on ? 'visible' : 'hidden');
    },
  };
}

/**
 * The pose a figure is in. Going from one to the next, it starts from wherever its limbs are at that moment.
 * poses[name](time) answers with numbers for the joints, and words (mouth, hand, prop) that change at once.
 */
export function poser(poses) {
  let name = null;
  let from = null;
  let since = 0;
  let lasts = 1;
  let last = null;
  return {
    get name() {
      return name;
    },
    be(next, ticks, now) {
      // The robot has no crouch, and nobody but the dog can bow
      if (next === name || !poses[next]) return;
      from = last;
      name = next;
      since = now;
      lasts = ticks;
    },
    at(now, how) {
      const p = poses[name](now - since, how);
      const t = from ? (now - since) / lasts : 1;
      if (t < 1) {
        const by = smooth(clamp(t, 0, 1));
        Object.keys(p).forEach((key) => {
          if (typeof p[key] === 'number' && typeof from[key] === 'number') p[key] = mix(from[key], p[key], by);
        });
      } else {
        from = null;
      }
      last = p;
      return p;
    },
  };
}
