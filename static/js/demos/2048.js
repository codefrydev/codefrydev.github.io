/** The interactive parts of the 2048 articles. */
import { startDemos } from './start.js';
import { h, wait, reduced, choice, uid } from './dom.js';
import { inspect, legalKeys, newGame, randomTile, readBoard, tidy, valueOf } from './2048-engine.js';
import { TileBoard, keypad, listen } from './2048-view.js';
import { hint, playOut } from './2048-bots.js';

const count = (n) => Math.round(n).toLocaleString('en-US');
const plural = (n, one) => `${count(n)} ${one}${n === 1 ? '' : 's'}`;
const top = (cells) => Math.max(...cells);
const statusLine = () => h('p', { class: 'd-status', role: 'status' });
const button = (text, onclick, extra = '') => h('button', { type: 'button', class: `d-btn ${extra}`.trim(), onclick }, text);
function say(el, text, tone = '') { el.textContent = text; el.dataset.tone = tone; }

/** Labelled bars: [[label, percent, text]] */
const bars = (rows) => h('ul', { class: 'd-bars' }, rows.map(([label, share, text]) => h('li', {}, h('span', {}, label), h('i', {}, h('b', { style: `width:${Math.min(100, share)}%` })), h('span', {}, text))));

/** data-demo="t48-slides": guess what one push does to a row, then see it. */
function mountSlides(el) {
  el.querySelectorAll('.tb-quiz li').forEach((item) => {
    const { rows, cols, cells } = readBoard(item.dataset.row);
    const key = item.dataset.key;
    const answer = item.querySelector('.tb-quiz__answer');
    const view = new TileBoard({ rows, cols, cells, label: 'One row of tiles' });
    item.querySelector('.tb').replaceWith(view.el);
    let shown = false;
    const press = button('', async () => {
      if (view.busy) return;
      shown = !shown;
      if (shown) await view.press(key); else view.set(cells);
      label();
    });
    function label() {
      press.textContent = shown ? 'Put it back' : `Push ${key}`;
      answer.hidden = !shown;
    }
    answer.setAttribute('role', 'status');
    answer.before(press);
    label();
  });
}

/** data-demo="t48-tiles": a position to try. With an answer it is a puzzle, and you can play on from it. */
function mountTiles(el) {
  const start = readBoard(el.dataset.board);
  const answers = (el.dataset.answer || '').split(' ').filter(Boolean);
  const odds = (el.dataset.odds || '').split(' ').filter(Boolean).map((o) => o.split(':'));
  const only = el.dataset.press;
  const status = statusLine();
  const extra = h('div');
  const again = button('Reset', reset);
  const keys = keypad(press);
  let view;
  let moves;

  function reset() {
    moves = 0;
    if (!view) {
      view = new TileBoard({ ...start, label: el.querySelector('strong').textContent });
      el.querySelector('.d-stage').replaceChildren(view.el);
      listen(el, view.el, press);
    } else view.set(start.cells);
    refresh();
    extra.replaceChildren();
    again.hidden = true;
    say(status, el.dataset.prompt || 'Which key would you press?');
  }

  function refresh() {
    const legal = legalKeys(view.cells, start.rows, start.cols);
    keys.allow(moves === 0 && only ? [only] : legal);
    return legal;
  }

  async function press(key) {
    if (view.busy || (moves === 0 && only && key !== only)) return;
    if (!legalKeys(view.cells, start.rows, start.cols).includes(key)) return;
    const fixed = moves === 0 && el.dataset.deal ? { at: +el.dataset.deal.split(':')[0], power: +el.dataset.deal.split(':')[1] } : null;
    await view.press(key, (cells) => (fixed && !cells[fixed.at] ? fixed : randomTile(cells)));
    moves++;
    again.hidden = false;
    const legal = refresh();
    if (moves === 1) {
      const good = answers.includes(key);
      if (answers.length) {
        say(status, `${good ? el.dataset.right : el.dataset.wrong}${legal.length ? '' : ' No key works any more: game over.'}`, good ? 'good' : 'bad');
        if (odds.length) extra.replaceChildren(h('p', { class: 'd-note' }, 'How often each key still leads to 2048:'), bars(odds.map(([k, v]) => [k[0].toUpperCase() + k.slice(1), +v, `${v}%`])));
      } else say(status, el.dataset.after || '');
      return;
    }
    const best = top(view.cells);
    if (!legal.length) say(status, `No moves left after ${plural(moves, 'move')}. Your best tile here was ${count(valueOf(best))}.`, 'bad');
    else if (best >= 11 && top(start.cells) < 11) say(status, `2048, ${plural(moves, 'move')} later. That is a win.`, 'good');
    else say(status, `${plural(moves, 'move')} so far. Keep going, or press Reset.`);
  }

  el.querySelector('.d-controls').replaceChildren(keys.el, status, extra, again);
  reset();
}

/** data-demo="t48-play": a whole game, on any size of board. */
function mountPlay(el) {
  const [rows, cols] = (el.dataset.size || '4x4').split('x').map(Number);
  const limit = 2 ** (rows * cols + 1);
  const small = rows * cols < 16;
  const facts = h('p', { class: 'tb-score' });
  const status = statusLine();
  const keys = keypad(press);
  const view = new TileBoard({ rows, cols, cells: newGame(rows * cols), label: `2048 on ${rows} by ${cols}` });
  const tip = small ? null : button('Hint', () => {
    const key = hint(view.cells);
    keys.mark(key);
    say(status, key ? `The look-ahead bot would press ${key}.` : 'There is nothing left to press.');
  });
  let score;
  let moves;
  let queued = null;

  function start() {
    score = 0;
    moves = 0;
    view.set(newGame(rows * cols));
    say(status, small ? `The highest tile that fits here is ${count(limit)}. How far can you get?` : window.matchMedia('(pointer: coarse)').matches ? 'Tap the board once, then swipe. The buttons work too.' : 'Click the board to use your arrow keys, or use the buttons.');
    refresh();
  }

  function refresh() {
    const legal = legalKeys(view.cells, rows, cols);
    keys.allow(legal);
    keys.mark(null);
    facts.replaceChildren(...[['Score', score], ['Moves', moves], ['Best tile', valueOf(top(view.cells))]].map(([k, v]) => h('span', {}, `${k} `, h('b', {}, count(v)))));
    if (tip) tip.disabled = !legal.length;
    return legal;
  }

  async function press(key) {
    if (view.busy) { queued = key; return; }
    if (!legalKeys(view.cells, rows, cols).includes(key)) return;
    const had = top(view.cells);
    const { points } = await view.press(key, randomTile);
    score += points;
    moves++;
    const legal = refresh();
    const best = top(view.cells);
    if (!legal.length) say(status, `Game over after ${plural(moves, 'move')}. Your best tile was ${count(valueOf(best))}${small ? ` out of a possible ${count(limit)}` : ''}.`, 'bad');
    else if (best > had && best >= (small ? 6 : 7)) say(status, best >= 11 ? `${count(valueOf(best))}! ${best === 11 ? 'That is a win, and you can keep going.' : ''}` : `You made ${valueOf(best)}.`, 'good');
    if (queued) { const k = queued; queued = null; press(k); }
  }

  el.querySelector('.d-stage').replaceChildren(view.el);
  el.querySelector('.d-controls').replaceChildren(facts, keys.el, status, h('div', { class: 'd-row' }, tip || '', button('New game', start)));
  listen(el, view.el, press);
  start();
}

/** data-demo="t48-replay": a recorded game, a move at a time. moves="down:0:2 …" is key, square, power of the new tile. */
function mountReplay(el) {
  const start = readBoard(el.dataset.start);
  const moves = el.dataset.moves.trim().split(/\s+/).map((m) => { const [key, at, power] = m.split(':'); return { key, at: +at, power: +power }; });
  const view = new TileBoard({ ...start, label: 'Recorded game' });
  const status = statusLine();
  let at = 0;
  let playing = false;
  const next = button('Next move', () => step(), 'd-btn--main');
  const all = button('Play it all', async () => {
    if (playing) { playing = false; return; }
    if (at === moves.length) reset();
    playing = true;
    all.textContent = 'Pause';
    while (playing && at < moves.length) { await step(); await wait(reduced() ? 900 : 480); }
    playing = false;
    all.textContent = 'Play it all';
  });
  async function step() {
    if (view.busy || at >= moves.length) return;
    const m = moves[at++];
    await view.press(m.key, () => ({ at: m.at, power: m.power }));
    next.disabled = at === moves.length;
    say(status, at === moves.length ? el.dataset.after : `Move ${at} of ${moves.length}: ${m.key}. A ${valueOf(m.power)} appears.`, at === moves.length ? 'bad' : '');
  }
  function reset() {
    at = 0;
    playing = false;
    view.set(start.cells);
    next.disabled = false;
    say(status, `The first two tiles. ${moves.length} moves to go.`);
  }
  el.querySelector('.d-stage').replaceChildren(view.el);
  el.querySelector('.d-controls').replaceChildren(status, h('div', { class: 'd-row' }, next, all, button('Start again', reset)));
  reset();
}

/** data-demo="t48-lab": thousands of games in the reader's own browser. */
function mountLab(el) {
  const letter = el.dataset.mode === 'letter';
  const PLAYERS = [['random', 'Random keys'], ['corner', 'Corner at all costs'], ['order', 'Staircase'], ['ahead', 'Staircase + look ahead'], ['autoOld', 'Auto Play, before the fix'], ['auto', 'Auto Play now']];
  const MARKS = letter ? [8, 9, 10, 11] : [8, 9, 10, 11, 12];
  const board = h('div', { 'aria-live': 'off' });
  const status = statusLine();
  const run = button('Run it', toggle, 'd-btn--main');
  const who = letter ? null : choice({ label: 'Player', options: PLAYERS, value: 'order', onchange: reset });
  let games;
  let reached;
  let best;
  let running = false;
  let visible = true;

  const name = () => (letter ? 'letter' : who.value);
  const share = (p) => (games ? (100 * reached[p]) / games : 0);
  const percent = (p) => (!games || !reached[p] ? '0%' : share(p) < 0.1 ? `${reached[p]} of them` : `${share(p) < 10 ? share(p).toFixed(1) : Math.round(share(p))}%`);

  function show() {
    board.replaceChildren(h('p', { class: 'd-big' }, count(games), h('span', {}, 'games played')), bars(MARKS.map((p) => [`Reached ${count(valueOf(p))}`, share(p), percent(p)])));
    if (!games) say(status, letter ? 'Up, right, up, right, and left on every hundredth press.' : 'Pick a player and press Run. Everything happens in your browser.');
    else if (letter) say(status, `Best score so far: ${count(best)}. ${reached[11] ? `It has reached 2048 ${plural(reached[11], 'time')}!` : 'It hasn’t reached 2048 yet.'}`);
    else say(status, `Best score so far: ${count(best)}.${games < 300 ? ' Give it a few hundred games before you trust the bars.' : ''}`);
  }

  function reset() {
    games = 0;
    best = 0;
    reached = Object.fromEntries(MARKS.map((p) => [p, 0]));
    show();
  }

  function frame() {
    if (!running) return;
    if (visible) {
      const until = performance.now() + 11;
      do {
        const g = playOut(name());
        games++;
        best = Math.max(best, g.score);
        for (const p of MARKS) if (g.top >= p) reached[p]++;
      } while (performance.now() < until);
      show();
    }
    requestAnimationFrame(frame);
  }

  function toggle() {
    running = !running;
    run.textContent = running ? 'Stop' : 'Run some more';
    if (running) requestAnimationFrame(frame);
  }

  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; }).observe(el);
  el.querySelector('.d-stage').replaceChildren(...[who && who.el, board].filter(Boolean));
  el.querySelector('.d-controls').replaceChildren(status, run);
  reset();
}

/** data-demo="t48-check": what a board and its score say about the game behind them. */
const EXAMPLES = {
  'The official picture': ['32 8 4 8 / 2 4 32 4 / 16 2048 16 2 / 2 4 2 4', 12328],
  'A real finished game': ['2 8 4 2 / 16 32 8 4 / 64 256 64 32 / 2048 1024 512 64', 36216],
  'The perfect board': ['4 8 16 32 / 512 256 128 64 / 1024 2048 4096 8192 / 131072 65536 32768 16384', 3932100],
};
const HIGHEST = 3932100;
function verdict(cells, score) {
  const r = inspect(cells, score);
  if (cells.filter(Boolean).length < 2) return [r, 'Put at least two tiles on the board.', ''];
  const biggest = count(valueOf(top(cells)));
  if (score > HIGHEST) return [r, `Impossible. No game on this board can score more than ${count(HIGHEST)}.`, 'bad'];
  if (score < r.least) return [r, `Impossible. Building these tiles takes at least ${count(r.least)} points, even if every tile the game dealt was a 4.`, 'bad'];
  if (score > r.most) return [r, `Impossible. These tiles can’t be worth more than ${count(r.most)} points.`, 'bad'];
  if (r.fours % 1) return [r, 'Impossible. Every point in 2048 comes from a merge, so a score is always a multiple of 4.', 'bad'];
  if (r.moves < 0) return [r, 'Impossible. There are fewer tiles here than the game starts with.', 'bad'];
  if (Math.abs(r.luck) > 5) return [r, `The sums work, but the luck doesn’t. The game deals about one 4 in ten, and this board needs ${r.fours < r.dealt * 0.1 ? 'far fewer' : 'far more'}. Nobody gets a ${biggest} tile this way by chance.`, 'bad'];
  return [r, 'It adds up. This board and score could come from a real game.', 'good'];
}
function mountCheck(el) {
  const stage = el.querySelector('.d-stage');
  const facts = h('dl', { class: 'd-facts' });
  const status = statusLine();
  const id = uid('d');
  const input = h('input', { type: 'number', id, min: 0, step: 4, inputmode: 'numeric' });
  const brush = choice({ label: 'Pick a tile, then tap the squares it belongs in', options: [['0', 'Clear'], ...Array.from({ length: 17 }, (_, i) => [String(i + 1), String(2 ** (i + 1))])], value: '11', onchange: () => {} });
  brush.el.classList.add('tb-brush');
  let cells = new Array(16).fill(0);
  const squares = cells.map((_, i) => h('button', { type: 'button', class: 'tb-slot tb-edit', onclick: () => { cells[i] = +brush.value; draw(); } }));
  const board = h('div', { class: 'tb tb--edit', style: '--rows:4;--cols:4', role: 'group', 'aria-label': 'Board to check' }, squares);

  function draw() {
    squares.forEach((s, i) => {
      s.dataset.p = cells[i] || '';
      s.textContent = cells[i] ? valueOf(cells[i]) : '';
      s.setAttribute('aria-label', `Row ${Math.floor(i / 4) + 1}, column ${(i % 4) + 1}: ${valueOf(cells[i]) || 'empty'}`);
    });
    const [r, text, tone] = verdict(cells, Math.max(0, +input.value || 0));
    say(status, text, tone);
    const sane = tone !== 'bad' || (r.fours % 1 === 0 && r.fours >= 0 && r.moves >= 0);
    const rows = [['All the tiles added up', count(r.total)], ['Points these tiles can be worth', `${count(r.least)} to ${count(Math.min(r.most, HIGHEST))}`]];
    if (sane && cells.filter(Boolean).length > 1) rows.push(['Moves played', count(r.moves)], ['4s dealt by the game', `${count(r.fours)} of ${count(r.dealt)} tiles`]);
    facts.replaceChildren(...rows.flatMap(([k, v]) => [h('dt', {}, k), h('dd', {}, v)]));
  }
  function load(name) {
    const [text, score] = EXAMPLES[name];
    cells = readBoard(text).cells;
    input.value = score;
    draw();
  }
  input.addEventListener('input', draw);
  stage.replaceChildren(board);
  el.querySelector('.d-controls').replaceChildren(
    h('div', { class: 'd-row' }, Object.keys(EXAMPLES).map((name) => button(name, () => load(name)))),
    h('div', { class: 'd-num tb-points' }, h('label', { for: id }, 'Score'), h('span', { class: 'd-num__box' }, input)),
    status, facts, brush.el);
  load('The official picture');
}

/** data-demo="t48-binary": the tidiest board for any total is that number written in binary. */
function mountBinary(el) {
  const view = new TileBoard({ rows: 4, cols: 4, cells: new Array(16).fill(0), label: 'The tidiest board' });
  const status = statusLine();
  const digits = h('div', { class: 'tb-bits', 'aria-hidden': 'true' });
  const id = uid('d');
  const out = h('output', { class: 'd-field__value', for: id });
  const input = h('input', { type: 'range', id, min: 2, max: 4094, step: 2, value: 2046 });
  const PLACES = Array.from({ length: 11 }, (_, i) => 11 - i);
  // From the corner: along the bottom row, then along the row above it, and so on.
  const spot = (n) => 12 - 4 * Math.floor(n / 4) + (n % 4);

  function show() {
    const total = +input.value;
    const tiles = tidy(total);
    const cells = new Array(16).fill(0);
    tiles.forEach((p, n) => { cells[spot(n)] = p; });
    view.set(cells);
    digits.replaceChildren(...PLACES.map((p) => { const on = tiles.includes(p); return h('span', { class: on ? 'is-on' : '' }, h('b', {}, on ? '1' : '0'), String(2 ** p)); }));
    out.textContent = count(total);
    input.setAttribute('aria-valuetext', `${total}, ${tiles.length} tiles`);
    say(status, `${count(total)} takes at least ${plural(tiles.length, 'tile')}${tiles.length > 8 ? '. This is as tight as it gets before a big merge.' : tiles.length === 1 ? '. One tile, and the board is yours again.' : '.'}`);
  }
  const by = (d) => () => { input.value = Math.max(2, Math.min(4094, +input.value + d)); show(); };
  input.addEventListener('input', show);
  el.querySelector('.d-stage').replaceChildren(view.el);
  el.querySelector('.d-controls').replaceChildren(
    h('div', { class: 'd-field' }, h('label', { for: id, class: 'd-field__label' }, 'Total of all the tiles'), out, input),
    digits, status, h('div', { class: 'd-row' }, button('Take away a 2', by(-2)), button('Add a 2', by(2))));
  show();
}

/** data-demo="t48-curve": reads values off a line drawn by the curve shortcode. */
function mountCurve(el) {
  const svg = el.querySelector('svg');
  const points = [...el.querySelectorAll('tbody tr')].map((tr) => [...tr.children].map((c) => parseFloat(c.dataset.v)));
  const { x0, x1, y1, w, h: height } = JSON.parse(svg.dataset.scale);
  const read = el.querySelector('.b-curve__read');
  const cursor = svg.querySelector('.cursor');
  const dot = svg.querySelector('.dot');
  const rest = read.textContent;
  const at = ([x, y]) => [((x - x0) / (x1 - x0)) * w, height - (y / y1) * height];
  function show(e) {
    const box = svg.getBoundingClientRect();
    const view = svg.viewBox.baseVal;
    const x = ((e.clientX - box.left) / box.width) * view.width + view.x;
    const p = points.reduce((a, b) => (Math.abs(at(b)[0] - x) < Math.abs(at(a)[0] - x) ? b : a));
    const [cx, cy] = at(p);
    cursor.setAttribute('x1', cx);
    cursor.setAttribute('x2', cx);
    dot.setAttribute('cx', cx);
    dot.setAttribute('cy', cy);
    svg.classList.add('is-reading');
    read.textContent = el.dataset.read.replace('{x}', count(p[0])).replace('{y}', p[1].toFixed(1));
  }
  svg.addEventListener('pointermove', show);
  svg.addEventListener('pointerdown', show);
  svg.addEventListener('pointerleave', () => { svg.classList.remove('is-reading'); read.textContent = rest; });
}

startDemos({
  't48-slides': mountSlides, 't48-tiles': mountTiles, 't48-play': mountPlay, 't48-replay': mountReplay,
  't48-lab': mountLab, 't48-check': mountCheck, 't48-binary': mountBinary, 't48-curve': mountCurve,
});
