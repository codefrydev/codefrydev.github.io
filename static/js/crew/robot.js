/**
 * The robot from the first picture on the home page, and the small purple friend that sat on the stone. The robot
 * flies on a flame; 0,0 is on the ground under its feet when it stands. What they do is in minds.js.
 */
import { clamp, deg, mix, n1, partsOf, poser } from './puppet.js';

const line = 'stroke="var(--ink)" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"';
const thin = 'fill="none" stroke-linejoin="round" stroke-linecap="round"';
const LIGHT = '#a9cdf3';
const MID = '#79aee8';
const DARK = '#4b83cf';
const wave = (t, speed, size, late = 0) => Math.sin(t * speed + late) * size;

const EYES = {
  happy: ['M-13 3 C-12 -7 -4 -7 -3 3 M9 2 C10 -7 17 -7 18 2', 3.6],
  open: ['M-8 -4 L-8 2 M13 -4 L13 2', 6.4],
  scan: ['M-13 -1 L-3 -1 M8 -1.4 L18 -1.4', 3.6],
  asleep: ['M-13 -1 C-11 4 -5 4 -3 -1 M8 -1.4 C10 3 16 3 18 -1.4', 3.2],
  love: ['M-8 4 C-14 -1 -14 -6 -11 -6 C-9 -6 -8 -4 -8 -3 C-8 -4 -7 -6 -5 -6 C-2 -6 -2 -1 -8 4 Z M13 4 C7 -1 7 -6 10 -6 C12 -6 13 -4 13 -3 C13 -4 14 -6 16 -6 C19 -6 19 -1 13 4 Z', 2.4],
};

const FLY = { tilt: 0, head: 0, n: 0.5, f: 0.5, feet: 0.35, flame: 1, up: 12, lx: 0, ly: 0, beam: 0, eyes: 'open', mouth: 1 };
const POSES = {
  fly: (t) => ({ ...FLY, n: 0.55 + wave(t, 0.06, 0.14), f: 0.55 + wave(t, 0.06, 0.14, 1), head: wave(t, 0.03, 0.05), eyes: t % 340 > 270 ? 'happy' : 'open' }),
  fast: (t) => ({ ...FLY, n: -0.9 + wave(t, 0.3, 0.1), f: -0.8, feet: 0.9, flame: 1.7, eyes: 'happy' }),
  wave: (t) => ({ ...FLY, n: 0.4, f: 1.75 + wave(t, 0.3, 0.4), eyes: 'happy', head: 0.08 }),
  scan: (t) => ({ ...FLY, n: 0.9, f: 1.3 + wave(t, 0.2, 0.1), eyes: 'scan', beam: 1, ly: 0.4, mouth: 0 }),
  love: (t) => ({ ...FLY, n: 1.6 + wave(t, 0.3, 0.3), f: 1.8 - wave(t, 0.3, 0.3), eyes: 'love' }),
  stand: (t) => ({ ...FLY, up: 0, flame: 0, feet: 0, n: 0.25 + wave(t, 0.04, 0.05), f: 0.25, eyes: 'open' }),
  asleep: (t) => ({ ...FLY, up: 0, flame: 0, feet: 0, n: 0.1, f: 0.1, head: 0.22 + wave(t, 0.03, 0.03), eyes: 'asleep', mouth: 0, ly: 0.5 }),
  held: (t) => ({ ...FLY, flame: t % 8 > 5 ? 0.7 : 0, feet: 0.5 + wave(t, 0.4, 0.5), n: 1.7 + wave(t, 0.4, 0.4), f: 1.7 - wave(t, 0.4, 0.4), eyes: 'open', mouth: 0 }),
};

const arm = (name, colour) => `<g data-p="${name}"><path ${line} fill="${colour}" d="M-5.4 -2 C-6 8 -5 14 -4 16 L4 16 C5.6 13 6 7 5 -2 C4 -6 -4.6 -6 -5.4 -2 Z"/><path ${line} fill="${colour === MID ? LIGHT : MID}" d="M-6 15 C-7 23 -3 26 0 26 C4 26 7 22 6 15 C3 13.4 -3 13.4 -6 15 Z"/></g>`;

export function createRobot(svg) {
  svg.innerHTML = `<g data-p="all">
    <path data-p="beam" fill="#7fe0ff" d=""/>
    <g data-p="flame"><path fill="#7ed3ff" opacity=".55" d="M-9 0 C-12 16 -5 26 0 38 C5 26 12 16 9 0 Z"/><path fill="#e8fbff" d="M-5 0 C-7 11 -3 17 0 24 C3 17 7 11 5 0 Z"/></g>
    ${arm('arm-f', DARK)}
    <g data-p="foot-f"><path ${line} fill="${DARK}" d="M-6 -6 L6 -6 C7 0 12 1 12 6 L-6 6 C-8 2 -7 -3 -6 -6 Z"/></g>
    <g data-p="foot-n"><path ${line} fill="${MID}" d="M-6 -6 L6 -6 C7 0 12 1 12 6 L-6 6 C-8 2 -7 -3 -6 -6 Z"/></g>
    <g data-p="body"><path ${line} fill="${MID}" d="M-16 -12 C-21 6 -12 20 2 20 C15 20 23 6 18 -12 Z"/><path fill="${DARK}" opacity=".45" d="M-16 -8 C-19 6 -12 19 2 19 C-6 14 -11 4 -10 -10 Z"/><path ${line} stroke-width="1.6" fill="${LIGHT}" d="M-2 0 L12 0 C12 6 10 9 5 9 C0 9 -2 6 -2 0 Z"/><path fill="#14246b" d="M-11 -15 L14 -15 L12 -8 C6 -5 -3 -5 -9 -8 Z"/></g>
    ${arm('arm-n', MID)}
    <g data-p="head">
      <path data-p="wire" fill="none" stroke="var(--ink)" stroke-width="5" stroke-linecap="round" d=""/><path data-p="wire-c" fill="none" stroke="${DARK}" stroke-width="2.4" stroke-linecap="round" d=""/>
      <g data-p="bulb"><circle r="5.6" ${line} fill="${LIGHT}"/><circle cx="-1.6" cy="-1.8" r="1.7" fill="#fff"/></g>
      <ellipse cx="34" cy="-25" rx="5" ry="8" ${line} fill="${DARK}"/>
      <path ${line} fill="${LIGHT}" d="M-34 -26 C-34 -46 -18 -56 2 -56 C22 -56 37 -45 37 -26 C37 -9 22 0 2 0 C-18 0 -34 -8 -34 -26 Z"/>
      <path fill="${MID}" opacity=".7" d="M-33 -24 C-32 -9 -17 -1 2 -1 C20 -1 33 -8 36 -20 C26 -8 14 -5 2 -5 C-14 -5 -28 -11 -33 -24 Z"/>
      <path fill="#fff" opacity=".75" d="M-22 -43 C-18 -49 -11 -51 -6 -51 C-6 -47 -13 -45 -18 -39 C-20 -38 -23 -40 -22 -43 Z"/>
      <path ${line} fill="${DARK}" d="M-34 -36 C-42 -36 -45 -31 -45 -26 C-45 -20 -41 -15 -34 -16 C-30 -20 -30 -32 -34 -36 Z"/><ellipse cx="-39.6" cy="-26" rx="3" ry="5.4" fill="${MID}"/>
      <path ${line} fill="#101c5c" d="M-19 -26 C-19 -42 -10 -46 8 -46 C26 -46 33 -41 33 -26 C33 -12 26 -8 8 -8 C-10 -8 -19 -11 -19 -26 Z"/>
      <path fill="#2a3f9c" opacity=".6" d="M-13 -36 C-9 -42 0 -43 8 -43 C0 -39 -8 -34 -12 -26 C-15 -28 -15 -33 -13 -36 Z"/>
      <g data-p="face"><path data-p="eyes" fill="none" stroke="#8be6ff" stroke-linecap="round" stroke-linejoin="round" d=""/><path data-p="mouth" ${thin} stroke="#8be6ff" stroke-width="2.6" d=""/></g>
    </g>
  </g>`;
  const parts = partsOf(svg);
  const set = parts.set.bind(parts);
  const poseOf = poser(POSES);
  const wire = { a: 0, v: 0 };
  let blink = 80;
  return {
    pose: poseOf,
    top: (p) => ({ x: 6, y: -126 - p.up }),
    cheer() {},
    tick(ax) {
      wire.v += (clamp(-ax * 0.5, -0.8, 0.8) - wire.a) * 0.2;
      wire.v *= 0.86;
      wire.a += wire.v;
      blink -= 1;
      if (blink < 0) blink = 120 + Math.random() * 160;
    },
    draw(now, how, look) {
      const p = poseOf.at(now, how);
      if (look) {
        p.lx = mix(p.lx, look.x, look.w);
        p.ly = mix(p.ly, look.y, look.w);
      }
      const y = -30 - p.up + (p.up > 6 ? Math.sin(now * 0.07) * 2.4 : 0);
      set('body', 'transform', `translate(0 ${n1(y)})`);
      set('head', 'transform', `translate(0 ${n1(y - 13)}) rotate(${deg(p.head + p.ly * 0.08)})`);
      set('arm-n', 'transform', `translate(-16 ${n1(y - 7)}) rotate(${deg(p.n * 0.9)})`);
      set('arm-f', 'transform', `translate(18 ${n1(y - 7)}) rotate(${deg(-p.f)})`);
      set('foot-n', 'transform', `translate(${n1(-7 - p.feet * 4)} ${n1(y + 24 - p.feet * 2)}) rotate(${deg(p.feet * 0.7)})`);
      set('foot-f', 'transform', `translate(${n1(9 - p.feet * 4)} ${n1(y + 24 - p.feet * 5)}) rotate(${deg(p.feet * 0.7)})`);
      const burn = p.flame * (0.82 + Math.sin(now * 1.1) * 0.13 + Math.sin(now * 2.3) * 0.08);
      set('flame', 'transform', `translate(-1 ${n1(y + 24)}) scale(${n2(0.7 + burn * 0.25)} ${n2(Math.max(0.01, burn * 0.8))})`);
      set('flame', 'opacity', n2(clamp(p.flame * 2, 0, 1)));
      const tip = { x: 10 + wire.a * 16, y: -74 + Math.abs(wire.a) * 5 };
      const d = `M9 -54 Q${n1(9.4 + wire.a * 4)} -64 ${n1(tip.x)} ${n1(tip.y)}`;
      set('wire', 'd', d);
      set('wire-c', 'd', d);
      set('bulb', 'transform', `translate(${n1(tip.x)} ${n1(tip.y)})`);
      set('face', 'transform', `translate(${n1(4.5 + p.lx * 5)} ${n1(-27 + p.ly * 4)})`);
      const [eyes, width] = EYES[blink < 7 && p.eyes === 'open' ? 'scan' : p.eyes];
      set('eyes', 'd', eyes);
      set('eyes', 'stroke-width', width);
      set('eyes', 'fill', p.eyes === 'love' ? '#ff8fc4' : 'none');
      set('eyes', 'stroke', p.eyes === 'love' ? '#ff8fc4' : '#8be6ff');
      set('mouth', 'd', p.mouth > 0.5 ? 'M-1.6 8.4 C0 12 5 12 6.6 8.4' : 'M0 9.6 L5 9.6');
      const sweep = Math.sin(now * 0.09) * 12;
      set('beam', 'd', p.beam > 0.05 ? `M10 ${n1(y - 38)}L${n1(84)} ${n1(y + 6 + sweep)}L${n1(80)} ${n1(y + 46 + sweep)}Z` : '');
      set('beam', 'opacity', n2(p.beam * (0.24 + Math.sin(now * 0.5) * 0.06)));
      return p;
    },
  };
}

const n2 = (v) => v.toFixed(2);

/** The small purple one goes wherever the girl in the hat goes. Every letter is a square of its colour. */
const PIXELS = ['..aaaaaa..', '.abbbbbba.', 'abbccccbba', 'abbbbbbbba', 'abdebbdeba', 'abddbbddba', 'abbbbbbbba', 'abbbddbbba', 'aabbbbbbaa', 'aabbbbbbaa', '.abbbbbba.', '.aaabbaaa.', '.abb..bba.', '.aaa..aaa.'];
const PAINT = { a: '#5b3fae', b: '#8a6be0', c: '#a98cf2', d: '#231a4d', e: '#ffffff' };

export function createBuddy(svg) {
  const S = 3.6;
  const squares = Object.keys(PAINT).map((key) => {
    let d = '';
    PIXELS.forEach((row, j) => [...row].forEach((ch, i) => ch === key && (d += `M${n1((i - 5) * S)} ${n1((j - 14) * S)}h${S + 0.1}v${S + 0.1}h-${S + 0.1}z`)));
    return `<path fill="${PAINT[key]}" d="${d}"/>`;
  });
  svg.innerHTML = `<g data-p="all">${squares.join('')}</g>`;
  const all = svg.querySelector('[data-p]');
  return {
    /** hop: from 0 on the ground to 1 at the top of a hop. */
    draw(now, hop, hurt) {
      const flat = 1 + Math.sin(now * 0.08) * 0.02 - hurt * 0.2 + hop * 0.08;
      all.setAttribute('transform', `translate(0 ${n1(-hop * 16)}) scale(${n2(2 - flat)} ${n2(flat)})`);
    },
  };
}
