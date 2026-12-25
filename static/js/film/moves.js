/**
 * What the figures can do, for all the films: walk, jump, fly, hit, throw, get up, go through a hole, and the ways a
 * film can end. Every move is a generator that is asked for a step sixty times a second, as in ../crew/minds.js.
 */
import { clamp, mix, oneOf, smooth } from '../crew/puppet.js';
import { GRAVITY, POINT } from './stick.js';

export function* wait(ticks) {
  for (let i = 0; i < ticks; i++) yield;
}

/** Several things at the same time, until the last of them is done. */
export function* together(...tracks) {
  let left = tracks;
  while (left.length) {
    left = left.filter((t) => !t.next().done);
    if (left.length) yield;
  }
}

/** The same, each a little after the one before. */
export const inTurn = (gap, tracks) => together(...tracks.map((track, i) => (function* () {
  yield* wait(i * gap);
  yield* track;
})()));

/** The list in another order. */
export function shuffled(list) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export const chance = (part) => Math.random() < part;

const REPAIRS = [
  ['glasses', 'Ctrl+Z', 'Ctrl + Z'],
  ['bun', 'git revert', 'git revert everything'],
  ['beanie', 'F5?', 'Have you tried F5?'],
  ['blue', 'backup!', 'Always keep a backup.'],
  ['glasses', 'rollback!', 'It was a Friday deploy.'],
];
const ENDS = ['The End. No websites were harmed.', 'The End. The intern fixed it.', 'The End. It worked in staging.', 'The End. Closed as “cannot reproduce”.', 'The End. See the changelog.'];

export function createMoves(film) {
  const { stage, wreck, world, crew } = film;
  const S = film.scale;
  const { small, wings } = crew;
  const floor = () => world.floor();

  const go = {
    S,
    small,
    floor,
    /** A place between the seats: 0 is the left end, 1 the right one. */
    X: (part) => mix(wings[0], wings[1], part),
    say: (who, text, ticks = 80) => who.say(text, ticks),

    *walk(who, to, pace = 1.5) {
      pace *= S;
      let v = 0;
      while (Math.abs(to - who.x) > pace && !who.limp) {
        who.dir = to > who.x ? 1 : -1;
        v += (pace - v) * 0.12;
        who.x += who.dir * v;
        who.run = clamp((v / S - 2) / 2, 0, 1);
        who.phase += v / S / who.size / mix(44, 84, who.run);
        who.be('walk', 5);
        yield;
      }
      if (!who.limp) who.be('stand', 7);
    },

    /**
     * A jump to a place, and down on the feet. to: how high that is, or a thing from props(). It may move while somebody
     * is in the air, and whoever lands where nothing is any more falls.
     */
    *leap(who, x, to = floor(), high = 50) {
      const level = () => (to.el ? to.r.top : to);
      const y = level();
      who.on = null;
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
        if (who.limp) return;
        const u = t / lasts;
        who.x = mix(from.x, x, u);
        who.y = mix(from.y, level(), u) - 4 * b * u * (1 - u);
        yield;
      }
      who.x = x;
      who.y = level();
      if (who.y < floor() - 4) {
        who.on = wreck.under(x, who.y);
        if (!who.on) {
          who.slip();
          return;
        }
      }
      who.be('crouch', 3);
      world.dust(x, who.y, 3);
      yield* wait(7);
      if (!who.limp) who.be('stand', 6);
    },

    /** Down from the top of the window, and on to the feet. */
    *drop(who, x, dir = -1) {
      who.put(x, stage.sky - 20, dir);
      who.be('jump', 1);
      for (let v = 0; who.y < floor(); v += GRAVITY) {
        who.y = Math.min(floor(), who.y + v);
        yield;
      }
      who.be('crouch', 3);
      world.dust(x, floor(), 5);
      yield* wait(16);
      who.be('stand', 9);
    },

    /** Through the air to a place, without falling. */
    *fly(who, x, y, ticks, pose = 'fly') {
      const from = { x: who.x, y: who.y };
      if (Math.abs(x - from.x) > 3) who.dir = x > from.x ? 1 : -1;
      who.be(pose, 8);
      for (let t = 1; t <= ticks && !who.limp; t++) {
        const u = pose === 'fly' ? (t / ticks) ** 1.6 : smooth(t / ticks);
        who.x = mix(from.x, x, u);
        who.y = mix(from.y, y, u);
        yield;
      }
    },

    /** One hits another. how: 'punch' or 'kick'. Without vx and vy the other one stays on the feet. */
    *blow(a, b, how, vx, vy, word) {
      a.dir = b.x > a.x ? 1 : -1;
      a.again(how);
      yield* wait(11);
      const c = b.middle();
      if (word) world.pow(c.x, c.y - 20 * S, word);
      world.burst(c.x, c.y, 7);
      if (vx || vy) b.hit(vx * a.dir * S, vy * S, 0.8);
      yield* wait(15);
    },

    /** Throws a limp one so that it gets to a place in this many ticks. */
    hurl(who, x, y, ticks, spin = 0.4) {
      const from = who.at(POINT.HIP);
      who.hit((x - from.x) / ticks, (y - from.y) / ticks - (GRAVITY * ticks) / 2, spin);
    },

    /** The same, into something on the page, which breaks. False if there is nothing left. */
    smash(who, ticks = 34, word = 'smash') {
      const list = go.props().filter(({ r }) => r.width > 60);
      if (!list.length) return false;
      const { el, r } = chance(0.5) ? go.big(list) : oneOf(list);
      const to = go.middle(r);
      go.hurl(who, to.x, to.y, ticks);
      film.later(ticks - 1, () => {
        wreck.shatter(el, to.x, to.y, 8);
        world.pow(to.x, to.y, word);
        if (who.limp) who.hit(0, 1, 0.5);
      });
      return true;
    },

    *up(who, after = 30) {
      yield* wait(after);
      who.rise();
      yield* wait(42);
      if (!who.limp) who.be('stand', 10);
    },

    /** The red-haired girl draws it, line by line. */
    *drawn(who, part) {
      const x = go.X(part);
      // She may have to come down from a card first
      const ready = crew.draw(x - (small ? 62 : 74) * S);
      for (let t = 0; t < 270 && !ready(); t++) yield;
      yield* wait(40);
      who.put(x, floor(), 1);
      for (who.drawn = 0; who.drawn < 1; who.drawn += 0.0095) yield;
      who.drawn = 1;
      world.burst(x, floor() - 45 * S, 8);
      yield* wait(20);
      crew.draw(null);
    },

    /** Punches a hole in the page, an arm's length away. */
    *punchHole(who, r = 46) {
      const x = who.x + who.dir * 52 * S;
      const y = floor() - 58 * S;
      who.again('punch');
      yield* wait(11);
      wreck.hole(x, y, r * S);
      world.pow(x, y - 40 * S, oneOf(['crunch', 'crack', 'rip']));
      world.burst(x, y, 14);
      yield* wait(20);
      return { x, y };
    },

    /** Into a hole, and out of one. */
    *into(who, hole) {
      who.dir = hole.x > who.x ? 1 : -1;
      who.be('fly', 5);
      const from = { x: who.x, y: who.y };
      for (let t = 1; t <= 13; t++) {
        who.x = mix(from.x, hole.x, t / 13);
        who.y = mix(from.y, hole.y + 40 * S, t / 13);
        who.size = mix(1, 0.12, (t / 13) ** 3);
        yield;
      }
      who.away = true;
      who.size = 1;
    },
    *out(who, hole, dir) {
      who.size = 0.12;
      who.put(hole.x, hole.y + 30 * S, dir);
      who.be('jump', 1);
      const x = hole.x + dir * 58 * S;
      for (let t = 1; t <= 16; t++) {
        const u = t / 16;
        who.size = Math.min(1, 0.12 + u * 1.4);
        who.x = mix(hole.x, x, u);
        who.y = mix(hole.y + 30 * S, floor(), u) - Math.sin(u * Math.PI) * 26 * S;
        yield;
      }
      who.size = 1;
      who.y = floor();
      who.be('stand', 6);
    },

    /** Things on the page that can be broken, and are in view. */
    props: () => wreck.things().map((el) => ({
      el,
      /** Where it is at this moment: the page may have been scrolled. */
      get r() {
        return el.getBoundingClientRect();
      },
    })),
    middle: (r) => ({ x: (r.left + r.right) / 2, y: (r.top + r.bottom) / 2 }),
    big: (list) => [...list].sort((a, b) => b.r.width * b.r.height - a.r.width * a.r.height)[0],

    /** Everything there is flies apart, away from a point. */
    blast(x, y, force = 15) {
      go.props().forEach(({ el, r }) => {
        const c = go.middle(r);
        film.later(Math.hypot(c.x - x, c.y - y) / 26, () => wreck.shatter(el, x, y + 40, force));
      });
    },

    /** Somebody in the seats knows how to put it all back. */
    *repair(present) {
      const [who, text, caption] = oneOf(small ? REPAIRS.filter(([name]) => name === 'glasses') : REPAIRS);
      crew.say(who, text, 120);
      film.caption(caption);
      yield* wait(66);
      film.rewind(true);
      world.pull = 1;
      wreck.undo();
      present.forEach((one) => one.rise());
      yield* wait(84);
      film.rewind(false);
      wreck.clear();
      crew.react(true);
      yield* wait(26);
    },

    /** A last wave, and off, each in their own way. */
    *goodbye(present, last) {
      film.caption(oneOf(ENDS));
      present.forEach((one) => {
        if (one.limp) one.rise();
        one.y = floor();
        one.be(oneOf(['wave', 'wave', 'cheer']), 10);
      });
      if (last && present.length) go.say(oneOf(present), last, 100);
      yield* wait(120);
      yield* inTurn(6, present.map((one) => go.exit(one)));
    },
    *exit(one) {
      if (one.look === film.cast.cape) {
        one.be('hover', 8);
        yield* wait(12);
        yield* go.fly(one, one.x + 120 * one.dir, stage.sky - 80, 60);
      } else {
        const s = one.x < stage.w / 2 ? -1 : 1;
        yield* go.walk(one, s < 0 ? -40 : stage.w + 50, 2.6 + Math.random());
      }
      one.away = true;
    },
  };
  return go;
}
