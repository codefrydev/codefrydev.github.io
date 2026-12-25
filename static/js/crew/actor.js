/**
 * A body on the page: standing on a ledge, jumping to another, falling, going up or down under an umbrella, flying, or
 * hanging from the mouse. The drawing is in people.js, dog.js and robot.js; what a body does next is in minds.js.
 *
 * A mind is a generator that is asked for one step in every tick, so "walk there, then jump" is written just so.
 */
import { clamp, mix, oneOf, toward, TAU } from './puppet.js';
import { inside, layerOf } from './stage.js';

const GRAVITY = 0.32; // pixels, in a tick, in a tick
const FLOAT = 2.5; // how fast one sinks under an umbrella
const NS = 'http://www.w3.org/2000/svg';

export function* wait(ticks) {
  for (let i = 0; i < ticks; i++) yield;
}

/**
 * kind: 'person', 'dog' or 'robot'. draw: from createPerson() and the like. size: pixels to a unit. grip: where the
 * mouse holds it, in units above the ground. stride: how far it gets with one round of steps.
 */
export function createActor(stage, { name, kind, make, size, grip, wide, stride, jumps, pace }) {
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('class', 'crew-one is-out');
  svg.innerHTML = `<g data-a="flip"></g><path data-a="belt" fill="none" stroke="#e2474b" stroke-width="3.4" stroke-linecap="round"/><g data-a="say" visibility="hidden"><path fill="#fff" stroke="#1b2036" stroke-width="2"/><text fill="#1b2036" y="-8"></text></g>`;
  const flip = svg.querySelector('[data-a="flip"]');
  const bubble = svg.querySelector('[data-a="say"]');
  const belt = svg.querySelector('[data-a="belt"]');
  let belted = false;
  const body = make(flip);

  const me = {
    name, kind, size, wide, jumps, pace, svg,
    x: 0, y: 0, dir: 1, layer: 'screen',
    ledge: null, off: 0, // where it stands
    air: null, // how it is off the ground: { kind: 'arc' | 'float' | 'fall' | 'fly', ... }
    held: null, // the mouse that holds it
    goal: null, // the place it is on its way to
    away: true, // not on the page
    free: false, // the others may ask it for something
    mind: null,
    phase: 0, run: 0, turn: 1, spin: 0, grow: 1, rise: 0,
    gaze: null, // a function that says what it looks at
    lost: 0,
    strapped: false, // in a seat of the cinema
    lift: 0, drop: 0, // how far the belt lets it rise, and how fast it comes down
    tumbled: false, // it has just fallen hard
    ouch: false,
  };
  let lastPull = 1;
  let bumped = -100;
  const eyes = { x: 0, y: 0, w: 0 };
  const was = { x: 0, y: 0, phase: 0, turn: 1, spin: 0, grow: 1, vx: 0, vy: 0 };
  let said = 0;
  let restless = 60;
  stage.layer.screen.appendChild(svg);
  body.pose.be(kind === 'robot' ? 'fly' : 'stand', 1, 0);

  me.be = (pose, ticks = 14) => body.pose.be(pose, ticks, stage.now);
  me.cheer = () => body.cheer && body.cheer();
  me.top = () => me.y - grip * size;

  /** Moves it to the other layer without moving it on the screen. */
  me.into = (layer) => {
    if (me.layer === layer) return;
    const by = layer === 'page' ? 1 : -1;
    was.x += by * stage.scroll.x;
    was.y += by * stage.scroll.y;
    me.layer = layer;
    stage.layer[layer].appendChild(svg);
  };

  me.put = (x, y, layer = 'screen') => {
    me.into(layer);
    me.x = x;
    me.y = y;
    was.x = x + (layer === 'page' ? stage.scroll.x : 0);
    was.y = y + (layer === 'page' ? stage.scroll.y : 0);
    was.vx = was.vy = 0;
  };

  me.stand = (ledge, off) => {
    me.into(layerOf(ledge));
    me.ledge = ledge;
    me.off = off;
    me.air = null;
    me.lost = 0;
  };

  me.show = (on) => {
    me.away = !on;
    svg.classList.toggle('is-out', !on);
  };

  me.say = (text, ticks = 100) => {
    const w = 15 + [...text].length * 8;
    const [mark, words] = bubble.children;
    words.textContent = text;
    mark.setAttribute('d', `M${-w} -34 Q${-w} -40 ${-w + 7} -40 L${w - 7} -40 Q${w} -40 ${w} -34 L${w} -7 Q${w} 0 ${w - 7} 0 L6 0 L0 9 L-5 0 L${-w + 7} 0 Q${-w} 0 ${-w} -7 Z`);
    said = stage.now + ticks;
    if (stage.show && stage.show.heard) stage.show.heard(name, text, me.x);
  };

  // ---------- Off the ground ----------

  /** A jump that ends on a ledge, wherever that has moved to by then. */
  me.jump = (ledge, off, clear) => {
    const box = stage.look(ledge);
    const y = box.top;
    const x = box.left + off;
    const over = clear || 20 + Math.abs(x - me.x) * 0.07;
    const up = Math.max(0, me.y - y) + over;
    const down = Math.max(0, y - me.y) + over;
    me.into(layerOf(ledge));
    if (Math.abs(x - me.x) > 4) me.dir = x > me.x ? 1 : -1;
    me.air = { kind: 'arc', ledge, off, x: me.x, y: me.y, t: 0, lasts: Math.sqrt((2 * up) / GRAVITY) + Math.sqrt((2 * down) / GRAVITY), high: (Math.sqrt(up) + Math.sqrt(down)) ** 2 / 4, grow: me.grow };
    me.ledge = null;
    me.be('air', 6);
  };

  /** To a ledge under an umbrella: down to it, or up past it and then down. */
  me.sail = (ledge, off, vy = 0) => {
    me.into(layerOf(ledge));
    me.air = { kind: 'float', ledge, off, vy, t: 0, up: stage.look(ledge).top < me.y };
    me.ledge = null;
    me.be(vy < 0 ? 'air' : 'umbrella', 8);
  };

  /** hard: what it stood on broke. Then there is no time for an umbrella. */
  me.fall = (vx = 0, vy = 0, hard = false) => {
    me.ledge = null;
    me.strapped = false;
    if (kind === 'robot') {
      me.into('screen');
      me.air = { kind: 'fly' };
      return;
    }
    me.air = { kind: 'fall', vx, vy, hard };
    if (hard) me.say(oneOf(kind === 'dog' ? ['?!'] : ['aaah!', 'whoa!', 'oh no!']), 60);
    me.be('air', 8);
  };

  function land(ledge, off, hard) {
    me.stand(ledge, off);
    me.grow = 1;
    stage.nudge(ledge.el, 'dip');
    if (hard) [-1, 1].forEach((side) => stage.bit(me.x + side * 8, ledge.box.top - 2, { dx: side * 22, dy: -7, life: 520 }));
  }

  function fly() {
    const { air } = me;
    // The page goes on without whoever is above it, unless they are on their way to a place on it
    if (me.layer === 'page') {
      me.x -= stage.scroll.dx;
      me.y -= stage.scroll.dy;
      if (air.kind === 'arc') {
        air.x -= stage.scroll.dx;
        air.y -= stage.scroll.dy;
      }
    }
    if (air.ledge) {
      const box = stage.look(air.ledge);
      if (!box || air.off > box.right - box.left || (air.kind === 'float' && layerOf(air.ledge) === 'page' && !stage.inView(air.ledge))) {
        if (kind === 'person' || air.kind === 'float') me.sail(stage.floor, clamp(me.x, 30, stage.w - 30), 1);
        else me.fall(0, 0);
        return;
      }
      const x = box.left + air.off;
      if (air.kind === 'arc') {
        air.t += 1;
        const u = Math.min(1, air.t / air.lasts);
        const y = mix(air.y, box.top, u) - 4 * air.high * u * (1 - u);
        me.rise = clamp((me.y - y) / 6, -1, 1);
        me.x = mix(air.x, x, u);
        me.y = y;
        me.grow = mix(air.grow, 1, u);
        if (u === 1) land(air.ledge, air.off, true);
        return;
      }
      air.t += 1;
      if (me.y < box.top - 34) air.up = false;
      air.vy += ((air.up ? -FLOAT * 1.3 : FLOAT) - air.vy) * 0.06;
      if (air.up || air.vy > 0) me.be('umbrella', 10);
      me.y += air.vy;
      me.x += (x + Math.sin(air.t * 0.045) * 26 * clamp(Math.abs(box.top - me.y) / 160, 0, 1) - me.x) * (air.up ? 0.022 : 0.045);
      me.spin = Math.sin(air.t * 0.045 + 1) * 0.13;
      if (me.y >= box.top && air.vy > 0 && !air.up) land(air.ledge, clamp(me.x - box.left, 6, box.right - box.left - 6), false);
      return;
    }
    if (air.kind !== 'fall') return;

    // Let go, or with the ground gone from under it. In the film there may be no gravity, or too much of it.
    const from = me.y;
    const pull = pulled();
    air.vy = clamp(air.vy + GRAVITY * 1.3 * pull, -17, 17);
    air.vx *= 0.99;
    me.x += air.vx;
    me.y += air.vy;
    me.rise = clamp(-air.vy / 6, -1, 1);
    if (me.x < 16 || me.x > stage.w - 16) {
      me.x = clamp(me.x, 16, stage.w - 16);
      air.vx *= -0.5;
    }
    if (pull <= 0) {
      me.be('held', 10);
      const top = stage.sky + grip * 1.6 * size;
      if (me.y < top) {
        me.y = top;
        air.vy *= pull ? 0 : -0.6;
      }
      if (me.y > stage.floor.box.top) {
        me.y = stage.floor.box.top;
        air.vy = -Math.abs(air.vy) * 0.6 - 0.4;
      }
      return;
    }
    me.be('air', 8);
    const under = stage.below(me.x, from - 2);
    if (air.vy > 0 && me.y >= under.box.top) {
      land(under, me.x - under.box.left, true);
      me.tumbled = !!air.hard || air.vy > 11;
      if (stage.show && stage.show.landed) stage.show.landed(me.x, air.vy);
    } else if (kind === 'person' && !air.hard && air.vy > 7 && under.box.top - me.y > 170) me.sail(under, me.x - under.box.left, 3);
  }

  const pulled = () => (stage.show && stage.show.pull !== undefined ? stage.show.pull : 1);

  /**
   * In a seat there is a belt. When gravity goes, it holds whoever sits there just above the seat, and when gravity
   * comes back they sit down with a bump.
   */
  function float() {
    const pull = me.strapped && kind !== 'robot' ? pulled() : 1; // the robot flies anyway
    const goal = pull < 0 ? 34 : pull === 0 ? 20 + Math.sin(stage.now * 0.05 + me.off) * 7 : 0;
    if (pull < 1) me.lift += (goal - me.lift) * 0.07;
    else if (me.lift > 0) {
      me.lift -= me.drop;
      me.drop += 0.5;
      if (me.lift <= 0) {
        me.lift = 0;
        if (me.drop > 2.5) {
          stage.bit(me.x, me.y, { dx: 18, dy: -6, life: 480 });
          stage.bit(me.x, me.y, { dx: -18, dy: -6, life: 480 });
        }
      }
    }
    if (pull < 1) me.drop = 0;
    if (me.lift > 1) me.spin = Math.sin(stage.now * 0.045 + me.off) * 0.14 * Math.min(1, me.lift / 20);
    // The popcorn has no belt
    if (pull < 1 && lastPull === 1 && kind === 'person') {
      for (let i = 0; i < 7; i++) stage.bit(me.x + me.dir * 12 + i * 2, me.y - 44 * size, { text: '●', colour: i % 2 ? '#f6e2a6' : '#fff4d0', dx: (i - 3) * 9, dy: -150 - i * 18, life: 2400, late: i * 70, size: 0.75, turn: 200 });
    }
    lastPull = pull;
  }

  /** Something fell on its head. */
  me.bump = () => {
    if (stage.now - bumped < 80) return false;
    bumped = stage.now;
    me.ouch = true;
    return true;
  };

  function hang() {
    const { x, y } = me.held;
    me.x += (x - me.x) * 0.5;
    me.y += (y + grip * size - me.y) * 0.5;
  }

  // ---------- One tick, and a picture of it ----------

  me.tick = () => {
    Object.assign(was, { phase: me.phase, turn: me.turn, spin: me.spin, grow: me.grow });
    const sx = me.layer === 'page' ? stage.scroll.x : 0;
    const sy = me.layer === 'page' ? stage.scroll.y : 0;
    const px = me.x + (me.layer === 'page' ? sx - stage.scroll.dx : 0);
    const py = me.y + (me.layer === 'page' ? sy - stage.scroll.dy : 0);
    was.x = px;
    was.y = py;

    if (me.held) hang();
    else if (me.air) fly();
    if (me.mind && !me.held) {
      if (me.mind.next().done) me.mind = null;
    }
    if (me.ledge && !me.held) {
      const box = stage.look(me.ledge);
      const broke = !box || !stage.holds(me.ledge, box.left + me.off);
      if (broke || me.off < -80 || (me.ledge.el && me.off > box.right - box.left + 2)) {
        me.fall(0, 0, broke && !!stage.show);
        me.mind = null;
      } else {
        me.x = box.left + me.off;
        me.y = box.top;
        const gone = me.ledge.el && (me.y < stage.sky + 20 || me.y > stage.h + 40 || me.x < -10 || me.x > stage.w + 10);
        me.lost = gone ? me.lost + 1 : 0;
      }
    }

    float();
    if (me.lift <= 1 && (!me.air || me.air.kind === 'arc')) me.spin += (0 - me.spin) * 0.2;
    if (me.held) me.spin += (clamp((was.vx || 0) * 0.035, -0.7, 0.7) - me.spin) * 0.12;
    me.turn = toward(me.turn, me.dir, 0.24);
    const vx = me.x + (me.layer === 'page' ? stage.scroll.x : 0) - was.x;
    const vy = me.y + (me.layer === 'page' ? stage.scroll.y : 0) - was.y;
    body.tick(((vx - was.vx) * me.dir) / size, (vy - was.vy) / size - (me.lift > 4 ? 5 : 0));
    was.vx = vx;
    was.vy = vy;
    watch();
  };

  /** Its eyes: on what its mind says, or on a mouse or a ladybug that is near. */
  function watch() {
    let at = me.gaze ? me.gaze() : null;
    if (!at) {
      const near = (p, far) => p && Math.hypot(p.x - me.x, p.y - me.top()) < far;
      const bug = window.cfdLadybug && window.cfdLadybug.at();
      restless -= 1;
      if (stage.mouse.since < 150 && near(stage.mouse, 260)) at = stage.mouse;
      else if (near(bug, 230) && restless % 400 > -200) at = bug;
    }
    eyes.w = toward(eyes.w, at ? 1 : 0, 0.06);
    if (!at) return;
    const head = me.y - grip * 1.15 * size;
    eyes.x += (clamp(((at.x - me.x) * me.dir) / 110, -1, 1) - eyes.x) * 0.12;
    eyes.y += (clamp((at.y - head) / 130, -1, 1) - eyes.y) * 0.12;
  }

  me.draw = (part) => {
    const off = me.layer === 'page';
    const x = mix(was.x, me.x + (off ? stage.scroll.x : 0), part);
    const y = mix(was.y, me.y + (off ? stage.scroll.y : 0), part);
    const s = size * mix(was.grow, me.grow, part);
    let turn = mix(was.turn, me.turn, part);
    if (Math.abs(turn) < 0.3) turn = turn < 0 ? -0.3 : 0.3; // never as thin as paper
    const spin = mix(was.spin, me.spin, part);
    svg.style.transform = `translate3d(${x.toFixed(2)}px, ${(y - me.lift).toFixed(2)}px, 0)`;
    if (me.lift > 1 || belted) {
      // From one side of the seat over the lap to the other
      belted = me.lift > 1;
      const w = (kind === 'dog' ? 17 : 21) * size;
      const lap = -(kind === 'dog' ? 26 : 24) * size;
      belt.setAttribute('d', belted ? `M-4 ${me.lift.toFixed(1)}Q${-w * 1.5} ${me.lift * 0.4} ${-w} ${lap}Q0 ${lap + 6} ${w} ${lap}Q${w * 1.5} ${me.lift * 0.4} 4 ${me.lift.toFixed(1)}` : '');
    }
    flip.setAttribute('transform', `scale(${(s * turn).toFixed(3)} ${s.toFixed(3)})${Math.abs(spin) > 0.002 ? ` rotate(${((spin * me.dir * 180) / Math.PI).toFixed(1)} 0 ${-grip})` : ''}`);
    const pose = body.draw(stage.now + part, { phase: mix(was.phase, me.phase, part), run: me.run, rise: me.rise }, eyes.w > 0 ? eyes : null);

    const left = said - stage.now;
    const open = left > 0 ? Math.min(1, left / 8) : 0;
    bubble.setAttribute('visibility', open ? 'visible' : 'hidden');
    if (!open) return;
    const top = body.top(pose);
    bubble.setAttribute('transform', `translate(${(top.x * me.dir * size).toFixed(1)} ${((top.y - 12) * size).toFixed(1)}) scale(${(open * 0.46).toFixed(2)})`);
  };

  // ---------- Ways to get somewhere, for a mind to use ----------

  /** On foot, to a place on the same ledge. to: how far from its left end, or a function that says so. */
  me.walk = function* (to, pace = me.pace.walk) {
    let v = 0;
    me.gaze = null;
    while (me.ledge) {
      const goal = typeof to === 'function' ? to() : to;
      const d = (me.ledge.el ? inside(me.ledge, goal) : goal) - me.off;
      if (Math.abs(d) < 1.4) break;
      const way = d < 0 ? -1 : 1;
      if (way !== me.dir) {
        me.dir = way;
        v *= 0.2;
      }
      v += (Math.min(pace, 0.3 + Math.abs(d) * 0.07) - v) * 0.09;
      me.off += way * Math.min(v, Math.abs(d));
      me.run = clamp((v / size - 2.6) / 2.6, 0, 1);
      me.phase += v / size / stride(me.run);
      me.be('walk', 9);
      yield;
    }
    me.be('stand', 10);
  };

  me.leap = function* (ledge, off, clear) {
    me.be('crouch', 7);
    yield* wait(9);
    if (!stage.look(ledge)) return;
    const box = ledge.box;
    // The umbrella is for a quiet day. When a film is about to begin they just jump.
    if (kind === 'person' && ((box.top - me.y > 300 && !stage.show) || me.y - box.top > 210)) me.sail(ledge, off, -4);
    else me.jump(ledge, off, clear);
    while (me.air) yield;
    me.be('land', 4);
    yield* wait(8);
    me.be('stand', 9);
    yield* wait(6);
  };

  /** To a spot from stage.spot(): on foot, and with a jump if it is on another ledge. */
  me.go = function* (spot, pace) {
    me.goal = spot;
    if (spot.ledge !== me.ledge && me.ledge) {
      const here = stage.look(me.ledge);
      const there = stage.look(spot.ledge);
      if (!there) return false;
      const x = there.left + spot.off;
      const wide = here.right - here.left;
      // Straight up or down looks odd: it starts a little to one side
      let from = clamp(x - here.left, 14, wide - 14);
      if (Math.abs(here.left + from - x) < 30) from = from > wide / 2 ? from - 46 : from + 46;
      yield* me.walk(clamp(from, 14, wide - 14), Math.abs(from - me.off) > 220 ? Math.max(me.pace.run, pace || 0) : pace);
      if (me.ledge && stage.look(spot.ledge) && (layerOf(spot.ledge) === 'screen' || stage.inView(spot.ledge))) yield* me.leap(spot.ledge, spot.off);
    } else {
      yield* me.walk(spot.off, Math.abs(spot.off - me.off) > 320 ? Math.max(me.pace.run, pace || 0) : pace);
    }
    me.goal = null;
    return me.ledge === spot.ledge;
  };

  /** In a pose for some time. each is called with the ticks gone by. */
  me.act = function* (pose, ticks, each) {
    me.be(pose);
    for (let i = 0; i < ticks; i++) {
      if (each) each(i);
      yield;
    }
  };

  /** Through the air on its own power, slowing down at the end. */
  me.soar = function* (to, top = 5, near = 3) {
    me.into('screen');
    me.ledge = null;
    me.air = { kind: 'fly' };
    let vx = 0;
    let vy = 0;
    for (let t = 0; t < 900; t++) {
      const goal = typeof to === 'function' ? to() : to;
      const dx = goal.x - me.x;
      const dy = goal.y - me.y;
      const d = Math.hypot(dx, dy) || 0.01;
      if (d < near) break;
      const speed = Math.min(top, 0.4 + d * 0.05);
      vx += clamp((dx / d) * speed - vx, -0.16, 0.16);
      vy += clamp((dy / d) * speed - vy, -0.16, 0.16);
      me.x += vx;
      me.y += vy;
      me.grow += (1 - me.grow) * 0.07; // it may come straight out of the picture
      if (Math.abs(vx) > 0.5) me.dir = vx > 0 ? 1 : -1;
      me.spin = mix(me.spin, clamp(vx * 0.07, -0.45, 0.45), 0.1);
      me.be(Math.hypot(vx, vy) > 2.6 ? 'fast' : 'fly', 16);
      yield;
    }
    me.be('fly', 16);
  };

  me.loop = function* () {
    const { x, y, dir } = me;
    me.air = { kind: 'fly' };
    me.be('fast', 8);
    for (let i = 1; i <= 54; i++) {
      const a = (i / 54) * TAU;
      me.x = x + Math.sin(a) * 46 * dir;
      me.y = y - (1 - Math.cos(a)) * 40;
      me.spin = -a * dir;
      yield;
    }
    me.spin = 0;
    was.spin = 0;
    me.be('love', 10);
  };

  me.remove = () => svg.remove();
  return me;
}
