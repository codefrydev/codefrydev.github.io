/**
 * Draws the cover for every blog post from the data the post is about.
 *
 * Outputs, per post, in static/images/blog/:
 *   <slug>.webp      1200 x 675  article cover, Google Discover
 *   <slug>-640.webp   640 x 360  cards
 *   <slug>-og.jpg    1200 x 630  link previews, with the title set on it
 *   <slug>-og-hi.jpg             the same with the Hindi title, if the post is in content-hi/blog/ too
 *
 * And for posts that have a short in content/shorts/, in static/images/shorts/:
 *   <slug>.webp      2000 wide  the drawing as a poster, on wide screens
 *   <slug>-900.webp   900 wide  the same, on phones
 * The poster's colours go into data/shorts_art.json. See `posters` below.
 *
 * Run: npm run build:covers            (all posts)
 *      npm run build:covers -- slug    (posts whose folder name contains "slug")
 *      npm run build:covers -- --shorts   (only the posters)
 * A post without a drawing here uses default.webp.
 */
import { readFileSync, readdirSync, existsSync, mkdirSync, writeFileSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';
import sharp from 'sharp';
import { Match, chooseMove, createBoard } from '../static/js/demos/chain-reaction-engine.js';
import { SHAPES } from '../static/js/demos/robot-shapes.js';
import { drawing, onOneRuler, nested, pathOf } from '../static/js/demos/zoom-engine.js';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const outDir = resolve(root, 'static/images/blog');
const W = 1200;
const H = 675;

/* ---------- helpers ---------- */
const attrs = (o) => Object.entries(o).map(([k, v]) => ` ${k.replace(/[A-Z]/g, (m) => '-' + m.toLowerCase())}="${v}"`).join('');
const el = (t, o = {}, inner = '') => `<${t}${attrs(o)}>${inner}</${t}>`;
const rect = (x, y, w, h, fill, r = 0, o = {}) => el('rect', { x, y, width: w, height: h, rx: r, fill, ...o });
const disc = (x, y, r, fill, o = {}) => el('circle', { cx: x, cy: y, r, fill, ...o });
const ring = (x, y, r, stroke, w = r * 0.42) => el('circle', { cx: x, cy: y, r: r - w / 2, fill: 'none', stroke, strokeWidth: w });
const path = (d, o = {}) => el('path', { d, fill: 'none', ...o });
const line = (x1, y1, x2, y2, stroke, w = 2, o = {}) => el('line', { x1, y1, x2, y2, stroke, strokeWidth: w, strokeLinecap: 'round', ...o });
const g = (inner, o = {}) => el('g', o, inner);
const text = (s, x, y, size, fill, o = {}) => el('text', { x, y, fontSize: size, fill, fontFamily: 'Helvetica Neue, Helvetica, Arial, sans-serif', fontWeight: 700, ...o }, s);
const seeded = (seed) => { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const page = (bg, inner) => rect(0, 0, W, H, bg) + inner;

const INK = { navy: '#151b3d', cell: '#242c58', cell2: '#1d2450', orange: '#f28c33', blue: '#4fb8ee', cream: '#f7f0e2', dim: '#5c679c' };
const EIGHT = ['#f28c33', '#4fb8ee', '#38c792', '#f4c542', '#a58cf5', '#ef6f9f', '#b5d94c', '#ef5b5b'];

/** Orbs in a cell, laid out like the game. Odd players are discs, even players rings. */
function orbs(n, x, y, s, color, hollow) {
  const r = s * 0.17;
  const at = [[], [[0, 0]], [[-0.2, 0], [0.2, 0]], [[0, -0.19], [-0.2, 0.16], [0.2, 0.16]]][Math.min(3, n)];
  return at.map(([dx, dy]) => (hollow ? ring(x + dx * s, y + dy * s, r, color) : disc(x + dx * s, y + dy * s, r, color))).join('');
}
function board(b, x, y, s, { gap = s * 0.07, colors = [INK.orange, INK.blue], cell = INK.cell, prime = true } = {}) {
  const { cols, capacity } = b.l;
  let out = '';
  for (let i = 0; i < b.l.size; i++) {
    const cx = x + (i % cols) * s;
    const cy = y + Math.floor(i / cols) * s;
    const n = b.orbs[i];
    const c = colors[b.owner[i]];
    const primed = prime && n > 0 && n === capacity[i];
    out += rect(cx + gap / 2, cy + gap / 2, s - gap, s - gap, cell, s * 0.13, primed ? { stroke: c, strokeWidth: s * 0.035 } : {});
    if (n) out += orbs(n, cx + s / 2, cy + s / 2, s, c, colors.length === 2 && b.owner[i] === 1);
  }
  return out;
}
/** A real position from a bot match, stopped after `turns`. */
function position(rows, cols, players, seed, turns) {
  const r = seeded(seed);
  const m = new Match(rows, cols, players);
  while (!m.isOver && m.moves < turns) m.play(chooseMove(m.board, m.current, 'medium', r));
  return m.board;
}
function read(t) {
  const rows = t.split('/').map((r) => r.trim().split(/\s+/));
  const b = createBoard(rows.length, rows[0].length);
  rows.flat().forEach((c, i) => { if (c !== '.') { b.owner[i] = 'ob'.indexOf(c[0]); b.orbs[i] = +c.slice(1); } });
  return b;
}
const frontMatter = (slug) => readFileSync(resolve(root, `content/blog/${slug}/index.md`), 'utf8');
const polygon = (cx, cy, r, n, turn = -Math.PI / 2) => Array.from({ length: n }, (_, i) => `${(cx + r * Math.cos((i / n) * 2 * Math.PI + turn)).toFixed(1)},${(cy + r * Math.sin((i / n) * 2 * Math.PI + turn)).toFixed(1)}`).join(' ');

/** 2048 tiles in the colours of the articles. */
const FRYING = { page: '#2b211a', slot: '#3d3027', ink: '#2f251d', cream: '#f6ecdd' };
const TILES = ['', '#eee4da', '#ecdcbf', '#f3b27a', '#f4975f', '#f57f5f', '#f1664a', '#f1dc93', '#efd274', '#ecc752', '#e6b82e', '#dca50c'];
const slot = (x, y, s) => rect(x, y, s, s, FRYING.slot, s * 0.09);
function tile(x, y, s, n, { fill = TILES[Math.log2(n)], ...o } = {}) {
  const size = s * [0, 0.5, 0.46, 0.38, 0.32][String(n).length];
  return g(rect(x, y, s, s, fill, s * 0.09) + text(String(n), x + s / 2, y + s / 2 + size * 0.36, size, FRYING.ink, { textAnchor: 'middle' }), o);
}
const tiles = (text48, x, y, s, gap) => text48.split('/').map((row, r) => row.trim().split(/\s+/).map((v, c) => { const at = [x + c * (s + gap), y + r * (s + gap), s]; return v === '.' ? slot(...at) : tile(...at, +v); }).join('')).join('');

/* ---------- drawings ---------- */
const covers = {
  'how-to-play-chain-reaction-rules-and-critical-mass'() {
    const s = 212;
    const b = read('o1 b1 . b1 . . / b1 . b2 . . o1 / . . . b1 . . / . . o1 . . .');
    b.orbs[0] = 0; b.owner[0] = -1;
    const x = 64;
    const y = 56;
    const c = [x + s / 2, y + s / 2];
    const fly = (dx, dy) => [0.24, 0.42, 0.6].map((t, i) => disc(c[0] + dx * s * t, c[1] + dy * s * t, s * (0.07 + i * 0.045), INK.orange, { opacity: 0.35 + i * 0.32 })).join('');
    return page(INK.navy, board(b, x, y, s) + rect(x + 7, y + 7, s - 14, s - 14, 'none', 28, { stroke: INK.orange, strokeWidth: 9 }) + disc(...c, s * 0.12, INK.orange, { opacity: 0.28 }) + fly(1, 0) + fly(0, 1));
  },
  'chain-reaction-winning-strategies-corners-edges-and-cascades'() {
    const row = (y, share, color, r) => Array.from({ length: 20 }, (_, i) => (i < Math.round(share * 20) ? disc(92 + i * 53.5, y, r, color) : disc(92 + i * 53.5, y, 5, INK.dim))).join('');
    return page(INK.navy, row(170, 0.97, INK.orange, 24) + row(338, 0.56, INK.blue, 24) + row(506, 0.55, INK.blue, 24) + line(600, 70, 600, 606, INK.cream, 3, { strokeDasharray: '4 14' }));
  },
  'chain-reaction-common-blunders-and-how-to-spot-traps'() {
    const s = 236;
    const b = read('b1 o2 . b1 . o1 / . . o1 . . . / . . . . b1 .');
    return page(INK.navy, board(b, 70, 82, s) + rect(70 + 8, 82 + 8, s - 16, s - 16, 'none', 31, { stroke: INK.blue, strokeWidth: 12 }) + path(`M${70 + s * 0.76} ${82 + s * 0.5}h${s * 0.27}`, { stroke: INK.cream, strokeWidth: 8, strokeLinecap: 'round' }) + path(`M${70 + s * 0.95} ${82 + s * 0.42}l${s * 0.09} ${s * 0.08}l${-s * 0.09} ${s * 0.08}`, { stroke: INK.cream, strokeWidth: 8, strokeLinecap: 'round', strokeLinejoin: 'round' }));
  },
  'chain-reaction-puzzle-challenges-and-opening-drills'() {
    const P = [['b1 b2 . b1 / b2 . b2 o2 / b2 b3 o2 o2 / . b2 o2 .', 14], ['. b1 b1 b1 / b1 b2 o3 b2 / b2 o3 b2 . / . b3 b1 b1 / b1 b2 b2 b1', 0], ['b1 . b1 b1 / b2 b2 b2 b1 / b2 b2 b2 b1 / . o2 o2 o1', 1]];
    const s = 82;
    return page(INK.navy, P.map(([p, mark], i) => {
      const b = read(p);
      const x = 64 + i * 372;
      const y = (H - b.l.rows * s) / 2;
      return board(b, x, y, s, { prime: false }) + rect(x + (mark % 4) * s, y + Math.floor(mark / 4) * s, s, s, 'none', 14, { stroke: INK.cream, strokeWidth: 7 });
    }).join(''));
  },
  'chain-reaction-board-sizes-small-grid-vs-large-grid-tactics'() {
    const sizes = [[6, 4, 34, 3], [9, 6, 84, 5], [12, 8, 160, 8]];
    const s = 46;
    let x = 74;
    return page(INK.navy, sizes.map(([r, c, t, seed]) => { const out = board(position(r, c, 2, seed, t), x, 618 - r * s, s, { prime: false }); x += c * s + 70; return out; }).join(''));
  },
  'chain-reaction-multiplayer-party-guide-3-to-8-players'() {
    return page(INK.navy, board(position(6, 10, 8, 12, 74), 60, 14, 108, { colors: EIGHT, prime: false }));
  },
  'chain-reaction-endgame-comebacks-and-board-control'() {
    const moves = frontMatter('chain-reaction-endgame-comebacks-and-board-control').match(/moves="([^"]+)"/)[1].split(' ').map(Number);
    const m = new Match(9, 6, 2);
    const share = moves.map((c) => { m.play(c); let a = 0; let t = 0; m.board.orbs.forEach((n, i) => { t += n; if (m.board.owner[i] === 0) a += n; }); return a / t; });
    const x = (i) => 60 + (i / (share.length - 1)) * 1080;
    const y = (v) => 600 - v * 520;
    const pts = share.map((v, i) => `${x(i).toFixed(1)} ${y(v).toFixed(1)}`);
    const low = share.indexOf(Math.min(...share.slice(20)));
    return page(INK.navy, path(`M60 600L${pts.join('L')}L1140 600Z`, { fill: INK.orange, opacity: 0.2 }) + line(60, y(0.5), 1140, y(0.5), INK.dim, 4, { strokeDasharray: '2 16' }) + path(`M${pts.join('L')}`, { stroke: INK.orange, strokeWidth: 9, strokeLinejoin: 'round', strokeLinecap: 'round' }) + disc(x(low), y(share[low]), 20, INK.navy, { stroke: INK.blue, strokeWidth: 9 }) + disc(1140, y(1), 24, INK.orange));
  },
  'chain-reaction-facts-math-and-graph-theory-behind-the-game'() {
    return { raster: sandpile() };
  },
  'building-chain-reaction-online-multiplayer-architecture'() {
    const spots = [[60, 60], [60, 445], [330, 500], [330, -20], [830, -20], [830, 500], [1010, 60], [1010, 445]];
    const s = 46;
    const c = [600, 338];
    return page(INK.navy, spots.map(([x, y]) => line(x + 69, y + 92, ...c, INK.dim, 4)).join('')
      + spots.map(([x, y], i) => disc(x + 69 + (c[0] - x - 69) * 0.45, y + 92 + (c[1] - y - 92) * 0.45, 9, i % 2 ? INK.blue : INK.orange)).join('')
      + spots.map(([x, y], i) => rect(x - 8, y - 8, 154, 200, INK.cell2, 18) + board(position(4, 3, 2, 20 + i, 12), x, y, s, { prime: false })).join('')
      + rect(452, 168, 296, 340, INK.cream, 30) + board(position(4, 3, 2, 21, 13), 468, 162, 88, { cell: '#e7dcc6', prime: false }));
  },
  'why-chain-reaction-is-the-ultimate-2-minute-break-game'() {
    const c = [600, 337];
    return page(INK.navy, Array.from({ length: 38 }, (_, i) => {
      const a = (i / 38) * 2 * Math.PI - Math.PI / 2;
      const p = [c[0] + 262 * Math.cos(a), c[1] + 262 * Math.sin(a)];
      return i % 2 ? ring(...p, 17, INK.blue) : disc(...p, 17, INK.orange);
    }).join('') + line(...c, 600, 168, INK.cream, 14) + line(...c, 716, 398, INK.cream, 14) + disc(...c, 16, INK.cream));
  },
  'chain-reaction-online-play-with-friends-no-ads'() {
    const phone = (x, y, seed, turn) => g(rect(x, y, 270, 520, INK.cream, 40) + rect(x + 16, y + 16, 238, 488, INK.cell2, 28) + board(position(6, 4, 2, seed, 24), x + 25, y + 92, 55, { prime: false }), { transform: `rotate(${turn} ${x + 135} ${y + 260})` });
    const arc = Array.from({ length: 9 }, (_, i) => { const t = (i + 1) / 10; const x = 385 + t * 430; const y = 360 - Math.sin(t * Math.PI) * 200; return i % 2 ? ring(x, y, 15, INK.blue) : disc(x, y, 15, INK.orange); }).join('');
    return page(INK.navy, phone(110, 100, 31, -8) + phone(820, 100, 31, 8) + arc);
  },

  'converting-step-iges-cad-files-to-stl-3mf-in-browser'() {
    const shape = (cx, n, fill) => disc(cx, 338, 222, 'none', { stroke: '#8fd8c8', strokeWidth: 3, strokeDasharray: '3 11', strokeLinecap: 'round' }) + el('polygon', { points: polygon(cx, 338, 222, n), fill, stroke: '#eafff8', strokeWidth: 7, strokeLinejoin: 'round' });
    return page('#0d3f45', shape(1010, 44, '#1b6d70') + shape(600, 12, '#175f64') + shape(190, 6, '#ffb454') );
  },
  'inspecting-3d-models-with-section-planes-and-surface-measurement'() {
    // A hollow box in isometric view, cut open by a level plane.
    const iso = (x, y, z) => [600 + (x - y) * 0.866, 400 + (x + y) * 0.5 - z];
    const pts = (list) => list.map((p) => iso(...p).map((v) => v.toFixed(1)).join(',')).join(' ');
    const face = (list, fill) => el('polygon', { points: pts(list), fill, stroke: '#0d3f45', strokeWidth: 3, strokeLinejoin: 'round' });
    const a = 255; const i = 212; const h = 150; const d = 26;
    const opening = [[-i, -i, h], [i, -i, h], [i, i, h], [-i, i, h]];
    const plane = (o) => el('polygon', { points: pts([[-345, -345, h], [345, -345, h], [345, 345, h], [-345, 345, h]]), fill: 'none', ...o });
    return page('#0d3f45', plane({ fill: '#ffb454', opacity: 0.2 }) + plane({ stroke: '#ffb454', strokeWidth: 5 })
      + face([[-a, a, 0], [a, a, 0], [a, a, h], [-a, a, h]], '#3aa79f') + face([[a, -a, 0], [a, a, 0], [a, a, h], [a, -a, h]], '#1f7a7a')
      + face([[-a, -a, h], [a, -a, h], [a, a, h], [-a, a, h]], '#c5f5e8')
      + `<clipPath id="open"><polygon points="${pts(opening)}"/></clipPath>`
      + g(face(opening, '#0a2f34') + face([[-i, -i, d], [i, -i, d], [i, i, d], [-i, i, d]], '#124e53') + face([[-i, -i, d], [i, -i, d], [i, -i, h], [-i, -i, h]], '#0f4348') + face([[-i, -i, d], [-i, i, d], [-i, i, h], [-i, -i, h]], '#0a3338')
        + face([[-i, -30, d], [70, -30, d], [70, -30, 104], [-i, -30, 104]], '#2b8f8c') + face([[70, -72, d], [70, -30, d], [70, -30, 104], [70, -72, 104]], '#1b6d70') + face([[-i, -72, 104], [70, -72, 104], [70, -30, 104], [-i, -30, 104]], '#9fe6d6'), { clipPath: 'url(#open)' })
      + el('polygon', { points: pts(opening), fill: 'none', stroke: '#0d3f45', strokeWidth: 3 }));
  },
  'batch-converting-3d-meshes-to-glb-gltf-obj-offline'() {
    const kb = [70, 74, 91, 120, 164, 164, 168, 180, 995, 1051];
    return page('#0d3f45', kb.map((v, i) => { const h = (v / 1051) * 585; const x = 60 + i * 110; return rect(x, 630 - h, 84, h, i < 3 ? '#ffb454' : i > 7 ? '#9fe6d6' : '#2b8f8c', 8); }).join('') + line(40, 632, 1160, 632, '#eafff8', 5));
  },
  'house-3d-architectural-planner-and-walkthrough-guide'() {
    const wall = (d) => path(d, { stroke: '#f3f8ff', strokeWidth: 15, strokeLinecap: 'square', strokeLinejoin: 'miter' });
    const thin = (d) => path(d, { stroke: '#8fb8ff', strokeWidth: 4 });
    const door = (x, y, r, a) => path(`M${x} ${y}h${a * r}a${r} ${r} 0 0 ${a > 0 ? 1 : 0} ${-a * r} ${r}z`, { stroke: '#ffb454', strokeWidth: 4 });
    let grid = '';
    for (let x = 0; x <= W; x += 40) grid += line(x, 0, x, H, '#1c54b5', 1);
    for (let y = 0; y <= H; y += 40) grid += line(0, y, W, y, '#1c54b5', 1);
    return page('#164aa3', grid + wall('M150 90H1050V590H150ZM470 90V250M150 250H300M390 250H470M730 90V250M730 250H820M910 250H1050M600 90V210M150 420H330M420 420H470V590M730 590V420H790M880 420H1050M880 250V420M150 330H250')
      + door(300, 250, 90, 1) + door(910, 250, 90, -1) + door(330, 420, 90, 1) + door(880, 420, 90, -1)
      + thin('M190 120h120v90h-120zM890 120h120v90h-120zM190 460h110v90h-110zM900 460h110v90h-110zM540 300h130v70h-130zM500 590v-20h200v20M560 390h90')
      + line(150, 50, 1050, 50, '#8fb8ff', 3) + line(150, 38, 150, 62, '#8fb8ff', 3) + line(1050, 38, 1050, 62, '#8fb8ff', 3));
  },
  'inside-house-38-threejs-coordination-audit-and-stl-pipeline'() {
    const iso = (x, y, z) => `${(600 + (x - y) * 0.9).toFixed(1)} ${(470 + (x + y) * 0.42 - z).toFixed(1)}`;
    const seg = (a, b, o) => path(`M${iso(...a)}L${iso(...b)}`, { stroke: '#8fb8ff', strokeWidth: 3, strokeLinecap: 'round', ...o });
    let f = '';
    const X = [-270, -90, 90, 270]; const Y = [-230, -77, 77, 230]; const Z = [0, 180, 360];
    for (const x of X) for (const y of Y) f += seg([x, y, 0], [x, y, 360], { strokeWidth: 6, stroke: '#dbe8ff' });
    for (const z of Z) { for (const x of X) f += seg([x, -230, z], [x, 230, z]); for (const y of Y) f += seg([-270, y, z], [270, y, z]); }
    const pipes = [[[-270, 77, 60], [270, 77, 60]], [[90, -230, 240], [90, 230, 240]], [[-90, -230, 120], [-90, 230, 120]], [[-270, -77, 300], [270, -77, 300]]];
    f += pipes.map(([a, b]) => seg(a, b, { stroke: '#ffb454', strokeWidth: 5, strokeDasharray: '1 13' })).join('');
    const hits = [[-90, 77, 60], [90, 77, 60], [90, -77, 240], [90, 77, 240], [-90, -77, 120], [-90, 77, 120], [270, 77, 60], [-270, -77, 300], [90, -77, 300], [-90, -77, 300]];
    f += hits.map((h) => { const [x, y] = iso(...h).split(' '); return disc(x, y, 15, '#ff8a3d') + disc(x, y, 25, 'none', { stroke: '#ff8a3d', strokeWidth: 3, opacity: 0.6 }); }).join('');
    return page('#164aa3', f);
  },

  'offline-first-brick-kiln-and-factory-ledger-brickworks'() {
    // A trench kiln from above: chambers in a loop, with the fire moving round it.
    const c = 34; let out = '';
    for (let i = 0; i < c; i++) {
      const p = (t, o) => { const L = 520; const R = 150 + o; const P = 2 * L + 2 * Math.PI * 150; let d = ((t / c) * P + P) % P; if (d < L) return [340 + d, 338 - R]; d -= L; if (d < Math.PI * 150) { const a = d / 150 - Math.PI / 2; return [860 + R * Math.cos(a), 338 + R * Math.sin(a)]; } d -= Math.PI * 150; if (d < L) return [860 - d, 338 + R]; d -= L; const a = d / 150 + Math.PI / 2; return [340 + R * Math.cos(a), 338 + R * Math.sin(a)]; };
      const hot = Math.max(0, 1 - Math.min(Math.abs(i - 8), Math.abs(i - 8 - c)) / 6);
      const mix = (a, b) => Math.round(a + (b - a) * hot);
      out += el('polygon', { points: [[i + 0.07, -78], [i + 0.93, -78], [i + 0.93, 112], [i + 0.07, 112]].map(([t, o]) => p(t, o).map((v) => v.toFixed(1)).join(',')).join(' '), fill: `rgb(${mix(172, 255)},${mix(82, 201)},${mix(52, 92)})`, stroke: '#7a2e1a', strokeWidth: 3, strokeLinejoin: 'round' });
    }
    return page('#7a2e1a', out + rect(520, 306, 160, 64, '#f7e3cf', 12) + rect(584, 286, 32, 104, '#f7e3cf', 8));
  },
  'nirmaan-construction-ledger-site-and-workforce-management'() {
    const r = seeded(9); let out = '';
    for (let y = 0; y < 6; y++) for (let x = 0; x < 12; x++) {
      const px = 66 + x * 91; const py = 66 + y * 93; const v = r();
      out += rect(px, py, 72, 72, '#a14a22', 14);
      if (v < 0.72) out += rect(px, py, 72, 72, '#ffd9a0', 14);
      else if (v < 0.87) out += el('path', { d: `M${px} ${py + 72}V${py + 14}a14 14 0 0 1 14 -14H${px + 72}Z`, fill: '#ffd9a0' });
    }
    return page('#7a2e1a', out);
  },
  'tracking-vehicle-maintenance-and-expenses-with-v-manager'() {
    const parts = [6.79, 6, 4.67, 1.67, 0.6, 0.53]; const cols = ['#f7e3cf', '#ffd08a', '#f4a259', '#e07a3f', '#c25a34', '#a14a22'];
    let y = 300; const k = 375 / 20.26; let out = '';
    [...parts].forEach((p, i) => { out += rect(0, y, W, p * k + 1, cols[i]); y += p * k; });
    const dash = Array.from({ length: 9 }, (_, i) => rect(40 + i * 140, 356, 74, 10, '#7a2e1a', 5)).join('');
    const van = g(path('M0 120V20a20 20 0 0 1 20-20H190a20 20 0 0 1 20 20V120Z', { fill: '#ffffff' }) + path('M210 40h58l44 46v34H210Z', { fill: '#4fb8ee' }) + path('M226 54h36l28 30h-64z', { fill: '#eaf7ff' }) + disc(62, 122, 28, '#2a120b') + disc(62, 122, 12, '#f7e3cf') + disc(250, 122, 28, '#2a120b') + disc(250, 122, 12, '#f7e3cf'), { transform: 'translate(640 150)' });
    return page('#7a2e1a', disc(230, 150, 62, '#f4a259') + out + dash + van);
  },
  'how-many-bricks-do-i-need-for-a-wall'() {
    // The last mortar line is at y = 601. The poster ends there, so the wall stands on the colour below it.
    const bw = 236; const bh = 92; const gap = 13; const r = seeded(4); let out = '';
    for (let y = 0; y < 7; y++) for (let x = -1; x < 6; x++) {
      const px = x * (bw + gap) + (y % 2 ? (bw + gap) / 2 : 0) - 40; const py = y * (bh + gap) - 22; const lit = y === 3 && x === 2;
      const v = Math.round(r() * 26);
      out += rect(px, py, bw, bh, lit ? '#ffd08a' : `rgb(${176 + v},${82 + v},${54 + v * 0.6})`, 7) + (lit ? rect(px + 48, py + 25, bw - 96, bh - 50, '#f4a259', 20) : '');
    }
    return page('#e9d6c3', out);
  },

  'understanding-offline-totp-two-factor-authentication'() {
    // RFC 6238 test secret at 59 seconds: HMAC bytes and the code they give.
    const bytes = '75 a4 8a 19 d4 cb e1 00 64 4e 8a c1 39 7e ea 74 7a 2d 33 ab'.split(' ');
    const cell = (b, i) => { const x = 70 + (i % 10) * 106; const y = 430 + Math.floor(i / 10) * 98; const on = i >= 11 && i <= 14; return rect(x, y, 94, 84, on ? '#7ff0b4' : i === 19 ? '#2f5a48' : '#17372c', 14) + text(b, x + 47, y + 56, 38, on ? '#07261b' : '#8fc9b0', { textAnchor: 'middle', fontFamily: 'Menlo, monospace', fontWeight: 600 }); };
    return page('#0b2a20', text('287 082', 600, 316, 282, '#eafff4', { textAnchor: 'middle', letterSpacing: '-6' }) + bytes.map(cell).join(''));
  },
  'getting-started-with-frypdf-desktop-studio'() {
    const rows = [[0, 0.92], [1, 0.8], [2, 0.96], [3, 0.7], [4, 0.9], [5, 0.84], [6, 0.94], [7, 0.55]];
    const base = rows.map(([i, w]) => rect(330, 92 + i * 72, 540 * w, 20, '#cdbfae', 10)).join('');
    const bars = [[330, 154, 300], [330, 442, 230], [520, 514, 270]].map(([x, y, w]) => rect(x, y, w, 40, '#14110f', 4)).join('');
    const lifted = g(rect(-346, 0, 346, 46, '#14110f', 4), { transform: 'translate(812 340) rotate(15)' });
    return page('#c8442f', rect(262, 30, 676, 720, '#fffaf2', 14) + base + bars + text('4471 0098 2216', 474, 394, 34, '#c8442f', { fontFamily: 'Menlo, monospace', fontWeight: 700 }) + lifted);
  },
  'introducing-frysharp-interactive-csharp-notebooks'() {
    const code = (x, y, spec) => spec.map((ws, r) => { let cx = x; return ws.map(([w, c]) => { const o = rect(cx, y + r * 34, w, 16, c, 8); cx += w + 14; return o; }).join(''); }).join('');
    const A = '#b49cff'; const B = '#7dd3fc'; const C = '#8f86b8'; const D = '#ffd08a';
    const cells = [[0, 0, 'S'], [1, 0], [2, 0], [2, 1], [2, 2], [3, 2], [4, 2], [4, 3], [5, 3]];
    let grid = '';
    for (let y = 0; y < 4; y++) for (let x = 0; x < 10; x++) { const on = cells.findIndex(([a, b]) => a === x && b === y); const wall = [[1, 1], [3, 1], [4, 1], [1, 2], [6, 2], [7, 0], [3, 3], [8, 2]].some(([a, b]) => a === x && b === y); grid += rect(152 + x * 91, 296 + y * 84, 82, 75, wall ? '#1c1533' : on >= 0 ? '#5b46b8' : '#3a2d66', 12); }
    const way = path('M' + cells.map(([x, y]) => `${152 + x * 91 + 41} ${296 + y * 84 + 37}`).join('L'), { stroke: '#ffd08a', strokeWidth: 9, strokeLinejoin: 'round', strokeLinecap: 'round' });
    return page('#2a2050', rect(90, 40, 1020, 88, '#382b63', 18) + code(126, 62, [[[90, A], [150, C], [260, B]], [[120, C], [210, D]]]) + rect(90, 146, 1020, 88, '#382b63', 18) + code(126, 168, [[[130, B], [90, A], [180, C], [140, D]], [[210, C], [120, B]]]) + rect(90, 252, 1020, 460, '#382b63', 18) + grid + way + disc(193, 333, 20, '#7ff0b4') + disc(152 + 5 * 91 + 41, 296 + 3 * 84 + 37, 20, '#ff8a9a'));
  },
  'building-daily-hydration-habits-with-water-reminder'() {
    const v = [0.62, 0.84, 0.55, 0.95, 0.74, 0.4, 0.88];
    const cols = v.map((p, i) => { const x = 92 + i * 150; const h = p * 520; return rect(x, 86, 112, 520, '#0f5f96', 30) + `<clipPath id="c${i}">${rect(x, 86, 112, 520, '#000', 30)}</clipPath>` + g(path(`M${x} ${606 - h}q28 -22 56 0t56 0V606H${x}Z`, { fill: '#8fe0ff' }), { clipPath: `url(#c${i})` }); }).join('');
    return page('#0a4672', cols + line(62, 216, 1138, 216, '#ffffff', 5, { strokeDasharray: '3 17' }));
  },

  'building-office-circus-android-arcade-game'() {
    const vp = [600, 210]; const at = (lane, d) => { const k = 1 / d; return [vp[0] + lane * 520 * k, vp[1] + 470 * k, k]; };
    const quad = (l1, l2, d1, d2, fill) => { const a = at(l1, d1); const b = at(l2, d1); const c = at(l2, d2); const e = at(l1, d2); return el('polygon', { points: [a, b, c, e].map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' '), fill }); };
    const block = (lane, d, h, fill, top) => { const [x, y, k] = at(lane, d); const w = 300 * k; return rect(x - w / 2, y - h * k, w, h * k, fill, 6 * k) + rect(x - w / 2, y - h * k, w, 26 * k, top, 6 * k); };
    const coin = (lane, d) => { const [x, y, k] = at(lane, d); return disc(x, y - 90 * k, 44 * k, '#ffc93c') + disc(x, y - 90 * k, 26 * k, '#ffe08a'); };
    return page('#e8eef0', rect(0, 0, W, 212, '#f8fbfb') + quad(-3.4, -1.1, 30, 0.8, '#b7cbc6') + quad(1.1, 3.4, 30, 0.8, '#b7cbc6') + quad(-1.1, 1.1, 30, 0.8, '#7fb2cc') + quad(-0.38, -0.35, 30, 0.8, '#f4fbff') + quad(0.35, 0.38, 30, 0.8, '#f4fbff')
      + block(-0.72, 3.2, 300, '#5a6b8c', '#7b8db0') + coin(0.72, 3.1) + block(0, 3.2, 240, '#c25a34', '#e07a3f') + coin(0, 1.9) + block(0.72, 1.55, 330, '#5a6b8c', '#7b8db0') + block(-0.72, 1.55, 210, '#c25a34', '#e07a3f') + coin(0, 1.42) + coin(0, 1.1));
  },
  'tiny-fish-casual-aquarium-arcade-game-on-android'() {
    const wave = (y, a, f, p, fill) => { let d = `M0 ${H}V${y}`; for (let x = 0; x <= W; x += 20) d += `L${x} ${(y + Math.sin(x / f + p) * a + Math.sin(x / (f * 0.43) + p * 2) * a * 0.35).toFixed(1)}`; return path(`${d}V${H}Z`, { fill }); };
    const r = seeded(21);
    const bubbles = Array.from({ length: 22 }, () => disc(r() * W, r() * 430 + 20, 5 + r() * 24, '#7fc4c4', { opacity: (0.08 + r() * 0.2).toFixed(2) })).join('');
    const fish = g(path('M0 0L-78 -58V58ZM-30 0C-10 -88 120 -92 172 -8C140 78 -6 82 -30 0Z', { fill: '#ffffff' }) + disc(104, -20, 25, '#041618') + disc(111, -26, 8, '#ffffff'), { transform: 'translate(520 270) rotate(-7)' });
    const hook = path('M890 -10V250a44 44 0 0 1 -88 0v-22', { stroke: '#7fc4c4', strokeWidth: 8, strokeLinecap: 'round' }) + path('M802 228l-20 30M802 228l22 26', { stroke: '#7fc4c4', strokeWidth: 8, strokeLinecap: 'round' });
    return page('#041618', bubbles + hook + fish + wave(505, 34, 150, 0.4, '#0d3338') + wave(552, 28, 120, 2.1, '#1b535a') + wave(600, 24, 170, 4, '#3a7f86') + wave(640, 16, 110, 1, '#6fb3b6'));
  },
  'galactic-gunner-classic-arcade-space-shooter-android'() {
    const r = seeded(8);
    const stars = Array.from({ length: 130 }, () => disc((r() * W).toFixed(0), (r() * H).toFixed(0), (r() * 2.4 + 0.6).toFixed(1), '#cdbcff', { opacity: (0.3 + r() * 0.7).toFixed(2) })).join('');
    const shots = Array.from({ length: 26 }, (_, i) => { const t = i / 25; return disc(600 + Math.sin(t * 4.4) * 190 * t, 500 - t * 480, 11 - t * 5, '#ffe08a'); }).join('');
    const alien = (x, y, s, c) => g(path('M0 -30C44 -30 60 6 60 24L30 14L0 32L-30 14L-60 24C-60 6 -44 -30 0 -30Z', { fill: c }) + disc(-17, -4, 8, '#140a2e') + disc(17, -4, 8, '#140a2e'), { transform: `translate(${x} ${y}) scale(${s})` });
    const ship = path('M600 498L632 580L690 622L630 612L600 640L570 612L510 622L568 580Z', { fill: '#eaf0ff' }) + path('M600 540l14 42h-28z', { fill: '#4fb8ee' });
    return page('#1a0f3d', stars + disc(1010, 150, 210, '#5b2f9c') + disc(1010, 150, 210, 'none', { stroke: '#8a55d6', strokeWidth: 6 }) + path('M740 206C880 268 1180 238 1300 118', { stroke: '#ff9ecb', strokeWidth: 12, opacity: 0.75 }) + shots + alien(300, 150, 1.35, '#ef6f9f') + alien(470, 270, 1, '#f28c33') + alien(190, 330, 0.95, '#a58cf5') + ship);
  },
  'how-to-play-2048-rules-merging-and-new-tiles'() {
    // The moment before a win: one 1024 sliding into another.
    const s = 268; const gap = 20; const y = (H - s) / 2; const x = (c) => 34 + c * (s + gap);
    const rows = [-1, 0, 1].map((r) => [0, 1, 2, 3].map((c) => slot(x(c), y + r * (s + gap), s)).join('')).join('');
    const ghosts = [0, 1, 2, 3].map((i) => rect(x(0) - 60 + i * 62, y, s, s, TILES[10], s * 0.09, { opacity: 0.1 + i * 0.09 })).join('');
    return page(FRYING.page, rows + tile(x(3), y - s - gap, s, 8) + tile(x(0), y - s - gap, s, 2) + tile(x(1), y + s + gap, s, 64) + tile(x(3), y + s + gap, s, 4) + ghosts + tile(x(0) + 190, y, s, 1024) + tile(x(2), y, s, 1024));
  },
  '2048-strategy-corner-snake-and-the-forbidden-key'() {
    // The staircase: half as much with every step away from the corner.
    const s = 158; const gap = 12;
    return page(FRYING.page, Array.from({ length: 28 }, (_, i) => { const c = i % 7; const r = Math.floor(i / 7); return tile(12 + c * (s + gap), H - 12 - s - r * (s + gap), s, 2 ** (11 - c - r)); }).join(''));
  },
  '2048-maths-highest-tile-best-score-and-fake-screenshots'() {
    // The staged board from the official page, with its impossible score.
    const s = 176; const gap = 14; const x = 60; const y = -46;
    const at = [x + 1.5 * s + gap, y + 2.5 * s + 2 * gap];
    const lens = 164;
    return page(FRYING.page, tiles('32 8 4 8 / 2 4 32 4 / 16 2048 16 2 / 2 4 2 4', x, y, s, gap)
      + line(at[0] + lens * 0.74, at[1] + lens * 0.74, at[0] + lens * 1.75, at[1] + lens * 1.75, FRYING.cream, 44)
      + disc(...at, lens + 22, FRYING.cream) + `<clipPath id="lens"><circle cx="${at[0]}" cy="${at[1]}" r="${lens}"/></clipPath>`
      + g(rect(at[0] - lens, at[1] - lens, lens * 2, lens * 2, '#dca50c') + text('2048', at[0], at[1] + 44, 124, FRYING.ink, { textAnchor: 'middle' }), { clipPath: 'url(#lens)' })
      + rect(842, 246, 318, 184, FRYING.slot, 22) + text('12328', 1001, 374, 100, FRYING.cream, { textAnchor: 'middle' }) + line(866, 396, 1136, 282, '#f1664a', 18));
  },
  'who-made-2048-history-threes-1024-and-a-weekend'(poster) {
    // A copy of a copy: each one bigger and brighter than the last.
    const lift = (x, y, s, n, fill) => rect(x + 14, y + 18, s, s, '#000000', s * 0.09, { opacity: 0.28 }) + tile(x, y, s, n, { fill });
    const empty = Array.from({ length: 5 }, (_, r) => Array.from({ length: 8 }, (_, c) => slot(8 + c * 150, -30 + r * 150, 136)).join('')).join('');
    return page(FRYING.page, (poster ? '' : empty)
      + lift(54, 330, 218, 3, '#d9d2c8') + lift(226, 200, 340, 1024, '#e9cf86') + lift(574, 58, 556, 2048, '#ecb91f'));
  },
  'how-to-add-ads-to-your-website-with-google-adsense'() {
    // A page with a game on it, an ad, and the gap that belongs between them.
    const ink = '#123b46'; const grey = '#c9d6d8';
    const bar = (x, y, w, h = 15) => rect(x, y, w, h, grey, h / 2);
    const cells = Array.from({ length: 12 }, (_, i) => rect(330 + (i % 6) * 92, 34 + Math.floor(i / 6) * 92, 80, 80, [1, 7, 8].includes(i) ? '#2b9fb3' : '#dfe9ea', 14)).join('');
    const top = 226; const ad = 408;
    const arrow = (y, d) => path(`M600 ${y}l-15 ${d * 22}h30z`, { fill: '#e4572e' });
    return page('#0e3a44', rect(250, -40, 700, 800, '#ffffff', 26) + cells
      + line(600, top + 16, 600, ad - 16, '#e4572e', 7) + arrow(top, 1) + arrow(ad, -1)
      + rect(500, 286, 200, 62, '#ffffff', 10) + text('150 px', 600, 334, 52, '#e4572e', { textAnchor: 'middle' })
      + rect(306, ad, 588, 168, '#ffd166', 16) + text('Ad', 600, ad + 112, 84, ink, { textAnchor: 'middle' })
      + bar(306, 612, 588) + bar(306, 644, 420));
  },
  'real-or-scam-message-quiz'() {
    // Two addresses, one character apart.
    const mono = { fontFamily: 'Menlo, Consolas, monospace', fontWeight: 700 };
    const line2 = (y, sep, fill, tone) => rect(92, y, 1016, 196, fill, 30) + text('…', 150, y + 126, 104, tone, mono) + rect(248, y + 38, 92, 120, tone, 18) + text(sep, 262, y + 128, 104, fill, mono) + text('bank.in', 362, y + 126, 104, tone, mono)
      + disc(1010, y + 98, 46, tone);
    const tick = path('M989 236l15 16l28 -33', { stroke: '#d9f5e4', strokeWidth: 13, strokeLinecap: 'round', strokeLinejoin: 'round' });
    const cross = path('M991 452l38 38M1029 452l-38 38', { stroke: '#ffe1da', strokeWidth: 13, strokeLinecap: 'round' });
    return page('#1f2a44', line2(138, '.', '#d9f5e4', '#0b6b46') + tick + line2(373, '-', '#ffe1da', '#b3321f') + cross);
  },
  '2027-leave-planner-long-weekends'() {
    // Four real weeks from the planner: India's Holi week and Japan's spring holidays, joined up by leave.
    const s = 132; const gap = 12; const x = (c) => 98 + c * (s + gap); const y = (r) => 66 + r * (s + gap);
    const rows = [[15, 16, 17, 18, 19, 20, 21], [22, 23, 24, 25, 26, 27, 28], [29, 30, 31, 1, 2, 3, 4], [5, 6, 7, 8, 9, 10, 11]];
    const off = new Set(['0-5', '0-6', '1-1', '1-4', '1-5', '1-6']); const leave = new Set(['1-0', '1-2', '1-3']);
    return page('#f6ecd9', rect(x(5) - 14, y(0) - 14, 2 * s + gap + 28, s + gap + 14, '#f2a65e', 28) + rect(x(0) - 14, y(1) - 14, 7 * s + 6 * gap + 28, s + 28, '#f2a65e', 28)
      + rows.map((row, r) => row.map((n, c) => { const k = `${r}-${c}`; const on = leave.has(k); return rect(x(c), y(r), s, s, on ? '#1f2a44' : off.has(k) ? '#fff6e6' : '#eadcc2', 20) + text(String(n), x(c) + s / 2, y(r) + s / 2 + 20, 56, on ? '#ffffff' : off.has(k) ? '#1f2a44' : '#a8977a', { textAnchor: 'middle' }); }).join('')).join(''));
  },
  'how-spacex-catches-a-rocket-starship-landing-explained'() {
    const sky = '<defs><linearGradient id="dusk" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#16224c"/><stop offset="0.42" stop-color="#5a4076"/><stop offset="0.72" stop-color="#b85f63"/><stop offset="1" stop-color="#f2a65e"/></linearGradient></defs>' + rect(0, 0, W, H, 'url(#dusk)');
    const r = seeded(5);
    const stars = Array.from({ length: 46 }, () => disc((r() * W).toFixed(0), (r() * 210).toFixed(0), (r() * 2.2 + 0.8).toFixed(1), '#ffffff', { opacity: (0.25 + r() * 0.6).toFixed(2) })).join('');
    const ink = '#0b1220'; const half = 92;
    const frame = path(`M${600 - half} 60V640M${600 + half} 60V640M${600 - half} 60H${600 + half}` + Array.from({ length: 5 }, (_, i) => `M${600 - half} ${60 + i * 116}L${600 + half} ${176 + i * 116}M${600 + half} ${60 + i * 116}L${600 - half} ${176 + i * 116}`).join(''), { stroke: ink, strokeWidth: 15 });
    const arm = (s) => path(`M${600 + s * 420} 366L${600 + s * 118} 374V402L${600 + s * 420} 424Z`, { fill: ink, stroke: '#f4c542', strokeWidth: 5 });
    const booster = path('M556 490L600 672L644 490Z', { fill: '#ff9d3c' }) + path('M577 490L600 600L623 490Z', { fill: '#fff3cf' }) + rect(558, 84, 84, 410, '#d5dce6', 10) + rect(612, 84, 30, 410, ink, 0, { opacity: 0.16 }) + rect(558, 440, 84, 54, '#39424f') + rect(494, 126, 64, 38, '#39424f') + rect(642, 126, 64, 38, '#39424f') + rect(530, 196, 28, 18, '#f4c542') + rect(642, 196, 28, 18, '#f4c542');
    return page('#16224c', sky + stars + frame + rect(0, 636, W, 60, ink) + booster + arm(-1) + arm(1));
  },
  'top-10-robots-in-the-world'() {
    const ink = { body: '#8da9c4', dark: '#22304a', light: '#e4ebf2', skin: '#e3bd94', glow: '#5fd0ff', yellow: '#f4c542', you: '#ff9f5a' };
    const k = 2.3; const floor = 588;
    const put = (key, x, turn = 1) => g(SHAPES[key](ink), { transform: `translate(${x} ${floor}) scale(${k * turn} ${k})` });
    const marks = [1, 2].map((m) => line(0, floor - m * 100 * k, W, floor - m * 100 * k, '#ffffff', 3, { opacity: 0.22, strokeDasharray: '4 16' })).join('');
    return page('#2f6f73', marks + rect(0, floor, W, H - floor, '#24575b') + put('perseverance', 166) + put('atlas', 642) + put('digit', 822) + put('person', 972) + put('spot', 1186, -1));
  },
  'why-fog-cancels-flights-and-slows-trains'() {
    // A runway, with its lights 15 m apart, and an aircraft coming in to land through the fog.
    const at = (x, z) => [600 + (720 * x) / z, 318 + (720 * 5) / z];
    const defs = '<defs><linearGradient id="fog" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#4f5e72"/><stop offset="0.47" stop-color="#97a4b0"/><stop offset="1" stop-color="#7d8996"/></linearGradient><linearGradient id="tarmac" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#97a4b0" stop-opacity="0"/><stop offset="0.3" stop-color="#4a5663" stop-opacity="0.75"/><stop offset="1" stop-color="#1f2832"/></linearGradient><radialGradient id="glow"><stop offset="0" stop-color="#fff3c9"/><stop offset="0.25" stop-color="#fff3c9" stop-opacity="0.5"/><stop offset="1" stop-color="#fff3c9" stop-opacity="0"/></radialGradient></defs>';
    const lamp = (x, y, r, o) => g(disc(x, y, r * 4.5, 'url(#glow)') + disc(x, y, r, '#fffaf0'), { opacity: o.toFixed(2) });
    const lights = (x, z) => { const [px, py] = at(x, z); return lamp(px, py, Math.min(17, 260 / z), Math.min(1, 1.35 * Math.exp(-z / 62))); };
    const row = (from, by, n, xs) => Array.from({ length: n }, (_, i) => xs.map((x) => lights(x, from + i * by)).join('')).join('');
    const tarmac = el('polygon', { points: [[-24, 3000], [24, 3000], [24, 7.4], [-24, 7.4]].map((p) => at(...p).map((v) => v.toFixed(0)).join(',')).join(' '), fill: 'url(#tarmac)' });
    const plane = g(path('M236 176L566 196V216L236 184ZM964 176L634 196V216L964 184Z', { fill: '#2b3643' }) + path('M592 62H608L612 160H588Z', { fill: '#2b3643' }) + path('M520 128L600 138L680 128V136L600 150L520 136Z', { fill: '#2b3643' }) + disc(600, 190, 46, '#2b3643') + disc(486, 216, 23, '#2b3643') + disc(714, 216, 23, '#2b3643'), { opacity: 0.4 });
    return page('#97a4b0', defs + rect(0, 0, W, H, 'url(#fog)') + tarmac + row(34, 60, 3, [-24, 24]) + row(12, 15, 12, [0]) + plane + lamp(548, 212, 15, 1) + lamp(652, 212, 15, 1) + lamp(600, 246, 11, 1));
  },
  'avengers-doomsday-vs-endgame-tickets-sold'() {
    // One ticket for every million sold: more money on the left, more tickets on the right.
    const { films, prices } = JSON.parse(readFileSync(resolve(root, 'data/box_office.json'), 'utf8'));
    const bg = '#5c1626'; const tw = 84; const th = 50; const step = 62; const floor = 648;
    const ticket = (x, y, fill, part, id) => {
      const whole = rect(x, y, tw, th, fill, 7) + line(x + 22, y + 9, x + 22, y + th - 9, bg, 3, { strokeDasharray: '2 7' }) + disc(x, y + th / 2, 8, bg) + disc(x + tw, y + th / 2, 8, bg);
      return part < 1 ? `<clipPath id="${id}">${rect(x, y, tw * part, th, '#000')}</clipPath>` + g(whole, { clipPath: `url(#${id})` }) : whole;
    };
    const pile = (key, year, x, fill) => {
      const film = films.find((f) => f.key === key); const m = film.took / prices[year] / 1e6; const rows = Math.ceil(m / 5);
      const top = floor - rows * step + step - th;
      return Array.from({ length: Math.ceil(m) }, (_, i) => ticket(x + (i % 5) * (tw + 12), floor - th - Math.floor(i / 5) * step, fill, Math.min(1, m - i), key + i)).join('')
        + text(`$${Math.round(film.took / 1e6)}m`, x + 234, top - 30, 96, fill, { textAnchor: 'middle', letterSpacing: '-2' });
    };
    return page(bg, line(40, floor + 6, 1160, floor + 6, '#8d2f43', 5) + pile('doomsday', '2025', 90, '#f4c542') + pile('endgame', '2019', 642, '#f7ead8'));
  },
  'how-far-can-you-zoom-before-numbers-run-out'(poster) {
    // The DNA slide, stored as distances from the Earth (left) and from its own middle (right). Real arithmetic, not a sketch.
    const strand = (move, x) => g(drawing('dna').map((s) => path(pathOf(s, move), { stroke: s.line, strokeWidth: s.w, strokeLinecap: 'round', strokeLinejoin: 'round' })).join(''), { transform: `translate(${x} ${H / 2}) scale(0.86)` });
    return page('#f6d9cc', (poster ? '' : rect(600, 0, 600, H, '#dcebe6')) + strand(onOneRuler(6), 300) + strand(nested, 900) + (poster ? '' : line(600, 0, 600, H, '#1b2430', 10)));
  },
  'how-to-make-a-zooming-presentation-free'() {
    // Four slides, each inside a box on the one before, and the camera's way down through them.
    const ink = '#1b2430'; const tones = ['#e2bd5f', '#c4622d', '#4f8a6c', '#1f5fa8']; const shrink = 0.5;
    const slide = (depth) => rect(0, 0, 1200, 675, depth ? '#ffffff' : '#f5f0e3', 0, depth ? { stroke: ink, strokeWidth: 9 } : {}) + rect(56, 62, 300, 52, ink, 6) + rect(56, 146, 250, 20, '#c3ccce', 10) + rect(56, 186, 206, 20, '#c3ccce', 10)
      + rect(56, 262, 300, 350, '#e8eeed', 0, { stroke: ink, strokeWidth: 8 }) + rect(430, 62, 714, 550, tones[depth], 0, { stroke: ink, strokeWidth: 8 })
      + (depth < 3 ? g(slide(depth + 1), { transform: `translate(487 112) scale(${shrink})` }) : '');
    const spot = (n) => { let [x, y, k] = [206, 88, 1]; for (let i = 0; i < n; i++) { x = 487 + x * shrink; y = 112 + y * shrink; k *= shrink; } return [x, y, k]; };
    const hop = [0, 1, 2].map((i) => { const [x0, y0] = spot(i); const [x1, y1] = spot(i + 1); return path(`M${x0} ${y0 - 36 * shrink ** i}Q${(x0 + x1) / 2} ${Math.min(y0, y1) - 130 * shrink ** (i * 0.7)} ${x1} ${y1 - 34 * shrink ** (i + 1)}`, { stroke: '#b4235f', strokeWidth: 9 * 0.8 ** i, strokeDasharray: `1 ${17 * 0.8 ** i}`, strokeLinecap: 'round' }); }).join('');
    return page('#ffffff', slide(0) + hop);
  },
  'how-five-easter-egg-shorts-became-codefrydev-cinema'() {
    // Editorial 5 -> 11 diagram on film.codefrydev.in's updated paper/ink/sun/cherry palette.
    // Essential story sits in y=48..356 so the 1200x630 OG preview never crops the main graphic.
    const bg = '#fff9ec';
    const pen = '#201e33';
    const sun = '#ffda4b';
    const cherry = '#fc5156';
    const inkSoft = '#4f4a69';
    // Subtle paper dot grid on the background
    const dots = Array.from({ length: 13 }, (_, row) =>
      Array.from({ length: 24 }, (_, col) => disc(30 + col * 50, 26 + row * 52, 2, pen, { opacity: 0.06 })).join('')
    ).join('');
    // Left card: homepage Beta easter egg with 5 film strips
    const browser = g(
      rect(76, 86, 360, 256, '#ffffff', 18, { stroke: pen, strokeWidth: 5 })
      + rect(76, 86, 360, 48, pen, 18)
      + rect(76, 114, 360, 20, pen)
      + disc(108, 110, 7, cherry)
      + disc(130, 110, 7, sun)
      + disc(152, 110, 7, '#67d1a6')
      + rect(326, 97, 86, 26, sun, 13)
      + text('BETA', 369, 115, 16, pen, { textAnchor: 'middle', letterSpacing: '1' })
      + text('5', 110, 232, 92, pen, { letterSpacing: '-3' })
      + text('EASTER EGG', 182, 188, 22, inkSoft, { letterSpacing: '1' })
      + text('SHORTS', 182, 214, 22, inkSoft, { letterSpacing: '1' })
      + Array.from({ length: 5 }, (_, i) => rect(110 + i * 58, 266, 48, 46, i % 2 ? '#e9e4f5' : '#ffe89a', 8, { stroke: pen, strokeWidth: 3.5 })).join('')
    );
    // Dashed cherry arc connector
    const arrow = path('M456 214Q508 164 554 214', { stroke: cherry, strokeWidth: 6, strokeDasharray: '10 12', strokeLinecap: 'round' })
      + path('M541 198L560 219L533 223', { stroke: cherry, strokeWidth: 6, strokeLinecap: 'round', strokeLinejoin: 'round' });
    // Right card: Cinema marquee with 11 film tiles + updated popcorn bucket mark
    const tiles = Array.from({ length: 11 }, (_, i) => {
      const col = i % 4;
      const row = Math.floor(i / 4);
      const tx = 610 + col * 84;
      const ty = 152 + row * 54;
      const fill = i < 5 ? '#353054' : i < 10 ? sun : cherry;
      const numFill = i < 5 ? '#fff9ec' : i < 10 ? pen : '#ffffff';
      return rect(tx, ty, 72, 42, fill, 9, { stroke: i === 10 ? '#ffffff' : 'none', strokeWidth: i === 10 ? 2.5 : 0 })
        + text(String(i + 1).padStart(2, '0'), tx + 36, ty + 28, 22, numFill, { textAnchor: 'middle' });
    }).join('');
    // Updated smiling popcorn bucket mark from film.codefrydev.in/icon.svg
    const popcorn = g(
      '<path fill="#ffda55" stroke="#211d33" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" d="M8 30Q-3 16 10 15Q10 5 21 8C24-1 38 1 39 7Q51 2 52 14Q65 15 56 30"/>'
      + '<path fill="#fff5c7" stroke="#211d33" stroke-width="2" stroke-linejoin="round" d="M13 30Q0 19 15 19Q16 10 26 16C26 6 39 6 42 16Q55 13 55 28"/>'
      + '<path fill="#ff5153" stroke="#211d33" stroke-width="3" stroke-linejoin="round" d="M7 25Q32 21 57 25L51 57Q33 63 14 57Z"/>'
      + '<path fill="#fff8e6" d="M15 26L21 26L25 58L20 57ZM28 26H36L35 59H30ZM43 26H49L45 57L40 58Z"/>'
      + '<path fill="#fff9ea" stroke="#211d33" stroke-width="3" stroke-linejoin="round" d="M5 23Q32 18 59 23L58 30Q32 27 6 30Z"/>'
      + '<ellipse cx="23" cy="41" rx="3.6" ry="4.8" fill="#211d33"/>'
      + '<ellipse cx="42" cy="41" rx="3.6" ry="4.8" fill="#211d33"/>'
      + '<path fill="none" stroke="#211d33" stroke-width="3" stroke-linecap="round" d="M29 45Q32 50 36 45"/>',
      { transform: 'translate(960 152) scale(2.15)' }
    );
    const cinema = g(
      rect(578, 72, 548, 282, '#14122e', 20, { stroke: pen, strokeWidth: 5 })
      + rect(594, 88, 516, 250, 'none', 12, { stroke: '#d99a2b', strokeWidth: 2, strokeDasharray: '2 14', strokeLinecap: 'round' })
      + text('11 LIVE FILMS', 612, 130, 30, sun, { letterSpacing: '1' })
      + text('NEW: HI, HUNGRY', 964, 128, 15, '#fbeed3', { textAnchor: 'middle', letterSpacing: '0.8' })
      + tiles
      + rect(862, 260, 72, 42, 'none', 9, { stroke: '#5d5784', strokeWidth: 2.5, strokeDasharray: '6 5' })
      + text('+3', 898, 288, 21, '#9d97c4', { textAnchor: 'middle' })
      + popcorn
    );
    // Lower filmstrip & release timeline (visible in full 1200x675 cover and Shorts poster)
    const sprocket = (y) => Array.from({ length: 22 }, (_, i) => rect(24 + i * 54, y, 28, 16, '#fff9ec', 4)).join('');
    const strip = rect(0, 420, W, 200, pen)
      + sprocket(436)
      + sprocket(588)
      + rect(76, 476, 178, 92, '#353054', 10) + text('01–05', 165, 518, 30, '#fff9ec', { textAnchor: 'middle' }) + text('Homepage', 165, 548, 18, '#c9c4e3', { textAnchor: 'middle' })
      + rect(278, 476, 224, 92, sun, 10) + text('06–10', 390, 518, 30, pen, { textAnchor: 'middle' }) + text('New cinema halls', 390, 548, 18, pen, { textAnchor: 'middle' })
      + rect(526, 476, 200, 92, cherry, 10) + text('11', 626, 518, 30, '#ffffff', { textAnchor: 'middle' }) + text('Hi, Hungry', 626, 548, 18, '#fff9ec', { textAnchor: 'middle' })
      + rect(750, 476, 374, 92, '#241c4a', 10, { stroke: '#d99a2b', strokeWidth: 2 }) + text('44 STARS', 937, 518, 32, sun, { textAnchor: 'middle', letterSpacing: '1.5' }) + text('Stories · Live TV · Kernel', 937, 548, 19, '#fbeed3', { textAnchor: 'middle' });
    return page(bg, dots + browser + arrow + cinema + strip);
  },
  'drawing-a-different-film-every-show-with-seed-numbers'() {
    // Real formant frequencies (F1, F2, F3 in Hz) from static/js/film/sound/voice.js
    // plus harmonic rolloff 1 / n ** tilt comparison in the lower band.
    const bg = '#14122e';
    const sun = '#ffda4b';
    const cherry = '#fc5156';
    const cream = '#fbeed3';
    const muted = '#7f84b0';
    const vowels = [
      ['a', [760, 1180, 2500]],
      ['e', [520, 1850, 2550]],
      ['i', [300, 2250, 3000]],
      ['o', [540, 880, 2450]],
      ['u', [330, 900, 2300]],
      ['y', [310, 2100, 2900]],
    ];
    const x0 = 152;
    const x1 = 1106;
    const mapHz = (hz) => x0 + ((x1 - x0) * hz) / 3200;
    // Header inside upper safe zone
    const head = rect(78, 52, 192, 48, sun, 24)
      + text('SEED #44', 174, 84, 26, bg, { textAnchor: 'middle', letterSpacing: '1.2' })
      + text('Vowel formants from voice.js (Hz)', 302, 85, 27, cream, { opacity: 0.92 })
      + disc(872, 76, 9, cherry) + text('F1', 892, 84, 22, cream)
      + disc(960, 76, 9, sun) + text('F2', 980, 84, 22, cream)
      + disc(1048, 76, 9, cream) + text('F3', 1068, 84, 22, cream);
    // Vertical Hz gridlines
    const grid = [0, 800, 1600, 2400, 3200].map((hz) => {
      const gx = mapHz(hz);
      return line(gx, 126, gx, 354, muted, 1.5, { opacity: 0.28, strokeDasharray: hz ? '4 8' : '0' })
        + text(hz === 0 ? '0 Hz' : `${hz}`, gx, 376, 17, muted, { textAnchor: 'middle' });
    }).join('');
    // Formant tracks per vowel
    const rows = vowels.map(([ch, [f1, f2, f3]], idx) => {
      const ry = 148 + idx * 38;
      const [px1, px2, px3] = [mapHz(f1), mapHz(f2), mapHz(f3)];
      return text(ch, 114, ry + 8, 28, cream, { textAnchor: 'middle' })
        + line(x0, ry, x1, ry, '#2b2856', 4)
        + line(px1, ry, px3, ry, '#565a8e', 5, { opacity: 0.65 })
        + disc(px1, ry, 12, cherry, { stroke: bg, strokeWidth: 3 })
        + disc(px2, ry, 12, sun, { stroke: bg, strokeWidth: 3 })
        + disc(px3, ry, 12, cream, { stroke: bg, strokeWidth: 3 });
    }).join('');
    // Lower band (visible in full 1200x675 cover and Shorts poster): 40-harmonic tilt comparison
    const base = 594;
    const hBars = Array.from({ length: 40 }, (_, i) => {
      const n = i + 1;
      const bx = 98 + i * 25.5;
      const nightH = Math.round(146 / n ** 0.8);
      const baldH = Math.round(146 / n ** 1.35);
      return rect(bx, base - nightH, 10, nightH, '#7b86a8', 3, { opacity: 0.88 })
        + rect(bx + 10, base - baldH, 10, baldH, sun, 3);
    }).join('');
    const lower = line(78, 412, 1122, 412, muted, 1.5, { opacity: 0.35 })
      + text('40-harmonic buzz: 1 / n ** tilt', 98, 444, 21, cream, { opacity: 0.9 })
      + rect(726, 427, 16, 16, '#7b86a8', 4) + text('Night Guy (0.80)', 752, 443, 19, muted)
      + rect(940, 427, 16, 16, sun, 4) + text('Bald Guy (1.35)', 966, 443, 19, sun)
      + hBars
      + text('110 voice cap  ·  1.3 s noise reverb  ·  420 procedural claps', 600, 642, 20, muted, { textAnchor: 'middle', letterSpacing: '0.5' });
    return page(bg, head + grid + rows + lower);
  },
  default() {
    const steam = (x, h) => path(`M${x} 262q-26 -34 0 -68t0 -${h}`, { stroke: INK.cream, strokeWidth: 14, strokeLinecap: 'round' });
    return page(INK.navy, steam(540, 62) + steam(604, 92) + steam(668, 62) + el('path', { d: 'M386 330H814C814 470 728 548 600 548S386 470 386 330Z', fill: INK.cream }) + rect(520, 560, 160, 26, INK.cream, 13));
  },
};

/**
 * A short fills the whole screen with its article's drawing and takes its colours from it.
 *   ground  the colour behind the words. Without it: the drawing's bottom left corner
 *   accent  the big number, and other small touches
 *   view    x, y, width, height: a wider or closer look than the cover's 0 0 1200 675, so nothing is cut off in mid-air
 *   scene   true if the drawing should fill its space to the edges. The others float on their own colour
 *   focus   which part of a scene stays in sight when there isn't room for all of it
 *   fade    true if a scene's bottom edge isn't the ground colour, so it has to melt into it
 * A post that isn't listed here gets its cover as it is.
 */
const posters = {
  '2027-leave-planner-long-weekends': { ground: '#f6ecd9', accent: '#b4531a', view: [60, 30, 1080, 610] },
  '2048-maths-highest-tile-best-score-and-fake-screenshots': { ground: FRYING.page, accent: '#f5b942', view: [30, -76, 1160, 830] },
  'avengers-doomsday-vs-endgame-tickets-sold': { ground: '#5c1626', accent: '#f4c542', view: [30, 10, 1140, 660] },
  'batch-converting-3d-meshes-to-glb-gltf-obj-offline': { ground: '#0d3f45', accent: '#ffb454', view: [30, 24, 1140, 626] },
  'building-daily-hydration-habits-with-water-reminder': { ground: '#0a4672', accent: '#8fe0ff', view: [50, 60, 1100, 570] },
  'building-office-circus-android-arcade-game': { ground: '#b7cbc6', accent: '#a03a18', scene: true, fade: true },
  'chain-reaction-winning-strategies-corners-edges-and-cascades': { ground: INK.navy, accent: INK.orange, view: [50, 50, 1100, 576] },
  'converting-step-iges-cad-files-to-stl-3mf-in-browser': { ground: '#0d3f45', accent: '#ffb454', view: [-60, 86, 1320, 504] },
  'getting-started-with-frypdf-desktop-studio': { ground: '#bb3d29', accent: '#ffffff', view: [222, 0, 756, 590] },
  'how-far-can-you-zoom-before-numbers-run-out': { ground: '#f6d9cc', accent: '#a51f56', view: [0, -120, 1200, 915] },
  'how-many-bricks-do-i-need-for-a-wall': { ground: '#e9d6c3', accent: '#a5401f', view: [0, 0, 1200, 601], scene: true },
  'how-spacex-catches-a-rocket-starship-landing-explained': { ground: '#0b1220', accent: '#ffa64d', scene: true },
  'inside-house-38-threejs-coordination-audit-and-stl-pipeline': { ground: '#164aa3', accent: '#ffb27d', view: [120, -130, 960, 840] },
  'real-or-scam-message-quiz': { ground: '#1f2a44', accent: '#8fe3b8', view: [70, 116, 1060, 475] },
  'tracking-vehicle-maintenance-and-expenses-with-v-manager': { ground: '#a14a22', accent: '#ffd08a', scene: true, focus: '80% 50%' },
  'understanding-offline-totp-two-factor-authentication': { ground: '#0b2a20', accent: '#7ff0b4', view: [40, 80, 1120, 560] },
  'who-made-2048-history-threes-1024-and-a-weekend': { ground: FRYING.page, accent: '#f5c02a', view: [30, 34, 1130, 610] },
  'why-fog-cancels-flights-and-slows-trains': { ground: '#38424d', accent: '#ffe9a8', scene: true, fade: true },
  'top-10-robots-in-the-world': { ground: '#24575b', accent: '#ffb27d', scene: true },
  'how-five-easter-egg-shorts-became-codefrydev-cinema': { ground: '#fff9ec', accent: '#fc5156', scene: true },
  'drawing-a-different-film-every-show-with-seed-numbers': { ground: '#14122e', accent: '#ffda4b', scene: true },
};

/** A large pile of sand dropped on one square and left to settle: an exact picture, not an illustration. */
function sandpile() {
  const n = 401; const mid = (n - 1) / 2; const a = new Int32Array(n * n); a[mid * n + mid] = 210000;
  for (let moved = true; moved;) { moved = false; for (let y = 1; y < n - 1; y++) for (let x = 1; x < n - 1; x++) { const i = y * n + x; if (a[i] > 3) { const k = a[i] >> 2; a[i] -= k * 4; a[i - 1] += k; a[i + 1] += k; a[i - n] += k; a[i + n] += k; moved = true; } } }
  const pal = [[21, 27, 61], [79, 184, 238], [242, 140, 51], [247, 240, 226]]; const w = 300; const h = 169; const px = Buffer.alloc(w * h * 3);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const c = pal[a[(mid - 84 + y) * n + mid - 150 + x]]; px.set(c, (y * w + x) * 3); }
  return sharp(px, { raw: { width: w, height: h, channels: 3 } }).resize(W, H, { kernel: 'nearest', fit: 'fill' }).png().toBuffer();
}

/* ---------- output ---------- */
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
function wrap(title, max) {
  const lines = ['']; for (const w of title.split(' ')) { if ((lines.at(-1) + ' ' + w).trim().length > max) lines.push(''); lines[lines.length - 1] = (lines.at(-1) + ' ' + w).trim(); } return lines;
}
async function render(slug) {
  const art = covers[slug]();
  const base = art.raster ? await art.raster : await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${art}</svg>`)).png().toBuffer();
  await sharp(base).webp({ quality: 84 }).toFile(resolve(outDir, `${slug}.webp`));
  await sharp(base).resize(640, 360).webp({ quality: 82 }).toFile(resolve(outDir, `${slug}-640.webp`));
  if (slug === 'default') return;
  await preview(base, frontMatter(slug), `${slug}-og.jpg`, { font: 'Charter, Georgia, serif', leading: 1.14, home: 'codefrydev.in/blog' });
  const hindi = resolve(root, `content-hi/blog/${slug}/index.md`);
  if (existsSync(hindi)) await preview(base, readFileSync(hindi, 'utf8'), `${slug}-og-hi.jpg`, { font: 'Kohinoor Devanagari, Nirmala UI, Noto Sans Devanagari, sans-serif', leading: 1.36, home: 'codefrydev.in/hi/blog' });
}
const shortsDir = resolve(root, 'content/shorts');
const withShort = new Set(readdirSync(shortsDir).map((f) => readFileSync(resolve(shortsDir, f), 'utf8').match(/^article: "?([^"\n]+)/m)?.[1]).filter(Boolean));
const artFile = resolve(root, 'data/shorts_art.json');
const shortsArt = existsSync(artFile) ? JSON.parse(readFileSync(artFile, 'utf8')) : {};

async function poster(slug) {
  const { view = [0, 0, W, H], ground, accent, scene = !posters[slug], focus, fade } = posters[slug] || {};
  // Drawings that float on their own colour are saved without it, so there is no edge to see.
  const drawn = covers[slug](true);
  const art = scene || drawn.raster ? drawn : drawn.replace(/^<rect[^>]*><\/rect>/, '');
  const [x, y, w, h] = view;
  const width = 2000; const height = Math.round((width * h) / w);
  const big = art.raster
    ? sharp(await art.raster).resize(width, height)
    : sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="${view.join(' ')}">${scene && ground ? rect(x, y, w, h, ground) : ''}${art}</svg>`));
  const base = await big.png().toBuffer();
  await sharp(base).webp({ quality: 80 }).toFile(resolve(root, `static/images/shorts/${slug}.webp`));
  await sharp(base).resize(900).webp({ quality: 80 }).toFile(resolve(root, `static/images/shorts/${slug}-900.webp`));
  const corner = async (top) => '#' + [...await sharp(base).extract({ left: 2, top, width: 1, height: 1 }).removeAlpha().raw().toBuffer()].map((v) => v.toString(16).padStart(2, '0')).join('');
  const below = ground || await corner(height - 3);
  shortsArt[slug] = { ground: below, sky: scene ? await corner(2) : below, ...(accent && { accent }), ...(scene && { scene }), ...(focus && { focus }), ...(fade && { fade }), width, height };
}
async function preview(base, post, file, { font, leading, home }) {
  const title = post.match(/^title: "(.+)"$/m)[1];
  const lines = wrap(title, 34); const size = lines.length > 2 ? 58 : 66; const lh = size * leading; const boxH = lines.length * lh + 118; const top = 630 - boxH;
  const overlay = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"><rect y="${top}" width="1200" height="${boxH}" fill="#0b1120"/>${lines.map((l, i) => `<text x="60" y="${top + 34 + size * 0.86 + i * lh}" font-family="${font}" font-weight="700" font-size="${size}" fill="#ffffff">${esc(l)}</text>`).join('')}<text x="60" y="596" font-family="Helvetica Neue, Arial, sans-serif" font-weight="600" font-size="28" fill="#9fb0cc">${home}</text></svg>`;
  await sharp(base).resize(1200, 675).extract({ left: 0, top: 22, width: 1200, height: 630 }).composite([{ input: Buffer.from(overlay) }]).jpeg({ quality: 84 }).toFile(resolve(outDir, file));
}

for (const dir of [outDir, resolve(root, 'static/images/shorts')]) mkdirSync(dir, { recursive: true });
const only = process.argv[2];
const posts = readdirSync(resolve(root, 'content/blog')).filter((d) => existsSync(resolve(root, `content/blog/${d}/index.md`)));
const missing = posts.filter((p) => !covers[p]);
for (const slug of Object.keys(covers)) {
  if (only && only !== '--shorts' && !slug.includes(only)) continue;
  if (only !== '--shorts' && (slug === 'default' || posts.includes(slug))) await render(slug);
  if (withShort.has(slug)) await poster(slug);
}
writeFileSync(artFile, `${JSON.stringify(Object.fromEntries(Object.entries(shortsArt).filter(([slug]) => withShort.has(slug)).sort()), null, 2)}\n`);
if (missing.length) console.log(`No drawing yet, using default.webp: ${missing.join(', ')}`);
console.log(`Covers written to static/images/blog/, and ${withShort.size} posters to static/images/shorts/`);
