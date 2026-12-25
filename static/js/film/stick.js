/**
 * A stick figure. It is eleven points joined by lines, and it is always a simulation: while it is awake its muscles
 * pull the points towards a pose, and once it has been hit there are no muscles, only weight, lines that keep their
 * length, and the floor. Getting up is the muscles coming back.
 *
 * It is about 95 units tall and drawn facing right, with 0,0 on the ground between its feet. Angles are as in
 * ../crew/puppet.js: 0 hangs down, and it grows as the limb swings forward.
 */
import { along, clamp, footfall, joint, mix, poser, ramp, TAU, toward, turned } from '../crew/puppet.js';

const [HEAD, NECK, HIP, ELBOW_N, HAND_N, ELBOW_F, HAND_F, KNEE_N, FOOT_N, KNEE_F, FOOT_F] = [...Array(11).keys()];
export const POINT = { HEAD, NECK, HIP, HAND_N, HAND_F, FOOT_N, FOOT_F };
const BONES = [[HEAD, NECK, 14], [NECK, HIP, 28], [NECK, ELBOW_N, 15], [ELBOW_N, HAND_N, 15], [NECK, ELBOW_F, 15], [ELBOW_F, HAND_F, 15], [HIP, KNEE_N, 20], [KNEE_N, FOOT_N, 20], [HIP, KNEE_F, 20], [KNEE_F, FOOT_F, 20]];
const ROUND = 11; // the head
export const GRAVITY = 0.42;

const STAND = { hx: 0, hy: -39, lean: 0, nod: 0, n1: -0.18, n2: 0.3, f1: 0.2, f2: 0.3, nx: -6, ny: 0, fx: 6, fy: 0, roll: 0, up: 0 };
const wave = (t, speed, size, late = 0) => Math.sin(t * speed + late) * size;
/** Out and back: 0, then 1 between a and b, then 0 again at the end. */
const snap = (t, a, b, end) => ramp(t, a - 3, a) * (1 - ramp(t, b, end));

const POSES = {
  stand: (t) => ({ ...STAND, hy: -39 + wave(t, 0.06, 0.5) }),
  walk(t, { phase, run }) {
    const gait = { on: mix(0.6, 0.36, run), far: mix(44, 84, run), lift: mix(6, 17, run), toe: 0, heel: 0, ankle: 0 };
    const near = footfall(phase, gait);
    const far = footfall(phase + 0.5, gait);
    const swing = -Math.cos(phase * TAU) * mix(0.5, 1, run);
    return { ...STAND, hy: -38 + Math.cos(phase * 2 * TAU) * mix(1, 2.6, run), lean: mix(0.06, 0.34, run), nx: near.x, ny: near.y, fx: far.x, fy: far.y, n1: swing, f1: -swing, n2: mix(0.3, 1.5, run), f2: mix(0.3, 1.5, run) };
  },
  look: (t) => ({ ...STAND, nod: 0.5, n1: 0.7, n2: 1.2 + wave(t, 0.12, 0.3), f1: 0.9, f2: 1 - wave(t, 0.12, 0.3) }),
  wave: (t) => ({ ...STAND, f1: 2.2, f2: 0.5 + wave(t, 0.3, 0.5) }),
  cheer: (t) => ({ ...STAND, hy: -39 - Math.abs(wave(t, 0.2, 5)), ny: -Math.abs(wave(t, 0.2, 5)), fy: -Math.abs(wave(t, 0.2, 5)), n1: -2.4, n2: 0.3, f1: 2.4, f2: 0.3 }),
  shrug: () => ({ ...STAND, nod: 0.15, n1: -0.8, n2: -1.4, f1: 0.8, f2: 1.4 }),
  hero: (t) => ({ ...STAND, hy: -38, nx: -11, fx: 11, n1: -0.85, n2: 1.75, f1: 0.95, f2: -1.85, nod: -0.12, lean: -0.04 + wave(t, 0.05, 0.01) }),
  crossed: () => ({ ...STAND, nx: -8, fx: 8, n1: 0.35, n2: 1.75, f1: 0.5, f2: 1.55, nod: -0.06 }),
  palm: () => ({ ...STAND, nod: 0.4, n1: -0.1, n2: 0.2, f1: 1, f2: 2.15 }),
  crouch: () => ({ ...STAND, hy: -24, lean: 0.5, n1: -0.8, f1: -0.6, nx: -8, fx: 9 }),
  duck: () => ({ ...STAND, hy: -14, lean: 1.05, nod: 0.3, n1: 2.6, n2: 0.8, f1: 2.4, f2: 0.9, nx: -12, fx: 8 }),
  jump: () => ({ ...STAND, hy: -40, lean: 0.1, n1: -2, n2: 0.5, f1: 2.1, f2: 0.5, nx: -12, ny: -10, fx: 11, fy: -19 }),
  guard: (t) => ({ ...STAND, hy: -34 + wave(t, 0.24, 1.2), lean: 0.14, nx: -12, fx: 12, n1: 0.8, n2: 1.75, f1: 1.05, f2: 1.25 }),
  punch(t) {
    const out = snap(t, 9, 14, 24);
    const wind = ramp(t, 0, 5) * (1 - out);
    return { ...POSES.guard(0), hx: out * 9 - wind * 4, lean: 0.14 + out * 0.26 - wind * 0.2, f1: mix(1.05, 1.62, out) - wind * 1.5, f2: mix(1.25, 0, out) + wind * 0.9, fx: 12 + out * 7 };
  },
  kick(t) {
    const out = snap(t, 9, 14, 26);
    return { ...POSES.guard(0), lean: 0.1 - out * 0.55, hx: out * 6, hy: -36, fx: mix(12, 41, out), fy: -out * 41, n1: 0.8 - out * 1.6 };
  },
  stomp(t) {
    const lift = ramp(t, 0, 10) * (1 - ramp(t, 13, 16));
    return { ...STAND, hy: -37, lean: lift * -0.1, fx: 9, fy: -lift * 21, n1: -0.4 - lift, f1: 0.4 + lift };
  },
  throw: (t) => ({ ...POSES.guard(0), f1: mix(-2.2, 1.6, ramp(t, 8, 13)), f2: mix(1, 0.1, ramp(t, 8, 13)), lean: mix(-0.2, 0.35, ramp(t, 8, 13)) }),
  hover: (t) => ({ ...POSES.hero(t), nx: -4, ny: 3, fx: 5, fy: -9, up: wave(t, 0.08, 3) }),
  fly: (t) => ({ ...STAND, roll: 1.4, nod: -0.5, f1: 3.08, f2: 0, n1: -0.12, n2: 0.1, nx: -2, ny: 0, fx: 2 + wave(t, 0.4, 1), fy: -1 }),
  swing: (t) => ({ ...STAND, f1: 3.1, f2: 0.05, n1: 2.6, n2: 0.6, nx: 8, ny: -8, fx: 17, fy: -14 + wave(t, 0.1, 1) }),
  tied: (t) => ({ ...STAND, n1: 0.05, n2: 0.02, f1: -0.05, f2: 0.02, nx: -1.5, fx: 1.5, lean: wave(t, 0.35, 0.09), nod: wave(t, 0.35, 0.1, 1) }),
  bag: () => ({ ...STAND, f1: 0.12, f2: 0.05 }),
  splat: () => ({ ...STAND, hy: -36, n1: -2, n2: 0.35, f1: 2, f2: 0.35, nx: -19, ny: -2, fx: 19, fy: -2 }),
  reel: () => ({ ...STAND, hx: -5, hy: -36, lean: -0.38, nod: -0.4, n1: 0.5, n2: 0.9, f1: 0.9, f2: 0.6, nx: -14, fx: 10 }),
  lever: (t) => ({ ...STAND, hx: 2, hy: -34, lean: 0.34 + ramp(t, 8, 18) * 0.2, n1: 1.15 - ramp(t, 8, 18) * 0.5, n2: 0.25, f1: 1.3 - ramp(t, 8, 18) * 0.5, f2: 0.2, nx: -11, fx: 9 }),
  sneeze: () => ({ ...STAND, hx: -7, hy: -31, lean: 0.95, nod: 0.5, n1: 1.5, n2: 1.6, f1: 0.2, f2: 0.1, nx: -12, fx: 10 }),
  dance(t) {
    const side = Math.sin(t * 0.17);
    return { ...STAND, hx: side * 6, hy: -37 + Math.abs(side) * 3, lean: -side * 0.14, nod: side * 0.2, n1: -2.1 - side * 0.5, n2: 0.6, f1: 2.1 - side * 0.5, f2: 0.6, nx: -9, ny: -Math.max(0, side) * 8, fx: 9, fy: -Math.max(0, -side) * 8 };
  },
  sit: () => ({ ...STAND, hy: -5, lean: -0.1, nx: 26, ny: 0, fx: 31, fy: -2, n1: -0.5, n2: 0.1, f1: 0.6, f2: 0.4 }),
};

/**
 * look: line, body, legs, head, cape, and what is on the head: 'ears', 'web' or 'plain'. Every colour may be a pair:
 * [on a light page, on a dark one]. floor: a function that says how high the ground is.
 */
export function createStick(world, look, scale) {
  const points = BONES.concat([[]]).map(() => ({ x: 0, y: 0, ox: 0, oy: 0, dx: 0, dy: 0 }));
  const poseOf = poser(POSES);
  const cape = look.cape ? Array.from({ length: 6 }, () => ({ x: 0, y: 0, ox: 0, oy: 0, dx: 0, dy: 0 })) : [];
  const me = {
    look, points, x: 0, y: 0, dir: 1, size: 1, phase: 0, run: 0, roll: 0,
    limp: false, grip: 1, // how strong the muscles are
    pitch: 1, // of the voice, compared with others who look the same
    on: null, // the thing on the page it stands on, if it is not the floor: { el, left, top }
    away: true, drawn: 1, air: null, tied: 0, bag: false, words: null,
  };
  let turn = 1;
  let thud = 0; // when it last hit the floor
  let foot = 0;
  let upAt = 0; // when it gets up by itself, after a fall that was not in the story
  const px = () => scale * me.size;
  poseOf.be('stand', 1, 0);
  me.be = (pose, ticks = 7) => {
    if (pose !== poseOf.name) world.sound.pose(me, pose);
    poseOf.be(pose, ticks, world.now);
  };
  me.again = (pose, ticks = 4) => {
    world.sound.pose(me, pose);
    poseOf.be('stand', 1, world.now);
    poseOf.be(pose, ticks, world.now);
  };
  me.tall = () => 95 * px();
  me.at = (i) => points[i];
  me.middle = () => ({ x: points[HIP].x, y: points[HIP].y - 14 * px() });

  function goals() {
    const p = poseOf.at(world.now, { phase: me.phase, run: me.run });
    const hip = { x: p.hx, y: p.hy };
    const spine = turned(0, -28, p.lean);
    const neck = { x: hip.x + spine.x, y: hip.y + spine.y };
    const top = turned(0, -14, p.lean + p.nod);
    const elbowN = along(neck, 15, p.n1);
    const elbowF = along(neck, 15, p.f1);
    const footN = { x: p.nx, y: p.ny };
    const footF = { x: p.fx, y: p.fy };
    const list = [];
    list[HEAD] = { x: neck.x + top.x, y: neck.y + top.y };
    list[NECK] = neck;
    list[HIP] = hip;
    list[ELBOW_N] = elbowN;
    list[HAND_N] = along(elbowN, 15, p.n1 + p.n2);
    list[ELBOW_F] = elbowF;
    list[HAND_F] = along(elbowF, 15, p.f1 + p.f2);
    list[KNEE_N] = joint(hip, footN, 20, 20, 1);
    list[FOOT_N] = footN;
    list[KNEE_F] = joint(hip, footF, 20, 20, 1);
    list[FOOT_F] = footF;
    const s = px();
    const roll = p.roll + me.roll;
    return list.map((q) => {
      const r = roll ? turned(q.x, q.y + 40, roll) : { x: q.x, y: q.y + 40 };
      return { x: me.x + r.x * s * turn, y: me.y + (r.y - 40 - p.up) * s };
    });
  }

  /** Puts it somewhere at once, in its pose. */
  me.put = (x, y, dir = me.dir, roll = 0) => {
    Object.assign(me, { x, y, dir, roll, on: null, limp: false, grip: 1, away: false, lastX: x, lastY: y });
    world.sound.enter(me);
    turn = dir;
    goals().forEach((q, i) => Object.assign(points[i], { x: q.x, y: q.y, ox: q.x, oy: q.y, dx: q.x, dy: q.y }));
    cape.forEach((c) => Object.assign(c, { x: points[NECK].x, y: points[NECK].y, ox: points[NECK].x, oy: points[NECK].y, dx: points[NECK].x, dy: points[NECK].y }));
  };

  /** To another place at once, in the middle of whatever it is doing. */
  me.shift = (dx, dy) => {
    me.x = me.lastX = me.x + dx;
    me.y = me.lastY = me.y + dy;
    points.concat(cape).forEach((p) => {
      ['x', 'ox', 'dx'].forEach((k) => (p[k] += dx));
      ['y', 'oy', 'dy'].forEach((k) => (p[k] += dy));
    });
  };

  /** Something hit it: it is off its feet, with this speed. spin: how much faster the head goes than the feet. */
  me.hit = (vx, vy, spin = 0.5) => {
    world.sound.hit(me, vx, vy);
    me.limp = true;
    me.on = null;
    upAt = 0;
    me.air = null;
    me.grip = 0;
    const top = points[HEAD].y;
    points.forEach((p) => {
      const high = 1 - clamp((p.y - top) / me.tall(), 0, 1);
      p.ox = p.x - vx * (1 - spin / 2 + spin * high) - (Math.random() - 0.5) * 2;
      p.oy = p.y - vy - (Math.random() - 0.5) * 2;
    });
  };

  /** Up on its feet again, where it lies. */
  me.rise = () => {
    if (!me.limp) return;
    me.limp = false;
    upAt = 0;
    me.x = points[HIP].x;
    me.y = world.floor();
    me.grip = 0.02;
    me.be('crouch', 1);
  };

  me.say = (text, ticks = 100) => {
    me.words = { text, until: world.now + ticks, from: world.now };
    world.sound.say(me, text);
  };

  function fall() {
    const ground = world.floor();
    const roof = world.roof();
    const wall = world.walls();
    const s = px();
    points.forEach((p) => {
      const vx = (p.x - p.ox) * 0.995;
      const vy = (p.y - p.oy) * 0.995;
      p.ox = p.x;
      p.oy = p.y;
      p.x += vx;
      p.y += vy + GRAVITY * world.pull;
    });
    for (let k = 0; k < 8; k++) {
      BONES.forEach(([a, b, length]) => hold(points[a], points[b], length * s));
      // A neck and a back do not fold up
      apart(points[HEAD], points[HIP], 34 * s);
      apart(points[NECK], points[FOOT_N], 26 * s);
      apart(points[NECK], points[FOOT_F], 26 * s);
      points.forEach((p, i) => {
        const low = ground - (i === HEAD ? ROUND * s : 1);
        if (p.y > low) {
          if (k === 0 && p.y - p.oy > 5) {
            world.dust(p.x, ground, 1);
            // One thud for a body, not eleven
            if (world.now - thud > 7) world.sound.land(me, p.y - p.oy, p.x);
            thud = world.now;
          }
          p.y = low;
          p.ox += (p.x - p.ox) * 0.22;
          p.oy = p.y + (p.y - p.oy) * 0.28;
        }
        // With gravity the wrong way round, or gone, there is a ceiling
        const top = roof + (i === HEAD ? ROUND * s : 1);
        if (world.pull <= 0 && p.y < top) {
          p.y = top;
          p.ox += (p.x - p.ox) * (world.pull ? 0.22 : 0);
          p.oy = p.y + (p.y - p.oy) * (world.pull ? 0.28 : 0.9);
        }
        if (p.x < wall[0] || p.x > wall[1]) {
          p.x = clamp(p.x, wall[0], wall[1]);
          p.ox = p.x + (p.x - p.ox) * 0.4;
        }
      });
    }
  }

  /** There is nothing under it. It falls, and gets up again by itself. */
  me.slip = () => {
    me.hit((Math.random() - 0.5) * 2, 0.6, Math.random() - 0.5);
    upAt = world.now + 100;
  };

  /** Whatever it stands on takes it along, and when that breaks it falls. */
  function footing() {
    if (upAt && world.now > upAt) {
      if (me.limp) {
        me.rise();
        upAt = world.now + 44;
      } else {
        upAt = 0;
        me.be('stand', 10);
      }
    }
    if (!me.on || me.limp) return;
    const r = world.holds(me.on.el);
    if (!r || me.x < r.left - 3 || me.x > r.right + 3) {
      me.slip();
      return;
    }
    if (r.left !== me.on.left || r.top !== me.on.top) me.shift(r.left - me.on.left, r.top - me.on.top);
    me.on.left = r.left;
    me.on.top = r.top;
  }

  me.tick = () => {
    if (me.away) return;
    footing();
    turn = toward(turn, me.dir, 0.25);
    // A foot comes down twice in every round of steps
    const down = Math.floor(me.phase * 2);
    if (down !== foot && poseOf.name === 'walk' && !me.limp) world.sound.step(me);
    foot = down;
    points.forEach((p) => {
      p.dx = p.x;
      p.dy = p.y;
    });
    if (me.limp) fall();
    else {
      me.grip = toward(me.grip, 1, 0.022);
      const pull = me.grip >= 1 ? 0.62 : me.grip * me.grip * 0.5;
      goals().forEach((q, i) => {
        const p = points[i];
        p.ox = p.x;
        p.oy = p.y;
        p.x += (q.x - p.x) * pull;
        p.y += (q.y - p.y) * pull;
      });
      // Moving fast, muscles alone would be left behind
      const lag = me.grip >= 1 ? { x: me.x - me.lastX, y: me.y - me.lastY } : { x: 0, y: 0 };
      points.forEach((p) => {
        p.x += lag.x * 0.38;
        p.y += lag.y * 0.38;
      });
    }
    me.lastX = me.x;
    me.lastY = me.y;
    flow();
  };

  /** The cape: a ribbon on the neck, with air to hold it up. */
  function flow() {
    if (!cape.length) return;
    const s = px();
    const n = points[NECK];
    const back = me.limp ? 0 : -me.dir;
    cape.forEach((c, i) => {
      c.dx = c.x;
      c.dy = c.y;
      const vx = (c.x - c.ox) * 0.9;
      const vy = (c.y - c.oy) * 0.9;
      c.ox = c.x;
      c.oy = c.y;
      c.x += vx + back * 0.1 + Math.sin(world.now * 0.13 + i) * 0.12;
      c.y += vy + GRAVITY * 0.7 * world.pull;
    });
    for (let k = 0; k < 4; k++) {
      cape[0].x = n.x;
      cape[0].y = n.y;
      for (let i = 1; i < cape.length; i++) hold(cape[i - 1], cape[i], 8.4 * s, i === 1 ? 0 : 0.5);
      cape.forEach((c) => (c.y = Math.min(c.y, world.floor())));
    }
  }

  // ---------- The drawing ----------

  me.draw = (g, part, dark) => {
    if (me.away) return;
    const s = px();
    const at = (p) => [mix(p.dx, p.x, part), mix(p.dy, p.y, part)];
    const q = points.map(at);
    const shade = (c, or) => (Array.isArray(c) ? c[dark ? 1 : 0] : c) || or;
    const line = shade(look.line);
    const halo = dark ? '#0f172a' : '#ffffff';
    const w = 5.2 * s;
    g.lineCap = g.lineJoin = 'round';
    const path = (ids, colour, width) => {
      g.strokeStyle = colour;
      g.lineWidth = width;
      g.beginPath();
      ids.forEach((id, i) => (i ? g.lineTo(...q[id]) : g.moveTo(...q[id])));
      g.stroke();
    };

    // Being drawn: head first, then the back, the arms and the legs
    if (me.drawn < 1) {
      const strokes = [[NECK, HIP], [NECK, ELBOW_N, HAND_N], [NECK, ELBOW_F, HAND_F], [HIP, KNEE_N, FOOT_N], [HIP, KNEE_F, FOOT_F]];
      const t = me.drawn * 6;
      g.strokeStyle = line;
      g.lineWidth = w * 0.8;
      g.beginPath();
      g.arc(...q[HEAD], ROUND * s, -1.5, -1.5 + TAU * clamp(t, 0, 1));
      g.stroke();
      me.pen = { x: q[HEAD][0] + Math.cos(-1.5 + TAU * t) * ROUND * s, y: q[HEAD][1] + Math.sin(-1.5 + TAU * t) * ROUND * s };
      strokes.forEach((ids, k) => {
        const part2 = clamp(t - 1 - k, 0, 1) * (ids.length - 1);
        if (part2 <= 0) return;
        g.beginPath();
        g.moveTo(...q[ids[0]]);
        for (let i = 1; i < ids.length; i++) {
          const u = clamp(part2 - i + 1, 0, 1);
          if (u <= 0) break;
          me.pen = { x: mix(q[ids[i - 1]][0], q[ids[i]][0], u), y: mix(q[ids[i - 1]][1], q[ids[i]][1], u) };
          g.lineTo(me.pen.x, me.pen.y);
        }
        g.stroke();
      });
      return;
    }

    const limbs = [[HIP, KNEE_F, FOOT_F], [HIP, KNEE_N, FOOT_N], [NECK, ELBOW_F, HAND_F], [NECK, HIP], [NECK, ELBOW_N, HAND_N]];
    if (cape.length) {
      const c = cape.map(at);
      g.fillStyle = shade(look.cape);
      g.strokeStyle = halo;
      g.lineWidth = 1.5;
      g.beginPath();
      const side = (i, sign) => {
        const [ax, ay] = c[Math.max(0, i - 1)];
        const [bx, by] = c[Math.min(c.length - 1, i + 1)];
        const d = Math.hypot(bx - ax, by - ay) || 1;
        const wide = (3 + i * 2) * s * sign;
        return [c[i][0] - ((by - ay) / d) * wide, c[i][1] + ((bx - ax) / d) * wide];
      };
      c.forEach((_, i) => (i ? g.lineTo(...side(i, 1)) : g.moveTo(...side(i, 1))));
      for (let i = c.length - 1; i >= 0; i--) g.lineTo(...side(i, -1));
      g.closePath();
      g.stroke();
      g.fill();
    }
    limbs.forEach((ids) => path(ids, halo, w + 4));
    path(limbs[0], shade(look.legs, line), w);
    path(limbs[1], shade(look.legs, line), w);
    path(limbs[2], shade(look.arms, shade(look.body, line)), w);
    path(limbs[3], shade(look.body, line), look.body ? w * 1.5 : w);
    path(limbs[4], shade(look.arms, shade(look.body, line)), w);
    const dot = (id, colour, r) => {
      g.fillStyle = colour;
      g.beginPath();
      g.arc(...q[id], r * s, 0, TAU);
      g.fill();
    };
    if (look.gloves) [HAND_N, HAND_F, FOOT_N, FOOT_F].forEach((id) => dot(id, shade(look.gloves), 4.2));

    // The head knows which way is up from the neck
    const [hx, hy] = q[HEAD];
    const lean = Math.atan2(hx - q[NECK][0], q[NECK][1] - hy);
    g.save();
    g.translate(hx, hy);
    g.rotate(lean);
    g.scale(s * (turn < 0 ? -1 : 1), s);
    const skin = shade(look.head);
    const ball = (r, colour) => {
      g.fillStyle = colour;
      g.beginPath();
      g.arc(0, 0, r, 0, TAU);
      g.fill();
    };
    ball(ROUND + 3.4, halo);
    if (look.on === 'ears') {
      g.fillStyle = g.strokeStyle = line;
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(-10, -4);
      g.lineTo(-8.5, -20);
      g.lineTo(-1, -9);
      g.lineTo(3, -9);
      g.lineTo(9, -20);
      g.lineTo(10.6, -4);
      g.closePath();
      g.fill();
    }
    ball(ROUND + 1.6, line);
    ball(ROUND - (skin === line ? 0 : 1), skin);
    if (look.on === 'web') {
      g.strokeStyle = 'rgba(20,20,40,.45)';
      g.lineWidth = 0.9;
      g.beginPath();
      for (let k = 0; k < 6; k++) {
        g.moveTo(3, 1);
        g.lineTo(3 + Math.cos(k * 1.05) * 12, 1 + Math.sin(k * 1.05) * 12);
      }
      g.stroke();
    }
    const eyes = look.eyes || line;
    g.fillStyle = shade(eyes);
    const hurt = me.limp || me.grip < 0.5;
    const blink = world.now % 170 < 6;
    [1, 7].forEach((x) => {
      if (hurt) {
        g.strokeStyle = shade(eyes);
        g.lineWidth = 1.7;
        g.beginPath();
        g.moveTo(x - 2, -3);
        g.lineTo(x + 2, 1);
        g.moveTo(x + 2, -3);
        g.lineTo(x - 2, 1);
        g.stroke();
        return;
      }
      g.beginPath();
      g.ellipse(x, -1, look.on === 'web' || look.on === 'ears' ? 2.7 : 1.7, blink ? 0.4 : look.on === 'web' ? 3.6 : look.on === 'ears' ? 1.6 : 2.4, look.on === 'web' ? 0.3 : 0, 0, TAU);
      g.fill();
    });
    if (look.on !== 'web') {
      g.strokeStyle = shade(look.on === 'ears' ? '#f0c9a8' : eyes);
      g.lineWidth = 1.5;
      g.beginPath();
      if (me.words && world.now < me.words.until && world.now % 12 < 7) g.arc(4, 5.4, 1.8, 0, TAU);
      else {
        g.moveTo(1.6, 5.4);
        g.lineTo(6.6, look.on === 'ears' ? 5.4 : 5);
      }
      g.stroke();
    }
    g.restore();

    if (me.tied > 0) {
      g.strokeStyle = dark ? '#ffffff' : '#9fb0cc';
      g.lineWidth = 2;
      g.beginPath();
      for (let k = 0; k < 9 * me.tied; k++) {
        const u = k / 9;
        const x = mix(q[NECK][0], (q[FOOT_N][0] + q[FOOT_F][0]) / 2, u);
        const y = mix(q[NECK][1] + 6, q[FOOT_N][1] - 8, u);
        g.moveTo(x - 9 * s, y + (k % 2 ? 4 : -4));
        g.lineTo(x + 9 * s, y + (k % 2 ? -4 : 4));
      }
      g.stroke();
    }
    if (me.bag) {
      const [bx, by] = q[HAND_F];
      g.save();
      g.translate(bx, by);
      g.scale(s, s);
      g.strokeStyle = halo;
      g.fillStyle = '#d8a864';
      g.lineWidth = 2;
      g.beginPath();
      g.rect(-9, 3, 18, 19);
      g.stroke();
      g.fill();
      g.fillStyle = '#fff';
      [-4, 2, 6].forEach((x) => {
        g.beginPath();
        g.ellipse(x, 2, 3, 4, 0, 0, TAU);
        g.fill();
      });
      g.restore();
    }
  };

  /** A white shape of it, for a hole: lines and circles around x, y. */
  me.outline = (x, y) => {
    const s = px();
    const p = (id) => `${(points[id].x - x).toFixed(1)} ${(points[id].y - y).toFixed(1)}`;
    const d = `M${p(NECK)}L${p(HIP)}M${p(HAND_N)}L${p(ELBOW_N)}L${p(NECK)}L${p(ELBOW_F)}L${p(HAND_F)}M${p(FOOT_N)}L${p(KNEE_N)}L${p(HIP)}L${p(KNEE_F)}L${p(FOOT_F)}`;
    const [cx, cy] = p(HEAD).split(' ');
    return `<path d="${d}" fill="none" stroke="#fff" stroke-width="${(16 * s).toFixed(1)}" stroke-linecap="round" stroke-linejoin="round"/><circle cx="${cx}" cy="${cy}" r="${(16 * s).toFixed(1)}" fill="#fff"/>`;
  };
  return me;
}

/** Two points at a fixed distance. share: how much of the way the first one goes. */
function hold(a, b, length, share = 0.5) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const d = Math.hypot(dx, dy) || 0.01;
  const off = (d - length) / d;
  a.x += dx * off * share;
  a.y += dy * off * share;
  b.x -= dx * off * (1 - share);
  b.y -= dy * off * (1 - share);
}

function apart(a, b, least) {
  if (Math.hypot(b.x - a.x, b.y - a.y) < least) hold(a, b, least);
}
