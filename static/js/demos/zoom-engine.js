/**
 * Eight slides, each sitting inside the one before at its true size, from the Earth to a hydrogen atom.
 * The places and sizes are the ones in the "From the Earth to an atom" deck in ZUI Canvas.
 * Drawn two ways: every point measured from the middle of the Earth slide, or from the middle of its own slide.
 */

/** field: metres across the slide. at: its centre inside the slide before, where every slide is 1,600 units wide. */
export const SLIDES = [
  { key: 'earth', name: 'Earth', field: 3e7, wide: '30,000 km', at: [0, 0] },
  { key: 'everest', name: 'Mount Everest', field: 2.4e4, wide: '24 km', at: [448, -152] },
  { key: 'whale', name: 'Blue whale', field: 48, wide: '48 m', at: [-560, 352] },
  { key: 'diver', name: 'Diver', field: 6, wide: '6 m', at: [-430, 250] },
  { key: 'finger', name: 'Fingertip', field: 2.8e-2, wide: '28 mm', at: [272, 70] },
  { key: 'cell', name: 'White blood cell', field: 2.4e-5, wide: '24 µm', at: [210, 190] },
  { key: 'dna', name: 'DNA', field: 1e-8, wide: '10 nm', at: [300, 60] },
  { key: 'atom', name: 'Hydrogen atom', field: 4e-10, wide: '0.4 nm', at: [372, -76] },
];
export const UNITS = 1600;

/** The two sizes of number programs use: 64 bits hold about 16 digits, 32 bits about 7. */
export const ROUND = { 64: (x) => x, 32: Math.fround };

/** The middle of slide i, in metres from the middle of the Earth slide, added up the way a program would. */
export function centre(i, bits = 64) {
  const r = ROUND[bits];
  let [x, y] = [0, 0];
  for (let k = 1; k <= i; k++) {
    const unit = SLIDES[k - 1].field / UNITS;
    x = r(x + r(SLIDES[k].at[0] * unit));
    y = r(y + r(SLIDES[k].at[1] * unit));
  }
  return [x, y];
}

/** The distance from x to the next number the computer can hold. */
export function gap(x, bits = 64) {
  const a = Math.abs(x);
  const digits = bits === 64 ? 52 : 23;
  return 2 ** (Math.floor(Math.log2(a)) - digits);
}

/** How far apart neighbouring positions are across slide i. The Earth slide is measured at its edge. */
export const step = (i, bits = 64) => gap(centre(i, bits)[0] || SLIDES[0].field / 2, bits);

/** Turns a point of slide i into where it is drawn, once it has been stored as a distance from the Earth slide. */
export function onOneRuler(i, bits = 64) {
  const r = ROUND[bits];
  const unit = SLIDES[i].field / UNITS;
  const [cx, cy] = centre(i, bits);
  return ([x, y]) => [(r(cx + x * unit) - cx) / unit, (r(cy + y * unit) - cy) / unit];
}
/** The same point, measured from its own slide: there is nothing to add, so nothing is lost. */
export const nested = (p) => p;

/* ---------- drawings, in slide units with 0,0 in the middle ---------- */
const INK = '#1b2430';
const seeded = (a) => () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), a | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const oval = (cx, cy, rx, ry = rx, n = 72, from = 0, to = 2 * Math.PI) => Array.from({ length: n + 1 }, (_, i) => { const a = from + ((to - from) * i) / n; return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)]; });
/** Splits long straight edges, so that rounding has points to act on. */
const along = (pts, by = 40) => pts.flatMap((p, i) => {
  if (!i) return [p];
  const q = pts[i - 1];
  const n = Math.max(1, Math.ceil(Math.hypot(p[0] - q[0], p[1] - q[1]) / by));
  return Array.from({ length: n }, (_, k) => [q[0] + ((p[0] - q[0]) * (k + 1)) / n, q[1] + ((p[1] - q[1]) * (k + 1)) / n]);
});
/** A smooth curve through a few points. */
const curve = (pts, closed = true, n = 8) => {
  const at = (i) => (closed ? pts[(i + pts.length) % pts.length] : pts[Math.max(0, Math.min(pts.length - 1, i))]);
  const out = [];
  for (let i = 0; i < pts.length - (closed ? 0 : 1); i++) {
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    for (let k = 0; k < n; k++) { const t = k / n; out.push([0, 1].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t))); }
  }
  out.push(closed ? out[0] : pts[pts.length - 1]);
  return out;
};

const DRAW = {
  earth: () => [
    { fill: '#dbe8f2', line: INK, w: 7, pts: oval(0, 0, 390) },
    ...[-60, -30, 0, 30, 60].map((lat) => { const a = (lat * Math.PI) / 180; return { line: '#6d8aa3', w: 3, pts: oval(0, -390 * Math.sin(a) * 0.94, 390 * Math.cos(a), 390 * Math.cos(a) * 0.2) }; }),
    ...[0.3, 0.62, 0.88].map((k) => ({ line: '#6d8aa3', w: 3, pts: oval(0, 0, 390 * k, 390) })),
  ],
  everest: () => [
    { fill: '#dfe4e4', line: INK, w: 7, pts: along([[-740, 330], [-520, 190], [-430, 210], [-300, 40], [-210, 60], [-60, -230], [0, -330], [70, -220], [150, -170], [260, 10], [350, -10], [500, 170], [600, 200], [740, 330], [-740, 330]]) },
    { fill: '#ffffff', line: INK, w: 5, pts: along([[-60, -230], [0, -330], [70, -220], [150, -170], [90, -130], [40, -170], [0, -110], [-50, -160], [-110, -130], [-60, -230]]) },
    { line: '#1f5fa8', w: 6, pts: along([[-790, 330], [790, 330]]) },
  ],
  whale: () => [
    { fill: '#a9bcd0', line: INK, w: 7, pts: curve([[-640, 40], [-560, -90], [-380, -150], [-120, -140], [160, -80], [400, -40], [520, -90], [640, -190], [600, -70], [690, 30], [540, 10], [420, 40], [220, 90], [-60, 150], [-340, 170], [-560, 130]]) },
    { fill: '#8ba3bb', line: INK, w: 6, pts: curve([[-230, 110], [-170, 250], [-60, 300], [-90, 180], [-120, 110]]) },
    { line: INK, w: 6, pts: curve([[-630, 60], [-520, 70], [-400, 40]], false) },
    { line: INK, w: 18, pts: [[-400, -10], [-400, -10]] },
  ],
  diver: () => [
    { fill: '#d9b65a', line: INK, w: 6, pts: along([[44, -190], [100, -190], [100, 60], [44, 60], [44, -190]]) },
    { fill: '#33475c', line: INK, w: 7, pts: curve([[-60, -200], [50, -200], [60, 40], [52, 330], [10, 330], [-4, 90], [-20, 330], [-62, 330], [-70, 40]]) },
    { fill: '#e3bd94', line: INK, w: 7, pts: oval(-10, -280, 66) },
    { fill: '#9fc7dd', line: INK, w: 5, pts: along([[-70, -310], [6, -310], [6, -262], [-70, -262], [-70, -310]], 20) },
    { fill: '#b4235f', line: INK, w: 6, pts: along([[-62, 330], [-160, 390], [-20, 390], [-20, 330], [-62, 330]]) },
    { fill: '#b4235f', line: INK, w: 6, pts: along([[10, 330], [2, 390], [140, 390], [52, 330], [10, 330]]) },
    { line: INK, w: 34, pts: curve([[-60, -160], [-170, -60], [-240, -100]], false) },
  ],
  finger: () => [
    { fill: '#f0d3b8', line: INK, w: 7, pts: [...oval(0, 40, 390, 430, 60, Math.PI, 2 * Math.PI), [390, 450], [-390, 450], [-390, 40]] },
    ...Array.from({ length: 11 }, (_, i) => { const r = 24 + i * 30; return { line: '#b98463', w: 11, pts: [[-r, 440], ...oval(0, 90 - r * 0.1, r, r * 1.12, 40, Math.PI, 2 * Math.PI), [r, 440]] }; }),
  ],
  cell: () => {
    const rnd = seeded(7);
    const dots = Array.from({ length: 44 }, () => { const a = rnd() * 2 * Math.PI; const r = 296 + rnd() * 74; const p = [Math.cos(a) * r, Math.sin(a) * r]; return { line: '#8f7fb4', w: 9 + rnd() * 9, pts: [p, p] }; });
    const threads = Array.from({ length: 16 }, () => ({ line: '#6a578f', w: 5, pts: curve(Array.from({ length: 4 }, () => { const a = rnd() * 2 * Math.PI; const r = Math.sqrt(rnd()) * 220; return [-14 + Math.cos(a) * r, 8 + Math.sin(a) * r]; }), false) }));
    return [
      { fill: '#e6e0f0', line: INK, w: 7, pts: Array.from({ length: 81 }, (_, i) => { const a = (i / 80) * 2 * Math.PI; const r = 398 + (i % 2 ? 11 : -4); return [Math.cos(a) * r, Math.sin(a) * r]; }) },
      ...dots, { fill: '#b9abd6', line: INK, w: 6, pts: oval(-14, 8, 268) }, ...threads,
    ];
  },
  dna: () => {
    const turn = 544; // 3.4 nm, one full turn
    const at = (y, off) => 160 * Math.sin((y / turn) * 2 * Math.PI + off);
    const front = (y, off) => Math.cos((y / turn) * 2 * Math.PI + off) >= 0;
    const strand = (off, want) => {
      const runs = [];
      let run = null;
      for (let y = -450; y <= 450; y += 10) {
        if (front(y, off) !== want) { run = null; continue; }
        if (!run) runs.push(run = []);
        run.push([at(y, off), y]);
      }
      return runs.map((pts) => ({ line: want ? INK : '#7d8b96', w: want ? 26 : 24, pts }));
    };
    const pairs = [['#d9b65a', '#4f8a6c'], ['#b4235f', '#1f5fa8'], ['#1f5fa8', '#b4235f'], ['#4f8a6c', '#d9b65a']];
    const bars = Array.from({ length: 17 }, (_, i) => { const y = -430 + i * (turn / 10.5); const [a, b] = [at(y, 0), at(y, 2.4)]; const mid = (a + b) / 2; const [c, d] = pairs[(i * 7 + 3) % 4]; return [{ line: c, w: 15, pts: along([[a, y], [mid, y]], 25) }, { line: d, w: 15, pts: along([[mid, y], [b, y]], 25) }]; }).flat();
    return [...strand(0, false), ...strand(2.4, false), ...bars, ...strand(0, true), ...strand(2.4, true)];
  },
  atom: () => {
    const rnd = seeded(1913);
    const a0 = 212; // 53 pm, the Bohr radius
    const dots = [];
    while (dots.length < 420) { // where the electron might be: distances follow the 1s orbital
      const r = -Math.log(rnd() * rnd() * rnd()) / 2;
      const c = 2 * rnd() - 1;
      const f = rnd() * 2 * Math.PI;
      const flat = r * a0 * Math.sqrt(1 - c * c);
      const p = [flat * Math.cos(f), flat * Math.sin(f)];
      if (Math.abs(p[1]) < 430) dots.push({ line: '#1f5fa8', w: 9, pts: [p, p] });
    }
    return [...dots, ...Array.from({ length: 20 }, (_, i) => ({ line: INK, w: 5, pts: oval(0, 0, a0, a0, 4, (i / 20) * 2 * Math.PI, ((i + 0.55) / 20) * 2 * Math.PI) })), { line: '#b4235f', w: 16, pts: [[0, 0], [0, 0]] }];
  },
};
const kept = {};
export const drawing = (key) => (kept[key] ||= DRAW[key]());

/** One shape as an SVG path, after `move` has said where each point goes. Round line ends turn a lone point into a dot. */
export const pathOf = (shape, move) => `M${shape.pts.map((p) => move(p).map((v) => +v.toFixed(2)).join(' ')).join('L')}`;

/** What the reader sees at each depth, in words. */
export function verdict(i, bits) {
  const across = SLIDES[i].field / step(i, bits);
  if (across >= 1000) return 'Both look right. There are far more places to put a point than there are dots on your screen.';
  if (across >= 20) return `The left one has gone square. It has ${Math.round(across)} places to put a point across the whole slide.`;
  if (across >= 1) return `The left one has fallen apart. It has ${Math.round(across)} places to put a point across the whole slide.`;
  return 'The left one is gone. The whole slide fits between two neighbouring numbers, so every point lands on the same spot.';
}
