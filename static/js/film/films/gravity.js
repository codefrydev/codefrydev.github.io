/**
 * "Which Way Is Down". There is a lever on the floor. It says GRAVITY, and somebody has to pull it.
 */
import { clamp, mix, oneOf } from '../../crew/puppet.js';
import { chance, shuffled, together, wait } from '../moves.js';

export const title = 'Which Way Is Down — a film with ups and downs';
export const length = 3700;

export function* play(film, go) {
  const { stage, wreck, world, crew } = film;
  const { doodle, cape, night, web, bald } = film.sticks;
  const { S, X, floor, say, walk, small } = go;
  const present = [];
  const at = X(0.4);

  /** Turns it: 1 is down, -1 is up, and 0 is neither. */
  function turn(pull) {
    film.lever.goal = pull;
    world.pull = pull;
    wreck.wake();
    present.forEach((who) => who.hit((Math.random() - 0.5) * 3, 0, Math.random() - 0.5));
    film.shake(0.4);
  }
  /** On its feet again, wherever its feet are now. */
  function stand(who) {
    who.rise();
    if (world.pull < 0) {
      who.y = stage.sky + 80 * who.size * S;
      who.roll = Math.PI;
      who.be('stand', 1);
    } else who.roll = 0;
  }

  film.caption(oneOf(['Every website has a gravity switch.', 'Nobody reads the label.', 'It was in the settings all along.']));
  film.lever = { x: at, a: 0, goal: 1, text: 'GRAVITY' };
  world.pow(at, floor() - 70 * S, 'pop');
  yield* wait(40);
  present.push(doodle);
  doodle.put(X(0) - 60, floor(), 1);
  yield* walk(doodle, at - 26 * S, 2);
  doodle.be('look', 9);
  yield* wait(40);
  say(doodle, oneOf(['gravity?', 'ooh, a lever', 'do not touch?']), 76);
  crew.say(oneOf(['red', 'glasses']), 'don’t.', 70);
  yield* wait(84);
  doodle.be('lever', 7);
  yield* wait(20);

  // ---------- Up ----------

  // Three whole things from the page come along
  const loose = shuffled(go.props().filter(({ r }) => r.width > 50)).slice(0, small ? 3 : 5);
  loose.forEach(({ el }) => wreck.loosen(el));
  turn(-1);
  world.pow(at, floor() - 90 * S, 'click');
  crew.say('bun', 'seat belts!', 80);
  crew.react();
  film.caption(oneOf(['This one was set to Down.', 'Up is the new Down.', 'What goes up… stays there.']));
  yield* wait(100);
  stand(doodle);
  yield* wait(46);
  say(doodle, oneOf(['wheee', 'I can see my div from here', 'hello, header']), 80);
  yield* wait(80);

  const visitors = shuffled([
    function* () {
      film.caption('Cape Guy had been waiting for this day.');
      cape.put(stage.w + 60, mix(stage.sky, floor(), 0.55), -1);
      yield* go.fly(cape, X(0.75), mix(stage.sky, floor(), 0.55), 50);
      cape.be('hover', 9);
      say(cape, oneOf(['At last. My sky.', 'You are all welcome.']), 80);
      yield* wait(84);
      present.push(cape);
      cape.hit(-2 * S, -3 * S, 0.8);
      world.pow(cape.x, stage.sky + 60, 'bonk');
      crew.react();
      yield* wait(60);
      stand(cape);
      yield* wait(30);
    },
    function* () {
      film.caption('Night Guy lives in a cave. He is used to ceilings.');
      night.put(X(0.8), stage.sky + 80 * S, -1, Math.PI);
      night.be('crossed', 1);
      present.push(night);
      world.dust(X(0.8), stage.sky + 8, 5);
      yield* wait(40);
      say(night, oneOf(['Finally, normal.', 'Home.', 'I am the right way up.']), 84);
      yield* wait(90);
    },
  ]);
  yield* visitors[0]();
  if (!small && chance(0.6)) yield* visitors[1]();

  // ---------- Down again ----------

  film.caption('Web Guy. Knows how to reach things.');
  web.put(X(0.6), stage.sky + 80 * S, -1, Math.PI);
  web.be('stand', 1);
  present.push(web);
  yield* wait(40);
  web.be('punch', 5);
  film.thread = { from: web, to: { middle: () => ({ x: at, y: floor() - 34 * S }) } };
  say(web, 'thwip.', 50);
  yield* wait(44);
  film.thread = null;
  present.forEach((who) => (who.roll = 0));
  turn(1);
  world.pow(at, floor() - 90 * S, 'click');
  yield* wait(46);
  film.shake(1);
  crew.react(true);
  loose.slice(0, 2).forEach(({ el }) => {
    const r = wreck.where(el);
    if (r) wreck.shatter(el, r.x, r.y - 20, 6);
  });
  yield* wait(44);
  present.forEach(stand);
  yield* wait(44);
  say(doodle, 'again!', 60);
  yield* wait(40);

  // ---------- Far too often ----------

  film.caption(oneOf(['He had found his calling.', 'Please do not do this at home. Or on your homepage.']));
  yield* walk(doodle, at - 26 * S, 4.4);
  doodle.be('lever', 6);
  yield* wait(12);
  for (let i = 0; i < 5; i++) {
    turn(i % 2 ? 1 : -1);
    if (i % 2 === 0) crew.react();
    yield* wait(mix(62, 34, i / 4));
  }
  film.lever.broken = true;
  world.pow(at, floor() - 80 * S, 'snap');
  turn(0);
  // A small push, or nothing would move
  present.forEach((who) => who.hit((Math.random() - 0.5) * 2.4, -0.6 - Math.random() * 1.3, Math.random() - 0.5));
  wreck.wake(1.4);
  yield* wait(50);
  film.caption(oneOf(['Now it was set to Maybe.', 'Error: gravity is undefined.', 'position: absolute;']));
  yield* wait(60);
  present.forEach((who, i) => film.later(i * 34, () => say(who, oneOf([['oh.', 'nice.', 'so calm'], ['is this… yoga?', 'I feel light.', 'no notes.']][i % 2]), 80)));
  yield* wait(170);

  // ---------- The man it does not apply to ----------

  film.caption(oneOf(['Bald Guy. Gravity asks him first.', 'Bald Guy. Too busy to float.', 'Bald Guy. Heavy shopping.']));
  bald.bag = true;
  bald.put(stage.w + 40, floor(), -1);
  yield* walk(bald, at + 40 * S, 2.2);
  bald.be('bag', 7);
  yield* wait(30);
  say(bald, oneOf(['Why is everybody up there?', 'You will catch a cold.', 'Is the floor taken?']), 96);
  yield* wait(100);
  bald.again('stomp');
  yield* wait(15);
  world.pow(bald.x, floor() - 100 * S, 'DOWN');
  world.ring(bald.x, floor());
  film.shake(1.3);
  world.pull = 1;
  wreck.wake();
  present.forEach((who) => who.hit(0, 3, Math.random() - 0.5));
  yield* wait(40);
  go.blast(bald.x, floor(), 8);
  crew.react(true);
  yield* wait(70);
  say(bald, oneOf(['Much better.', 'You are welcome.', 'Tidy up, please.']), 80);
  yield* wait(76);
  yield* together(walk(bald, stage.w + 50, 3), (function* () {
    yield* wait(20);
    say(doodle, oneOf(['down it is.', 'ow. gravity.', 'I miss up.']), 80);
    yield* wait(70);
  })());
  bald.away = true;
  film.lever = null;
  yield* go.repair(present);
  yield* go.goodbye(present, oneOf(['Mind the step.', 'bye. down there.', clamp(present.length, 2, 4) + ' stars']));
}
