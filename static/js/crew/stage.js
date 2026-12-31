/**
 * Where the crew can be: the ledges they stand on, and the two layers they are drawn in.
 *
 * Whoever stands on a card is drawn in a layer that scrolls with the page, so that they stay on it. The floor is the
 * bottom of the window (on a phone the top of the bar there, until the film begins and the bar goes), and whoever is on
 * it, or in the air above it, is drawn in a layer that stays still. All positions elsewhere are measured from the top left corner of the window.
 */
import { between, clamp } from './puppet.js';

const CARDS = 'main.home-sections [data-cfd-tool], main .hs-fan a, main .hs-reel';
const PLACES = `#hero .search-trigger, #ladybug-h1-bite-target, ${CARDS}, main .hs-label, main .hs-marquee, main .hs-card, main .hs-post__media, main .hs-coffee`;
const CORNER = 12; // the corners of a card are round

const STYLE = `
.crew-layer { --ink: #1b2036; left: 0; top: 0; width: 100%; overflow: hidden; overflow: clip; pointer-events: none; }
.crew-layer--page { position: absolute; z-index: 28; }
.crew-layer--screen { position: fixed; height: 100%; z-index: 29; }
[data-theme="dark"] .crew-layer { --ink: #8f9cc8; }
.crew-one { position: absolute; left: 0; top: 0; width: 1px; height: 1px; overflow: visible; will-change: transform; opacity: 1; transition: opacity .25s; }
.crew-one.is-out { opacity: 0; }
.crew-one [data-p="all"] { pointer-events: visiblePainted; cursor: grab; -webkit-tap-highlight-color: transparent; }
.crew-one.is-held [data-p="all"] { cursor: grabbing; }
.crew-one text { font: 700 25px/1 ui-monospace, Menlo, Consolas, "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", monospace; text-anchor: middle; }
.crew-bit { position: absolute; left: 0; top: 0; font: 700 15px/1 system-ui, sans-serif; will-change: transform, opacity; }
.crew-bit--dust { width: 9px; height: 9px; border-radius: 50%; background: #c3cbdc; }

/* The film button. It has the corner of the chat: in the bar on a phone, by itself on a wide screen */
.crew-play { position: relative; display: grid; place-content: center; justify-items: center; gap: 2px; flex: none; width: 58px; min-height: 56px; padding: 0; border: 0; border-radius: 20px; background: #ffc83d; color: #1b2036; font: 600 10px/1 system-ui, sans-serif; cursor: pointer; touch-action: manipulation; box-shadow: 0 10px 28px -6px rgba(190, 130, 0, .55); -webkit-tap-highlight-color: transparent; transition: transform .15s ease, background-color .3s ease, color .3s ease; }
.crew-play:active { transform: scale(.94); }
.crew-play:focus-visible { outline: 3px solid #38bdf8; outline-offset: 2px; }
.crew-play > svg { width: 22px; height: 22px; }
.crew-play::after { content: ''; position: absolute; inset: 0; border-radius: inherit; box-shadow: 0 0 0 0 rgba(255, 200, 61, .7); }
.crew-play.is-new::after { animation: crew-ask 1.6s ease-out 4; }
@keyframes crew-ask { to { box-shadow: 0 0 0 16px rgba(255, 200, 61, 0); } }
body > .crew-play { position: fixed; right: 20px; bottom: 20px; z-index: 33; height: 58px; }
.chat-stays body > .crew-play { right: 100px; }
.crew-play .crew-play__line { position: absolute; inset: 0; width: 100%; height: 100%; opacity: 0; }
.crew-show .crew-play { background: #10152a; color: #fff; box-shadow: 0 6px 20px -6px rgba(0, 0, 0, .5); }
.crew-show .crew-play__line { opacity: 1; }

/* The chat waits behind it, except with an answer nobody has read yet */
.crew-out #cfd-mobile-dock [data-chat-open]:not(:has([data-chat-count]:not([hidden]))),
.crew-show #cfd-mobile-dock [data-chat-open] { display: none; }

/* The cinema: the lights go down on the page, the bar goes away, and there is one line for the captions */
.crew-film { position: fixed; left: 0; top: 0; z-index: 31; pointer-events: none; }
.crew-dusk { position: fixed; inset: 0; z-index: 27; pointer-events: none; opacity: 0; background: #eef2f8; transition: opacity .8s ease; }
[data-theme="dark"] .crew-dusk { background: #0c1322; }
.crew-show .crew-dusk { opacity: .66; }
.crew-strip { position: fixed; left: 0; right: 0; z-index: 32; display: grid; place-items: center; height: 38px; margin: 0; padding: 0 14px; background: #080b18; color: #fff; text-align: center; font: 600 15px/1.2 system-ui, sans-serif; pointer-events: none; opacity: 0; visibility: hidden; transition: opacity .4s ease, visibility .4s; }
.crew-show .crew-strip { opacity: 1; visibility: visible; }
.crew-strip span { padding: 0 34px; }
.crew-strip button { position: absolute; right: 4px; top: 50%; width: 44px; height: 44px; margin-top: -22px; display: grid; place-items: center; padding: 0; border: 0; background: none; color: #fff; cursor: pointer; pointer-events: auto; touch-action: manipulation; -webkit-tap-highlight-color: transparent; }
.crew-strip button:focus-visible { outline: 2px solid #38bdf8; outline-offset: -8px; border-radius: 14px; }
.crew-strip svg { width: 20px; height: 20px; }
.crew-more { position: fixed; left: 50%; z-index: 32; display: inline-flex; align-items: center; gap: 6px; max-width: calc(100vw - 24px); margin-top: 10px; padding: 6px 8px 6px 14px; border: 1px solid #d99a2b; border-radius: 999px; background: #14122e; color: #fbeed3; font: 600 13px/1.2 system-ui, sans-serif; box-shadow: 0 10px 24px -8px rgba(0, 0, 0, .55); transform: translateX(-50%); opacity: 0; visibility: hidden; pointer-events: none; transition: opacity .3s ease, visibility .3s; }
.crew-more.is-open { opacity: 1; visibility: visible; pointer-events: auto; }
.crew-more a { color: #ffc857; text-decoration: none; white-space: nowrap; }
.crew-more a:hover { color: #fbeed3; text-decoration: underline; text-underline-offset: 3px; }
.crew-more button { display: grid; place-items: center; width: 26px; height: 26px; padding: 0; border: 0; border-radius: 999px; background: transparent; color: #fbeed3; font: 700 16px/1 system-ui, sans-serif; cursor: pointer; }
.crew-more button:hover { background: rgba(255, 200, 87, .16); }
.crew-more :is(a, button):focus-visible { outline: 2px solid #ffc857; outline-offset: 2px; }
@media (max-width: 639.98px) { .crew-more { font-size: 12px; } .crew-more a { white-space: normal; text-align: center; } }
#cfd-mobile-dock .cfd-mobile-dock__inner { transition: opacity .35s ease, transform .35s ease, visibility .35s; }
.crew-show #cfd-cat-rail-wrap { opacity: 0; visibility: hidden; }
.crew-show #cfd-mobile-dock { max-width: none; }
.crew-show #cfd-mobile-dock .cfd-mobile-dock__inner { opacity: 0; visibility: hidden; transform: translateY(24px); }
@media (max-width: 639.98px) { .crew-strip { height: 34px; font-size: 14px; } }

/* When a film shakes the page, it must not get wider than the window */
.crew-out main { overflow-x: clip; }

/* While they are out, the picture they came from is gone, and so is what turns the pictures over */
#hero .home-hero__bg { transition: opacity 1.3s ease .3s; }
.crew-out #hero .home-hero__bg { opacity: 0; }
.crew-out #hero :is([data-hero-prev], [data-hero-next], [data-hero-indicators]) { visibility: hidden; }`;

export function createStage() {
  const layer = {};
  ['page', 'screen'].forEach((name) => {
    layer[name] = document.createElement('div');
    layer[name].className = `crew-layer crew-layer--${name}`;
    layer[name].setAttribute('aria-hidden', 'true');
    document.body.appendChild(layer[name]);
  });
  if (!document.getElementById('crew-style')) {
    const style = document.createElement('style');
    style.id = 'crew-style';
    style.textContent = STYLE;
    document.head.appendChild(style);
  }

  const header = document.querySelector('header.nav-shell');
  const rail = document.getElementById('cfd-cat-rail-wrap'); // slides out from under the header
  const dock = document.getElementById('cfd-mobile-dock');
  const cookies = document.getElementById('cookie-consent-banner');
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
  const known = new Map();

  const stage = {
    layer,
    now: 0,
    w: 0,
    h: 0,
    sky: 73, // the bottom of the header, or of the bar under it
    scroll: { x: 0, y: 0, dx: 0, dy: 0, still: 100 },
    mouse: { x: 0, y: 0, since: 1e6 }, // ticks since it last moved
    ledges: [], // those in view
    cast: [],
    rogues: [], // active Rogue sprite actors so the SVG crew avoids standing on them
    gone: new Set(), // things that have fallen to pieces in the film: nobody can stand on them
    show: null, // while the film is on: { at: what to look at, cheers: how often there was something to cheer }
    floor: { el: null, box: { left: 0, right: 0, top: 0 }, floor: true },
    ground: 0, // where the floor is on its way to
    bar: null, // the bar at the bottom, where there is one

    /** Once in every tick, before anybody moves. */
    tick() {
      stage.now += 1;
      stage.mouse.since += 1;
      const { scroll } = stage;
      scroll.dx = window.scrollX - scroll.x;
      scroll.dy = window.scrollY - scroll.y;
      scroll.x = window.scrollX;
      scroll.y = window.scrollY;
      scroll.still = scroll.dy || scroll.dx ? 0 : scroll.still + 1;
      if (stage.now % 30 === 1) stage.scan();
      else if (scroll.still === 0 && stage.now % 6 === 0) stage.scan();
      // When the bar goes, they ride down with the floor
      const { box } = stage.floor;
      box.top = Math.abs(stage.ground - box.top) < 0.6 || !box.top ? stage.ground : box.top + (stage.ground - box.top) * 0.13;
    },

    /** A menu or the search lies over the page. The bar is hidden then, but the floor should stay where it is. */
    covered: () => /mobile-menu-open|search-palette-open/.test(document.body.className),

    scan() {
      if (stage.w && stage.covered()) return;
      stage.w = document.documentElement.clientWidth;
      stage.h = window.innerHeight;
      stage.sky = header ? Math.max(0, header.getBoundingClientRect().bottom) : 0;
      // In the film the line with the captions lies over the rail
      if (stage.show) stage.sky += stage.w < 640 ? 34 : 38;
      else if (rail && rail.classList.contains('is-visible')) stage.sky = Math.max(stage.sky, rail.getBoundingClientRect().bottom);
      let ground = stage.h - 3;
      const paper = cookies && cookies.getBoundingClientRect();
      if (paper && paper.height > 10 && paper.top > stage.h * 0.5) ground = Math.min(ground, paper.top + 2);
      const bar = dock && dock.getBoundingClientRect();
      stage.bar = bar && bar.height > 10 ? bar : null;
      if (stage.bar) {
        // A narrow bar in the middle of a wide window is no floor: they walk behind it
        stage.bar.wide = bar.width > stage.w * 0.75;
        ground = Math.min(ground, stage.bar.wide && !stage.show ? bar.top + 2 : bar.bottom + 8);
      }
      stage.ground = ground;
      stage.floor.box.right = stage.w;
      layer.page.style.height = `${Math.floor(document.body.getBoundingClientRect().height)}px`;

      stage.ledges = [];
      document.querySelectorAll(PLACES).forEach((el) => {
        let ledge = known.get(el);
        if (!ledge) known.set(el, (ledge = { el, card: el.matches(CARDS), seen: -1, box: null }));
        if (stage.look(ledge) && stage.inView(ledge)) stage.ledges.push(ledge);
      });
    },

    /** Where a ledge is now, or null if there is nothing left to stand on. */
    look(ledge) {
      if (!ledge.el) return ledge.box;
      if (ledge.seen !== stage.now) {
        ledge.seen = stage.now;
        const box = measure(ledge.el, stage.gone);
        ledge.here = !!box;
        // Whoever was about to use it still finds where it was
        if (box) ledge.box = box;
      }
      return ledge.here ? ledge.box : null;
    },

    /** On the floor, but behind the bar or a button, where nobody would see them. */
    behind(x) {
      if (stage.bar && !stage.bar.wide && !stage.show) return x > stage.bar.left - 16 && x < stage.bar.right + 16;
      return !stage.bar && x > stage.w - 100;
    },

    /** Is there anything under this place? A line of words has holes in it when some of them are gone. */
    holds: (ledge, x) => !!stage.look(ledge) && !(ledge.box.missing || []).some(([l, r]) => x > l && x < r),

    /** There is room to stand on it below the header, and it is above the floor. */
    inView({ box }) {
      return box.top > stage.sky + 62 && box.top < stage.floor.box.top - 34 && box.left > -20 && box.right < stage.w + 20 && box.right - box.left > 110;
    },

    /** The first thing a fall from here would end on. */
    below(x, y) {
      return stage.ledges
        .filter((l) => stage.holds(l, x) && l.box.top > y && x > l.box.left + 6 && x < l.box.right - 6)
        .reduce((best, l) => (l.box.top < best.box.top ? l : best), stage.floor);
    },

    /** The tool card at a point, if there is one. */
    cardAt(x, y) {
      return stage.ledges.concat([...known.values()].filter((l) => l.card)).find((l) => l.card && stage.look(l) && x > l.box.left && x < l.box.right && y > l.box.top && y < l.box.bottom);
    },

    /**
     * A free place of some width, for somebody who can get there from where they are in one jump, or null.
     * where: 'here' for the same ledge, 'away' for another one.
     */
    spot(me, width = 60, where = '') {
      const from = me.ledge ? stage.look(me.ledge) : null;
      const list = stage.ledges.concat(stage.floor).filter((l) => {
        if (where === 'here') return l === me.ledge;
        if (where === 'away' && l === me.ledge) return false;
        if (!stage.look(l)) return false;
        if (!from || l === me.ledge) return true;
        const up = from.top - l.box.top;
        const across = Math.max(0, l.box.left - from.right, from.left - l.box.right);
        return up < me.jumps.up && -up < me.jumps.down && across < 240;
      });
      for (let i = 0; i < 14 && list.length; i++) {
        const ledge = list[Math.floor(Math.random() * list.length)];
        const wide = ledge.box.right - ledge.box.left;
        const edge = CORNER + width / 2;
        if (wide < edge * 2) continue;
        const off = between(edge, wide - edge);
        const x = ledge.box.left + off;
        if (x < 24 || x > stage.w - 24 || (ledge.floor && stage.behind(x))) continue;
        const takenByCrew = stage.cast.some((who) => {
          if (who === me || who.away) return false;
          const at = who.goal || who;
          return at.ledge === ledge && Math.abs(at.off - off) < (width + who.wide) / 2 + 12;
        });
        const takenByRogue = (stage.rogues || []).some((r) => {
          if (ledge.floor && !r.ledge) return Math.abs(r.x - x) < width / 2 + r.halfW + 18;
          return r.ledge === ledge && Math.abs(r.off - off) < width / 2 + r.halfW + 18;
        });
        if (!takenByCrew && !takenByRogue) return { ledge, off };
      }
      return null;
    },

    /** Something small that flies off and fades: a note, a heart, dust. x and y are in the window. */
    bit(x, y, { text = '', colour = '#fff', dx = 0, dy = -34, life = 900, size = 1, turn = 0, late = 0 } = {}) {
      const el = document.createElement('span');
      el.className = `crew-bit${text ? '' : ' crew-bit--dust'}`;
      el.textContent = text;
      if (text) el.style.color = colour;
      layer.page.appendChild(el);
      const px = x + stage.scroll.x - 6;
      const py = y + stage.scroll.y - 6;
      const at = (t, s) => `translate(${px + dx * t}px, ${py + dy * t}px) scale(${s}) rotate(${turn * t}deg)`;
      el.animate(
        [
          { transform: at(0, size * 0.3), opacity: 0 },
          { transform: at(0.25, size), opacity: text ? 1 : 0.75, offset: 0.2 },
          { transform: at(1, size * (text ? 1 : 1.5)), opacity: 0 },
        ],
        { duration: life, delay: late, easing: 'ease-out', fill: 'both' }
      ).onfinish = () => el.remove();
    },

    /** Moves a card for a moment: it dips when somebody lands on it, and shakes when it is pushed. */
    nudge(el, how) {
      if (!el || !el.animate || calm.matches) return;
      if (how === 'dip') el.animate([{ translate: '0 0' }, { translate: '0 4px' }, { translate: '0 -1px' }, { translate: '0 0' }], { duration: 300, easing: 'ease-out' });
      if (how === 'shake') el.animate([{ rotate: '0deg' }, { rotate: '-1.1deg' }, { rotate: '0.8deg' }, { rotate: '-0.4deg' }, { rotate: '0deg' }], { duration: 420, easing: 'ease-out' });
      if (how === 'glow') el.animate([{ outline: '3px solid rgba(110,210,255,0)' }, { outline: '3px solid rgba(110,210,255,.8)' }, { outline: '3px solid rgba(110,210,255,0)' }], { duration: 1500 });
    },

    remove() {
      layer.page.remove();
      layer.screen.remove();
    },
  };
  stage.tick();
  return stage;
}

function measure(el, gone) {
  // Something that is only cracked still holds
  if (!el.isConnected || gone.has(el)) return null;
  const r = el.getBoundingClientRect();
  if (r.width < 40 || r.height < 8) return null;
  if (el.id !== 'ladybug-h1-bite-target') return { left: r.left, right: r.right, top: r.top + 1, bottom: r.bottom };
  // The title: they stand on the letters of its first line
  const words = [...el.querySelectorAll('.ladybug-h1-word')].map((word) => ({ word, r: word.getBoundingClientRect() })).filter((w) => w.r.width);
  if (!words.length) return null;
  const first = words[0].r;
  const line = words.filter((w) => Math.abs(w.r.top - first.top) < 6);
  const missing = line.filter((w) => gone.has(w.word)).map((w) => [w.r.left - 5, w.r.right + 5]);
  if (missing.length === line.length) return null;
  return { left: Math.min(...line.map((w) => w.r.left)) - 4, right: Math.max(...line.map((w) => w.r.right)) + 4, top: first.top + first.height * 0.14, bottom: first.bottom, missing };
}

/** What is fixed to the window is in the layer that stays still, and so is whoever stands on it. */
export const layerOf = (ledge) => (ledge.el && !ledge.fixed ? 'page' : 'screen');

export const inside = (ledge, off) => clamp(off, CORNER, ledge.box.right - ledge.box.left - CORNER);
