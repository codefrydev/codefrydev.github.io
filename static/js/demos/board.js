import { Match, createBoard, cloneBoard, placeOrb, resolveWave, onlyOneOwnerLeft, isLegal, isPrimed, countOrbs, chooseMove } from './chain-reaction-engine.js';
import { h, wait, reduced, choice } from './dom.js';

const NAMES = ['Orange', 'Blue', 'Green', 'Violet'];
const LETTERS = 'obgv';
const FLIGHT_MS = 230;

/** "o1 b2 . ." rows split by "/" → board */
export function readPosition(text) {
  const rows = text.trim().split('/').map((r) => r.trim().split(/\s+/));
  const b = createBoard(rows.length, rows[0].length);
  rows.flat().forEach((t, i) => {
    if (t === '.') return;
    b.owner[i] = LETTERS.indexOf(t[0]);
    b.orbs[i] = +t.slice(1);
  });
  return b;
}

const orbs = (n) => (n > 0 ? h('span', { class: 'cr-orbs', 'data-n': Math.min(n, 4) }, Array.from({ length: Math.min(n, 4) }, () => h('i'))) : null);

/** Draws a board and plays turns on it with the explosions animated. */
export class BoardView {
  constructor(board, { onpick, marks = [], label = 'Chain Reaction board' }) {
    this.board = board;
    this.marks = marks;
    this.onpick = onpick;
    this.busy = false;
    const { rows, cols, size } = board.l;
    this.el = h('div', { class: 'cr-board', role: 'grid', 'aria-label': label, style: `--cols:${cols};--rows:${rows}` });
    this.cells = [];
    for (let r = 0; r < rows; r++) {
      const row = h('div', { role: 'row', class: 'cr-row' });
      for (let c = 0; c < cols; c++) {
        const i = r * cols + c;
        const cell = h('button', { type: 'button', role: 'gridcell', class: 'cr-cell', tabindex: i === 0 ? 0 : -1, onclick: () => this.pick(i) });
        this.cells.push(cell);
        row.append(cell);
      }
      this.el.append(row);
    }
    this.el.addEventListener('keydown', (e) => {
      const i = this.cells.indexOf(document.activeElement);
      const move = { ArrowUp: -cols, ArrowDown: cols, ArrowLeft: -1, ArrowRight: 1 }[e.key];
      if (i < 0 || !move) return;
      if ((e.key === 'ArrowLeft' && i % cols === 0) || (e.key === 'ArrowRight' && i % cols === cols - 1)) return;
      const j = i + move;
      if (j < 0 || j >= size) return;
      e.preventDefault();
      this.focus(j);
    });
    this.draw();
  }

  focus(i) {
    this.cells.forEach((c, k) => { c.tabIndex = k === i ? 0 : -1; });
    this.cells[i].focus();
  }

  pick(i) {
    if (!this.busy && this.onpick) this.onpick(i);
  }

  draw(turn) {
    const { cols } = this.board.l;
    this.cells.forEach((cell, i) => {
      const n = this.board.orbs[i];
      const who = this.board.owner[i];
      cell.className = 'cr-cell' + (n ? ` is-${LETTERS[who]}` : '') + (isPrimed(this.board, i) ? ' is-primed' : '') + (this.marks.includes(i) ? ' is-marked' : '');
      cell.replaceChildren(...[orbs(n)].filter(Boolean));
      const place = `Row ${Math.floor(i / cols) + 1}, column ${(i % cols) + 1}`;
      cell.setAttribute('aria-label', n ? `${place}: ${NAMES[who]}, ${n} ${n === 1 ? 'orb' : 'orbs'}${isPrimed(this.board, i) ? ', one short of exploding' : ''}` : `${place}: empty`);
      cell.setAttribute('aria-disabled', turn === undefined || isLegal(this.board, i, turn) ? 'false' : 'true');
    });
  }

  /** Shows one wave: discs fly from every exploding cell to its neighbours. */
  async explode(wave, player) {
    const { capacity, neighbors } = this.board.l;
    const bursting = wave.filter((i) => this.board.orbs[i] > capacity[i]);
    if (reduced()) { await wait(140); return; }
    const box = this.el.getBoundingClientRect();
    const centre = (i) => {
      const r = this.cells[i].getBoundingClientRect();
      return [r.left + r.width / 2 - box.left, r.top + r.height / 2 - box.top];
    };
    const flying = [];
    for (const from of bursting) {
      this.cells[from].classList.add('is-bursting');
      const [x, y] = centre(from);
      for (const to of neighbors[from]) {
        const [tx, ty] = centre(to);
        const disc = h('i', { class: `cr-flyer is-${LETTERS[player]}`, 'aria-hidden': 'true', style: `left:${x}px;top:${y}px` });
        this.el.append(disc);
        flying.push(disc.animate([{ transform: 'translate(-50%,-50%)' }, { transform: `translate(calc(-50% + ${tx - x}px), calc(-50% + ${ty - y}px))` }], { duration: FLIGHT_MS, easing: 'cubic-bezier(.3,.1,.4,1)' }).finished.catch(() => {}).then(() => disc.remove()));
      }
    }
    await Promise.all(flying);
  }

  /** Plays a cell for a player on a bare board. Returns how many waves followed. */
  async play(cell, player) {
    this.busy = true;
    const contested = !onlyOneOwnerLeft(this.board);
    let waves = 0;
    let wave = placeOrb(this.board, cell, player);
    this.draw();
    while (wave.length && waves < 60) {
      await this.explode(wave, player);
      wave = resolveWave(this.board, wave, player);
      waves++;
      this.draw();
      if (contested && onlyOneOwnerLeft(this.board)) break;
      await wait(reduced() ? 0 : 70);
    }
    this.busy = false;
    return waves;
  }
}

const plural = (n, one, many) => `${n} ${n === 1 ? one : many || one + 's'}`;

/** data-demo="board": try a move, or solve a puzzle, on a fixed position. */
export function mountBoard(el) {
  const start = readPosition(el.dataset.position);
  const cols = start.l.cols;
  const player = LETTERS.indexOf(el.dataset.turn || 'o');
  const toIndex = (s) => { const [r, c] = s.split(',').map(Number); return (r - 1) * cols + (c - 1); };
  const list = (s) => (s ? s.split(' ').map(toIndex) : []);
  const tap = list(el.dataset.tap);
  const answer = list(el.dataset.answer);
  const reply = list(el.dataset.reply)[0];
  const stage = el.querySelector('.d-stage');
  const status = h('p', { class: 'd-status', role: 'status' });
  const again = h('button', { type: 'button', class: 'd-btn', hidden: true, onclick: reset }, 'Reset');
  let view;

  const prompt = el.dataset.prompt || (tap.length ? 'Tap the marked cell.' : `${NAMES[player]} to move.`);

  function say(text, tone) {
    status.textContent = text;
    status.dataset.tone = tone || '';
  }

  function reset() {
    view = new BoardView(cloneBoard(start), { onpick: pick, marks: tap, label: `Chain Reaction board, ${NAMES[player]} to move` });
    view.draw(player);
    stage.replaceChildren(view.el);
    again.hidden = true;
    say(prompt);
  }

  async function pick(cell) {
    if (!again.hidden) return;
    if (!isLegal(view.board, cell, player)) { say(`That cell belongs to ${NAMES[view.board.owner[cell]].toLowerCase()}. You can only use empty cells or your own.`, 'bad'); return; }
    if (tap.length && !tap.includes(cell)) { say('Try the marked cell first.'); return; }
    const foe = countOrbs(view.board, 1 - player);
    view.marks = [];
    const other = NAMES[1 - player].toLowerCase();
    const waves = await view.play(cell, player);
    if (reply !== undefined) {
      say(`Now ${other} replies…`);
      await wait(reduced() ? 300 : 900);
      const mine = countOrbs(view.board, player);
      const back = await view.play(reply, 1 - player);
      const kept = countOrbs(view.board, player);
      again.hidden = false;
      say(`${NAMES[1 - player]}: ${plural(back, 'wave')}. ${kept ? `You went from ${mine} orbs to ${kept}.` : 'You are off the board.'} ${el.dataset.after || ''}`, 'bad');
      again.focus({ preventScroll: true });
      return;
    }
    const left = countOrbs(view.board, 1 - player);
    again.hidden = false;
    const result = left === 0 && foe > 0
      ? `${plural(waves, 'wave')}, and ${other} is off the board.`
      : waves ? `${plural(waves, 'wave')}. ${foe - left > 0 ? `Captured ${plural(foe - left, 'orb')} from ${other}.` : 'Nothing captured.'}` : 'No explosion this turn.';
    if (answer.length) {
      const good = answer.includes(cell);
      say(`${good ? el.dataset.right || 'That’s it.' : el.dataset.wrong || 'Not the best move.'} ${result}`, good ? 'good' : 'bad');
    } else {
      say(el.dataset.after ? `${result} ${el.dataset.after}` : result, 'good');
    }
    again.focus({ preventScroll: true });
  }

  el.querySelector('.d-controls').replaceChildren(status, again);
  reset();
}

/** data-demo="versus": a whole game against the bot. */
export function mountVersus(el) {
  const stage = el.querySelector('.d-stage');
  const controls = el.querySelector('.d-controls');
  const status = h('p', { class: 'd-status', role: 'status' });
  const meter = h('div', { class: 'cr-share', 'aria-hidden': 'true' }, h('i'), h('i'));
  const level = choice({ label: 'Bot', options: [['easy', 'Rookie'], ['medium', 'Tactical'], ['hard', 'Master']], value: 'medium', onchange: start });
  const size = choice({ label: 'Board', options: [['6x4', '6×4'], ['9x6', '9×6']], value: el.dataset.size || '6x4', onchange: start });
  let match;
  let view;
  let run = 0;

  function share() {
    const you = countOrbs(match.board, 0);
    const bot = countOrbs(match.board, 1);
    const total = you + bot;
    meter.children[0].style.flexGrow = total ? you / total : 0.5;
    meter.children[1].style.flexGrow = total ? bot / total : 0.5;
    return `You ${you}, bot ${bot}.`;
  }

  async function turn(cell) {
    const mine = run;
    view.busy = true;
    let wave = match.begin(cell);
    const player = match.current;
    view.draw();
    let waves = 0;
    while (wave.length) {
      await view.explode(wave, player);
      if (mine !== run) return false;
      wave = match.step(wave);
      waves++;
      view.draw();
      await wait(reduced() ? 0 : 60);
    }
    if (mine !== run) return false;
    match.end();
    view.busy = false;
    status.textContent = `${player === 0 ? 'You' : 'Bot'}: ${waves ? plural(waves, 'wave') : 'one orb'}. ${share()}`;
    return true;
  }

  async function pick(cell) {
    if (match.isOver || match.current !== 0 || !isLegal(match.board, cell, 0)) return;
    if (!(await turn(cell)) || over()) return;
    const mine = run;
    view.busy = true;
    await wait(reduced() ? 60 : 320);
    if (mine !== run) return;
    if (!(await turn(chooseMove(match.board, 1, level.value)))) return;
    if (over()) return;
    view.draw(0);
  }

  function over() {
    if (!match.isOver) return false;
    const won = match.live[0] === 0;
    status.textContent = won ? `You win after ${match.moves} turns. ${level.value === 'hard' ? 'That was the hardest bot.' : 'Try a stronger bot?'}` : `The bot wins after ${match.moves} turns. Go again?`;
    status.dataset.tone = won ? 'good' : 'bad';
    view.onpick = null;
    return true;
  }

  function start() {
    run++;
    const [r, c] = size.value.split('x').map(Number);
    match = new Match(r, c, 2);
    view = new BoardView(match.board, { onpick: pick, label: 'Chain Reaction, you are orange' });
    stage.replaceChildren(view.el);
    status.dataset.tone = '';
    status.textContent = 'You are orange and move first. Pick any cell.';
    share();
  }

  controls.replaceChildren(level.el, size.el, meter, status, h('button', { type: 'button', class: 'd-btn', onclick: start }, 'New game'));
  start();
}

/** data-demo="replay": scrub through a recorded game with the orb share plotted beside it. */
export function mountReplay(el) {
  const [rows, cols] = el.dataset.size.split('x').map(Number);
  const moves = el.dataset.moves.trim().split(/\s+/).map(Number);
  const m = new Match(rows, cols, 2);
  const frames = [{ board: cloneBoard(m.board), share: 0.5 }];
  for (const cell of moves) {
    m.play(cell);
    const a = countOrbs(m.board, 0);
    const b = countOrbs(m.board, 1);
    frames.push({ board: cloneBoard(m.board), share: a / (a + b), cell });
  }
  const last = frames.length - 1;
  const stage = el.querySelector('.d-stage');
  const view = new BoardView(cloneBoard(frames[0].board), { label: 'Recorded game' });
  view.el.classList.add('is-readonly');
  view.cells.forEach((c) => { c.tabIndex = -1; });
  stage.replaceChildren(view.el);

  const W = 320;
  const H = 120;
  const x = (i) => (i / last) * W;
  const y = (s) => H - s * H;
  const path = frames.map((f, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(f.share).toFixed(1)}`).join('');
  const chart = h('div', { class: 'cr-trace' });
  chart.innerHTML = `<svg viewBox="-34 -8 ${W + 44} ${H + 30}" role="img" aria-label="Orange’s share of the orbs, turn by turn">
    <line x1="0" x2="${W}" y1="0" y2="0" class="grid"/><line x1="0" x2="${W}" y1="${H}" y2="${H}" class="grid"/>
    <line x1="0" x2="${W}" y1="${H / 2}" y2="${H / 2}" class="ref"/>
    <text x="-6" y="4" text-anchor="end">100%</text><text x="-6" y="${H / 2 + 4}" text-anchor="end">50%</text><text x="-6" y="${H + 4}" text-anchor="end">0%</text>
    <text x="0" y="${H + 18}">Turn 1</text><text x="${W}" y="${H + 18}" text-anchor="end">Turn ${last}</text>
    <path d="${path}" class="line"/><line class="cursor" y1="0" y2="${H}"/><circle r="4.5" class="dot"/></svg>`;
  const cursor = chart.querySelector('.cursor');
  const dot = chart.querySelector('.dot');
  const status = h('p', { class: 'd-status', role: 'status' });
  const range = h('input', { type: 'range', min: 0, max: last, value: 0, 'aria-label': 'Turn', class: 'cr-scrub' });
  const button = h('button', { type: 'button', class: 'd-btn' }, 'Play');
  let timer = 0;

  function show(i) {
    const f = frames[i];
    view.board = f.board;
    view.marks = f.cell === undefined ? [] : [f.cell];
    view.draw();
    cursor.setAttribute('x1', x(i));
    cursor.setAttribute('x2', x(i));
    dot.setAttribute('cx', x(i));
    dot.setAttribute('cy', y(f.share));
    status.textContent = i === 0 ? 'Empty board. Orange moves first.' : `Turn ${i}: orange holds ${Math.round(f.share * 100)}% of the orbs.${i === last ? ` ${f.share > 0.5 ? 'Orange' : 'Blue'} wins.` : ''}`;
  }
  function stop() { clearInterval(timer); timer = 0; button.textContent = +range.value >= last ? 'Play again' : 'Play'; }
  button.addEventListener('click', () => {
    if (timer) { stop(); return; }
    if (+range.value >= last) range.value = 0;
    button.textContent = 'Pause';
    timer = setInterval(() => {
      range.value = +range.value + 1;
      show(+range.value);
      if (+range.value >= last) stop();
    }, 330);
  });
  range.addEventListener('input', () => { if (timer) stop(); show(+range.value); });
  chart.addEventListener('pointermove', (e) => {
    if (timer) return;
    const box = chart.querySelector('svg').getBoundingClientRect();
    const unit = box.width / (W + 44);
    const i = Math.round((((e.clientX - box.left) / unit - 34) / W) * last);
    if (i >= 0 && i <= last) { range.value = i; show(i); }
  });
  el.querySelector('.d-controls').replaceChildren(chart, h('div', { class: 'd-row' }, button, range), status);
  show(+(el.dataset.start || 0));
  range.value = el.dataset.start || 0;
}
