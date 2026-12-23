/**
 * The rules of 2048 as codefrydev.in/2048/ plays them.
 * A board is a flat array of powers, row by row: 0 is empty, 1 is a 2, 2 is a 4, 11 is 2048.
 */
export const FOUR_CHANCE = 0.1;

export const valueOf = (p) => (p ? 2 ** p : 0);
const powerOf = (v) => (+v ? Math.round(Math.log2(+v)) : 0);

/** "8 4 2 . / 16 32 16 4" → { rows, cols, cells } */
export function readBoard(text) {
  const rows = text.trim().split('/').map((r) => r.trim().split(/\s+/));
  return { rows: rows.length, cols: rows[0].length, cells: rows.flat().map((v) => (v === '.' ? 0 : powerOf(v))) };
}

/** Every line of the board, each starting at the wall the tiles are pushed against. */
function lanes(rows, cols, key) {
  const across = key === 'left' || key === 'right';
  const out = [];
  for (let a = 0; a < (across ? rows : cols); a++) {
    const lane = [];
    for (let b = 0; b < (across ? cols : rows); b++) lane.push(across ? a * cols + b : b * cols + a);
    out.push(key === 'right' || key === 'down' ? lane.reverse() : lane);
  }
  return out;
}

/** Slides everything one way. A tile that has just merged can't merge again. */
export function slide(cells, rows, cols, key) {
  const out = new Array(cells.length).fill(0);
  const steps = [];
  let points = 0;
  let moved = false;
  for (const lane of lanes(rows, cols, key)) {
    let next = 0;
    let open = -1; // the square whose tile may still merge
    for (const i of lane) {
      const p = cells[i];
      if (!p) continue;
      if (open >= 0 && out[open] === p) {
        out[open]++;
        points += 2 ** out[open];
        steps.push({ from: i, to: open, merged: true });
        moved = true;
        open = -1;
      } else {
        open = lane[next++];
        out[open] = p;
        steps.push({ from: i, to: open, merged: false });
        if (open !== i) moved = true;
      }
    }
  }
  return { cells: out, points, moved, steps };
}

export const KEYS = ['left', 'up', 'down', 'right'];
export const legalKeys = (cells, rows, cols) => KEYS.filter((k) => slide(cells, rows, cols, k).moved);

/** A new tile: a 2 nine times in ten, in any empty square. Returns { at, power } or null. */
export function randomTile(cells) {
  const empty = cells.flatMap((p, i) => (p ? [] : [i]));
  if (!empty.length) return null;
  return { at: empty[Math.floor(Math.random() * empty.length)], power: Math.random() < 1 - FOUR_CHANCE ? 1 : 2 };
}

export function newGame(size) {
  const cells = new Array(size).fill(0);
  for (let i = 0; i < 2; i++) { const t = randomTile(cells); cells[t.at] = t.power; }
  return cells;
}

/**
 * What a board and a score say about the game behind them. A tile of power p is worth (p - 1) × 2^p points
 * when it is built from 2s, and every 4 the game deals takes exactly four points off that.
 */
export function inspect(cells, score) {
  const sum = (f) => cells.reduce((s, p) => s + (p ? f(p) : 0), 0);
  const total = sum((p) => 2 ** p);
  const most = sum((p) => (p - 1) * 2 ** p);
  const least = sum((p) => Math.max(0, (p - 2) * 2 ** p));
  const fours = (most - score) / 4;
  const dealt = total / 2 - fours;
  const spread = Math.sqrt(dealt * FOUR_CHANCE * (1 - FOUR_CHANCE));
  return { total, most, least, fours, dealt, moves: dealt - 2, luck: dealt > 0 ? (fours - dealt * FOUR_CHANCE) / spread : 0 };
}

/** The tidiest board for a total: one tile for every 1 in its binary form, biggest first. */
export function tidy(total) {
  const out = [];
  for (let p = 17; p > 0; p--) if (total & (2 ** p)) out.push(p);
  return out;
}
