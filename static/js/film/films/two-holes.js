/**
 * "Two Holes". What goes into one hole in the page comes out of the other. This makes a chase very long.
 */
import { clamp, mix, oneOf } from '../../crew/puppet.js';
import { GRAVITY } from '../stick.js';
import { chance, shuffled, together, wait } from '../moves.js';

export const title = 'Two Holes — a film about doors';
export const length = 3800;

export function* play(film, go) {
  const { stage, wreck, world, crew } = film;
  const { doodle, cape, night, web, bald } = film.sticks;
  const { S, X, floor, say, walk } = go;
  const y = floor() - 56 * S;
  const holes = { left: { x: X(0.14), y }, right: { x: X(0.86), y } };
  const hunter = oneOf([night, night, web]);

  film.caption(oneOf(['It started with a chase.', 'He had taken a semicolon.', 'Nobody remembers why they were running.']));
  doodle.put(stage.w + 40, floor(), -1);
  hunter.put(stage.w + 180 * S, floor(), -1);
  say(hunter, oneOf(['Stop!', 'Give it back!', 'That is my div!']), 90);
  yield* together(walk(doodle, holes.left.x + 52 * S, 4.6), walk(hunter, X(0.72), 3.7));
  doodle.dir = -1;
  wreck.hole(holes.left.x, holes.left.y, 46 * S, null, '#38a3ff');
  doodle.again('punch');
  world.pow(holes.left.x, y - 44 * S, 'rip');
  world.burst(holes.left.x, y, 14);
  yield* wait(26);
  doodle.dir = 1;
  say(doodle, 'bye.', 36);
  yield* wait(34);
  yield* go.into(doodle, holes.left);
  yield* walk(hunter, holes.left.x + 70 * S, 3.6);
  hunter.be('look', 7);
  yield* wait(46);
  say(hunter, '?', 50);
  yield* wait(46);

  wreck.hole(holes.right.x, holes.right.y, 46 * S, null, '#ff9a3a');
  world.pow(holes.right.x, y - 44 * S, 'pop');
  yield* wait(16);
  yield* go.out(doodle, holes.right, -1);
  film.caption(oneOf(['Holes come in pairs. Like socks.', 'This is also how links work.', 'A redirect. 301, moved permanently.']));
  yield* walk(doodle, hunter.x + 40 * S, 3);
  say(doodle, 'boo.', 50);
  yield* wait(12);
  yield* go.leap(hunter, hunter.x - 14 * S, floor(), 60);
  crew.react();
  hunter.dir = 1;
  yield* wait(20);

  // ---------- Everybody through every door ----------

  film.caption(oneOf(['And so on.', 'Then it got busy.', 'Rush hour.']));
  /** Through one door and out of the other. */
  function* through(who, from, to, pace, words) {
    const a = holes[from];
    const b = holes[to];
    const inward = to === 'left' ? 1 : -1;
    yield* walk(who, a.x + (from === 'left' ? 56 : -56) * S, pace);
    yield* go.into(who, a);
    yield* wait(14);
    yield* go.out(who, b, inward);
    if (words) say(who, words, 60);
  }
  /** Out of one door, across, and into the other: somebody who has nothing to do with it. */
  function* passing(who, from, to, pace, words) {
    yield* go.out(who, holes[from], from === 'left' ? 1 : -1);
    say(who, words, 86);
    yield* walk(who, holes[to].x + (to === 'left' ? 56 : -56) * S, pace);
    yield* go.into(who, holes[to]);
  }
  bald.bag = true;
  const extras = shuffled([
    () => passing(bald, 'left', 'right', 1.9, oneOf(['Excuse me.', 'Is this the Store?', 'Wrong floor.'])),
    () => passing(cape, 'right', 'left', 3.4, oneOf(['Wrong website!', 'Which way is up?', 'Never fea—'])),
    () => passing(film.extra(film.cast.doodle), 'left', 'right', 3, oneOf(['hi. hi.', 'I am from page 2.', 'do not ask.'])),
    () => passing(film.extra(film.cast.night), 'right', 'left', 2.6, oneOf(['I am also the night.', 'Night Guy? Me too.', 'We should talk.'])),
  ]).slice(0, 3);
  yield* together(
    (function* () {
      yield* through(doodle, 'left', 'right', 4);
      yield* walk(doodle, X(0.5), 4);
      yield* through(doodle, 'right', 'left', 4, 'he he');
    })(),
    (function* () {
      yield* wait(24);
      yield* through(hunter, 'left', 'right', 3.6);
      yield* wait(20);
      yield* through(hunter, 'left', 'right', 3.4, 'dizzy.');
    })(),
    ...extras.map((make, i) => (function* () {
      yield* wait(70 + i * 74);
      yield* make();
    })())
  );
  crew.react();
  yield* wait(20);

  // ---------- One above the other ----------

  film.caption(oneOf(['One in the floor. One in the ceiling.', 'He had an idea. That is never good.']));
  const pit = X(0.7);
  yield* walk(doodle, pit - 60 * S, 3.4);
  doodle.dir = 1;
  doodle.again('stomp');
  yield* wait(14);
  wreck.hole(pit, floor() - 4, 40 * S, null, '#38a3ff');
  wreck.hole(pit, stage.sky + 6, 40 * S, null, '#ff9a3a');
  world.pow(pit, floor() - 70 * S, 'rip');
  yield* wait(20);
  yield* walk(doodle, pit - 100 * S, 3);
  doodle.dir = 1;
  doodle.be('hero', 8);
  say(doodle, oneOf(['over here!', 'nothing to see here', 'free cookies!']), 60);
  yield* walk(hunter, pit + 60 * S, 2.6);
  yield* go.leap(hunter, pit, floor(), 34);

  // Down he goes, and down, and down
  let falling = true;
  const words = shuffled(['how long', 'does this', 'go on', 'hello?', 'I see my house', 'send help', 'is this lunch?']);
  const fall = (function* () {
    let v = 2;
    let rounds = 0;
    hunter.be('jump', 4);
    while (falling) {
      v = Math.min(11, v + GRAVITY * 0.8);
      hunter.y += v;
      hunter.roll = Math.sin(world.now * 0.06) * 0.5;
      if (hunter.y > floor() + 96 * S) {
        hunter.shift(0, stage.sky - 4 - hunter.y);
        if (rounds % 2 === 0) say(hunter, words[(rounds / 2) % words.length], 52);
        rounds += 1;
      }
      yield;
    }
  })();
  const meanwhile = function* () {
    crew.react();
    yield* wait(120);
    film.caption('He is still falling. We will come back to him.');
    doodle.be('cheer', 7);
    yield* wait(110);

    // ---------- The only one who can beat him ----------

    film.caption(oneOf(['Bald Guy. Has never lost a fight.', 'Bald Guy. Needs only one punch.']));
    doodle.dir = -1;
    doodle.be('stand', 6);
    if (!bald.away) bald.away = true;
    bald.bag = true;
    yield* go.out(bald, holes.left, 1);
    yield* walk(bald, X(0.32), 2);
    say(bald, oneOf(['Is this the way out?', 'I have been here before.', 'Third time today.']), 86);
    yield* wait(84);
    yield* walk(doodle, bald.x + 44 * S, 3.6);
    yield* go.blow(doodle, bald, 'punch', 0, 0, 'tap');
    yield* wait(24);
    say(bald, 'OK.', 46);
    yield* wait(50);
    // A door in front of the fist, and one behind his back
    const front = { x: bald.x + 52 * S, y: floor() - 62 * S };
    const back = { x: bald.x - 50 * S, y: floor() - 62 * S };
    yield* walk(doodle, bald.x + 104 * S, 3.4);
    doodle.dir = -1;
    wreck.hole(front.x, front.y, 30 * S, null, '#38a3ff');
    wreck.hole(back.x, back.y, 30 * S, null, '#ff9a3a');
    say(doodle, 'go on.', 40);
    yield* wait(36);
    film.speed(0.35);
    bald.again('punch');
    yield* wait(9);
    film.fist = { x: back.x, y: back.y };
    film.speed(0.12);
    yield* wait(4);
    world.ring(back.x, back.y);
    yield* wait(3);
    film.speed(1);
    film.shake(1.4);
    world.pow(back.x + 20 * S, back.y - 40 * S, 'BOOM');
    crew.react(true);
    go.hurl(bald, X(0.62), mix(stage.sky, floor(), 0.3), 26, 0.2);
    go.blast(bald.x, floor(), 11);
    yield* wait(25);
    film.fist = null;
    const c = bald.middle();
    wreck.hole(c.x, c.y, 70 * S, bald.outline(c.x, c.y));
    world.burst(c.x, c.y, 16);
    bald.away = true;
    film.caption(oneOf(['The only one who can beat him: him.', 'Bald Guy: one. Bald Guy: nil.']));
    yield* wait(80);
    say(doodle, 'I won?', 76);
    doodle.be('shrug', 8);
    yield* wait(90);
    film.caption('Oh yes. Him.');
    yield* wait(40);
  };
  yield* together(fall, (function* () {
    yield* meanwhile();
    yield* walk(doodle, pit - 26 * S, 3);
    doodle.be('look', 8);
    yield* wait(40);
    falling = false;
  })());
  hunter.roll = 0;
  hunter.put(clamp(pit - 14 * S, X(0), X(1)), stage.sky + 40, 1);
  hunter.hit(-1, 12, 0.5);
  yield* wait(chance(0.5) ? 22 : 24);
  doodle.hit(-5 * S, -5 * S, 0.8);
  world.pow(doodle.x, floor() - 80 * S, 'landed');
  crew.react(true);
  yield* wait(70);
  say(hunter, 'got you.', 80);
  yield* wait(70);
  yield* go.repair([doodle, hunter]);
  yield* go.goodbye([doodle, hunter], oneOf(['After you.', 'Mind the gap.', 'I want my semicolon.']));
}
