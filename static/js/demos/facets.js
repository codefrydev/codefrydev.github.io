import { h, svg, slider, choice, count } from './dom.js';

/** Fewest equal segments whose chord error stays within the linear and angular limits. */
export function segments(radius, linear, angularDeg) {
  const byLinear = linear >= radius ? 3 : Math.PI / Math.acos(1 - linear / radius);
  return Math.max(3, Math.ceil(byLinear - 1e-9), Math.ceil(360 / angularDeg - 1e-9));
}
export const chordError = (radius, n) => radius * (1 - Math.cos(Math.PI / n));

// Linear tolerance as a fraction of the part's average size, and angle in degrees.
// On a real 50 mm cylinder the engine meshed to half the tolerance asked for (61, 137 and
// 273 sides at Standard, Fine and Ultra), so the demo halves it too.
const PRESETS = { draft: [0.01, 31.5], standard: [0.001, 17.2], fine: [0.0002, 8.6], ultra: [0.00005, 4.6] };

/** data-demo="facets": what a tolerance does to a round part. */
export function mountFacets(el) {
  const R = 120;
  const poly = svg('polygon', { class: 'fx-poly' });
  const circle = svg('circle', { r: R, class: 'fx-circle' });
  const picture = svg('svg', { viewBox: '-140 -140 280 280', role: 'img', class: 'fx-svg' }, circle, poly);
  const facts = h('dl', { class: 'd-facts' });
  const size = slider({ label: 'Hole or shaft diameter', min: 2, max: 200, value: 50, format: (v) => `${v} mm`, oninput: draw });
  const preset = choice({ label: 'Quality', options: [['draft', 'Draft'], ['standard', 'Standard'], ['fine', 'Fine'], ['ultra', 'Ultra']], value: 'draft', onchange: draw });

  function draw() {
    const r = size.value / 2;
    const [ratio, angle] = PRESETS[preset.value];
    const tolerance = (ratio * 100) / 2;
    const n = segments(r, tolerance, angle);
    const err = chordError(r, n);
    poly.setAttribute('points', Array.from({ length: n }, (_, i) => {
      const a = (i / n) * 2 * Math.PI - Math.PI / 2;
      return `${(R * Math.cos(a)).toFixed(2)},${(R * Math.sin(a)).toFixed(2)}`;
    }).join(' '));
    picture.setAttribute('aria-label', `A circle drawn with ${n} straight sides`);
    const rule = Math.ceil(360 / angle - 1e-9) >= n ? 'the angle limit' : 'the distance limit';
    const tris = 4 * n - 4;
    facts.replaceChildren(...[
      ['Straight sides', String(n)],
      ['Decided by', rule],
      ['Widest gap from the true circle', `${err < 0.01 ? err.toFixed(4) : err.toFixed(3)} mm`],
      ['Triangles in a plain cylinder', count(tris)],
      ['Binary STL size', tris * 50 + 84 < 10000 ? `${count(tris * 50 + 84)} bytes` : `${((tris * 50 + 84) / 1024).toFixed(1)} KB`],
    ].flatMap(([k, v]) => [h('dt', {}, k), h('dd', {}, v)]));
  }

  el.querySelector('.d-stage').replaceChildren(h('div', { class: 'fx' }, picture, facts));
  el.querySelector('.d-controls').replaceChildren(preset.el, size.el);
  draw();
}
