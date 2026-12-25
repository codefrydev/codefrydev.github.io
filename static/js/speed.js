/**
 * How fast a page is for the person who is looking at it: the three numbers Google rates pages by.
 * window.cfdSpeed(callback) calls back once, when the page is left or put in the background.
 */
(function () {
  'use strict';
  if (!('PerformanceObserver' in window)) return;

  var lcp = 0;
  var cls = 0;
  var inp = 0;
  // In the background everything is slow, and nobody sees it
  var seen = document.visibilityState === 'visible';

  function watch(type, each, more) {
    try {
      new PerformanceObserver(function (list) {
        list.getEntries().forEach(each);
      }).observe(Object.assign({ type: type, buffered: true }, more));
    } catch (e) {
      /* this browser does not measure it */
    }
  }
  watch('largest-contentful-paint', function (e) {
    lcp = e.startTime;
  });
  watch('layout-shift', function (e) {
    if (!e.hadRecentInput) cls += e.value;
  });
  watch(
    'event',
    function (e) {
      if (e.interactionId) inp = Math.max(inp, e.duration);
    },
    { durationThreshold: 40 }
  );

  // The borders are Google's: https://web.dev/articles/vitals
  function rate(value, good, poor) {
    return value <= good ? 'good' : value <= poor ? 'ok' : 'slow';
  }

  window.cfdSpeed = function (callback) {
    var done = false;
    function tell() {
      if (done || !seen || !lcp) return;
      done = true;
      var result = {
        lcp_ms: Math.round(lcp),
        cls_score: Math.round(cls * 1000),
        load_rating: rate(lcp, 2500, 4000),
        shift_rating: rate(cls, 0.1, 0.25),
      };
      if (inp) {
        result.inp_ms = Math.round(inp);
        result.tap_rating = rate(inp, 200, 500);
      }
      callback(result);
    }
    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState === 'hidden') tell();
    });
    window.addEventListener('pagehide', tell);
  };
})();
