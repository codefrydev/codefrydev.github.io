import { h, slider, numberBox, choice, money, count } from './dom.js';

const inch = (mm) => mm / 25.4;
const lines = (rows) => h('dl', { class: 'd-facts' }, rows.flatMap(([k, v, strong]) => [h('dt', {}, k), h('dd', { class: strong ? 'is-total' : null }, v)]));

/** Bricks for one straight wall. Sizes in inches, wall in feet. */
export function bricksFor({ length, height, openings, leaves, brick, joint, waste }) {
  const area = Math.max(0, length * height - openings) * 144;
  const face = (brick[0] + inch(joint)) * (brick[1] + inch(joint));
  const laid = (area / face) * leaves;
  return { laid, order: laid * (1 + waste / 100), simple: ((length * height * 144) / (brick[0] * brick[1])) * leaves };
}

export function mountBricks(el) {
  const sizes = { local: [10, 3], nine: [9, 3], modular: [inch(190), inch(90)] };
  const length = numberBox({ label: 'Wall length', value: 10, suffix: 'ft', oninput: draw });
  const height = numberBox({ label: 'Wall height', value: 10, suffix: 'ft', oninput: draw });
  const openings = numberBox({ label: 'Doors and windows', value: 0, suffix: 'sq ft', oninput: draw });
  const brick = choice({ label: 'Brick', options: [['local', '10 × 5 × 3 in'], ['nine', '9 × 4½ × 3 in'], ['modular', '190 × 90 × 90 mm']], value: 'local', onchange: draw });
  const leaves = choice({ label: 'Wall', options: [['1', 'Single brick thick'], ['2', 'Double']], value: '1', onchange: draw });
  const joint = slider({ label: 'Mortar joint', min: 0, max: 15, value: 10, format: (v) => `${v} mm`, oninput: draw });
  const waste = slider({ label: 'Allowance for breakage', min: 0, max: 15, value: 5, format: (v) => `${v}%`, oninput: draw });
  const out = h('div', { 'aria-live': 'polite' });

  function draw() {
    const r = bricksFor({ length: length.value, height: height.value, openings: openings.value, leaves: +leaves.value, brick: sizes[brick.value], joint: joint.value, waste: waste.value });
    out.replaceChildren(lines([
      ['Bricks in the wall', count(r.laid)],
      ['Order this many', count(Math.ceil(r.order)), true],
      ['The app’s quick formula says', count(r.simple)],
    ]));
  }
  el.querySelector('.d-stage').replaceChildren(h('div', { class: 'd-form' }, length.el, height.el, openings.el), brick.el, leaves.el, joint.el, waste.el);
  el.querySelector('.d-controls').replaceChildren(out);
  draw();
}

/** Piece-rate pay for a kiln, or day wages for a building site. */
export function mountWages(el) {
  const kiln = el.dataset.mode === 'kiln';
  const box = (label, value, suffix, step) => numberBox({ label, value, suffix, step, oninput: draw });
  const f = kiln
    ? { a: box('Bricks moulded', 1500, 'bricks', 50), b: box('Bricks carried', 500, 'bricks', 50), ra: box('Pathera rate', 700, '₹ / 1,000', 10), rb: box('Reja rate', 120, '₹ / 1,000', 10), adv: box('Advance taken', 100, '₹', 50) }
    : { rate: box('Daily rate', 500, '₹', 50), a: box('Full days', 5, 'days'), b: box('Half days', 1, 'days'), adv: box('Advance taken', 250, '₹', 50) };
  const out = h('div', { 'aria-live': 'polite' });

  function draw() {
    const rows = kiln
      ? [[`Moulding: ${count(f.a.value)} × ₹${count(f.ra.value)} ÷ 1,000`, (f.a.value * f.ra.value) / 1000], [`Carrying: ${count(f.b.value)} × ₹${count(f.rb.value)} ÷ 1,000`, (f.b.value * f.rb.value) / 1000]]
      : [[`Full days: ${f.a.value} × ₹${count(f.rate.value)}`, f.a.value * f.rate.value], [`Half days: ${f.b.value} × ₹${count(f.rate.value)} ÷ 2`, (f.b.value * f.rate.value) / 2]];
    const gross = rows[0][1] + rows[1][1];
    const net = gross - f.adv.value;
    out.replaceChildren(lines([
      ...rows.map(([k, v]) => [k, money(v)]),
      ['Less advance', `− ${money(f.adv.value)}`],
      net >= 0 ? ['To pay', money(net), true] : ['Nothing to pay. Advance still owed', money(-net), true],
    ]));
  }
  el.querySelector('.d-stage').replaceChildren(h('div', { class: 'd-form' }, Object.values(f).map((x) => x.el)));
  el.querySelector('.d-controls').replaceChildren(out);
  draw();
}

/** Running cost of a vehicle, per kilometre. */
export function mountCostKm(el) {
  const box = (label, value, suffix, step) => numberBox({ label, value, suffix, step, oninput: draw });
  const f = {
    km: box('Distance', 3000, 'km / month', 100), mileage: box('Mileage', 14, 'km / litre', 0.5), fuel: box('Fuel price', 95, '₹ / litre', 0.5),
    service: box('Each service', 6000, '₹', 500), every: box('Service interval', 10000, 'km', 1000), tyres: box('Set of tyres', 24000, '₹', 1000), life: box('Tyre life', 45000, 'km', 1000),
    fixed: box('Insurance, tax, permit', 60000, '₹ / year', 1000), driver: box('Driver', 18000, '₹ / month', 500), loan: box('Loan or resale loss', 14000, '₹ / month', 500),
  };
  const out = h('div', { 'aria-live': 'polite' });

  function draw() {
    const km = Math.max(1, f.km.value);
    const parts = [
      ['Fuel', f.fuel.value / Math.max(0.1, f.mileage.value)],
      ['Driver', f.driver.value / km],
      ['Loan or resale loss', f.loan.value / km],
      ['Insurance, tax, permit', f.fixed.value / 12 / km],
      ['Servicing', f.service.value / Math.max(1, f.every.value)],
      ['Tyres', f.tyres.value / Math.max(1, f.life.value)],
    ].sort((a, b) => b[1] - a[1]);
    const total = parts.reduce((s, p) => s + p[1], 0);
    out.replaceChildren(
      h('p', { class: 'd-big' }, `₹${total.toFixed(2)}`, h('span', {}, 'per kilometre')),
      h('ul', { class: 'd-bars' }, parts.map(([name, v]) => h('li', {}, h('span', {}, name), h('i', {}, h('b', { style: `width:${(v / parts[0][1]) * 100}%` })), h('span', {}, `₹${v.toFixed(2)}`)))),
      h('p', { class: 'd-note' }, `Fuel is ${Math.round(((f.fuel.value / Math.max(0.1, f.mileage.value)) / total) * 100)}% of the real cost.`),
    );
  }
  el.querySelector('.d-stage').replaceChildren(h('div', { class: 'd-form' }, Object.values(f).map((x) => x.el)));
  el.querySelector('.d-controls').replaceChildren(out);
  draw();
}

const clock = (m) => new Date(2000, 0, 1, 0, m).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });

/** Spreads drinks across the waking day. */
export function mountWater(el) {
  const target = slider({ label: 'Drinks for the day', min: 800, max: 3500, step: 100, value: 1600, format: (v) => `${(v / 1000).toFixed(1)} litres`, oninput: draw });
  const glass = slider({ label: 'Your glass or bottle', min: 150, max: 750, step: 50, value: 250, format: (v) => `${v} ml`, oninput: draw });
  const wake = slider({ label: 'Awake from', min: 240, max: 720, step: 15, value: 420, format: clock, oninput: draw });
  const stop = slider({ label: 'Last drink by', min: 960, max: 1410, step: 15, value: 1260, format: clock, oninput: draw });
  const out = h('div', { 'aria-live': 'polite' });

  function draw() {
    const n = Math.max(1, Math.round(target.value / glass.value));
    const gap = n > 1 ? (stop.value - wake.value) / (n - 1) : 0;
    out.replaceChildren(
      h('p', { class: 'd-note' }, `${n} drinks${n > 1 ? `, about every ${Math.floor(gap / 60) ? `${Math.floor(gap / 60)} h ` : ''}${Math.round(gap % 60)} min` : ''}. Set these as repeating reminders:`),
      h('ol', { class: 'd-times' }, Array.from({ length: n }, (_, i) => h('li', {}, clock(Math.round((wake.value + gap * i) / 5) * 5)))),
      n === 1 || gap > 240 ? h('p', { class: 'd-note' }, 'Those gaps are long. Sip each one slowly, or pick a smaller glass.') : '',
    );
  }
  el.querySelector('.d-stage').replaceChildren(target.el, glass.el, wake.el, stop.el);
  el.querySelector('.d-controls').replaceChildren(out);
  draw();
}

// Level data and motion constants from the shipped game.
export const LEVELS = { farm: ['Cubicle Farm', 15, 600], maze: ['Meeting Room Maze', 18, 1000], boss: ['Boss’s Corner Office', 21, 1500] };
const AIR = (2 * 10.6) / 26;
export const speedAt = (base, distance) => base + Math.min(8, distance * 0.006);

/** How little time an endless runner leaves you as it speeds up. */
export function mountRunner(el) {
  const level = choice({ label: 'Level', options: Object.entries(LEVELS).map(([k, v]) => [k, v[0]]), value: 'farm', onchange: () => { distance.input.max = LEVELS[level.value][2]; distance.set(Math.min(distance.value, LEVELS[level.value][2])); draw(); } });
  const distance = slider({ label: 'Distance run', min: 0, max: 600, step: 10, value: 0, format: (v) => `${count(v)} m`, oninput: draw });
  const track = h('div', { class: 'rn-track', 'aria-hidden': 'true' });
  const out = h('div', { 'aria-live': 'polite' });

  function draw() {
    const v = speedAt(LEVELS[level.value][1], distance.value);
    const jump = v * AIR;
    const pct = (m) => `${(m / 30) * 100}%`;
    track.replaceChildren(
      h('i', { class: 'rn-jump', style: `width:${pct(jump)}` }, h('span', {}, `one jump, ${jump.toFixed(1)} m`)),
      h('i', { class: 'rn-gap', style: `left:${pct(14)};width:${pct(8)}` }, h('span', {}, 'next obstacle, 14 to 22 m')),
    );
    out.replaceChildren(lines([
      ['Speed', `${v.toFixed(1)} m/s (${Math.round(v * 3.6)} km/h)`],
      ['Time between obstacle rows', `${(14 / v).toFixed(2)} to ${(22 / v).toFixed(2)} s`],
      ['When you land from a jump', jump > 22 ? 'the next row has always arrived' : jump > 14 ? 'the next row may already be under you' : 'the next row is still ahead', true],
    ]));
  }
  el.querySelector('.d-stage').replaceChildren(level.el, distance.el, track);
  el.querySelector('.d-controls').replaceChildren(out);
  draw();
}

/** Two "redacted" lines: one covered, one removed. */
export function mountRedact(el) {
  const doc = (title, hidden, id) => {
    const secret = h('span', { class: 'rd-bar' }, hidden ? 'Account 4471 0098 2216' : '██████████████████████');
    const text = h('p', { class: 'rd-text', id }, 'Pay the balance from ', secret, ' before Friday.');
    const got = h('p', { class: 'rd-got', role: 'status' }, 'Press the button to copy the line.');
    return h('div', { class: 'rd-doc' }, h('p', { class: 'rd-title' }, title), text,
      h('button', { type: 'button', class: 'd-btn', onclick: () => {
        const leak = hidden;
        got.textContent = `Copied: “${text.textContent}”`;
        got.dataset.tone = leak ? 'bad' : 'good';
        const range = document.createRange();
        range.selectNodeContents(text);
        const sel = getSelection();
        sel.removeAllRanges();
        sel.addRange(range);
      } }, 'Select and copy'), got);
  };
  el.querySelector('.d-stage').replaceChildren(h('div', { class: 'rd' }, doc('Black box drawn on top', true), doc('Text removed first', false)));
  el.querySelector('.d-controls').replaceChildren();
}
