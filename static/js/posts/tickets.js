/** data-demo="tickets": two opening weekends compared by tickets, not money. The sums are in demos/tickets-engine.js. */
import data from '../../../data/box_office.json';
import { startDemos } from '../demos/start.js';
import { h, slider, numberBox, choice, uid } from '../demos/dom.js';
import { averageIn, sold, openingPrice, levelPrice } from '../demos/tickets-engine.js';
import { shareRow } from '../share.js';

const OWN = 'own';
const dollars = (v) => `$${v.toFixed(2)}`;
const million = (n) => `${(n / 1e6).toFixed(1)} million`;
const tenths = (n) => Math.round(n / 1e5) * 1e5;

/** One seat for every million tickets. The last one is only part full. */
function seats(tickets) {
  const m = tickets / 1e6;
  if (m > 200) return ['Too many seats to draw. Is the money in millions?'];
  return Array.from({ length: Math.ceil(m - 0.005) }, (_, i) => h('i', { style: m - i < 1 ? `--part:${Math.round((m - i) * 100)}%` : null }));
}

/** One film, its ticket price and its seats. modeOf says where prices start from. */
function filmCard(place, first, modeOf, onchange) {
  const id = uid('tk');
  const select = h('select', { id }, data.films.map((f) => h('option', { value: f.key }, `${f.name} (${f.year})`)), h('option', { value: OWN }, 'Another film…'));
  select.value = first;
  const price = slider({ label: 'Average ticket', min: 4, max: 25, step: 0.01, value: 10, format: dollars, oninput: () => { touched = true; onchange(); } });
  const took = numberBox({ label: 'It took, in millions', value: 100, min: 0.01, step: 1, oninput: onchange });
  const each = numberBox({ label: 'Average ticket', value: 10, min: 0.01, step: 0.1, oninput: onchange });
  const own = h('div', { class: 'd-form tk-own' }, took.el, each.el);
  const count = h('b');
  const from = h('span');
  const room = h('div', { class: 'tk-seats', 'aria-hidden': 'true' });
  const why = h('p', { class: 'tk-why' });
  let touched = false;

  const card = {
    el: h('div', { class: `tk-film is-${place}` },
      h('div', { class: 'tk-pick' }, h('label', { for: id }, place === 'a' ? 'First film' : 'Second film'), select),
      h('p', { class: 'tk-count' }, count, ' ', from), room, price.el, own, why),
    get film() { return data.films.find((f) => f.key === select.value); },
    get took() { return card.film ? card.film.took : took.value * 1e6; },
    get price() { return card.film ? price.value : each.value; },
    get tickets() { return sold(card.took, card.price); },
    get ready() { return !!card.film || [took, each].every((box) => +box.input.value > 0); },
    /** Puts the price back to the year's average, or to what opening weekends cost. */
    reset() {
      touched = false;
      if (card.film) price.set((modeOf() === 'opening' ? openingPrice(card.film, data.prices) : averageIn(data.prices, card.film.year).price).toFixed(2));
    },
    draw() {
      const { film } = card;
      price.el.hidden = !film;
      own.hidden = !!film;
      count.textContent = card.ready ? million(card.tickets) : '?';
      from.textContent = film ? `tickets, from $${million(card.took)}` : 'tickets';
      room.replaceChildren(...(card.ready ? seats(card.tickets) : []));
      if (!film) { why.textContent = 'Use the same currency for both. One crore is 10 million.'; return; }
      const usual = averageIn(data.prices, film.year);
      const late = usual.from < film.year ? ` ${film.year}’s isn’t out until February.` : '';
      if (touched) why.textContent = `Your price. The ${usual.from} average was ${dollars(usual.price)}.`;
      else if (modeOf() !== 'opening') why.textContent = `The ${usual.from} average.${late}`;
      else if (film.counted) why.textContent = `Worked out from an estimate of ${film.counted} million tickets, made from seats sold.`;
      else why.textContent = `The ${usual.from} average plus 30%, which is about what opening weekends cost.`;
    },
  };
  select.addEventListener('change', () => { card.reset(); onchange(); });
  return card;
}

function mountTickets(el) {
  const mode = choice({
    label: 'Start from', options: [['average', 'The year’s average ticket'], ['opening', 'What opening weekends cost']], value: 'average',
    onchange: () => { [a, b].forEach((card) => card.reset()); draw(); },
  });
  const [a, b] = [['a', 'doomsday'], ['b', 'endgame']].map(([place, first]) => filmCard(place, first, () => mode.value, draw));
  const head = h('p', { class: 'tk-says', role: 'status' });
  const level = h('p', { class: 'd-note' });
  const share = h('div');
  const nameOf = (card) => (card.film ? card.film.name : a.film || b.film ? 'Your film' : card === a ? 'Your first film' : 'Your second film');

  function draw() {
    [a, b].forEach((card) => card.draw());
    const [more, less] = a.tickets >= b.tickets ? [a, b] : [b, a];
    const [winner, loser] = [nameOf(more), nameOf(less)];
    // Taken from the rounded figures, so that the difference matches what's on the screen.
    const gap = tenths(more.tickets) - tenths(less.tickets);
    const missing = !a.ready || !b.ready;
    const same = !missing && !!a.film && a.film === b.film;
    const close = !missing && !same && gap / less.tickets < 0.01;
    const stop = missing || same || close;
    const lead = `about ${million(gap)} more, or ${Math.round((gap / less.tickets) * 100)}%`;
    const richer = a.film && b.film && (a.took > b.took ? a : b);

    if (missing) head.textContent = 'Fill in both numbers for your film.';
    else if (same) head.textContent = 'That’s the same film twice. Pick another.';
    else if (close) head.textContent = 'Too close to call. They’re within 1% of each other.';
    else if (richer === less) head.textContent = `${loser} took more money. ${winner} sold more tickets: ${lead}.`;
    else head.textContent = `${winner} sold more tickets: ${lead}.${richer ? ' It took more money too.' : ''}`;
    level.hidden = stop || !less.film;
    if (less.film) level.textContent = `To draw level, the average ticket for ${loser} would have to be ${dollars(levelPrice(less.took, more.took, more.price))}.`;
    share.replaceChildren(...(stop ? [] : [shareRow(`By tickets, ${winner} beat ${loser} by about ${million(gap)}. Compare any two films:`, 'tickets')]));
  }

  [a, b].forEach((card) => card.reset());
  el.querySelector('.d-stage').replaceChildren(h('div', { class: 'tk' }, mode.el, h('div', { class: 'tk-films' }, a.el, b.el)));
  el.querySelector('.d-controls').replaceChildren(h('div', { class: 'tk' }, head, level, share));
  draw();
}

startDemos({ tickets: mountTickets });
