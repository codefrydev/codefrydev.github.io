/**
 * Tries the suggestions on /shorts/ on readers we made up, to see whether they learn anything.
 *
 * Each pretend reader has a hidden liking for every short. It comes from rules of its own, not from the
 * likeness table the model uses, plus a good deal of plain whim that nothing could predict. They read,
 * skip, open and save accordingly.
 *
 * "A perfect learner" is told how the pretend readers are made, and weighs 3000 others against everything
 * this one does. Nobody can learn faster than that from the same taps, so it is the score to compare with.
 *
 * This shows that the sums work, and helps to choose the numbers in TUNING (static/js/suggest.js).
 * It says nothing about how many real readers are like these ones.
 *
 * Run: npm run simulate              (a few seconds)    
 *      npm run simulate -- --tune    (tries other values for each number in TUNING)
 */
import { readFileSync, readdirSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';
import { parse } from 'yaml';
import { TUNING, createTaste, paceFrom, readModel, readingScore } from '../static/js/suggest.js';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const front = (file) => parse(readFileSync(resolve(root, file), 'utf8').split(/^---$/m)[1]);
const model = readModel(JSON.parse(readFileSync(resolve(root, 'data/shorts_model.json'), 'utf8')));
const shorts = readdirSync(resolve(root, 'content/shorts'))
  .filter((f) => f.endsWith('.md') && f !== '_index.md')
  .map((f) => { const s = front(`content/shorts/${f}`); return { id: f.slice(0, -3), date: +new Date(s.date), feel: s.feel, level: s.level, topic: front(`content/blog/${s.article}/index.md`).topic }; })
  .sort((a, b) => b.date - a.date);
const topics = [...new Set(shorts.map((s) => s.topic))];
const feels = ['useful', 'surprising', 'playful'];
const CHOICES = 8;
const WORDS = 48;

const seeded = (seed) => { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const bell = (r) => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());
const pick = (r, list) => list[Math.floor(r() * list.length)];
const within = (u) => Math.min(0.97, Math.max(0.03, u));

/** Today's shorts, or several times as many on the same subjects, shuffled. */
function catalogue(times) {
  const items = Array.from({ length: times }, (_, k) => shorts.map((s) => ({ ...s, id: `${s.id} ${k}`, like: s.id }))).flat();
  if (times > 1) { const r = seeded(99); items.map((i) => [r(), i]).sort((a, b) => a[0] - b[0]).forEach(([, i], at) => { items[at] = i; }); }
  const like = new Map(items.map((i) => [i.id, i.like]));
  return { items, model: { has: (id) => like.has(id), alike: (a, b) => (a === b ? 1 : 0.95 * model.alike(like.get(a), like.get(b))) } };
}

/** Some follow subjects, some look for a feel, some for easy or hard ones, some have a bit of everything, and some have no pattern at all. */
function tasteOf(r, items) {
  const kind = Math.floor(r() * 10);
  const loves = [pick(r, topics), pick(r, topics)]; const feel = pick(r, feels); const hard = r() < 0.4;
  const bits = new Map([...topics, ...feels].map((k) => [k, bell(r) * 0.14]));
  return items.map((s) => 0.45 + (kind < 3 ? (loves.includes(s.topic) ? 0.33 : -0.12)
    : kind < 6 ? (s.feel === feel ? 0.24 : -0.16)
      : kind < 7 ? (hard ? s.level - 2 : 2 - s.level) * 0.22
        : kind < 9 ? bits.get(s.topic) + bits.get(s.feel) : 0));
}

function trial(way, { items, model: table }, readers, tuning) {
  const others = way === 'a perfect learner' ? Array.from({ length: 3000 }, (_, i) => tasteOf(seeded(1e6 + i), items).map(within)) : null;
  let liked = 0; let kinds = 0;
  for (let seed = 1; seed <= readers; seed++) {
    const r = seeded(seed); const likes = tasteOf(r, items).map((u) => within(u + bell(r) * 0.15)); const speed = bell(r) * 0.35;
    let minutes = 0; const taste = createTaste(table, { clock: () => minutes, random: r, tuning });
    const shown = []; const times = []; let left = items.map((_, i) => i); const odds = others && new Float64Array(others.length);
    for (let step = 0; step <= CHOICES; step++) {
      let at = left[0];   // everyone starts with the same one, as on the page
      if (step && way === 'chance') at = pick(r, left);
      if (step && way === 'our suggestions') { const { id } = taste.choose(left.map((i) => items[i].id), shown.map((i) => items[i].id)); at = left.find((i) => items[i].id === id); }
      if (step && others) {
        const top = Math.max(...odds); const share = odds.map((o) => Math.exp(o - top)); let best = -1;
        for (const i of left) { let s = 0; for (let k = 0; k < share.length; k++) if (share[k] > 1e-4) s += share[k] * others[k][i]; if (s > best) { best = s; at = i; } }
      }
      left = left.filter((i) => i !== at); shown.push(at); if (step) liked += likes[at];
      const u = likes[at]; const read = r() < u; const opened = read && r() < 0.3 * u; const saved = read && r() < 0.2 * u;
      const seconds = (2 + WORDS / 3.8) * Math.exp(speed + (read ? bell(r) * 0.25 : -1.5 + bell(r) * 0.4)); minutes += seconds / 60; times.push({ seconds, words: WORDS });
      const { id } = items[at]; taste.record(id, 'read', readingScore(seconds, WORDS, paceFrom(times))); if (opened) taste.record(id, 'opened'); if (saved) taste.record(id, 'saved');
      if (others) others.forEach((o, k) => { const q = o[at]; odds[k] += read ? Math.log(q) + Math.log(opened ? 0.3 * q : 1 - 0.3 * q) + Math.log(saved ? 0.2 * q : 1 - 0.2 * q) : Math.log(1 - q); });
    }
    kinds += new Set(shown.map((i) => items[i].topic)).size;
  }
  return { liked: (100 * liked) / readers / CHOICES, topics: kinds / readers };
}

if (process.argv.includes('--tune')) {
  const now = catalogue(1); const later = catalogue(3);
  const show = (name, tuning) => { const a = trial('our suggestions', now, 1500, tuning); const b = trial('our suggestions', later, 400, tuning); console.log(`${name.padEnd(16)} liked ${a.liked.toFixed(1)}%, ${a.topics.toFixed(1)} topics      with 3 times the shorts: ${b.liked.toFixed(1)}%, ${b.topics.toFixed(1)} topics`); };
  show('as it is');
  for (const [name, values] of Object.entries({ start: [0.25, 0.45], spread: [0.2, 0.4], lasting: [0.4, 1], luck: [0, 0.2, 0.4], same: [0, 0.1, 0.25], fading: [0.35, 0.75] })) for (const v of values) show(`${name} ${v}`, { [name]: v });
} else {
  console.log(`How much of what they are shown do made-up readers like, over ${CHOICES} choices?\n`);
  for (const times of [1, 3]) {
    const list = catalogue(times);
    console.log(`${list.items.length} shorts${times > 1 ? ', if we wrote more on the same subjects' : ''}`);
    for (const way of ['the order written', 'chance', 'our suggestions', 'a perfect learner']) {
      const t = trial(way, list, way === 'a perfect learner' ? 400 : times > 1 ? 1000 : 3000);
      console.log(`  ${way.padEnd(20)} ${t.liked.toFixed(1)}%   ${t.topics.toFixed(1)} different topics in ${CHOICES + 1}`);
    }
  }
}
