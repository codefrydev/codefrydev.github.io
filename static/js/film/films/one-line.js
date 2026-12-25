/**
 * "One Line". A drawing comes alive and finds out that a website can be broken. Heroes come to stop it, and then a man
 * who only wanted something from the shop. Which heroes come, and in which order, is different every time.
 */
import { clamp, mix, oneOf, smooth } from '../../crew/puppet.js';
import { GRAVITY } from '../stick.js';
import { chance, shuffled, together, wait } from '../moves.js';

export const title = 'One Line — a very short film';
export const length = 4900;

const ERRANDS = [
  ['Bald Guy. Only wanted eggs.', 'Oh no. The eggs.'],
  ['Bald Guy. Only wanted milk.', 'It is a milkshake now.'],
  ['Bald Guy. On his lunch break.', 'I am late again.'],
  ['Bald Guy. Looking for the bus.', 'That was my bus.'],
];

export function* play(film, go) {
  const { stage, wreck, world, crew } = film;
  const { doodle, cape, night, web, bald } = film.sticks;
  const { S, X, floor, say, walk, leap, fly, blow, up, props, middle, big, small } = go;
  const wall = { x: X(0.06), y: floor() - 34 * S };
  const came = [];

  film.caption(oneOf(['It began with one line.', 'Every bug begins with one line.', 'She only wanted to draw a cat.']));
  yield* go.drawn(doodle, small ? 0.44 : 0.3);
  doodle.be('look', 14);
  yield* wait(62);
  doodle.be('wave', 9);
  say(doodle, oneOf(['hi.', 'hello, world', 'I have hands!']), 70);
  yield* wait(76);

  // ---------- It learns ----------

  film.caption(oneOf(['It learned to jump.', 'Then it found the page.', 'Testing in production.']));
  const perch = big(props().filter(({ r }) => r.width > 90 && r.top > stage.sky + 100 * S && r.left < X(0.6) && r.right > X(0.3)));
  if (perch) {
    const x = clamp(X(0.42), perch.r.left + 34, perch.r.right - 34);
    yield* walk(doodle, clamp(x - 60 * S, 24, stage.w - 24), 2.6);
    yield* leap(doodle, x, perch.r.top, 40);
    yield* wait(14);
    doodle.again('stomp');
    yield* wait(15);
    stage.nudge(perch.el, 'dip');
    say(doodle, '?', 40);
    yield* wait(34);
    doodle.again('stomp');
    yield* wait(15);
    wreck.crack(perch.el, x, perch.r.top);
    world.pow(x, perch.r.top - 6, 'crack');
    crew.say('glasses', '!', 60);
    yield* wait(40);
    say(doodle, 'he he', 46);
    yield* wait(38);
    yield* together(leap(doodle, x, perch.r.top, 34), (function* () {
      yield* wait(33);
      wreck.shatter(perch.el, x, perch.r.top, 4);
      doodle.hit(0.6, 2, 1.4);
    })());
    doodle.hit(0.8, 3, 1);
    crew.say(oneOf(['bun', 'blue', 'beanie']), oneOf(['my card!', 'I made that!', 'not again']), 80);
    yield* up(doodle, 70);
    say(doodle, 'again!', 60);
    doodle.be('cheer', 7);
    yield* wait(54);
  }

  // ---------- A look behind ----------

  yield* walk(doodle, X(0.4), 2);
  doodle.dir = 1;
  yield* go.punchHole(doodle);
  film.caption('Behind every great website: more divs.');
  doodle.be('look', 10);
  yield* wait(44);
  say(doodle, 'divs?', 76);
  yield* wait(80);
  say(doodle, oneOf(['only divs.', 'who wrote this?', 'no comments!']), 80);
  doodle.be('shrug', 9);
  yield* wait(74);
  crew.say('red', 'uh oh', 70);

  // ---------- The heroes ----------

  function* capeComes() {
    came.push(cape);
    film.caption(oneOf(['Cape Guy. Can fly. Cannot brake.', 'Cape Guy. No driving licence.', 'Cape Guy. Allergic to stopping.']));
    cape.put(stage.w + 60, stage.sky + 120 * S, -1);
    yield* fly(cape, X(0.86), stage.sky + 190 * S, 46);
    cape.be('hover', 10);
    yield* wait(18);
    say(cape, oneOf(['Never fear!', 'Up, up and— wait.', 'I am here!']), 86);
    doodle.dir = 1;
    doodle.be('stand', 6);
    yield* wait(92);
    yield* together(
      (function* () {
        yield* fly(cape, doodle.x + 60 * S, floor() - 48 * S, 34);
        yield* fly(cape, wall.x, wall.y, 13);
        cape.be('splat', 2);
        yield* wait(7);
        const c = cape.middle();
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
    yield* wait(22);
    doodle.dir = -1;
    yield* wait(20);
    say(doodle, 'bye.', 60);
    yield* wait(56);
  }

  function* nightComes() {
    came.push(night);
    film.dim(0.5);
    film.caption(oneOf(['Night Guy. It is two in the afternoon.', 'Night Guy. Someone left the lights on.', 'Night Guy. Has a cave. And a mortgage.']));
    doodle.dir = 1;
    yield* go.drop(night, clamp(doodle.x + 120 * S, 60, stage.w - 40));
    night.be('crossed', 12);
    yield* wait(44);
    say(night, 'I am the ni—', 34);
    yield* walk(doodle, night.x - 44 * S, 4);
    yield* wait(4);
    night.words = null;
    film.dim(0);
    yield* blow(doodle, night, 'kick', 7, -5, 'bonk');
    crew.react();
    yield* up(night, 46);
    night.dir = -1;
    say(night, oneOf(film.cast.night.quips), 76);
    night.be('guard', 8);
    yield* wait(78);
    // They trade blows, and nobody gets through
    yield* walk(night, doodle.x + 46 * S, 3.4);
    for (const [a, b] of [[night, doodle], [doodle, night], [night, doodle], [doodle, night]]) {
      b.be(oneOf(['duck', 'guard']), 4);
      a.again(oneOf(['punch', 'kick']));
      yield* wait(12);
      world.burst((a.x + b.x) / 2, floor() - 50 * S, 3);
      yield* wait(10);
      a.be('guard', 4);
    }
    // What he throws comes back, but not always to him
    yield* leap(night, clamp(night.x + 60 * S, 40, stage.w - 40), floor(), 40);
    night.dir = -1;
    night.again('throw');
    yield* wait(10);
    const bat = (film.bat = { x: night.x - 20 * S, y: floor() - 60 * S, a: 0 });
    const start = { ...bat };
    const other = came.includes(cape) ? cape : night;
    const home = other === cape ? wall.x : night.x;
    if (other === cape) {
      cape.put(wall.x, floor(), 1);
      cape.be('crouch', 1);
    }
    yield* together(
      (function* () {
        for (let t = 0; t <= 74; t++) {
          const u = t / 74;
          bat.x = other === cape ? mix(start.x, home, Math.sin(u * Math.PI * 0.5)) : mix(start.x, X(0.02), Math.sin(u * Math.PI));
          bat.y = start.y - Math.sin(u * Math.PI) * 120 * S;
          bat.a += 0.5;
          yield;
        }
      })(),
      (function* () {
        yield* wait(12);
        doodle.be('duck', 5);
        yield* wait(20);
        doodle.be('stand', 7);
        doodle.dir = other === cape ? -1 : 1;
        if (other === cape) cape.be('stand', 8);
        say(other, other === cape ? 'I am fine.' : 'It never misses.', 40);
      })()
    );
    film.bat = null;
    world.pow(home, floor() - 80 * S, 'clonk');
    other.hit((other === cape ? -2 : 4) * S, -5 * S, 1);
    crew.react();
    yield* wait(20);
    if (other === cape) night.be('palm', 9);
    yield* wait(50);
  }

  function* webComes() {
    film.caption(oneOf(['Web Guy. Mostly front-end.', 'Web Guy. Supports all browsers but one.', 'Web Guy. Has bitten a spider.']));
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
      web.roll = a;
      web.x = hook.x + Math.sin(a) * long;
      web.y = hook.y + Math.cos(a) * long + 98 * S;
      const c = doodle.middle();
      if (!struck && Math.hypot(web.x - c.x, web.y - 40 * S - c.y) < 62 * S) {
        struck = true;
        world.pow(c.x, c.y - 24 * S, 'thwip');
        world.burst(c.x, c.y, 8);
        if (!go.smash(doodle)) doodle.hit(-8 * S, -9 * S, 0.6);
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
    yield* wait(44);
    web.be('stand', 7);
    yield* wait(18);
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
    came.forEach((who) => who.rise());
    came.push(web);
    yield* wait(26);
  }

  const first = shuffled([capeComes, nightComes]);
  for (const scene of chance(0.7) ? first : first.slice(0, 1)) yield* scene();
  yield* webComes();

  // A picture for the papers
  const line = came.sort((p, q) => p.x - q.x);
  yield* together(...line.map((who, i) => walk(who, X(0.72 - (line.length - 1 - i) * 0.14), 2.6)));
  line.forEach((who) => {
    who.dir = 1;
    who.be('hero', 9);
  });
  say(line[0], 'Teamwork!', 76);
  yield* wait(48);
  say(line[line.length - 1], oneOf(['I did it all.', 'I work alone.', 'My good side!']), 80);
  yield* wait(88);

  // ---------- The resize handle ----------

  film.caption(oneOf(['Then it found the resize handle.', 'It was drawn as a vector. That was the mistake.']));
  doodle.x = clamp(doodle.x, 60 * S, stage.w - 60 * S);
  const largest = clamp(((floor() - stage.sky) * 0.72) / (95 * S), 1.8, 4);
  film.frame = { who: doodle };
  yield* wait(44);
  doodle.be('look', 8);
  yield* wait(24);
  const where = doodle.x;
  for (let t = 1; t <= 96; t++) {
    const u = smooth(t / 96);
    doodle.size = mix(1, largest, u);
    doodle.x = mix(where, X(0.18), u);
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
  yield* wait(26);
  say(line[0], 'you go.', 58);
  yield* wait(46);
  say(line[line.length - 1], 'no, you.', 58);
  yield* wait(60);
  doodle.again('stomp');
  yield* wait(15);
  film.shake(1);
  world.dust(doodle.x + 20 * S * largest, floor(), 9);
  line.forEach((who) => who.hit(0, -4 * S, 0.2));
  shuffled(props()).slice(0, 3).forEach(({ el, r }, i) => film.later(i * 9, () => wreck.shatter(el, middle(r).x, r.bottom, 2)));
  yield* wait(46);
  doodle.again('kick');
  yield* wait(12);
  world.pow(X(0.5), floor() - 60 * S, 'wham');
  line.forEach((who, i) => who.hit((7 + i * 3) * S, -(9 + i * 2) * S, 0.7));
  crew.react();
  yield* wait(76);
  doodle.be('cheer', 8);
  say(doodle, oneOf(['ME BIG', 'I AM RESPONSIVE', '100vh!']), 70);
  yield* wait(70);
  doodle.be('stand', 8);

  // ---------- The shopping ----------

  const [who, after] = oneOf(ERRANDS);
  film.caption(who);
  bald.bag = true;
  bald.put(stage.w + 40, floor(), -1);
  yield* walk(bald, Math.min(doodle.x + 64 * S + 30 * S * largest * 0.9, X(1)), 2.4);
  bald.be('bag', 8);
  yield* wait(24);
  doodle.again('punch');
  yield* wait(11);
  world.dust(bald.x, floor(), 8);
  world.pow(bald.x - 20 * S, floor() - 90 * S, 'tap');
  film.shake(0.5);
  yield* wait(40);
  say(bald, oneOf(['Is this the way to the Store?', 'Excuse me, the Store?', 'Do you work here?']), 100);
  yield* wait(104);
  doodle.be('hero', 10);
  say(doodle, 'NO', 46);
  yield* wait(50);
  say(bald, 'OK.', 44);
  yield* wait(46);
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
  go.blast(bald.x, floor());
  go.hurl(doodle, mix(X(0), X(1), 0.5), mix(stage.sky, floor(), 0.4), 26, 0.2);
  for (let t = 0; t < 24; t++) {
    doodle.size *= 0.985;
    yield;
  }
  const c = doodle.middle();
  const r = Math.min(stage.w * 0.36, (floor() - stage.sky) * 0.33);
  wreck.hole(c.x, c.y, r);
  world.pow(c.x, c.y - r * 0.7, 'BOOM');
  world.burst(c.x, c.y, 26);
  doodle.away = true;
  yield* wait(84);
  bald.be('bag', 10);
  bald.dir = 1;
  film.caption('');
  say(bald, after, 90);
  yield* wait(92);
  yield* together(walk(bald, stage.w + 50, 3), (function* () {
    yield* wait(26);
    say(line[0], 'we had him.', 86);
    yield* wait(80);
  })());
  bald.away = true;

  // It was only a drawing, after all
  yield* go.repair(line);
  doodle.size = 1;
  doodle.put(X(0.3), floor(), 1);
  world.burst(doodle.x, floor() - 45 * S, 8);
  yield* go.goodbye([doodle, ...line], oneOf(['again?', 'Same time tomorrow?', 'NO']));
}
