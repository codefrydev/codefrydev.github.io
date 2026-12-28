/** data-demo="cinema-seed": roll a deterministic show number and hear a synthesized stick-figure line. */
import { startDemos } from '../demos/start.js';
import { h, svg, choice, reduced } from '../demos/dom.js';
import { shareRow } from '../share.js';

// Exact character palettes & voice presets mirrored from static/js/film/cast.js and sound/voice.js
const CAST = [
  { id: 'doodle', name: 'Doodle', line: '#eef2ff', head: '#1e293b', body: '#eef2ff', cape: null, on: null, pitch: 345, tract: 1.5, rate: 1.2, lilt: 0.34, tilt: 0.95, lines: ['hello, world', 'I have hands!', 'again!', 'only divs.'] },
  { id: 'cape', name: 'Cape Guy', line: '#5b8cff', head: '#f3c9a5', body: '#5b8cff', cape: '#e23b3b', on: null, pitch: 122, tract: 0.94, rate: 0.84, lilt: 0.26, tilt: 1.05, lines: ['Never fear!', 'I meant to do that.', 'Watch the cape!', 'Up, up and— wait.'] },
  { id: 'night', name: 'Night Guy', line: '#7b86a8', head: '#7b86a8', body: '#7b86a8', cape: '#4b5575', on: 'ears', pitch: 66, tract: 0.82, rate: 0.78, lilt: 0.05, tilt: 0.8, lines: ['I have a budget.', 'I planned this.', 'I work alone.', 'Too bright.'] },
  { id: 'web', name: 'Web Guy', line: '#f0525c', head: '#f0525c', body: '#f0525c', cape: null, on: 'web', pitch: 196, tract: 1.13, rate: 1.36, lilt: 0.3, tilt: 0.85, lines: ['I do the web!', 'CSS to meet you.', 'It is centred!', 'Works on my machine.'] },
  { id: 'bald', name: 'Bald Guy', line: '#f2c94c', head: '#f7d3b2', body: '#f2c94c', cape: '#f4f5f8', on: null, pitch: 106, tract: 1.02, rate: 0.8, lilt: 0, tilt: 1.35, lines: ['OK.', 'Hm.', 'Oh no. The eggs.', 'Is it lunch?'] },
];

const OPENERS = [
  'It began with one line.',
  'Every bug begins with one line.',
  'Testing in production.',
  'Behind every great website: more divs.',
];

const TWISTS = [
  'A hero flies in and cannot brake.',
  'Gravity flips and the sofa hits the ceiling.',
  'A portal opens right inside row three.',
  'Seven judges score it with 404, 8 and π.',
  'Bald Guy only wanted twelve eggs.',
];

const PROPS = ['sofa', 'portal', 'egg-carton', 'trophy', 'card'];
const VOWELS = { a: [760, 1180, 2500], e: [520, 1850, 2550], i: [300, 2250, 3000], o: [540, 880, 2450], u: [330, 900, 2300], y: [310, 2100, 2900] };
const AIR = { s: [6400, 0.08], z: [6000, 0.065], f: [4600, 0.065], v: [3800, 0.05], h: [1500, 0.05] };
const STOPS = { p: 900, b: 500, t: 4200, d: 2600, k: 2000, g: 1500, c: 2000, j: 3000 };

/** Deterministic Mulberry32 PRNG: same seed always returns the same sequence. */
function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function tokenize(text) {
  const out = [];
  const s = text.toLowerCase();
  for (let i = 0; i < s.length && out.length < 44; i++) {
    const ch = s[i];
    if (VOWELS[ch]) out.push({ kind: 'vowel', at: ch, long: 0.1 });
    else if (AIR[ch]) out.push({ kind: 'air', hz: AIR[ch][0], long: AIR[ch][1] });
    else if (STOPS[ch]) out.push({ kind: 'stop', hz: STOPS[ch], long: 0.045 });
    else if ('mnlrw'.includes(ch)) out.push({ kind: 'vowel', at: ch === 'w' ? 'u' : ch === 'r' ? 'o' : 'e', long: 0.05 });
    else if (',.!?—'.includes(ch)) out.push({ kind: 'rest', long: 0.085 });
    else if (/\s/.test(ch)) out.push({ kind: 'rest', long: 0.032 });
  }
  return out;
}

let audioCtx = null;
function speakLine(actor, text, off) {
  const Audio = window.AudioContext || window.webkitAudioContext;
  if (!Audio) return;
  try {
    if (!audioCtx) audioCtx = new Audio();
    if (audioCtx.state === 'suspended') audioCtx.resume();
  } catch (e) { return; }

  const real = new Float32Array(40);
  const imag = new Float32Array(40);
  for (let n = 1; n < 40; n++) imag[n] = 1 / n ** actor.tilt;
  const wave = audioCtx.createPeriodicWave(real, imag);

  const noiseBuf = audioCtx.createBuffer(1, Math.floor(audioCtx.sampleRate * 0.25), audioCtx.sampleRate);
  const nd = noiseBuf.getChannelData(0);
  for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;

  const master = audioCtx.createGain();
  master.gain.value = 0.24;
  master.connect(audioCtx.destination);

  let t = audioCtx.currentTime + 0.03;
  const tokens = tokenize(text);
  const pace = 1 / actor.rate;
  const baseHz = actor.pitch * off;

  tokens.forEach((tok, idx) => {
    const dur = tok.long * pace;
    if (tok.kind === 'vowel') {
      const osc = audioCtx.createOscillator();
      osc.setPeriodicWave(wave);
      const lift = Math.sin((idx / Math.max(1, tokens.length)) * Math.PI) * actor.lilt;
      const f0 = baseHz * (1 + lift * (text.includes('!') ? 1.25 : 0.7));
      osc.frequency.setValueAtTime(f0, t);
      osc.frequency.linearRampToValueAtTime(f0 * (text.endsWith('?') && idx > tokens.length - 4 ? 1.2 : 0.96), t + dur);

      const env = audioCtx.createGain();
      env.gain.setValueAtTime(0.0001, t);
      env.gain.linearRampToValueAtTime(0.9, t + 0.012);
      env.gain.exponentialRampToValueAtTime(0.0001, t + dur);

      const formants = VOWELS[tok.at];
      const mix = audioCtx.createGain();
      mix.gain.value = 0.45;
      formants.forEach((hz, k) => {
        const bp = audioCtx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = hz * actor.tract * off;
        bp.Q.value = k === 0 ? 5 : 7;
        osc.connect(bp);
        bp.connect(mix);
      });
      mix.connect(env);
      env.connect(master);
      osc.start(t);
      osc.stop(t + dur + 0.02);
    } else if (tok.kind === 'air' || tok.kind === 'stop') {
      const src = audioCtx.createBufferSource();
      src.buffer = noiseBuf;
      const bp = audioCtx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = tok.hz;
      bp.Q.value = tok.kind === 'air' ? 2.8 : 4;
      const env = audioCtx.createGain();
      env.gain.setValueAtTime(0.0001, t);
      env.gain.linearRampToValueAtTime(tok.kind === 'air' ? 0.25 : 0.4, t + 0.006);
      env.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      src.connect(bp).connect(env).connect(master);
      src.start(t);
      src.stop(t + dur + 0.02);
    }
    t += dur;
  });
}

function drawProp(prop, x) {
  if (prop === 'sofa') return svg('g', { transform: `translate(${x} 214)` },
    svg('rect', { x: -34, y: -18, width: 68, height: 22, rx: 6, fill: '#8c1c2b', stroke: '#1b2036', 'stroke-width': 3 }),
    svg('rect', { x: -28, y: -32, width: 56, height: 18, rx: 5, fill: '#d8383a', stroke: '#1b2036', 'stroke-width': 3 }));
  if (prop === 'portal') return svg('g', { transform: `translate(${x} 188)` },
    svg('ellipse', { cx: 0, cy: 0, rx: 24, ry: 34, fill: '#0b0d18', stroke: '#ffc857', 'stroke-width': 4 }));
  if (prop === 'egg-carton') return svg('g', { transform: `translate(${x} 216)` },
    svg('rect', { x: -24, y: -12, width: 48, height: 16, rx: 4, fill: '#d9b99b', stroke: '#1b2036', 'stroke-width': 2.5 }),
    ...[ -14, 0, 14 ].map((cx) => svg('ellipse', { cx, cy: -14, rx: 5.5, ry: 7.5, fill: '#fff8ec', stroke: '#1b2036', 'stroke-width': 2 })));
  if (prop === 'trophy') return svg('g', { transform: `translate(${x} 218)` },
    svg('path', { d: 'M-16 -34 H16 V-18 C16 -6 6 -2 0 -2 C-6 -2 -16 -6 -16 -18 Z', fill: '#ffc857', stroke: '#1b2036', 'stroke-width': 2.5 }),
    svg('rect', { x: -10, y: -2, width: 20, height: 6, rx: 2, fill: '#d99a2b' }));
  return svg('g', { transform: `translate(${x} 216)` },
    svg('rect', { x: -26, y: -32, width: 52, height: 34, rx: 5, fill: '#ffffff', stroke: '#1b2036', 'stroke-width': 2.5 }),
    svg('line', { x1: -16, y1: -20, x2: 16, y2: -20, stroke: '#5b8cff', 'stroke-width': 4, 'stroke-linecap': 'round' }),
    svg('line', { x1: -16, y1: -10, x2: 8, y2: -10, stroke: '#9aa7b8', 'stroke-width': 3, 'stroke-linecap': 'round' }));
}

function drawFigure(actor, x, y, pose, bounce) {
  const g = svg('g', { transform: `translate(${x} ${y - bounce})` });
  if (actor.cape) {
    const wave = pose === 0 ? -24 : pose === 1 ? -34 : -18;
    g.append(svg('path', { d: `M-4 -48 L${wave} -10 L-8 -8 Z`, fill: actor.cape }));
  }
  const armL = pose === 1 ? 'M0 -42 L-22 -64' : pose === 2 ? 'M0 -42 L-24 -32' : 'M0 -42 L-20 -46';
  const armR = pose === 1 ? 'M0 -42 L22 -64' : pose === 2 ? 'M0 -42 L24 -58' : 'M0 -42 L20 -46';
  const legL = pose === 2 ? 'M0 -20 L-18 0' : 'M0 -20 L-12 0';
  const legR = pose === 2 ? 'M0 -20 L18 -4' : 'M0 -20 L12 0';
  g.append(
    svg('path', { d: `M0 -46 V-20 ${armL} ${armR} ${legL} ${legR}`, fill: 'none', stroke: actor.body, 'stroke-width': 5.5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }),
    svg('circle', { cx: 0, cy: -60, r: 13, fill: actor.head, stroke: actor.line, 'stroke-width': 3.5 }),
    svg('circle', { cx: -4, cy: -62, r: 1.8, fill: actor.on === 'ears' || actor.on === 'web' ? '#ffffff' : '#1b2036' }),
    svg('circle', { cx: 4, cy: -62, r: 1.8, fill: actor.on === 'ears' || actor.on === 'web' ? '#ffffff' : '#1b2036' }),
  );
  if (actor.on === 'ears') {
    g.append(svg('path', { d: 'M-10 -69 L-12 -82 L-3 -72 M10 -69 L12 -82 L3 -72', fill: actor.head }));
  }
  return g;
}

function mountCinemaSeed(el) {
  let seed = 44;
  let anim = null;

  const seedInput = h('input', {
    type: 'number',
    id: 'cs-seed-input',
    min: 1,
    max: 999999,
    value: seed,
    inputmode: 'numeric',
  });
  const rollBtn = h('button', { type: 'button', class: 'cs-btn' }, 'Roll new show');
  const hearBtn = h('button', { type: 'button', class: 'cs-btn cs-btn--gold' }, 'Hear this line');
  const pickVoice = choice({
    label: 'Lead voice',
    options: [['auto', 'From show'], ...CAST.map((c) => [c.id, c.name])],
    value: 'auto',
    onchange: () => render(false),
  });

  const stage = svg('svg', { viewBox: '0 0 640 270', class: 'cs-stage', role: 'img' });
  const readout = h('dl', { class: 'cs-facts' });
  const status = h('p', { class: 'cs-status', role: 'status' });

  let current = null;

  function buildShow(n, voiceOverride) {
    const rng = mulberry32(n);
    const pick = (arr) => arr[Math.floor(rng() * arr.length)];
    const lead = voiceOverride === 'auto' ? pick(CAST) : CAST.find((c) => c.id === voiceOverride) || pick(CAST);
    const rivalPool = CAST.filter((c) => c.id !== lead.id);
    const cameo = pick(rivalPool);
    const opener = pick(OPENERS);
    const twist = pick(TWISTS);
    const prop = pick(PROPS);
    const line = pick(lead.lines);
    const pose = Math.floor(rng() * 3);
    const off = +(0.9 + rng() * 0.22).toFixed(2);
    const x = 180 + Math.floor(rng() * 140);
    const propX = x < 260 ? 450 : 140;
    return { seed: n, lead, cameo, opener, twist, prop, line, pose, off, x, propX };
  }

  function render(shouldAnimate = true) {
    cancelAnimationFrame(anim);
    const parsed = Math.max(1, Math.min(999999, parseInt(seedInput.value, 10) || 44));
    seed = parsed;
    current = buildShow(seed, pickVoice.value);

    const drawFrame = (bounce = 0) => {
      const bubbleX = Math.min(Math.max(current.x + 12, 115), 500);
      stage.replaceChildren(
        svg('rect', { width: 640, height: 270, rx: 14, fill: '#14122e' }),
        // Curtains & lit screen
        svg('rect', { x: 46, y: 24, width: 548, height: 198, rx: 6, fill: '#fbeed3' }),
        svg('path', { d: 'M0 0 H68 C62 84 48 168 58 270 H0 Z', fill: '#8c1c2b' }),
        svg('path', { d: 'M640 0 H572 C578 84 592 168 582 270 H640 Z', fill: '#8c1c2b' }),
        svg('path', { d: 'M0 0 H640 V26 Q320 44 0 26 Z', fill: '#d8383a' }),
        svg('rect', { x: 0, y: 222, width: 640, height: 48, fill: '#5f1f31' }),
        // Gold marquee caption bar
        svg('rect', { x: 112, y: 231, width: 416, height: 28, rx: 14, fill: '#14122e', stroke: '#ffc857', 'stroke-width': 1.5 }),
        Object.assign(svg('text', { x: 320, y: 250, 'text-anchor': 'middle', fill: '#ffc857', 'font-size': 13, 'font-weight': 700 }), { textContent: `SHOW #${current.seed} · ${current.opener}` }),
        drawProp(current.prop, current.propX),
        drawFigure(current.lead, current.x, 222, current.pose, bounce),
        // Speech bubble
        svg('rect', { x: bubbleX - 96, y: 48, width: 192, height: 34, rx: 17, fill: '#ffffff', stroke: '#1b2036', 'stroke-width': 2.5 }),
        Object.assign(svg('text', { x: bubbleX, y: 70, 'text-anchor': 'middle', fill: '#1b2036', 'font-size': 13.5, 'font-weight': 700 }), { textContent: `“${current.line}”` }),
      );
      stage.setAttribute('aria-label', `Show number ${current.seed}: ${current.lead.name} says "${current.line}". Twist: ${current.twist}`);
    };

    const row = (k, v) => h('div', {}, h('dt', {}, k), h('dd', {}, v));
    readout.replaceChildren(
      row('Lead / cameo', `${current.lead.name} + ${current.cameo.name}`),
      row('Prop', current.prop.replace('-', ' ')),
      row('Voice pitch / stretch', `${Math.round(current.lead.pitch * current.off)} Hz · ×${current.off}`),
      row('Ending twist', current.twist),
    );
    status.textContent = `Show #${current.seed} is deterministic: share that number and anyone gets ${current.lead.name} saying “${current.line}” with the ${current.prop.replace('-', ' ')}.`;

    if (shouldAnimate && !reduced()) {
      const start = performance.now();
      const step = (now) => {
        const t = Math.min(1, (now - start) / 420);
        const bounce = Math.sin(t * Math.PI) * 14 * (1 - t * 0.4);
        drawFrame(bounce);
        if (t < 1) anim = requestAnimationFrame(step);
      };
      anim = requestAnimationFrame(step);
    } else {
      drawFrame(0);
    }
  }

  seedInput.addEventListener('input', () => render(false));
  rollBtn.addEventListener('click', () => {
    seedInput.value = 1 + Math.floor(Math.random() * 999);
    render(true);
  });
  hearBtn.addEventListener('click', () => {
    if (!current) return;
    speakLine(current.lead, current.line, current.off);
    render(true);
  });

  const seedField = h('div', { class: 'cs-field' },
    h('label', { for: 'cs-seed-input' }, 'Show number'),
    seedInput,
  );

  el.querySelector('.d-stage').replaceChildren(h('div', { class: 'cs' }, stage, status));
  el.querySelector('.d-controls').replaceChildren(
    h('div', { class: 'cs' },
      h('div', { class: 'cs-bar' }, seedField, rollBtn, hearBtn),
      pickVoice.el,
      readout,
      shareRow('Roll a show number and hear a synthesized stick-figure line right in the browser:', 'cinema-seed'),
    ),
  );
  render(false);
}

startDemos({ 'cinema-seed': mountCinemaSeed });
