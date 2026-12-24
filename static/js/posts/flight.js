/** data-demo="flight": set how high the camera flies between two slides, and watch what the audience sees. See demos/flight-engine.js. */
import { startDemos } from '../demos/start.js';
import { h, svg, slider, reduced } from '../demos/dom.js';
import { STAGE, FROM, TO, flight, summary, ease, heightName } from '../demos/flight-engine.js';

const INK = '#1b2430';
const box = (x, y, w, hgt, fill, stroke, sw = 5, rx = 0) => svg('rect', { x, y, width: w, height: hgt, fill, stroke, 'stroke-width': sw, rx });
const words = (s, x, y, size, fill = INK, bold) => { const t = svg('text', { x, y, 'font-size': size, fill, 'font-weight': bold ? 700 : 500 }); t.textContent = s; return t; };

/** A slide sitting on the floor plan. */
function card(s, title, lines, tone) {
  const hgt = (s.w * 9) / 16;
  const [l, t] = [s.x - s.w / 2, s.y - hgt / 2];
  return svg('g', {}, box(l, t, s.w, hgt, '#ffffff', INK, 1.6), box(l, t, 9, hgt, tone, 'none', 0), words(title, l + 22, t + 34, 23, INK, true), lines.map((line, i) => words(line, l + 22, t + 63 + i * 19, 14, '#56636f')));
}

/** One big slide, the plan of a café, with a small slide inside the kitchen and another by the till. */
function world() {
  const seats = [[-170, -40], [20, -40], [-170, 130], [20, 130], [-75, 290], [135, 290]].flatMap(([x, y]) => [svg('circle', { cx: x, cy: y, r: 44, fill: '#dbe8f2', stroke: INK, 'stroke-width': 4 }), ...[0, 1, 2, 3].map((i) => svg('circle', { cx: x + 66 * Math.cos((i * Math.PI) / 2), cy: y + 66 * Math.sin((i * Math.PI) / 2), r: 13, fill: '#9fb4c4' }))]);
  const grid = Array.from({ length: 41 }, (_, i) => `M${-2000 + i * 100} -1500V1500M-2000 ${-2000 + i * 100}H2000`).join('');
  return svg('g', {},
    svg('rect', { x: -2600, y: -2000, width: 5200, height: 4000, fill: '#e3ebea' }), svg('path', { d: grid, stroke: '#c9d5d5', 'stroke-width': 3, fill: 'none' }),
    box(-STAGE.w / 2, -STAGE.h / 2, STAGE.w, STAGE.h, '#ffffff', '#9aa7a8', 5), words('Our café, from above', -730, -345, 78, INK, true),
    box(-730, -260, 400, 640, '#f3dfae', INK), words('Kitchen', -700, -190, 56), box(330, -260, 400, 330, '#cfe3d8', INK), words('Till', 360, -30 + 70, 56), box(330, 130, 400, 250, '#eef2f1', INK), words('Store room', 360, 200, 56),
    ...seats, box(-690, -150, 320, 60, '#ffffff', INK, 4), box(-690, -60, 60, 160, '#ffffff', INK, 4),
    card(FROM, 'The grill', ['Four pans, two rings.', 'Orders wait here.'], '#c4622d'), card(TO, 'The till', ['One minute an order.', 'No queue before noon.'], '#4f8a6c'));
}

function mountFlight(el) {
  const screen = svg('svg', { viewBox: '0 0 16 9', role: 'img' }, world());
  // The side view: along is the way from one slide to the other, up is how much the camera can see.
  const [PW, PH, GROUND] = [640, 206, 170];
  const path = svg('path', { class: 'fl-path' });
  const cone = svg('path', { class: 'fl-cone' });
  const cam = svg('circle', { class: 'fl-cam', r: 8 });
  const side = svg('svg', { viewBox: `0 0 ${PW} ${PH}`, role: 'img' });

  const says = h('dl', { class: 'fl-facts' });
  const height = slider({ label: 'Flight height', min: 0.8, max: 2.2, step: 0.05, value: 1.4, format: heightName, oninput: () => { stop(); replan(); } });
  const spot = slider({ label: 'Point in the flight', min: 0, max: 100, value: 0, format: (v) => (v === 0 ? 'The grill' : v === 100 ? 'The till' : `${v}%`), oninput: () => { stop(); draw(spot.value / 100); } });
  const go = h('button', { type: 'button', class: 'd-btn d-btn--main', onclick: play }, 'Fly');

  let f = flight(height.value);
  let frame = 0;
  const scale = 440 / f.d;
  const px = (gone) => 100 + gone * scale;
  const py = (w) => GROUND - w * scale * 0.145;
  side.append(svg('path', { class: 'fl-ground', d: `M20 ${GROUND}H${PW - 20}` }), cone, path, ...[[0, 'The grill'], [f.d, 'The till']].flatMap(([d, name]) => {
    const t = svg('text', { class: 'fl-name', x: px(d), y: GROUND + 26, 'text-anchor': 'middle' }); t.textContent = name;
    return [svg('rect', { class: 'fl-slide', x: px(d) - (FROM.w * scale) / 2, y: GROUND - 3, width: FROM.w * scale, height: 7 }), t];
  }), cam);

  function draw(p) {
    const c = f.at(p);
    const gone = Math.hypot(c.x - f.at(0).x, c.y - f.at(0).y);
    screen.setAttribute('viewBox', `${(c.x - c.w / 2).toFixed(2)} ${(c.y - (c.w * 9) / 32).toFixed(2)} ${c.w.toFixed(2)} ${((c.w * 9) / 16).toFixed(2)}`);
    const [x, y, half] = [px(gone), py(c.w), (c.w * scale) / 2];
    cam.setAttribute('cx', x);
    cam.setAttribute('cy', y);
    cone.setAttribute('d', `M${x} ${y}L${x - half} ${GROUND}H${x + half}Z`);
  }
  function replan() {
    f = flight(height.value);
    const s = summary(height.value);
    path.setAttribute('d', `M${Array.from({ length: 81 }, (_, i) => { const c = f.at(i / 80); return `${px(i === 0 ? 0 : i === 80 ? f.d : c.gone).toFixed(1)} ${py(c.w).toFixed(1)}`; }).join('L')}`);
    const fact = (k, v) => h('div', {}, h('dt', {}, k), h('dd', {}, v));
    says.replaceChildren(fact('The flight takes', `${s.seconds.toFixed(1)} s`), fact('Widest view', `${s.wider.toFixed(1)}× one slide`), fact('Both slides on screen at once', s.both ? 'Yes' : 'No'));
    side.setAttribute('aria-label', `The camera climbs from the grill until it sees ${s.wider.toFixed(1)} times the width of one slide, then comes down at the till`);
    screen.setAttribute('aria-label', `What the audience sees. ${s.both ? 'At the top of the flight both slides are in view.' : 'The two slides are never in view together.'}`);
    draw(spot.value / 100);
  }
  function stop() { cancelAnimationFrame(frame); go.disabled = false; }
  function play() {
    stop();
    if (reduced()) { spot.set(spot.value >= 100 ? 0 : 100); draw(spot.value / 100); return; }
    const back = spot.value >= 50;
    const length = summary(height.value).seconds * 1000;
    let start;
    const tick = (now) => {
      start ??= now;
      const t = Math.min(1, (now - start) / length);
      const p = back ? 1 - ease(t) : ease(t);
      spot.set(Math.round(p * 100));
      draw(p);
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
  }

  el.querySelector('.d-stage').replaceChildren(h('div', { class: 'fl' }, h('div', { class: 'fl-screen' }, screen), h('div', { class: 'fl-side' }, side)));
  el.querySelector('.d-controls').replaceChildren(h('div', { class: 'fl' }, height.el, spot.el, h('p', { class: 'fl-go' }, go), says));
  replan();
}

startDemos({ flight: mountFlight });
