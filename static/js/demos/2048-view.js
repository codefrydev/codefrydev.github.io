/** Draws a 2048 board and slides its tiles. Same markup as layouts/partials/blog/tile-board.html. */
import { h, reduced, wait } from './dom.js';
import { KEYS, slide, valueOf } from './2048-engine.js';

const SLIDE_MS = 120;
const WORD = { left: 'Left', up: 'Up', down: 'Down', right: 'Right' };
const ARROW = { left: '←', up: '↑', down: '↓', right: '→' };
const FROM_KEYBOARD = { ArrowLeft: 'left', ArrowUp: 'up', ArrowDown: 'down', ArrowRight: 'right' };

const inWords = (cells, cols) => {
  const rows = [];
  for (let i = 0; i < cells.length; i += cols) rows.push(`Row ${i / cols + 1}: ${cells.slice(i, i + cols).map((p) => valueOf(p) || 'empty').join(', ')}.`);
  return rows.join(' ');
};

export class TileBoard {
  constructor({ rows, cols, cells, label = '2048 board' }) {
    this.rows = rows;
    this.cols = cols;
    this.busy = false;
    this.layer = h('div', { class: 'tb-tiles', 'aria-hidden': 'true' });
    this.words = h('p', { class: 'b-sr' });
    this.el = h('div', { class: 'tb', style: `--rows:${rows};--cols:${cols}`, role: 'group', 'aria-label': label },
      Array.from({ length: rows * cols }, () => h('i', { class: 'tb-slot' })), this.layer, this.words);
    this.set(cells);
  }

  place(i) { return `--r:${Math.floor(i / this.cols)};--c:${i % this.cols}`; }

  set(cells) {
    this.cells = [...cells];
    this.tiles = this.cells.map((p, i) => (p ? h('b', { class: 'tb-tile', 'data-p': p, style: this.place(i) }, String(valueOf(p))) : null));
    this.layer.replaceChildren(...this.tiles.filter(Boolean));
    this.words.textContent = inWords(this.cells, this.cols);
  }

  /** Slides the tiles, then lets `deal` add one: it gets the board and returns { at, power } or null. */
  async press(key, deal) {
    const result = slide(this.cells, this.rows, this.cols, key);
    if (!result.moved) return result;
    this.busy = true;
    const next = new Array(this.cells.length).fill(null);
    const joined = [];
    for (const { from, to, merged } of result.steps) {
      const tile = this.tiles[from];
      tile.style.cssText = this.place(to);
      if (merged) joined.push([tile, to]); else next[to] = tile;
    }
    const still = reduced();
    if (!still) await wait(SLIDE_MS);
    for (const [tile, to] of joined) {
      tile.remove();
      next[to].dataset.p = result.cells[to];
      next[to].textContent = valueOf(result.cells[to]);
      if (!still) next[to].animate([{ scale: 1 }, { scale: 1.12 }, { scale: 1 }], { duration: 170, easing: 'ease-out' });
    }
    this.cells = result.cells;
    this.tiles = next;
    const born = deal ? deal(this.cells) : null;
    if (born) {
      this.cells[born.at] = born.power;
      const tile = h('b', { class: 'tb-tile', 'data-p': born.power, style: this.place(born.at) }, String(valueOf(born.power)));
      this.tiles[born.at] = tile;
      this.layer.append(tile);
      if (!still) tile.animate([{ scale: 0.4, opacity: 0 }, { scale: 1, opacity: 1 }], { duration: 170, easing: 'ease-out' });
    }
    this.words.textContent = inWords(this.cells, this.cols);
    this.busy = false;
    return { ...result, born };
  }
}

/** Four buttons for the four keys. */
export function keypad(onkey) {
  const buttons = Object.fromEntries(KEYS.map((key) => [key, h('button', { type: 'button', class: 'tb-key', onclick: () => onkey(key) }, h('span', { 'aria-hidden': 'true' }, ARROW[key]), WORD[key])]));
  return {
    el: h('div', { class: 'tb-keys', role: 'group', 'aria-label': 'Slide the tiles' }, Object.values(buttons)),
    allow(keys) { for (const key of KEYS) buttons[key].disabled = !keys.includes(key); },
    mark(key) { for (const k of KEYS) buttons[k].classList.toggle('is-hint', k === key); },
  };
}

/**
 * Arrow keys while the demo has focus, and swipes on the board. The board only takes over up and down swipes
 * once it is in use, so it never traps a reader who is scrolling past on a phone.
 */
export function listen(figure, board, onkey) {
  board.tabIndex = 0;
  figure.addEventListener('keydown', (e) => {
    const key = FROM_KEYBOARD[e.key];
    if (!key || e.target.matches('input')) return;
    e.preventDefault();
    onkey(key);
  });
  let from = null;
  board.addEventListener('pointerdown', (e) => { from = [e.clientX, e.clientY]; });
  board.addEventListener('pointerup', (e) => {
    if (!from) return;
    const dx = e.clientX - from[0];
    const dy = e.clientY - from[1];
    from = null;
    board.classList.add('is-live');
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
    onkey(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'));
  });
  board.addEventListener('pointercancel', () => { from = null; });
  document.addEventListener('pointerdown', (e) => { if (!figure.contains(e.target)) board.classList.remove('is-live'); });
}
