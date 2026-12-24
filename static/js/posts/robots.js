/** data-demo="robots": the walkers and rollers from the top 10, side by side, and what each could lift. */
import data from '../../../data/robots.json';
import { startDemos } from '../demos/start.js';
import { h, svg, slider, choice } from '../demos/dom.js';
import { SHAPES } from '../demos/robot-shapes.js';

const INK = { body: 'var(--rb-body)', dark: 'var(--rb-dark)', light: 'var(--rb-light)', skin: 'var(--rb-skin)', glow: 'var(--rb-glow)', yellow: 'var(--rb-yellow)', you: 'var(--d-orange)' };
const THINGS = [[1, 'a full water bottle'], [4, 'a house cat'], [7, 'a cabin bag'], [12, 'a crate of water bottles'], [16, 'a full 15-litre bucket'], [21, 'a 20-litre water can'], [23, 'a suitcase at the airline limit'], [25, 'a large sack of rice'], [30, 'a full kitchen gas cylinder'], [32, 'a ten-year-old child'], [50, 'a bag of cement'], [70, 'a washing machine']];
const GAP = 26;
const FLOOR = 238;
const list = (names) => (names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names.at(-1)}` : names[0] || '');

function mountRobots(el) {
  let x = 30;
  const items = data.robots.map((r) => {
    const mid = x + r.wide / 2;
    x += r.wide + GAP;
    const art = svg('g', { transform: `translate(${mid} ${FLOOR})` });
    art.innerHTML = SHAPES[r.key](INK);
    const limit = svg('text', { class: 'rb-limit', x: mid, y: FLOOR + 47 });
    return { r, limit, el: svg('g', { class: 'rb-one' }, art, svg('text', { class: 'rb-name', x: mid, y: FLOOR + 25 }, r.name), limit) };
  });
  const wide = x - GAP + 30;
  const rule = [0, 100, 200].map((cm) => svg('g', { class: 'rb-rule' }, svg('line', { x1: 0, x2: wide, y1: FLOOR - cm, y2: FLOOR - cm }), cm ? svg('text', { x: 4, y: FLOOR - cm - 5 }, `${cm / 100} m`) : ''));
  const art = svg('svg', { viewBox: `0 0 ${wide} ${FLOOR + 58}`, role: 'img', 'aria-label': 'Nine robots and a person drawn to the same scale' }, rule, items.map((i) => i.el));

  const load = slider({ label: 'It weighs', min: 1, max: 75, value: 23, format: (v) => `${v} kg`, oninput: draw });
  const mode = choice({ label: 'The job', options: [['once', 'Lift it once'], ['steady', 'Keep doing it']], value: 'once', onchange: draw });
  const thing = h('p', { class: 'rb-thing' });
  const out = h('p', { class: 'd-note', role: 'status' });

  function draw() {
    const kg = load.value;
    const near = THINGS.filter(([w]) => w <= kg).at(-1);
    thing.textContent = `${near[0] === kg ? 'That’s' : 'A bit more than'} ${near[1]}.`;
    const known = items.filter((i) => i.r.once);
    const can = known.filter((i) => i.r[mode.value] >= kg);
    items.forEach((i) => {
      const max = i.r[mode.value];
      i.el.classList.toggle('is-out', !can.includes(i));
      i.el.classList.toggle('is-in', can.includes(i));
      i.limit.textContent = max ? `${max} kg` : '';
    });
    const names = can.sort((a, b) => b.r[mode.value] - a.r[mode.value]).map((i) => i.r.name);
    out.replaceChildren(h('b', {}, can.length ? `${list(names)} ${names.length > 1 ? 'say' : 'says'} yes.` : 'None of them can.'),
      can.length === known.length ? ' That’s every robot here with a published limit.' : can.length ? ` The other ${['', 'one', 'two', 'three', 'four', 'five'][known.length - can.length]} with a published limit would have to leave it.` : ' You’ll have to ask a friend.');
  }

  el.querySelector('.d-stage').replaceChildren(h('div', { class: 'rb-scroll', tabindex: '0', role: 'region', 'aria-label': 'Robots drawn to scale, scrolls sideways on small screens' }, art));
  el.querySelector('.d-controls').replaceChildren(load.el, thing, mode.el, out,
    h('p', { class: 'rb-small' }, 'Makers’ own limits. Spot carries its load on its back, and G1’s limit is for each arm. Tesla hasn’t published one for the Optimus it’s building now. Perseverance and Ameca don’t carry things.'));
  draw();
}

startDemos({ robots: mountRobots });
