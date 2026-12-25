/**
 * "Copy, Paste". A lonely stick figure finds two keys. Soon there are far too many of it, and only a dialog box can help.
 */
import { clamp, mix, oneOf } from '../../crew/puppet.js';
import { chance, inTurn, shuffled, together, wait } from '../moves.js';

export const title = 'Copy, Paste — a film about friends';
export const length = 4000;

export function* play(film, go) {
  const { stage, wreck, world, crew } = film;
  const { doodle, cape, night, web } = film.sticks;
  const { S, X, floor, say, walk, leap, small } = go;
  const most = small ? 10 : 18;
  const all = [doodle];

  film.caption(oneOf(['Once there was one.', 'It is quiet on the internet at night.', 'He had no friends. Not even a cookie.']));
  yield* go.drawn(doodle, 0.42);
  doodle.be('wave', 9);
  say(doodle, 'hello?', 70);
  yield* wait(74);
  doodle.dir = -1;
  doodle.be('stand', 8);
  yield* wait(26);
  doodle.dir = 1;
  doodle.be('sit', 14);
  say(doodle, oneOf(['alone.', '404: friend', 'sigh.']), 80);
  yield* wait(84);

  // ---------- Two keys ----------

  function* press(keys, ticks = 40) {
    film.keys = { text: keys, t: world.now };
    yield* wait(ticks);
    film.keys = null;
  }
  film.caption('Then he found two keys.');
  doodle.be('stand', 9);
  yield* press('Ctrl + C', 58);
  doodle.be('look', 7);
  yield* wait(16);

  /** Another one, out of one that is there. */
  function paste(from, x) {
    const one = film.extra(film.cast.doodle);
    one.put(from.x, floor(), x > from.x ? 1 : -1);
    world.burst(from.x, floor() - 46 * S, 5);
    world.sound.pop(from.x);
    all.push(one);
    return one;
  }
  yield* press('Ctrl + V', 30);
  const friend = paste(doodle, X(0.56));
  yield* walk(friend, X(0.56), 2);
  friend.dir = -1;
  say(doodle, 'hi.', 50);
  yield* wait(40);
  say(friend, 'hi.', 50);
  yield* wait(56);
  say(doodle, oneOf(['I like him.', 'handsome!', 'best friends!']), 70);
  doodle.be('cheer', 7);
  friend.be('cheer', 7);
  crew.react();
  yield* wait(74);

  film.caption(oneOf(['He pressed it again. Of course he did.', 'One more could not hurt.', 'Then the key got stuck.']));
  let wide = 0;
  while (all.length < most) {
    film.keys = { text: 'Ctrl + V', t: world.now };
    const now = all.length;
    const fresh = [];
    for (let i = 0; i < now && all.length < most; i++) fresh.push(paste(all[i], X(Math.random())));
    all.forEach((one, i) => (one.spot = X((i + 0.5) / all.length)));
    wide += 1;
    yield* together(...all.map((one) => walk(one, one.spot, 3 + Math.random())));
    film.keys = null;
    yield* wait(Math.max(6, 24 - wide * 7));
  }
  film.caption(small ? 'Ten of them now. Still one brain cell.' : 'Eighteen of them now. Still one brain cell.');
  all.forEach((one) => say(one, chance(0.4) ? 'hi.' : '', 60));
  yield* wait(60);

  // ---------- What a crowd does ----------

  const party = [
    function* dance() {
      film.caption(oneOf(['They formed a band.', 'Nobody had taught them this.']));
      all.forEach((one) => (one.dir = 1));
      yield* inTurn(4, all.map((one) => (function* () {
        one.be('dance', 9);
        yield* wait(170);
        one.be('stand', 8);
      })()));
    },
    function* wave() {
      film.caption('They did the wave.');
      const line = [...all].sort((a, b) => a.x - b.x);
      for (let k = 0; k < 2; k++) {
        yield* inTurn(4, line.map((one) => (function* () {
          one.be('cheer', 6);
          yield* wait(24);
          one.be('stand', 8);
        })()));
      }
    },
  ];
  yield* oneOf(party)();
  crew.react();

  // All on one card
  const target = go.big(go.props().filter(({ r }) => r.width > 150 && r.top > stage.sky + 90 * S));
  if (target) {
    film.caption(oneOf(['Everybody on the same card!', 'Load testing.']));
    const { r, el } = target;
    yield* inTurn(5, all.map((one) => (function* () {
      const x = mix(Math.max(r.left, X(0)) + 20, Math.min(r.right, X(1)) - 20, Math.random());
      yield* walk(one, clamp(x + (one.x < x ? -40 : 40) * S, 20, stage.w - 20), 3.4);
      yield* leap(one, x, target, 40);
    })()));
    wreck.crack(el, (r.left + r.right) / 2, r.top);
    world.pow((r.left + r.right) / 2, r.top - 10, 'creak');
    all.forEach((one) => one.be('look', 4));
    yield* wait(50);
    say(oneOf(all), 'uh oh', 40);
    yield* wait(30);
    wreck.shatter(el, (r.left + r.right) / 2, r.top, 5);
    all.forEach((one) => one.hit((Math.random() - 0.5) * 4, 1, Math.random()));
    crew.react(true);
    yield* wait(80);
    yield* together(...all.map((one) => go.up(one, Math.random() * 30)));
  }

  // ---------- Somebody has to do something ----------

  const heroes = [
    function* strike() {
      film.caption('Cape Guy. Has always liked bowling.');
      const s = chance(0.5) ? 1 : -1;
      cape.put(s > 0 ? -60 : stage.w + 60, floor() - 40 * S, s);
      cape.be('fly', 1);
      say(cape, 'Coming through!', 60);
      all.forEach((one) => {
        one.dir = -s;
        one.be('stand', 5);
      });
      const down = new Set();
      for (let t = 0; t < 90; t++) {
        cape.x += s * mix(4, 16, t / 90) * (stage.w / 1300 + 0.25);
        all.forEach((one) => {
          if (down.has(one) || Math.abs(one.x - cape.x) > 34 * S) return;
          down.add(one);
          one.hit(s * (5 + Math.random() * 7) * S, -(6 + Math.random() * 9) * S, Math.random());
          world.burst(one.x, floor() - 50 * S, 4);
        });
        yield;
      }
      cape.away = true;
      world.pow(X(0.5), mix(stage.sky, floor(), 0.4), all.length === down.size ? 'STRIKE!' : 'SPLIT!');
    },
    function* trample() {
      film.caption('Night Guy. Prefers to work with fewer people.');
      yield* go.drop(night, X(0.5));
      say(night, 'I am the ni— oh.', 60);
      yield* wait(56);
      const left = all.filter((one) => one.x < night.x);
      const right = all.filter((one) => one.x >= night.x);
      yield* together(
        ...left.map((one) => walk(one, X(0.6 + Math.random() * 0.4), 3.6)),
        ...right.map((one) => walk(one, X(Math.random() * 0.4), 3.6)),
        (function* () {
          yield* wait(22);
          night.hit(2 * S, -5 * S, 1);
          world.pow(X(0.5), floor() - 90 * S, 'stampede');
          for (let i = 0; i < 6; i++) {
            yield* wait(12);
            night.hit((Math.random() - 0.5) * 9 * S, -4 * S, Math.random());
          }
        })()
      );
      yield* go.up(night, 20);
      say(night, 'I will be in the cave.', 70);
      night.be('palm', 8);
      yield* wait(66);
      yield* walk(night, stage.w + 50, 3.4);
      night.away = true;
    },
    function* tangle() {
      film.caption('Web Guy. Tried to wrap them. Forgot flex-wrap.');
      yield* go.drop(web, X(0.04), 1);
      say(web, 'I do the web!', 60);
      web.be('throw', 6);
      const some = shuffled(all).slice(0, 4);
      for (const one of some) {
        film.thread = { from: web, to: one };
        web.again('throw');
        for (let t = 0; t < 14; t++) {
          one.tied = t / 14;
          yield;
        }
        one.be('tied', 5);
      }
      film.thread = null;
      yield* wait(24);
      const rest = all.filter((one) => !some.includes(one));
      yield* together(...rest.map((one) => walk(one, web.x + (Math.random() * 40 - 10) * S, 3.2)));
      world.pow(web.x, floor() - 90 * S, 'group hug');
      web.hit(-2 * S, -3 * S, 0.5);
      yield* wait(60);
      some.forEach((one) => (one.tied = 0));
    },
  ];
  for (const scene of shuffled(heroes).slice(0, small ? 1 : 2)) {
    yield* scene();
    crew.react();
    yield* wait(50);
    all.concat(web).forEach((one) => one.rise());
    yield* wait(44);
  }

  // ---------- Select all ----------

  film.caption('There is a key for that, too.');
  const here = film.all().filter((one) => !one.away);
  yield* press('Ctrl + A', 50);
  const box = (film.box = { x: X(0) - 30, y: floor() - 130 * S, w: 0, h: 128 * S });
  for (let t = 1; t <= 40; t++) {
    box.w = (X(1) - X(0) + 60) * (t / 40);
    yield;
  }
  film.dialog = { text: `Delete ${here.length} people?`, no: 'Cancel', yes: 'Delete', at: 0 };
  here.forEach((one) => {
    one.dir = one.x < X(0.5) ? 1 : -1;
    one.be('look', 6);
  });
  yield* wait(56);
  say(oneOf(here), '…', 50);
  for (let t = 0; t <= 60; t++) {
    film.dialog.at = t / 60;
    yield;
  }
  const spared = chance(0.4);
  if (spared) {
    // At the last moment it goes to the other button
    for (let t = 60; t >= 10; t--) {
      film.dialog.at = t / 60;
      yield;
    }
    film.dialog.at = 0;
    film.dialog.cancelled = true;
    yield* wait(30);
    film.dialog = film.box = null;
    here.forEach((one) => one.be('cheer', 6));
    say(doodle, 'phew.', 60);
    crew.react(true);
    yield* wait(90);
    film.caption('Then the page ran out of memory.');
    here.forEach((one) => one.be('stand', 6));
    yield* wait(70);
    go.blast(X(0.5), floor(), 9);
    here.forEach((one) => one.hit((Math.random() - 0.5) * 12 * S, -(5 + Math.random() * 9) * S, Math.random()));
    world.pow(X(0.5), mix(stage.sky, floor(), 0.5), 'out of memory');
    film.shake(1);
    yield* wait(110);
  } else {
    yield* wait(16);
    film.dialog = film.box = null;
    for (const one of shuffled(here.filter((o) => o !== doodle))) {
      world.burst(one.x, floor() - 46 * S, 5);
      world.sound.pop(one.x);
      one.away = true;
      yield* wait(3);
    }
    yield* wait(70);
    film.caption(oneOf(['Once there was one.', 'Quiet again.']));
    say(doodle, '…hi?', 80);
    yield* wait(100);
    friend.put(X(0.62), floor(), -1);
    world.burst(friend.x, floor() - 46 * S, 8);
    film.keys = { text: 'Ctrl + V', t: world.now };
    yield* wait(36);
    film.keys = null;
    say(friend, 'hi.', 70);
    doodle.be('cheer', 7);
    crew.react(true);
    yield* wait(84);
  }

  const left = film.all().filter((one) => !one.away);
  yield* go.repair(left);
  yield* go.goodbye(left, oneOf(['bye. bye. bye.', 'clipboard empty']));
}
