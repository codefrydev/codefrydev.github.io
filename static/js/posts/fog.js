/** data-demo="fog": thicken the fog and see what may still land, take off or run. The limits are in demos/fog-engine.js. */
import { startDemos } from '../demos/start.js';
import { h, svg, slider, choice } from '../demos/dom.js';
import { READINGS, LANDING, TAKEOFF, FOG, TRAIN, TOUCHDOWN, LIGHTS, allowed, lightsSeen, secondsSeen, speedToStopIn, verdict } from '../demos/fog-engine.js';
import { shareRow } from '../share.js';

const W = 640;
const H = 290;
const HORIZON = 112;
const LENS = 500; // pixels: how far a metre at one metre away spreads
const EYE = { plane: 5, train: 3 }; // metres above the ground
const SIGNAL = TRAIN.stops; // a red signal put exactly where a train at 75 km/h could still stop

const metres = (m) => (m < 50 ? 'Under 50 m' : m >= 2000 ? '2,000 m or more' : `${m.toLocaleString('en')} m`);

/** Where a point lands on the picture: x to the right, up from the ground, z ahead, all in metres. */
const spot = (view, x, up, z) => [W / 2 + (LENS * x) / z, HORIZON + (LENS * (EYE[view] - up)) / z];
const shape = (view, cls, points) => svg('path', { class: cls, d: `M${points.map((p) => spot(view, ...p).map((n) => n.toFixed(1)).join(' ')).join('L')}Z` });
const strip = (view, cls, x, wide, from, to) => shape(view, cls, [[x - wide / 2, 0, from], [x + wide / 2, 0, from], [x + wide / 2, 0, to], [x - wide / 2, 0, to]]);

/** A lamp gets dimmer with distance and with fog, and disappears exactly at `reach`. */
function lamp(view, cls, x, up, z, reach, size, least = 0.3) {
  if (z > reach) return [];
  const [cx, cy] = spot(view, x, up, z);
  const bright = Math.log10((reach / z) ** 2 * Math.exp(4.5 * (1 - z / reach)));
  const strength = Math.min(1, least + bright / 2);
  const r = Math.max(0.9, Math.min(6, size / z));
  return [svg('circle', { fill: `url(#fg-glow${cls})`, cx, cy, r: r * 5, opacity: strength.toFixed(2) }), svg('circle', { class: `fg-lamp${cls}`, cx, cy, r, opacity: strength.toFixed(2) })];
}

function ground(view) {
  if (view === 'plane') {
    const dashes = Array.from({ length: 8 }, (_, i) => strip(view, 'fg-paint', 0, 0.9, 10 + i * 50, 40 + i * 50));
    return [strip(view, 'fg-runway', 0, 48, 5, 4000), ...dashes];
  }
  const sleepers = Array.from({ length: 60 }, (_, i) => strip(view, 'fg-sleeper', 0, 2.7, 7.6 + i * 0.65, 7.85 + i * 0.65));
  return [strip(view, 'fg-ballast', 0, 5.4, 5, 4000), ...sleepers, ...[-0.84, 0.84].map((x) => strip(view, 'fg-rail', x, 0.12, 5, 4000))];
}
const MASTS = [30, 80, 130, 180, 230, 280].map((z) => ({ z, el: shape('train', 'fg-mast', [[-3.4, 0, z], [-3.1, 0, z], [-3.1, 7.5, z], [0, 6.6, z], [0, 6.4, z], [-3.4, 7.2, z]]) }));

/** Unlit things fade sooner than lamps do: by day, bright lamps carry about one and a half times as far. */
const fade = (z, rvr) => Math.exp((-3 * 1.5 * z) / rvr);

function scene() {
  const steps = Array.from({ length: 16 }, (_, i) => i / 15);
  const stops = steps.map((at) => svg('stop', { offset: at, class: 'fg-stop' }));
  const land = svg('g');
  const tall = svg('g');
  const lamps = svg('g');
  const root = svg('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img' },
    svg('defs', {}, svg('linearGradient', { id: 'fg-fog', x1: 0, x2: 0, y1: 0, y2: 1 }, stops),
      [['', '#fff6d6'], ['-red', '#ff3b2f']].map(([cls, color]) => svg('radialGradient', { id: `fg-glow${cls}` }, [[0, 0.75], [0.35, 0.28], [1, 0]].map(([at, alpha]) => svg('stop', { offset: at, 'stop-color': color, 'stop-opacity': alpha }))))),
    svg('rect', { class: 'fg-air', width: W, height: H }),
    svg('rect', { class: 'fg-grass', y: HORIZON, width: W, height: H - HORIZON }),
    land, svg('rect', { y: HORIZON - 1, width: W, height: H - HORIZON + 1, fill: 'url(#fg-fog)' }), tall, lamps);
  let shown = '';

  return {
    root,
    draw(view, rvr) {
      if (shown !== view) {
        land.replaceChildren(...ground(view));
        tall.replaceChildren(...(view === 'train' ? MASTS.map((m) => m.el) : []));
        shown = view;
      }
      steps.forEach((at, i) => {
        const z = (LENS * EYE[view]) / Math.max(0.5, at * (H - HORIZON));
        stops[i].setAttribute('stop-opacity', (1 - fade(z, rvr)).toFixed(3));
      });
      MASTS.forEach((m) => m.el.setAttribute('opacity', fade(m.z, rvr).toFixed(2)));
      const reach = rvr < 50 ? 40 : rvr;
      const every = (from, by) => Array.from({ length: Math.max(0, Math.floor((reach - from) / by) + 1) }, (_, i) => from + i * by);
      lamps.replaceChildren(...(view === 'plane'
        ? [...every(45, 60).flatMap((z) => [-24, 24].flatMap((x) => lamp(view, '', x, 0.3, z, reach, 110))), ...every(LIGHTS, LIGHTS).flatMap((z) => lamp(view, '', 0.7, 0, z, reach, 75))]
        : lamp(view, '-red', 3, 4.5, SIGNAL, reach, 1900, 0.75)));
      root.setAttribute('aria-label', view === 'plane'
        ? `The runway from the cockpit: ${lightsSeen(reach)} centre line lights fade into the fog`
        : `The track from the driver’s cab. The red signal ahead is ${reach >= SIGNAL ? 'in sight' : 'hidden by the fog'}`);
    },
  };
}

function mountFog(el) {
  const art = scene();
  const facts = h('dl', { class: 'fg-facts' });
  const view = choice({ label: 'Look out of', options: [['plane', 'the cockpit'], ['train', 'the train’s cab']], value: 'plane', onchange: draw });
  const reach = slider({ label: 'You can see', min: 0, max: READINGS.length - 1, value: READINGS.indexOf(800), format: (i) => metres(READINGS[i]), oninput: draw });
  const says = h('p', { class: 'fg-says', role: 'status' });

  const line = (name, about, need) => {
    const mark = h('b', { class: 'fg-mark' });
    return { mark, el: h('li', {}, mark, ' ', h('span', { class: 'fg-name' }, name, ' ', h('span', {}, about)), ' ', need && h('span', { class: 'fg-need' }, h('span', {}, 'needs '), need)) };
  };
  const flights = [...LANDING, ...TAKEOFF].map((rule) => ({ rule, ...line(rule.name, rule.about, `${rule.from} m`) }));
  const list = (title, rows) => [h('p', { class: 'fg-title' }, title), h('ul', { class: 'fg-list' }, rows.map((r) => r.el))];
  const trains = [
    line('With a fog device', 'The most a driver may do.'),
    line('Without one', 'Or if it stops working.'),
    line('To stop within what the driver can see', 'Our sum, for 24 coaches.'),
  ];

  function draw() {
    const rvr = READINGS[reach.value];
    const thick = rvr < 50;
    art.draw(view.value, rvr);
    const fact = (k, v) => h('div', {}, h('dt', {}, k), h('dd', {}, v));
    facts.replaceChildren(...(view.value === 'plane'
      ? [fact('Centre line lights', thick ? '3 at most' : `${lightsSeen(rvr)} in view`), fact(`At ${TOUCHDOWN} km/h`, thick ? 'Under 0.7 s ahead' : `${secondsSeen(rvr).toFixed(1)} s ahead`)]
      : [fact('Red signal at 480 m', rvr >= SIGNAL ? 'In sight' : 'Hidden'), fact(`To stop from ${TRAIN.withDevice} km/h`, 'About 480 m')]));
    says.textContent = verdict(rvr);
    flights.forEach(({ rule, el: li, mark }) => {
      const yes = allowed(rule, rvr);
      li.className = yes ? 'is-yes' : 'is-no';
      mark.textContent = yes ? 'Yes' : 'No';
    });
    const foggy = rvr < FOG;
    const sight = Math.min(TRAIN.withDevice, Math.round(speedToStopIn(rvr)));
    [foggy ? `${TRAIN.withDevice} km/h` : 'Line speed', foggy ? `${TRAIN.without} km/h` : 'Line speed', thick ? 'Under 24 km/h' : sight === TRAIN.withDevice ? '75 or more' : `${sight} km/h`]
      .forEach((text, i) => { trains[i].mark.textContent = text; });
  }

  el.querySelector('.d-stage').replaceChildren(h('div', { class: 'fg' }, view.el, h('div', { class: 'fg-scene' }, art.root), facts, reach.el, h('p', { class: 'fg-ends', 'aria-hidden': 'true' }, h('span', {}, 'Thicker'), h('span', {}, 'Clearer'))));
  el.querySelector('.d-controls').replaceChildren(h('div', { class: 'fg' }, says, h('div', { class: 'fg-rules' },
    h('div', {}, ...list('May it land?', flights.slice(0, LANDING.length)), ...list('May it take off?', flights.slice(LANDING.length))),
    h('div', { class: 'fg-rails' }, ...list('How fast may a train go?', trains))),
  shareRow('In 100 metres of fog a plane can land in Delhi, but most can’t take off. Try the slider:', 'fog')));
  draw();
}

startDemos({ fog: mountFog });
