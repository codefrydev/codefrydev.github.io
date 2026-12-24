/** data-demo="leave": where to spend days of leave in 2027. The sums are in demos/leave-engine.js. */
import data from '../../../data/holidays_2027.json';
import { startDemos } from '../demos/start.js';
import { h, slider, choice } from '../demos/dom.js';
import { STYLES, yearFor, leaveDays, holidayNames } from '../demos/leave-engine.js';
import { shareRow } from '../share.js';
import { tr, named } from '../text.js';

const places = data.places.map((p) => ({ ...p, name: named(p.name), days: p.days.map(([iso, name, moon]) => [iso, named(name), moon]) }));
const dayCount = (n) => tr('leave_days', { n });
const MONTHS = tr('leave_months').split(' ');
const WEEKDAYS = tr('leave_weekdays').split(' ');
const say = (d, month = true) => `${WEEKDAYS[d.weekday]} ${d.date.getUTCDate()}${month ? ` ${MONTHS[d.date.getUTCMonth()]}` : ''}`;
const span = (a, b) => tr('leave_from_to', { from: say(a, a.date.getUTCMonth() !== b.date.getUTCMonth()), to: say(b) });

function guessPlace() {
  let zone = '';
  try { zone = Intl.DateTimeFormat().resolvedOptions().timeZone; } catch (e) { /* very old browser */ }
  return (places.find((p) => p.zones.includes(zone)) || places[0]).key;
}
function today() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function mountLeave(el) {
  const skipped = new Map(places.map((p) => [p.key, new Set()]));
  const place = h('select', { id: 'lv-place' }, places.map((p) => h('option', { value: p.key }, p.name)));
  place.value = guessPlace();
  place.addEventListener('change', () => { listHolidays(); draw(); });
  const week = choice({ label: tr('leave_week'), options: ['5', '6'].map((key) => [key, tr(`leave_week_${key}`)]), value: '5', onchange: draw });
  const leave = slider({ label: tr('leave_spend'), min: 1, max: 20, value: 5, format: dayCount, oninput: draw });
  const style = choice({ label: tr('leave_style'), options: ['short', 'long', 'one'].map((key) => [key, tr(`leave_style_${key}`)]), value: 'short', onchange: draw });

  const boxes = h('div', { class: 'lv-boxes' });
  const summary = h('summary');
  const holidays = h('details', { class: 'lv-holidays' }, summary, h('p', { class: 'd-note' }, tr('leave_untick')), boxes);

  const head = h('p', { class: 'd-big', role: 'status' });
  const list = h('ol', { class: 'lv-list' });
  const others = h('p', { class: 'd-note' });
  const spare = h('p', { class: 'd-note' });
  const months = h('div', { class: 'lv-year', 'aria-hidden': 'true' });
  const key = h('p', { class: 'lv-key', 'aria-hidden': 'true' }, h('span', { class: 'is-leave' }, tr('leave_key_leave')), h('span', { class: 'is-holiday' }, tr('leave_key_holiday')), h('span', { class: 'is-break' }, tr('leave_key_break')));
  const copy = h('button', { type: 'button', class: 'd-btn d-btn--main', onclick: copyPlan }, tr('leave_copy'));
  const share = h('div');
  let text = '';

  const current = () => places.find((p) => p.key === place.value);

  function listHolidays() {
    const skip = skipped.get(place.value);
    boxes.replaceChildren(...current().days.filter(([iso]) => iso < '2028').map(([iso, name, moon]) => {
      const id = `lv-${iso}`;
      const input = h('input', { type: 'checkbox', id, checked: !skip.has(iso) });
      input.addEventListener('change', () => { if (input.checked) skip.delete(iso); else skip.add(iso); draw(); });
      const d = new Date(`${iso}T00:00:00Z`);
      const date = say({ date: d, weekday: d.getUTCDay() });
      return h('div', {}, input, h('label', { for: id }, name, h('span', {}, moon ? tr('leave_moon', { date }) : date)));
    }));
  }

  function draw() {
    const sixDays = week.value === '6';
    const days = yearFor(current(), { sixDays, skip: skipped.get(place.value), after: today() });
    const got = STYLES[style.value](days, leave.value);
    const total = current().days.filter(([iso]) => iso < '2028').length;
    const off = skipped.get(place.value).size;
    summary.textContent = off ? tr('leave_counted_some', { n: total - off, total }) : tr('leave_counted_all', { n: total });

    head.replaceChildren(dayCount(got.total), h('span', {}, tr('leave_result', { breaks: tr('leave_breaks', { n: got.breaks.length }), leave: dayCount(got.spent) })));
    // A Friday off with no holiday near it is as good as any other Friday, so don't pretend to choose one.
    const plain = got.breaks.filter((b) => b.length === 3 && b.cost === 1 && !holidayNames(days, b).length);
    const chosen = got.breaks.filter((b) => !plain.includes(b));
    const rows = chosen.map((b) => ({
      when: span(days[b.from], days[b.to]),
      length: dayCount(b.length),
      take: leaveDays(days, b).map((d) => say(d)).join(', '),
      why: holidayNames(days, b).join(', '),
    }));
    list.replaceChildren(...rows.map((r) => h('li', {},
      h('b', {}, r.when), h('span', { class: 'lv-list__n' }, r.length),
      h('span', { class: 'lv-list__take' }, tr('leave_take', { days: r.take })),
      r.why && h('span', { class: 'lv-list__why' }, r.why))));
    if (plain.length) {
      const weekends = tr('leave_plain', { n: plain.length });
      const row = { when: chosen.length ? tr('leave_and', { more: weekends }) : weekends, length: dayCount(plain.length * 3), take: tr('leave_plain_days') };
      rows.push(row);
      list.append(h('li', {}, h('b', {}, row.when), h('span', { class: 'lv-list__n' }, row.length), h('span', { class: 'lv-list__take' }, tr('leave_take', { days: row.take }))));
    }
    const equal = got.equal || [];
    others.hidden = !equal.length;
    const first = equal.slice(0, 4).map((b) => span(days[b.from], days[b.to])).join(', ');
    others.textContent = tr('leave_equal', { list: equal.length > 4 ? tr('leave_equal_more', { list: first, n: equal.length - 4 }) : first });
    const left = leave.value - got.spent;
    spare.hidden = left <= 0 || !got.breaks.length;
    spare.textContent = tr(style.value === 'one' ? 'leave_spare_one' : 'leave_spare', { left: dayCount(left) });
    if (!got.breaks.length) list.replaceChildren(h('li', {}, tr('leave_none')));

    paint(days, chosen);
    const sum = { total: dayCount(got.total), leave: dayCount(got.spent) };
    text = [tr('leave_plan', sum), ...rows.map((r) => tr('leave_plan_row', { when: r.when, length: r.length, days: r.take }))].join('\n');
    share.replaceChildren(shareRow(tr('leave_share', sum), 'planner'));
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
      copy.textContent = tr('copied');
      setTimeout(() => { copy.textContent = tr('leave_copy'); }, 1800);
      window.cfdTrack?.('plan_copied', { place: place.value, event_category: 'engagement' });
    });
  }
  if (!navigator.clipboard) copy.hidden = true;

  el.querySelector('.d-stage').replaceChildren(
    h('div', { class: 'lv-place' }, h('label', { for: 'lv-place' }, tr('leave_place')), place), week.el, leave.el, style.el, holidays);
  el.querySelector('.d-controls').replaceChildren(h('div', { class: 'lv-out' }, head, list, others, spare, h('div', { class: 'd-row' }, copy), months, key, share));
  listHolidays();
  draw();
}

startDemos({ leave: mountLeave });
