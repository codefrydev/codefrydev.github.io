/**
 * The cinema: plays a short film on the page, over the cards and the title. The crew (js/crew/) fetches this file when
 * the button is pressed, and sits and watches. Everything a film breaks is put back at the end, or at once when somebody
 * presses Skip.
 *
 * All of the sound is made in sound/, while the film runs.
 *
 * The films are in films/. Each of them throws dice for who comes, what they say and how it ends, and all of them have
 * been on before one is shown again.
 */
import { clamp, mix, oneOf, ramp, TAU } from '../crew/puppet.js';
import { CAST } from './cast.js';
import * as copyPaste from './films/copy-paste.js';
import * as gravity from './films/gravity.js';
import * as oneLine from './films/one-line.js';
import * as titleFight from './films/title-fight.js';
import * as twoHoles from './films/two-holes.js';
import { createMoves, wait } from './moves.js';
import { arrow, drawBefore, drawBehind, FONT, text as write } from './props.js';
import { createSound } from './sound/index.js';
import { createStick } from './stick.js';
import { createWreck } from './wreck.js';

const TICK_MS = 1000 / 60;
const FILMS = { 'one-line': oneLine, 'copy-paste': copyPaste, gravity, 'two-holes': twoHoles, 'title-fight': titleFight };
const SEEN = 'cfd-films-seen';

/** The next film: one that has not been on yet. Once all of them have, it starts over, but not with the last one. */
function choose() {
  const names = Object.keys(FILMS);
  let seen = [];
  try {
    seen = JSON.parse(localStorage.getItem(SEEN)) || [];
  } catch (e) { /* then it is their first */ }
  let left = names.filter((name) => !seen.includes(name));
  if (!left.length) {
    left = names.filter((name) => name !== seen[seen.length - 1]);
    seen = [];
  } else if (!seen.length) left = [names[0]]; // how it all began
  const name = oneOf(left);
  try {
    localStorage.setItem(SEEN, JSON.stringify([...seen, name]));
  } catch (e) { /* no matter */ }
  return name;
}

let film = null;

/** name: one of FILMS, or nothing for the next one. */
function play(crew, done, name) {
  if (film) return;
  const key = FILMS[name] ? name : choose();
  const show = FILMS[key];
  const { stage } = crew;
  const canvas = document.createElement('canvas');
  canvas.className = 'crew-film';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.appendChild(canvas);
  const g = canvas.getContext('2d');
  const dark = () => document.documentElement.getAttribute('data-theme') === 'dark';

  const chips = []; // small things that fly about
  const words = []; // POW
  const rings = [];
  let later = [];
  const dim = { now: 0, goal: 0 };
  let speed = 1;
  let shaking = 0;
  let rewinding = false;

  /** What the figures and the story know of the world. */
  const world = {
    now: 0,
    pull: 1, // gravity: 1 is down, -1 is up, and 0 is none
    floor: () => stage.floor.box.top,
    roof: () => stage.sky,
    /** Where a thing on the page is, or null when it is in pieces. */
    holds: (el) => (stage.gone.has(el) || !el.isConnected ? null : el.getBoundingClientRect()),
    // Not into the seats
    walls: () => [crew.wings[0] - 18, crew.wings[1] + 18],
    dust(x, y, n) {
      for (let i = 0; i < n; i++) chips.push({ x, y, vx: (Math.random() - 0.5) * 5, vy: -Math.random() * 1.6, r: 3 + Math.random() * 4, life: 26 + Math.random() * 14, t: 0, dust: true });
    },
    burst(x, y, n) {
      for (let i = 0; i < n; i++) {
        const a = Math.random() * TAU;
        const v = 2 + Math.random() * 6;
        chips.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 2, r: 2 + Math.random() * 4, a, life: 40 + Math.random() * 30, t: 0 });
      }
    },
    sound: createSound(null),
    pow(x, y, text) {
      world.sound.pow(text, x);
      words.push({ x: clamp(x, 50, stage.w - 50), y: Math.max(stage.sky + 30, y), text, t: 0, a: (Math.random() - 0.5) * 0.4 });
    },
    ring(x, y) {
      world.sound.ring();
      rings.push({ x, y, t: 0 });
    },
  };

  const scale = stage.h < 480 ? 0.7 : crew.small ? 0.84 : 0.98;
  const sticks = {};
  Object.keys(CAST).forEach((who) => (sticks[who] = createStick(world, CAST[who], scale)));
  const actors = Object.values(sticks);

  film = {
    stage, world, sticks, scale,
    crew: { ...crew, react: (big) => (world.sound.react(big), crew.react(big)) },
    cast: CAST,
    all: () => actors,
    /** One more, who looks like this. */
    extra(look) {
      const one = createStick(world, look, scale);
      one.pitch = 0.8 + Math.random() * 0.45;
      actors.push(one);
      return one;
    },
    wreck: createWreck(stage, world),
    caption(words2) {
      crew.caption(words2);
      world.sound.caption(words2);
    },
    dim(much) {
      dim.goal = much;
      film.isDim = much > 0;
    },
    speed: (much) => (speed = much),
    later: (ticks, what) => later.push({ at: world.now + ticks, what }),
    rewind: (on) => (film.isRewinding = rewinding = on),
    shake(much) {
      shaking = 14 * much;
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      // The sections, not all of the page: what is fixed to the window would lose its place
      document.querySelectorAll('main > section').forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.bottom < 0 || r.top > stage.h || !el.animate) return;
        const d = 7 * much;
        el.animate([{ translate: '0 0' }, { translate: `${d}px ${-d}px` }, { translate: `${-d}px ${d}px` }, { translate: `${d / 2}px ${d / 2}px` }, { translate: '0 0' }], { duration: 340 });
      });
    },
    stop(ended) {
      film.over = true;
      world.sound.stop(ended);
      film.wreck.clear();
      crew.caption('');
      canvas.remove();
      film = null;
      done();
    },
  };
  const me = film;
  world.sound = createSound(crew.audio, film, key);
  /** Sound on or off while it runs. audio: only needed if it was off from the start. */
  me.hear = (on, audio) => {
    if (on && !me.sounds) {
      world.sound = createSound(audio, film, key);
      me.sounds = !!audio;
      if (audio) world.sound.join();
    } else world.sound.loud(on);
  };
  me.sounds = !!crew.audio;
  const script = (function* () {
    film.caption(show.title);
    // They look at whoever moves most
    crew.watch(() => {
      const here = actors.filter((who) => !who.away);
      const one = here[Math.floor(world.now / 90) % Math.max(1, here.length)];
      return one ? one.middle() : null;
    });
    yield* wait(70);
    // It does not begin while somebody is still on the stage
    if (!crew.seated()) film.caption('Please take your seats.');
    for (let t = 0; t < 330 && !crew.seated(); t++) yield;
    yield* show.play(me, createMoves(me));
  })();

  function tick() {
    world.now += 1;
    if (stage.show) stage.show.pull = world.pull; // those in the seats feel it too
    if (world.now % 6 === 0) crew.progress(Math.min(0.99, world.now / show.length));
    const due = later.filter((l) => l.at <= world.now);
    later = later.filter((l) => l.at > world.now);
    due.forEach((l) => l.what());
    const end = script.next().done;
    actors.forEach((who) => who.tick());
    me.wreck.tick();
    dim.now += (dim.goal - dim.now) * 0.08;
    shaking = Math.max(0, shaking - 1);
    [chips, words, rings].forEach((list) => {
      list.forEach((c) => (c.t += 1));
    });
    chips.forEach((c) => {
      c.vy += c.dust ? -0.02 : 0.3 * world.pull;
      c.vx *= 0.97;
      c.x += c.vx;
      c.y += c.vy;
      if (!c.dust && c.y > world.floor()) {
        c.y = world.floor();
        c.vy *= -0.4;
      }
    });
    world.sound.tick();
    keep(chips, (c) => c.t < c.life);
    keep(words, (w) => w.t < 44);
    keep(rings, (r) => r.t < 40);
    if (end) me.stop(true);
  }

  // ---------- The picture ----------

  let ratio = 0;
  function draw(part) {
    const want = Math.min(2, window.devicePixelRatio || 1);
    const w = stage.w;
    const h = stage.h;
    if (canvas.width !== Math.round(w * want) || canvas.height !== Math.round(h * want) || ratio !== want) {
      ratio = want;
      canvas.width = Math.round(w * want);
      canvas.height = Math.round(h * want);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
    }
    const night = dark();
    g.setTransform(ratio, 0, 0, ratio, 0, 0);
    g.clearRect(0, 0, w, h);
    if (dim.now > 0.01) {
      g.fillStyle = `rgba(6, 9, 24, ${dim.now.toFixed(3)})`;
      g.fillRect(0, 0, w, h);
    }
    if (shaking > 0) g.translate((Math.random() - 0.5) * shaking, (Math.random() - 0.5) * shaking);

    rings.forEach((r) => {
      const t = (r.t + part) / 40;
      g.strokeStyle = `rgba(255, 205, 90, ${(1 - t).toFixed(2)})`;
      g.lineWidth = 16 * (1 - t) + 1;
      g.beginPath();
      g.arc(r.x, r.y, t * Math.max(w, h) * 0.8, 0, TAU);
      g.stroke();
    });

    drawBehind(g, me, night);
    if (me.rope) {
      const p = me.rope.who.at(6);
      line(me.rope.x, me.rope.y, mix(p.dx, p.x, part), mix(p.dy, p.y, part), night);
    }
    if (me.thread) {
      const p = me.thread.from.at(6);
      const q = me.thread.to.middle();
      line(p.x, p.y, q.x, q.y, night);
    }

    actors.forEach((who) => who.draw(g, part, night));
    if (sticks.doodle.drawn < 1 && sticks.doodle.pen) pencil(sticks.doodle.pen);

    chips.forEach((c) => {
      const left = 1 - c.t / c.life;
      g.globalAlpha = c.dust ? left * 0.6 : Math.min(1, left * 2);
      g.fillStyle = c.dust ? '#aeb8cd' : night ? '#cbd5f5' : '#5b6785';
      g.beginPath();
      if (c.dust) g.arc(c.x, c.y, c.r * (1.6 - left * 0.6), 0, TAU);
      else {
        const a = c.a + c.t * 0.2;
        [0, 2.1, 4.2].forEach((k, i) => (i ? g.lineTo : g.moveTo).call(g, c.x + Math.cos(a + k) * c.r, c.y + Math.sin(a + k) * c.r));
      }
      g.fill();
    });
    g.globalAlpha = 1;

    if (me.bat) {
      g.save();
      g.translate(me.bat.x, me.bat.y);
      g.rotate(me.bat.a);
      g.fillStyle = night ? '#a9b4d6' : '#2b3040';
      g.beginPath();
      g.moveTo(-13, -3);
      g.quadraticCurveTo(-5, 1, 0, -5);
      g.quadraticCurveTo(5, 1, 13, -3);
      g.quadraticCurveTo(6, 7, 0, 4);
      g.quadraticCurveTo(-6, 7, -13, -3);
      g.fill();
      g.restore();
    }
    if (me.frame) handles(me.frame, night);
    drawBefore(g, me, night);

    words.forEach((k) => {
      const t = k.t + part;
      const s = ramp(t, -2, 5) * (1 + 0.25 * (1 - ramp(t, 3, 10)));
      g.save();
      g.globalAlpha = 1 - ramp(t, 30, 44);
      g.translate(k.x, k.y - t * 0.3);
      g.rotate(k.a);
      g.scale(s, s);
      write(g, k.text.toUpperCase(), 0, 0, `900 ${stage.w < 640 ? 22 : 30}px ${FONT}`, '#ffd23f', '#1b2036', 7);
      g.restore();
    });
    actors.forEach((who) => speech(who, part));
    if (rewinding) {
      g.fillStyle = 'rgba(120, 170, 255, .1)';
      for (let y = (world.now * 7) % 26; y < h; y += 26) g.fillRect(0, y, w, 9);
      write(g, '◀◀', w / 2, (stage.sky + world.floor()) / 2, `900 64px ${FONT}`, '#ffffff', '#1b2036', 9);
    }
  }

  function line(x, y, x2, y2, night) {
    [[night ? '#0f172a' : '#8fa0c0', 3.6], ['#ffffff', 2]].forEach(([colour, width]) => {
      g.strokeStyle = colour;
      g.lineWidth = width;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x2, y2);
      g.stroke();
    });
  }

  function pencil({ x, y }) {
    g.save();
    g.translate(x, y);
    g.rotate(0.6 + Math.sin(world.now * 0.9) * 0.05);
    [['#f2b632', -4, -40, 8, 30], ['#e98a8a', -4, -46, 8, 6]].forEach(([colour, ...box]) => {
      g.fillStyle = colour;
      g.fillRect(...box);
    });
    g.fillStyle = '#f7dcb4';
    g.beginPath();
    g.moveTo(-4, -10);
    g.lineTo(4, -10);
    g.lineTo(0, 0);
    g.fill();
    g.strokeStyle = '#1b2036';
    g.lineWidth = 1.5;
    g.strokeRect(-4, -46, 8, 36);
    g.restore();
  }

  function speech(who, part) {
    const say = who.words;
    if (!say || !say.text || who.away || world.now > say.until) return;
    const t = world.now + part;
    const s = Math.min(ramp(t, say.from - 1, say.from + 6), 1 - ramp(t, say.until - 6, say.until));
    if (s <= 0) return;
    g.font = `700 ${stage.w < 640 ? 13 : 15}px ${FONT}`;
    const w = g.measureText(say.text).width + 22;
    const head = who.at(0);
    const x = clamp(head.x, w / 2 + 8, stage.w - w / 2 - 8);
    const y = Math.max(stage.sky + 46, head.y - (22 * who.tall()) / 95 - 10);
    g.save();
    g.translate(clamp(head.x, 14, stage.w - 14), y);
    g.scale(s, s);
    g.translate(x - clamp(head.x, 14, stage.w - 14), 0);
    g.beginPath();
    g.roundRect(-w / 2, -28, w, 28, 9);
    const tail = clamp(head.x - x, -w / 2 + 14, w / 2 - 14);
    g.moveTo(tail - 5, -1);
    g.lineTo(tail, 8);
    g.lineTo(tail + 6, -1);
    g.fillStyle = '#ffffff';
    g.strokeStyle = '#1b2036';
    g.lineWidth = 2;
    g.stroke();
    g.fill();
    g.fillStyle = '#1b2036';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(say.text, 0, -13.5);
    g.restore();
  }

  /** The box around something that is selected, and the arrow that pulls its corner. */
  function handles({ who }, night) {
    const xs = who.points.map((p) => p.x);
    const ys = who.points.map((p) => p.y);
    const pad = 14 * who.size * scale;
    const [l, r, t, b] = [Math.min(...xs) - pad, Math.max(...xs) + pad, Math.min(...ys) - pad * 1.2, Math.max(...ys) + 3];
    g.strokeStyle = '#2f8bff';
    g.lineWidth = 1.6;
    g.setLineDash([6, 4]);
    g.strokeRect(l, t, r - l, b - t);
    g.setLineDash([]);
    [[l, t], [(l + r) / 2, t], [r, t], [l, (t + b) / 2], [r, (t + b) / 2], [l, b], [(l + r) / 2, b], [r, b]].forEach(([x, y]) => {
      g.fillStyle = '#ffffff';
      g.fillRect(x - 4, y - 4, 8, 8);
      g.strokeRect(x - 4, y - 4, 8, 8);
    });
    arrow(g, r + 2, t + 2, night);
  }

  let last = 0;
  let owed = 0;
  function frame(at) {
    if (me.over) return;
    // It waits while a menu or the search is open over it
    const waits = stage.covered();
    if (waits !== me.waits) crew.hold(waits);
    me.waits = waits;
    world.sound.frame(speed);
    if (!waits) owed = Math.min(owed + ((at - last) / TICK_MS) * speed, 5);
    last = at;
    while (owed >= 1 && !me.over) {
      tick();
      owed -= 1;
    }
    if (me.over) return;
    draw(owed);
    me.wreck.draw(owed);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame((at) => {
    last = at;
    frame(at);
  });
}

function keep(list, test) {
  for (let i = list.length - 1; i >= 0; i--) if (!test(list[i])) list.splice(i, 1);
}

window.cfdFilm = { play, films: Object.keys(FILMS), stop: () => film && film.stop(), hear: (on, audio) => film && film.hear(on, audio), seat: (...who) => film && film.world.sound.seat(...who), thump: (x, speed) => film && film.world.sound.land({ size: 1 }, speed, x) };
