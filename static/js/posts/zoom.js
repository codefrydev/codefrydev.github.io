/** data-demo="zoom": the same eight slides stored two ways, and the depth where one of them breaks. See demos/zoom-engine.js. */
import { startDemos } from '../demos/start.js';
import { h, svg, slider, choice } from '../demos/dom.js';
import { SLIDES, step, onOneRuler, nested, drawing, pathOf, verdict } from '../demos/zoom-engine.js';
import { shareRow } from '../share.js';

/** 1.9 nm, 28 mm, 5,400 km: a length in the unit people use for it. */
function length(m) {
  const [size, unit] = [[1e3, 'km'], [1, 'm'], [1e-3, 'mm'], [1e-6, 'µm'], [1e-9, 'nm']].find(([s]) => m >= s * 0.9995) || [1e-9, 'nm'];
  return `${+(m / size).toPrecision(2)} ${unit}`;
}
function places(n) {
  if (n < 1) return 'Less than 1';
  if (n < 1e4) return `About ${Math.round(n).toLocaleString('en')}`;
  const [size, word] = [[1e15, 'million billion'], [1e12, 'trillion'], [1e9, 'billion'], [1e6, 'million'], [1e3, 'thousand']].find(([s]) => n >= s);
  return `About ${Math.round(n / size).toLocaleString('en')} ${word}`;
}

function picture(title) {
  const art = svg('g');
  const root = svg('svg', { viewBox: '-800 -450 1600 900', role: 'img' }, art);
  return {
    el: h('figure', { class: 'zm-pic' }, h('figcaption', {}, title), root),
    draw(key, move, label) {
      art.replaceChildren(...drawing(key).map((s) => svg('path', { d: pathOf(s, move), fill: s.fill || 'none', stroke: s.line, 'stroke-width': s.w })));
      root.setAttribute('aria-label', label);
    },
  };
}

function mountZoom(el) {
  const left = picture('Measured from the Earth');
  const right = picture('Measured from its own slide');
  const facts = h('dl', { class: 'zm-facts' });
  const says = h('p', { class: 'zm-says', role: 'status' });
  const depth = slider({ label: 'Slide', min: 0, max: SLIDES.length - 1, value: 6, format: (i) => SLIDES[i].name, oninput: draw });
  const bits = choice({ label: 'Numbers that hold', options: [['64', '16 digits'], ['32', '7 digits']], value: '64', onchange: draw });

  function draw() {
    const i = depth.value;
    const b = +bits.value;
    const s = SLIDES[i];
    const across = s.field / step(i, b);
    left.draw(s.key, onOneRuler(i, b), `${s.name}, with every point stored as a distance from the middle of the Earth. ${verdict(i, b)}`);
    right.draw(s.key, nested, `${s.name}, drawn correctly`);
    const fact = (k, v) => h('div', {}, h('dt', {}, k), h('dd', {}, v));
    facts.replaceChildren(fact('Width of this slide', s.wide), fact('Smallest step out here', length(step(i, b))), fact('Places across the slide', places(across)));
    says.textContent = verdict(i, b);
  }

  el.querySelector('.d-stage').replaceChildren(h('div', { class: 'zm' }, h('div', { class: 'zm-pair' }, left.el, right.el), says));
  el.querySelector('.d-controls').replaceChildren(h('div', { class: 'zm' }, depth.el, h('p', { class: 'zm-ends', 'aria-hidden': 'true' }, h('span', {}, 'Earth'), h('span', {}, 'Atom')), bits.el, facts,
    shareRow('Zoom from the Earth to an atom and a computer runs out of numbers one slide early. See it happen:', 'zoom')));
  draw();
}

startDemos({ zoom: mountZoom });
