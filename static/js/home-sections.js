/**
 * Homepage sections that do something:
 *   [data-try]   turns a photo into a colour palette, entirely in the page
 *   [data-pick]  picks a tool at random
 * Both work without a network once this file has loaded.
 */
(function () {
  'use strict';

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------- Colours from a photo ---------- */

  var COLOURS = 6;

  function toLinear(v) {
    v /= 255;
    return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  }

  // OKLab: equal distances look equally different, which RGB can't promise.
  function toLab(r, g, b) {
    r = toLinear(r); g = toLinear(g); b = toLinear(b);
    var l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
    var m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
    var s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
    return [
      0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
      1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
      0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s
    ];
  }

  // Black text reads better than white from about this brightness upwards.
  function isLight(r, g, b) {
    return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b) > 0.19;
  }

  function gap(a, b) {
    var x = a[0] - b[0], y = a[1] - b[1], z = a[2] - b[2];
    return x * x + y * y + z * z;
  }

  /** The main colours of an RGBA pixel array, biggest share first. */
  function palette(data, wanted) {
    // Count near-identical pixels together, so the grouping below has far less to do.
    var bins = {};
    var total = 0;
    for (var i = 0; i < data.length; i += 4) {
      if (data[i + 3] < 128) continue;
      var key = (data[i] >> 3) << 10 | (data[i + 1] >> 3) << 5 | data[i + 2] >> 3;
      var bin = bins[key] || (bins[key] = { n: 0, r: 0, g: 0, b: 0 });
      bin.n++; bin.r += data[i]; bin.g += data[i + 1]; bin.b += data[i + 2];
      total++;
    }
    var points = Object.keys(bins).map(function (k) {
      var p = bins[k];
      var lab = toLab(p.r / p.n, p.g / p.n, p.b / p.n);
      // Strong colours are usually small, so they count for more than their area.
      var chroma = Math.sqrt(lab[1] * lab[1] + lab[2] * lab[2]);
      return { lab: lab, n: p.n, w: p.n * (1 + 14 * chroma), r: p.r, g: p.g, b: p.b };
    });
    if (!points.length) return [];

    // Start from the heaviest colour, then keep adding the one furthest from those chosen.
    points.sort(function (a, b) { return b.w - a.w; });
    var centres = [points[0].lab];
    while (centres.length < Math.min(wanted, points.length)) {
      var best = null;
      var bestScore = -1;
      points.forEach(function (p) {
        var near = Math.min.apply(null, centres.map(function (c) { return gap(p.lab, c); }));
        var score = near * Math.sqrt(p.w);
        if (score > bestScore) { bestScore = score; best = p; }
      });
      if (bestScore <= 0) break;
      centres.push(best.lab);
    }

    var groups;
    for (var round = 0; round < 10; round++) {
      groups = centres.map(function () { return { w: 0, l: 0, a: 0, b: 0, items: [] }; });
      points.forEach(function (p) {
        var at = 0;
        var d = Infinity;
        centres.forEach(function (c, i) { var e = gap(p.lab, c); if (e < d) { d = e; at = i; } });
        var g = groups[at];
        g.w += p.w; g.l += p.lab[0] * p.w; g.a += p.lab[1] * p.w; g.b += p.lab[2] * p.w;
        g.items.push(p);
      });
      centres = groups.map(function (g, i) { return g.w ? [g.l / g.w, g.a / g.w, g.b / g.w] : centres[i]; });
    }

    return groups.filter(function (g) { return g.items.length; }).map(function (g) {
      // Show a colour that is really in the photo, not a muddy average of the group.
      var lead = g.items.reduce(function (a, b) { return b.n > a.n ? b : a; });
      var count = g.items.reduce(function (n, p) { return n + p.n; }, 0);
      var hex = '#' + [lead.r, lead.g, lead.b].map(function (v) {
        return Math.round(v / lead.n).toString(16).padStart(2, '0');
      }).join('');
      return { hex: hex, share: count / total, light: isLight(lead.r / lead.n, lead.g / lead.n, lead.b / lead.n) };
    }).sort(function (a, b) { return b.share - a.share; });
  }

  function read(image) {
    var w = image.naturalWidth || image.width;
    var h = image.naturalHeight || image.height;
    var scale = Math.min(1, 180 / Math.max(w, h));
    var canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(w * scale));
    canvas.height = Math.max(1, Math.round(h * scale));
    var ctx = canvas.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
    return ctx.getImageData(0, 0, canvas.width, canvas.height).data;
  }

  function startTry(root) {
    var picture = root.querySelector('[data-try-image]');
    var input = root.querySelector('input[type="file"]');
    var list = root.querySelector('[data-try-colours]');
    var status = root.querySelector('[data-try-status]');
    var text = root.dataset;
    var url = null;

    function show(colours) {
      list.replaceChildren.apply(list, colours.map(function (c) {
        var item = document.createElement('li');
        var button = document.createElement('button');
        button.type = 'button';
        button.className = 'hs-swatch' + (c.light ? ' is-light' : '');
        button.style.setProperty('--c', c.hex);
        button.style.setProperty('--share', Math.max(0.12, c.share).toFixed(3));
        button.dataset.hex = c.hex;
        button.setAttribute('aria-label', text.copy.replace('{hex}', c.hex));
        button.textContent = c.hex;
        item.style.setProperty('--share', Math.max(0.12, c.share).toFixed(3));
        item.appendChild(button);
        return item;
      }));
    }

    function open(file) {
      if (!file) return;
      var next = URL.createObjectURL(file);
      var image = new Image();
      image.onload = function () {
        var began = performance.now();
        var colours = palette(read(image), COLOURS);
        var took = Math.max(1, Math.round(performance.now() - began));
        if (url) URL.revokeObjectURL(url);
        url = next;
        picture.src = next;
        picture.alt = '';
        show(colours);
        status.textContent = text.done.replace('{n}', colours.length).replace('{ms}', took);
      };
      image.onerror = function () {
        URL.revokeObjectURL(next);
        status.textContent = text.error;
      };
      image.src = next;
    }

    input.addEventListener('change', function () { open(input.files[0]); input.value = ''; });

    var depth = 0;
    root.addEventListener('dragenter', function (e) { e.preventDefault(); depth++; root.classList.add('is-over'); });
    root.addEventListener('dragover', function (e) { e.preventDefault(); });
    root.addEventListener('dragleave', function () { if (--depth <= 0) { depth = 0; root.classList.remove('is-over'); } });
    root.addEventListener('drop', function (e) {
      e.preventDefault();
      depth = 0;
      root.classList.remove('is-over');
      open(e.dataTransfer.files[0]);
    });

    list.addEventListener('click', function (e) {
      var button = e.target.closest('[data-hex]');
      if (!button || !navigator.clipboard) return;
      navigator.clipboard.writeText(button.dataset.hex).then(function () {
        status.textContent = text.copied.replace('{hex}', button.dataset.hex);
        button.textContent = '✓';
        setTimeout(function () { button.textContent = button.dataset.hex; }, 1100);
      }, function () { /* the browser refused; the code is still on screen to copy by hand */ });
    });
  }

  /* ---------- Pick a tool ---------- */

  function startPick(root) {
    var track = root.querySelector('[data-pick-track]');
    var button = root.querySelector('[data-pick-button]');
    var say = root.querySelector('[data-pick-say]');
    var link = root.querySelector('[data-pick-open]');
    var items = Array.prototype.slice.call(track.children);
    var count = items.length;
    var last = -1;
    if (count < 2) return;

    // Three copies, so the strip can run on without showing an end.
    for (var copy = 0; copy < 2; copy++) {
      items.forEach(function (item) { track.appendChild(item.cloneNode(true)); });
    }
    var step = function () { return track.children[1].offsetLeft - track.children[0].offsetLeft; };
    var offset = function (i) {
      return track.parentNode.clientWidth / 2 - (track.children[i].offsetLeft + track.children[i].offsetWidth / 2);
    };
    var place = function (i, ms) {
      track.style.transition = ms ? 'transform ' + ms + 'ms cubic-bezier(0.12, 0.75, 0.15, 1)' : 'none';
      track.style.transform = 'translateX(' + offset(i) + 'px)';
    };
    var at = count;
    place(at, 0);
    window.addEventListener('resize', function () { place(at, 0); });

    function tell(i) {
      var data = items[i].dataset;
      Array.prototype.forEach.call(track.children, function (el, k) { el.classList.toggle('is-chosen', k === at); });
      var name = document.createElement('strong');
      name.textContent = data.name;
      say.replaceChildren(name, data.about);
      link.textContent = link.dataset.text.replace('{name}', data.name);
      link.href = data.url;
      if (/^https?:/.test(data.url)) { link.target = '_blank'; link.rel = 'noopener noreferrer'; } else { link.removeAttribute('target'); link.removeAttribute('rel'); }
      link.hidden = false;
      button.querySelector('span').textContent = button.dataset.again;
      button.disabled = false;
    }

    button.addEventListener('click', function () {
      var next;
      do { next = Math.floor(Math.random() * count); } while (next === last);
      last = next;
      button.disabled = true;
      Array.prototype.forEach.call(track.children, function (el) { el.classList.remove('is-chosen'); });
      track.querySelectorAll('img[loading="lazy"]').forEach(function (img) { img.loading = 'eager'; });

      // Back to the first copy, then run forward at least one whole lap.
      at = at % count;
      place(at, 0);
      void track.offsetWidth;
      at = next + count * (next - at < 8 ? 2 : 1);
      if (reduced.matches || !step()) { place(at, 0); tell(next); return; }
      place(at, 1900);
      setTimeout(function () { tell(next); }, 1900);
    });
    button.disabled = false;
  }

  var tryBox = document.querySelector('[data-try]');
  if (tryBox) startTry(tryBox);
  var pickBox = document.querySelector('[data-pick]');
  if (pickBox) startPick(pickBox);

  // For tests.
  window.CFDPalette = palette;
})();
