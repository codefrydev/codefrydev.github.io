/**
 * Bots for 2048, fast enough to play thousands of games in a browser tab.
 * A board here is four 16-bit rows, top to bottom, four bits a square, column 1 in the lowest bits.
 * Same bots and settings as the tests in the articles.
 */
const L = 3;
const R = 1;
const U = 0;
const D = 2;
const SIZE = 65536;
const NAMES = ['up', 'right', 'down', 'left'];

let left;
let right;
let gains;
let holes;
let shapes;

const flip = (r) => ((r >> 12) | ((r >> 4) & 0xf0) | ((r << 4) & 0xf00) | (r << 12)) & 0xffff;

function setUp() {
  if (left) return;
  left = new Uint16Array(SIZE);
  right = new Uint16Array(SIZE);
  gains = new Uint32Array(SIZE);
  holes = new Uint8Array(SIZE);
  shapes = { pairs: new Uint8Array(SIZE), order: new Uint8Array(SIZE), gap: new Uint8Array(SIZE) };
  for (let i = 0; i < SIZE; i++) {
    const l = [i & 15, (i >> 4) & 15, (i >> 8) & 15, i >> 12];
    const o = [0, 0, 0, 0];
    let n = 0;
    let open = 0;
    for (const p of l) {
      if (!p) { holes[i]++; continue; }
      if (open === p) { o[n - 1] = Math.min(15, p + 1); gains[i] += 2 ** (p + 1); open = 0; } else { o[n++] = p; open = p; }
    }
    left[i] = o[0] | (o[1] << 4) | (o[2] << 8) | (o[3] << 12);
    for (let k = 0; k < 3; k++) {
      if (l[k] && l[k] === l[k + 1]) shapes.pairs[i]++;
      if (l[k + 1] > l[k]) shapes.order[i] += l[k + 1] - l[k];
      if (l[k] && l[k + 1]) shapes.gap[i] += Math.abs(l[k] - l[k + 1]);
    }
  }
  for (let i = 0; i < SIZE; i++) right[i] = flip(left[flip(i)]);
}

const column = (b, c) => ((b[0] >> (4 * c)) & 15) | (((b[1] >> (4 * c)) & 15) << 4) | (((b[2] >> (4 * c)) & 15) << 8) | (((b[3] >> (4 * c)) & 15) << 12);
const turn = (b) => [column(b, 0), column(b, 1), column(b, 2), column(b, 3)];
const same = (a, b) => a[0] === b[0] && a[1] === b[1] && a[2] === b[2] && a[3] === b[3];
const empties = (b) => holes[b[0]] + holes[b[1]] + holes[b[2]] + holes[b[3]];

function move(b, key) {
  if (key === L) return [left[b[0]], left[b[1]], left[b[2]], left[b[3]]];
  if (key === R) return [right[b[0]], right[b[1]], right[b[2]], right[b[3]]];
  const t = turn(b);
  return turn(key === U ? [left[t[0]], left[t[1]], left[t[2]], left[t[3]]] : [right[t[0]], right[t[1]], right[t[2]], right[t[3]]]);
}

function biggest(b) {
  let m = 0;
  for (let r = 0; r < 4; r++) for (let v = b[r]; v; v >>= 4) if ((v & 15) > m) m = v & 15;
  return m;
}

function deal(b) {
  let k = Math.floor(Math.random() * empties(b));
  const p = Math.random() < 0.9 ? 1 : 2;
  for (let r = 0; r < 4; r++) for (let s = 0; s < 16; s += 4) if (!((b[r] >> s) & 15) && k-- === 0) { b[r] |= p << s; return; }
}

/**
 * A bot that scores the board it would leave behind: empty squares, equal neighbours, the biggest tile in the
 * bottom left corner, numbers that fall away from that corner, and neighbours close in value.
 */
function judge({ pairs = 0, corner = 0, order = 0, gap = 0 }) {
  const rows = new Float32Array(SIZE);
  const cols = new Float32Array(SIZE);
  for (let i = 0; i < SIZE; i++) {
    const common = pairs * shapes.pairs[i] - gap * shapes.gap[i];
    rows[i] = holes[i] + common - order * shapes.order[i];
    cols[i] = common - order * shapes.order[flip(i)];
  }
  return (b) => rows[b[0]] + rows[b[1]] + rows[b[2]] + rows[b[3]] + cols[column(b, 0)] + cols[column(b, 1)] + cols[column(b, 2)] + cols[column(b, 3)]
    + (corner && (b[3] & 15) === biggest(b) ? corner : 0);
}

const LOST = -400;
function bestReply(b, value) {
  let m = -Infinity;
  for (let k = 0; k < 4; k++) { const n = move(b, k); if (!same(n, b)) m = Math.max(m, value(n)); }
  return m === -Infinity ? LOST : m;
}

/** The average outcome over every square and both tiles the game could deal next. */
function lookAhead(b, value) {
  let sum = 0;
  let count = 0;
  for (let r = 0; r < 4; r++) for (let s = 0; s < 16; s += 4) {
    if ((b[r] >> s) & 15) continue;
    count++;
    const row = b[r];
    b[r] = row | (1 << s); sum += 0.9 * bestReply(b, value);
    b[r] = row | (2 << s); sum += 0.1 * bestReply(b, value);
    b[r] = row;
  }
  return sum / count;
}

function pickBest(b, score) {
  let best = -Infinity;
  let key = -1;
  let ties = 1;
  for (let k = 0; k < 4; k++) {
    const n = move(b, k);
    if (same(n, b)) continue;
    const v = score(n);
    if (v > best) { best = v; key = k; ties = 1; } else if (v === best && Math.random() * ++ties < 1) key = k;
  }
  return key;
}

/**
 * The game's own Auto Play button: fixed weights from the top left, one tile of look-ahead.
 * `old` is how it was until December 2026. It checked at most six random squares, and scored a dead board like any other.
 */
function autoPlay(old) {
  const W = [[65536, 32768, 16384, 8192], [512, 1024, 2048, 4096], [256, 128, 64, 32], [1, 2, 4, 8]];
  const rows = W.map((w) => Float64Array.from({ length: SIZE }, (_, i) => w.reduce((s, x, c) => { const p = (i >> (4 * c)) & 15; return s + (p ? 2 ** p * x : 100000); }, 0)));
  const value = (b) => rows[0][b[0]] + rows[1][b[1]] + rows[2][b[2]] + rows[3][b[3]];
  const reply = (b) => { const m = bestReply(b, value); return m === LOST ? (old ? value(b) : 0) : m; };
  return (b) => pickBest(b, (n) => {
    const spots = [];
    for (let r = 0; r < 4; r++) for (let s = 0; s < 16; s += 4) if (!((n[r] >> s) & 15)) spots.push([r, s]);
    for (let i = 0; old && i < 6 && spots.length > 6; i++) { const j = i + Math.floor(Math.random() * (spots.length - i)); [spots[i], spots[j]] = [spots[j], spots[i]]; }
    const seen = old ? spots.slice(0, 6) : spots;
    let sum = 0;
    for (const [r, s] of seen) {
      const row = n[r];
      n[r] = row | (1 << s); sum += 0.9 * reply(n);
      n[r] = row | (2 << s); sum += 0.1 * reply(n);
      n[r] = row;
    }
    return sum / seen.length;
  });
}

/** Up and right in turn, left on every hundredth press, never down. Gives up when none of the three moves anything. */
function letterScript() {
  let press = 0;
  return (b) => {
    for (let tries = 0; tries < 200; tries++) {
      press++;
      const k = press % 100 === 0 ? L : press % 2 ? U : R;
      if (!same(move(b, k), b)) return k;
    }
    return -1;
  };
}

const AHEAD = { pairs: 1.66, corner: 44.6296, order: 0.4847, gap: 0.3495 };
const makers = {
  random: () => (b) => { let k; do k = Math.floor(Math.random() * 4); while (same(move(b, k), b)); return k; },
  corner: () => { const v = judge({ pairs: 0.95, corner: 30 }); return (b) => pickBest(b, v); },
  order: () => { const v = judge({ pairs: 1.1776, corner: 1.4129, order: 0.23, gap: 0.005 }); return (b) => pickBest(b, v); },
  ahead: () => { const v = judge(AHEAD); return (b) => pickBest(b, (n) => lookAhead(n, v)); },
  auto: () => autoPlay(false),
  autoOld: () => autoPlay(true),
  letter: letterScript,
};

const ready = {};
export function bot(name) {
  setUp();
  return (ready[name] = ready[name] || makers[name]());
}

/** Plays one whole game. Returns the power of the biggest tile, the score and the number of moves. */
export function playOut(name) {
  const choose = bot(name);
  let b = [0, 0, 0, 0];
  deal(b);
  deal(b);
  let score = 0;
  let moves = 0;
  while (empties(b) || !same(move(b, L), b) || !same(move(b, U), b)) {
    const k = choose(b);
    if (k < 0) break;
    const lines = k === L || k === R ? b : turn(b);
    score += gains[lines[0]] + gains[lines[1]] + gains[lines[2]] + gains[lines[3]];
    b = move(b, k);
    deal(b);
    moves++;
  }
  return { top: biggest(b), score, moves };
}

/** What the look-ahead bot would press on a 4 × 4 board given as 16 powers. */
export function hint(cells) {
  const b = [0, 1, 2, 3].map((r) => cells[4 * r] | (cells[4 * r + 1] << 4) | (cells[4 * r + 2] << 8) | (cells[4 * r + 3] << 12));
  const k = bot('ahead')(b);
  return k < 0 ? null : NAMES[k];
}
