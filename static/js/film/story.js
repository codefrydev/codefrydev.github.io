/**
 * "One Line": a very short film. The red-haired girl draws a stick figure. It comes alive and finds out that a website
 * can be broken, so she draws heroes to stop it, and then a man who only wanted eggs.
 *
 * Every scene is a generator that is asked for a step sixty times a second, as in ../crew/minds.js. The words are all
 * here at the top.
 */
import { clamp, mix, ramp, smooth } from '../crew/puppet.js';
import { GRAVITY, POINT } from './stick.js';

const CAPTIONS = {
  title: 'One Line — a very short film',
  born: 'It began with one line.',
  learns: 'It learned to jump.',
  behind: 'Behind every great website: more divs.',
  cape: 'Cape Guy. Can fly. Cannot brake.',
  night: 'Night Guy. It is two in the afternoon.',
  web: 'Web Guy. Mostly front-end.',
  resize: 'Then it found the resize handle.',
  bald: 'Bald Guy. Only wanted eggs.',
  undo: 'Ctrl + Z',
  end: 'The End. No websites were harmed.',
};

const INK = ['#1b2036', '#eef2ff'];
export const CAST = {
  doodle: { line: INK, head: ['#ffffff', '#1e293b'] },
  cape: { line: ['#2456c9', '#5b8cff'], legs: ['#2456c9', '#5b8cff'], body: ['#2456c9', '#5b8cff'], arms: ['#2456c9', '#5b8cff'], head: '#f3c9a5', eyes: '#1b2036', cape: '#e23b3b', gloves: '#e23b3b' },
  night: { line: ['#2b3040', '#7b86a8'], head: ['#2b3040', '#7b86a8'], eyes: '#ffffff', on: 'ears', cape: ['#171b28', '#4b5575'] },
  web: { line: ['#d32f3a', '#f0525c'], legs: ['#2b57c4', '#5b8cff'], body: ['#d32f3a', '#f0525c'], arms: ['#d32f3a', '#f0525c'], head: ['#d32f3a', '#f0525c'], eyes: '#ffffff', on: 'web' },
  bald: { line: ['#c99a10', '#f2c94c'], body: ['#e0ae1a', '#f2c94c'], legs: ['#e0ae1a', '#f2c94c'], arms: ['#e0ae1a', '#f2c94c'], head: '#f7d3b2', eyes: '#1b2036', cape: ['#f4f5f8', '#ffffff'], gloves: '#d8453c' },
};

export function* wait(ticks) {
  for (let i = 0; i < ticks; i++) yield;
}

/** Several things at the same time, until the last of them is done. */
function* together(...tracks) {
  let left = tracks;
  while (left.length) {
    left = left.filter((t) => !t.next().done);
    if (left.length) yield;
  }
}

export function* story(film) {
  const { stage, wreck, sticks, world } = film;
  const { doodle, cape, night, web, bald } = sticks;
  const { crew } = film;
  const S = film.scale;
  const small = stage.w < 640;
  const floor = () => world.floor();
  const X = (part) => mix(small ? 30 : stage.w * 0.2, small ? stage.w - 30 : stage.w * 0.8, part);
  const say = (who, text, ticks) => who.say(text, ticks);
  const chest = (who) => who.middle();

  // ---------- What they can do ----------

  function* walk(who, to, pace = 1.5) {
    pace *= S;
    let v = 0;
    while (Math.abs(to - who.x) > pace) {
      who.dir = to > who.x ? 1 : -1;
      v += (pace - v) * 0.12;
      who.x += who.dir * v;
      who.run = clamp((v / S - 2) / 2, 0, 1);
      who.phase += v / S / who.size / mix(44, 84, who.run);
      who.be('walk', 5);
      yield;
    }
    who.be('stand', 7);
  }

  /** A jump to a place, and down on the feet. */
  function* leap(who, x, y, high = 50) {
    who.be('crouch', 5);
    yield* wait(8);
    const from = { x: who.x, y: who.y };
    const up = Math.max(0, from.y - y) + high * S;
    const down = Math.max(0, y - from.y) + high * S;
    const lasts = Math.sqrt((2 * up) / GRAVITY) + Math.sqrt((2 * down) / GRAVITY);
    const b = (Math.sqrt(up) + Math.sqrt(down)) ** 2 / 4;
    if (Math.abs(x - from.x) > 3) who.dir = x > from.x ? 1 : -1;
    who.be('jump', 5);
    for (let t = 1; t <= lasts; t++) {
      const u = t / lasts;
      who.x = mix(from.x, x, u);
      who.y = mix(from.y, y, u) - 4 * b * u * (1 - u);
      yield;
    }
    who.x = x;
    who.y = y;
    who.be('crouch', 3);
    world.dust(x, y, 3);
    yield* wait(7);
    who.be('stand', 6);
  }

  /** Through the air to a place, without falling. */
  function* fly(who, x, y, ticks, pose = 'fly') {
    const from = { x: who.x, y: who.y };
    if (Math.abs(x - from.x) > 3) who.dir = x > from.x ? 1 : -1;
    who.be(pose, 8);
    for (let t = 1; t <= ticks; t++) {
      const u = pose === 'fly' ? (t / ticks) ** 1.6 : smooth(t / ticks);
      who.x = mix(from.x, x, u);
      who.y = mix(from.y, y, u);
      yield;
    }
  }

  /** One hits another. how: 'punch' or 'kick'. */
  function* blow(a, b, how, vx, vy, word) {
    a.dir = b.x > a.x ? 1 : -1;
    a.again(how);
    yield* wait(11);
    const c = chest(b);
    world.pow(c.x, c.y - 20 * S, word);
    world.burst(c.x, c.y, 7);
    if (vx || vy) b.hit(vx * a.dir * S, vy * S, 0.8);
    yield* wait(15);
  }

  /** Throws a limp one so that it gets to a place in this many ticks. */
  const hurl = (who, x, y, ticks, spin = 0.4) => {
    const from = who.at(POINT.HIP);
    who.hit((x - from.x) / ticks, (y - from.y) / ticks - (GRAVITY * ticks) / 2, spin);
  };

  function* up(who, after = 30) {
    yield* wait(after);
    who.rise();
    yield* wait(42);
    who.be('stand', 10);
  }

  // Things to break, the ones it can jump on to first
  const props = () => wreck.things().map((el) => ({ el, r: el.getBoundingClientRect() }));
  const middle = (r) => ({ x: (r.left + r.right) / 2, y: (r.top + r.bottom) / 2 });
  const big = (list) => list.sort((a, b) => b.r.width * b.r.height - a.r.width * a.r.height)[0];

  // ---------- 1. One line ----------

  film.caption(CAPTIONS.title);
  crew.watch(() => (doodle.away ? null : chest(doodle)));
  yield* wait(60);
  const home = X(small ? 0.4 : 0.3);
  // She may have to come down from a card first
  const ready = crew.draw(home - (small ? 62 : 74) * S);
  for (let t = 0; t < 270 && !ready(); t++) yield;
  yield* wait(46);
  film.caption(CAPTIONS.born);
  doodle.put(home, floor(), 1);
  for (doodle.drawn = 0; doodle.drawn < 1; doodle.drawn += 0.0085) yield;
  doodle.drawn = 1;
  world.burst(home, floor() - 45 * S, 8);
  yield* wait(24);
  doodle.be('look', 14);
  yield* wait(75);
  doodle.be('wave', 9);
  say(doodle, 'hi.', 70);
  yield* wait(80);
  doodle.be('stand', 8);

  // ---------- 2. It learns ----------

  film.caption(CAPTIONS.learns);
  yield* leap(doodle, doodle.x + 20 * S, floor(), 60);
  const list = props();
  // In the middle of the window, away from the seats
  const perch = big(list.filter(({ r }) => r.width > 90 && r.top > stage.sky + 100 * S && r.left < X(0.5) && r.right > X(0.34)));
  if (perch) {
    const x = clamp(X(0.42), perch.r.left + 34, perch.r.right - 34);
    yield* walk(doodle, clamp(x - 60 * S, 24, stage.w - 24), 2.6);
    yield* leap(doodle, x, perch.r.top, 40);
    yield* wait(16);
    doodle.again('stomp');
    yield* wait(15);
    stage.nudge(perch.el, 'dip');
    say(doodle, '?', 40);
    yield* wait(36);
    doodle.again('stomp');
    yield* wait(15);
    wreck.crack(perch.el, x, perch.r.top);
    world.pow(x, perch.r.top - 6, 'crack');
    crew.say('glasses', '!', 60);
    yield* wait(44);
    say(doodle, 'he he', 46);
    yield* wait(40);
    yield* together(leap(doodle, x, perch.r.top, 34), (function* () {
      yield* wait(33);
      wreck.shatter(perch.el, x, perch.r.top, 4);
      doodle.hit(0.6, 2, 1.4);
    })());
    doodle.hit(0.8, 3, 1);
    crew.say('bun', 'my card!', 80);
    yield* up(doodle, 74);
    say(doodle, 'again!', 70);
    doodle.be('cheer', 7);
    yield* wait(62);
  }

  // ---------- 3. A look behind ----------

  const holeAt = { x: X(0.4) + 52 * S, y: floor() - 58 * S };
  yield* walk(doodle, holeAt.x - 52 * S, 2);
  doodle.dir = 1;
  doodle.again('punch');
  yield* wait(11);
  wreck.hole(holeAt.x, holeAt.y, 46 * S);
  world.pow(holeAt.x, holeAt.y - 40 * S, 'crunch');
  world.burst(holeAt.x, holeAt.y, 14);
  yield* wait(26);
  film.caption(CAPTIONS.behind);
  doodle.be('look', 10);
  yield* wait(50);
  say(doodle, 'divs?', 80);
  yield* wait(84);
  say(doodle, 'only divs.', 80);
  doodle.be('shrug', 9);
  yield* wait(76);

  // ---------- 4. Cape Guy ----------

  crew.say('red', 'uh oh', 70);
  crew.draw(null);
  film.caption(CAPTIONS.cape);
  cape.put(stage.w + 60, stage.sky + 120 * S, -1);
  yield* fly(cape, X(0.86), stage.sky + 190 * S, 46);
  cape.be('hover', 10);
  yield* wait(20);
  say(cape, 'Never fear!', 90);
  doodle.dir = 1;
  doodle.be('stand', 6);
  yield* wait(100);
  const wall = { x: Math.max(52, X(0.06)), y: floor() - 34 * S };
  yield* together(
    (function* () {
      yield* fly(cape, doodle.x + 60 * S, floor() - 48 * S, 34);
      yield* fly(cape, wall.x, wall.y, 13);
      cape.be('splat', 2);
      yield* wait(7);
      const c = chest(cape);
      wreck.hole(c.x, c.y, 66 * S, cape.outline(c.x, c.y));
      world.pow(c.x, c.y - 50 * S, 'splat');
      world.burst(c.x, c.y, 14);
      cape.away = true;
    })(),
    (function* () {
      yield* wait(24);
      doodle.be('duck', 5);
      yield* wait(28);
      doodle.be('stand', 9);
    })()
  );
  crew.react();
  yield* wait(24);
  doodle.dir = -1;
  yield* wait(24);
  say(doodle, 'bye.', 60);
  yield* wait(64);

  // ---------- 5. Night Guy ----------

  film.dim(0.5);
  film.caption(CAPTIONS.night);
  doodle.dir = 1;
  const land = clamp(doodle.x + 120 * S, 60, stage.w - 40);
  night.put(land, stage.sky - 20, -1);
  night.be('jump', 1);
  for (let v = 0; night.y < floor(); v += GRAVITY) {
    night.y = Math.min(floor(), night.y + v);
    yield;
  }
  night.be('crouch', 3);
  world.dust(land, floor(), 5);
  yield* wait(46);
  night.be('crossed', 12);
  yield* wait(28);
  say(night, 'I am the ni—', 34);
  yield* walk(doodle, night.x - 44 * S, 4);
  yield* wait(4);
  night.words = null;
  film.dim(0);
  yield* blow(doodle, night, 'kick', 7, -5, 'bonk');
  crew.react();
  yield* up(night, 50);
  night.dir = -1;
  say(night, 'I have a budget.', 80);
  night.be('guard', 8);
  yield* wait(84);
  // They trade blows, and nobody gets through
  yield* walk(night, doodle.x + 46 * S, 3.4);
  for (const [a, b, how] of [[night, doodle, 'punch'], [doodle, night, 'kick'], [night, doodle, 'kick'], [doodle, night, 'punch']]) {
    b.be(Math.random() < 0.5 ? 'duck' : 'guard', 4);
    a.again(how);
    yield* wait(12);
    world.burst((a.x + b.x) / 2, floor() - 50 * S, 3);
    yield* wait(10);
    a.be('guard', 4);
  }
  // What he throws comes back, but not to him
  yield* leap(night, clamp(night.x + 60 * S, 40, stage.w - 40), floor(), 40);
  night.dir = -1;
  night.again('throw');
  yield* wait(10);
  const bat = (film.bat = { x: night.x - 20 * S, y: floor() - 60 * S, a: 0 });
  const start = { ...bat };
  cape.put(wall.x, floor(), 1);
  cape.be('crouch', 1);
  yield* together(
    (function* () {
      const far = wall.x - 10 * S;
      for (let t = 0; t <= 74; t++) {
        const u = t / 74;
        bat.x = mix(start.x, far, Math.sin(u * Math.PI * 0.86) / Math.sin(Math.PI * 0.86) > 1 ? 1 : Math.sin(u * Math.PI * 0.5));
        bat.y = start.y - Math.sin(u * Math.PI) * 120 * S + 6 * u;
        bat.a += 0.5;
        yield;
      }
    })(),
    (function* () {
      yield* wait(12);
      doodle.be('duck', 5);
      yield* wait(20);
      doodle.be('stand', 7);
      doodle.dir = -1;
      cape.be('stand', 8);
      say(cape, 'I am fine.', 40);
    })()
  );
  film.bat = null;
  world.pow(wall.x, floor() - 80 * S, 'clonk');
  cape.hit(-2 * S, -5 * S, 1);
  crew.react();
  yield* wait(20);
  night.be('palm', 9);
  yield* wait(56);

  // ---------- 6. Web Guy ----------

  film.caption(CAPTIONS.web);
  const hook = { x: clamp(doodle.x + 70 * S, 60, stage.w - 60), y: stage.sky };
  const long = floor() - stage.sky - 104 * S;
  web.put(hook.x + long * 0.8, stage.sky + long * 0.55, -1);
  web.be('swing', 1);
  film.rope = { x: hook.x, y: hook.y, who: web };
  say(web, 'I do the web!', 70);
  let a = small ? 0.75 : 1.05;
  let va = 0;
  let struck = false;
  doodle.dir = 1;
  for (let t = 0; t < 400; t++) {
    va += (-GRAVITY / long) * Math.sin(a) * 1.5;
    a += va;
    // His hand is on the rope
    web.roll = -a * -1;
    const hand = { x: hook.x + Math.sin(a) * long, y: hook.y + Math.cos(a) * long };
    web.x = hand.x;
    web.y = hand.y + 98 * S;
    const c = chest(doodle);
    if (!struck && Math.hypot(web.x - c.x, web.y - 40 * S - c.y) < 62 * S) {
      struck = true;
      world.pow(c.x, c.y - 24 * S, 'thwip');
      world.burst(c.x, c.y, 8);
      const target = big(props().filter(({ r }) => r.width > 60));
      if (target) {
        const to = middle(target.r);
        hurl(doodle, to.x, to.y, 34);
        film.later(33, () => {
          wreck.shatter(target.el, to.x, to.y, 8);
          world.pow(to.x, to.y, 'smash');
          doodle.hit(0, 1, 0.5);
        });
      } else doodle.hit(-8 * S, -9 * S, 0.6);
    }
    if (struck && va > 0) break;
    yield;
  }
  film.rope = null;
  web.roll = 0;
  web.be('jump', 8);
  crew.react();
  for (let v = 0; web.y < floor(); v += GRAVITY) {
    web.y = Math.min(floor(), web.y + v);
    yield;
  }
  yield* wait(50);
  web.be('stand', 7);
  yield* wait(20);
  doodle.rise();
  doodle.tied = 0.01;
  film.thread = { from: web, to: doodle };
  web.dir = doodle.x > web.x ? 1 : -1;
  web.be('punch', 5);
  for (let t = 0; t < 34; t++) {
    doodle.tied = Math.min(1, t / 26);
    yield;
  }
  film.thread = null;
  doodle.be('tied', 8);
  cape.rise();
  yield* wait(26);
  // A picture for the papers
  const spots = [0.42, 0.55, 0.68].map(X);
  const line = [web, night, cape].sort((p, q) => p.x - q.x);
  yield* together(...line.map((who, i) => walk(who, spots[i], 2.6)));
  line.forEach((who) => {
    who.dir = 1;
    who.be('hero', 9);
  });
  say(line[1], 'Teamwork!', 80);
  yield* wait(50);
  say(night, 'I work alone.', 80);
  yield* wait(100);

  // ---------- 7. The resize handle ----------

  film.caption(CAPTIONS.resize);
  doodle.x = clamp(doodle.x, 60 * S, stage.w - 60 * S);
  const largest = clamp(((floor() - stage.sky) * 0.72) / (95 * S), 1.8, 4);
  film.frame = { who: doodle, t: 0 };
  yield* wait(48);
  doodle.be('look', 8);
  yield* wait(26);
  const to = X(small ? 0.24 : 0.2);
  const where = doodle.x;
  for (let t = 1; t <= 96; t++) {
    const u = smooth(t / 96);
    doodle.size = mix(1, largest, u);
    doodle.x = mix(where, to, u);
    if (t === 40) {
      doodle.tied = 0;
      world.pow(doodle.x, floor() - 60 * S, 'snap');
      doodle.be('hero', 12);
    }
    yield;
  }
  film.frame = null;
  doodle.dir = 1;
  line.forEach((who) => {
    who.dir = -1;
    who.be('stand', 9);
  });
  yield* wait(30);
  say(line[0], 'you go.', 60);
  yield* wait(50);
  say(line[2], 'no, you.', 60);
  yield* wait(64);
  doodle.again('stomp');
  yield* wait(15);
  film.shake(1);
  world.dust(doodle.x + 20 * S * largest, floor(), 9);
  line.forEach((who) => who.hit(0, -4 * S, 0.2));
  const loose = props();
  loose.filter((_, i) => i % 3 === 0).slice(0, 3).forEach(({ el, r }, i) => film.later(i * 9, () => wreck.shatter(el, middle(r).x, r.bottom, 2)));
  yield* wait(48);
  doodle.again('kick');
  yield* wait(12);
  world.pow(X(0.5), floor() - 60 * S, 'wham');
  line.forEach((who, i) => who.hit((7 + i * 3) * S, -(9 + i * 2) * S, 0.7));
  crew.react();
  yield* wait(80);
  doodle.be('cheer', 8);
  say(doodle, 'ME BIG', 70);
  yield* wait(72);
  doodle.be('stand', 8);

  // ---------- 8. Eggs ----------

  film.caption(CAPTIONS.bald);
  bald.bag = true;
  bald.put(stage.w + 40, floor(), -1);
  const front = Math.min(doodle.x + 30 * S * largest + 34 * S, stage.w - 40);
  yield* walk(bald, front, 2.4);
  bald.be('bag', 8);
  yield* wait(26);
  doodle.again('punch');
  yield* wait(11);
  world.dust(bald.x, floor(), 8);
  world.pow(bald.x - 20 * S, floor() - 90 * S, 'tap');
  film.shake(0.5);
  yield* wait(44);
  say(bald, 'Is this the way to the Store?', 104);
  yield* wait(108);
  doodle.be('hero', 10);
  say(doodle, 'NO', 46);
  yield* wait(52);
  say(bald, 'OK.', 44);
  yield* wait(48);
  // One. Slowly, so that nobody misses it.
  film.speed(0.35);
  bald.again('punch');
  yield* wait(10);
  film.speed(0.12);
  yield* wait(3);
  world.ring(bald.x - 30 * S, floor() - 60 * S);
  yield* wait(4);
  film.speed(1);
  film.shake(1.4);
  crew.react(true);
  props().forEach(({ el, r }) => {
    const c = middle(r);
    film.later(Math.hypot(c.x - bald.x, c.y - floor()) / 26, () => wreck.shatter(el, bald.x, floor() + 40, 15));
  });
  const out = { x: stage.w * (small ? 0.5 : 0.46), y: mix(stage.sky, floor(), 0.4) };
  hurl(doodle, out.x, out.y, 26, 0.2);
  for (let t = 0; t < 24; t++) {
    doodle.size *= 0.985;
    yield;
  }
  const c = chest(doodle);
  const r = Math.min(stage.w * 0.36, (floor() - stage.sky) * 0.33);
  wreck.hole(c.x, c.y, r);
  world.pow(c.x, c.y - r * 0.7, 'BOOM');
  world.burst(c.x, c.y, 26);
  doodle.away = true;
  yield* wait(90);
  bald.be('bag', 10);
  bald.dir = 1;
  film.caption('');
  say(bald, 'Oh no. The eggs.', 90);
  yield* wait(94);
  yield* together(
    walk(bald, stage.w + 50, 3),
    (function* () {
      yield* wait(30);
      say(night, 'we had him.', 90);
      yield* wait(90);
    })()
  );
  bald.away = true;

  // ---------- 9. Undo ----------

  crew.say('glasses', 'Ctrl+Z', 120);
  film.caption(CAPTIONS.undo);
  yield* wait(70);
  film.rewind(true);
  wreck.undo();
  line.forEach((who) => who.rise());
  yield* wait(84);
  film.rewind(false);
  wreck.clear();
  crew.react(true);
  yield* wait(30);

  // It was only a drawing, after all
  doodle.size = 1;
  doodle.put(X(0.3), floor(), 1);
  world.burst(doodle.x, floor() - 45 * S, 8);
  film.caption(CAPTIONS.end);
  line.forEach((who) => who.be('wave', 9));
  doodle.be('wave', 9);
  say(doodle, 'again?', 100);
  yield* wait(130);
  say(line[2], 'NO', 60);
  yield* wait(70);
  yield* together(
    (function* () {
      cape.be('hover', 8);
      yield* wait(12);
      yield* fly(cape, cape.x + 120, stage.sky - 80, 60);
      cape.away = true;
    })(),
    walk(night, stage.w + 50, 3),
    walk(web, stage.w + 80, 3.4),
    walk(doodle, -40, 2.6)
  );
}
