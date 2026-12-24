/**
 * What to show next: a small model of one reader's taste, worked out in their own browser.
 *
 * 1. Watching. What the reader does with a short becomes a score from 0 (skipped) to 1 (saved). Time spent
 *    counts against their own usual pace, so slow readers aren't taken for keen ones.
 * 2. Predicting. Gaussian process regression: the scores we have are spread to everything unread, in
 *    proportion to how alike two things are (scripts/build-shorts-model.mjs). It gives a best guess for
 *    each one, and how unsure that guess is. Part of a taste lasts; the rest is a mood, and fades.
 * 3. Choosing. Each guess is nudged at random by as much as we're unsure of it (Thompson sampling), so
 *    things we know little about get a chance. Then anything too much like the last few loses points.
 *
 * The sums add up: start + what each earlier short adds + luck - sameness = the total, and the highest
 * total goes next. /shorts/ shows exactly those numbers under "Why this one?".
 *
 * Nothing here touches the page, so scripts/simulate-shorts.mjs can run it too.
 * Run `npm run simulate` after changing a number in TUNING.
 */
export const TUNING = {
  start: 0.34,    // what a short scores with an average reader. Set it higher, and everything seen looks like a let-down
  spread: 0.3,    // how far one reader's scores stray from that
  lasting: 0.7,   // the share of a taste that lasts. The rest is a mood
  mood: 20,       // minutes until a mood has mostly passed
  luck: 0.1,      // how much of our doubt goes into trying things
  same: 0.15,     // points off for being just like the last one
  fading: 0.55,   // ... and this much of that for each one further back
  back: 4,        // how many back we look
};

/** How sure we are of a score, as a standard deviation, by how we came to it. */
const DID = {
  read: { sure: 0.25 },
  points: { score: 0.8, sure: 0.2 },
  opened: { score: 0.92, sure: 0.17 },
  shared: { score: 1, sure: 0.15 },
  saved: { score: 1, sure: 0.15 },
};
const ORDER = ['saved', 'shared', 'opened', 'points', 'read'];

/** The likeness table: one byte a pair, row by row. */
export function readModel({ ids, like }) {
  const raw = typeof atob === 'function' ? atob(like) : Buffer.from(like, 'base64').toString('binary');
  const at = new Map(ids.map((id, i) => [id, i]));
  return {
    has: (id) => at.has(id),
    alike(a, b) {
      let i = at.get(a);
      let j = at.get(b);
      if (i === undefined || j === undefined) return 0;
      if (i === j) return 1;
      if (i < j) [i, j] = [j, i];
      return raw.charCodeAt((i * (i - 1)) / 2 + j) / 255;
    },
  };
}

/** Seconds an average reader needs for a poster: a look at the picture, then the words. */
const needed = (words) => 2 + words / 3.8;

/** A reader's pace: 0 is reading every word, below 0 is faster. From how long they took over their longer stops, and until there are a few, a guess: most people skim a little. */
export function paceFrom(times) {
  const last = times.slice(-9).map(({ seconds, words }) => Math.log(Math.max(0.3, seconds) / needed(words))).sort((a, b) => a - b);
  if (!last.length) return -0.35;
  const usual = last[Math.floor(0.7 * (last.length - 1))];
  return Math.min(0.5, Math.max(-0.9, (usual * last.length - 0.35 * 2) / (last.length + 2)));
}

/** 0 for a glance, about 0.57 for reading it at one's own pace, 0.62 at most: only a tap says more. */
export function readingScore(seconds, words, pace) {
  const z = Math.log(Math.max(0.3, seconds) / needed(words)) - pace;
  return 0.62 / (1 + Math.exp(-(z + 0.5) / 0.2));
}

/** L with L Lt = A, for a symmetric positive definite A. */
function cholesky(A) {
  const n = A.length;
  const L = A.map(() => new Float64Array(n));
  for (let i = 0; i < n; i++) {
    for (let j = 0; j <= i; j++) {
      let s = A[i][j];
      for (let k = 0; k < j; k++) s -= L[i][k] * L[j][k];
      L[i][j] = i === j ? Math.sqrt(Math.max(s, 1e-9)) : s / L[j][j];
    }
  }
  return L;
}
const forward = (L, b) => { const x = []; for (let i = 0; i < L.length; i++) { let s = b[i]; for (let k = 0; k < i; k++) s -= L[i][k] * x[k]; x[i] = s / L[i][i]; } return x; };
const backward = (L, b) => { const n = L.length; const x = new Array(n); for (let i = n - 1; i >= 0; i--) { let s = b[i]; for (let k = i + 1; k < n; k++) s -= L[k][i] * x[k]; x[i] = s / L[i][i]; } return x; };

/** A random number from the bell curve. */
const bell = (random) => Math.sqrt(-2 * Math.log(1 - random())) * Math.cos(2 * Math.PI * random());

/**
 * model   from readModel()
 * start   (id) => points added to or taken off a short before we know the reader, such as for being about another country
 * clock   the time in minutes
 */
export function createTaste(model, { start = () => 0, clock = () => Date.now() / 60000, random = Math.random, tuning = {}, log = [] } = {}) {
  const T = { ...TUNING, ...tuning };
  let seen = new Map(log.map((o) => [o.id, o]));
  let solved = null;

  const prior = (id) => T.start + start(id);
  const noise = (o) => o.sure ** 2;
  const link = (a, b, minutes) => T.spread ** 2 * model.alike(a, b) * (T.lasting + (1 - T.lasting) * Math.exp(-Math.abs(minutes) / T.mood));

  function solve() {
    if (solved) return solved;
    const known = [...seen.values()].filter((o) => model.has(o.id)).slice(-150);
    const L = cholesky(known.map((a, i) => known.map((b, j) => link(a.id, b.id, a.at - b.at) + (i === j ? noise(a) : 0))));
    solved = { known, L, pull: backward(L, forward(L, known.map((o) => o.score - prior(o.id)))) };
    return solved;
  }

  /** Our guess for one short: the mean, how unsure it is, and what each earlier short adds to it. */
  function guess(id) {
    const { known, L, pull } = solve();
    const now = clock();
    const links = known.map((o) => link(id, o.id, now - o.at));
    const parts = known.map((o, i) => ({ id: o.id, did: o.did, score: o.score, adds: links[i] * pull[i] }));
    const settled = forward(L, links).reduce((s, v) => s + v * v, 0);
    const from = prior(id);
    return { start: from, mean: from + parts.reduce((s, p) => s + p.adds, 0), unsure: Math.sqrt(Math.max(0, T.spread ** 2 - settled)), parts };
  }

  /** Points off for being like the last few, most for the very last. Two unrelated things still share about 0.17. */
  const sameness = (id, recent) => recent.slice(-T.back).reverse()
    .reduce((s, r, i) => s + T.same * T.fading ** i * Math.max(0, model.alike(id, r) - 0.17) / 0.83, 0);

  return {
    guess,
    seen: (id) => seen.has(id),
    log: () => [...seen.values()],
    forget() { seen = new Map(); solved = null; },

    /** did: read, points, opened, shared or saved. For `read`, give the score from readingScore(). A tap outranks a time. */
    record(id, did, score = DID[did].score) {
      const before = seen.get(id);
      const better = !before || ORDER.indexOf(did) < ORDER.indexOf(before.did) || (did === 'read' && before.did === 'read');
      if (!better) return;
      seen.delete(id);
      seen.set(id, { id, did, score: did === 'read' && before ? Math.max(score, before.score) : score, sure: DID[did].sure, at: clock() });
      solved = null;
    },

    /** The best of these to show next, with the sums behind it. recent: ids already shown, oldest first. */
    choose(ids, recent = []) {
      let best = null;
      for (const id of ids) {
        const g = guess(id);
        const luck = T.luck * g.unsure * bell(random);
        const same = sameness(id, recent);
        const total = g.mean + luck - same;
        if (!best || total > best.total) best = { id, total, luck, same, ...g };
      }
      return best;
    },
  };
}
