/**
 * The ladybug's body: where her feet are, how her wings unfold, and how the light falls on her. What she does
 * and where she goes is in ladybug.js; the drawing itself is in layouts/partials/ladybug.html.
 *
 * tick() moves her on by a sixtieth of a second. draw() paints her anywhere between the last two ticks, so she
 * moves at the same speed, and smoothly, on every screen.
 *
 * Her feet hold still on the page while her body passes over them. That is what makes it a walk: a foot is
 * lifted only when it has been left behind, and she always stands on the other three.
 */

/** Her size on the page, in pixels: a hundred units of the drawing. The same as in ladybug.css. */
export const SIZE = 46;
const PX = SIZE / 100;

/** From the middle of her body to her mouth, in pixels. */
export const MOUTH = 45 * PX;

/** The lamp is up and to the left of the screen, whichever way she faces. */
const LIGHT = { x: -0.5, y: -0.87 };

/**
 * The left legs, front to back, in units of the drawing. home: where the foot stands. air, tuck: where it is in
 * flight and when she pulls it in. late: the back foot lifts first and the front one last.
 */
const LEFT = [
  { hip: [-12, -18], home: [-32, -40], air: [-17, -45], tuck: [-13, -29], femur: 18, tibia: 18, late: 0.24 },
  { hip: [-18, -3], home: [-47, 1], air: [-43, 9], tuck: [-25, 3], femur: 18, tibia: 17, late: 0.12 },
  { hip: [-15, 13], home: [-37, 41], air: [-25, 53], tuck: [-18, 27], femur: 20, tibia: 21, late: 0 },
];

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const mix = (a, b, t) => a + (b - a) * t;
const smooth = (t) => t * t * (3 - 2 * t);
const toward = (v, goal, by) => (v < goal ? Math.min(goal, v + by) : Math.max(goal, v - by));
const turned = (x, y, a) => ({ x: x * Math.cos(a) - y * Math.sin(a), y: x * Math.sin(a) + y * Math.cos(a) });
const n1 = (v) => v.toFixed(1);

/** The joint between two bones that reach from a to b, on the outer side of the body. */
function knee(ax, ay, bx, by, first, second, side) {
  const dx = bx - ax;
  const dy = by - ay;
  const far = Math.hypot(dx, dy) || 1;
  const d = Math.min(far, first + second - 0.5);
  const along = clamp((first * first - second * second + d * d) / (2 * d), 0, first);
  const out = Math.sqrt(Math.max(0, first * first - along * along));
  let nx = -dy / far;
  let ny = dx / far;
  if (nx * side < 0) {
    nx = -nx;
    ny = -ny;
  }
  return { x: ax + (dx / far) * along + nx * out, y: ay + (dy / far) * along + ny * out };
}

export function createRig(root) {
  const part = {};
  root.querySelectorAll('[data-lb]').forEach((el) => (part[el.dataset.lb] = el));
  // Most parts stay as they are from one frame to the next, above all when she rests
  const drawn = {};
  const set = (name, attr, value) => {
    const key = `${name} ${attr}`;
    if (drawn[key] === value) return;
    drawn[key] = value;
    part[name].setAttribute(attr, value);
  };

  const legs = [-1, 1].flatMap((side) =>
    LEFT.map((leg, i) => {
      const flip = ([x, y]) => [x * -side, y];
      return {
        ...leg,
        hip: flip(leg.hip),
        home: flip(leg.home),
        air: flip(leg.air),
        tuck: flip(leg.tuck),
        side,
        front: i === 0,
        // Left front, right middle and left back move together, then the other three
        team: (i + (side > 0 ? 1 : 0)) % 2,
        x: 0,
        y: 0,
        wasX: 0,
        wasY: 0,
        t: 1,
        fromX: 0,
        fromY: 0,
      };
    })
  );

  /**
   * height: 0 on the ground, 1 in the air. cases: how far the wing cases are open. spread: how far the wings
   * are unfolded. length: wings are longer than she is, and are only packed away some time after landing.
   */
  const now = { x: 0, y: 0, angle: 0, height: 0, cases: 0, spread: 0, length: 0, air: 0, tuck: 0, groom: 0, turn: 0, sway: 0 };
  const was = { ...now };
  let time = 0;
  let team = 0;
  let chewing = false;

  const home = (leg, x, y, angle) => {
    const p = turned(leg.home[0] * PX, leg.home[1] * PX, angle);
    return { x: x + p.x, y: y + p.y };
  };

  function stand() {
    legs.forEach((leg) => {
      const p = home(leg, now.x, now.y, now.angle);
      leg.x = leg.wasX = p.x;
      leg.y = leg.wasY = p.y;
      leg.t = 1;
    });
  }

  function walk() {
    const vx = now.x - was.x;
    const vy = now.y - was.y;
    const spin = now.angle - was.angle;
    const pace = Math.hypot(vx, vy) + Math.abs(spin) * 14;
    const lasts = clamp(9.5 - pace * 2.6, 3.4, 9.5);

    if (legs.every((leg) => leg.t >= 1)) {
      const behind = [0, 0];
      legs.forEach((leg) => {
        const p = home(leg, now.x, now.y, now.angle);
        behind[leg.team] = Math.max(behind[leg.team], Math.hypot(leg.x - p.x, leg.y - p.y));
      });
      const next = Math.abs(behind[0] - behind[1]) < 0.4 ? 1 - team : behind[0] > behind[1] ? 0 : 1;
      if (behind[next] > (pace > 0.15 ? 2 : 1.3)) {
        team = next;
        legs.forEach((leg) => {
          if (leg.team !== team) return;
          leg.t = -leg.late * clamp(1.4 - pace * 0.4, 0, 1);
          leg.fromX = leg.x;
          leg.fromY = leg.y;
        });
      }
    }

    legs.forEach((leg) => {
      if (leg.t >= 1) return;
      leg.t = Math.min(1, leg.t + 1 / lasts);
      // It comes down ahead of where it stands at rest, by half of what the body covers before the next lift
      const ahead = (1 - Math.max(0, leg.t)) * lasts + lasts * 0.55;
      const p = home(leg, now.x + vx * ahead, now.y + vy * ahead, now.angle + spin * ahead);
      const t = smooth(clamp(leg.t, 0, 1));
      leg.x = mix(leg.fromX, p.x, t);
      leg.y = mix(leg.fromY, p.y, t);
    });
  }

  const rig = {
    now,

    /** Puts her somewhere at once, standing still. */
    place(x, y, angle) {
      Object.assign(now, { x, y, angle });
      Object.assign(was, now);
      stand();
    },

    /** What she stands on has moved, and she with it. */
    carry(dx, dy) {
      [now, was].forEach((pose) => {
        pose.x += dx;
        pose.y += dy;
      });
      legs.forEach((leg) => {
        leg.x += dx;
        leg.y += dy;
        leg.wasX += dx;
        leg.wasY += dy;
        leg.fromX += dx;
        leg.fromY += dy;
      });
    },

    /** Her wings are out, so she can leave the ground. */
    get ready() {
      return now.spread > 0.9;
    },

    /**
     * want: wings (out or away), height (0 to 1), hurry (she was startled), tuck (legs and feelers pulled in,
     * 0 to 1), groom and chew.
     */
    tick(x, y, angle, want = {}) {
      time += 1;
      Object.assign(was, now);
      legs.forEach((leg) => {
        leg.wasX = leg.x;
        leg.wasY = leg.y;
      });
      Object.assign(now, { x, y, angle });
      chewing = !!want.chew;

      if (want.wings) {
        now.cases = toward(now.cases, 1, want.hurry ? 0.2 : 0.075);
        if (now.cases > 0.5) {
          now.spread = toward(now.spread, 1, want.hurry ? 0.25 : 0.09);
          now.length = toward(now.length, 1, 0.2);
        }
      } else if (now.height < 0.08) {
        now.spread = toward(now.spread, 0, 0.11);
        if (now.spread < 0.35) now.cases = toward(now.cases, 0, 0.06);
        // She pumps the tips in, a little at a time
        if (now.cases < 0.05 && Math.sin(time * 0.3) > 0.1) now.length = toward(now.length, 0, 0.034);
      }

      const goal = want.wings && rig.ready ? want.height || 0 : 0;
      now.height += clamp((goal - now.height) * 0.12, -0.05, 0.045);
      if (now.height < 0.004) now.height = 0;
      now.air = toward(now.air, now.height > 0.1 ? 1 : 0, 0.12);
      now.tuck += ((want.tuck || 0) - now.tuck) * (want.hurry ? 0.4 : 0.09);
      now.groom = toward(now.groom, want.groom ? 1 : 0, 0.07);
      now.turn += (clamp((angle - was.angle) * 5, -0.32, 0.32) - now.turn) * 0.14;

      if (now.height > 0.02) stand();
      else walk();

      const step = legs.find((leg) => leg.team === team && leg.late === 0.12).t;
      now.sway = step > 0 && step < 1 ? Math.sin(step * Math.PI) * (team ? 1 : -1) : 0;
    },

    draw(between) {
      const at = {};
      Object.keys(now).forEach((key) => (at[key] = mix(was[key], now[key], between)));
      const t = time + between;
      const size = 1 + at.height * 0.32;
      const unit = PX * size;
      const deg = (at.angle * 180) / Math.PI;

      root.style.transform = `translate3d(${(at.x - SIZE / 2).toFixed(2)}px, ${(at.y - SIZE / 2).toFixed(2)}px, 0)`;
      part.rig.style.transform = `rotate(${deg.toFixed(2)}deg) scale(${size.toFixed(3)})`;

      drawLegs(at, t, between);
      drawShadow(at, unit);

      // Her body rocks over the feet, and breathes when she rests
      const breath = 1 + Math.sin(t * 0.045) * 0.006;
      set('body', 'transform', `translate(${n1(at.sway * 0.9)} 0) rotate(${(at.sway * 1.5).toFixed(2)}) scale(${breath.toFixed(4)})`);

      drawHead(at, t);
      drawWings(at, t);
      drawLight(at);
    },
  };

  function drawLegs(at, t, between) {
    let femora = '';
    let tibiae = '';
    let tarsi = '';
    legs.forEach((leg) => {
      const x = mix(leg.wasX, leg.x, between);
      const y = mix(leg.wasY, leg.y, between);
      let foot = turned((x - at.x) / PX, (y - at.y) / PX, -at.angle);
      const blend = (px, py, by) => (foot = { x: mix(foot.x, px, by), y: mix(foot.y, py, by) });

      const swing = Math.sin(t * 0.16 + leg.side + leg.hip[1]) * 1.6;
      blend(leg.air[0] + swing, leg.air[1] - swing * 0.6, at.air);
      blend(leg.tuck[0], leg.tuck[1], at.tuck);
      if (leg.front) {
        // She draws one foot, then the other, down a feeler
        const rub = Math.sin(t * 0.34 + (leg.side > 0 ? Math.PI * 0.8 : 0));
        blend(leg.side * (4.5 - rub * 3), -49.5 + rub * 4.5, smooth(at.groom));
      }

      const short = 1 - at.tuck * 0.42;
      const [hx, hy] = leg.hip;
      const k = knee(hx, hy, foot.x, foot.y, leg.femur * short, leg.tibia * short, leg.side);
      // The foot turns a little further out than the shin, and its tip is where she stands
      const toe = turned((foot.x - k.x) * 0.3, (foot.y - k.y) * 0.3, leg.side * (leg.hip[1] < 0 ? 0.3 : -0.3));
      const ankle = { x: foot.x - toe.x, y: foot.y - toe.y };
      femora += `M${n1(hx)} ${n1(hy)}L${n1(k.x)} ${n1(k.y)}`;
      tibiae += `M${n1(k.x)} ${n1(k.y)}L${n1(ankle.x)} ${n1(ankle.y)}`;
      tarsi += `M${n1(ankle.x)} ${n1(ankle.y)}L${n1(foot.x)} ${n1(foot.y)}`;
    });
    set('femora', 'd', femora);
    set('tibiae', 'd', tibiae);
    set('tarsi', 'd', tarsi);
    set('legs-shadow', 'd', femora + tibiae + tarsi);
  }

  function drawShadow(at, unit) {
    const fall = (px) => turned((-LIGHT.x * px) / unit, (-LIGHT.y * px) / unit, -at.angle);
    const near = fall(1.8 + at.height * 12);
    const far = fall(3 + at.height * 30);
    set('shadow-near', 'transform', `translate(${n1(near.x)} ${n1(near.y)})`);
    set('shadow-near', 'opacity', Math.max(0, 1 - at.height * 2.4).toFixed(2));
    set('shadow-far', 'transform', `translate(${n1(far.x)} ${n1(far.y)}) scale(${n1(1 / (unit / PX))})`);
    set('shadow-far', 'opacity', smooth(clamp(at.height * 1.6, 0, 1)).toFixed(2));
  }

  function drawHead(at, t) {
    const nod = chewing ? Math.sin(t * 0.75) * 1.3 : 0;
    const y = at.tuck * 7 + at.groom * 1.5 + nod;
    set('head', 'transform', `translate(0 ${n1(y)}) rotate(${((at.turn * 180) / Math.PI).toFixed(1)} 0 -30)`);

    const busy = 1 - at.tuck;
    [-1, 1].forEach((side) => {
      const name = side < 0 ? 'l' : 'r';
      // Each feeler keeps its own time; in turns they tap the ground ahead
      const tap = Math.sin(t * 0.21 + (side > 0 ? Math.PI : 0)) * 11 + Math.sin(t * 0.077 + side * 2) * 9;
      const lean = side * (4 + at.air * 26 + at.tuck * 125) + (tap * (1 - at.groom) - side * at.groom * 22) * busy;
      set(`feeler-${name}`, 'transform', `translate(${side * 6.4} -42) rotate(${n1(lean)})`);
      const bite = chewing ? Math.sin(t * 0.75 + 1) * 24 : Math.sin(t * 0.11 + side) * 5;
      set(`palp-${name}`, 'transform', `translate(${side * 3} -43.6) rotate(${n1(-side * bite)})`);
    });
  }

  function drawWings(at, t) {
    const beating = at.spread > 0.85;
    [-1, 1].forEach((side) => {
      const name = side < 0 ? 'l' : 'r';
      // Mirrored parts are drawn as if they were on the left
      const mirror = side > 0 ? 'scale(-1 1) ' : '';
      const hum = beating ? Math.sin(t * 2.3 + side) * 1.2 : 0;
      const open = smooth(at.cases);
      set(
        `case-${name}`,
        'transform',
        `${mirror}translate(-4 -19) rotate(${n1(open * 76 + hum)}) scale(${(1 - open * 0.3).toFixed(3)} ${(1 - open * 0.1).toFixed(3)}) translate(4 19)`
      );

      // About 85 beats a second, far more than the screen can show: two wings at a time, never in the same place
      const beat = (lag) => (beating ? Math.sin(t * 2.67 + lag) : 0);
      const out = mix(-90, -20, smooth(at.spread)) + beat(0) * 27;
      const length = mix(0.52, 1.08, at.length);
      set(`wing-${name}`, 'transform', `${mirror}translate(-6 -13) rotate(${n1(out)}) scale(${length.toFixed(3)} ${mix(0.6, 1 - Math.abs(beat(0)) * 0.3, at.spread).toFixed(3)})`);
      set(`wing-${name}`, 'opacity', (beating ? 0.85 : clamp(at.spread + at.length * 3, 0, 1)).toFixed(2));
      set(`blur-${name}`, 'transform', `rotate(${n1((beat(2.1) - beat(0)) * 27)})`);
      set(`blur-${name}`, 'opacity', beating ? 0.5 : 0);
    });
  }

  function drawLight(at) {
    const open = smooth(at.cases);
    [-1, 1].forEach((side) => {
      const name = side < 0 ? 'l' : 'r';
      const lit = turned(LIGHT.x, LIGHT.y, -at.angle + side * open * 1.33);
      const x = lit.x * -side;
      // Shut, the two cases are one dome. Open, each has a middle of its own.
      const mx = mix(0, -16, open);
      set(`shade-${name}`, 'gradientTransform', `translate(${n1(mx + x * 15)} ${n1(lit.y * 15)})`);
      set(`shine-${name}`, 'transform', `translate(${n1(mx + x * 17)} ${n1(12 + lit.y * 19)}) rotate(${n1((Math.atan2(lit.y, x) * 180) / Math.PI + 90)})`);
      set(`spark-${name}`, 'transform', `translate(${n1(mx + x * 20)} ${n1(12 + lit.y * 23)}) rotate(${n1((Math.atan2(lit.y, x) * 180) / Math.PI + 90)})`);
      set(`rim-${name}`, 'transform', `translate(${n1(x * 1.6)} ${n1(lit.y * 1.6)})`);
    });
    const lit = turned(LIGHT.x, LIGHT.y, -at.angle);
    set('shade-front', 'gradientTransform', `translate(${n1(lit.x * 9)} ${n1(lit.y * 6)})`);
    set('shine-front', 'transform', `translate(${n1(lit.x * 9)} ${n1(-24 + lit.y * 5)})`);
  }

  return rig;
}
