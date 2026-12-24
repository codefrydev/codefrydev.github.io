/**
 * Where to spend days of leave for the longest breaks.
 *
 * Any day of leave gives one extra day off, so the total for a year never changes. What changes
 * is how many of your days off sit next to each other. The planner looks for the set of breaks,
 * each held together by at least one day of leave, with the most days in them.
 */
const DAY = 86400000;
const FIRST = Date.UTC(2027, 0, 1);
const LAST_LEAVE = (Date.UTC(2027, 11, 31) - FIRST) / DAY;
const COUNT = LAST_LEAVE + 10; // runs on to 9 January 2028

/**
 * Every day from 1 January 2027: is it off, and why, and could it still be a day of leave.
 * `skip` holds the dates of holidays you don't get. `after` is today: days already gone can't be booked.
 */
export function yearFor(place, { sixDays = false, skip = new Set(), after = '' } = {}) {
  const names = new Map(place.days.filter(([iso]) => !skip.has(iso)).map(([iso, name]) => [iso, name]));
  return Array.from({ length: COUNT }, (_, i) => {
    const date = new Date(FIRST + i * DAY);
    const iso = date.toISOString().slice(0, 10);
    const weekday = date.getUTCDay();
    const weekend = weekday === 0 || (weekday === 6 && !sixDays);
    const off = weekend || names.has(iso);
    return { date, iso, weekday, weekend, holiday: names.get(iso) || '', off, bookable: !off && i <= LAST_LEAVE && iso > after };
  });
}

/** Every break that a few days of leave can make: the days off on both sides are already included. */
function breaks(days, leave, atLeast) {
  const list = Array.from({ length: days.length }, () => []);
  for (let from = 0; from < days.length; from++) {
    if (from > 0 && days[from - 1].off) continue;
    let cost = 0;
    for (let to = from; to < days.length; to++) {
      if (!days[to].off) {
        if (!days[to].bookable || ++cost > leave) break;
      }
      const ends = to + 1 === days.length || !days[to + 1].off;
      if (ends && cost > 0 && to - from + 1 >= atLeast) list[from].push({ from, to, cost, length: to - from + 1 });
    }
  }
  return list;
}

/** The best set of breaks for this much leave, each at least `atLeast` days long. Of equals, the earliest. */
export function plan(days, leave, atLeast = 3) {
  const list = breaks(days, leave, atLeast);
  const n = days.length;
  // best[i][k]: most days in breaks from day i on, with k days of leave to spend.
  const best = Array.from({ length: n + 2 }, () => new Array(leave + 1).fill(0));
  const pick = Array.from({ length: n + 2 }, () => new Array(leave + 1).fill(null));
  for (let i = n - 1; i >= 0; i--) {
    for (let k = 0; k <= leave; k++) {
      best[i][k] = best[i + 1][k];
      for (const b of list[i]) {
        if (b.cost > k) continue;
        const total = b.length + best[Math.min(b.to + 2, n)][k - b.cost];
        if (total >= best[i][k]) { best[i][k] = total; pick[i][k] = b; }
      }
    }
  }
  const chosen = [];
  let k = leave;
  for (let i = 0; i < n;) {
    const b = pick[i][k];
    if (b) { chosen.push(b); k -= b.cost; i = b.to + 2; } else i++;
  }
  return { breaks: chosen, total: best[0][leave], spent: leave - k };
}

/** The one longest break this much leave can buy, using as little of it as possible. `equal` holds the others as good. */
export function longest(days, leave) {
  const all = breaks(days, leave, 1).flat();
  const [b, ...rest] = all.sort((x, y) => y.length - x.length || x.cost - y.cost || x.from - y.from);
  if (!b) return { breaks: [], total: 0, spent: 0 };
  return { breaks: [b], total: b.length, spent: b.cost, equal: rest.filter((x) => x.length === b.length && x.cost === b.cost) };
}

export const STYLES = {
  short: (days, leave) => plan(days, leave, 3),
  // A week away needs both weekends. With too little leave for that, take the next longest thing.
  long: (days, leave) => [9, 7, 5, 4, 3].map((min) => plan(days, leave, min)).find((r) => r.breaks.length) || plan(days, leave, 3),
  one: longest,
};

export const leaveDays = (days, b) => days.slice(b.from, b.to + 1).filter((d) => !d.off);
export const holidayNames = (days, b) => days.slice(b.from, b.to + 1).filter((d) => d.holiday).map((d) => d.holiday);

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
export const say = (d, month = true) => `${DAYS[d.weekday]} ${d.date.getUTCDate()}${month ? ` ${MONTHS[d.date.getUTCMonth()]}` : ''}`;
export const span = (a, b) => (a.date.getUTCMonth() === b.date.getUTCMonth() ? `${say(a, false)} to ${say(b)}` : `${say(a)} to ${say(b)}`);
