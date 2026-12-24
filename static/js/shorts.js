/**
 * /shorts/: one poster to a screen, and what comes next depends on what the reader did with the ones before.
 *
 * The screens (.s-slot) never move, and neither do the ads on them. The posters inside can change places:
 * when one comes into view, the model (suggest.js) picks the best of the unread ones, and it takes the next
 * screen while that is still out of sight.
 *
 * What the reader does is kept in the page and in this tab's history, so that going to an article and back
 * changes nothing. It outlives the tab only if they switch on "Remember for next time". Saved shorts are kept,
 * because saving asks for that. Both stay in this browser.
 */
import { shareLink } from './share.js';
import { TUNING, createTaste, paceFrom, readModel, readingScore } from './suggest.js';
import { tr } from './text.js';

const SAVED = 'cfd-shorts-saved';
const TASTE = 'cfd-shorts-taste';
const ZONES = { 'Asia/Kolkata': 'IN', 'Asia/Calcutta': 'IN', 'Asia/Tokyo': 'JP' };

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const store = {
  get(key) { try { return JSON.parse(localStorage.getItem(key)); } catch (e) { return null; } },
  set(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* private mode, or full */ } },
  drop(key) { try { localStorage.removeItem(key); } catch (e) { /* private mode */ } },
};

function run(feed) {
  const page = document.documentElement;
  const body = document.body;
  const slots = $$('.s-slot', feed);
  const end = $('[data-end]', feed);
  const posters = new Map($$('.s-poster', feed).map((p) => [p.dataset.short, p]));
  const written = [...posters.keys()];
  const data = JSON.parse($('#s-data').textContent);
  const inSlot = (k) => $('.s-poster', slots[k]);
  const idAt = (k) => inSlot(k).dataset.short;
  const about = (id) => data.shorts[id]?.about || $(`#${CSS.escape(id)} .s-poster__title`)?.textContent.trim() || '';
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const touch = matchMedia('(pointer: coarse)');

  /* ---------- What we know about the reader ---------- */
  const kept = history.state?.shorts;
  const remembered = store.get(TASTE);
  const here = ZONES[Intl.DateTimeFormat().resolvedOptions().timeZone];
  const extras = new Map(written.map((id, i) => {
    const place = data.shorts[id]?.place || [];
    return [id, { list: 0.07 * Math.exp(-i / 5), place: place.length && here !== undefined ? (place.includes(here) ? 0.04 : -0.1) : 0 }];
  }));
  const taste = data.model && createTaste(readModel(data.model), {
    start: (id) => { const e = extras.get(id); return e ? e.list + e.place : 0; },
    log: kept?.log || remembered?.log || [],
  });
  const times = kept?.times || [];
  const seconds = new Map();
  const sums = new Map(kept?.sums || []);   // why each poster was picked

  let at = -1;              // the screen on show. slots.length means the end
  let reached = -1;         // the furthest one so far
  let since = 0;            // when the poster on show came into view, or 0 if the clock is stopped

  /* ---------- Reading time ---------- */
  const watching = () => at >= 0 && at < slots.length && document.visibilityState === 'visible' && !$('.s-sheet:popover-open');
  function pause() {
    if (!since) return;
    const id = idAt(at);
    seconds.set(id, (seconds.get(id) || 0) + (performance.now() - since) / 1000);
    since = 0;
  }
  const resume = () => { if (!since && watching()) since = performance.now(); };

  /** The reader leaves a poster: turn the time they spent on it into a score. */
  function leave(k) {
    pause();
    const id = idAt(k);
    const spent = seconds.get(id) || 0;
    if (!taste || spent < 0.8) return;   // only passing by
    const words = Number(inSlot(k).dataset.words);
    if (!taste.seen(id)) times.push({ seconds: spent, words });
    taste.record(id, 'read', readingScore(spent, words, paceFrom(times)));
    window.cfdTrack?.('short_view', { item_id: id, seconds: Math.round(spent), position: k + 1, picked: sums.has(id) });
    keep();
  }

  function did(id, what) {
    taste?.record(id, what);
    keep();
  }

  function keep() {
    if (!taste) return;
    const log = taste.log();
    history.replaceState({ ...history.state, shorts: { log, times: times.slice(-9), order: slots.map((_, k) => idAt(k)), reached, sums: [...sums] } }, '');
    if (store.get(TASTE)?.on) store.set(TASTE, { on: true, log: log.slice(-150) });
  }

  /* ---------- What comes next ---------- */
  function put(k, id) {
    const to = slots[k];
    const poster = posters.get(id);
    const from = poster?.closest('.s-slot');
    if (!from || from === to) return;
    const other = inSlot(k);
    to.append(poster);
    from.append(other);
    [to.style.cssText, from.style.cssText] = [from.style.cssText, to.style.cssText];
    [to.dataset.tone, from.dataset.tone] = [from.dataset.tone, to.dataset.tone];
    label(k);
    label(slots.indexOf(from));
  }

  function next(k) {
    if (!taste || k >= slots.length) return;
    const waiting = slots.slice(k).map((_, i) => idAt(k + i));
    const fresh = waiting.filter((id) => !taste.seen(id));
    const best = taste.choose(fresh.length ? fresh : waiting, slots.slice(0, k).map((_, i) => idAt(i)));
    if (!best) return;
    best.parts = best.parts.sort((a, b) => Math.abs(b.adds) - Math.abs(a.adds)).slice(0, 8);
    sums.set(best.id, best);
    put(k, best.id);
    explain(k, best);
    const picture = $('img', inSlot(k));
    if (picture) picture.loading = 'eager';
  }

  /** The line above the title: the topic, and why this one came up, if there is a reason worth giving. */
  function explain(k, sum) {
    const line = $('[data-topic]', inSlot(k));
    const topic = line.dataset.topic || line.textContent.trim();
    line.dataset.topic = topic;
    const cause = sum.parts.filter((p) => p.adds > 0.03 && about(p.id)).sort((a, b) => b.adds - a.adds)[0];
    const lately = slots.slice(Math.max(0, k - 2), k).map((_, i) => $('[data-topic]', inSlot(Math.max(0, k - 2) + i)).dataset.topic || $('[data-topic]', inSlot(Math.max(0, k - 2) + i)).textContent.trim());
    const why = cause ? tr(`shorts_because_${cause.did}`, { about: about(cause.id) }) : k > 1 && !lately.includes(topic) ? tr('shorts_change') : tr('shorts_why');
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 's-why';
    button.setAttribute('popovertarget', 's-why');
    button.append(cause || why === tr('shorts_change') ? `${topic}, ` : `${topic}. `, Object.assign(document.createElement('span'), { textContent: why }));
    line.replaceChildren(button);
  }

  /** "Why this one?": the sums behind the poster on show, in points out of 100. The rows add up to the total. */
  function showSums() {
    const rows = $('[data-sums]');
    const sum = sums.get(idAt(Math.min(at, slots.length - 1)));
    if (!rows || !sum) return;
    const extra = extras.get(sum.id);
    const points = (v) => Math.round(v * 100);
    const parts = sum.parts.filter((p) => about(p.id) && Math.abs(points(p.adds)) >= 1).sort((a, b) => Math.abs(b.adds) - Math.abs(a.adds));
    const lines = [[tr('shorts_sum_start'), sum.start - extra.list - extra.place]];
    if (points(extra.list)) lines.push([tr('shorts_sum_list'), extra.list]);
    if (points(extra.place)) lines.push([tr(extra.place > 0 ? 'shorts_sum_here' : 'shorts_sum_away'), extra.place]);
    parts.slice(0, 5).forEach((p) => {
      // Something they liked can still count against this one, if they liked it less than the rest had led us to expect.
      const what = p.did === 'read' && p.score < TUNING.start ? 'skipped' : p.did;
      const surprise = what === 'skipped' ? p.adds > 0 && 'more' : p.adds < 0 && 'less';
      lines.push([tr(`shorts_sum_${surprise || what}`, { about: about(p.id) }), p.adds]);
    });
    if (points(sum.same)) lines.push([tr('shorts_sum_same'), -sum.same]);
    const total = points(sum.total);
    const rest = total - lines.reduce((s, [, v]) => s + points(v), 0);
    if (rest) lines.push([tr('shorts_sum_luck'), rest / 100]);
    rows.replaceChildren(...[...lines, [tr('shorts_sum_total'), sum.total]].map(([name, v], i, all) => {
      const row = document.createElement('tr');
      const head = Object.assign(document.createElement('th'), { scope: 'row', textContent: name });
      const n = points(v);
      const cell = Object.assign(document.createElement('td'), { textContent: i === 0 || i === all.length - 1 ? String(n) : `${n < 0 ? '−' : '+'}${Math.abs(n)}` });
      row.append(head, cell);
      return row;
    }));
  }

  /** Three articles for the end, the likeliest first and not all of a kind. Until we know anything, the usual three stay. */
  function readNext() {
    const list = $('[data-next]');
    if (!taste || !list || !taste.log().length) return;
    const rows = new Map($$('[data-article]', list).map((li) => [`/${li.dataset.article}`, li]));
    const opened = new Set(taste.log().filter((o) => o.did === 'opened').map((o) => posters.get(o.id)?.querySelector('[data-open]')?.pathname.split('/').filter(Boolean).pop()));
    const left = [...rows.keys()].filter((id) => !opened.has(id.slice(1)));
    const chosen = [];
    while (chosen.length < 3 && left.length) {
      const { id } = taste.choose(left, chosen);
      chosen.push(id);
      left.splice(left.indexOf(id), 1);
    }
    rows.forEach((li, id) => { li.hidden = !chosen.includes(id); });
    list.prepend(...chosen.map((id) => rows.get(id)));
  }

  /* ---------- Moving through ---------- */
  function arrive(k) {
    if (k === at) return;
    if (at >= 0 && at < slots.length) leave(at);
    at = k;
    const last = k >= slots.length;
    const from = last ? end : slots[k];
    ['--g', '--sky', '--a'].forEach((name) => body.style.setProperty(name, getComputedStyle(from).getPropertyValue(name)));
    body.dataset.tone = last ? 'dark' : slots[k].dataset.tone;
    body.dataset.at = last ? 'end' : String(k + 1);
    $('meta[name="theme-color"]')?.setAttribute('content', getComputedStyle(from).getPropertyValue('--sky').trim());
    count.textContent = String(Math.min(k + 1, slots.length));
    ticks.forEach((t, i) => (i === k ? t.setAttribute('aria-current', 'true') : t.removeAttribute('aria-current')));
    if (up) up.disabled = k === 0;
    settle();
    if (last) readNext();
    else {
      resume();
      if (k > reached) {
        reached = k;
        next(k + 1);
      }
    }
  }

  function go(k) {
    const target = k >= slots.length ? end : slots[Math.max(0, k)];
    target.scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth', block: 'start' });
  }

  /** One poster to a swipe, but only if every poster fits its screen: nobody should have to fight the page to read on. */
  let fits = false;
  function settle() {
    fits = slots.every((s) => s.offsetHeight <= innerHeight + 1);
    page.classList.toggle('s-snap', fits && touch.matches && at < slots.length);
    page.classList.toggle('s-near', fits && touch.matches && at >= slots.length);
  }

  /**
   * A mouse wheel needs something else. The browser's own snapping pulls each notch of it straight back, so here
   * the page scrolls freely, and when it comes to rest between two posters it carries on the way it was going.
   */
  let rested = scrollY;
  let wheeled = 0;
  function glide() {
    const y = scrollY;
    const moved = y - rested;
    const tops = [...slots, end].map((s) => s.offsetTop);
    const onPoster = tops.some((t) => Math.abs(t - y) < 3);
    if (touch.matches || calm.matches || !fits || onPoster || y < 3 || y > tops[tops.length - 1]) { rested = y; return; }
    const wheel = performance.now() - wheeled < 1500 && Math.abs(moved) > 30;
    const ahead = moved > 0 ? tops.find((t) => t > y) : [...tops].reverse().find((t) => t < y);
    const near = tops.reduce((a, b) => (Math.abs(b - y) < Math.abs(a - y) ? b : a));
    const to = wheel ? ahead ?? 0 : near;
    rested = to;
    scrollTo({ top: to, behavior: 'smooth' });
  }
  addEventListener('wheel', () => { wheeled = performance.now(); }, { passive: true });
  if ('onscrollend' in window) addEventListener('scrollend', glide);
  else {
    let timer = 0;
    addEventListener('scroll', () => { clearTimeout(timer); timer = setTimeout(glide, 160); }, { passive: true });
  }

  /* ---------- The rail on wide screens ---------- */
  const rail = $('[data-rail]');
  const up = $('[data-up]', rail);
  const count = $('.s-count b');
  const ticks = slots.map((_, k) => {
    const li = document.createElement('li');
    const tick = document.createElement('button');
    tick.type = 'button';
    tick.addEventListener('click', () => go(k));
    li.append(tick);
    $('.s-ticks', rail).append(li);
    return tick;
  });
  const label = (k) => {
    const title = $('.s-poster__title', inSlot(k)).textContent.replace(/\s+/g, ' ').trim();
    ticks[k].title = title;
    ticks[k].setAttribute('aria-label', title);
  };
  slots.forEach((_, k) => label(k));
  rail.hidden = false;
  $('.s-count').hidden = false;
  up.addEventListener('click', () => go(at - 1));
  $('[data-down]', rail).addEventListener('click', () => go(at + 1));
  document.addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || !['ArrowDown', 'ArrowUp'].includes(e.key)) return;
    if ($(':popover-open') || e.target.closest?.('input, textarea, select, dialog, [role="dialog"]')) return;
    const down = e.key === 'ArrowDown';
    if (at >= slots.length && (down || scrollY > end.offsetTop + 8)) return;   // the end scrolls like any page
    e.preventDefault();
    go(at + (down ? 1 : -1));
  });

  /* ---------- Saving and sharing ---------- */
  const toast = Object.assign(document.createElement('p'), { className: 's-toast' });
  toast.setAttribute('role', 'status');
  body.append(toast);
  let fading = 0;
  function say(text) {
    toast.textContent = text;
    toast.classList.add('is-on');
    clearTimeout(fading);
    fading = setTimeout(() => toast.classList.remove('is-on'), 1900);
  }

  const colour = (v) => (/^#[0-9a-f]{6}$/i.test(v) ? v : '#151b3d');
  let saved = store.get(SAVED) || [];
  function showSaved() {
    const n = $('.s-saved-btn__n');
    n.textContent = String(saved.length);
    n.hidden = !saved.length;
    posters.forEach((p, id) => $('[data-save]', p).setAttribute('aria-pressed', String(saved.some((s) => s.id === id))));
    $('[data-saved-none]').hidden = saved.length > 0;
    const list = $('[data-saved-list]');
    list.hidden = !saved.length;
    list.replaceChildren(...saved.map((s) => {
      const li = document.createElement('li');
      const a = Object.assign(document.createElement('a'), { href: `/shorts/${encodeURIComponent(s.id)}/`, textContent: s.title });
      a.dataset.tone = s.tone === 'light' ? 'light' : 'dark';
      const x = Object.assign(document.createElement('button'), { type: 'button', textContent: '×' });
      x.setAttribute('aria-label', tr('shorts_remove', { title: s.title }));
      x.addEventListener('click', () => { toggle(s.id); ($('button', list) || $('.s-sheet__close', $('#s-saved'))).focus(); });
      li.style.setProperty('--g', colour(s.g));
      li.style.setProperty('--a', colour(s.a));
      li.append(a, x);
      return li;
    }));
  }
  function toggle(id) {
    const had = saved.some((s) => s.id === id);
    if (had) saved = saved.filter((s) => s.id !== id);
    else {
      const slot = posters.get(id).closest('.s-slot');
      saved = [{ id, title: $('.s-poster__title', slot).textContent.replace(/\s+/g, ' ').trim(), tone: slot.dataset.tone, g: slot.style.getPropertyValue('--g').trim(), a: slot.style.getPropertyValue('--a').trim() }, ...saved].slice(0, 200);
      did(id, 'saved');
      window.cfdTrack?.('short_save', { item_id: id });
    }
    store.set(SAVED, saved);
    showSaved();
    say(tr(had ? 'shorts_unsaved' : 'shorts_saved'));
  }

  posters.forEach((poster, id) => {
    const save = $('[data-save]', poster);
    save.hidden = false;
    save.addEventListener('click', () => toggle(id));
    const share = $('[data-share]', poster);
    share.hidden = !(navigator.share || navigator.clipboard);
    share.addEventListener('click', async () => {
      const how = await shareLink(share.dataset.title, share.dataset.url, 'short');
      if (how) did(id, 'shared');
      if (how === 'copy') say(tr('link_copied'));
    });
    $$('[data-open]', poster).forEach((a) => a.addEventListener('click', () => { pause(); did(id, 'opened'); }));
    $('[data-points]', poster)?.addEventListener('toggle', (e) => { if (e.newState === 'open') did(id, 'points'); });
  });

  /* ---------- Sheets ---------- */
  $$('.s-sheet').forEach((sheet) => sheet.addEventListener('beforetoggle', (e) => { if (e.newState === 'open') pause(); }));
  $$('.s-sheet').forEach((sheet) => sheet.addEventListener('toggle', (e) => { if (e.newState === 'closed') resume(); }));
  $('#s-why')?.addEventListener('beforetoggle', (e) => { if (e.newState === 'open') showSums(); });

  const remember = $('[data-remember]');
  remember.setAttribute('aria-checked', String(!!remembered?.on));
  remember.addEventListener('click', () => {
    const on = remember.getAttribute('aria-checked') !== 'true';
    remember.setAttribute('aria-checked', String(on));
    if (on) store.set(TASTE, { on: true, log: taste ? taste.log().slice(-150) : [] });
    else store.drop(TASTE);
    say(tr(on ? 'shorts_will_remember' : 'shorts_wont_remember'));
  });
  $('[data-forget]').addEventListener('click', () => {
    $('#s-why').hidePopover();
    taste?.forget();
    times.length = 0;
    seconds.clear();
    sums.clear();
    posters.forEach((p) => { const line = $('[data-topic]', p); if (line.dataset.topic) line.textContent = line.dataset.topic; });
    if (at < slots.length) $('.s-go', inSlot(at)).focus({ preventScroll: true });
    if (store.get(TASTE)?.on) store.set(TASTE, { on: true, log: [] });
    keep();
    if (at + 1 < slots.length) next(at + 1);
    say(tr('shorts_forgotten'));
  });

  /* ---------- Go ---------- */
  const alone = body.dataset.single === 'true';
  if (kept?.order && kept.order.length === slots.length && kept.order.every((id) => posters.has(id))) {
    kept.order.forEach((id, k) => put(k, id));   // back from an article, or a reload: everything where it was
    kept.order.forEach((id, k) => { if (sums.has(id)) explain(k, sums.get(id)); });
    reached = kept.reached;
  } else if (!alone && taste?.seen(idAt(0))) next(0);   // a reader we remember starts with something new

  showSaved();
  const onScreen = new IntersectionObserver((seen) => {
    const now = seen.find((e) => e.isIntersecting);
    if (now) arrive(now.target === end ? slots.length : slots.indexOf(now.target));
  }, { rootMargin: '-50% 0px -50% 0px' });
  [...slots, end].forEach((s) => onScreen.observe(s));

  document.addEventListener('visibilitychange', () => (document.visibilityState === 'visible' ? resume() : pause()));
  addEventListener('pagehide', () => { if (at >= 0 && at < slots.length) leave(at); });
  addEventListener('pageshow', (e) => { if (e.persisted) resume(); });
  addEventListener('resize', settle);
}

const feed = $('[data-feed]');
if (feed) run(feed);
