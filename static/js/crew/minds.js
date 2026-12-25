/**
 * What each of the crew likes to do. Every one keeps the habit they have in the picture: the girl with the bun works
 * on an edge, the boy with the glasses sits and points at things, the red-haired girl lies down and draws, the boy in
 * blue touches the cards, the girl in the hat has her small friend with her, the dog is a dog, and the robot flies.
 *
 * Times are in ticks, sixty to a second.
 */
import { wait } from './actor.js';
import { between, clamp, oneOf } from './puppet.js';

const secs = (lo, hi) => Math.floor(between(lo, hi) * 60);
const dark = () => document.documentElement.getAttribute('data-theme') === 'dark';
const HEARTS = ['#f0567a', '#ff8fb0', '#e8415f'];
const PAINTS = ['#ef5b5b', '#f2b632', '#3fbf8f', '#4b83cf', '#9468da'];
const NOTES = ['♪', '♫', '♩'];

/** One of the keys of { this: 3, that: 1 }, this three times as often as that. */
function choose(likes) {
  const all = Object.entries(likes);
  let n = Math.random() * all.reduce((sum, [, much]) => sum + much, 0);
  return all.find(([, much]) => (n -= much) < 0)[0];
}

export function createMinds(stage) {
  const others = (me, test = () => true) => stage.cast.filter((who) => who !== me && !who.away && !who.held && test(who));
  const ladybug = () => window.cfdLadybug && window.cfdLadybug.at();
  const heart = (x, y, n = 1) => {
    for (let i = 0; i < n; i++) stage.bit(x + between(-10, 10), y, { text: '♥', colour: oneOf(HEARTS), dx: between(-16, 16), dy: between(-46, -28), late: i * 130, life: 1100 });
  };
  const side = (me, who) => (me.x < who.x ? 1 : -1);

  /** A place for a pose of this width, and the way there. False if there was none, or it did not get there. */
  function* settle(me, width, where) {
    const spot = stage.spot(me, width, where) || stage.spot(me, width);
    if (!spot) return false;
    me.free = false;
    return yield* me.go(spot);
  }

  // ---------- People ----------

  const things = {
    *wander(me) {
      yield* settle(me, 50, Math.random() < 0.6 ? 'away' : 'here');
      me.free = true;
      yield* me.act('stand', secs(0.8, 2.2));
    },

    *work(me) {
      if (!(yield* settle(me, 96, Math.random() < 0.7 ? 'away' : ''))) return;
      // Legs hang over the edge of a card. On the floor there is no edge.
      const seat = me.likes.seat === 'dangle' && me.ledge.el ? 'dangle' : 'lotus';
      me.free = true;
      for (let i = 0; i < 3 && me.ledge; i++) {
        yield* me.act(seat, secs(3, 6), (t) => {
          if (t % 150 === 70 && Math.random() < 0.5) me.say(oneOf(['</>', '{ }', 'ok!', '✓', '=>']), 70);
        });
        if (seat === 'dangle') yield* me.act('dangleRest', secs(1.5, 3));
        else if (me.name === 'glasses' || Math.random() < 0.3) yield* things.pointAt(me, 'lotusPoint');
      }
      me.free = false;
      yield* me.act('stand', 24);
    },

    *pointAt(me, pose = 'point') {
      const near = stage.ledges.filter((l) => l.card && stage.look(l) && Math.hypot(l.box.left + 60 - me.x, l.box.top + 40 - me.y) < 420);
      const card = near.length ? oneOf(near) : null;
      if (card) me.dir = card.box.left + 60 > me.x ? 1 : -1;
      me.gaze = card && (() => (stage.look(card) ? { x: card.box.left + 60, y: card.box.top + 40 } : null));
      yield* me.act(pose, secs(1.6, 2.6), (t) => {
        if (t === 26) {
          me.say(oneOf(['!', '★', '♥']), 70);
          if (card) stage.nudge(card.el, 'glow');
        }
      });
      me.gaze = null;
    },
    *point(me) {
      yield* settle(me, 60);
      yield* things.pointAt(me);
    },

    *draw(me) {
      if (!(yield* settle(me, 190, Math.random() < 0.6 ? 'away' : ''))) return;
      // The tablet needs room in front of it
      if (me.ledge) me.dir = me.off < 100 ? 1 : me.off > me.ledge.box.right - me.ledge.box.left - 100 ? -1 : me.dir;
      me.free = true;
      yield* me.act('prone', secs(8, 15), (t) => {
        if (t > 60 && t % 80 === 0) {
          stage.bit(me.x + me.dir * 66 * me.size, me.y - 14 * me.size, { text: oneOf(['★', '●', '▲', '♥', '✿', '◆', '☾']), colour: oneOf(PAINTS), dx: me.dir * between(4, 26), dy: between(-70, -44), life: 1900, turn: between(-80, 80) });
        }
      });
      me.free = false;
      yield* me.act('stand', 26);
    },

    /** The card above the one it stands on is just within reach. */
    *push(me) {
      yield* settle(me, 70, Math.random() < 0.5 ? 'away' : '');
      let card = null;
      [me.dir, -me.dir].forEach((dir) => {
        const c = stage.cardAt(me.x + dir * 42 * me.size, me.y - 118 * me.size);
        if (!card && c) {
          card = c;
          me.dir = dir;
        }
      });
      if (!card) {
        yield* things.pointAt(me);
        return;
      }
      yield* me.act('push', 46 * 4, (t) => {
        if (t % 46 !== 12) return;
        stage.nudge(card.el, 'shake');
        stage.bit(me.x + me.dir * 46 * me.size, me.y - 122 * me.size, { text: oneOf(['✦', '★']), colour: oneOf(PAINTS), dx: me.dir * 14, dy: -20, life: 600 });
      });
      yield* me.act('cheer', 50);
    },

    *sip(me) {
      me.free = true;
      yield* me.act('sip', secs(5, 8), (t) => {
        if (t % 40 === 0) stage.bit(me.x + me.dir * 22 * me.size, me.y - 132 * me.size, { text: '~', colour: '#b9c4da', dy: -18, dx: 4, life: 1000 });
      });
    },
    *play(me) {
      yield* settle(me, 60);
      me.free = true;
      yield* me.act('play', secs(5, 9), (t) => {
        if (t % 170 === 120) me.say(oneOf(['+1', 'GG', '↑↑↓↓', '★']), 60);
      });
      yield* me.act('cheer', 60);
    },
    *dance(me) {
      yield* settle(me, 60);
      yield* me.act('dance', secs(4, 7), (t) => {
        if (t % 34 === 0) stage.bit(me.x + between(-20, 20), me.y - 190 * me.size, { text: oneOf(NOTES), colour: oneOf(PAINTS), dx: between(-20, 20), dy: -30, life: 1200 });
      });
    },
    *stretch(me) {
      yield* me.act('stretch', 125);
    },
    *nap(me) {
      if (!(yield* settle(me, 80))) return;
      me.free = false;
      yield* me.act('asleep', secs(8, 14), (t) => {
        if (t % 70 === 30) stage.bit(me.x + me.dir * 14, me.y - 90 * me.size, { text: 'z', colour: '#8f9cc8', dx: 16, dy: -34, life: 1700, size: between(0.8, 1.3) });
      });
      yield* me.act('stretch', 125);
    },
    *jog(me) {
      const wide = me.ledge ? me.ledge.box.right - me.ledge.box.left : 0;
      if (wide < 260) return;
      for (let i = 0; i < 3 && me.ledge; i++) yield* me.walk(i % 2 ? 40 : wide - 40, me.pace.run);
    },

    *watch(me) {
      me.gaze = () => {
        const bug = ladybug();
        if (bug) me.dir = bug.x > me.x ? 1 : -1;
        return bug;
      };
      yield* me.act('watch', secs(2.5, 4), (t) => t === 40 && me.say('🐞', 80));
      me.gaze = null;
    },

    /** Up to somebody on the same ledge, for a high five. */
    *greet(me) {
      const who = others(me, (w) => w.kind === 'person' && w.free && w.ledge && w.ledge === me.ledge).sort((a, b) => Math.abs(a.x - me.x) - Math.abs(b.x - me.x))[0];
      if (!who) {
        yield* me.act('wave', 80);
        return;
      }
      const s = side(me, who);
      const apart = 90 * me.size;
      who.free = false;
      who.mind = (function* () {
        who.dir = -s;
        yield* who.act('wave', 400);
      })();
      yield* me.walk(() => who.off - s * apart, me.pace.walk * 1.3);
      if (who.ledge !== me.ledge || !me.ledge || Math.abs(Math.abs(who.x - me.x) - apart) > 12) return;
      me.dir = s;
      const five = function* (it, first) {
        yield* it.act('five', 34, (t) => {
          if (first && t === 15) stage.bit((me.x + who.x) / 2 - 2, me.y - 150 * me.size, { text: '✸', colour: '#f2b632', dy: -6, life: 500, size: 1.7 });
        });
        yield* it.act('cheer', 40);
      };
      who.mind = five(who, false);
      yield* five(me, true);
    },

    *pet(me) {
      const dog = others(me, (w) => w.kind === 'dog' && w.free && w.ledge && w.ledge === me.ledge)[0];
      if (!dog) {
        yield* things.wander(me);
        return;
      }
      const s = side(me, dog);
      dog.free = false;
      dog.mind = (function* () {
        dog.dir = -s;
        yield* dog.act('sit', 420);
      })();
      yield* me.walk(() => dog.off - s * 60 * me.size, me.pace.walk * 1.4);
      if (dog.ledge !== me.ledge || !me.ledge) return;
      me.dir = s;
      dog.cheer();
      dog.mind = dog.act('happy', 190);
      yield* me.act('pet', 170, (t) => t % 45 === 25 && heart(dog.x, dog.y - 100 * dog.size));
    },
  };

  const LIKES = {
    bun: { work: 6, wander: 3, sip: 1.5, greet: 1.5, pet: 1.5, stretch: 1, watch: 1, seat: 'dangle' },
    glasses: { work: 6, point: 2, sip: 2, wander: 2, greet: 1.5, pet: 1, watch: 1, stretch: 1, seat: 'lotus' },
    red: { draw: 7, wander: 3, pet: 2, dance: 1, watch: 1.5, greet: 1, seat: 'lotus' },
    blue: { push: 5, play: 3, dance: 1.5, jog: 1.5, wander: 2, greet: 2, pet: 1, seat: 'dangle' },
    beanie: { work: 5, dance: 3, wander: 2.5, play: 1.5, greet: 1, pet: 1, sip: 1, seat: 'dangle' },
  };
  const FIRST = { bun: 'work', glasses: 'work', red: 'draw', blue: 'push', beanie: 'work' };

  function* person(me) {
    if (!me.met) {
      me.met = true;
      yield* things[FIRST[me.name]](me);
    }
    while (true) {
      me.free = true;
      me.goal = null;
      me.gaze = null;
      yield* me.act('stand', secs(0.4, 1.4));
      me.free = false;
      const { seat, ...likes } = me.likes;
      if (dark()) likes.nap = 1.2;
      if (!ladybug()) delete likes.watch;
      yield* things[choose(likes)](me);
    }
  }

  // ---------- The dog ----------

  const tricks = {
    *roam(me) {
      yield* settle(me, 60, Math.random() < 0.6 ? 'away' : 'here');
    },
    *sit(me) {
      me.free = true;
      yield* me.act('sit', secs(3, 6));
    },
    *scratch(me) {
      yield* me.act('scratch', secs(1.4, 2.4));
      yield* me.act('sit', secs(1, 2));
    },
    *sleep(me) {
      yield* settle(me, 90);
      me.free = true;
      yield* me.act('lie', 70);
      yield* me.act('asleep', secs(7, 13), (t) => {
        if (t % 80 === 20) stage.bit(me.x + me.dir * 20, me.y - 60 * me.size, { text: 'z', colour: '#8f9cc8', dx: 14, dy: -30, life: 1700 });
      });
      yield* me.act('bow', 50);
    },
    *race(me) {
      const wide = me.ledge ? me.ledge.box.right - me.ledge.box.left : 0;
      if (wide < 240) return;
      const from = me.off;
      yield* me.act('bow', 40);
      for (let i = 0; i < 4 && me.ledge; i++) yield* me.walk(clamp(from + (i % 2 ? -1 : 1) * between(140, 420), 30, wide - 30), me.pace.run);
    },
    /** Under the ladybug, wherever she goes, and up at her. */
    *hunt(me) {
      const until = stage.now + secs(5, 9);
      me.gaze = ladybug;
      while (stage.now < until && me.ledge) {
        const bug = ladybug();
        if (!bug) break;
        const to = () => (ladybug() || bug).x - me.ledge.box.left;
        if (Math.abs(clamp(to(), 20, me.ledge.box.right - me.ledge.box.left - 20) - me.off) > 34) yield* me.walk(to, me.pace.run);
        if (!me.ledge) return;
        me.gaze = ladybug;
        if (bug.y > me.y - 260 && Math.random() < 0.6) yield* me.leap(me.ledge, me.off, 44);
        else yield* me.act('beg', 50);
        yield* me.act('bark', 42, (t) => {
          if (t !== 5) return;
          me.say(oneOf(['woof!', '🐞!', 'arf!']), 50);
          window.cfdLadybug.startle(me.x, me.top(), 190);
        });
      }
      me.gaze = null;
    },
    /** To somebody it likes, to be petted. */
    *visit(me) {
      const who = others(me, (w) => w.kind === 'person' && w.free && w.ledge)[0];
      if (!who) return;
      const box = stage.look(who.ledge);
      const s = side(me, who);
      if (who.ledge !== me.ledge) {
        const off = clamp(who.off - s * 34, 20, box.right - box.left - 20);
        yield* me.go({ ledge: who.ledge, off });
      } else yield* me.walk(() => who.off - s * 34, me.pace.run);
      if (!me.ledge || me.ledge !== who.ledge) return;
      me.dir = side(me, who);
      me.free = true;
      yield* me.act('sit', secs(2, 4), (t) => t === 20 && me.say('♥', 60));
    },
  };
  function* dog(me) {
    while (true) {
      me.free = true;
      me.goal = null;
      me.gaze = null;
      yield* me.act('stand', secs(0.3, 1.2));
      me.free = false;
      yield* tricks[choose({ roam: 3, sit: 2.5, scratch: 1, sleep: dark() ? 2.5 : 1.2, race: 1.5, visit: 2.5, hunt: ladybug() ? 3.5 : 0 })](me);
    }
  }

  // ---------- The robot ----------

  const flights = {
    *drift(me) {
      const x = between(50, stage.w - 50);
      const y = between(stage.sky + 110, stage.floor.box.top - 60);
      yield* me.soar({ x, y }, 3.4);
      yield* me.act('fly', secs(1, 2.5));
    },
    *scan(me) {
      const cards = stage.ledges.filter((l) => l.card);
      if (!cards.length) return;
      const card = oneOf(cards);
      const at = () => (stage.look(card) ? { x: clamp(card.box.left - 6, 34, stage.w - 60), y: card.box.top + 34 } : me);
      yield* me.soar(at, 5);
      if (!stage.look(card) || !stage.inView(card)) return;
      me.dir = 1;
      me.gaze = null;
      yield* me.act('scan', 130, (t) => {
        me.y -= stage.scroll.dy;
        if (t === 20) stage.nudge(card.el, 'glow');
      });
      me.say('✓', 70);
      yield* me.act('wave', 60);
    },
    *visit(me) {
      const who = others(me, (w) => w.free && w.kind !== 'robot')[0];
      if (!who) return;
      const s = who.x > stage.w / 2 ? -1 : 1;
      yield* me.soar(() => ({ x: who.x + s * 58, y: who.y - 60 * who.size }), 5, 8);
      me.dir = -s;
      me.say(oneOf(['bip!', '♥', '01', ':)']), 80);
      if (who.free && who.kind === 'person') {
        who.free = false;
        who.dir = s;
        who.mind = who.act('wave', 80);
      }
      if (who.kind === 'dog') who.cheer();
      yield* me.act('wave', 90);
    },
    *follow(me) {
      const until = stage.now + secs(4, 7);
      while (stage.now < until && stage.mouse.since < 200) {
        yield* me.soar(() => ({ x: clamp(stage.mouse.x + (stage.mouse.x > stage.w - 140 ? -74 : 74), 30, stage.w - 30), y: clamp(stage.mouse.y + 40, stage.sky + 80, stage.h - 20) }), 6.5, 14);
        yield* me.act('fly', 24);
      }
      yield* me.act('love', 60);
    },
    *escort(me) {
      const until = stage.now + secs(4, 6);
      while (stage.now < until && ladybug()) {
        yield* me.soar(() => {
          const bug = ladybug() || me;
          return { x: clamp(bug.x - 60, 30, stage.w - 30), y: Math.max(stage.sky + 80, bug.y + 50) };
        }, 6, 16);
        yield* me.act('fly', 20);
      }
      me.say('🐞', 70);
    },
    *loop(me) {
      if (me.y < stage.sky + 170) return;
      yield* me.loop();
      yield* me.act('love', 60);
    },
    *rest(me) {
      const spot = stage.spot(me, 60);
      if (!spot) return;
      me.goal = spot;
      const box = () => stage.look(spot.ledge) || { left: me.x - spot.off, top: me.y };
      yield* me.soar(() => ({ x: box().left + spot.off, y: box().top }), 4.4, 2.4);
      if (!stage.look(spot.ledge)) return;
      me.spin = 0;
      me.stand(spot.ledge, spot.off);
      yield* me.act('stand', 60);
      me.free = true;
      yield* me.act('asleep', secs(5, 9), (t) => {
        if (t % 80 === 20) stage.bit(me.x + 14, me.y - 90 * me.size, { text: 'z', colour: '#6fb8f0', dx: 14, dy: -30, life: 1700 });
      });
      me.free = false;
      me.goal = null;
      yield* me.act('stand', 30);
      if (me.ledge) yield* me.soar({ x: me.x, y: Math.max(stage.sky + 100, me.y - 70) }, 3);
    },
  };
  function* robot(me) {
    if (!me.air) yield* me.soar({ x: me.x, y: me.y - 40 }, 3);
    while (true) {
      me.gaze = null;
      me.goal = null;
      me.air = me.air || { kind: 'fly' };
      yield* me.act('fly', secs(0.4, 1.4));
      yield* flights[choose({ drift: 2.5, scan: 3, visit: 2, loop: 0.8, rest: dark() ? 2 : 1, escort: ladybug() ? 1.2 : 0, follow: stage.mouse.since < 150 ? 3 : 0 })](me);
    }
  }

  // ---------- The film ----------

  /** Down to the floor from wherever it is. It may still be in the picture, as big as it was drawn there. */
  function* down(me) {
    if (me.air && me.air.kind === 'still') me.jump(stage.floor, clamp(me.x, 40, stage.w - 110), 40);
    while (me.air) yield;
  }

  /** In the seats at the side, until it is over. */
  function* audience(me, seat) {
    me.free = false;
    me.goal = null;
    const look = () => (stage.show ? stage.show.at() : null);
    const face = () => {
      const at = look();
      if (at) me.dir = at.x > me.x ? 1 : -1;
    };
    if (me.kind === 'robot') {
      yield* me.soar({ x: seat.off < stage.w / 2 ? 46 : stage.w - 46, y: stage.sky + (stage.floor.box.top - stage.sky) * 0.45 }, 5, 6);
    } else {
      yield* down(me);
      yield* me.go(seat, me.pace.run * 1.7);
    }
    me.gaze = look;
    me.strapped = true;
    me.ouch = false;
    let seen = stage.show ? stage.show.cheers : 0;
    while (stage.show) {
      face();
      if (me.ouch) {
        me.say(oneOf(me.kind === 'dog' ? ['?!', 'arf!'] : ['ow!', 'hey!', 'my popcorn!', 'watch it!']), 70);
        yield* me.act(me.kind === 'dog' ? 'crouch' : 'duck', 54);
        me.ouch = false;
      }
      if (stage.show.cheers !== seen) {
        seen = stage.show.cheers;
        yield* wait(Math.floor(between(4, 22)));
        if (stage.show && me.lift < 2 && (stage.show.big || Math.random() < 0.6)) {
          if (Math.random() < 0.6) me.say(oneOf({ person: ['wow!', 'ouch', 'ha ha', 'again!', '👏'], dog: ['woof!', '?!'], robot: ['bip!', '10/10', 'error?'] }[me.kind]), 70);
          me.cheer();
          yield* me.act({ person: 'cheer', dog: 'bark', robot: 'love' }[me.kind], 56);
        }
      }
      me.be({ person: 'popcorn', dog: 'sit', robot: 'fly' }[me.kind]);
      yield;
    }
    me.gaze = null;
    me.strapped = false;
    yield* me.act({ person: 'cheer', dog: 'happy', robot: 'love' }[me.kind], 60);
  }

  /** The red-haired girl draws the hero of it. there: called when she lies in her place. */
  function* artist(me, x, seat, there) {
    me.free = false;
    me.goal = null;
    yield* down(me);
    yield* me.go({ ledge: stage.floor, off: x }, me.pace.run);
    if (me.ledge === stage.floor) there();
    me.strapped = false;
    me.dir = 1;
    me.gaze = null;
    me.be('prone');
    while (stage.show && stage.show.drawing) yield;
    yield* me.act('stand', 20);
    if (stage.show) yield* audience(me, seat);
  }

  /** Up to the film button, to point it out. x: beside it. */
  function* invite(me, x) {
    me.free = false;
    while (me.air) yield;
    if (!(yield* me.go({ ledge: stage.floor, off: x }, me.pace.walk * 1.5))) return;
    me.dir = 1;
    me.say('a film?', 120);
    yield* me.act('point', 130);
    yield* me.act('cheer', 50);
  }

  // ---------- For all of them ----------

  const life = { person, dog, robot };
  const minds = {
    likes: LIKES,
    things,
    live: (me) => life[me.kind](me),
    audience,
    artist,
    invite,

    /** Somebody clicked it. */
    *poked(me) {
      me.free = false;
      me.strapped = false;
      heart(me.x, me.top(), 3);
      me.cheer();
      if (me.kind === 'robot') {
        if (me.ledge) yield* me.soar({ x: me.x, y: me.y - 90 }, 4);
        if (me.y > stage.sky + 150) yield* me.loop();
        yield* me.act('love', 60);
      } else if (me.kind === 'dog') {
        me.say(oneOf(['woof!', '♥']), 60);
        if (me.ledge) yield* me.leap(me.ledge, me.off, 40);
        yield* me.act('happy', 80);
      } else {
        me.say(oneOf(['hi!', '♥', ':)', '</>', 'yay!']), 80);
        if (me.ledge) yield* me.leap(me.ledge, me.off, 34);
        yield* me.act('wave', 90);
      }
    },

    /** After the mouse let go of it. */
    *dropped(me) {
      if (me.kind === 'robot') {
        me.say('!', 40);
        yield* me.act('held', 26);
        yield* me.soar({ x: me.x, y: clamp(me.y - 30, stage.sky + 90, stage.h - 30) }, 3);
        return;
      }
      while (me.air) yield;
      me.be('land', 4);
      yield* wait(16);
      if (me.tumbled) {
        // That hurt. It takes a moment to find out which way is up.
        me.tumbled = false;
        me.say(oneOf(me.kind === 'dog' ? ['?!'] : ['ouch', 'ow.', 'who did that?', 'my back…']), 80);
        yield* me.act(me.kind === 'dog' ? 'lie' : 'duck', 76, (t) => {
          if (t % 14 === 0) stage.bit(me.x + Math.cos(t) * 16, me.y - 116 * me.size, { text: '✶', colour: '#f2b632', dx: Math.cos(t) * 16, dy: -12, life: 700 });
        });
        return;
      }
      if (me.kind === 'dog') yield* me.act('happy', 50);
      else yield* me.act(Math.random() < 0.5 ? 'cheer' : 'wave', 70);
    },

    /** Back into view after the page moved on without it. */
    *back(me) {
      if (me.kind === 'robot') {
        me.put(me.x < stage.w / 2 ? -40 : stage.w + 40, clamp(me.y, stage.sky + 100, stage.h - 60));
        yield* me.soar({ x: between(70, stage.w - 70), y: between(stage.sky + 120, stage.h * 0.7) }, 6);
        return;
      }
      const under = me.y > stage.h * 0.5;
      const spot = (() => {
        me.ledge = null;
        return stage.spot(me, 60) || { ledge: stage.floor, off: between(40, stage.w - 40) };
      })();
      me.goal = spot;
      const x = stage.look(spot.ledge).left + spot.off;
      if (me.kind === 'person' && !under) {
        me.put(clamp(x + between(-60, 60), 20, stage.w - 20), stage.sky - 10);
        me.sail(spot.ledge, spot.off, 1);
      } else if (under) {
        me.put(clamp(x + between(-90, 90), 20, stage.w - 20), stage.h + 90);
        me.jump(spot.ledge, spot.off);
      } else {
        const s = Math.random() < 0.5 ? -1 : 1;
        me.put(s < 0 ? -50 : stage.w + 50, stage.floor.box.top);
        me.stand(stage.floor, s < 0 ? -50 : stage.w + 50);
        yield* me.walk(s < 0 ? between(60, stage.w / 2) : between(stage.w / 2, stage.w - 60), me.pace.run);
      }
      while (me.air) yield;
      me.be('land', 5);
      yield* wait(10);
    },

    /** On to the page, for one who was not there. */
    *enter(me) {
      me.met = true;
      me.free = false;
      if (me.kind === 'robot') {
        me.put(Math.random() < 0.5 ? -40 : stage.w + 40, stage.h * 0.5);
        me.air = { kind: 'fly' };
        me.show(true);
        yield* me.soar({ x: between(80, stage.w - 80), y: between(stage.sky + 120, stage.h * 0.6) }, 5);
        return;
      }
      me.ledge = null;
      const spot = me.kind === 'person' && Math.random() < 0.6 && stage.spot(me, 60);
      if (spot) {
        me.put(stage.look(spot.ledge).left + spot.off + between(-40, 40), stage.sky - 10);
        me.sail(spot.ledge, spot.off, 1);
        me.show(true);
        while (me.air) yield;
        me.be('land', 5);
        yield* wait(10);
        return;
      }
      const s = Math.random() < 0.5 ? -1 : 1;
      me.stand(stage.floor, s < 0 ? -50 : stage.w + 50);
      me.put(me.off, stage.floor.box.top);
      me.show(true);
      yield* me.walk(s < 0 ? between(60, stage.w / 2) : between(stage.w / 2, stage.w - 60), me.pace.run);
    },

    /** Off the page. */
    *leave(me, bye) {
      me.free = false;
      me.strapped = false;
      me.gaze = null;
      if (me.kind !== 'robot') yield* down(me);
      if (bye) yield* me.act({ person: 'wave', dog: 'happy', robot: 'wave' }[me.kind], 50);
      const s = me.x < stage.w / 2 ? -1 : 1;
      if (me.kind === 'robot') {
        yield* me.soar({ x: me.x + s * 80, y: -60 }, 8, 12);
      } else {
        if (me.ledge && me.ledge.el) yield* me.go({ ledge: stage.floor, off: clamp(me.x + s * 60, 30, stage.w - 30) }, me.pace.run);
        while (me.air) yield;
        yield* me.walk(s < 0 ? -56 : stage.w + 56, me.pace.run * 1.15);
      }
      me.show(false);
      me.ledge = null;
      me.air = null;
    },

    /** Out of the picture at the top of the page: there it is as big as it was drawn, and it shrinks as it jumps. */
    *emerge(me, { x, y, big, pose, dir }, late) {
      me.free = false;
      me.goal = null;
      yield* wait(late);
      me.put(x, y, 'page');
      me.air = { kind: 'still' };
      me.dir = me.turn = dir;
      me.grow = big / me.size;
      me.be(pose, 1);
      me.show(true);
      const tall = me.kind === 'person' ? 110 : 60;
      for (let i = 0; i < 9; i++) stage.bit(x + between(-40, 40) * big, y - between(0, tall * 1.6) * big, { text: '✦', colour: oneOf(['#ffffff', '#ffe28a', '#9fdcff']), dx: between(-50, 50), dy: between(-60, 20), life: 1000, late: i * 40, size: between(0.8, 2) });
      yield* wait(46);
      if (me.kind === 'robot') {
        const from = me.grow;
        me.air = { kind: 'fly' };
        me.into('screen');
        for (let t = 1; t <= 50; t++) {
          me.grow = from + (1 - from) * (t / 50);
          me.y -= 1;
          yield;
        }
        return;
      }
      me.be('crouch', 9);
      yield* wait(11);
      // Beside the others, not on top of them
      const free = (off) => Math.min(60, ...others(me, (w) => (w.goal || w).ledge === stage.floor).map((w) => Math.abs((w.goal || w).off - off)));
      const places = Array.from({ length: 12 }, () => clamp(me.x + between(-150, 150), 34, stage.w - (stage.bar ? 34 : 104)));
      const off = places.reduce((best, x) => (free(x) > free(best) ? x : best));
      me.goal = { ledge: stage.floor, off };
      me.jump(stage.floor, off, 60);
      while (me.air) yield;
      me.be('land', 4);
      yield* wait(12);
      if (me.kind === 'dog') yield* me.act('bow', 50);
      else yield* me.act('wave', 60);
    },
  };
  return minds;
}
