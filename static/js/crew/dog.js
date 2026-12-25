/**
 * The dog from the first picture on the home page: how it looks, and how it trots, runs, sits, sleeps and scratches.
 * What it decides to do is in minds.js.
 */
import { clamp, deg, footfall, joint, mix, n1, partsOf, poser, TAU, toward, turned } from './puppet.js';

const COAT = '#ee9440';
const COAT_FAR = '#cf7426';
const CREAM = '#fff0dc';
const line = 'stroke="var(--ink)" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"';
const thin = 'fill="none" stroke-linejoin="round" stroke-linecap="round"';

const CHEST = 16; // how thick the body is at each end
const RUMP = 14.5;
const BONES = [15, 15];
const ANKLE = 5;

const STAND = {
  cx: 17, cy: -35, hx: -18, hy: -34, head: 0, nod: 0, tail: 0, wag: 0.12, ears: 0, mouth: 1, tongue: 1,
  // paws, from the middle: front near, front far, hind near, hind far
  ax: 16, ay: -ANKLE, bx: 23, by: -ANKLE, gx: -19, gy: -ANKLE, kx: -12, ky: -ANKLE, front: 0, thigh: 0,
  lx: 0, ly: 0, eyes: '',
};
const wave = (t, speed, size, late = 0) => Math.sin(t * speed + late) * size;

const WALK = { on: 0.56, far: 54, lift: 8, toe: 4, heel: 3, ankle: ANKLE, roll: 0.7, strike: 0.2 };
const RUN = { on: 0.34, far: 112, lift: 14, toe: 4, heel: 3, ankle: ANKLE, roll: 1, strike: 0.2 };
export const stride = (run) => mix(WALK.far, RUN.far, run);

const POSES = {
  stand: (t) => ({ ...STAND, nod: wave(t, 0.03, 0.03), cy: -35 + wave(t, 0.05, 0.4), wag: 0.16 }),

  walk(t, { phase, run }) {
    const gait = {};
    Object.keys(WALK).forEach((key) => (gait[key] = mix(WALK[key], RUN[key], run)));
    // At a trot the feet move in opposite corners. At a gallop the front pair goes, then the hind pair.
    const at = (trot, gallop) => footfall(phase + (run > 0.5 ? gallop : trot), gait);
    const a = at(0, 0);
    const b = at(0.5, 0.13);
    const g = at(0.5, 0.55);
    const k = at(0, 0.68);
    const rock = Math.sin(phase * TAU);
    const bob = Math.cos(phase * 2 * TAU);
    return {
      ...STAND,
      cx: 17 + run * 4, cy: -35 + bob * 1.4 * (1 - run) + rock * 6 * run, hx: -18 - run * 3, hy: -34 - bob * 1.2 * (1 - run) - rock * 6 * run,
      nod: run * 0.05 - rock * 0.08 * run, ears: run * 0.5, wag: 0.24, tail: run * 0.5,
      ax: 16 + a.x, ay: a.y, bx: 22 + b.x, by: b.y, gx: -19 + g.x, gy: g.y, kx: -13 + k.x, ky: k.y,
    };
  },

  sit: (t) => ({ ...STAND, cx: 9, cy: -39, hx: -13, hy: -16, ax: 11, bx: 19, gx: 0, kx: 5, thigh: 1, wag: 0.34, nod: -0.06 + wave(t, 0.025, 0.06), front: 1 }),
  happy: (t) => ({ ...POSES.sit(t), nod: -0.28 + wave(t, 0.2, 0.05), wag: 0.75, ears: 0.7, eyes: 'happy' }),
  bark(t) {
    const yap = Math.pow(Math.max(0, Math.sin(t * 0.3)), 2);
    return { ...STAND, cy: -36 - yap * 3, hy: -32, nod: -0.24 - yap * 0.16, mouth: 0.3 + yap * 1.5, tongue: 0, ears: -0.2, wag: 0.5, ly: -0.6 };
  },
  scratch(t) {
    const rub = Math.sin(t * 0.72);
    return { ...POSES.sit(t), cx: 5, cy: -37, nod: 0.24 + rub * 0.05, head: -4, gx: -5 + rub * 2.4, gy: -51 + rub * 4, thigh: 0.4, eyes: 'happy', wag: 0.05, ax: 7, bx: 15 };
  },
  bow: (t) => ({ ...STAND, cx: 18, cy: -17, hx: -17, hy: -36 + wave(t, 0.4, 1), ax: 37, bx: 43, nod: -0.2, wag: 0.8, tail: 0.3, ears: -0.2, eyes: '', ly: -0.7 }),
  beg: (t) => ({ ...STAND, cx: -1, cy: -54 + wave(t, 0.2, 1), hx: -12, hy: -17, ax: 16, ay: -44 + wave(t, 0.4, 3), bx: 20, by: -48 - wave(t, 0.4, 3), gx: -3, kx: 2, thigh: 1, wag: 0.6, nod: -0.24, ly: -0.8, front: 1 }),
  lie: (t) => ({ ...STAND, cx: 14, cy: -16, hx: -17, hy: -14.5, ax: 34, ay: -4, bx: 38, by: -4, gx: -2, gy: -4, kx: 3, ky: -4, thigh: 1, wag: 0.14, nod: wave(t, 0.03, 0.04), front: 1 }),
  asleep: (t) => ({ ...POSES.lie(t), cy: -15.5 + wave(t, 0.04, 0.7), nod: 0.2, head: 15, eyes: 'asleep', mouth: 0, tongue: 0, wag: 0, tail: -0.4, ears: 0.6 }),
  crouch: () => ({ ...STAND, cy: -27, hy: -20, nod: -0.2, ears: 0.4, gx: -14, kx: -8, ly: -0.6 }),
  land: () => ({ ...STAND, cy: -21, hy: -31, nod: 0.1, ears: -0.5, ax: 22, bx: 28 }),
  air: (t, { rise }) => {
    const up = clamp(rise * 0.5 + 0.5, 0, 1);
    return { ...STAND, cx: 21, cy: mix(-28, -43, up), hx: -20, hy: mix(-42, -31, up), ax: 41, ay: mix(-8, -34, up), bx: 45, by: mix(-12, -38, up), gx: mix(-34, -41, up), gy: mix(-32, -8, up), kx: mix(-30, -36, up), ky: mix(-36, -11, up), nod: -0.12, ears: mix(-0.7, 0.7, up), tail: 0.6, wag: 0.1 };
  },
  held: (t) => ({ ...STAND, cx: 6, cy: -58, hx: -8, hy: -27, ax: 18 + wave(t, 0.4, 6), ay: -36, bx: 24 - wave(t, 0.4, 6), by: -38, gx: 0 - wave(t, 0.4, 6), gy: -6, kx: 5 + wave(t, 0.4, 6), ky: -8, nod: 0.05, ears: 0.7, wag: 0.3, mouth: 0.4, tongue: 0 }),
};
POSES.umbrella = POSES.held;

const leg = (name, colour) => `<g data-p="${name}"><path data-p="${name}-o" fill="none" stroke="var(--ink)" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/>
    <path data-p="${name}-c" fill="none" stroke="${colour}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>
    <g data-p="${name}-paw"><path ${line} fill="${CREAM}" d="M-5 -5 L4 -5 C5 -2 10 -1.4 10 2.6 C10 4.6 9 5 7.6 5 L-4.6 5 C-6.4 4 -6 -1 -5 -5 Z"/><path ${thin} stroke="#a9702f" stroke-width="1.3" d="M4.6 1.6 L4.8 4.4 M7.4 1.8 L7.4 4.4"/></g></g>`;

export function createDog(svg) {
  svg.innerHTML = `<g data-p="all">
    <g data-p="tail"><path ${thin} stroke="var(--ink)" stroke-width="16" d="M0 0 C-14 -3 -19 -16 -11 -24 C-7 -28 -2 -26 -1 -22"/><path ${thin} stroke="${COAT}" stroke-width="12" d="M0 0 C-14 -3 -19 -16 -11 -24 C-7 -28 -2 -26 -1 -22"/><path ${thin} stroke="${CREAM}" stroke-width="7" d="M-12 -20 C-9 -27 -3 -26 -1.4 -21.6"/></g>
    ${leg('k', COAT_FAR)}${leg('b', COAT_FAR)}
    <path data-p="body-o" stroke="var(--ink)" stroke-width="4" fill="var(--ink)" d=""/><path data-p="neck-o" fill="none" stroke="var(--ink)" stroke-width="27" stroke-linecap="round" d=""/>
    <path data-p="body-c" fill="${COAT}" d=""/><path data-p="neck-c" fill="none" stroke="${COAT}" stroke-width="23" stroke-linecap="round" d=""/>
    <path data-p="belly" fill="none" stroke="${CREAM}" stroke-width="11" stroke-linecap="round" d=""/>
    <g data-p="thigh"><ellipse rx="13" ry="14" fill="${COAT}"/><path ${thin} stroke="#a85c17" stroke-width="2" d="M-9 -9.5 C-2 -16 11 -13 13 -2 C13.6 4 11 9 7 12"/></g>
    ${leg('g', COAT)}
    <g data-p="bib"><path fill="${CREAM}" d="M9 -13 C16 -8 17 5 11 14 C9 11 7 14 4 15 C3 11 0 11 -1 8 C1 6 -1 2 0 -1 C2 -7 5 -9 9 -13 Z"/></g>
    ${leg('a', COAT)}
    <g data-p="collar"><path ${thin} stroke="var(--ink)" stroke-width="9" d="M-12 -1 C-6 5 6 5 13 -1"/><path ${thin} stroke="#28407e" stroke-width="5.4" d="M-12 -1 C-6 5 6 5 13 -1"/><circle cx="6" cy="9" r="4.4" fill="#eaa53a" stroke="#7a5418" stroke-width="1.4"/><circle cx="6" cy="9.4" r="1.7" fill="#4c86c9"/></g>
    <g data-p="head">
      <g data-p="ear-f"><path ${line} fill="${COAT_FAR}" d="M-7 3 L-3 -16 C-2 -19 1 -19 2.4 -16 L8 5 Z"/></g>
      <path data-p="jaw" ${line} fill="#8e2f38" d=""/><path data-p="tongue" fill="#f2777a" d=""/>
      <path ${line} fill="${COAT}" d="M-20 1 C-22 -14 -9 -22 4 -20 C14 -18.6 20 -12 22.6 -6.6 L30 -4.6 C35 -3 34.6 5 28 7 C20 11 9 17 -4 17 C-15 16 -20 10 -20 1 Z"/>
      <path fill="${CREAM}" d="M-19 5 C-13 1 -7 5 -1 3 C6 0 11 -4 18 -5.4 L30 -3.6 C33.6 -2 33 4.6 27.6 6 C19 10 9 16 -4 16 C-13 15 -18 11 -19 5 Z"/>
      <path ${line} fill="${CREAM}" stroke-width="1.6" d="M-18 6 L-23.6 8.4 L-19 11 L-22 15 L-14 15.4 C-16 12 -18 9 -18 6 Z"/>
      <ellipse cx="31" cy="-3.6" rx="4.4" ry="3.5" fill="#15131c"/><ellipse cx="30" cy="-4.8" rx="1.4" ry="0.8" fill="#8d8a99"/>
      <path ${thin} stroke="var(--ink)" stroke-width="1.8" d="M30 0 C29.6 4 26 7 21.6 7 C17 9.6 13 8.4 10.6 5.4"/>
      <g data-p="eyes"><ellipse cx="4.6" cy="-5" rx="3.7" ry="4.6" fill="#fff"/><ellipse cx="16.6" cy="-7.6" rx="2.9" ry="4" fill="#fff"/><g data-p="look"><ellipse cx="5.2" cy="-4.8" rx="2.8" ry="3.8" fill="#17141f"/><ellipse cx="17" cy="-7.4" rx="2.3" ry="3.3" fill="#17141f"/><circle cx="6.2" cy="-6.4" r="1.1" fill="#fff"/><circle cx="17.8" cy="-8.8" r="0.9" fill="#fff"/></g></g>
      <path data-p="shut" ${thin} stroke="#17141f" stroke-width="2.2" d=""/>
      <path ${thin} stroke="${CREAM}" stroke-width="3" d="M1.4 -13 C3 -14.6 6 -14.6 7.6 -13.4 M14.4 -14.4 C15.4 -15.2 16.8 -15 17.6 -14.2"/>
      <g data-p="ear-n"><path ${line} fill="${COAT}" d="M-9 5 L-7 -17 C-6.4 -20.4 -3 -20.4 -1 -17.6 L10 2 C4 -2 -4 0 -9 5 Z"/><path fill="#9c4315" d="M-5.4 0 L-4.4 -13.6 L4.4 -1.6 C1 -2.4 -3 -1.6 -5.4 0 Z"/></g>
    </g>
  </g>`;
  const parts = partsOf(svg);
  const { part } = parts;
  const set = parts.set.bind(parts);
  const show = parts.show.bind(parts);
  const poseOf = poser(POSES);
  let blink = 90;
  let flap = 0;
  let wagged = 0;
  let wag = 0;
  let eager = 0;

  /** A body as thick as this at each end. */
  function hull(ax, ay, ra, bx, by, rb) {
    const d = Math.hypot(bx - ax, by - ay) || 1;
    const nx = -(by - ay) / d;
    const ny = (bx - ax) / d;
    const at = (x, y, r) => `${n1(x + nx * r)} ${n1(y + ny * r)}`;
    return `M${at(ax, ay, ra)} A${ra} ${ra} 0 0 1 ${at(ax, ay, -ra)} L${at(bx, by, -rb)} A${rb} ${rb} 0 0 1 ${at(bx, by, rb)} Z`;
  }

  return {
    pose: poseOf,
    top: (p) => ({ x: p.cx + 14, y: p.cy - 54 + p.head }),
    /** Wags harder for a while. */
    cheer: () => (eager = 1),

    tick(ax, ay) {
      flap += (clamp(ay * 0.12, -0.7, 0.7) - flap) * 0.2;
      eager = toward(eager, 0, 0.004);
      wagged += 0.16 + eager * 0.28 + wag * 0.3;
      blink -= 1;
      if (blink < 0) blink = 100 + Math.random() * 200;
    },

    draw(now, how, look) {
      const p = poseOf.at(now, how);
      wag = p.wag;
      if (look) {
        p.lx = mix(p.lx, look.x, look.w);
        p.ly = mix(p.ly, look.y, look.w);
        p.nod += clamp(look.y, -1, 0.6) * 0.3 * look.w;
      }
      const c = { x: p.cx, y: p.cy };
      const h = { x: p.hx, y: p.hy };
      const body = hull(c.x, c.y, CHEST, h.x, h.y, RUMP);
      set('body-o', 'd', body);
      set('body-c', 'd', body);
      const under = turned(0, 9, Math.atan2(c.y - h.y, c.x - h.x));
      set('belly', 'd', `M${n1(c.x + under.x - 4)} ${n1(c.y + under.y)}L${n1(h.x + under.x * 0.8 + 6)} ${n1(h.y + under.y * 0.8)}`);
      show('belly', p.thigh < 0.5);
      const tilt = Math.atan2(c.y - h.y, c.x - h.x);
      set('bib', 'transform', `translate(${n1(c.x)} ${n1(c.y)}) rotate(${deg(tilt * 0.5)})`);

      const legs = { a: [c.x - 3, c.y + 5, p.ax, p.ay, -1], b: [c.x + 4, c.y + 4, p.bx, p.by, -1], g: [h.x - 1, h.y + 5, p.gx, p.gy, p.thigh > 0.5 ? 1 : -1], k: [h.x + 5, h.y + 4, p.kx, p.ky, p.thigh > 0.5 ? 1 : -1] };
      Object.entries(legs).forEach(([name, [x, y, fx, fy, bend]]) => {
        const k = joint({ x, y }, { x: fx, y: fy }, BONES[0], BONES[1], bend);
        k.y = Math.min(k.y, -5);
        const rest = `L${n1(k.x)} ${n1(k.y)}L${n1(fx)} ${n1(fy - 1)}`;
        // The ink starts further down, so that the leg grows out of the body
        set(`${name}-o`, 'd', `M${n1(mix(x, k.x, 0.6))} ${n1(mix(y, k.y, 0.6))}${rest}`);
        set(`${name}-c`, 'd', `M${n1(x)} ${n1(y)}${rest}`);
        const off = fy < -9 ? clamp((-9 - fy) * 0.03, 0, 0.7) : 0;
        set(`${name}-paw`, 'transform', `translate(${n1(fx)} ${n1(fy)}) rotate(${deg(off)})`);
      });
      set('thigh', 'transform', `translate(${n1(h.x + 2 + p.thigh * 2)} ${n1(h.y + 1 + p.thigh * 2)}) scale(${(0.86 + p.thigh * 0.16).toFixed(2)})`);

      // Head and neck follow the front of the body
      const n = { x: c.x + 9, y: c.y - 15 + p.head * 0.6 };
      set('neck-o', 'd', `M${n1(c.x + 1)} ${n1(c.y - 3)}L${n1(n.x)} ${n1(n.y)}`);
      set('neck-c', 'd', `M${n1(c.x + 1)} ${n1(c.y - 3)}L${n1(n.x)} ${n1(n.y)}`);
      set('collar', 'transform', `translate(${n1(n.x - 0.6)} ${n1(n.y + 1)}) rotate(${deg(p.nod * 0.4 + 0.12)})`);
      set('head', 'transform', `translate(${n1(n.x + 3)} ${n1(n.y - 17 + p.head * 0.4)}) rotate(${deg(p.nod)})`);
      const ear = clamp(p.ears + flap, -0.9, 0.9);
      set('ear-n', 'transform', `translate(-10 -14) rotate(${deg(-0.14 - ear * 0.6)})`);
      set('ear-f', 'transform', `translate(8 -16) rotate(${deg(0.12 - ear * 0.6)})`);
      const open = p.mouth * 9;
      set('jaw', 'd', p.mouth > 0.08 ? `M9 7 C12 ${n1(10 + open)} 24 ${n1(9 + open)} 26 5 Z` : 'M9 7 L26 5');
      set('tongue', 'd', p.tongue > 0.3 && p.mouth > 0.3 ? `M13 ${n1(6 + open * 0.6)} C15 ${n1(9 + open)} 21 ${n1(8 + open)} 22 ${n1(6 + open * 0.5)} Z` : '');
      const shut = p.eyes || (blink < 7 ? 'asleep' : '');
      show('eyes', !shut);
      set('shut', 'd', shut === 'happy' ? 'M1 -3.6 C2.4 -8 7 -8 8.4 -3.6 M14 -6.4 C15 -10 18.6 -10 19.6 -6.4' : shut ? 'M1 -5 C2.6 -1.6 7 -1.6 8.4 -5 M14 -7.6 C15.4 -4.6 18.4 -4.6 19.6 -7.6' : '');
      set('look', 'transform', `translate(${n1(p.lx * 1)} ${n1(p.ly * 1.3)})`);
      const swing = Math.sin(wagged) * (p.wag + eager * 0.5) * 0.7;
      set('tail', 'transform', `translate(${n1(h.x - 9)} ${n1(h.y - 7)}) rotate(${deg(swing - p.tail * 0.6 + tilt * 0.4)})`);
      return p;
    },
    part,
  };
}
