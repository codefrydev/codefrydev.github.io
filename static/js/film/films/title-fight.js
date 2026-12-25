/**
 * "The Title Fight". Who fights whom, with which tricks, who wins and what happens to the winner: all of it is thrown
 * with dice while the film is running, so it is never the same twice.
 */
import { mix, oneOf } from '../../crew/puppet.js';
import { chance, shuffled, together, wait } from '../moves.js';

export const title = 'The Title Fight — live from this page';
export const length = 4300;

const REASONS = ['by technical knockout', 'by z-index', 'because of a missing semicolon', 'on points, and commas', 'by default export', 'with 99 in Lighthouse', 'after a rebase', 'by two pixels'];
const FACTS = ['Weight: 2 kB.', 'Never written a test.', 'Unbeaten in Internet Explorer.', 'Trains on Fridays, at five.', 'Has 47 tabs open.', 'Undefeated. Also undefined.', 'Fights in !important.', 'Lost to a printer once.', 'Hobby: centring things.', 'Afraid of merge conflicts.'];

export function* play(film, go) {
  const { stage, wreck, world, crew } = film;
  const { cape, night, web, bald } = film.sticks;
  const { S, X, floor, say, walk, leap, up, small } = go;
  const { doodle } = film.sticks;
  const cards = shuffled([doodle, cape, night, web]);
  const facts = shuffled(FACTS);
  const reasons = shuffled(REASONS);

  film.caption(oneOf(['Tonight they fight for the title.', 'Two will enter. One will get the title.']));
  film.ring = { t: 0 };
  world.pow(X(0.5), mix(stage.sky, floor(), 0.45), 'ding ding');
  yield* wait(60);
  crew.react();

  // ---------- Coming in ----------

  function* comes(who, part, dir) {
    film.caption(`${who.look.name}. ${facts.pop()}`);
    const side = dir > 0 ? -50 : stage.w + 50;
    if (who === cape) {
      who.put(side, stage.sky + 90 * S, dir);
      yield* go.fly(who, X(part), stage.sky + 130 * S, 40);
      yield* go.fly(who, X(part), floor(), 34, 'hover');
      who.be('stand', 7);
    } else if (who === night || who === web) yield* go.drop(who, X(part), dir);
    else {
      who.put(side, floor(), dir);
      yield* walk(who, X(part), 3.2);
    }
    who.dir = dir;
    who.be(oneOf(['hero', 'cheer', 'wave']), 8);
    say(who, oneOf(who.look.quips), 66);
    yield* wait(72);
    who.be('guard', 9);
  }

  // ---------- What can happen in a fight ----------

  const flat = (one) => Math.max(X(0.04), Math.min(X(0.96), one));
  /** Both on their feet, facing one another, at arm's length. */
  function* meet(a, b) {
    [a, b].forEach((one) => one.rise());
    if (a.grip < 1 || b.grip < 1) yield* wait(42);
    if (a.x > b.x) [a, b] = [b, a];
    const mid = Math.max(X(0.2), Math.min(X(0.8), (a.x + b.x) / 2));
    yield* together(walk(a, mid - 25 * S, 3.6), walk(b, mid + 25 * S, 3.6));
    a.dir = 1;
    b.dir = -1;
    a.be('guard', 5);
    b.be('guard', 5);
    yield* wait(8 + Math.random() * 16);
  }

  /** Each trick answers with the harm it did, to the other one or, with a minus, to the one who tried it. */
  const tricks = {
    *jab(a, b) {
      for (let i = 0; i < 3; i++) {
        const on = chance(0.7);
        b.be(on ? 'guard' : 'duck', 3);
        a.again(oneOf(['punch', 'kick']));
        yield* wait(11);
        if (on) {
          b.be('reel', 3);
          world.burst(b.middle().x, b.middle().y, 4);
          if (i === 2) world.pow(b.x, floor() - 100 * S, oneOf(['biff', 'bap', 'pow', 'bop']));
        }
        yield* wait(13);
        b.be('guard', 5);
        [a, b] = chance(0.3) ? [b, a] : [a, b];
      }
      return 14;
    },
    *big(a, b) {
      if (chance(0.25)) {
        b.be('duck', 4);
        a.again('kick');
        yield* wait(24);
        say(b, oneOf(['missed.', 'nope', 'too slow']), 44);
        yield* wait(30);
        return 0;
      }
      yield* go.blow(a, b, oneOf(['punch', 'kick']), 8, -8, oneOf(['wham', 'thud', 'bonk', 'bang']));
      yield* wait(36);
      return 24;
    },
    *throwIt(a, b) {
      a.again('throw');
      yield* wait(8);
      if (!go.smash(b, 32, oneOf(['smash', 'crash', 'clang']))) b.hit(a.dir * 9 * S, -10 * S, 0.8);
      crew.react();
      yield* wait(84);
      return 34;
    },
    *stomp(a, b) {
      const x = flat(b.x);
      yield* together(leap(a, x, floor(), 150), (function* () {
        yield* wait(20);
        if (chance(0.4)) yield* walk(b, flat(b.x + (b.x < X(0.5) ? 80 : -80) * S), 5);
      })());
      film.shake(0.6);
      if (Math.abs(a.x - b.x) < 30 * S) {
        b.hit((Math.random() - 0.5) * 8 * S, -7 * S, 1);
        world.pow(b.x, floor() - 80 * S, 'squash');
        yield* wait(40);
        return 28;
      }
      say(b, 'over here.', 46);
      yield* wait(40);
      return 0;
    },
  };
  const special = {
    *cape(a, b) {
      yield* go.fly(a, X(b.x > a.x ? 0.02 : 0.98), stage.sky + 120 * S, 30, 'hover');
      say(a, 'Watch this!', 40);
      yield* wait(26);
      const s = b.x > a.x ? 1 : -1;
      if (chance(0.55)) {
        yield* go.fly(a, b.x, floor() - 34 * S, 26);
        b.hit(s * 12 * S, -8 * S, 0.6);
        world.pow(b.x, floor() - 90 * S, 'zoom');
        yield* go.fly(a, flat(b.x + s * 90 * S), floor(), 12);
        a.be('stand', 6);
        yield* wait(40);
        return 36;
      }
      b.be('duck', 5);
      yield* go.fly(a, X(s > 0 ? 0.95 : 0.05), floor() - 34 * S, 30);
      a.be('splat', 2);
      yield* wait(6);
      const c = a.middle();
      wreck.hole(c.x, c.y, 66 * S, a.outline(c.x, c.y));
      world.pow(c.x, c.y - 50 * S, 'splat');
      a.y = floor();
      a.hit(-s * 2 * S, -2 * S, 0.5);
      crew.react();
      yield* wait(50);
      return -30;
    },
    *night(a, b) {
      a.again('throw');
      yield* wait(10);
      const s = b.x > a.x ? 1 : -1;
      const bat = (film.bat = { x: a.x, y: floor() - 60 * S, a: 0 });
      const hits = chance(0.5);
      const from = { ...bat };
      if (hits) film.later(20, () => (b.be('duck', 4), say(b, 'ha!', 30)));
      for (let t = 0; t <= 80; t++) {
        const u = t / 80;
        bat.x = from.x + Math.sin(u * Math.PI) * 210 * S * s;
        bat.y = from.y - Math.sin(u * Math.PI * 2) * 46 * S;
        bat.a += 0.5;
        if (hits && u > 0.62) {
          b.be('stand', 4);
          if (Math.abs(bat.x - b.x) < 16 * S) break;
        }
        yield;
      }
      film.bat = null;
      const one = hits ? b : a;
      one.hit(-s * (hits ? 6 : 5) * S, -6 * S, 1);
      world.pow(one.x, floor() - 90 * S, 'clonk');
      yield* wait(44);
      return hits ? 30 : -24;
    },
    *web(a, b) {
      film.thread = { from: a, to: b };
      a.be('throw', 4);
      say(a, 'thwip.', 34);
      yield* wait(24);
      const s = b.x > a.x ? 1 : -1;
      // Right over his head, and down on the other side
      go.hurl(b, flat(a.x - s * 110 * S), floor() - 30 * S, 40, 0.3);
      yield* wait(38);
      film.thread = null;
      world.pow(b.middle().x, floor() - 70 * S, 'whump');
      film.shake(0.5);
      yield* wait(36);
      return 32;
    },
    *doodle(a, b) {
      film.frame = { who: a };
      yield* wait(20);
      for (let t = 1; t <= 24; t++) {
        a.size = mix(1, 2, t / 24);
        yield;
      }
      yield* go.blow(a, b, 'punch', 13, -9, 'BIG');
      for (let t = 1; t <= 24; t++) {
        a.size = mix(2, 1, t / 24);
        yield;
      }
      film.frame = null;
      yield* wait(20);
      return 38;
    },
  };
  const nameOf = (one) => Object.keys(film.sticks).find((key) => film.sticks[key] === one);

  /** Until one of them has had enough. The answer is the winner. */
  function* fight(a, b, round) {
    film.hud = { left: { who: a, life: 100 }, right: { who: b, life: 100 }, round };
    const bar = (one) => (film.hud.left.who === one ? film.hud.left : film.hud.right);
    world.pow(X(0.5), mix(stage.sky, floor(), 0.45), oneOf(['fight!', 'ding!', 'round ' + round]));
    let turns = 0;
    let used = '';
    while (bar(a).life > 0 && bar(b).life > 0) {
      yield* meet(a, b);
      // Whoever is behind tries harder
      const p = Math.random() < 0.5 + (bar(b).life - bar(a).life) / 400 ? a : b;
      const q = p === a ? b : a;
      const kinds = ['jab', 'big', 'throwIt', 'stomp', 'special', 'special'].filter((k) => k !== used);
      used = oneOf(kinds);
      const harm = yield* used === 'special' ? special[nameOf(p)](p, q) : tricks[used](p, q);
      const hurt = harm < 0 ? p : q;
      bar(hurt).life = Math.max(0, bar(hurt).life - Math.abs(harm) * (small ? 1.4 : 1.15));
      if (Math.abs(harm) > 25) crew.react();
      turns += 1;
      if (turns > 6) bar(bar(a).life < bar(b).life ? a : b).life = 0;
      yield* wait(10);
    }
    const winner = bar(a).life > 0 ? a : b;
    const loser = winner === a ? b : a;
    loser.hit((loser.x < winner.x ? -4 : 4) * S, -5 * S, 0.9);
    winner.rise();
    yield* wait(44);
    winner.be('cheer', 8);
    film.caption(`${winner.look.name} wins ${reasons.pop()}.`);
    crew.react(true);
    yield* wait(110);
    film.hud = null;
    return [winner, loser];
  }

  yield* comes(cards[0], 0.2, 1);
  yield* comes(cards[1], 0.8, -1);
  const [champion, first] = yield* fight(cards[0], cards[1], 1);
  first.rise();
  yield* wait(40);
  yield* go.exit(first);
  champion.be('guard', 8);
  yield* comes(cards[2], champion.x > X(0.5) ? 0.12 : 0.88, champion.x > X(0.5) ? 1 : -1);
  const [winner, second] = yield* fight(champion, cards[2], 2);

  // ---------- The prize ----------

  const prizes = shuffled([
    function* heavy() {
      film.caption('The title. It is heavier than it looks.');
      winner.be('cheer', 7);
      yield* wait(50);
      const words = go.props().filter(({ el }) => el.classList.contains('ladybug-h1-word'));
      if (words.length) {
        const { el, r } = go.big(words);
        yield* walk(winner, Math.max(X(0.05), Math.min(X(0.95), go.middle(r).x)), 3);
        winner.be('cheer', 6);
        yield* wait(20);
        wreck.loosen(el);
        wreck.wake();
        const fall = Math.sqrt((2 * Math.max(10, floor() - 90 * S - r.bottom)) / 0.42);
        yield* wait(fall);
      } else {
        film.caption('The title is on another part of the page. So he got a card.');
        if (go.props().length) {
          const { el, r } = go.big(go.props());
          yield* walk(winner, Math.max(X(0.05), Math.min(X(0.95), go.middle(r).x)), 3);
          winner.be('cheer', 6);
          wreck.loosen(el);
          wreck.wake();
          yield* wait(Math.sqrt((2 * Math.max(10, floor() - 90 * S - r.bottom)) / 0.42));
        }
      }
      winner.hit(1, 3, 1);
      world.pow(winner.x, floor() - 90 * S, 'title!');
      film.shake(0.8);
    },
    function* sneeze() {
      film.caption('Then a man came to ask about the noise.');
      bald.bag = true;
      bald.put(stage.w + 40, floor(), -1);
      yield* walk(bald, X(0.8), 2.4);
      bald.be('bag', 7);
      say(bald, oneOf(['It is after ten.', 'Some of us sleep.', 'Could you fight quietly?']), 90);
      winner.dir = 1;
      winner.be('guard', 6);
      yield* wait(96);
      say(bald, 'a… a…', 50);
      yield* wait(52);
      film.speed(0.4);
      yield* wait(8);
      film.speed(1);
      say(bald, 'CHOO', 50);
      bald.be('sneeze', 3);
      world.ring(bald.x - 20 * S, floor() - 70 * S);
      film.shake(1.4);
      winner.hit(-14 * S, -8 * S, 0.7);
      second.hit(-10 * S, -6 * S, 0.7);
      go.blast(bald.x, floor(), 14);
      film.caption('New champion: a sneeze.');
      yield* wait(90);
      say(bald, 'Excuse me.', 70);
      bald.be('bag', 8);
      yield* wait(70);
      yield* walk(bald, stage.w + 50, 3);
      bald.away = true;
    },
    function* referee() {
      film.caption('The judges asked for a video replay.');
      winner.be('shrug', 8);
      yield* wait(60);
      film.rewind(true);
      winner.be('look', 7);
      yield* wait(60);
      film.rewind(false);
      film.caption(`The title goes to ${second.look.name}. Sorry.`);
      second.rise();
      yield* wait(50);
      second.be('cheer', 7);
      say(second, 'what? yes!', 70);
      winner.be('palm', 8);
      yield* wait(76);
      yield* walk(winner, second.x + (winner.x > second.x ? 44 : -44) * S, 3.6);
      yield* go.blow(winner, second, 'punch', 7, -7, 'appeal');
    },
  ]);
  yield* prizes[0]();
  crew.react(true);
  yield* wait(80);
  film.ring = null;
  yield* go.repair([winner, second]);
  yield* go.goodbye([winner, second], oneOf(['Good fight.', 'Rematch?', 'My hand hurts.', 'Same time tomorrow?']));
}
