/** data-demo="leave": where to spend days of leave in 2027. The sums are in demos/leave-engine.js. */
import data from '../../../data/holidays_2027.json';
import { startDemos } from '../demos/start.js';
import { h, slider, choice } from '../demos/dom.js';
import { STYLES, yearFor, leaveDays, holidayNames, say, span } from '../demos/leave-engine.js';
import { shareRow } from '../share.js';

const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

function guessPlace() {
  let zone = '';
  try { zone = Intl.DateTimeFormat().resolvedOptions().timeZone; } catch (e) { /* very old browser */ }
  return (data.places.find((p) => p.zones.includes(zone)) || data.places[0]).key;
}
function today() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function mountLeave(el) {
  const skipped = new Map(data.places.map((p) => [p.key, new Set()]));
  const place = h('select', { id: 'lv-place' }, data.places.map((p) => h('option', { value: p.key }, p.name)));
  place.value = guessPlace();
  place.addEventListener('change', () => { listHolidays(); draw(); });
  const week = choice({ label: 'You work', options: [['5', 'Monday to Friday'], ['6', 'Monday to Saturday']], value: '5', onchange: draw });
  const leave = slider({ label: 'Days of leave to spend', min: 1, max: 20, value: 5, format: (v) => plural(v, 'day'), oninput: draw });
  const style = choice({ label: 'You’d rather have', options: [['short', 'Many short breaks'], ['long', 'A week or more at a time'], ['one', 'One big trip']], value: 'short', onchange: draw });

  const boxes = h('div', { class: 'lv-boxes' });
  const summary = h('summary');
  const holidays = h('details', { class: 'lv-holidays' }, summary, h('p', { class: 'd-note' }, 'Untick any you have to work.'), boxes);

  const head = h('p', { class: 'd-big', role: 'status' });
  const list = h('ol', { class: 'lv-list' });
  const others = h('p', { class: 'd-note' });
  const spare = h('p', { class: 'd-note' });
  const months = h('div', { class: 'lv-year', 'aria-hidden': 'true' });
  const key = h('p', { class: 'lv-key', 'aria-hidden': 'true' }, h('span', { class: 'is-leave' }, 'Take leave'), h('span', { class: 'is-holiday' }, 'Public holiday'), h('span', { class: 'is-break' }, 'Part of a break'));
  const copy = h('button', { type: 'button', class: 'd-btn d-btn--main', onclick: copyPlan }, 'Copy my plan');
  const share = h('div');
  let text = '';

  const current = () => data.places.find((p) => p.key === place.value);

  function listHolidays() {
    const skip = skipped.get(place.value);
    boxes.replaceChildren(...current().days.filter(([iso]) => iso < '2028').map(([iso, name, moon]) => {
      const id = `lv-${iso}`;
      const input = h('input', { type: 'checkbox', id, checked: !skip.has(iso) });
      input.addEventListener('change', () => { if (input.checked) skip.delete(iso); else skip.add(iso); draw(); });
      const d = new Date(`${iso}T00:00:00Z`);
      const date = say({ date: d, weekday: d.getUTCDay() });
      return h('div', {}, input, h('label', { for: id }, name, h('span', {}, `${date}${moon ? ', may move with the moon' : ''}`)));
    }));
  }

  function draw() {
    const sixDays = week.value === '6';
    const days = yearFor(current(), { sixDays, skip: skipped.get(place.value), after: today() });
    const got = STYLES[style.value](days, leave.value);
    const named = current().days.filter(([iso]) => iso < '2028').length;
    const off = skipped.get(place.value).size;
    summary.textContent = off ? `Holidays: ${named - off} of ${named} counted` : `Holidays: all ${named} counted`;

    head.replaceChildren(plural(got.total, 'day'), h('span', {}, `off in ${plural(got.breaks.length, 'break')}, for ${plural(got.spent, 'day')} of leave`));
    // A Friday off with no holiday near it is as good as any other Friday, so don't pretend to choose one.
    const plain = got.breaks.filter((b) => b.length === 3 && b.cost === 1 && !holidayNames(days, b).length);
    const chosen = got.breaks.filter((b) => !plain.includes(b));
    const rows = chosen.map((b) => ({
      when: span(days[b.from], days[b.to]),
      length: plural(b.length, 'day'),
      take: leaveDays(days, b).map((d) => say(d)).join(', '),
      why: holidayNames(days, b).join(', '),
    }));
    list.replaceChildren(...rows.map((r) => h('li', {},
      h('b', {}, r.when), h('span', { class: 'lv-list__n' }, r.length),
      h('span', { class: 'lv-list__take' }, `Take ${r.take}`),
      r.why && h('span', { class: 'lv-list__why' }, r.why))));
    if (plain.length) {
      const row = { when: `${chosen.length ? 'And ' : ''}${plural(plain.length, 'ordinary long weekend')}`, length: plural(plain.length * 3, 'day'), take: 'any Friday or Monday with no holiday beside it' };
      rows.push(row);
      list.append(h('li', {}, h('b', {}, row.when), h('span', { class: 'lv-list__n' }, row.length), h('span', { class: 'lv-list__take' }, `Take ${row.take}`)));
    }
    const equal = got.equal || [];
    others.hidden = !equal.length;
    others.textContent = `Just as long for the same leave: ${equal.slice(0, 4).map((b) => span(days[b.from], days[b.to])).join(', ')}${equal.length > 4 ? `, and ${equal.length - 4} more` : ''}.`;
    const left = leave.value - got.spent;
    spare.hidden = left <= 0 || !got.breaks.length;
    spare.textContent = `That leaves ${plural(left, 'day')} unspent. Another day wouldn’t make this trip any longer than the next weekend does.`;
    if (style.value !== 'one') spare.textContent = `That leaves ${plural(left, 'day')} unspent, too few for another break this long.`;
    if (!got.breaks.length) list.replaceChildren(h('li', {}, 'There’s nothing left to book in 2027 with these settings.'));

    paint(days, chosen);
    text = [`My 2027 leave plan: ${plural(got.total, 'day')} off for ${plural(got.spent, 'day')} of leave`, ...rows.map((r) => `- ${r.when} (${r.length}): take ${r.take}`)].join('\n');
    share.replaceChildren(shareRow(`I can turn ${plural(got.spent, 'day')} of leave into ${plural(got.total, 'day')} off in 2027. Work out yours:`, 'planner'));
  }

  function paint(days, breaks) {
    const inBreak = new Set();
    breaks.forEach((b) => { for (let i = b.from; i <= b.to; i++) inBreak.add(days[i].iso); });
    months.replaceChildren(...MONTHS.map((name, m) => {
      const own = days.filter((d) => d.date.getUTCFullYear() === 2027 && d.date.getUTCMonth() === m);
      const cells = own.map((d, i) => {
        const on = inBreak.has(d.iso);
        const cls = [on && 'is-break', d.holiday && 'is-holiday', on && !d.off && 'is-leave', d.weekend && 'is-weekend'].filter(Boolean).join(' ');
        return h('i', { class: cls || null, style: i === 0 ? `grid-column:${((d.weekday + 6) % 7) + 1}` : null }, String(d.date.getUTCDate()));
      });
      return h('div', {}, h('b', {}, name), h('div', { class: 'lv-month' }, cells));
    }));
  }

  function copyPlan() {
    navigator.clipboard.writeText(text).then(() => {
      copy.textContent = 'Copied';
      setTimeout(() => { copy.textContent = 'Copy my plan'; }, 1800);
      window.cfdTrack?.('plan_copied', { place: place.value, event_category: 'engagement' });
    });
  }
  if (!navigator.clipboard) copy.hidden = true;

  el.querySelector('.d-stage').replaceChildren(
    h('div', { class: 'lv-place' }, h('label', { for: 'lv-place' }, 'Holidays for'), place), week.el, leave.el, style.el, holidays);
  el.querySelector('.d-controls').replaceChildren(h('div', { class: 'lv-out' }, head, list, others, spare, h('div', { class: 'd-row' }, copy), months, key, share));
  listHolidays();
  draw();
}

startDemos({ leave: mountLeave });
