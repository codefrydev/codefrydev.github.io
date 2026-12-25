/**
 * Voices. Nobody speaks a real language: the letters of what they say are turned into the sounds a mouth makes, one
 * after the other, so that "I have a budget." has the rhythm of the words. A voice is a buzz (the throat) that goes
 * through three filters (the mouth), and hiss for the letters that are only air.
 */
import { clamp } from '../../crew/puppet.js';

/**
 * pitch: of the throat, in hertz. tract: how small the mouth is; 1 is a grown man. rate: how fast they talk. lilt: how
 * much the pitch goes up and down. tilt: how dull the buzz is. air: breath in the voice. grit: how rough it is.
 */
export const VOICES = {
  doodle: { pitch: 345, tract: 1.5, rate: 1.2, lilt: 0.34, tilt: 0.95 },
  cape: { pitch: 122, tract: 0.94, rate: 0.84, lilt: 0.26, tilt: 1.05, shake: 0.022, hall: 0.5 },
  night: { pitch: 66, tract: 0.82, rate: 0.78, lilt: 0.05, tilt: 0.8, air: 0.18, grit: 0.85, hall: 0.25 },
  web: { pitch: 196, tract: 1.13, rate: 1.36, lilt: 0.3, tilt: 0.85, nose: 0.5 },
  bald: { pitch: 106, tract: 1.02, rate: 0.8, lilt: 0, tilt: 1.35 },
  // In the seats
  bun: { pitch: 238, tract: 1.18, rate: 1.15, lilt: 0.24, tilt: 1 },
  glasses: { pitch: 152, tract: 1.06, rate: 1.1, lilt: 0.2, tilt: 1.05 },
  red: { pitch: 288, tract: 1.25, rate: 1, lilt: 0.3, tilt: 1.1, air: 0.16 },
  blue: { pitch: 130, tract: 0.98, rate: 1.05, lilt: 0.26, tilt: 1.1 },
  beanie: { pitch: 192, tract: 1.1, rate: 0.9, lilt: 0.1, tilt: 0.9, air: 0.24, grit: 0.25 },
  dog: { kind: 'dog' },
  robot: { kind: 'robot' },
};

/** Where the three filters are for a vowel. */
const VOWELS = { a: [760, 1180, 2500], e: [520, 1850, 2550], i: [300, 2250, 3000], o: [540, 880, 2450], u: [330, 900, 2300], y: [310, 2100, 2900] };
/** Letters that are air: how high the hiss is, how long, and whether the throat goes on. */
const AIR = { s: [6400, 0.085], z: [6000, 0.07, 1], f: [4600, 0.07], v: [3800, 0.05, 1], h: [1500, 0.05], S: [3000, 0.1], C: [3300, 0.07], T: [5200, 0.06], x: [5600, 0.08] };
/** Letters that are a small burst after a stop. */
const STOPS = { p: [900, 0], b: [500, 1], t: [4200, 0], d: [2600, 1], k: [2000, 0], g: [1500, 1], c: [2000, 0], q: [1800, 0], j: [3000, 1] };
const PAIRS = { sh: 'S', ch: 'C', th: 'T', ck: 'k', ng: 'n', ph: 'f', wh: 'w', oo: 'U', ee: 'I', ou: 'A', ow: 'A' };
const LONG = { U: 'u', I: 'i', A: 'a' };

/** "hello?" becomes a list of small sounds, each with its length. */
export function letters(text) {
  const out = [];
  const s = text.toLowerCase().replace(/[^\p{L}\d\s.,!?…—-]/gu, ' ');
  for (let i = 0; i < s.length; i++) {
    const pair = PAIRS[s.slice(i, i + 2)];
    let ch = pair || s[i];
    if (pair) i += 1;
    if (/\d/.test(ch)) ch = 'oueiaaeeoi'[ch]; // a number is a vowel too
    if (LONG[ch]) out.push({ kind: 'vowel', at: LONG[ch], long: 0.17 });
    else if (VOWELS[ch]) {
      // An e at the end of a word is not spoken, and two vowels in a row are one
      const last = out[out.length - 1];
      if (ch === 'e' && last && last.kind !== 'vowel' && !/\p{L}/u.test(s[i + 1] || ' ') && out.some((o) => o.kind === 'vowel' && o.word === word(s, i))) continue;
      if (last && last.kind === 'vowel') last.long += 0.03;
      else out.push({ kind: 'vowel', at: ch, long: 0.105, word: word(s, i) });
    } else if (AIR[ch]) out.push({ kind: 'air', hz: AIR[ch][0], long: AIR[ch][1], voiced: AIR[ch][2] });
    else if (STOPS[ch]) {
      if (s[i + 1] === ch) i += 1;
      out.push({ kind: 'stop', hz: STOPS[ch][0], voiced: STOPS[ch][1], long: 0.05 });
    } else if ('mn'.includes(ch)) out.push({ kind: 'hum', long: 0.065 });
    else if ('lrw'.includes(ch)) out.push({ kind: 'glide', at: ch === 'w' ? 'u' : ch === 'r' ? 'o' : 'e', long: 0.05 });
    else if (ch === '…' || (ch === '.' && s[i + 1] === '.')) out.push({ kind: 'rest', long: 0.2 });
    else if (',.!?'.includes(ch)) out.push({ kind: 'rest', long: 0.09, ends: ch });
    else if (ch === '—') out.push({ kind: 'cut', long: 0.02 });
    else if (/\s/.test(ch)) out.push({ kind: 'rest', long: 0.035 });
  }
  return out;
}
const word = (s, i) => s.slice(0, i).split(/\s/).length;

export function createVoices(kit) {
  const { audio } = kit;
  const waves = {};
  /** The buzz of a throat: every overtone is a little weaker than the one before. */
  function buzz(tilt) {
    const key = tilt.toFixed(2);
    if (!waves[key]) {
      const real = new Float32Array(40);
      const imag = new Float32Array(40);
      for (let n = 1; n < 40; n++) imag[n] = 1 / n ** tilt;
      waves[key] = audio.createPeriodicWave(real, imag);
    }
    return waves[key];
  }

  /**
   * who: one of VOICES. size: of the body; a giant is deep. off: a little higher or lower, for a copy. The answer is how
   * long it takes, in seconds.
   */
  function speak(who, text, { x, loud = 1, size = 1, off = 1 } = {}) {
    const voice = VOICES[who] || VOICES.doodle;
    if (voice.kind === 'dog') return bark(text, x, loud);
    if (voice.kind === 'robot') return beep(text, x, loud);
    const said = letters(text).slice(0, 44);
    if (!said.some((l) => l.kind === 'vowel' || l.kind === 'air')) {
      // "?" and "…" and "!" are a noise too
      said.unshift({ kind: 'hum', long: 0.09 }, { kind: 'vowel', at: 'u', long: text.includes('…') ? 0.3 : 0.14 });
      if (/^\W*$/.test(text) && !/[.,!?…]/.test(text)) return 0;
    }
    const small = size ** -0.72;
    const tract = voice.tract * size ** -0.34 * off;
    const base = voice.pitch * small * off;
    const shout = /!|[A-Z]{3}/.test(text);
    const asks = text.includes('?');
    const pace = 1 / voice.rate / clamp(small, 0.7, 1.15);
    const start = audio.currentTime + 0.02;
    const total = said.reduce((sum, l) => sum + l.long, 0) * pace;
    const end = start + total;

    const throat = audio.createOscillator();
    throat.setPeriodicWave(buzz(voice.tilt));
    const level = audio.createGain();
    level.gain.value = 0;
    const mix = audio.createGain();
    mix.gain.value = 1;
    throat.connect(level);
    const mouth = [1, 0.62, 0.3].map((much, i) => {
      const f = audio.createBiquadFilter();
      f.type = 'bandpass';
      f.Q.value = [6, 9, 10][i];
      f.frequency.value = VOWELS.u[i] * tract;
      const g = audio.createGain();
      g.gain.value = much * (i === 1 && voice.nose ? 1 + voice.nose : 1);
      level.connect(f).connect(g).connect(mix);
      return f;
    });
    // A little of the buzz as it is, so that there is a chest under the mouth
    const chest = audio.createBiquadFilter();
    chest.type = 'lowpass';
    chest.frequency.value = Math.max(260, base * 1.6);
    const chestLevel = audio.createGain();
    chestLevel.gain.value = 0.22;
    level.connect(chest).connect(chestLevel).connect(mix);

    const breath = kit.hiss();
    const hiss = audio.createBiquadFilter();
    hiss.type = 'bandpass';
    hiss.Q.value = 1.1;
    const hissLevel = audio.createGain();
    hissLevel.gain.value = 0;
    breath.connect(hiss).connect(hissLevel).connect(mix);

    let out = mix;
    if (voice.grit) {
      // A rough voice opens and shuts at half its pitch, and is too much for its own throat
      const rough = audio.createOscillator();
      rough.frequency.value = base / 2;
      const depth = audio.createGain();
      depth.gain.value = voice.grit * 0.42;
      rough.connect(depth).connect(mix.gain);
      rough.start(start);
      rough.stop(end + 0.1);
      const press = audio.createWaveShaper();
      press.curve = kit.curve(1 + voice.grit * 5);
      out.connect(press);
      out = press;
    }
    if (voice.shake) {
      const sway = audio.createOscillator();
      sway.frequency.value = 5.4;
      const depth = audio.createGain();
      depth.gain.value = base * voice.shake;
      sway.connect(depth).connect(throat.frequency);
      sway.start(start);
      sway.stop(end + 0.1);
    }

    let t = start;
    let nth = 0;
    const loudness = (shout ? 1.25 : 1) * loud;
    throat.frequency.setValueAtTime(base, start);
    said.forEach((l) => {
      const long = l.long * pace;
      const past = (t - start) / total;
      const open = (v, soon = 0.016) => level.gain.setTargetAtTime(v * loudness, t, soon);
      const shape = (v, much = 1) => VOWELS[v].forEach((hz, i) => mouth[i].frequency.setTargetAtTime(hz * tract * (i ? 1 : much), t, 0.018));
      if (l.kind === 'vowel') {
        nth += 1;
        // Sentences go down, questions go up, and every syllable has a life of its own
        const step = 1 + (Math.random() - 0.42) * voice.lilt + (nth === 1 ? voice.lilt * 0.3 : 0);
        const way = asks && past > 0.55 ? 1 + (past - 0.55) * 1.1 : 1.05 - past * (0.12 + voice.lilt * 0.4);
        const hz = base * step * way * (shout ? 1.13 : 1);
        throat.frequency.setTargetAtTime(hz, t, 0.02);
        if (asks && past > 0.7) throat.frequency.setTargetAtTime(hz * 1.25, t + long * 0.4, 0.05);
        shape(l.at);
        open(0.9);
        if (voice.air) {
          hiss.frequency.setValueAtTime(1700 * tract, t);
          hissLevel.gain.setTargetAtTime(voice.air * 0.24 * loudness, t, 0.02);
        }
      } else if (l.kind === 'glide') {
        shape(l.at, 0.8);
        open(0.6);
      } else if (l.kind === 'hum') {
        mouth[0].frequency.setTargetAtTime(260 * tract, t, 0.012);
        mouth[1].frequency.setTargetAtTime(1000 * tract, t, 0.012);
        open(0.5);
      } else if (l.kind === 'air') {
        open(l.voiced ? 0.35 : 0, 0.01);
        hiss.frequency.setValueAtTime(l.hz * tract ** 0.4, t);
        hissLevel.gain.setTargetAtTime(0.34 * loudness, t, 0.012);
        hissLevel.gain.setTargetAtTime(0, t + long * 0.75, 0.014);
      } else if (l.kind === 'stop') {
        open(l.voiced ? 0.12 : 0, 0.006);
        hissLevel.gain.setTargetAtTime(0, t, 0.004);
        hiss.frequency.setValueAtTime(l.hz * tract ** 0.4, t + long * 0.6);
        hissLevel.gain.setTargetAtTime(0.5 * loudness, t + long * 0.62, 0.002);
        hissLevel.gain.setTargetAtTime(0, t + long * 0.8, 0.007);
      } else {
        open(0, l.kind === 'cut' ? 0.003 : 0.02);
        hissLevel.gain.setTargetAtTime(0, t, 0.01);
      }
      t += long;
    });
    level.gain.setTargetAtTime(0, end, 0.025);
    hissLevel.gain.setTargetAtTime(0, end, 0.02);
    throat.start(start);
    breath.start(start, Math.random());
    [throat, breath].forEach((n) => n.stop(end + 0.2));
    kit.send(out, 'voice', x, 0.62 * (1 - (voice.grit || 0) * 0.55), voice.hall || 0.06, throat);
    return total;
  }

  /** What comes out when somebody is hit. hard: 0 to 1. */
  function grunt(who, hard, { x, size = 1, off = 1 } = {}) {
    const words = hard > 0.8 ? ['aaah!', 'waaa!', 'oooh!'] : hard > 0.4 ? ['ouf', 'agh', 'uff'] : ['uh', 'hm', 'eh'];
    return speak(who, words[Math.floor(Math.random() * words.length)], { x, size, off: off * (1 + hard * 0.22), loud: 0.5 + hard * 0.45 });
  }

  function bark(text, x, loud) {
    const times = /happy|♥/.test(text) ? 1 : text.includes('?') ? 1 : 2;
    for (let i = 0; i < times; i++) {
      const t = audio.currentTime + 0.02 + i * 0.21;
      const o = audio.createOscillator();
      o.type = 'sawtooth';
      const hz = 430 * (1 + Math.random() * 0.15);
      o.frequency.setValueAtTime(hz * 0.6, t);
      o.frequency.linearRampToValueAtTime(hz * 1.35, t + 0.035);
      o.frequency.exponentialRampToValueAtTime(hz * (text.includes('?') ? 1.7 : 0.5), t + 0.14);
      const f = audio.createBiquadFilter();
      f.type = 'bandpass';
      f.Q.value = 2.4;
      f.frequency.setValueAtTime(700, t);
      f.frequency.linearRampToValueAtTime(1500, t + 0.04);
      f.frequency.linearRampToValueAtTime(600, t + 0.14);
      const g = audio.createGain();
      kit.shape(g.gain, t, 0.012, 0.9 * loud, 0.13);
      o.connect(f).connect(g);
      o.start(t);
      o.stop(t + 0.3);
      kit.send(g, 'voice', x, 0.8, 0.08, o);
    }
    return 0.4;
  }

  function beep(text, x, loud) {
    const chars = [...text].slice(0, 6);
    chars.forEach((ch, i) => {
      const t = audio.currentTime + 0.02 + i * 0.075;
      const o = audio.createOscillator();
      o.type = 'square';
      const hz = 520 * 2 ** (((ch.codePointAt(0) * 7) % 17) / 12);
      o.frequency.setValueAtTime(hz, t);
      if (i === chars.length - 1) o.frequency.linearRampToValueAtTime(hz * (/[?]/.test(text) ? 1.5 : 1.12), t + 0.08);
      const g = audio.createGain();
      kit.shape(g.gain, t, 0.005, 0.16 * loud, 0.055);
      o.connect(g);
      o.start(t);
      o.stop(t + 0.2);
      kit.send(g, 'voice', x, 0.8, 0.12, o);
    });
    return chars.length * 0.075;
  }

  return { speak, grunt };
}
