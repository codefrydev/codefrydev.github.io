/**
 * The sound of a film. There are no recordings: everything is worked out while the film runs, because no two films are
 * the same. voice.js speaks, noises.js bangs and music.js plays; this file listens to the film and tells them when.
 *
 * Most of it follows from what happens anyway. Whoever says something is heard, whoever is hit groans, whatever falls
 * lands with its own weight, and a word like BONK sounds the way it is spelt. A new film needs no sound of its own.
 */
import { clamp } from '../../crew/puppet.js';
import { createMusic } from './music.js';
import { createNoises } from './noises.js';
import { createVoices } from './voice.js';

const LEVEL = { music: 0.5, noise: 0.66, voice: 0.95 };
const LOUD = 0.84;
const MOST = 110; // sounds at the same time

/** Wires and boxes: three groups that go through one limiter, a hall, and things all sounds need. */
function createKit(audio, wide) {
  const limit = audio.createDynamicsCompressor();
  limit.threshold.value = -15;
  limit.knee.value = 10;
  limit.ratio.value = 9;
  limit.attack.value = 0.003;
  limit.release.value = 0.16;
  const main = audio.createGain();
  main.gain.value = LOUD;
  // Phones have small speakers: less of what they cannot play, more of what makes words clear
  const low = audio.createBiquadFilter();
  low.type = 'lowshelf';
  low.frequency.value = 170;
  low.gain.value = -4;
  const high = audio.createBiquadFilter();
  high.type = 'highshelf';
  high.frequency.value = 1900;
  high.gain.value = 4;
  low.connect(high).connect(limit);
  const into = low;
  limit.connect(main).connect(audio.destination);

  const seconds = (n) => Math.floor(audio.sampleRate * n);
  const hissing = audio.createBuffer(1, seconds(2.5), audio.sampleRate);
  hissing.getChannelData(0).forEach((_, i, data) => (data[i] = Math.random() * 2 - 1));

  // A hall is noise that dies away
  const hall = audio.createConvolver();
  const echo = audio.createBuffer(2, seconds(1.3), audio.sampleRate);
  for (let c = 0; c < 2; c++) {
    const data = echo.getChannelData(c);
    for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length) ** 3.2;
  }
  hall.buffer = echo;
  const hallLevel = audio.createGain();
  hallLevel.gain.value = 0.5;
  hall.connect(hallLevel).connect(into);

  const bus = {};
  Object.keys(LEVEL).forEach((name) => {
    bus[name] = audio.createGain();
    bus[name].gain.value = LEVEL[name];
    bus[name].connect(into);
  });

  let busy = 0;
  let hands = null;
  const kit = {
    audio,
    bus,
    main,
    busy: () => busy,
    /** Is there room for one more? Noises may use all of it, the music stops a little earlier. */
    room: (rank) => busy < (rank ? MOST : MOST * 0.75),
    hiss() {
      const n = audio.createBufferSource();
      n.buffer = hissing;
      n.loop = true;
      return n;
    },
    /** Up quickly, and down in a curve. */
    shape(param, t, soft, loud, long) {
      param.setValueAtTime(0.0001, t);
      param.linearRampToValueAtTime(Math.max(0.0002, loud), t + soft);
      param.exponentialRampToValueAtTime(Math.max(0.0001, loud * 0.004), t + soft + long * 1.5);
    },
    curve(much) {
      const c = new Float32Array(257);
      for (let i = 0; i < 257; i++) c[i] = Math.tanh((i / 128 - 1) * much) / Math.tanh(much);
      return c;
    },
    /** Into one of the groups. x: where in the window it is, so that it comes from there. source: ends it. */
    send(node, name, x, loud, echoes, source) {
      let out = node;
      if (loud !== 1) {
        const g = audio.createGain();
        g.gain.value = loud;
        out = out.connect(g);
      }
      if (x !== undefined && audio.createStereoPanner) {
        const p = audio.createStereoPanner();
        p.pan.value = clamp((x / wide()) * 2 - 1, -1, 1) * 0.65;
        out = out.connect(p);
      }
      out.connect(bus[name]);
      if (echoes) {
        const g = audio.createGain();
        g.gain.value = echoes * LEVEL[name];
        out.connect(g).connect(hall);
      }
      busy += 1;
      source.onended = () => {
        busy -= 1;
        out.disconnect();
      };
    },
    /** Three seconds of a room full of people who clap. */
    hands() {
      if (hands) return hands;
      hands = audio.createBuffer(2, seconds(3), audio.sampleRate);
      for (let k = 0; k < 420; k++) {
        const c = k % 2;
        const data = hands.getChannelData(c);
        const at = Math.floor(Math.random() * (data.length - 900));
        const loud = 0.2 + Math.random() * 0.5;
        const ring = 0.12 + Math.random() * 0.3; // every pair of hands is different
        for (let i = 0; i < 800; i++) data[at + i] += Math.sin(i * ring) * (Math.random() * 0.8 + 0.2) * loud * Math.exp(-i / 90);
      }
      return hands;
    },
  };
  return kit;
}

const NOTHING = new Proxy({}, { get: () => () => {} });

/** audio: an AudioContext that a click has woken up. Without one everything is silent, and nothing else changes. */
export function createSound(audio, film, name) {
  if (!audio) return NOTHING;
  const { stage, world } = film;
  const kit = createKit(audio, () => stage.w || 1);
  const voices = createVoices(kit);
  const noise = createNoises(kit);
  const music = createMusic(kit, name);
  const nameOf = (who) => Object.keys(film.cast).find((key) => film.cast[key] === who.look);
  const met = new Set();
  const seen = {}; // what the props were like on the last tick
  let talkTill = 0;
  let pieces = 0; // pieces that have landed on this tick
  let steps = 0;
  let begun = false;

  const heat = (more) => (music.heat = clamp(music.heat + more, 0, 1));
  /** The music makes room for a voice or a blow. */
  function duck(much, long) {
    const { gain } = kit.bus.music;
    const t = audio.currentTime;
    gain.cancelScheduledValues(t);
    gain.setTargetAtTime(LEVEL.music * much, t, 0.03);
    gain.setTargetAtTime(LEVEL.music, t + long, 0.22);
  }
  function talks(long) {
    talkTill = Math.max(talkTill, audio.currentTime + long);
    duck(0.5, long);
  }
  const copies = () => film.all().filter((who) => !who.away).length;

  const sound = {
    // ---------- People ----------
    say(who, text) {
      if (!text) return;
      const key = nameOf(who);
      talks(voices.speak(key, text, { x: who.at(0).x, size: who.size, off: who.pitch, loud: who.size > 1.6 ? 1.2 : 1 }));
    },
    /** Somebody in the seats. */
    seat(key, text, x) {
      if (/👏/u.test(text)) noise.clap(0.5, 1.1);
      else if (/\p{L}|[?!:]/u.test(text)) voices.speak(key, text, { x, loud: 0.6 });
    },
    hit(who, vx, vy) {
      const speed = Math.hypot(vx, vy);
      if (speed < 2.5) return;
      const hard = clamp(speed / 20, 0, 1);
      heat(0.1 + hard * 0.12);
      if (Math.random() < 0.5 + hard * 0.5 && kit.busy() < 60) voices.grunt(nameOf(who), hard, { x: who.at(0).x, size: who.size, off: who.pitch });
      if (hard > 0.3) noise.swish(hard, who.at(0).x);
    },
    land(who, speed, x) {
      noise.thud(clamp(speed / 18, 0.1, 1), who.size, x);
    },
    step(who) {
      if (steps++ > 4) return;
      noise.step(who.size * (nameOf(who) === 'night' ? 1.15 : nameOf(who) === 'bald' ? 0.9 : 1), who.x, 1 / Math.sqrt(Math.max(1, copies() / 3)));
      if (who.run > 0.5) heat(0.004);
    },
    pose(who, pose) {
      const { x } = who;
      if (pose === 'punch' || pose === 'kick' || pose === 'throw') film.later(6, () => noise.swish(who.size > 1.6 ? 1 : 0.35, x));
      else if (pose === 'jump') noise.hop(who.size, x);
      else if (pose === 'fly') noise.swish(0.9, x);
      else if (pose === 'stomp') film.later(14, () => noise.thud(who.size > 1.6 ? 1 : 0.5, who.size, x));
      else if (pose === 'lever') film.later(8, () => noise.clunk(x));
      else if (pose === 'splat') noise.thud(0.9, 1, x);
    },
    enter(who) {
      const key = nameOf(who);
      if (met.has(key)) return;
      met.add(key);
      duck(1.25, 1.2);
      music.theme(key);
    },

    // ---------- Things ----------
    pow(text, x) {
      const boom = text === 'BOOM' || text === 'DOWN';
      heat(0.16);
      duck(0.4, 0.25);
      if (boom) {
        noise.boom(x);
        music.hush(1.7);
      } else noise.word(text, x);
    },
    crack: (kind, x) => noise.crack(kind, x),
    shatter(kind, wide, force, x) {
      heat(0.13);
      noise.shatter(kind, wide, force, x);
    },
    piece(kind, big, speed, x) {
      if (speed < 1.6 || pieces++ > 3) return;
      noise.piece(kind, big, speed, x);
    },
    hole(r, x, glow) {
      noise.rip(r, x);
      if (glow) noise.door(x, true);
    },
    ring: () => duck(0.1, 1.2),

    // ---------- The film ----------
    /** Switched on when the film is already running: no opening, they just play. */
    join() {
      begun = true;
      film.all().forEach((who) => met.add(nameOf(who)));
      music.start();
    },
    caption(text) {
      if (!begun) {
        begun = true;
        music.opening();
        film.later(64, () => music.start());
      }
      if (/^The End/.test(text)) {
        film.later(6, () => noise.clap(1, 2.9));
        // The last chord is for the moment when they leave
        film.later(104, () => music.ending());
      }
    },
    react(big) {
      heat(big ? 0.22 : 0.08);
      noise.clap(big ? 0.85 : 0.35, big ? 2 : 1);
    },

    /** Once in every tick: the props, and how wild it is. */
    tick() {
      steps = pieces = 0;
      music.heat = Math.max(0.15, music.heat - 0.0011);
      music.pull = world.pull;
      music.crowd = name === 'copy-paste' ? copies() : 1;
      music.talk = audio.currentTime < talkTill;

      const middle = stage.w / 2;
      const change = (key, value, what) => {
        const before = seen[key];
        seen[key] = value;
        if (before !== value) what(before, value);
      };
      change('keys', film.keys && film.keys.t, (_, t) => t !== undefined && t !== null && film.later(9, () => noise.key(middle)));
      change('dialog', !!film.dialog, (_, on) => on && noise.ask(middle));
      change('thread', film.thread, (_, on) => on && noise.thread(on.from.x));
      change('rope', !!film.rope, (_, on) => on && noise.swish(1, middle));
      change('box', !!film.box, (_, on) => on && noise.slide(280, 620, 0.6, middle));
      change('pull', world.pull, (before, pull) => {
        if (before === undefined) return;
        noise.clunk(film.lever ? film.lever.x : middle);
        if (pull < 0) noise.slide(170, 900, 0.7, middle);
        else if (pull > 0) noise.slide(900, 120, 0.55, middle);
        else noise.door(middle, true);
      });
      change('dark', !!film.isDim, (_, on) => (music.dark = on));
      if (film.bat && world.now % 9 === 0) noise.swish(0.3, film.bat.x);
      if (film.isRewinding && world.now % 4 === 0) noise.tape();
      film.all().forEach((who) => {
        if (who.away) return;
        if (who.drawn < 1 && world.now % 5 === 0) noise.scratch(who.x);
        // Somebody grows: it slides, one step at a time
        if (who.size !== who.sizeHeard) {
          if (who.sizeHeard && world.now % 8 === 0 && Math.abs(who.size - who.sizeHeard) > 0.01) noise.slide(420 / who.sizeHeard ** 0.6, 420 / who.size ** 0.6, 0.12, who.x);
          if (world.now % 8 === 0 || !who.sizeHeard) who.sizeHeard = who.size;
        }
      });
    },
    /** Once in every picture. pace: how fast the film runs, 1 as usual. */
    frame: (pace) => music.frame(pace),

    pop: (x) => noise.pop(x),
    loud(on) {
      kit.main.gain.setTargetAtTime(on ? LOUD : 0, audio.currentTime, 0.02);
    },
    /** ended: it was the end, and nobody pressed Skip. Then it may ring. */
    stop(ended) {
      music.playing = false;
      kit.main.gain.setTargetAtTime(0, audio.currentTime + (ended ? 0.7 : 0), ended ? 0.3 : 0.05);
    },
  };
  return sound;
}

