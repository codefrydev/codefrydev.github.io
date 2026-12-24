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

  /* ---------- Timeline ---------- */
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const behavior = () => (still.matches ? 'auto' : 'smooth');
  const scroller = root.querySelector('[data-pile-scroll]');
  const mapBox = root.querySelector('[data-history-map]');
  const map = mapBox.querySelector('.hy-map');
  const view = map.querySelector('b');
  const arrows = root.querySelector('[data-history-arrows]');
  const slots = [...scroller.querySelectorAll('.hy-years ol li')];
  mapBox.hidden = false;
  arrows.hidden = false;
  scroller.classList.add('has-map');

  /* The months only, without the margin at each end, so the map and the timeline share one scale. */
  const span = () => {
    const left = slots[0].offsetLeft;
    const last = slots[slots.length - 1];
    return { left, width: last.offsetLeft + last.offsetWidth - left };
  };
  function sync() {
    const { left, width } = span();
    const from = Math.max(0, (scroller.scrollLeft - left) / width);
    const to = Math.min(1, (scroller.scrollLeft + scroller.clientWidth - left) / width);
    view.style.left = `${from * 100}%`;
    view.style.width = `${(to - from) * 100}%`;
    const end = scroller.scrollWidth - scroller.clientWidth;
    arrows.querySelector('[data-go="-1"]').disabled = scroller.scrollLeft < 2;
    arrows.querySelector('[data-go="1"]').disabled = scroller.scrollLeft > end - 2;
  }
  let queued = false;
  scroller.addEventListener('scroll', () => {
    hideLabel();
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; sync(); });
  }, { passive: true });
  addEventListener('resize', sync);
  sync();

  arrows.addEventListener('click', (event) => {
    const button = event.target.closest('[data-go]');
    if (!button) return;
    const step = slots[0].offsetWidth;
    const months = Math.max(1, Math.floor(scroller.clientWidth / step) - 1);
    scroller.scrollBy({ left: button.dataset.go * months * step, behavior: behavior() });
  });

  /* Drag the timeline with a mouse. A finger or a trackpad already scrolls it. */
  let drag;
  scroller.addEventListener('pointerdown', (event) => {
    if (event.pointerType !== 'mouse' || event.button !== 0) return;
    drag = { x: event.clientX, from: scroller.scrollLeft, moved: false };
  });
  addEventListener('pointermove', (event) => {
    if (!drag) return;
    const by = event.clientX - drag.x;
    if (!drag.moved && Math.abs(by) < 6) return;
    drag.moved = true;
    scroller.classList.add('is-dragging');
    scroller.scrollLeft = drag.from - by;
  });
  const drop = () => {
    if (!drag) return;
    const { moved } = drag;
    drag = null;
    if (moved) requestAnimationFrame(() => scroller.classList.remove('is-dragging'));
  };
  addEventListener('pointerup', drop);
  addEventListener('pointercancel', drop);
  scroller.addEventListener('dragstart', (event) => event.preventDefault());

  /* The map: press anywhere, or slide the window along. */
  let grip = null;
  function slide(event) {
    const box = map.getBoundingClientRect();
    const { left, width } = span();
    scroller.scrollLeft = left + ((event.clientX - box.left - grip) / box.width) * width;
  }
  map.addEventListener('pointerdown', (event) => {
    const box = view.getBoundingClientRect();
    grip = event.target === view ? event.clientX - box.left : box.width / 2;
    map.setPointerCapture(event.pointerId);
    slide(event);
  });
  map.addEventListener('pointermove', (event) => { if (grip !== null) slide(event); });
  map.addEventListener('lostpointercapture', () => { grip = null; });
  mapBox.addEventListener('click', (event) => {
    const link = event.target.closest('a');
    if (!link) return;
    event.preventDefault();
    const year = scroller.querySelector(link.hash);
    scroller.scrollTo({ left: year.offsetLeft - slots[0].offsetLeft, behavior: behavior() });
  });

  if ('IntersectionObserver' in window) {
    const near = new IntersectionObserver((seen) => {
      for (const { target, isIntersecting } of seen) target.classList.toggle('is-near', isIntersecting);
    });
    scroller.querySelectorAll('.has-scene').forEach((slot) => near.observe(slot));
  }

  /* ---------- Names over the icons ---------- */
  function showLabel(target, title, text) {
    label.textContent = '';
    const strong = document.createElement('strong');
    strong.textContent = title;
    label.append(strong, text);
    label.hidden = false;
    const at = target.getBoundingClientRect();
    const box = pile.getBoundingClientRect();
    const left = at.left - box.left + at.width / 2 - label.offsetWidth / 2;
    label.style.left = `${Math.max(8, Math.min(left, box.width - label.offsetWidth - 8))}px`;
    label.style.top = `${at.top - box.top - label.offsetHeight - 10}px`;
  }
  function hideLabel() { label.hidden = true; }

  scroller.addEventListener('pointerover', (event) => {
    const tile = event.target.closest('[data-n]');
    if (!tile || drag?.moved || event.pointerType === 'touch') return hideLabel();
    const entry = document.getElementById(`n${tile.dataset.n}`);
    const year = entry.closest('.hy-year').querySelector('h2').textContent;
    const day = entry.querySelector('time').textContent;
    showLabel(tile, entry.querySelector('h4').textContent, root.dataset.date.replace('{day}', day).replace('{year}', year));
  });
  scroller.addEventListener('pointerleave', hideLabel);

  let found;
  scroller.addEventListener('click', (event) => {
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
    entry.scrollIntoView({ behavior: behavior(), block: 'center', inline: 'nearest' });
    entry.querySelector('a')?.focus({ preventScroll: true });
    history.replaceState(null, '', `#${entry.id}`);
  });
})();
