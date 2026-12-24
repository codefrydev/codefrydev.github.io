/* History page: filters, search, order, and the timeline that rolls round and round. */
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
  const scroller = root.querySelector('[data-pile-scroll]');

  /* A copy of the timeline in front of the real one, so the first month can follow the last. */
  const track = scroller.querySelector('.hy-years');
  const copy = track.cloneNode(true);
  copy.setAttribute('aria-hidden', 'true');
  copy.querySelectorAll('[id]').forEach((el) => el.removeAttribute('id'));
  copy.querySelectorAll('a').forEach((el) => { el.tabIndex = -1; });

  const tiles = new Map();
  for (const el of [...track.querySelectorAll('[data-n]'), ...copy.querySelectorAll('[data-n]')]) {
    tiles.set(el.dataset.n, [...(tiles.get(el.dataset.n) || []), el]);
  }

  const count = (n) => root.dataset[n === 1 ? 'countOne' : 'countMany'].replace('{n}', n);
  const plain = (text) => text.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '');

  /* Our first website, at the very beginning. It isn't an entry, but a search can find it. */
  const relic = list.querySelector('.hy-before');
  const relicText = plain(relic.textContent);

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
      tiles.get(el.dataset.n)?.forEach((tile) => tile.classList.toggle('is-off', !on));
      if (on) total += 1;
    }
    for (const group of [...months, ...years]) {
      const n = group.querySelectorAll('li:not([hidden])').length;
      group.hidden = n === 0;
      group.querySelector('[data-count]').textContent = count(n);
    }
    for (const button of typeButtons) button.setAttribute('aria-pressed', String(button.dataset.type === type));
    relic.hidden = Boolean(type) || !words.every((word) => relicText.includes(word));
    none.hidden = total > 0 || !relic.hidden;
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
    if (newestFirst) list.append(relic);      // the years now follow it, which is right the other way round
    say(newestFirst ? order.dataset.newest : order.dataset.oldest);
    order.textContent = newestFirst ? order.dataset.oldest : order.dataset.newest;
  });

  /* The clock on that website ran out on 31 December 2023, and nobody stopped it. This is its own sum, with the slip
     over time zones that comes with it, so the numbers are the same here and there. */
  const clock = relic.querySelector('[data-overdue]');
  const cells = [...clock.querySelectorAll('b')];
  function countOn() {
    const end = new Date(clock.dataset.overdue);
    let left = end - Date.now() + end.getTimezoneOffset() * 6e4;
    [864e5, 36e5, 6e4, 1e3].forEach((unit, i) => {
      cells[i].textContent = String(Math.trunc(left / unit));
      left %= unit;
    });
  }
  countOn();
  setInterval(countOn, 1000);

  /* ---------- Timeline ---------- */
  const SPEED = 40;     // pixels a second
  const REST = 2000;    // how long it waits after someone moves it, in milliseconds
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const behavior = () => (still.matches ? 'auto' : 'smooth');
  const mapBox = root.querySelector('[data-history-map]');
  const map = mapBox.querySelector('.hy-map');
  const views = [...map.querySelectorAll('b')];
  const arrows = root.querySelector('[data-history-arrows]');
  const roll = arrows.querySelector('[data-roll]');
  const slots = [...track.querySelectorAll(':scope ol li')];

  const before = scroller.scrollLeft;
  scroller.prepend(copy);
  scroller.classList.add('has-map', 'is-loop');
  mapBox.hidden = false;
  arrows.hidden = false;

  /* loop: from one copy to the next, which is also where the real first month starts. width: the months
     only, without the space after them, so the map and the timeline share one scale. */
  let loop, width, edge, low;
  let pos = 0;
  function measure() {
    loop = track.getBoundingClientRect().left - copy.getBoundingClientRect().left;
    width = slots.length * slots[0].offsetWidth;
    edge = parseFloat(getComputedStyle(scroller).scrollPaddingLeft) || 0;
    low = Math.max(0, (loop - scroller.clientWidth) / 2);     // the same room to scroll on both sides
  }
  function wrap(x) {
    while (x < low) x += loop;
    while (x >= low + loop) x -= loop;
    return x;
  }
  function moveTo(x) {
    pos = x;
    scroller.scrollLeft = x;
  }
  const settle = () => { if (wrap(pos) !== pos) moveTo(wrap(pos)); };

  /* The window on the map. Over the join it shows at both ends. */
  const starts = () => [(pos - loop) / width, pos / width];
  function sync() {
    starts().forEach((start, i) => {
      const from = Math.max(0, start);
      const to = Math.min(1, start + scroller.clientWidth / width);
      views[i].hidden = to <= from;
      views[i].style.left = `${from * 100}%`;
      views[i].style.width = `${(to - from) * 100}%`;
    });
  }

  let drag;
  let grip = null;
  let touching = false;
  let over = false;       // the mouse is on something to press
  let focused = false;    // so is the keyboard
  let restUntil = 0;
  let queued = false;
  let settling;
  scroller.addEventListener('scroll', () => {
    if (Math.abs(scroller.scrollLeft - pos) > 1.5) {        // moved by someone, not by the train
      pos = scroller.scrollLeft;
      restUntil = performance.now() + REST;
      hideLabel();
      clearTimeout(settling);
      settling = setTimeout(() => { if (!touching && !drag && grip === null) settle(); }, 200);
    }
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; sync(); });
  }, { passive: true });
  scroller.addEventListener('wheel', settle, { passive: true });
  scroller.addEventListener('touchstart', () => { touching = true; }, { passive: true });
  for (const end of ['touchend', 'touchcancel']) {
    scroller.addEventListener(end, () => {
      touching = false;
      restUntil = performance.now() + REST;
    }, { passive: true });
  }
  addEventListener('resize', () => {
    const at = (pos - loop + edge) / width;
    measure();
    moveTo(wrap(at * width + loop - edge));
    sync();
  });
  measure();
  moveTo(loop - edge + before);
  sync();

  /* The train: it stops for a hand on it, and while it is out of sight. */
  let rolling = false;
  let onScreen = true;
  let frame = 0;
  let last = 0;
  let speed = 0;
  function tick(now) {
    const time = Math.min(now - last, 50);
    last = now;
    if (drag || touching || over || focused || grip !== null || now < restUntil) {
      speed = 0;
    } else {
      speed += (SPEED - speed) * (time / 600);
      moveTo(wrap(pos + speed * (time / 1000)));
    }
    frame = requestAnimationFrame(tick);
  }
  function run() {
    cancelAnimationFrame(frame);
    speed = 0;
    last = performance.now();
    if (rolling && onScreen) frame = requestAnimationFrame(tick);
  }
  function setRolling(on) {
    rolling = on;
    roll.classList.toggle('is-rolling', on);
    roll.setAttribute('aria-label', on ? roll.dataset.pause : roll.dataset.play);
    run();
  }
  roll.addEventListener('click', () => {
    restUntil = 0;
    setRolling(!rolling);
  });
  still.addEventListener('change', () => { if (still.matches) setRolling(false); });
  setRolling(!still.matches);

  pile.addEventListener('focusin', (event) => { focused = event.target.matches(':focus-visible'); });
  pile.addEventListener('focusout', () => { focused = false; });

  arrows.addEventListener('click', (event) => {
    const button = event.target.closest('[data-go]');
    if (!button) return;
    const step = slots[0].offsetWidth;
    const months = Math.max(1, Math.floor(scroller.clientWidth / step) - 1);
    settle();
    restUntil = performance.now() + REST;
    scroller.scrollBy({ left: button.dataset.go * months * step, behavior: behavior() });
  });

  /* Drag the timeline with a mouse. A finger or a trackpad already scrolls it. */
  scroller.addEventListener('pointerdown', (event) => {
    if (event.pointerType !== 'mouse' || event.button !== 0) return;
    drag = { x: event.clientX, from: pos, moved: false };
  });
  addEventListener('pointermove', (event) => {
    if (!drag) return;
    const by = event.clientX - drag.x;
    if (!drag.moved && Math.abs(by) < 6) return;
    drag.moved = true;
    scroller.classList.add('is-dragging');
    hideLabel();
    moveTo(wrap(drag.from - by));
  });
  const drop = () => {
    if (!drag) return;
    const { moved } = drag;
    drag = null;
    if (!moved) return;
    restUntil = performance.now() + REST;
    requestAnimationFrame(() => scroller.classList.remove('is-dragging'));
  };
  addEventListener('pointerup', drop);
  addEventListener('pointercancel', drop);
  scroller.addEventListener('dragstart', (event) => event.preventDefault());

  /* The map: press anywhere, or slide the window along. */
  function slide(event) {
    const box = map.getBoundingClientRect();
    const at = ((event.clientX - box.left - grip) / box.width) * width;
    moveTo(loop + Math.max(-edge, Math.min(at, width + edge - scroller.clientWidth)));
  }
  map.addEventListener('pointerdown', (event) => {
    const box = map.getBoundingClientRect();
    const held = views.indexOf(event.target);
    grip = held < 0
      ? (scroller.clientWidth / width) * box.width / 2
      : event.clientX - box.left - starts()[held] * box.width;
    map.setPointerCapture(event.pointerId);
    slide(event);
  });
  map.addEventListener('pointermove', (event) => { if (grip !== null) slide(event); });
  map.addEventListener('lostpointercapture', () => {
    grip = null;
    restUntil = performance.now() + REST;
    settle();
  });
  mapBox.addEventListener('click', (event) => {
    const link = event.target.closest('a');
    if (!link) return;
    event.preventDefault();
    const at = loop - edge + track.querySelector(link.hash).offsetLeft;
    const near = Math.abs(at - loop - pos) < Math.abs(at - pos) && at >= loop ? at - loop : at;     // the shorter way round
    restUntil = performance.now() + REST;
    scroller.scrollTo({ left: near, behavior: behavior() });
  });

  if ('IntersectionObserver' in window) {
    const near = new IntersectionObserver((seen) => {
      for (const { target, isIntersecting } of seen) target.classList.toggle('is-near', isIntersecting);
    });
    scroller.querySelectorAll('.has-scene').forEach((slot) => near.observe(slot));
    near.observe(relic);

    new IntersectionObserver(([{ isIntersecting }]) => {
      onScreen = isIntersecting;
      run();
    }).observe(scroller);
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

  /* Only when the mouse itself moves. An icon that rolls under a resting mouse doesn't stop the train. */
  let mouse = '';
  let named;
  scroller.addEventListener('pointermove', (event) => {
    const at = `${event.clientX} ${event.clientY}`;
    if (event.pointerType === 'touch' || at === mouse) return;
    mouse = at;
    over = Boolean(event.target.closest('a'));
    const tile = event.target.closest('[data-n]');
    if (!tile || drag?.moved) return hideLabel();
    if (tile === named && !label.hidden) return;
    named = tile;
    const entry = document.getElementById(`n${tile.dataset.n}`);
    const year = entry.closest('.hy-year').querySelector('h2').textContent;
    const day = entry.querySelector('time').textContent;
    showLabel(tile, entry.querySelector('h4').textContent, root.dataset.date.replace('{day}', day).replace('{year}', year));
  });
  scroller.addEventListener('pointerleave', () => {
    over = false;
    hideLabel();
  });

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
