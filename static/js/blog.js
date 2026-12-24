/**
 * Blog, project and taxonomy pages: theme button, mobile menu, article helpers, list filters.
 */
import { shareRow } from './share.js';
import { tr } from './text.js';

(function () {
  'use strict';

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  /* ---------- Theme button ---------- */
  function initTheme() {
    var btn = $('#blog-theme-toggle');
    if (!btn) return;
    var order = ['light', 'glass', 'dark'];
    var colors = { light: '#f4f6fa', glass: '#e8eef6', dark: '#0b1120' };
    var current = function () { return document.documentElement.getAttribute('data-theme') || 'dark'; };
    var following = function () { return order[(order.indexOf(current()) + 1) % order.length]; };
    var label = function () {
      var text = tr('theme', { theme: tr('theme_' + following()) });
      btn.setAttribute('aria-label', text);
      btn.setAttribute('title', text);
    };
    label();
    btn.addEventListener('click', function () {
      var next = following();
      document.documentElement.setAttribute('data-theme', next);
      try { localStorage.setItem('theme-preference', next); } catch (e) { /* private mode */ }
      var meta = $('meta[name="theme-color"]');
      if (meta) meta.setAttribute('content', colors[next]);
      label();
    });
  }

  /* ---------- Mobile menu ---------- */
  function initNav() {
    var toggle = $('#blog-nav-toggle');
    var menu = $('#b-nav-menu');
    if (!toggle || !menu) return;
    var popover = Object.prototype.hasOwnProperty.call(HTMLElement.prototype, 'popover');
    var wide = window.matchMedia('(min-width: 769px)');
    var expanded = function (open) { toggle.setAttribute('aria-expanded', open ? 'true' : 'false'); };

    function sync() {
      if (wide.matches) {
        if (popover && menu.matches(':popover-open')) menu.hidePopover();
        menu.removeAttribute('popover');
        menu.classList.remove('is-open');
        expanded(false);
      } else if (popover) {
        menu.setAttribute('popover', 'auto');
      }
    }

    if (popover) {
      menu.addEventListener('toggle', function (e) { expanded(e.newState === 'open'); });
    } else {
      toggle.addEventListener('click', function () { expanded(menu.classList.toggle('is-open')); });
      document.addEventListener('click', function (e) {
        if (!wide.matches && menu.classList.contains('is-open') && !menu.contains(e.target) && !toggle.contains(e.target)) {
          menu.classList.remove('is-open');
          expanded(false);
        }
      });
      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && menu.classList.contains('is-open')) {
          menu.classList.remove('is-open');
          expanded(false);
          toggle.focus();
        }
      });
    }
    wide.addEventListener('change', sync);
    sync();
  }

  /* ---------- Article ---------- */
  function initArticle() {
    var article = $('.b-article');
    if (!article) return;
    var prose = $('.b-prose', article);

    $$('h2[id], h3[id]', prose).forEach(function (h) {
      var a = document.createElement('a');
      a.className = 'b-anchor';
      a.href = '#' + h.id;
      a.setAttribute('aria-label', tr('link_to', { heading: h.textContent }));
      a.textContent = '#';
      h.appendChild(a);
    });

    $$('[data-blog-copy-link]').forEach(function (btn) {
      if (!navigator.clipboard) { btn.hidden = true; return; }
      btn.addEventListener('click', function () {
        navigator.clipboard.writeText(window.location.href.split('#')[0]).then(function () {
          var text = $('span', btn);
          var before = text.textContent;
          text.textContent = tr('link_copied');
          setTimeout(function () { text.textContent = before; }, 1800);
        });
      });
    });

    var share = $('.b-share-slot');
    if (share) {
      var row = shareRow($('.b-article__title').textContent.trim(), 'article');
      var title = document.createElement('p');
      title.className = 'b-share__title';
      title.textContent = tr('share_title');
      row.prepend(title);
      share.append(row);
    }

    var toc = $('.b-toc');
    var tocToggle = toc && $('.b-toc__toggle', toc);
    function openToc(open) {
      toc.classList.toggle('is-open', open);
      tocToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    }
    if (tocToggle) {
      tocToggle.addEventListener('click', function () { openToc(!toc.classList.contains('is-open')); });
    }

    var marks = (toc ? $$('nav a', toc) : []).map(function (link) {
      link.addEventListener('click', function () { if (tocToggle) openToc(false); });
      return { link: link, el: document.getElementById(decodeURIComponent(link.hash.slice(1))) };
    }).filter(function (m) { return m.el; });

    var bar = $('#b-reading-progress');
    var ticking = false;
    function update() {
      ticking = false;
      if (bar && prose) {
        var r = prose.getBoundingClientRect();
        var total = Math.max(1, r.height - window.innerHeight * 0.6);
        bar.style.transform = 'scaleX(' + Math.min(1, Math.max(0, -r.top / total)).toFixed(4) + ')';
      }
      var active = null;
      marks.forEach(function (m) { if (m.el.getBoundingClientRect().top <= 130) active = m; });
      marks.forEach(function (m) {
        m.link.classList.toggle('is-active', m === active);
        if (m === active) m.link.setAttribute('aria-current', 'true'); else m.link.removeAttribute('aria-current');
      });
    }
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }, { passive: true });
    update();
  }

  /* ---------- Article list: topic tabs, kind menu, search box ---------- */
  function initList() {
    var list = $('#blog-list');
    if (!list) return;
    var tabs = $$('[data-topic-filter]');
    var cards = $$('[data-topic]', list);
    var input = $('#blog-filter-input');
    var kinds = $('#blog-kind-filter');
    var count = $('#blog-visible-count');
    var empty = $('#blog-empty-state');
    var ad = $('.b-ad', list);
    var topic = 'all';

    function apply() {
      var q = (input ? input.value : '').trim().toLowerCase();
      var shown = 0;
      cards.forEach(function (card) {
        var ok = (topic === 'all' || card.dataset.topic === topic) && (!kinds || kinds.value === 'all' || card.dataset.kind === kinds.value) && (!q || card.textContent.toLowerCase().indexOf(q) !== -1);
        card.hidden = !ok;
        if (ok) shown++;
      });
      if (count) count.textContent = tr('articles', { n: shown });
      if (empty) empty.hidden = shown !== 0;
      if (ad) ad.classList.toggle('is-last', shown < cards.length);
    }

    function choose(key) {
      topic = tabs.some(function (t) { return t.dataset.topicFilter === key; }) ? key : 'all';
      tabs.forEach(function (t) {
        var on = t.dataset.topicFilter === topic;
        t.classList.toggle('is-active', on);
        t.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      apply();
    }

    tabs.forEach(function (t) {
      t.addEventListener('click', function () {
        choose(t.dataset.topicFilter);
        history.replaceState(null, '', topic === 'all' ? location.pathname : '#' + topic);
      });
    });
    if (input) input.addEventListener('input', apply);
    if (kinds) kinds.addEventListener('change', apply);

    function fromHash(scroll) {
      var key = location.hash.slice(1);
      if (!key) return;
      var kind = kinds && key.indexOf('kind-') === 0 ? key.slice(5) : '';
      if (kind) {
        kinds.value = kind;
        if (kinds.selectedIndex === -1) kinds.value = 'all';
      }
      choose(key);
      if (scroll && (kind || topic !== 'all')) $('#all-articles').scrollIntoView();
    }
    window.addEventListener('hashchange', function () { fromHash(true); });
    fromHash(true);
  }

  function init() {
    initTheme();
    initNav();
    initArticle();
    initList();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
