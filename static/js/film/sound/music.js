/**
 * The music. Nothing of it is written down: for every film a key, a tempo, chords and a tune are thrown with dice, in
 * the style of that film. The band listens to the film. A quiet scene is a bass and a few notes; the more happens, the
 * more of them play. When the big punch lands they all stop.
 *
 * Time is counted in sixteenths. notes are steps of a scale; 7 of them are an octave.
 */
import { clamp, oneOf } from '../../crew/puppet.js';

const SCALES = {
  major: [0, 2, 4, 5, 7, 9, 11],
  mixo: [0, 2, 4, 5, 7, 9, 10],
  dorian: [0, 2, 3, 5, 7, 9, 10],
  minor: [0, 2, 3, 5, 7, 8, 10],
  blues: [0, 3, 5, 6, 7, 10, 12],
};

/** beats: sixteenths in a bar. swing: how late every second eighth is. */
const STYLES = {
  'one-line': { bpm: [102, 118], scale: ['dorian', 'minor'], chords: [[0, 0, 3, 4], [0, 5, 3, 4], [0, 3, 0, 4]], beats: 16, swing: 0.3, bass: 'sneak', comp: 'mallet', lead: 'whistle' },
  'copy-paste': { bpm: [116, 132], scale: ['major'], chords: [[0, 4, 5, 3], [0, 3, 4, 0], [0, 5, 3, 4]], beats: 16, swing: 0, bass: 'oompah', comp: 'box', lead: 'box' },
  gravity: { bpm: [138, 152], scale: ['major', 'mixo'], chords: [[0, 5, 3, 4], [0, 2, 3, 4], [0, 3, 1, 4]], beats: 12, swing: 0, bass: 'waltz', comp: 'waltz', lead: 'whistle' },
  'two-holes': { bpm: [164, 184], scale: ['major', 'mixo'], chords: [[0, 0, 3, 4], [0, 5, 1, 4], [0, 3, 0, 4]], beats: 16, swing: 0.24, bass: 'walk', comp: 'stab', lead: 'reed' },
  'title-fight': { bpm: [122, 134], scale: ['blues', 'minor'], chords: [[0, 0, 5, 6], [0, 6, 5, 6], [0, 0, 3, 4]], beats: 16, swing: 0, bass: 'drive', comp: 'power', lead: 'brass' },
};

/** Everybody has a few notes of their own: [step, length in sixteenths]. */
const THEMES = {
  doodle: ['whistle', 2, [[0, 1], [2, 1], [4, 1], [7, 3]]],
  cape: ['brass', 0, [[0, 2], [0, 1], [0, 1], [4, 3], [2, 1], [4, 6]]],
  night: ['organ', -2, [[0, 4], [-1, 2], [-3, 8]]],
  web: ['pluck', 0, [[0, 1], [2, 1], [3, 1], [4, 2], [6, 1], [7, 2]]],
  bald: ['cow', 1, [[0, 2], [0, 6]]],
};

export function createMusic(kit, name) {
  const { audio } = kit;
  const style = STYLES[name] || STYLES['one-line'];
  const scale = SCALES[oneOf(style.scale)];
  const key = 41 + Math.floor(Math.random() * 9); // around F, below the middle
  const bpm = style.bpm[0] + Math.random() * (style.bpm[1] - style.bpm[0]);
  const chords = oneOf(style.chords);
  const { beats } = style;

  /** One bar of a tune: when there is a note, and which step of the scale it is. */
  function motif() {
    const bar = [];
    let at = oneOf([0, 2, 4]);
    for (let i = 0; i < beats; i++) {
      const strong = i % 4 === 0;
      const on = Math.random() < (strong ? 0.78 : i % 2 === 0 ? 0.5 : name === 'two-holes' ? 0.3 : 0.1);
      if (!on) {
        bar.push(null);
        continue;
      }
      at = clamp(at + oneOf([-2, -1, -1, 1, 1, 2, strong ? 0 : 3]), -2, 9);
      // On a strong beat it rests on a note of the chord
      if (strong && at % 2) at += Math.random() < 0.5 ? 1 : -1;
      bar.push(at);
    }
    if (!bar.some((n) => n !== null)) bar[0] = 0;
    return bar;
  }
  const a = motif();
  const b = motif();
  const bend = (bar, by) => bar.map((n, i) => (n === null ? null : i > beats * 0.6 ? n + by : n));
  // Tune, answer, something else, and home again: that is what makes it sound like a song
  const song = [a, bend(a, oneOf([-1, 1, 2])), b, bend(a, -2), a, bend(a, 2), bend(b, -1), a.map((n, i) => (i < beats / 2 ? n : i === beats / 2 ? 0 : null))];

  const hertz = (step, octave = 0) => {
    const n = Math.round(step);
    const o = Math.floor(n / 7);
    return 440 * 2 ** ((key + scale[((n % 7) + 7) % 7] + 12 * (o + octave) - 69) / 12) * me.sag;
  };

  // ---------- The instruments ----------

  function note(type, hz, t, long, loud, { cut, soft = 0.005, hall = 0.12, shake = 0, detune = 0, q = 1 } = {}) {
    if (!kit.room(0)) return;
    const o = audio.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(hz, t);
    o.detune.value = detune;
    let out = o;
    if (shake) {
      const sway = audio.createOscillator();
      sway.frequency.value = 5.8;
      const depth = audio.createGain();
      depth.gain.setValueAtTime(0, t);
      depth.gain.linearRampToValueAtTime(hz * shake, t + 0.18);
      sway.connect(depth).connect(o.frequency);
      sway.start(t);
      sway.stop(t + long + 0.3);
    }
    if (cut) {
      const f = audio.createBiquadFilter();
      f.type = 'lowpass';
      f.Q.value = q;
      f.frequency.setValueAtTime(cut[0], t);
      f.frequency.exponentialRampToValueAtTime(cut[1], t + long);
      out = o.connect(f);
    }
    const g = audio.createGain();
    kit.shape(g.gain, t, soft, loud, long);
    out.connect(g);
    o.start(t);
    o.stop(t + soft + long * 1.6 + 0.05);
    kit.send(g, 'music', undefined, 1, hall, o);
  }
  const play = {
    pluck: (hz, t, long, v) => note('triangle', hz, t, Math.min(0.32, long + 0.1), v * 0.55, { cut: [hz * 9, hz * 2] }),
    mallet(hz, t, long, v) {
      note('sine', hz, t, 0.26, v * 0.5);
      note('sine', hz * 3.98, t, 0.05, v * 0.2);
    },
    box(hz, t, long, v) {
      note('sine', hz * 2, t, 0.62, v * 0.3, { hall: 0.3 });
      note('sine', hz * 6.02, t, 0.12, v * 0.09, { hall: 0.3 });
    },
    whistle: (hz, t, long, v) => note('sine', hz * 2, t, long * 0.9 + 0.04, v * 0.3, { soft: 0.03, shake: 0.012, hall: 0.25 }),
    reed(hz, t, long, v) {
      note('square', hz, t, long * 0.6, v * 0.16, { cut: [hz * 5, hz * 3], soft: 0.01, shake: 0.008 });
      note('triangle', hz * 2, t, long * 0.6, v * 0.12, { soft: 0.01 });
    },
    brass(hz, t, long, v) {
      note('sawtooth', hz, t, long, v * 0.2, { cut: [hz * 2, hz * 5], soft: 0.028, detune: -5 });
      note('sawtooth', hz, t, long, v * 0.2, { cut: [hz * 2, hz * 4], soft: 0.034, detune: 6 });
    },
    organ(hz, t, long, v) {
      [1, 2, 3, 4].forEach((k, i) => note('sine', hz * k, t, long, (v * 0.26) / (i + 1), { soft: 0.04, hall: 0.4 }));
    },
    cow(hz, t, long, v) {
      note('square', 562, t, 0.13, v * 0.16, { cut: [2400, 900] });
      note('square', 845, t, 0.11, v * 0.13, { cut: [2600, 900] });
    },
    bass(hz, t, long, v) {
      note('triangle', hz, t, long, v * 0.5, { cut: [hz * 8, hz * 2.6], hall: 0.02 });
      // A small speaker cannot play the note itself. It can play this, and the ear adds the rest.
      note('sawtooth', hz * 2, t, long * 0.8, v * 0.17, { cut: [hz * 12, hz * 5], hall: 0.02 });
    },
    growl: (hz, t, long, v) => note('sawtooth', hz, t, long, v * 0.36, { cut: [hz * 16, hz * 6], hall: 0.02, q: 2 }),
    pad(hz, t, long, v) {
      note('sawtooth', hz, t, long, v * 0.09, { cut: [420, 900], soft: 0.5, detune: -7, hall: 0.5 });
      note('sawtooth', hz, t, long, v * 0.09, { cut: [420, 900], soft: 0.6, detune: 8, hall: 0.5 });
    },
    kick: (t, v) => drum('sine', 125, 44, t, 0.13, v * 0.9),
    snare(t, v) {
      hiss('bandpass', 2100, t, 0.09, v * 0.55);
      drum('triangle', 210, 140, t, 0.05, v * 0.3);
    },
    hat: (t, v) => hiss('highpass', 7600, t, 0.026, v * 0.3),
    snapped: (t, v) => hiss('bandpass', 2500, t, 0.03, v * 0.5, 4),
    splash: (t, v) => hiss('highpass', 4200, t, 1, v * 0.4),
  };
  function drum(type, from, to, t, long, loud) {
    if (!kit.room(0)) return;
    const o = audio.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(from, t);
    o.frequency.exponentialRampToValueAtTime(to, t + long);
    const g = audio.createGain();
    kit.shape(g.gain, t, 0.002, loud, long);
    o.connect(g);
    o.start(t);
    o.stop(t + long * 1.6 + 0.05);
    kit.send(g, 'music', undefined, 1, 0.02, o);
  }
  function hiss(type, hz, t, long, loud, q = 0.8) {
    if (!kit.room(0)) return;
    const n = kit.hiss();
    const f = audio.createBiquadFilter();
    f.type = type;
    f.frequency.value = hz;
    f.Q.value = q;
    const g = audio.createGain();
    kit.shape(g.gain, t, 0.002, loud, long);
    n.connect(f).connect(g);
    n.start(t, Math.random());
    n.stop(t + long * 1.6 + 0.05);
    kit.send(g, 'music', undefined, 1, 0.06, n);
  }

  // ---------- What they play ----------

  const me = {
    heat: 0.15, // how much is going on, from 0 to 1
    crowd: 1, // how many copies of the tune there are
    pull: 1, // gravity. Upside down, the tune is upside down too
    dark: false,
    talk: false, // somebody is speaking: no tune over it
    sag: 1, // a tape that runs slowly sounds deep
    playing: false,
  };
  let step = 0;
  let next = 0;
  let still = 0; // sixteenths of silence before they come in again

  function sixteenth(t, long) {
    const i = step % beats;
    const bar = Math.floor(step / beats);
    const root = chords[bar % 4];
    const { heat } = me;
    const floats = me.pull === 0;
    const last = i >= beats - 4 && bar % 4 === 3;
    const eighth = i % 2 === 0;

    if (floats) {
      // No beat without weight: long notes, and one high one now and then
      if (i === 0) [0, 2, 4].forEach((n) => play.pad(hertz(root + n, 1), t, long * beats * 1.1, 1));
      if (eighth && Math.random() < 0.3) play.box(hertz(root + oneOf([0, 2, 4, 7, 9]), 1), t, long, 0.7);
      return;
    }

    // Bass
    const low = me.dark ? 0.7 : 1;
    if (style.bass === 'sneak' && [0, 6, 8, 14].includes(i)) play.bass(hertz(root + (i === 8 ? 4 : i === 14 ? -1 : 0)), t, long * 1.8, 0.72);
    if (style.bass === 'oompah' && i % 8 === 0) play.bass(hertz(root + (i % 16 ? 4 : 0)), t, long * 2.4, 0.7);
    if (style.bass === 'waltz' && i === 0) play.bass(hertz(root), t, long * 4, 0.78);
    if (style.bass === 'walk' && i % 4 === 0) play.bass(hertz(root + [0, 2, 4, 5][i / 4]), t, long * 3, 0.68);
    if (style.bass === 'drive' && eighth) play.growl(hertz(root + (i === 14 ? 6 : 0), -1), t, long * 1.5, 0.62 * low + heat * 0.2);

    // Chords
    const three = [0, 2, 4];
    if (heat > 0.12) {
      if (style.comp === 'mallet' && (i === 4 || i === 10 || (heat > 0.5 && i === 13))) three.slice(1).forEach((n) => play.mallet(hertz(root + n, 2), t, long, 0.42));
      if (style.comp === 'box' && i % 4 === 2) three.forEach((n) => play.pluck(hertz(root + n, 2), t, long, 0.28));
      if (style.comp === 'waltz' && (i === 4 || i === 8)) three.forEach((n) => play.pluck(hertz(root + n, 2), t, long * 1.5, 0.32));
      if (style.comp === 'stab' && i % 4 === 2) three.forEach((n) => play.reed(hertz(root + n, 1), t, long, 0.5));
      if (style.comp === 'power' && (i === 0 || (heat > 0.45 && (i === 6 || i === 11)))) [0, 4, 7].forEach((n) => play.growl(hertz(root + n), t, long * (i ? 2 : 5), 0.34));
    }

    // Drums come in one by one
    const loud = clamp(0.35 + heat * 0.75, 0, 1);
    if (style.beats === 12) {
      if (heat > 0.3 && i === 0) play.kick(t, loud * 0.7);
      if (heat > 0.42 && (i === 4 || i === 8)) play.hat(t, loud);
      if (heat > 0.7 && i === 8) play.snare(t, loud * 0.6);
    } else {
      if (style.bass === 'sneak' && heat < 0.5 && i % 8 === 4) play.snapped(t, 0.5);
      if (heat > 0.32 && (i % 8 === 0 || (heat > 0.75 && i === 10))) play.kick(t, loud);
      if (heat > 0.46 && i % 8 === 4) play.snare(t, loud * 0.75);
      if (heat > 0.24 && (eighth || heat > 0.8)) play.hat(t, loud * (i % 4 === 2 ? 1 : 0.55));
      if (heat > 0.5 && last) play.snare(t, loud * (0.3 + (i % 4) * 0.16));
    }

    // The tune: two bars on, two bars off, unless it is wild. Never over somebody who speaks.
    const line = song[bar % song.length];
    const sings = heat > 0.1 && !me.talk && !me.dark && (heat > 0.6 || bar % 4 < 2);
    const n = line[i];
    if (sings && n !== null && n !== undefined) {
      let on = 1;
      while (on < 6 && i + on < beats && line[i + on] === null) on += 1;
      const at = (me.pull < 0 ? 7 - n : n);
      const voices = clamp(1 + Math.floor(Math.log2(me.crowd)), 1, 4);
      for (let k = 0; k < voices; k++) play[style.lead](hertz(at + k * 2, style.lead === 'brass' ? 1 : 2), t + k * 0.012, long * on, (0.62 + heat * 0.25) / voices ** 0.6);
    }
  }

  /** Called in every frame: writes what comes in the next tenth of a second. pace: how fast time runs in the film. */
  me.frame = (pace) => {
    if (!me.playing) return;
    const t = audio.currentTime;
    if (next < t) next = t + 0.03;
    // It slows down like a record under a finger
    me.sag += ((pace < 1 ? 0.72 : 1) - me.sag) * 0.2;
    while (next < t + 0.12) {
      const long = (60 / bpm / 4) / clamp(pace, 0.3, 1);
      const late = style.swing && step % 4 === 2 ? long * style.swing * 2 : 0;
      if (still > 0) still -= 1;
      else sixteenth(next + late * 0.5, long);
      // They come in again at the start of a bar
      step += 1;
      next += long;
    }
  };
  me.start = () => {
    me.playing = true;
    next = audio.currentTime + 0.05;
  };
  /** Not a sound for about this many seconds, up to the next bar. */
  me.hush = (seconds) => {
    const long = 60 / bpm / 4;
    still = Math.ceil(seconds / long);
    still += (beats - ((step + still) % beats)) % beats;
    me.heat = 0.15;
  };
  /** A few notes that belong to one of them. */
  me.theme = (who) => {
    const theme = THEMES[who];
    if (!theme) return;
    const [voice, octave, notes] = theme;
    const long = 60 / Math.max(116, bpm) / 4;
    let t = audio.currentTime + 0.05;
    notes.forEach(([n, much]) => {
      play[voice](hertz(who === 'cape' && n === 2 ? 2 : n, octave), t, long * much * 1.5, 0.9);
      t += long * much * 1.6;
    });
  };
  me.opening = () => {
    const long = 60 / bpm / 4;
    const t = audio.currentTime + 0.08;
    [0, 2, 4, 7].forEach((n, i) => play[style.lead === 'whistle' ? 'mallet' : style.lead](hertz(n, 1), t + i * long * 2, long * 3, 0.85));
    [0, 4, 7].forEach((n) => play.brass(hertz(n), t + long * 8, long * 6, 0.6));
    play.kick(t + long * 8, 0.9);
    play.splash(t + long * 8, 0.45);
  };
  /** The last two chords. */
  me.ending = () => {
    if (!me.playing) return;
    me.playing = false;
    me.sag = 1;
    const long = 60 / Math.min(bpm, 128) / 4;
    const t = Math.max(next, audio.currentTime + 0.05);
    [4, 6, 8].forEach((n) => play.brass(hertz(n), t, long * 3, 0.55));
    play.bass(hertz(4), t, long * 3, 0.8);
    [0, 2, 4, 7].forEach((n) => {
      play.brass(hertz(n), t + long * 4, long * 10, 0.6);
      play.box(hertz(n, 1), t + long * 4, long * 10, 0.6);
    });
    play.bass(hertz(0, -1), t + long * 4, long * 10, 0.9);
    play.kick(t + long * 4, 1);
    play.splash(t + long * 4, 0.7);
  };
  return me;
}
