/**
 * The seven from the first picture on the home page. They come out when Beta is clicked, together with the ladybug:
 * ladybug.js fetches this file then, and not before. It asks them in with cfdCrew.come(), and home with cfdCrew.go().
 *
 * With them comes a play button, in the place of the chat. When it is pressed they sit down, the page turns into a
 * cinema, and a short film plays. It is in ../film/, in a file of its own that is fetched then.
 *
 * They step out of the picture, and it fades behind them. It comes back when the last of them has gone home. The
 * carousel (hero-carousel.js) waits for that: a cfd:crew event tells it.
 */
import { createActor } from './actor.js';
import { createDog, stride as dogStride } from './dog.js';
import { createMinds } from './minds.js';
import { createPerson, stride as personStride } from './people.js';
import { between, clamp } from './puppet.js';
import { createBuddy, createRobot } from './robot.js';
import { createStage } from './stage.js';

const TICK_MS = 1000 / 60;

/**
 * Where they are in the first picture, which is 1600 by 1067: the ground under them, how many pixels a unit of their
 * drawing is, their pose and the way they face.
 */
const PICTURE = {
  w: 1600,
  h: 1067,
  // Which part of it shows where it does not fit, as in home-sections.css
  wide: [0.5, 0.5],
  phone: [0.47, 1],
  bun: { x: 392, y: 378, big: 1.85, pose: 'dangle', dir: 1 },
  robot: { x: 238, y: 556, big: 1.45, pose: 'fly', dir: 1 },
  glasses: { x: 330, y: 942, big: 2, pose: 'lotus', dir: 1 },
  red: { x: 740, y: 958, big: 2, pose: 'prone', dir: -1 },
  blue: { x: 1215, y: 930, big: 2.2, pose: 'stand', dir: -1 },
  beanie: { x: 1440, y: 880, big: 1.9, pose: 'dangle', dir: -1 },
  dog: { x: 1218, y: 1020, big: 1.7, pose: 'sit', dir: 1 },
};
const ORDER = ['blue', 'red', 'bun', 'dog', 'glasses', 'robot', 'beanie'];

let stage = null;
let minds = null;
let buddy = null;
let going = false;
let running = false;

function cast(small) {
  const person = (name) => createActor(stage, { name, kind: 'person', make: (g) => createPerson(g, name), size: small ? 0.4 : 0.5, grip: 122, wide: 44, stride: personStride, jumps: { up: 560, down: 2000 }, pace: { walk: small ? 0.75 : 0.95, run: small ? 2.1 : 2.7 } });
  return ORDER.map((name) => {
    if (name === 'dog') return createActor(stage, { name, kind: 'dog', make: createDog, size: small ? 0.4 : 0.5, grip: 60, wide: 40, stride: dogStride, jumps: { up: 220, down: 420 }, pace: { walk: small ? 0.9 : 1.1, run: small ? 2.7 : 3.4 } });
    if (name === 'robot') return createActor(stage, { name, kind: 'robot', make: createRobot, size: small ? 0.42 : 0.52, grip: 60, wide: 40, stride: () => 60, jumps: { up: 2000, down: 2000 }, pace: { walk: 1, run: 2 } });
    const one = person(name);
    one.likes = minds.likes[name];
    return one;
  });
}

// ---------- The small one behind the girl in the hat ----------

/** It hops along the way she went, and stops a little behind her. */
function createFollower(owner) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('class', 'crew-one is-out');
  svg.innerHTML = '<g></g>';
  const g = svg.firstChild;
  const body = createBuddy(g);
  const me = { layer: '', x: 0, y: 0, ledge: null, off: 0, hop: 0, hurt: 0, trail: [], svg };
  const place = (layer, x, y) => {
    if (me.layer !== layer) stage.layer[layer].appendChild(svg);
    Object.assign(me, { layer, x, y });
  };
  const inLayer = (who) => ({ layer: who.layer, x: who.x + (who.layer === 'page' ? stage.scroll.x : 0), y: who.y + (who.layer === 'page' ? stage.scroll.y : 0), ledge: who.ledge, off: who.off });

  me.tick = () => {
    svg.classList.toggle('is-out', owner.away || owner.grow > 1.3);
    if (owner.away || owner.grow > 1.3) {
      me.trail = [];
      me.ledge = null;
      return;
    }
    me.hurt *= 0.9;
    if (owner.ledge && owner.ledge === me.ledge && stage.look(me.ledge) && stage.holds(me.ledge, me.ledge.box.left + me.off)) {
      me.trail = [];
      const wide = me.ledge.box.right - me.ledge.box.left;
      let goal = owner.off - owner.dir * 34;
      if (me.ledge.el && (goal < 14 || goal > wide - 14)) goal = owner.off + owner.dir * 40;
      const d = goal - me.off;
      const v = Math.abs(d) > 10 || me.hop > 0 ? clamp(d * 0.09, -2.6, 2.6) : 0;
      me.off += v;
      me.hop = v || me.hop > 0 ? (me.hop + 0.06) % 1 : 0;
      if (!v && me.hop < 0.07) me.hop = 0;
      place(me.ledge.el ? 'page' : 'screen', me.ledge.box.left + me.off + (me.ledge.el ? stage.scroll.x : 0), me.ledge.box.top - owner.lift * 1.7 + (me.ledge.el ? stage.scroll.y : 0));
      return;
    }
    me.trail.push(inLayer(owner));
    if (me.trail.length < 16) return;
    for (let i = 0; i < (me.trail.length > 40 ? 3 : 1); i++) {
      const at = me.trail.shift();
      place(at.layer, at.x, at.y);
      if (at.ledge && at.ledge === owner.ledge) {
        me.ledge = at.ledge;
        me.off = at.off;
        break;
      }
      me.ledge = null;
    }
  };
  me.draw = (part) => {
    svg.style.transform = `translate3d(${me.x.toFixed(1)}px, ${me.y.toFixed(1)}px, 0)`;
    g.setAttribute('transform', `scale(${(owner.size * 0.92).toFixed(2)})`);
    body.draw(stage.now + part, Math.sin(me.hop * Math.PI), me.hurt);
  };
  svg.addEventListener('click', () => {
    me.hurt = 1;
    me.hop = 0.05;
    stage.bit(me.x - (me.layer === 'page' ? stage.scroll.x : 0), me.y - 50 * owner.size - (me.layer === 'page' ? stage.scroll.y : 0), { text: '♥', colour: '#a98cf2' });
  });
  stage.layer.screen.appendChild(svg);
  return me;
}

// ---------- The mouse ----------

function onMove(e) {
  if (!stage) return;
  if (e.pointerType !== 'touch') Object.assign(stage.mouse, { x: e.clientX, y: e.clientY, since: 0 });
  const one = stage.cast.find((who) => who.grab);
  if (!one) return;
  const { grab } = one;
  if (!one.held && Math.hypot(e.clientX - grab.x, e.clientY - grab.y) > 6) {
    one.into('screen');
    one.ledge = null;
    one.air = null;
    one.mind = null;
    one.goal = null;
    one.gaze = null;
    one.free = false;
    one.strapped = false;
    one.leaving = false;
    one.grow = 1;
    one.held = {};
    one.be('held', 8);
    one.svg.classList.add('is-held');
  }
  if (one.held) {
    Object.assign(one.held, { x: e.clientX, y: e.clientY });
    grab.path.push([stage.now, e.clientX, e.clientY]);
    if (grab.path.length > 6) grab.path.shift();
  }
}

function onUp() {
  const one = stage && stage.cast.find((who) => who.grab);
  if (!one) return;
  const { path } = one.grab;
  one.grab = null;
  if (!one.held) return;
  one.held = null;
  one.dropped = performance.now();
  one.svg.classList.remove('is-held');
  const [a, b] = [path[0], path[path.length - 1]];
  const ticks = Math.max(1, stage.now - a[0]);
  one.fall(clamp((b[1] - a[1]) / ticks, -14, 14), clamp((b[2] - a[2]) / ticks, -14, 8));
  one.mind = minds.dropped(one);
}

function listen(one) {
  const body = one.svg.querySelector('[data-p="all"]');
  body.addEventListener('pointerdown', (e) => {
    // A finger on it may be on its way to scroll the page
    if (e.pointerType === 'touch' || e.button || going || one.grow > 1) return;
    e.preventDefault();
    one.grab = { x: e.clientX, y: e.clientY, path: [[stage.now, e.clientX, e.clientY]] };
  });
  body.addEventListener('click', () => {
    if (going || one.leaving || one.held || one.grow > 1 || performance.now() - (one.dropped || 0) < 250) return;
    if (one.air && one.air.kind !== 'fly') return;
    one.mind = minds.poked(one);
  });
}

// ---------- Who is on the page ----------

function sendOff(one) {
  one.since = stage.now;
  one.leaving = true;
  one.mind = (function* () {
    yield* minds.leave(one, true);
    one.leaving = false;
    one.since = stage.now;
  })();
}

/** A small window has room for some of them at a time. The others wait outside, and take turns. */
function takeTurns() {
  const room = stage.w < 640 ? 4 : stage.w < 1000 ? 5 : 7;
  const here = stage.cast.filter((who) => !who.away && !who.leaving);
  const out = stage.cast.filter((who) => who.away && !who.leaving).sort((a, b) => (a.since || 0) - (b.since || 0));
  const quiet = here.filter((who) => who.ledge && !who.held).sort((a, b) => (a.since || 0) - (b.since || 0));
  if (here.length > room || (out.length && here.length === room && stage.now - (quiet[0] ? quiet[0].since || 0 : 0) > 1500)) {
    const one = quiet[0];
    if (!one) return;
    sendOff(one);
  } else if (here.length < room && out.length) {
    out[0].since = stage.now;
    out[0].mind = minds.enter(out[0]);
  }
}

// ---------- The film ----------

const PLAY = '<path d="M7 4.6 C7 3.4 8.3 2.7 9.3 3.3 L19.6 9.8 C20.6 10.4 20.6 11.8 19.6 12.4 L9.3 18.9 C8.3 19.5 7 18.8 7 17.6 Z" fill="currentColor"/>';
const STOP = '<path d="M6 6 L17 17 M17 6 L6 17" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"/>';
const ROUND = 'M29 2 H38 A18 18 0 0 1 56 20 V38 A18 18 0 0 1 38 56 H20 A18 18 0 0 1 2 38 V20 A18 18 0 0 1 20 2 Z';

const VOICE = '<path d="M4 9 H7.5 L12.5 5 V19 L7.5 15 H4 Z" fill="currentColor" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>';
const HEARD = `${VOICE}<path d="M16 9 C17.6 10.6 17.6 13.4 16 15 M18.6 6.4 C21.8 9.6 21.8 14.4 18.6 17.6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>`;
const MUTED = `${VOICE}<path d="M16.4 9.4 L21.6 14.6 M21.6 9.4 L16.4 14.6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>`;
const QUIET = 'cfd-films-muted';

let audio = null;
let muted = false;
try {
  muted = localStorage.getItem(QUIET) === '1';
} catch (e) { /* then it is heard */ }

/**
 * Gets the sound ready. This has to happen in the click itself, before the film has been fetched, or a phone stays
 * silent. The sound goes along with what somebody already listens to, and follows the mute switch of an iPhone.
 */
function wake() {
  const Audio = window.AudioContext || window.webkitAudioContext;
  if (muted || !Audio) return;
  try {
    if (navigator.audioSession) navigator.audioSession.type = 'ambient';
    if (!audio) audio = new Audio();
    if (audio.state !== 'running') audio.resume();
    const nothing = audio.createBufferSource();
    nothing.buffer = audio.createBuffer(1, 1, audio.sampleRate);
    nothing.connect(audio.destination);
    nothing.start();
  } catch (e) {
    audio = null; // the film is fine without it
  }
}

/** The sound card may sleep: while a menu is open, in a hidden tab, and when the film is over. */
function hold(on) {
  if (!audio || audio.state === 'closed') return;
  if (on) audio.suspend();
  else if (!muted) audio.resume();
}
document.addEventListener('visibilitychange', () => {
  if (stage && stage.show) hold(document.hidden);
});

let strip = null; // the line for the captions
let speaker = null;
let more = null; // link to film.codefrydev.in after a show ends
let moreTimer = null;
let dusk = null; // the light over the page
let button = null;
let rogueFetching = false;
let seen = false; // the film has been on since the page was opened

function summonRogue() {
  if (!stage || going) return;
  if (window.cfdRogue) {
    window.cfdRogue.come(stage);
    return;
  }
  const host = document.getElementById('ladybug-container');
  const src = host && host.getAttribute('data-rogue');
  if (!src || rogueFetching) return;
  rogueFetching = true;
  const s = document.createElement('script');
  s.src = src;
  s.onload = () => {
    rogueFetching = false;
    if (stage && !going && window.cfdRogue) {
      window.cfdRogue.come(stage);
    }
  };
  s.onerror = () => {
    rogueFetching = false;
    s.remove();
  };
  document.body.appendChild(s);
}

function hideMore() {
  clearTimeout(moreTimer);
  moreTimer = null;
  if (more) more.classList.remove('is-open');
}

function showMore() {
  if (!more) return;
  clearTimeout(moreTimer);
  more.style.top = `${headerBottom()}px`;
  more.classList.add('is-open');
  moreTimer = setTimeout(() => {
    if (more && (more.matches(':hover') || more.contains(document.activeElement))) return;
    hideMore();
  }, 10000);
}

function createCinema() {
  const add = (tag, name) => {
    const el = document.createElement(tag);
    el.className = name;
    document.body.appendChild(el);
    return el;
  };
  strip = add('div', 'crew-strip');
  strip.innerHTML = '<span aria-hidden="true"></span><button type="button"><svg viewBox="0 0 24 24" aria-hidden="true"></svg></button>';
  speaker = strip.lastChild;
  speaker.addEventListener('click', () => {
    muted = !muted;
    try {
      localStorage.setItem(QUIET, muted ? '1' : '0');
    } catch (e) { /* only for this visit, then */ }
    wake();
    window.cfdFilm.hear(!muted, audio);
    label();
  });
  more = add('div', 'crew-more');
  more.setAttribute('role', 'status');
  more.innerHTML = '<a href="https://film.codefrydev.in/" target="_blank" rel="noopener noreferrer">6 more films, Live TV &amp; cast → CodeFryDev Cinema</a><button type="button" aria-label="Close">×</button>';
  more.lastChild.addEventListener('click', hideMore);
  more.addEventListener('mouseleave', () => {
    if (more.classList.contains('is-open')) moreTimer = setTimeout(hideMore, 3500);
  });
  more.addEventListener('mouseenter', () => clearTimeout(moreTimer));
  dusk = add('div', 'crew-dusk');
  button = add('button', 'crew-play');
  button.type = 'button';
  button.innerHTML = `<svg class="crew-play__line" viewBox="0 0 58 58" preserveAspectRatio="none" aria-hidden="true"><path d="${ROUND}" fill="none" stroke="#ffc83d" stroke-width="3" pathLength="100" stroke-dasharray="100 100" stroke-dashoffset="100"/></svg><svg viewBox="0 0 24 22" aria-hidden="true"></svg><span></span>`;
  button.addEventListener('click', () => {
    button.classList.remove('is-new');
    if (stage.show) {
      window.cfdFilm.stop();
      return;
    }
    wake();
    startFilm();
  });
  const chat = document.querySelector('#cfd-mobile-dock [data-chat-open]');
  if (chat && stage.bar) chat.after(button);
  label();
}

function label() {
  const on = !!stage.show;
  document.documentElement.classList.toggle('crew-show', on);
  button.children[1].innerHTML = on ? STOP : PLAY;
  button.lastChild.textContent = on ? 'Skip' : seen ? 'Next' : 'Film';
  button.setAttribute('aria-label', on ? 'Skip the film' : seen ? 'Play another short film' : 'Play a short film');
  button.title = on ? '' : 'Play a short film';
  speaker.firstChild.innerHTML = muted ? MUTED : HEARD;
  speaker.setAttribute('aria-label', muted ? 'Turn the sound on' : 'Turn the sound off');
  if (!on) strip.firstChild.textContent = '';
  stage.scan();
}

/** The line round the button: how much of the film is over. */
function progress(part) {
  button.querySelector('.crew-play__line path').setAttribute('stroke-dashoffset', (100 - part * 100).toFixed(1));
}

const headerBottom = () => stage.sky - (stage.show ? (stage.w < 640 ? 34 : 38) : 0);

let invited = false;
let next; // a film by name, for trying one out: cfdCrew.film('gravity')
let fetching = false;
function startFilm() {
  if (window.cfdFilm) {
    if (stage && !going && !stage.show) roll();
    return;
  }
  const src = document.getElementById('ladybug-container').getAttribute('data-film');
  if (!src || fetching) return;
  fetching = true;
  const s = document.createElement('script');
  s.src = src;
  s.onload = () => {
    fetching = false;
    startFilm();
  };
  s.onerror = () => {
    fetching = false;
    s.remove();
  };
  document.body.appendChild(s);
}

/**
 * Everybody to their seats, at both sides of the window. A small one has two seats, on the floor and on the button, and
 * the others go for a walk. What is left between the seats is for the film.
 */
function roll() {
  const here = stage.cast.filter((one) => !one.away || one.leaving);
  const small = stage.w < 640;
  const step = Math.max(46, stage.w * 0.05);
  const left = Math.max(24, stage.w * 0.03);
  const right = stage.w - 112;
  const wings = small ? [40, stage.w - 90] : [left + step * 2.8, right - step * 2.8];
  const seat = {};
  hideMore();
  seen = true;
  stage.show = { at: () => null, cheers: 0, big: false, drawing: false };
  if (window.cfdLadybug) window.cfdLadybug.fast(true);
  let taken = 0;
  const place = () => {
    const row = Math.floor(taken / 2);
    const off = small ? 20 : taken % 2 ? right - row * step : left + row * step;
    if (small && taken === 1) return { ledge: { el: button, fixed: true, box: null, seen: -1 }, off: 29 };
    taken += 1;
    return { ledge: stage.floor, off };
  };
  ['glasses', 'red', 'bun', 'beanie', 'blue', 'dog', 'robot'].forEach((name) => {
    const one = here.find((who) => who.name === name);
    if (!one || one.held) return;
    if (small && !['glasses', 'red'].includes(name)) {
      if (!one.leaving) sendOff(one);
      return;
    }
    one.leaving = false;
    seat[name] = place();
    one.mind = minds.audience(one, seat[name]);
  });
  label();
  progress(0);
  const find = (name) => stage.cast.find((one) => one.name === name && !one.away && !one.leaving);
  window.cfdFilm.play(
    {
      stage,
      small,
      wings,
      /** Everybody is in a seat, or off the stage. Until then the film waits. */
      seated: () => stage.cast.every((one) => one.away || one.strapped || (one.leaving && !one.air && !(one.ledge && one.ledge.el))),
      progress,
      audio: muted ? null : audio,
      hold,
      caption: (text) => (strip.firstChild.textContent = text),
      watch: (at) => (stage.show.at = at),
      say: (name, text, ticks) => find(name) && find(name).say(text, ticks),
      react(big) {
        stage.show.cheers += 1;
        stage.show.big = !!big;
      },
      /** The red-haired girl goes to draw at x, or stops. The answer tells whether she is there. */
      draw(x) {
        const red = find('red');
        stage.show.drawing = x !== null;
        if (x === null || !red) return () => true;
        let there = false;
        red.mind = minds.artist(red, x, seat.red || { ledge: stage.floor, off: 30 }, () => (there = true));
        return () => there;
      },
    },
    () => {
      if (!stage) return;
      stage.show = null;
      // The hall rings on for a moment
      setTimeout(() => {
        if (!stage || !stage.show) hold(true);
      }, 1600);
      if (window.cfdLadybug) window.cfdLadybug.fast(false);
      label();
      showMore();
    },
    next
  );
  // Those in the seats are heard as well
  if (stage.show) {
    stage.show.heard = (name, text, x) => window.cfdFilm.seat(name, text, x);
    stage.show.landed = (x, speed) => window.cfdFilm.thump(x, speed);
  }
  next = undefined;
}

function tick() {
  stage.tick();
  if (stage.now % 30 === 2) strip.style.top = `${headerBottom()}px`;
  stage.cast.forEach((one) => {
    if (!one.mind && !going && !one.away) {
      if (one.air && one.air.kind !== 'fly') one.mind = minds.dropped(one);
      else one.mind = stage.show ? minds.audience(one, { ledge: stage.floor, off: one.x < stage.w / 2 ? 26 : stage.w - (stage.w < 640 ? 84 : 112) }) : minds.live(one);
    }
    if (one.lost > one.patience && stage.scroll.still > 20 && !going) {
      one.lost = 0;
      one.leaving = false;
      one.patience = between(20, 170);
      one.mind = minds.back(one);
    }
    one.tick();
  });
  buddy.tick();
  if (going || stage.show) return;
  if (stage.now > 420 && stage.now % 120 === 0) takeTurns();
  // One of them shows where the film is, once, when they have settled
  if (!seen && !invited && stage.now > 620 && stage.scroll.still > 60) {
    const one = stage.cast.find((who) => who.kind === 'person' && who.free && who.ledge && !who.leaving);
    if (one) {
      invited = true;
      button.classList.add('is-new');
      one.mind = minds.invite(one, button.getBoundingClientRect().left - 30);
    }
  }
}

let last = 0;
let owed = 0;
function frame(at) {
  if (!stage) {
    running = false;
    return;
  }
  owed = Math.min(owed + (at - last) / TICK_MS, 5);
  last = at;
  while (owed >= 1 && stage) {
    tick();
    owed -= 1;
    if (going && (stage.cast.every((one) => one.away) || stage.now > going)) finish();
  }
  if (stage) {
    stage.cast.forEach((one) => {
      if (!one.away || !one.drawnAway) one.draw(owed);
      one.drawnAway = one.away;
    });
    buddy.draw(owed);
  }
  requestAnimationFrame(frame);
}

function finish() {
  window.removeEventListener('pointermove', onMove);
  window.removeEventListener('pointerup', onUp);
  window.removeEventListener('pointercancel', onUp);
  hideMore();
  if (window.cfdRogue && window.cfdRogue.isActive()) window.cfdRogue.go();
  [strip, more, dusk, button].forEach((el) => el && el.remove());
  stage.remove();
  if (audio) audio.close();
  audio = null;
  stage = null;
  going = false;
  announce(false);
}

/** Hides the picture, or brings it back. */
function announce(out) {
  document.documentElement.classList.toggle('crew-out', out);
  document.dispatchEvent(new CustomEvent('cfd:crew', { detail: { out } }));
}

/** Where the left top corner of the first picture is, and its scale, or null if the pictures are out of view. */
function picture() {
  const img = document.querySelector('#hero .home-hero__bg-layer.opacity-100 img');
  if (!img) return null;
  const r = img.getBoundingClientRect();
  if (r.bottom < stage.h * 0.45 || r.height < 100) return null;
  const scale = Math.max(r.width / PICTURE.w, r.height / PICTURE.h);
  const [px, py] = stage.w < 640 ? PICTURE.phone : PICTURE.wide;
  return { x: r.left + (r.width - PICTURE.w * scale) * px, y: r.top + (r.height - PICTURE.h * scale) * py, scale };
}

function come() {
  if (stage) return;
  stage = createStage();
  minds = createMinds(stage);
  stage.cast = cast(stage.w < 640 || stage.h < 480);
  invited = seen;
  createCinema();
  buddy = createFollower(stage.cast.find((one) => one.name === 'beanie'));
  summonRogue();
  const from = picture();
  announce(true);
  let late = 8;
  stage.cast.forEach((one) => {
    one.patience = between(20, 170);
    listen(one);
    const at = PICTURE[one.name];
    const x = from && from.x + at.x * from.scale;
    if (from && x > 20 && x < stage.w - 20) {
      one.mind = minds.emerge(one, { ...at, x, y: from.y + at.y * from.scale, big: at.big * from.scale }, late);
      late += 17;
    } else {
      const slow = late;
      one.mind = (function* () {
        for (let i = 0; i < slow; i++) yield;
        yield* minds.enter(one);
      })();
      late += 26;
    }
  });
  window.addEventListener('pointermove', onMove, { passive: true });
  window.addEventListener('pointerup', onUp);
  window.addEventListener('pointercancel', onUp);
  if (running) return;
  running = true;
  requestAnimationFrame((at) => {
    last = at;
    frame(at);
  });
}

function go() {
  if (!stage || going) return;
  if (stage.show) window.cfdFilm.stop();
  if (window.cfdRogue && window.cfdRogue.isActive()) window.cfdRogue.go();
  button.hidden = true;
  button.style.display = 'none';
  going = stage.now + 720;
  stage.cast.forEach((one) => {
    one.held = null;
    one.grab = null;
    if (one.away) one.mind = null;
    else one.mind = minds.leave(one, true);
  });
}

window.cfdCrew = {
  come,
  go,
  film(name) {
    next = name;
    wake();
    startFilm();
  },
};
