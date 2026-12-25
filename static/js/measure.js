/**
 * Google Analytics and Microsoft Clarity for the tools and games that are sites of their own. One line in the page:
 *
 *   <script src="https://codefrydev.in/js/measure.min.js" data-app="Size Matters" defer></script>
 *
 * It sends page views, and by itself also:
 *   app_used      once, when somebody really touches the page (seconds_to_use)
 *   page_speed    when they leave: lcp_ms, inp_ms, cls_score and load_rating, tap_rating, shift_rating (good, ok, slow)
 *   app_error     something broke (error_message, error_source), three times at most
 * Anything else, from the page:
 *   window.cfdMeasure?.('tool_action', { action_name: 'share' })
 *   <a data-measure="tool_action" data-measure-name="online_game" href="...">
 * The name in data-app becomes the "Content group" in the reports of Google, and a tag called "app" in Clarity. The events
 * are in both, so in Clarity one can watch the recordings in which, say, a match_end happened.
 *
 * Clarity films the page. Whatever may show names, messages or pictures of people needs data-clarity-mask="true".
 *
 * data-hide="join,uid" keeps these parts of the address (?join=...&uid=...) out of everything that is sent.
 * data-load="now" loads Google at once. Without it, it waits for the first touch, or five seconds.
 * Never send what somebody has typed: it may be a name.
 *
 * Nothing is sent from localhost, nor for people who pressed Decline on codefrydev.in or whose browser asks not to be
 * tracked. Your own visits: open any page once with ?cfd_me=1, and they are marked as internal (?cfd_me=0 ends it).
 */
(function () {
  'use strict';
  var ID = 'G-VM01Q3R43D';
  var CLARITY = 'mxr4hxioh4';
  var script = document.currentScript;
  var app = (script && script.dataset.app) || document.title;
  var now = script && script.dataset.load === 'now';
  var hide = ((script && script.dataset.hide) || '').split(',').filter(Boolean);
  var started = Date.now();

  window.dataLayer = window.dataLayer || [];
  window.gtag =
    window.gtag ||
    function () {
      window.dataLayer.push(arguments);
    };
  window.cfdMeasure = function () {};

  function stored(key, value) {
    try {
      if (value === undefined) return localStorage.getItem(key);
      if (value === null) localStorage.removeItem(key);
      else localStorage.setItem(key, value);
    } catch (e) {
      return null;
    }
  }

  var me = /[?&]cfd_me=([01])/.exec(location.search);
  if (me) stored('cfd_me', me[1] === '1' ? '1' : null);
  if (!/(^|\.)codefrydev\.in$/.test(location.hostname)) return;
  if (stored('cookie-consent') === 'declined' || navigator.globalPrivacyControl) return;

  function address() {
    var url = new URL(location.href);
    hide.forEach(function (key) {
      url.searchParams.delete(key);
    });
    return url.href;
  }

  var config = { content_group: app };
  if (hide.length) config.page_location = address();
  if (stored('cfd_me') === '1') config.traffic_type = 'internal';
  window.gtag('js', new Date());
  window.gtag('config', ID, config);

  window.clarity =
    window.clarity ||
    function () {
      (window.clarity.q = window.clarity.q || []).push(arguments);
    };
  window.clarity('set', 'app', app);

  var loaded = false;
  function load() {
    if (loaded) return;
    loaded = true;
    ['https://www.googletagmanager.com/gtag/js?id=' + ID, 'https://www.clarity.ms/tag/' + CLARITY].forEach(function (address) {
      var tag = document.createElement('script');
      tag.async = true;
      tag.src = address;
      document.head.appendChild(tag);
    });
  }

  function send(name, params) {
    window.gtag('event', name, Object.assign({ content_group: app }, hide.length ? { page_location: address() } : {}, params));
    window.clarity('event', name);
  }
  window.cfdMeasure = send;

  var used = false;
  ['pointerdown', 'keydown'].forEach(function (type) {
    window.addEventListener(
      type,
      function (e) {
        if (used || !e.isTrusted) return;
        used = true;
        load();
        send('app_used', { seconds_to_use: Math.round((Date.now() - started) / 1000) });
      },
      { capture: true, passive: true }
    );
  });
  if (now) load();
  else {
    window.addEventListener('scroll', load, { once: true, passive: true });
    setTimeout(load, 5000);
  }

  document.addEventListener(
    'click',
    function (e) {
      var el = e.target.closest && e.target.closest('[data-measure]');
      if (el) send(el.dataset.measure, { action_name: el.dataset.measureName || '' });
    },
    true
  );

  if (window.cfdSpeed) {
    window.cfdSpeed(function (speed) {
      send('page_speed', speed);
    });
  }

  var errors = 0;
  function broke(message, source) {
    // Browser extensions break things too, and tell nobody what
    if (!message || /^Script error/.test(message) || /-extension:/.test(source) || errors >= 3) return;
    errors += 1;
    send('app_error', { error_message: String(message).slice(0, 100), error_source: String(source).split('/').pop().split('?')[0].slice(0, 100) });
  }
  window.addEventListener('error', function (e) {
    if (e.message) broke(e.message, (e.filename || '') + ':' + (e.lineno || 0));
  });
  window.addEventListener('unhandledrejection', function (e) {
    broke((e.reason && e.reason.message) || e.reason, 'promise');
  });
})();
