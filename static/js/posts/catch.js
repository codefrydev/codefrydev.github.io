/** data-demo="catch": bring a rocket booster down into the arms of its tower. Physics in demos/catch-engine.js. */
import { startDemos } from '../demos/start.js';
import { h, svg, choice, reduced } from '../demos/dom.js';
import { START, TANK, SOFT, LIMIT, newFlight, step, perfect, stopping, FALL } from '../demos/catch-engine.js';
import { shareRow } from '../share.js';

const W = 640;
const H = 400;
const S = 1.6; // pixels to the metre
const PINS = 150; // where the booster's catch pins sit on the screen
const GROUND = -84; // metres below the arms
const kmh = (v) => Math.abs(Math.round(v * 3.6));
const BEST = stopping(FALL);

function scene() {
  const booster = svg('g', { class: 'ct-booster' },
    svg('path', { class: 'ct-flame', d: 'M-15 107L0 190L15 107Z' }),
    svg('path', { class: 'ct-flame ct-flame--core', d: 'M-8 107L0 152L8 107Z' }),
    svg('rect', { class: 'ct-steel', x: -13, y: -16, width: 26, height: 122, rx: 3 }),
    svg('rect', { class: 'ct-steel ct-steel--dark', x: -13, y: 88, width: 26, height: 18 }),
    svg('rect', { class: 'ct-shade', x: 3, y: -16, width: 10, height: 122 }),
    svg('path', { class: 'ct-fin', d: 'M-13 -8h-17v11h17zM13 -8h17v11h-17z' }),
    svg('path', { class: 'ct-pin', d: 'M-13 8h-9v5h9zM13 8h9v5h-9z' }));
  const lines = svg('g', { class: 'ct-lines' });
  // The sky is one tall picture that slides past: night at the top, sunset at the ground.
  const tall = (START + 200) * S;
  const sky = svg('linearGradient', { id: 'ct-dusk', x1: 0, x2: 0, y1: 0, y2: 1 },
    [[0, '#0a1430'], [0.55, '#1b2a5c'], [0.8, '#5a4076'], [0.92, '#b85f63'], [1, '#f2a65e']].map(([at, color]) => svg('stop', { offset: at, 'stop-color': color })));
  const stars = Array.from({ length: 70 }, (_, i) => svg('circle', { cx: ((i * 197.3) % W) - W / 2, cy: -((i * 0.0143 * 1500 + 560) * S).toFixed(0), r: 0.7 + (i % 4) * 0.35 }));
  const arms = svg('g', { class: 'ct-arms' },
    svg('path', { class: 'ct-arm ct-arm--l', d: 'M-104 11L-22 13V20L-104 27Z' }),
    svg('path', { class: 'ct-arm ct-arm--r', d: 'M104 11L22 13V20L104 27Z' }));
  const tower = svg('g', { class: 'ct-tower' },
    svg('rect', { x: -W / 2, y: -tall + -GROUND * S, width: W, height: tall + 20, fill: 'url(#ct-dusk)' }),
    svg('g', { class: 'ct-stars' }, stars),
    svg('path', { class: 'ct-frame', d: `M-34 ${-60 * S}V${-GROUND * S + 13}M34 ${-60 * S}V${-GROUND * S + 13}M-34 ${-60 * S}H34${Array.from({ length: 7 }, (_, i) => `M-34 ${-60 * S + i * 34.6}L34 ${-60 * S + (i + 1) * 34.6}M34 ${-60 * S + i * 34.6}L-34 ${-60 * S + (i + 1) * 34.6}`).join('')}` }),
    svg('rect', { class: 'ct-ground', x: -W, y: -GROUND * S + 13, width: W * 2, height: 200 }));
  const root = svg('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': 'A rocket booster falling towards a launch tower with two open arms' },
    svg('defs', {}, sky), svg('g', { transform: `translate(${W / 2} 0)` }, tower), lines, svg('g', { transform: `translate(${W / 2} 0)` }, booster, arms));
  return { root, booster, lines, tower, arms };
}

function mountCatch(el) {
  const art = scene();
  const read = (label) => { const b = h('b'); return { b, el: h('p', {}, h('span', {}, label), b) }; };
  const height = read('Above the arms');
  const speed = read('Speed');
  const tank = read('Fuel');
  const gauge = h('i');
  tank.el.append(h('span', { class: 'ct-gauge' }, gauge));

  const main = h('button', { type: 'button', class: 'd-btn d-btn--main ct-main', onclick: press }, 'Drop the booster');
  const demo = h('button', { type: 'button', class: 'd-btn', onclick: () => begin(true) }, 'Show me a perfect one');
  const pace = choice({ label: 'Pace', options: [['1', 'Real time'], ['0.4', 'Slow motion']], value: '1', onchange: () => {} });
  const status = h('p', { class: 'd-status', role: 'status' }, 'It’s falling at 540 km/h with the engines off. Light them once, at the right moment, and it stops in the arms. The button turns them on and off.');
  const share = h('div');

  let f = newFlight();
  let auto = false;
  let running = false;
  let last = 0;
  let wreck = 0;

  function press() {
    if (!running) { begin(false); return; }
    if (auto) return;
    f.on = !f.on && f.fuel > 0;
    label();
  }
  function label() {
    main.textContent = !running ? (f.done ? 'Drop another' : 'Drop the booster') : auto ? 'Watching…' : f.on ? 'Shut the engines down' : 'Light the engines';
    main.classList.toggle('is-lit', running && f.on);
  }
  function begin(watch) {
    f = newFlight();
    auto = watch;
    running = true;
    wreck = 0;
    last = 0;
    share.replaceChildren();
    demo.disabled = true;
    status.textContent = watch ? 'Nothing happens for nine seconds. That’s the point.' : 'Falling…';
    delete status.dataset.tone;
    el.classList.remove('is-caught', 'is-wrecked');
    label();
    requestAnimationFrame(frame);
  }

  function frame(now) {
    const real = last ? Math.min(0.05, (now - last) / 1000) : 0;
    last = now;
    let left = real * +pace.value;
    while (left > 0 && !f.done) {
      const dt = Math.min(left, 1 / 240);
      if (auto) f.on = perfect(f);
      const was = f.on;
      step(f, dt);
      if (was && !f.on) label();
      left -= dt;
    }
    if (auto) label();
    if (f.done === 'fast' && wreck < 1) { wreck = Math.min(1, wreck + real * 2.5); f.h = GROUND * 0.24 * wreck; }
    draw();
    if (f.done && (f.done !== 'fast' || wreck >= 1)) finish(); else requestAnimationFrame(frame);
  }

  function draw() {
    const y = PINS + f.h * S;
    art.tower.setAttribute('transform', `translate(0 ${y.toFixed(1)})`);
    art.arms.setAttribute('transform', `translate(0 ${y.toFixed(1)})`);
    art.booster.setAttribute('transform', `translate(0 ${PINS})`);
    const flicker = reduced() ? 1 : 0.86 + Math.random() * 0.28;
    art.booster.querySelectorAll('.ct-flame').forEach((p) => p.setAttribute('transform', f.on ? `translate(0 ${107 - 107 * flicker}) scale(1 ${flicker})` : 'scale(0)'));
    const marks = [];
    const top = f.h + PINS / S;
    for (let m = Math.ceil((f.h - (H - PINS) / S) / 50) * 50; m <= top; m += 50) {
      if (m <= 0) continue;
      const at = (PINS + (f.h - m) * S).toFixed(1);
      marks.push(svg('line', { x1: 0, x2: m % 100 ? 26 : W, y1: at, y2: at }));
      if (m % 100 === 0) marks.push(svg('text', { x: 14, y: at - 7 }, `${m.toLocaleString('en')} m`));
    }
    art.lines.replaceChildren(...marks);
    height.b.textContent = `${Math.max(0, Math.round(f.h)).toLocaleString('en')} m`;
    speed.b.textContent = f.v < -1 ? `climbing, ${kmh(f.v)} km/h` : `${kmh(f.v)} km/h`;
    tank.b.textContent = `${f.fuel.toFixed(1)} s`;
    gauge.style.width = `${(f.fuel / TANK) * 100}%`;
    gauge.classList.toggle('is-low', f.fuel < 4);
  }

  function finish() {
    running = false;
    f.on = false;
    demo.disabled = false;
    const caught = f.done === 'soft' || f.done === 'hard';
    el.classList.toggle('is-caught', caught);
    el.classList.toggle('is-wrecked', f.done === 'fast');
    draw();
    const lit = f.litAt === null ? 'You never lit the engines.' : `You lit the engines at ${Math.round(f.litAt).toLocaleString('en')} m.`;
    const early = f.litAt !== null && f.litAt > BEST;
    const hint = f.litAt === null ? '' : early ? ` The last safe moment is ${Math.round(BEST)} m.` : ` It needs ${Math.round(BEST)} m to stop.`;
    const words = {
      soft: `Caught, at ${f.v.toFixed(1)} metres a second. ${f.fuel.toFixed(1)} seconds of fuel left.`,
      hard: `Caught, but at ${f.v.toFixed(1)} metres a second the arms took a knock. Under ${SOFT} is gentle.`,
      fast: `Missed. It reached the arms at ${kmh(f.v)} km/h${f.fuel <= 0 ? ', with an empty tank' : ''}. They can take about ${kmh(LIMIT)}.`,
      away: 'It’s climbing again. The engines push much harder than the booster weighs, so shut them down sooner.',
    }[f.done];
    status.textContent = auto ? `${words} The engines lit at ${Math.round(f.litAt)} m and burned for ${(TANK - f.fuel).toFixed(1)} seconds.` : `${words} ${lit}${hint}`;
    status.dataset.tone = caught ? 'good' : 'bad';
    if (caught && !auto) share.replaceChildren(shareRow(`I caught a rocket at ${f.v.toFixed(1)} metres a second with ${f.fuel.toFixed(1)} seconds of fuel to spare. Your turn:`, 'catch'));
    label();
    if (!auto) window.cfdTrack?.('catch_end', { result: f.done, event_category: 'engagement' });
  }

  el.querySelector('.d-stage').replaceChildren(h('div', { class: 'ct-scene' }, art.root, h('div', { class: 'ct-read' }, height.el, speed.el, tank.el)));
  el.querySelector('.d-controls').replaceChildren(status, h('div', { class: 'd-row' }, main, demo), pace.el, share);
  draw();
}

startDemos({ catch: mountCatch });
