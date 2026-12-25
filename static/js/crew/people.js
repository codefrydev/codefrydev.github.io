/**
 * The five people from the first picture on the home page: how each of them looks, and how a body like theirs
 * walks, sits, lies, jumps and works. What they decide to do is in minds.js.
 *
 * A person is about 200 units tall. Parts with a data-p name are moved in draw(); arms and legs have no shape in the
 * markup, because they are drawn on every frame.
 */
import { along, clamp, deg, footfall, joint, mix, n1, partsOf, poser, ramp, reach, TAU, turned } from './puppet.js';

const THIGH = 35;
const SHIN = 35;
const ANKLE = 10; // above the ground
const UPPER = 25;
const FORE = 24;
const TALL = THIGH + SHIN + ANKLE - 1; // the hip, standing
const NECK = { x: 1, y: -57 }; // from the hip
const NEAR = { x: -7, y: -45 }; // shoulders, from the hip
const FAR = { x: 10, y: -46 };

const line = 'stroke="var(--ink)" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"';
const thin = 'fill="none" stroke-linejoin="round" stroke-linecap="round"';

/** Curls: the ink goes round the whole head of hair, not round every curl. */
const curls = (colour, list) => {
  const all = list.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('');
  return `<g fill="var(--ink)" stroke="var(--ink)" stroke-width="4">${all}</g><g fill="${colour}">${all}</g>`;
};

// ---------- How they look ----------
// Hair and hats are drawn around the middle of the head; the face goes from -24 to 25 across.

export const LOOKS = {
  bun: {
    skin: '#f4b487', shade: '#dc9468', blush: '#ee8f6d', brow: '#1d1a26',
    top: '#7a49c4', topDark: '#5f35a3', topLight: '#9468da', legs: '#263a69', legsDark: '#1b2a50', cuff: '#34497e',
    shoe: '#4b47bd', laptop: '#666b8c', lashes: true,
    logo: '<circle cx="24" cy="-13" r="3.4" fill="#a9aec9"/>',
    umbrella: ['#7a49c4', '#f4c9ff'],
    back: `<path ${line} fill="#25222f" d="M-20 -20 C-34 -12 -31 8 -40 21 C-36 24 -33 23 -30 21 C-32 28 -27 34 -20 33 C-8 38 14 37 24 32 C31 32 36 25 33 17 C37 6 34 -12 26 -22 Z"/>
      <path fill="#5b36a8" d="M-27 20 C-24 10 -24 4 -22 0 L-12 30 C-18 33 -26 31 -27 20 Z M20 31 C28 24 27 12 28 2 C32 10 33 24 26 29 Z"/>`,
    front: `<path ${line} fill="#25222f" d="M-27 -39 C-30 -51 -19 -58 -9 -55 C1 -52 3 -41 -3 -35 C-10 -28 -25 -30 -27 -39 Z"/>
      <path ${thin} stroke="#4a4658" stroke-width="1.6" d="M-21 -47 C-16 -51 -9 -50 -6 -46 M-20 -40 C-16 -43 -11 -42 -8 -39"/>
      <path ${thin} stroke="#5b36a8" stroke-width="3" d="M-17 -31 C-12 -30 -6 -32 -3 -35"/>
      <path ${line} fill="#25222f" d="M-22 7 C-31 -9 -25 -31 0 -34 C22 -36 34 -20 31 1 C31 9 30 16 26 22 C26 10 25 -1 19 -10 C16 -15 12 -19 8 -21 C1 -13 -9 -9 -16 -8 C-19 -5 -20 1 -22 7 Z"/>
      <path fill="#6a41bd" d="M10 -21 C22 -16 29 -2 27 17 C31 4 31 -14 19 -23 Z M7 -20 C0 -13 -8 -10 -15 -9 C-9 -13 -2 -17 3 -23 Z"/>
      <path ${thin} stroke="#4a4658" stroke-width="1.8" d="M-16 -20 C-10 -27 0 -30 8 -29"/>`,
  },
  glasses: {
    skin: '#f0a978', shade: '#d58a5a', blush: '#e88762', brow: '#171b2b',
    top: '#46946a', topDark: '#347653', topLight: '#5fae83', legs: '#2a3458', legsDark: '#1e2743', cuff: '#38456f',
    shoe: '#24304f', laptop: '#a9adc8',
    logo: '<path d="M24 -8 C19 -12 18 -17 21.4 -18 C23 -18.4 24.2 -17.4 24.6 -16.4 C25.2 -17.4 26.8 -18.2 28.2 -17.4 C31 -15.6 28.6 -11 24 -8 Z" fill="#eef0fa"/>',
    umbrella: ['#46946a', '#d9f3e4'],
    back: curls('#1c2133', [[-22, 0, 9], [-24, 10, 7], [-17, 16, 7]]),
    front: `${curls('#1c2133', [[-24, -8, 9], [-23, -20, 9], [-13, -29, 10], [0, -33, 10], [13, -32, 9], [23, -25, 8], [27, -16, 5.5], [-10, -18, 11], [4, -21, 9], [15, -20, 7]])}
      <path ${thin} stroke="#3a4259" stroke-width="1.8" d="M-22 -22 C-20 -27 -15 -28 -12 -26 M-8 -33 C-4 -37 2 -37 4 -34 M11 -33 C14 -36 19 -34 20 -31"/>`,
    over: `<g ${thin} stroke="#171b2b" stroke-width="2.1"><path d="M-19 0 L-4 0"/><circle cx="4" cy="1" r="8.2" fill="#fff" fill-opacity=".14"/><circle cx="20.5" cy="0.4" r="6.9" fill="#fff" fill-opacity=".14"/><path d="M12.2 0 L13.6 0"/></g>`,
  },
  red: {
    skin: '#fac7a2', shade: '#e6a27a', blush: '#f58f72', brow: '#8f3a12',
    top: '#efb73c', topDark: '#cf9122', topLight: '#f8d06c', legs: '#4a7eac', legsDark: '#36638d', cuff: '#6b9ac4',
    shoe: '#33478a', laptop: '#666b8c', lashes: true, wear: 'sweater', logo: '',
    umbrella: ['#efb73c', '#fff3cf'],
    back: `<path ${line} fill="#cf5019" d="M-17 -26 C-36 -18 -31 6 -38 19 C-47 33 -38 44 -45 57 C-34 66 -22 62 -15 55 C-4 62 14 54 20 44 C30 45 35 37 32 28 C37 12 36 -14 25 -24 Z"/>
      <path ${thin} stroke="#a93a0c" stroke-width="2" d="M-30 20 C-36 34 -30 44 -34 54 M-20 24 C-26 36 -20 46 -22 55 M26 20 C28 28 24 36 22 40"/>`,
    front: `<path ${line} fill="#e2652a" d="M-21 10 C-33 -6 -27 -31 -3 -35 C5 -39 22 -34 28 -20 C33 -9 31 6 28 17 C28 4 26 -4 20 -12 C17 -16 13 -20 11 -24 C6 -15 -6 -9 -15 -7 C-18 -3 -19 4 -21 10 Z"/>
      <path ${thin} stroke="#f38c52" stroke-width="2" d="M-18 -17 C-13 -26 -4 -30 5 -30 M16 -28 C21 -25 25 -19 26 -13"/>
      <path ${thin} stroke="#b8440f" stroke-width="1.6" d="M11 -24 C9 -28 6 -31 1 -33 M-14 -8 C-7 -12 0 -16 5 -22"/>`,
  },
  blue: {
    skin: '#8a5433', shade: '#6d3f24', blush: '#a4573a', brow: '#1c1210',
    top: '#2c6bd8', topDark: '#1f50ae', topLight: '#5390f0', legs: '#273f7c', legsDark: '#1b2e60', cuff: '#345091',
    shoe: '#2355a8', laptop: '#666b8c', logo: '',
    umbrella: ['#2c6bd8', '#d5e6ff'],
    back: curls('#2d211d', [[-25, 2, 10], [-22, 13, 8]]),
    front: `${curls('#2d211d', [[-28, -8, 10], [-30, -20, 10], [-24, -32, 11], [-12, -40, 11], [2, -42, 11], [15, -38, 10], [25, -29, 9], [27, -19, 6], [-13, -22, 13], [3, -28, 11], [15, -25, 8]])}
      <path ${thin} stroke="#4d3a33" stroke-width="1.8" d="M-29 -23 C-28 -28 -24 -30 -21 -29 M-16 -40 C-13 -44 -8 -44 -6 -42 M3 -43 C6 -46 11 -44 12 -41 M-18 -24 C-16 -28 -12 -29 -9 -27"/>`,
  },
  beanie: {
    skin: '#f6bd94', shade: '#de9a70', blush: '#f08d74', brow: '#3a1f66',
    top: '#2a2a35', topDark: '#1d1d26', topLight: '#454556', legs: '#6335aa', legsDark: '#4a2587', cuff: '#7a4cc2',
    shoe: '#2b2b35', sole: '#a06a40', laptop: '#666b8c', lashes: true, wear: 'shirt', boots: true,
    logo: '<path d="M17 -16 h3 v-2 h3 v2 h3 v4 h-2 v2 h-2 v2 h-1 v-2 h-2 v-2 h-2 Z" fill="#43475f"/><path d="M26 -18 h3 v-2 h3 v2 h3 v4 h-2 v2 h-2 v2 h-1 v-2 h-2 v-2 h-2 Z" fill="#d9a5f5"/>',
    umbrella: ['#2a2a35', '#c9a4ff'],
    back: `<path ${line} fill="#5c2f9a" d="M-20 -18 C-33 -8 -27 8 -36 20 C-33 24 -30 23 -28 22 C-29 30 -22 34 -15 33 C-4 37 16 36 24 31 C32 32 36 24 32 17 C36 6 34 -10 27 -20 Z"/>
      <path ${thin} stroke="#7d4fc4" stroke-width="2" d="M-25 8 C-26 16 -24 24 -20 29 M28 4 C30 14 28 22 25 27"/>`,
    front: `<path ${line} fill="#6b3ab0" d="M-22 8 C-28 -4 -25 -16 -16 -21 L27 -20 C32 -8 31 6 28 16 C27 4 25 -5 20 -12 C14 -13 9 -15 5 -18 C0 -12 -9 -9 -16 -8 C-19 -4 -20 2 -22 8 Z"/>
      <path ${line} fill="#2a2a35" d="M-28 -17 C-37 -33 -22 -49 -2 -48 C20 -48 33 -35 30 -18 Z"/>
      <path ${line} fill="#383845" d="M-30 -12 C-33 -18 -31 -24 -27 -25 C-10 -31 14 -32 30 -25 C34 -22 34 -15 31 -12 C13 -20 -12 -19 -30 -12 Z"/>
      <path ${thin} stroke="#1d1d26" stroke-width="1.5" d="M-20 -26 L-22 -17 M-10 -28 L-11 -19 M0 -29 L0 -19.5 M10 -29 L11 -19 M20 -27 L22 -16.5"/>
      <path ${thin} stroke="#50505f" stroke-width="1.8" d="M-22 -33 C-17 -40 -8 -43 1 -43"/>`,
    over: `<path ${thin} stroke="#e8edf5" stroke-width="1.7" d="M-20 11 L-20 16"/>`,
  },
};

function torso(c) {
  const neck = `<path fill="${c.shade}" d="M-7 -68 L9 -68 L9 -48 L-7 -48 Z"/>`;
  const body = 'M-15 5 C-21 -8 -21 -30 -17 -42 C-14 -51 -7 -55 1 -55 C10 -55 16 -51 18 -41 C21 -28 20 -8 17 5 Z';
  const hem = `<path ${line} fill="${c.topDark}" d="M-18 -4 C-6 1 9 1 19 -4 L18 5 C8 9 -8 9 -16 5 Z"/>`;
  if (c.wear === 'shirt') {
    return `<path ${line} fill="${c.top}" d="${body}"/>${neck}
      <path ${line} fill="${c.shade}" stroke-width="1.6" d="M-8 -54 C-6 -45 9 -45 11 -54 Z"/>
      <path ${thin} stroke="${c.topLight}" stroke-width="2" d="M-9 -53 C-7 -42 10 -42 12 -53 M-14 -10 C-12 -6 -8 -4 -4 -4 M15 -22 C13 -18 11 -16 8 -15"/>
      <path ${thin} stroke="#dfe4ee" stroke-width="1.6" d="M-6 -51 C-3 -40 2 -34 4 -30 C6 -34 9 -42 10 -51"/>
      <ellipse cx="4" cy="-26" rx="3.6" ry="4.6" fill="#e0a53c" stroke="#7a5418" stroke-width="1"/><ellipse cx="4" cy="-26" rx="1.8" ry="2.6" fill="#3f63b8"/>`;
  }
  if (c.wear === 'sweater') {
    return `<path ${line} fill="${c.top}" d="${body}"/>
      <path fill="${c.topDark}" opacity=".45" d="M-15 3 C-20 -8 -20 -26 -17 -38 C-14 -24 -14 -10 -9 4 Z"/>${hem}
      <path ${thin} stroke="${c.top}" stroke-width="1.3" d="M-10 0 L-10 6 M-3 1 L-3 7 M4 1 L4 7 M11 0 L11 6"/>${neck}
      <path ${line} fill="${c.topDark}" d="M-11 -54 C-13 -49 -10 -44 1 -43 C12 -43 16 -49 14 -54 C10 -49 -6 -49 -11 -54 Z"/>`;
  }
  return `<path ${line} fill="${c.topDark}" d="M-19 -46 C-27 -58 -17 -69 -2 -67 C14 -67 23 -60 18 -47 Z"/>
    <path ${line} fill="${c.top}" d="${body}"/>
    <path fill="${c.topDark}" opacity=".5" d="M-15 3 C-20 -8 -20 -26 -17 -38 C-14 -24 -14 -10 -9 4 Z"/>
    <path ${thin} stroke="${c.topDark}" stroke-width="1.8" d="M-6 -21 L11 -21 L15 -7 M-6 -21 L-10 -7"/>${hem}${neck}
    <path ${line} fill="${c.topLight}" d="M-18 -47 C-17 -55 -12 -59 -8 -58 C-6 -51 -2 -47 4 -44 C9 -48 11 -53 11 -58 C17 -57 20 -51 17 -46 C13 -40 9 -37 4 -37 C-4 -37 -13 -41 -18 -47 Z"/>
    <path ${thin} stroke="#f3f5fb" stroke-width="2" data-p="strings" d=""/>`;
}

function face(c) {
  const eye = (name, x, y, w, lash) => `<g data-p="${name}"><g transform="translate(${x} ${y})">
      <ellipse rx="${w}" ry="6.4" fill="#fff"/>
      <g data-p="${name}-look"><ellipse rx="${w * 0.72}" ry="5" fill="#17141f"/><circle cx="${w * 0.24}" cy="-1.9" r="1.4" fill="#fff"/></g>
      <path ${thin} stroke="#17141f" stroke-width="2" d="M${-w - 0.4} -3 C${-w * 0.6} -7.6 ${w * 0.6} -7.6 ${w + 0.4} -3${lash}"/></g></g>`;
  return `<path ${line} fill="${c.skin}" d="M-23 -4 C-24 -24 -10 -29 3 -29 C18 -29 27 -19 26 -3 C26 11 18 24 6 25 C-8 26 -22 13 -23 -4 Z"/>
    <path fill="${c.shade}" opacity=".5" d="M-22 2 C-18 15 -8 22 6 25 C-8 26 -20 15 -22 2 Z"/>
    <path ${line} fill="${c.skin}" d="M-19 -3 C-25 -6 -29 0 -27 6 C-26 12 -20 13 -17 9 Z"/>
    <path ${thin} stroke="${c.shade}" stroke-width="1.8" d="M-24 2 C-22 1 -20 3 -20 7"/>
    <g data-p="face">
      <ellipse cx="-4" cy="10" rx="5" ry="3" fill="${c.blush}" opacity=".5"/><ellipse cx="21.5" cy="9.5" rx="3.2" ry="2.8" fill="${c.blush}" opacity=".5"/>
      <g data-p="eyes">${eye('eye-n', 4, 1, 4.7, '')}${eye('eye-f', 19, 0.4, 3.8, c.lashes ? ' l2 -1.6' : '')}
        ${c.lashes ? '<path fill="none" stroke="#17141f" stroke-width="1.6" stroke-linecap="round" d="M-0.8 -1.6 L-3 -3.4"/>' : ''}</g>
      <path data-p="shut" ${thin} stroke="#17141f" stroke-width="2.2" d=""/>
      <g data-p="brows" ${thin} stroke="${c.brow}" stroke-width="3"><path d="M-3.5 -10.5 C0 -13.5 6 -13.8 9.5 -11.4"/><path d="M15.5 -11.8 C18.5 -13.8 22 -13 24 -10.8"/></g>
      <path ${thin} stroke="${c.shade}" stroke-width="2" d="M13.6 3.6 C16.6 5.4 16.4 8 13.4 8.2"/>
      <path data-p="mouth" stroke="#5a2321" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" d=""/>
      <path data-p="teeth" fill="#fff" d=""/>
    </g>`;
}

const MOUTHS = {
  smile: ['M5.5 12.5 C8 16.4 14 16.8 17.5 12.6', 'none', ''],
  grin: ['M4 11.4 C8 13 14 13 18.4 11 C18 18.4 13.6 20.4 10.6 20 C7 19.8 4.4 16.6 4 11.4 Z', '#8e2f38', 'M5 12.2 C8.6 13.6 13.6 13.6 17.6 12 L17.2 14.6 C13.6 16 8.8 16 5.8 14.8 Z'],
  oh: ['M9 14.6 C9 11.6 14.6 11.6 14.6 14.8 C14.6 19 9 19 9 14.6 Z', '#8e2f38', ''],
  yawn: ['M7 13.6 C7 8.8 16.6 8.8 16.6 14 C16.6 22 7 22 7 13.6 Z', '#8e2f38', ''],
  flat: ['M7 14.4 C10 15.4 13.6 15.2 16 14', 'none', ''],
};

const SHUT = {
  happy: 'M-0.6 3 C1 -2.6 7 -2.6 8.6 3 M15.4 2.4 C16.6 -2.6 21.6 -2.6 22.8 2.4',
  asleep: 'M-0.6 1.4 C1.4 5.4 6.8 5.4 8.6 1.4 M15.4 1 C17 4.8 21.4 4.8 22.8 1',
};

const shoe = (c, far) => {
  const upper = far ? c.legsDark : c.shoe;
  if (c.boots) {
    return `<path ${line} fill="${c.sole}" d="M-9.5 5.5 L19.5 5.5 L19 10 L8 10 L7 8.8 L1 8.8 L0 10 L-9 10 Z"/>
      <path ${line} fill="${c.shoe}" d="M-9 6 C-9 -2 -8.5 -9 -8 -12 L6 -12 C6 -7 7 -3 10 -2 C16 -1 19.5 1.5 19.5 6 Z"/>
      <path ${thin} stroke="#8b8b9a" stroke-width="1.4" d="M1.5 -8.5 L6.6 -7.5 M2.5 -5 L7.4 -4 M5 -1.8 L9.4 -1.2"/>`;
  }
  return `<path ${line} fill="${far && !c.wear ? upper : c.shoe}" d="M-8 7 C-9 2 -8 -2 -7.4 -4.5 L5.4 -4.5 C7 0 13 1 16.6 3 C18.6 4.4 19 6 18.8 7 Z"/>
    <path fill="#f4efe6" d="M11 1 C16.6 2.4 18.8 4.6 18.8 7 L10 7 C9.6 4.6 10 2.4 11 1 Z"/>
    <path ${line} fill="#f4efe6" stroke-width="1.6" d="M-8.6 6.4 L19.2 6.4 C19.8 8.4 19.4 10 18.4 10 L-8 10 C-9 9 -9 7.6 -8.6 6.4 Z"/>
    <path ${thin} stroke="#f4efe6" stroke-width="1.6" d="M2.4 -2.4 L6.4 -3 M4 0.6 L8.4 -0.6 M6.6 3 L10.4 1.6"/>`;
};

const hand = (c, side) => `<g data-p="hand-${side}">
    <g data-p="held-${side}"></g>
    <g data-p="mitt-${side}"><path ${line} fill="${c.skin}" d="M-4.6 0 C-6.4 5 -5.4 11 -0.6 11.8 C4 12.2 6 8 4.8 0 Z"/><path ${line} fill="${c.skin}" stroke-width="1.6" d="M3 1.4 C7 2 8.4 5.6 6.6 7.4 C5 8 3.6 6.4 2.8 5"/></g>
    <g data-p="open-${side}"><g fill="none" stroke-linecap="round"><path stroke="var(--ink)" stroke-width="7" d="M0 4 L-5.6 11.4 M0 4 L-1.8 14.6 M0 4 L2.4 14.2 M1 3 L8 7"/><path stroke="var(--ink)" stroke-width="13" d="M0 3 L0 5"/><path stroke="${c.skin}" stroke-width="3.6" d="M0 4 L-5.6 11.4 M0 4 L-1.8 14.6 M0 4 L2.4 14.2 M1 3 L8 7"/><path stroke="${c.skin}" stroke-width="9.4" d="M0 3 L0 5"/></g></g>
    <g data-p="point-${side}"><path ${line} fill="${c.skin}" d="M-4.8 0 C-6 5 -4.8 9.4 -2 10 L-1.6 17.4 C-1.4 20 2 20 2.2 17.4 L2.4 9.6 C5 8 5.2 4 4.8 0 Z"/></g>
  </g>`;

const limb = (name, inner = '') => `<g data-p="${name}">
    <path data-p="${name}-skin-o" fill="none" stroke="var(--ink)" stroke-linecap="round" stroke-linejoin="round"/><path data-p="${name}-skin" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    ${inner}
    <path data-p="${name}-o" fill="none" stroke="var(--ink)" stroke-linecap="butt" stroke-linejoin="round"/><path data-p="${name}-c" fill="none" stroke-linecap="butt" stroke-linejoin="round"/>
    <path data-p="${name}-cuff-o" fill="none" stroke="var(--ink)" stroke-linecap="butt"/><path data-p="${name}-cuff" fill="none" stroke-linecap="butt"/>
  </g>`;

const PROPS = (c) => `
  <g data-p="laptop"><path ${line} fill="#8a8fae" d="M-15 -1 L12 -1 L12 3 L-13 3 C-15 3 -15.6 1 -15 -1 Z"/>
    <path ${line} fill="${c.laptop}" d="M9 3 C7.4 3 6.8 2 7.2 0.6 L14 -24 C14.4 -25.4 15.4 -26 16.6 -26 L42 -24.6 C43.6 -24.4 44.2 -23.4 43.8 -22 L36.4 1.4 C36 2.6 35.2 3 34 3 Z"/>
    <path ${thin} stroke="#fff" stroke-opacity=".28" stroke-width="1.6" d="M17 -23.4 L40.6 -22"/>${c.logo}</g>
  <g data-p="corn"><path ${line} fill="#fff4d0" d="M-9 -20 C-13 -27 -5 -31 -2 -27 C0 -33 9 -32 9 -26 C15 -28 17 -21 13 -19 Z"/>
    <path ${line} fill="#fff" d="M-11 -20 L15 -20 L11 6 L-7 6 Z"/><path fill="#e2474b" d="M-7 -19 L-2 -19 L-1.4 5 L-4.6 5 Z M3 -19 L8 -19 L6.6 5 L3 5 Z"/></g>`;

const HELD = {
  mug: `<g transform="translate(5 9) rotate(4)"><path fill="none" stroke="var(--ink)" stroke-width="6" d="M8 -4 C16 -5 16 6 8 5"/><path fill="none" stroke="#2f62c9" stroke-width="2.6" d="M8 -4 C16 -5 16 6 8 5"/>
    <path ${line} fill="#2f62c9" d="M-9 -8 L9 -8 L8 9 C5 11 -5 11 -8 9 Z"/><path fill="#3b2418" d="M-7.6 -7.4 L7.6 -7.4 L7 -5 L-7 -5 Z"/><path ${thin} stroke="#a9c8ff" stroke-width="1.6" d="M-3 0 L-5.4 2.6 L-3 5.2 M3 0 L5.4 2.6 L3 5.2"/></g>`,
  pen: `<path fill="none" stroke="var(--ink)" stroke-width="4.6" stroke-linecap="round" d="M-3 -9 L4 15"/><path fill="none" stroke="#39405e" stroke-width="2.6" stroke-linecap="round" d="M-3 -9 L4 15"/>`,
  pad: `<g transform="translate(3 10) rotate(-14)"><path ${line} fill="#30344d" d="M-13 -5 C-10 -9 10 -9 13 -5 C17 1 17 10 13 10 C10 10 8 5 5 4 L-5 4 C-8 5 -10 10 -13 10 C-17 10 -17 1 -13 -5 Z"/>
    <path ${thin} stroke="#aab2d8" stroke-width="2" d="M-9 -4 L-9 1 M-11.5 -1.5 L-6.5 -1.5"/><circle cx="7" cy="-3.6" r="1.7" fill="#3fbf8f"/><circle cx="10.4" cy="-0.8" r="1.7" fill="#ef5b5b"/><circle cx="5.6" cy="0" r="1.7" fill="#f2b632"/></g>`,
};

const umbrella = ([dark, light]) => `<g><path fill="none" stroke="var(--ink)" stroke-width="4.6" stroke-linecap="round" d="M0 10 L0 -58"/><path fill="none" stroke="#c9ccd8" stroke-width="2.2" stroke-linecap="round" d="M0 10 L0 -58"/>
    <path ${line} fill="${dark}" d="M-52 -40 C-48 -70 -24 -82 0 -82 C24 -82 48 -70 52 -40 C46 -46 40 -46 34 -40 C28 -46 20 -46 15 -40 C9 -46 -9 -46 -15 -40 C-20 -46 -28 -46 -34 -40 C-40 -46 -46 -46 -52 -40 Z"/>
    <path fill="${light}" d="M-34 -41 C-32 -62 -16 -80 0 -81 C-10 -72 -15 -56 -15 -41 C-20 -46 -28 -46 -34 -41 Z M34 -41 C32 -62 16 -80 0 -81 C10 -72 15 -56 15 -41 C20 -46 28 -46 34 -41 Z"/>
    <path ${thin} stroke="var(--ink)" stroke-width="3" d="M0 -82 L0 -87"/></g>`;

// ---------- How they move ----------

const STAND = {
  hx: 0, hy: -TALL, lean: 0.02, head: 0, n1: 0.06, n2: 0.22, f1: -0.02, f2: 0.26,
  nx: -7, ny: -ANKLE, nt: 0, fx: 9, fy: -ANKLE, ft: 0,
  nkx: 0, nky: 0, nkw: 0, fkx: 0, fky: 0, fkw: 0, // knees that are placed rather than worked out
  front: 0, brow: 0, bend: 0, laptop: 0, tablet: 0, corn: 0, lx: 0, ly: 0, tip: 0,
  mouth: 'smile', eyes: '', handN: 'mitt', handF: 'mitt', prop: '',
};

const shoulder = (p, side) => {
  const s = turned(side.x, side.y, p.lean);
  return { x: p.hx + s.x, y: p.hy + s.y };
};
const put = (p, arm, x, y) => {
  const [a, b] = reach(shoulder(p, arm === 'n' ? NEAR : FAR), { x, y }, UPPER, FORE);
  p[`${arm}1`] = a;
  p[`${arm}2`] = b;
  return p;
};
const wave = (t, speed, size, late = 0) => Math.sin(t * speed + late) * size;

const WALK = { on: 0.6, far: 68, lift: 11, toe: 12, heel: 7, ankle: ANKLE };
const RUN = { on: 0.36, far: 124, lift: 27, toe: 12, heel: 7, ankle: ANKLE, roll: 0.9, strike: 0.1 };

/** How far one goes while both feet take a step, in units. run is 0 for a walk and 1 for a run. */
export const stride = (run) => mix(WALK.far, RUN.far, run);

const typing = (p, t, x, y) => {
  p.laptop = 1;
  put(p, 'f', x + 7 + wave(t, 0.5, 1.6, 1), y - 3 - Math.abs(wave(t, 0.39, 2.2)));
  put(p, 'n', x + wave(t, 0.43, 1.6), y - 3 - Math.abs(wave(t, 0.47, 2.4, 2)));
  p.brow = wave(t, 0.03, 0.6);
  p.head = 0.1 + wave(t, 0.021, 0.05);
  p.lx = 0.5;
  p.ly = 0.55;
};

const POSES = {
  stand: (t) => ({ ...STAND, hx: wave(t, 0.02, 1.4), n1: 0.06 + wave(t, 0.03, 0.04), f1: -0.02 + wave(t, 0.03, 0.04, 1), head: wave(t, 0.017, 0.03) }),

  walk(t, { phase, run }) {
    const gait = {};
    Object.keys(WALK).forEach((key) => (gait[key] = mix(WALK[key], RUN[key], run)));
    gait.roll = mix(0.6, 0.9, run);
    gait.strike = mix(0.35, 0.1, run);
    const near = footfall(phase, gait);
    const far = footfall(phase + 0.5, gait);
    // Over the standing foot she is highest in a walk, and lowest in a run
    const bob = Math.cos((phase - gait.on / 2) * 2 * TAU);
    const swing = -Math.cos(phase * TAU) * mix(0.44, 0.95, run);
    return {
      ...STAND,
      hx: 0, hy: -TALL + mix(3.4, 5, run) + bob * mix(-2, 4.6, run),
      lean: mix(0.05, 0.26, run), head: mix(0, -0.08, run) + bob * 0.02,
      n1: swing + mix(0.04, 0.02, run), n2: mix(0.32, 1.5, run) + swing * 0.2,
      f1: -swing + mix(0.04, 0.02, run), f2: mix(0.32, 1.5, run) - swing * 0.2,
      nx: near.x, ny: near.y, nt: near.turn, fx: far.x, fy: far.y, ft: far.turn,
      mouth: run > 0.6 ? 'grin' : 'smile', brow: run * 0.6,
    };
  },

  crouch: () => ({ ...STAND, hy: -55, hx: -7, lean: 0.5, head: -0.22, n1: -0.95, n2: 0.3, f1: -0.85, f2: 0.3, brow: -0.4, ly: -0.6 }),
  land: () => ({ ...STAND, hy: -50, hx: -5, lean: 0.42, head: -0.1, n1: 0.7, n2: 0.5, f1: 0.95, f2: 0.4, nx: -10, fx: 13, mouth: 'flat' }),

  air(t, { rise }) {
    // rise: 1 on the way up, -1 on the way down
    const up = clamp(rise * 0.5 + 0.5, 0, 1);
    return {
      ...STAND, lean: mix(-0.04, 0.16, up), head: mix(0.12, -0.12, up), n1: mix(-1.9, -0.7, up) + wave(t, 0.5, 0.12), n2: 0.4, f1: mix(2.1, 1.7, up) - wave(t, 0.5, 0.1), f2: 0.5,
      nx: mix(-10, -17, up), ny: mix(-14, -16, up), nt: mix(0.25, 0.75, up), fx: mix(15, 20, up), fy: mix(-17, -36, up), ft: mix(0.15, 0.25, up),
      mouth: 'grin', brow: 0.8, handN: 'open', handF: 'open',
    };
  },

  umbrella: (t) => ({
    ...STAND, lean: 0.02, head: -0.05, f1: 2.45, f2: 0.7, n1: -0.5 + wave(t, 0.05, 0.12), n2: 0.4,
    nx: -5 + wave(t, 0.06, 3), ny: -13, nt: 0.5, fx: 6 + wave(t, 0.06, 4, 0.6), fy: -17, ft: 0.4, prop: 'umbrella', mouth: 'grin', ly: 0.4,
  }),

  held(t) {
    const kick = 0.34;
    return {
      ...STAND, lean: 0.03, head: 0.05 + wave(t, 0.11, 0.06), n1: 0.7 + wave(t, kick, 0.5), n2: 0.4, f1: 1.1 - wave(t, kick, 0.5), f2: 0.5,
      nx: 1 + wave(t, kick, 14), ny: -18 - wave(t, kick, 7, 1), nt: 0.5, fx: 6 - wave(t, kick, 14), fy: -18 + wave(t, kick, 7, 1), ft: 0.4,
      mouth: 'oh', brow: 1.2, handN: 'open', handF: 'open',
    };
  },

  /** On the ground with the legs crossed. */
  lotus(t) {
    const p = {
      ...STAND, hx: -5, hy: -17, lean: 0.05 + wave(t, 0.02, 0.012), front: 1,
      nkx: -29, nky: -14, nkw: 1, nx: 15, ny: -9, nt: -0.2, fkx: 29, fky: -16, fkw: 1, fx: -8, fy: -8, ft: 2.9,
    };
    typing(p, t, 13, -26);
    return p;
  },
  lotusPoint(t) {
    const p = { ...POSES.lotus(t), head: -0.08, lx: 0.8, ly: -0.35, mouth: 'grin', handF: 'point', brow: 0.9 };
    p.f1 = 1.95 + wave(t, 0.13, 0.05);
    p.f2 = 0.12;
    return p;
  },
  /** Watching the film. The hand goes from the box to the mouth. */
  popcorn(t) {
    const up = ramp(Math.sin(t * 0.055), 0.2, 0.8);
    const p = { ...POSES.lotus(t), laptop: 0, corn: 1, head: -0.06, ly: -0.2, lx: 0.4, brow: 0.7, mouth: up > 0.6 ? 'oh' : 'smile' };
    put(p, 'n', mix(17, 13, up), mix(-38, -80, up));
    return put(p, 'f', 24, -27);
  },
  /** Something is coming down. */
  duck(t) {
    const p = { ...POSES.lotus(t), laptop: 0, lean: 0.36, head: 0.3, eyes: 'asleep', mouth: 'oh', brow: -0.6 };
    put(p, 'n', 27, -92 + wave(t, 0.5, 1));
    return put(p, 'f', 36, -84 - wave(t, 0.5, 1));
  },
  asleep(t) {
    const p = { ...POSES.lotus(t), laptop: 0, lean: 0.2 + wave(t, 0.03, 0.02), head: 0.42 + wave(t, 0.03, 0.04), eyes: 'asleep', mouth: 'flat', brow: 0, lx: 0, ly: 0.3 };
    put(p, 'n', 10, -22);
    return put(p, 'f', 17, -23);
  },

  /** On an edge, legs hanging over it. */
  dangle(t) {
    const p = {
      ...STAND, hx: -4, hy: -10, lean: -0.02 + wave(t, 0.02, 0.015), front: 1,
      nx: 21 + wave(t, 0.055, 7), ny: 30, nt: 0.25 + wave(t, 0.055, 0.2, -0.6), fx: 28 - wave(t, 0.055, 7), fy: 29, ft: 0.25 - wave(t, 0.055, 0.2, -0.6),
    };
    typing(p, t, 13, -22);
    return p;
  },
  dangleRest(t) {
    const p = { ...POSES.dangle(t), laptop: 0, lean: -0.16, head: 0.02 + wave(t, 0.02, 0.05), lx: 0.2, ly: -0.2, mouth: 'smile' };
    put(p, 'n', -20, -12);
    return put(p, 'f', -9, -12);
  },

  /** On the tummy, drawing, with the feet in the air. */
  prone(t) {
    const p = {
      ...STAND, hx: -22, hy: -12, lean: 1.16, head: -0.06 + wave(t, 0.018, 0.04), lx: 0.6, ly: 0.35, tablet: 1, prop: 'pen',
      nx: -57 + wave(t, 0.05, 9), ny: -44 + Math.abs(wave(t, 0.05, 2)), nt: 3.75 + wave(t, 0.05, 0.25), fx: -47 - wave(t, 0.05, 9), fy: -42, ft: 3.6 - wave(t, 0.05, 0.25), mouth: 'smile',
    };
    put(p, 'n', 32, -32);
    return put(p, 'f', 61 + wave(t, 0.17, 5) + wave(t, 0.071, 4), -14 + wave(t, 0.23, 1.6));
  },

  wave: (t) => ({ ...STAND, lean: -0.03, head: 0.05 + wave(t, 0.2, 0.03), f1: 1.95, f2: 0.75 + wave(t, 0.27, 0.42), handF: 'open', mouth: 'grin', brow: 1, eyes: t % 90 > 55 ? 'happy' : '' }),
  point: (t) => ({ ...STAND, lean: 0.04, head: -0.04, f1: 1.72 + wave(t, 0.16, 0.05), f2: 0.08, n1: -0.25, n2: 1.1, handF: 'point', mouth: 'grin', brow: 0.9, lx: 0.8, ly: -0.2 }),

  /** Tapping what is in front. The hand is there once in every 46 ticks. */
  push(t) {
    const tap = Math.pow(Math.max(0, Math.sin((t / 46) * TAU)), 3);
    const p = { ...STAND, hx: 3 + tap * 5, hy: -TALL + 3, lean: 0.1 + tap * 0.12, head: -0.16, nx: -14, fx: 14, mouth: 'grin', handN: 'open', lx: 0.8, ly: -0.5, brow: 0.7 };
    put(p, 'n', 28 + tap * 12, -104 - tap * 14);
    p.f1 = -0.3;
    p.f2 = 0.7;
    return p;
  },

  sip(t) {
    const drink = ramp(Math.sin(t * 0.035), 0.1, 0.7);
    const p = { ...STAND, lean: -0.02 - drink * 0.05, head: -drink * 0.18, prop: 'mug', eyes: drink > 0.6 ? 'happy' : '', mouth: drink > 0.6 ? 'flat' : 'smile' };
    put(p, 'n', mix(17, 14, drink), mix(-112, -143, drink));
    return p;
  },

  play(t) {
    const p = { ...STAND, hy: -TALL + 3 + wave(t, 0.2, 1.2), lean: 0.1 + wave(t, 0.06, 0.09), head: 0.12 + wave(t, 0.06, 0.05), hx: wave(t, 0.06, 4), nx: -11, fx: 13, prop: 'pad', mouth: t % 160 > 110 ? 'grin' : 'flat', brow: -0.6, lx: 0.5, ly: 0.7 };
    put(p, 'n', 21 + wave(t, 0.7, 0.7), -95 + wave(t, 0.9, 0.7));
    return put(p, 'f', 29, -95 + wave(t, 0.8, 0.8));
  },

  dance(t) {
    const beat = t * 0.21;
    const side = Math.sin(beat / 2);
    const down = Math.abs(Math.sin(beat / 2 + Math.PI / 2));
    return {
      ...STAND, hx: side * 8, hy: -TALL + 2 + down * 7, lean: -side * 0.13, head: side * 0.2, n1: -1.7 - side * 0.7, n2: 0.9 + side * 0.4, f1: 1.9 - side * 0.85, f2: 0.9 + side * 0.5,
      nx: -13, ny: -ANKLE - Math.max(0, side) * 7, nt: Math.max(0, side) * 0.5, fx: 13, fy: -ANKLE - Math.max(0, -side) * 7, ft: Math.max(0, -side) * 0.5, mouth: 'grin', eyes: 'happy', brow: 0.8,
    };
  },

  stretch(t) {
    const up = ramp(t, 4, 40) * (1 - ramp(t, 92, 120));
    return { ...STAND, hy: -TALL - up * 0.8, lean: -0.12 * up, head: -0.22 * up, n1: mix(0.06, -2.7, up), n2: mix(0.22, 0.5, up), f1: mix(0, 2.5, up), f2: mix(0.26, 0.6, up), mouth: up > 0.5 ? 'yawn' : 'smile', eyes: up > 0.45 ? 'asleep' : '', brow: up };
  },

  pet(t) {
    const p = { ...STAND, hy: -45, hx: -9, lean: 0.52, head: -0.2, nx: -14, fx: 9, nt: 0.35, ny: -ANKLE - 3, mouth: 'grin', eyes: 'happy', lx: 0.6, ly: 0.5, f1: 0.7, f2: 0.6 };
    put(p, 'n', 39 + wave(t, 0.14, 7), -57 + wave(t, 0.14, 3, 1));
    return p;
  },

  five(t) {
    const p = { ...STAND, lean: 0.06, head: -0.06, handF: 'open', mouth: 'grin', brow: 1, eyes: t > 16 ? 'happy' : '' };
    const hit = ramp(t, 4, 15);
    put(p, 'f', mix(26, 47, hit), mix(-152, -143, hit));
    return p;
  },

  cheer: (t) => ({ ...STAND, hy: -TALL + 2, n1: -2.3 + wave(t, 0.3, 0.2), n2: 0.3, f1: 2.2 - wave(t, 0.3, 0.2), f2: 0.4, head: -0.1, handN: 'open', handF: 'open', mouth: 'grin', eyes: 'happy', brow: 1 }),

  /** A hand over the eyes, looking for something. */
  watch(t) {
    const p = { ...STAND, lean: 0.08, head: -0.1 + wave(t, 0.03, 0.05), mouth: 'oh', brow: 0.6, n1: -0.35, n2: 1 };
    return put(p, 'f', 36, -153);
  },
};

export function createPerson(svg, who) {
  const c = LOOKS[who];
  svg.innerHTML = `<g data-p="all">
    <g data-p="hair">${c.back}</g>
    ${limb('arm-f')}${hand(c, 'f')}
    <g data-p="legs">${limb('leg-f', `<g data-p="shoe-f">${shoe(c, true)}</g>`)}${limb('leg-n', `<g data-p="shoe-n">${shoe(c, false)}</g>`)}</g>
    <g data-p="body">${torso(c)}</g>
    <g data-p="tablet"><path ${line} fill="#1f2540" d="M36 -3 L74 -7 C77 -7 79 -6 81 -5 L96 1 C98 2 98 3.4 96 3.8 L56 9 C53 9.4 51 9 49 8 L35 0.4 C33 -1 34 -2.8 36 -3 Z"/><path fill="#33406f" d="M41 -1.4 L74 -4.8 L90 1 L55 5.6 Z"/><path data-p="sketch" ${thin} stroke="#8fd3ff" stroke-width="1.6" d="M52 1 C57 -3 60 3 65 -1 C69 -4 72 2 78 -0.6"/></g>
    <g data-p="head"><g transform="translate(4 -27)">${face(c)}${c.front}${c.over ? `<g data-p="over">${c.over}</g>` : ''}</g></g>
    ${PROPS(c)}
    ${limb('arm-n')}${hand(c, 'n')}
  </g>`;
  const { part, set, show } = bind(partsOf(svg));
  const poseOf = poser(POSES);
  part['held-n'].innerHTML = `<g data-p="mug">${HELD.mug}</g><g data-p="pad">${HELD.pad}</g>`;
  part['held-f'].innerHTML = `<g data-p="pen">${HELD.pen}</g><g data-p="umbrella-box">${umbrella(c.umbrella)}</g>`;
  Object.assign(part, partsOf(svg).part);

  const width = { 'leg-n': 17, 'leg-f': 17, 'arm-n': 13.5, 'arm-f': 13 };
  const cloth = { 'leg-n': c.legs, 'leg-f': c.legsDark, 'arm-n': c.top, 'arm-f': c.topDark };
  Object.keys(width).forEach((name) => {
    const arm = name.startsWith('arm');
    const w = c.wear === 'shirt' && arm ? 15 : width[name];
    set(`${name}-o`, 'stroke-width', w + 4);
    set(`${name}-c`, 'stroke-width', w);
    set(`${name}-c`, 'stroke', cloth[name]);
    set(`${name}-skin-o`, 'stroke-width', 13);
    set(`${name}-skin`, 'stroke-width', 9);
    set(`${name}-skin`, 'stroke', arm ? c.skin : name === 'leg-n' ? c.shade : c.legsDark);
    set(`${name}-cuff-o`, 'stroke-width', w + (arm ? 1.5 : 5.5));
    set(`${name}-cuff`, 'stroke-width', w + (arm ? -2.5 : 1.5));
    set(`${name}-cuff`, 'stroke', arm ? c.topDark : name === 'leg-n' ? c.cuff : c.legs);
  });
  if (c.wear === 'shirt') set('arm-n-cuff', 'stroke', '#1b1b22');

  // What hangs loose follows a little later: hair and the strings of a hood
  const loose = { a: 0, v: 0, x: 0, y: 0 };
  let blink = 60;

  const segment = (name, a, b, d, from, to) => {
    const at = (t) => (t < 0.5 ? { x: mix(a.x, b.x, t * 2), y: mix(a.y, b.y, t * 2) } : { x: mix(b.x, d.x, t * 2 - 1), y: mix(b.y, d.y, t * 2 - 1) });
    const s = at(from);
    const e = at(to);
    const via = from < 0.5 && to > 0.5 ? `L${n1(b.x)} ${n1(b.y)}` : '';
    const path = `M${n1(s.x)} ${n1(s.y)}${via}L${n1(e.x)} ${n1(e.y)}`;
    set(`${name}-o`, 'd', path);
    set(name.endsWith('skin') || name.endsWith('cuff') ? name : `${name}-c`, 'd', path);
  };

  function drawLeg(side, p) {
    const s = side === 'n' ? 'leg-n' : 'leg-f';
    const hip = turned(side === 'n' ? -5 : 7, -1, p.lean * 0.4);
    const a = { x: p.hx + hip.x, y: p.hy + hip.y };
    const foot = { x: p[`${side}x`], y: p[`${side}y`] };
    const knee = joint(a, foot, THIGH, SHIN, 1);
    const w = p[`${side}kw`];
    knee.x = mix(knee.x, p[`${side}kx`], w);
    knee.y = mix(knee.y, p[`${side}ky`], w);
    segment(`${s}-skin`, a, knee, foot, 0.7, 1);
    segment(s, a, knee, foot, 0, c.boots ? 0.88 : 0.93);
    segment(`${s}-cuff`, a, knee, foot, c.boots ? 0.79 : 0.82, c.boots ? 0.88 : 0.93);
    set(`shoe-${side}`, 'transform', `translate(${n1(foot.x)} ${n1(foot.y)}) rotate(${deg(p[`${side}t`])})`);
  }

  function drawArm(side, p) {
    const s = side === 'n' ? 'arm-n' : 'arm-f';
    const a = shoulder(p, side === 'n' ? NEAR : FAR);
    const elbow = along(a, UPPER, p[`${side}1`]);
    const way = p[`${side}1`] + p[`${side}2`];
    const wrist = along(elbow, FORE, way);
    segment(`${s}-skin`, a, elbow, wrist, 0.1, 1);
    const bare = c.wear === 'shirt';
    segment(s, a, elbow, wrist, 0, bare ? 0.4 : 0.93);
    if (!bare) segment(`${s}-cuff`, a, elbow, wrist, 0.84, 0.96);
    else if (side === 'n') segment(`${s}-cuff`, a, elbow, wrist, 0.86, 0.95);
    set(`hand-${side}`, 'transform', `translate(${n1(wrist.x)} ${n1(wrist.y)}) rotate(${deg(-way)})`);
    const kind = side === 'n' ? p.handN : p.handF;
    ['mitt', 'open', 'point'].forEach((k) => show(`${k}-${side}`, k === kind));
    return way;
  }

  return {
    pose: poseOf,

    /** The top of the head in a pose. */
    top(p) {
      const neck = turned(NECK.x, NECK.y, p.lean);
      return { x: p.hx + neck.x + 6, y: p.hy + neck.y - 72 };
    },

    /** One sixtieth of a second. ax, ay: how the body was pushed about in it. */
    tick(ax, ay) {
      loose.v += (-ax * 0.05 - loose.a) * 0.09;
      loose.v *= 0.88;
      loose.a = clamp(loose.a + loose.v, -0.5, 0.5);
      loose.y += (clamp(ay * 1.4, -7, 7) - loose.y) * 0.2;
      blink -= 1;
      if (blink < 0) blink = Math.random() < 0.2 ? 14 : 110 + Math.random() * 190;
    },

    /** look: where the eyes go, from -1 to 1 each way, or null for where the pose has them. */
    draw(now, how, look) {
      const p = poseOf.at(now, how);
      if (look) {
        p.lx = mix(p.lx, look.x, look.w);
        p.ly = mix(p.ly, look.y, look.w);
        p.head += clamp(look.y, -1, 1) * 0.16 * look.w;
      }
      const breath = 1 + Math.sin(now * 0.05) * 0.008;
      set('body', 'transform', `translate(${n1(p.hx)} ${n1(p.hy)}) rotate(${deg(p.lean)}) scale(1 ${breath.toFixed(3)})`);
      const neck = turned(NECK.x, NECK.y * breath, p.lean);
      const at = `translate(${n1(p.hx + neck.x)} ${n1(p.hy + neck.y)}) rotate(${deg(p.head + p.lean * 0.25)})`;
      set('head', 'transform', at);
      set('hair', 'transform', `${at} translate(4 -27) rotate(${deg(loose.a * 0.5 - p.lean * 0.1)}) translate(0 ${n1(loose.y * 0.4)})`);

      drawLeg('f', p);
      drawLeg('n', p);
      const wayF = drawArm('f', p);
      const wayN = drawArm('n', p);

      // Standing, the top hangs over the trousers. Sitting, the legs are in front of it.
      const front = p.front > 0.5;
      if (part.legs.front !== front) {
        part.legs.front = front;
        part.all.insertBefore(part.legs, front ? part.tablet : part.body);
      }

      if (part.strings) {
        const s = clamp(loose.a * 26 - p.lean * 10, -9, 9);
        const lift = clamp(loose.y, -4, 9);
        set('strings', 'd', `M0 -40 Q${n1(s * 0.3)} ${n1(-33 - lift * 0.4)} ${n1(s)} ${n1(-25 - lift)} M9 -40 Q${n1(9 + s * 0.3)} ${n1(-33 - lift * 0.4)} ${n1(9 + s)} ${n1(-26 - lift)}`);
      }

      set('face', 'transform', `translate(${n1(p.lx * 2.6 - 0.8)} ${n1(p.ly * 2.4)})`);
      if (part.over) set('over', 'transform', `translate(${n1(p.lx * 2.6 - 0.8)} ${n1(p.ly * 2.4)})`);
      const shut = p.eyes || (blink < 7 ? 'asleep' : '');
      show('eyes', !shut);
      set('shut', 'd', shut ? SHUT[shut] : '');
      ['eye-n-look', 'eye-f-look'].forEach((eye) => set(eye, 'transform', `translate(${n1(p.lx * 1.5)} ${n1(p.ly * 1.6)})`));
      set('brows', 'transform', `translate(0 ${n1(-p.brow * 1.8)})`);
      const [d, fill, teeth] = MOUTHS[p.mouth];
      set('mouth', 'd', d);
      set('mouth', 'fill', fill);
      set('teeth', 'd', teeth);

      show('laptop', p.laptop > 0.04);
      if (p.laptop > 0.04) set('laptop', 'transform', `translate(${n1(p.hx + 19)} ${n1(p.hy - 8.5)}) scale(${p.laptop.toFixed(2)})`);
      show('corn', p.corn > 0.04);
      if (p.corn > 0.04) set('corn', 'transform', `translate(${n1(p.hx + 22)} ${n1(p.hy - 8)}) scale(${p.corn.toFixed(2)})`);
      show('tablet', p.tablet > 0.04);
      if (p.tablet > 0.04) set('tablet', 'transform', `translate(66 0) scale(${p.tablet.toFixed(2)}) translate(-66 -6)`);
      ['mug', 'pad', 'pen'].forEach((name) => show(name, p.prop === name));
      show('umbrella-box', p.prop === 'umbrella');
      // An umbrella and a game pad stay level, and a mug nearly so: it tips as the head goes back
      set('held-f', 'transform', p.prop === 'umbrella' ? `rotate(${deg(wayF)})` : '');
      set('held-n', 'transform', p.prop === 'mug' ? `rotate(${deg(wayN - 0.12 + p.head * 1.4)})` : p.prop === 'pad' ? `rotate(${deg(wayN + 0.1)}) translate(5 -8)` : '');
      return p;
    },
  };
}

/** So that part names added later are found too. */
function bind(parts) {
  return { part: parts.part, set: parts.set.bind(parts), show: parts.show.bind(parts) };
}
