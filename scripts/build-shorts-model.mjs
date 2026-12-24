/**
 * Works out how alike every pair of shorts and articles is, for the suggestions on /shorts/.
 *
 * Two things count as alike if they
 *   use the same unusual words      the text of every article, weighed by how rare each word is (TF-IDF), then
 *                                   boiled down to a few themes (a singular value decomposition), so that
 *                                   "lintel" and "brick" end up near each other without ever sharing a sentence
 *   share a topic, a kind or tags   from the front matter
 *   feel the same                   `feel`: useful, surprising or playful
 *   ask as much of the reader       `level`: 1 anyone, 2 some interest, 3 technical
 * WEIGHTS says how much each of these counts. They add up to 1, and so does the likeness of a thing to itself.
 *
 * Writes data/shorts_model.json, which layouts/partials/shorts/data.html puts on the page and
 * static/js/suggest.js reads. It is made from the content, so it isn't kept in git.
 *
 * Run: npm run build:model                 (also part of npm run build)
 *      npm run build:model -- --explain    (and print each short's nearest neighbours)
 */
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';
import { parse } from 'yaml';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const WEIGHTS = { words: 0.34, topic: 0.17, feel: 0.2, tags: 0.13, kind: 0.08, level: 0.08 };
const THEMES = 24;
/** An article without a short gets its feel from its kind. */
const FEEL = { calculator: 'useful', tutorial: 'useful', quiz: 'playful', list: 'surprising', explained: 'surprising', engineering: 'surprising', devlog: 'playful' };

/* ---------- reading ---------- */
const read = (file) => {
  const [, front, body] = readFileSync(file, 'utf8').match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  return { ...parse(front), body };
};
const blog = resolve(root, 'content/blog');
const shortsDir = resolve(root, 'content/shorts');
const articles = readdirSync(blog)
  .filter((slug) => existsSync(resolve(blog, slug, 'index.md')))
  .map((slug) => ({ id: `/${slug}`, slug, ...read(resolve(blog, slug, 'index.md')) }))
  .filter((a) => !a.draft);
const bySlug = new Map(articles.map((a) => [a.slug, a]));
const shorts = readdirSync(shortsDir)
  .filter((f) => f.endsWith('.md') && f !== '_index.md')
  .map((f) => ({ id: f.slice(0, -3), ...read(resolve(shortsDir, f)) }))
  .filter((s) => !s.draft && bySlug.has(s.article));

const STOP = new Set('about above after again against all also always and any are around because been before being below between both but can cannot could did does doing don down during each even ever every few for from further get gets getting give given gives goes going good had has have having her here him his how into isn its itself just know like little long look made make makes making many may might more most much must need needs never new next not nothing now off often old once one ones only other our out over own part people put rather read really right same say says see seen should show shows since small some someone something still such sure take taken takes than that the their them then there these they thing things this those three through time times too took two under until use used uses using usually very want was way well went were what when where which while who whole why will with without won work works would you your yours first second last back better best enough far less least left lot another come comes came different doesn didn aren wasn yes keep keeps kept start starts end ends turn turns'.split(' '));
const stem = (w) => w.replace(/(ies)$/, 'y').replace(/(sses)$/, 'ss').replace(/([^s])s$/, '$1').replace(/(ing|ed)$/, (m, _, at) => (at > 3 ? '' : m));
const words = (text) => (text
  .replace(/```[\s\S]*?```/g, ' ')
  .replace(/\{\{[<%][\s\S]*?[>%]\}\}/g, (tag) => (tag.match(/(?:title|sub|caption)="([^"]*)"/g) || []).join(' '))
  .replace(/\]\([^)]*\)/g, ' ')
  .toLowerCase()
  .match(/[a-z][a-z0-9]{2,}/g) || [])
  .filter((w) => !STOP.has(w))
  .map(stem);

/* ---------- words to themes ---------- */
const textOf = (a) => [a.title, a.title, a.description, ...(a.tags || []), ...(a.tags || []), ...(a.takeaways || []), a.body].join(' ');
const counts = articles.map((a) => { const m = new Map(); for (const w of words(textOf(a))) m.set(w, (m.get(w) || 0) + 1); return m; });
const spread = new Map();
for (const m of counts) for (const w of m.keys()) spread.set(w, (spread.get(w) || 0) + 1);
const N = articles.length;
const vocabulary = [...spread].filter(([, n]) => n > 1 && n < N * 0.4).map(([w]) => w).sort();
const rare = new Map(vocabulary.map((w) => [w, Math.log((N + 1) / (spread.get(w) + 1)) + 1]));
const norm = (v) => { const l = Math.hypot(...v) || 1; return v.map((x) => x / l); };
const weigh = (m) => norm(vocabulary.map((w) => (m.has(w) ? (1 + Math.log(m.get(w))) * rare.get(w) : 0)));
const dot = (a, b) => { let s = 0; for (let i = 0; i < a.length; i++) s += a[i] * b[i]; return s; };
const X = counts.map(weigh);

/** Eigenvalues and vectors of a symmetric matrix, by turning away its largest corners one at a time (Jacobi). */
function eigen(A) {
  const n = A.length; const a = A.map((r) => [...r]); const v = A.map((_, i) => A.map((__, j) => +(i === j)));
  for (let sweep = 0; sweep < 60; sweep++) {
    let off = 0;
    for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) off += a[p][q] ** 2;
    if (off < 1e-18) break;
    for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) {
      if (Math.abs(a[p][q]) < 1e-15) continue;
      const t0 = (a[q][q] - a[p][p]) / (2 * a[p][q]);
      const t = Math.sign(t0 || 1) / (Math.abs(t0) + Math.sqrt(t0 * t0 + 1)); const c = 1 / Math.sqrt(t * t + 1); const s = t * c;
      for (let k = 0; k < n; k++) { const x = a[k][p]; const y = a[k][q]; a[k][p] = c * x - s * y; a[k][q] = s * x + c * y; }
      for (let k = 0; k < n; k++) { const x = a[p][k]; const y = a[q][k]; a[p][k] = c * x - s * y; a[q][k] = s * x + c * y; }
      for (let k = 0; k < n; k++) { const x = v[k][p]; const y = v[k][q]; v[k][p] = c * x - s * y; v[k][q] = s * x + c * y; }
    }
  }
  return a.map((r, i) => ({ value: r[i], vector: v.map((row) => row[i]) })).sort((x, y) => y.value - x.value);
}
// X = U S Vt. The small square matrix X Xt has the same U, and S squared as its eigenvalues.
const themes = eigen(X.map((r) => X.map((c) => dot(r, c)))).slice(0, THEMES).filter((e) => e.value > 1e-9);
const place = (row) => norm(themes.map((e) => { let s = 0; for (let i = 0; i < N; i++) s += e.vector[i] * dot(row, X[i]); return s / Math.sqrt(e.value); }));
const articleAt = new Map(articles.map((a, i) => [a.slug, place(X[i])]));
/** A short sits mostly where its article does, pulled a little towards its own words. */
const shortAt = (s) => {
  const m = new Map(); for (const w of words([s.title, s.title, s.about, s.about, s.body].join(' '))) m.set(w, (m.get(w) || 0) + 1);
  const own = place(weigh(m));
  return norm(articleAt.get(s.article).map((v, i) => 0.7 * v + 0.3 * own[i]));
};

/* ---------- likeness ---------- */
const shortOf = new Map(shorts.map((s) => [s.article, s]));
const items = [
  ...shorts.map((s) => { const a = bySlug.get(s.article); return { id: s.id, at: shortAt(s), topic: a.topic, kind: a.postType, tags: a.tags || [], feel: s.feel, level: s.level || 1 }; }),
  ...articles.map((a) => ({ id: a.id, at: articleAt.get(a.slug), topic: a.topic, kind: a.postType, tags: a.tags || [], feel: shortOf.get(a.slug)?.feel || FEEL[a.postType] || 'surprising', level: shortOf.get(a.slug)?.level || 2 })),
];
const tagged = new Map();
for (const a of articles) for (const t of a.tags || []) tagged.set(t, (tagged.get(t) || 0) + 1);
const tagWeight = (t) => Math.log((N + 1) / (tagged.get(t) || 1));
const total = (tags) => tags.reduce((s, t) => s + tagWeight(t) ** 2, 0);
const sharedTags = (a, b) => (a.length && b.length ? a.filter((t) => b.includes(t)).reduce((s, t) => s + tagWeight(t) ** 2, 0) / Math.sqrt(total(a) * total(b)) : 0);
// Each part is a dot product or a bell curve, so the whole table stays one that Gaussian process regression can use.
const like = (a, b) => WEIGHTS.words * (1 + dot(a.at, b.at)) / 2
  + WEIGHTS.topic * (a.topic === b.topic) + WEIGHTS.feel * (a.feel === b.feel) + WEIGHTS.kind * (a.kind === b.kind)
  + WEIGHTS.tags * sharedTags(a.tags, b.tags) + WEIGHTS.level * Math.exp(-((a.level - b.level) ** 2) / 1.5);

// One byte for each pair, row by row: item 1 with 0, item 2 with 0 and 1, and so on.
const bytes = Buffer.alloc((items.length * (items.length - 1)) / 2);
let k = 0;
for (let i = 1; i < items.length; i++) for (let j = 0; j < i; j++) bytes[k++] = Math.round(255 * Math.min(1, Math.max(0, like(items[i], items[j]))));
writeFileSync(resolve(root, 'data/shorts_model.json'), `${JSON.stringify({ ids: items.map((i) => i.id), like: bytes.toString('base64') })}\n`);
console.log(`Compared ${shorts.length} shorts and ${articles.length} articles (${vocabulary.length} words, ${themes.length} themes, ${(bytes.length / 1024).toFixed(1)} KB)`);

if (process.argv.includes('--explain')) {
  const smallest = eigen(items.map((a) => items.map((b) => (a === b ? 1 : like(a, b))))).at(-1).value;
  console.log(`Smallest eigenvalue ${smallest.toFixed(4)} (it must not be negative)\n`);
  for (const s of items.slice(0, shorts.length)) {
    const near = items.slice(0, shorts.length).filter((o) => o !== s).map((o) => [like(s, o), o.id]).sort((a, b) => b[0] - a[0]);
    const show = ([v, id]) => `${v.toFixed(2)} ${id.slice(0, 34)}`;
    console.log(`${s.id.slice(0, 44).padEnd(45)} ${near.slice(0, 3).map(show).join('  |  ')}   ...   ${show(near.at(-1))}`);
  }
}
