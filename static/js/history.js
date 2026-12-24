/* History page: filters, search, order, and the labels on the chart. */
(function () {
  const root = document.querySelector('[data-history]');
  if (!root) return;

  const list = root.querySelector('.hy-list');
  const tools = root.querySelector('[data-history-tools]');
  const typeButtons = [...tools.querySelectorAll('[data-type]')];
  const search = tools.querySelector('input');
  const order = tools.querySelector('.hy-order');
  const none = root.querySelector('[data-history-none]');
  const status = root.querySelector('[data-history-status]');
  const pile = root.querySelector('[data-pile]');
  const label = root.querySelector('[data-pile-label]');
  const tiles = new Map([...pile.querySelectorAll('[data-n]')].map((el) => [el.dataset.n, el]));

  const count = (n) => root.dataset[n === 1 ? 'countOne' : 'countMany'].replace('{n}', n);
  const plain = (text) => text.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '');

  const months = [...list.querySelectorAll('.hy-month')];
  const years = [...list.querySelectorAll('.hy-year')];
  const entries = months.flatMap((month) => {
    const when = `${month.querySelector('h3').textContent} ${month.closest('.hy-year').querySelector('h2').textContent}`;
    return [...month.querySelectorAll('li')].map((el) => ({ el, month, text: plain(`${el.textContent} ${when}`) }));
  });

  let type = '';
  let statusTimer;

  function say(text) {
    clearTimeout(statusTimer);
    statusTimer = setTimeout(() => { status.textContent = text; }, 400);
  }

  function apply() {
    const words = plain(search.value).split(/\s+/).filter(Boolean);
    let total = 0;
    for (const { el, text } of entries) {
      const on = (!type || el.dataset.type === type) && words.every((word) => text.includes(word));
      el.hidden = !on;
      tiles.get(el.dataset.n)?.classList.toggle('is-off', !on);
      if (on) total += 1;
    }
    for (const group of [...months, ...years]) {
      const n = group.querySelectorAll('li:not([hidden])').length;
      group.hidden = n === 0;
      group.querySelector('[data-count]').textContent = count(n);
    }
    for (const button of typeButtons) button.setAttribute('aria-pressed', String(button.dataset.type === type));
    none.hidden = total > 0;
    say(count(total));
  }

  function reset() {
    type = '';
    search.value = '';
    apply();
  }

  tools.hidden = false;
  for (const button of typeButtons) {
    button.addEventListener('click', () => {
      type = button.dataset.type;
      apply();
    });
  }
  search.addEventListener('input', apply);
  none.querySelector('button').addEventListener('click', () => {
    reset();
    search.focus();
  });

  const flip = (parent, selector) => parent.append(...[...parent.querySelectorAll(`:scope > ${selector}`)].reverse());
  let newestFirst = true;
  order.addEventListener('click', () => {
    newestFirst = !newestFirst;
    flip(list, '.hy-year');
    years.forEach((year) => flip(year, '.hy-month'));
    months.forEach((month) => flip(month.querySelector('ol'), 'li'));
    say(newestFirst ? order.dataset.newest : order.dataset.oldest);
    order.textContent = newestFirst ? order.dataset.oldest : order.dataset.newest;
  });

  /* ---------- Chart ---------- */
  function showLabel(target, title, text) {
    label.textContent = '';
    const strong = document.createElement('strong');
    strong.textContent = title;
    label.append(strong, text);
    label.hidden = false;
    const at = target.getBoundingClientRect();
    const box = pile.getBoundingClientRect();
    const left = at.left - box.left + at.width / 2 - label.offsetWidth / 2;
    label.style.left = `${Math.max(0, Math.min(left, box.width - label.offsetWidth))}px`;
    label.style.top = `${at.top - box.top - label.offsetHeight - 10}px`;
  }
  const hideLabel = () => { label.hidden = true; };

  pile.addEventListener('pointerover', (event) => {
    const tile = event.target.closest('[data-n]');
    if (!tile) return hideLabel();
    const entry = document.getElementById(`n${tile.dataset.n}`);
    const year = entry.closest('.hy-year').querySelector('h2').textContent;
    const day = entry.querySelector('time').textContent;
    showLabel(tile, entry.querySelector('h4').textContent, root.dataset.date.replace('{day}', day).replace('{year}', year));
  });
  pile.addEventListener('pointerleave', hideLabel);
  pile.addEventListener('focusin', (event) => {
    const month = event.target.closest('.hy-pile__months a');
    if (!month || !month.matches(':focus-visible')) return hideLabel();
    const [title, text] = month.getAttribute('aria-label').split(': ');
    showLabel(month, title, text);
  });
  pile.addEventListener('focusout', hideLabel);

  let found;
  pile.addEventListener('click', (event) => {
    const link = event.target.closest('a[href^="#"]');
    if (!link || event.metaKey || event.ctrlKey || event.shiftKey) return;
    if (document.querySelector(link.hash)?.hidden) reset();
    const tile = event.target.closest('[data-n]');
    if (!tile) return;

    event.preventDefault();
    const entry = document.getElementById(`n${tile.dataset.n}`);
    if (entry.hidden) reset();
    found?.classList.remove('is-found');
    found = entry;
    entry.classList.add('is-found');
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    entry.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'center' });
    entry.querySelector('a')?.focus({ preventScroll: true });
    history.replaceState(null, '', `#${entry.id}`);
  });
})();
