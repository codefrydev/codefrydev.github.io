import { layout } from './chain-reaction-engine.js';
import { h, count } from './dom.js';

const ROWS = 14;
const COLS = 22;

/** data-demo="sandpile": drop orbs at random until one cascade never stops. */
export function mountSandpile(el) {
  const l = layout(ROWS, COLS);
  const full = l.capacity.reduce((a, b) => a + b, 0);
  const canvas = h('canvas', { class: 'sp-canvas', role: 'img', 'aria-label': 'Grid of cells shaded by how many orbs each holds' });
  const ctx = canvas.getContext('2d');
  const status = h('p', { class: 'd-status', role: 'status' });
  const fill = h('div', { class: 'sp-meter' }, h('i'), h('b', { style: 'left:73%' }));
  let orbs;
  let dropped;
  let done;
  let biggest;
  let flash;
  let timer = 0;

  function draw() {
    const css = getComputedStyle(el);
    const size = 24;
    canvas.width = COLS * size;
    canvas.height = ROWS * size;
    const shades = [1, 2, 3, 4].map((i) => css.getPropertyValue(`--d-step-${i}`).trim());
    for (let i = 0; i < l.size; i++) {
      const load = orbs[i] / l.capacity[i];
      ctx.fillStyle = flash.has(i) ? css.getPropertyValue('--d-hot').trim() : shades[orbs[i] === 0 ? 0 : load < 0.5 ? 1 : load < 1 ? 2 : 3];
      ctx.fillRect((i % COLS) * size + 1, Math.floor(i / COLS) * size + 1, size - 2, size - 2);
    }
    fill.firstChild.style.width = `${Math.min(100, (dropped / full) * 100)}%`;
  }

  function drop() {
    const at = Math.floor(Math.random() * l.size);
    orbs[at]++;
    dropped++;
    const fired = new Set();
    const queue = [at];
    while (queue.length) {
      const i = queue.pop();
      if (orbs[i] <= l.capacity[i]) continue;
      orbs[i] -= l.capacity[i] + 1;
      fired.add(i);
      if (fired.size === l.size) { done = true; break; }
      for (const n of l.neighbors[i]) { orbs[n]++; if (orbs[n] > l.capacity[n]) queue.push(n); }
      if (orbs[i] > l.capacity[i]) queue.push(i);
    }
    biggest = Math.max(biggest, fired.size);
    return fired;
  }

  function add(n) {
    flash = new Set();
    for (let i = 0; i < n && !done; i++) drop().forEach((c) => flash.add(c));
    draw();
    const pct = Math.round((dropped / full) * 100);
    status.textContent = done
      ? `Orb ${count(dropped)}: every cell fired, so this cascade never stops. The board was ${pct}% full.`
      : `${count(dropped)} orbs, ${pct}% of what the board can hold. Biggest cascade so far: ${count(biggest)} ${biggest === 1 ? 'cell' : 'cells'}.`;
    status.dataset.tone = done ? 'good' : '';
    if (done) stop();
  }

  function stop() { clearInterval(timer); timer = 0; auto.textContent = done ? 'Start over' : 'Keep dropping'; }
  const auto = h('button', { type: 'button', class: 'd-btn d-btn--main', onclick: () => {
    if (done) { reset(); return; }
    if (timer) { stop(); return; }
    auto.textContent = 'Pause';
    timer = setInterval(() => add(3), 60);
  } });
  const one = h('button', { type: 'button', class: 'd-btn', onclick: () => { if (!done) add(1); } }, 'Add 1');
  const lots = h('button', { type: 'button', class: 'd-btn', onclick: () => { if (!done) add(50); } }, 'Add 50');

  function reset() {
    orbs = new Int32Array(l.size);
    dropped = 0;
    done = false;
    biggest = 0;
    flash = new Set();
    stop();
    draw();
    status.dataset.tone = '';
    status.textContent = `An empty ${ROWS} × ${COLS} board. It can hold ${count(full)} orbs without anything exploding.`;
  }

  el.querySelector('.d-stage').replaceChildren(canvas, fill, h('p', { class: 'sp-key' }, 'The mark on the bar is 73% full.'));
  el.querySelector('.d-controls').replaceChildren(h('div', { class: 'd-row' }, auto, one, lots), status);
  new MutationObserver(draw).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  reset();
}
