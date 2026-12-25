/**
 * Noises. The words that jump out of a blow are their own recipe: noise() reads "CLANG" and hears a hard start, an open
 * vowel and something metal that rings on. So a film can invent a word, and it has a sound.
 */
import { clamp } from '../../crew/puppet.js';

const rnd = (a, b) => a + Math.random() * (b - a);
/** How high the body of a noise is, by its vowel. */
const BODY = { i: 1150, e: 760, a: 400, o: 215, u: 135, y: 900 };

export function createNoises(kit) {
  const { audio } = kit;
  let wait = 0;
  const now = () => audio.currentTime + 0.004 + wait;

  /** A tone that falls or rises and dies away. */
  function tone(type, from, to, long, loud, { at = 0, x, hall = 0, soft = 0.003, bus = 'noise' } = {}) {
    if (!kit.room(1)) return;
    const t = now() + at;
    const o = audio.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(Math.max(20, from), t);
    o.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + long);
    const g = audio.createGain();
    kit.shape(g.gain, t, soft, loud, long);
    o.connect(g);
    o.start(t);
    o.stop(t + soft + long * 1.6 + 0.05);
    kit.send(g, bus, x, 1, hall, o);
  }

  /** Hiss through a filter that moves. */
  function air(type, from, to, long, loud, { at = 0, x, hall = 0, soft = 0.003, q = 1 } = {}) {
    if (!kit.room(1)) return;
    const t = now() + at;
    const n = kit.hiss();
    const f = audio.createBiquadFilter();
    f.type = type;
    f.Q.value = q;
    f.frequency.setValueAtTime(from, t);
    f.frequency.exponentialRampToValueAtTime(to, t + long + soft);
    const g = audio.createGain();
    kit.shape(g.gain, t, soft, loud, long);
    n.connect(f).connect(g);
    n.start(t, Math.random() * 1.5);
    n.stop(t + soft + long * 1.6 + 0.05);
    kit.send(g, 'noise', x, 1, hall, n);
  }

  const make = {
    /** The noise of a word: how it starts, what its vowel is and how it ends. */
    word(text, x) {
      const w = text.toLowerCase().replace(/[^a-z]/g, '');
      if (!w) return;
      const big = text === text.toUpperCase() && w.length > 2 ? 1.35 : 1;
      const vowel = (w.match(/[aeiouy]/) || ['a'])[0];
      const start = w.slice(0, w.search(/[aeiouy]/));
      const last = w.slice(w.lastIndexOf(w.match(/[aeiouy](?=[^aeiouy]*$)/)?.[0] || vowel) + 1);
      const body = (BODY[vowel] / big) * rnd(0.92, 1.08);
      const hard = /[bcdgkpqt]/.test(start);
      const rings = /ng|nk/.test(last);
      const booms = /m$|mp$/.test(last) || /oo/.test(w);
      const hisses = /[sfz]|sh|ch/.test(last);
      const stops = /[kpt]$|ck$/.test(last);

      if (/[sfz]|th|sh|wh/.test(start)) air('bandpass', 900 * (body / 300) ** 0.4, 2600, 0.09, 0.5 * big, { x, soft: 0.03 });
      if (hard) {
        air('highpass', 1800, 900, 0.018, 0.8 * big, { x });
        tone('triangle', body * 3.2, body * 1.2, 0.03, 0.5 * big, { x });
      }
      tone(body > 500 ? 'triangle' : 'sine', body * 1.9, body * 0.62, stops ? 0.11 : booms ? 0.42 : 0.2, 0.85 * big, { x, hall: booms ? 0.25 : 0.06 });
      tone('sine', 150, 46, 0.14 * big, 0.75 * big, { x });
      if (/[rl]/.test(start)) air('bandpass', 1400, 2400, 0.07, 0.42 * big, { x, at: 0.012, q: 2 });
      if (rings) {
        // Metal: overtones that do not belong together
        const hz = body * rnd(2, 2.6);
        [1, 2.32, 2.93, 4.16, 5.43].forEach((k, i) => tone('sine', hz * k, hz * k * 0.996, 0.75 / (1 + i * 0.5), 0.26 / (1 + i * 0.6), { x, hall: 0.3 }));
      }
      if (booms) tone('sine', 92, 34, 0.5 * big, 0.8 * big, { x, hall: 0.2 });
      if (hisses) air('highpass', 2600, 1300, 0.3 * big, 0.42 * big, { x, at: 0.02, hall: 0.15 });
      // "ding ding" is two of them
      const again = text.trim().split(/\s+/);
      if (again.length === 2 && again[0].toLowerCase() === again[1].toLowerCase()) {
        wait = 0.33;
        make.word(again[0], x);
        wait = 0;
      }
    },

    /** Something heavy lands. hard: 0 to 1. */
    thud(hard, size, x) {
      tone('sine', 165 / size ** 0.6, 48 / size ** 0.4, 0.1 + size * 0.03, 0.25 + hard * 0.55, { x });
      air('lowpass', 900, 200, 0.06, 0.2 + hard * 0.35, { x });
    },
    step(size, x, much) {
      const heavy = size > 1.6;
      tone('sine', rnd(150, 185) / size, 60 / size, 0.035 * size, (heavy ? 0.6 : 0.13) * much, { x });
      air('bandpass', rnd(1500, 2300) / size, 700 / size, 0.02 * size, (heavy ? 0.4 : 0.11) * much, { x, q: 1.4 });
    },
    swish(hard, x) {
      air('bandpass', 420, 1300 + hard * 900, 0.13 + hard * 0.12, 0.18 + hard * 0.34, { x, soft: 0.05, q: 1.6 });
    },
    hop(size, x) {
      tone('sine', 210 / size ** 0.5, 520 / size ** 0.5, 0.13, 0.22, { x, soft: 0.012 });
    },

    /** kind: 'card', 'word' or 'small'. */
    crack(kind, x) {
      for (let i = 0; i < 5; i++) air('highpass', rnd(2500, 5000), 2000, 0.012, rnd(0.3, 0.7), { x, at: rnd(0, 0.09) });
      tone('triangle', kind === 'word' ? 420 : 900, 200, 0.06, 0.4, { x });
    },
    shatter(kind, wide, force, x) {
      const much = clamp(force / 12, 0.35, 1);
      if (kind === 'word') {
        // Letters are made of wood
        for (let i = 0; i < 4; i++) tone('triangle', rnd(260, 720), rnd(180, 300), 0.07, 0.5 * much, { x, at: i * 0.028 + rnd(0, 0.02), hall: 0.08 });
        air('bandpass', 1300, 600, 0.05, 0.5 * much, { x });
        return;
      }
      air('highpass', 1500, 3200, 0.22, 0.55 * much, { x, hall: 0.12 });
      tone('sine', 190, 60, 0.12, 0.5 * much, { x });
      const n = Math.round(clamp(wide / 40, 5, 11));
      for (let i = 0; i < n; i++) {
        const hz = rnd(1500, 5200);
        tone('sine', hz, hz * 0.985, rnd(0.05, 0.22), rnd(0.07, 0.2) * much, { x: x + rnd(-120, 120), at: rnd(0, 0.2) ** 1.4, hall: 0.2 });
      }
    },
    /** A piece meets the floor. */
    piece(kind, big, speed, x) {
      const loud = clamp(speed / 16, 0.05, 0.6);
      if (kind === 'word') tone('triangle', rnd(230, 330), 150, 0.07, loud * 0.9, { x });
      else tone('sine', (rnd(2200, 3600) * 14) / clamp(big, 8, 60), 900, 0.045, loud * 0.4, { x, hall: 0.06 });
      if (big > 40) make.thud(loud * 0.6, 1.2, x);
    },
    rip(r, x) {
      const long = clamp(r / 210, 0.16, 0.6);
      const parts = Math.round(long * 42);
      for (let i = 0; i < parts; i += 2) air('bandpass', rnd(1400, 3800), rnd(1200, 2600), 0.016, rnd(0.2, 0.55), { x, at: (i / parts) * long, q: 1.2 });
      tone('sine', 130, 50, long, 0.4, { x });
    },
    /** A door to somewhere else. */
    door(x, up) {
      [1, 1.26, 1.5, 2.02].forEach((k, i) => tone('sine', 330 * k * (up ? 1 : 1.5), 330 * k * (up ? 1.5 : 1), 0.4, 0.1, { x, at: i * 0.035, soft: 0.05, hall: 0.5 }));
      air('bandpass', up ? 500 : 2600, up ? 2600 : 500, 0.24, 0.16, { x, soft: 0.05, q: 3 });
    },
    boom(x) {
      tone('sine', 112, 25, 1.25, 1, { x, hall: 0.35 });
      tone('triangle', 230, 40, 0.3, 0.6, { x });
      air('lowpass', 5200, 170, 0.95, 0.75, { x, hall: 0.4 });
      for (let i = 0; i < 9; i++) air('bandpass', rnd(500, 2800), 400, 0.05, rnd(0.1, 0.32), { x: x + rnd(-300, 300), at: 0.12 + rnd(0, 0.75), hall: 0.2 });
    },
    scratch(x) {
      const up = Math.random() < 0.5;
      air('bandpass', up ? 2600 : 4200, up ? 4200 : 2600, 0.05, rnd(0.1, 0.2), { x, soft: 0.02, q: 2.2 });
    },
    slide(from, to, long, x) {
      tone('triangle', from, to, long, 0.2, { x, soft: 0.04, hall: 0.12 });
      tone('sine', from * 2.01, to * 2.01, long, 0.07, { x, soft: 0.04 });
    },
    clunk(x) {
      tone('square', 190, 90, 0.03, 0.2, { x });
      air('bandpass', 1200, 500, 0.03, 0.5, { x });
      tone('sine', 640, 600, 0.12, 0.16, { x, at: 0.05, hall: 0.2 });
    },
    key(x) {
      [0, 0.11].forEach((at, i) => {
        air('bandpass', i ? 2300 : 1600, 900, 0.014, 0.6, { x, at, q: 1.6 });
        tone('triangle', i ? 330 : 240, 120, 0.03, 0.3, { x, at });
      });
    },
    ask(x) {
      tone('sine', 660, 660, 0.26, 0.26, { x, hall: 0.25 });
      tone('sine', 880, 880, 0.4, 0.26, { x, at: 0.13, hall: 0.25 });
    },
    pop(x) {
      tone('sine', rnd(380, 520), rnd(900, 1300), 0.05, 0.34, { x });
    },
    thread(x) {
      air('bandpass', 1500, 6500, 0.1, 0.42, { x, q: 3 });
      tone('sawtooth', 300, 1500, 0.07, 0.08, { x });
    },
    /** One turn of a tape that goes backwards. */
    tape() {
      const hz = rnd(500, 1500);
      tone('sawtooth', hz, hz * rnd(1.4, 2.4), 0.05, 0.07, { x: undefined, hall: 0.1 });
      air('bandpass', rnd(900, 2600), rnd(1800, 4200), 0.05, 0.16, { q: 4 });
    },
    /** Hands. much: 0 to 1. */
    clap(much, long) {
      if (!kit.room(1)) return;
      const t = now();
      const b = audio.createBufferSource();
      b.buffer = kit.hands();
      b.playbackRate.value = rnd(0.9, 1.12);
      const g = audio.createGain();
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(0.34 * much, t + 0.18);
      g.gain.setValueAtTime(0.34 * much, t + long * 0.5);
      g.gain.linearRampToValueAtTime(0.0001, t + long);
      b.connect(g);
      b.start(t, rnd(0, 0.6));
      b.stop(t + long + 0.05);
      kit.send(g, 'noise', undefined, 1, 0.12, b);
    },
  };
  return make;
}
