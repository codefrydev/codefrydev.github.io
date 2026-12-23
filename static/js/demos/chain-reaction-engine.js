/**
 * Chain Reaction rules and bot, ported from the C# engine behind codefrydev.in/ChainReaction/.
 * The article demos and the published simulation numbers both run on this file.
 *
 * One behaviour to keep: an exploding cell is emptied completely, even when it
 * holds more than its critical mass. Those extra orbs leave the board.
 */

export const EMPTY = -1;

const layouts = new Map();

/** Capacity and neighbour list for a grid size (shared, never mutated). */
export function layout(rows, cols) {
  const key = rows + 'x' + cols;
  let l = layouts.get(key);
  if (l) return l;

  const size = rows * cols;
  const capacity = new Uint8Array(size);
  const neighbors = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const i = r * cols + c;
      const n = [];
      if (r > 0) n.push(i - cols);
      if (r < rows - 1) n.push(i + cols);
      if (c > 0) n.push(i - 1);
      if (c < cols - 1) n.push(i + 1);
      neighbors.push(n);
      const edgeRow = r === 0 || r === rows - 1;
      const edgeCol = c === 0 || c === cols - 1;
      capacity[i] = edgeRow && edgeCol ? 1 : edgeRow || edgeCol ? 2 : 3;
    }
  }
  l = { rows, cols, size, capacity, neighbors };
  layouts.set(key, l);
  return l;
}

export function createBoard(rows, cols) {
  const l = layout(rows, cols);
  return { l, orbs: new Uint8Array(l.size), owner: new Int8Array(l.size).fill(EMPTY) };
}

export function cloneBoard(b) {
  return { l: b.l, orbs: b.orbs.slice(), owner: b.owner.slice() };
}

export const isLegal = (b, cell, player) => b.owner[cell] === EMPTY || b.owner[cell] === player;

/** One orb short of exploding. */
export const isPrimed = (b, cell) => b.orbs[cell] > 0 && b.orbs[cell] === b.l.capacity[cell];

export function legalMoves(b, player) {
  const out = [];
  for (let i = 0; i < b.l.size; i++) if (isLegal(b, i, player)) out.push(i);
  return out;
}

/** Adds one orb. Returns the first wave of cells due to explode (empty or one cell). */
export function placeOrb(b, cell, player) {
  b.orbs[cell]++;
  b.owner[cell] = player;
  return b.orbs[cell] > b.l.capacity[cell] ? [cell] : [];
}

/** Explodes a whole wave at once, then hands out the orbs. Returns the next wave. */
export function resolveWave(b, wave, player, stats) {
  const { capacity, neighbors } = b.l;
  const targets = [];
  for (const cell of wave) {
    if (b.orbs[cell] <= capacity[cell]) continue;
    if (stats) {
      stats.exploded++;
      stats.lost += b.orbs[cell] - capacity[cell] - 1;
    }
    b.orbs[cell] = 0;
    b.owner[cell] = EMPTY;
    for (const n of neighbors[cell]) targets.push(n);
  }
  const next = [];
  for (const t of targets) {
    b.orbs[t]++;
    b.owner[t] = player;
    if (b.orbs[t] > capacity[t] && !next.includes(t)) next.push(t);
  }
  return next;
}

export function onlyOneOwnerLeft(b) {
  let owner = EMPTY;
  for (let i = 0; i < b.l.size; i++) {
    if (b.orbs[i] === 0) continue;
    if (owner !== EMPTY && owner !== b.owner[i]) return false;
    owner = b.owner[i];
  }
  return true;
}

export function countOrbs(b, player) {
  let n = 0;
  for (let i = 0; i < b.l.size; i++) if (b.owner[i] === player) n += b.orbs[i];
  return n;
}

/** A match with turn order and eliminations. Players are numbered in turn order. */
export class Match {
  constructor(rows, cols, players = 2) {
    this.board = createBoard(rows, cols);
    this.players = players;
    this.live = Array.from({ length: players }, (_, i) => i);
    this.turn = 0;
    this.moves = 0;
    this.played = new Set();
    this.out = [];
  }

  get current() { return this.live[this.turn]; }
  get everyonePlayed() { return this.played.size >= this.players; }
  get isOver() { return this.everyonePlayed && this.live.length === 1; }

  /** Starts a turn. Returns the first wave, or null if the move is not allowed. */
  begin(cell) {
    if (this.isOver || !isLegal(this.board, cell, this.current)) return null;
    this.moves++;
    this.played.add(this.current);
    return placeOrb(this.board, cell, this.current);
  }

  /** Resolves one wave, stopping once a single owner is left: that board would explode forever. */
  step(wave, stats) {
    const next = resolveWave(this.board, wave, this.current, stats);
    return this.everyonePlayed && onlyOneOwnerLeft(this.board) ? [] : next;
  }

  /** Removes knocked-out players and passes the turn. Returns who went out. */
  end() {
    const mover = this.current;
    let gone = [];
    if (this.everyonePlayed) {
      gone = this.live.filter((p) => countOrbs(this.board, p) === 0);
      this.out.push(...gone);
      this.live = this.live.filter((p) => !gone.includes(p));
      this.turn = Math.max(0, this.live.indexOf(mover));
    }
    if (!this.isOver) this.turn = (this.turn + 1) % this.live.length;
    return gone;
  }

  /** Plays a whole turn at once. */
  play(cell) {
    const stats = { waves: 0, exploded: 0, lost: 0 };
    let wave = this.begin(cell);
    if (!wave) return null;
    while (wave.length) {
      wave = this.step(wave, stats);
      stats.waves++;
    }
    stats.gone = this.end();
    return stats;
  }
}

/* ---------- Bot ---------- */

function threatsAround(b, cell, me) {
  let primed = 0;
  let orbs = 0;
  for (const n of b.l.neighbors[cell]) {
    if (b.owner[n] === EMPTY || b.owner[n] === me) continue;
    orbs += b.orbs[n];
    if (isPrimed(b, n)) primed++;
  }
  return { primed, orbs };
}

const owners = (b) => {
  const s = new Set();
  for (let i = 0; i < b.l.size; i++) if (b.orbs[i] > 0) s.add(b.owner[i]);
  return s;
};

/** Plays a move on a copy and reports what it changed. */
export function preview(b, cell, me) {
  const after = cloneBoard(b);
  const before = owners(b);
  let waves = 0;
  let wave = placeOrb(after, cell, me);
  while (wave.length) {
    waves++;
    wave = resolveWave(after, wave, me);
    if (onlyOneOwnerLeft(after)) break;
  }
  let cells = 0;
  let orbs = 0;
  for (let i = 0; i < b.l.size; i++) {
    if (b.orbs[i] > 0 && b.owner[i] !== me && after.owner[i] !== b.owner[i]) {
      cells++;
      orbs += b.orbs[i];
    }
  }
  const left = owners(after);
  let eliminated = 0;
  for (const o of before) if (!left.has(o)) eliminated++;
  return {
    board: after, waves, cells, orbs, eliminated,
    net: countOrbs(after, me) - countOrbs(b, me),
    wins: before.size > 1 && left.size === 1 && left.has(me),
  };
}

function exposedCells(b, me) {
  let n = 0;
  for (let i = 0; i < b.l.size; i++) {
    if (b.owner[i] === me && b.orbs[i] > 0 && threatsAround(b, i, me).primed > 0) n++;
  }
  return n;
}

const DANGER = { easy: 20, medium: 50, hard: 80 };

/** Score for one move, before the small random nudge. */
export function scoreMove(b, cell, me, level) {
  const cap = b.l.capacity[cell];
  const have = b.orbs[cell];
  const { primed, orbs } = threatsAround(b, cell, me);
  let score = cap === 1 ? 30 : cap === 2 ? 18 : 8;

  if (have + 1 <= cap) {
    score -= DANGER[level] * primed;
    if (have + 1 === cap) score += 22 + (orbs > 0 ? 15 : 0);
    else score += (have + 1) * 4;
    return score;
  }

  const sim = preview(b, cell, me);
  if (sim.wins) return 100000;
  score += sim.eliminated * 300 + sim.orbs * 20 + sim.cells * 25 + sim.net * 6 + sim.waves * 8;
  score += 60 * primed;
  if (level === 'hard') score -= exposedCells(sim.board, me) * 15;
  return score;
}

const NOISE = { easy: 15, medium: 4, hard: 1 };

/** Picks a move the way the game's Easy, Medium and Hard bots do. */
export function chooseMove(b, me, level = 'medium', rng = Math.random) {
  const legal = legalMoves(b, me);
  if (!legal.length) return -1;
  const any = (list) => list[Math.floor(rng() * list.length)];
  if (level === 'easy' && rng() < 0.35) return any(legal);

  const scored = legal.map((cell) => {
    const s = scoreMove(b, cell, me, level);
    return { cell, s: s >= 100000 ? s : s + (rng() * 2 - 1) * NOISE[level] };
  });
  scored.sort((x, y) => y.s - x.s);
  if (level === 'easy') return any(scored.slice(0, 3)).cell;
  const window = level === 'medium' ? 4 : 0.001;
  return any(scored.filter((m) => m.s >= scored[0].s - window)).cell;
}
