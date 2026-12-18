(function () {
  'use strict';

  var root = document.getElementById('cfd-desert-404');
  if (!root) return;

  var telescope = root.querySelector('[data-desert-telescope]');
  var speechBubble = root.querySelector('[data-desert-speech-bubble]');
  var speechText = root.querySelector('[data-desert-speech-text]');
  var soundBtn = root.querySelector('[data-desert-sound-btn]');
  var soundIconOn = root.querySelector('[data-desert-sound-on]');
  var soundIconOff = root.querySelector('[data-desert-sound-off]');
  var soundLabel = root.querySelector('[data-desert-sound-label]');
  var cactusLeft = root.querySelector('[data-desert-cactus-left]');
  var cactusRight = root.querySelector('[data-desert-cactus-right]');
  var explorer = root.querySelector('[data-desert-explorer]');
  var lifebuoy = root.querySelector('[data-desert-lifebuoy]');
  var askBtn = root.querySelector('[data-desert-ask-btn]');

  var quotes = [
    "I've scanned the entire desert — this URL isn't here!",
    "Looked behind every sand dune, only found 404s.",
    "Try JSON Playground or Chain Reaction right below instead!",
    "Four hundred and four dunes searched, zero pages found.",
    "Maybe a desert wind blew that route away.",
    "Even my spyglass can't spot a page that moved."
  ];

  var quoteIdx = 0;
  var audioOn = false;
  var audioCtx = null;
  var reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function getAudioContext() {
    if (!audioCtx) {
      var Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) audioCtx = new Ctx();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(function () {});
    }
    return audioCtx;
  }

  function playTone(freq, duration) {
    if (!audioOn) return;
    try {
      var ctx = getAudioContext();
      if (!ctx) return;
      var osc = ctx.createOscillator();
      var gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      gain.gain.setValueAtTime(0.1, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + (duration || 0.12));
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + (duration || 0.12));
    } catch (err) {}
  }

  function toggleAudio() {
    audioOn = !audioOn;
    if (soundBtn) soundBtn.setAttribute('aria-pressed', audioOn ? 'true' : 'false');
    if (soundIconOn) soundIconOn.hidden = !audioOn;
    if (soundIconOff) soundIconOff.hidden = audioOn;
    if (soundLabel) soundLabel.textContent = audioOn ? 'Sound On' : 'Sound Off';
    if (audioOn) playTone(523.25, 0.12);
  }

  function showQuote(text, freq) {
    if (speechText) speechText.textContent = '"' + text + '"';
    if (speechBubble && !reducedMotion) {
      speechBubble.classList.remove('desert-pop-in');
      void speechBubble.offsetWidth;
      speechBubble.classList.add('desert-pop-in');
    }
    if (freq) playTone(freq, 0.12);
  }

  function cycleExplorerQuote() {
    quoteIdx = (quoteIdx + 1) % quotes.length;
    showQuote(quotes[quoteIdx], 659.25);
  }

  function wiggleCactus(side) {
    var el = side === 'left' ? cactusLeft : cactusRight;
    if (el && !reducedMotion) {
      el.classList.remove('desert-wiggle');
      void el.offsetWidth;
      el.classList.add('desert-wiggle');
    }
    var msg = side === 'left'
      ? 'Careful! That 4-cactus marks the edge of the sitemap.'
      : 'Ouch! The other 4-cactus says this link is out of bounds.';
    showQuote(msg, 330);
  }

  function aimTelescope(clientX, clientY) {
    if (!telescope || reducedMotion) return;
    var rect = telescope.getBoundingClientRect();
    var dx = clientX - rect.left;
    var dy = clientY - (rect.top + rect.height / 2);
    var angle = Math.atan2(dy, dx) * (180 / Math.PI);
    if (dx < 0) {
      angle = dy > 0 ? 30 : -30;
    } else {
      angle = Math.max(-35, Math.min(35, angle));
    }
    telescope.setAttribute('transform', 'translate(562, 142) rotate(' + angle.toFixed(1) + ')');
  }

  function onMouseMove(e) {
    aimTelescope(e.clientX, e.clientY);
  }

  function onTouchMove(e) {
    if (e.touches && e.touches.length > 0) {
      aimTelescope(e.touches[0].clientX, e.touches[0].clientY);
    }
  }

  function bindActivatable(el, fn) {
    if (!el) return;
    el.addEventListener('click', fn);
    el.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        fn();
      }
    });
  }

  window.addEventListener('mousemove', onMouseMove, { passive: true });
  window.addEventListener('touchmove', onTouchMove, { passive: true });
  if (soundBtn) soundBtn.addEventListener('click', toggleAudio);
  if (askBtn) askBtn.addEventListener('click', cycleExplorerQuote);
  bindActivatable(explorer, cycleExplorerQuote);
  bindActivatable(lifebuoy, cycleExplorerQuote);
  bindActivatable(cactusLeft, function () { wiggleCactus('left'); });
  bindActivatable(cactusRight, function () { wiggleCactus('right'); });

  window.addEventListener('pagehide', function () {
    window.removeEventListener('mousemove', onMouseMove);
    window.removeEventListener('touchmove', onTouchMove);
    if (audioCtx && typeof audioCtx.close === 'function') {
      try { audioCtx.close(); } catch (err) {}
    }
  }, { once: true });
})();
