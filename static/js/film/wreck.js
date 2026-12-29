/**
 * Breaking the page, and putting it back. Nothing real is broken: a thing that shatters is hidden, and copies of it,
 * each cut to one piece, fall in its place. A hole is a picture that lies on the page. undo() plays all of it backwards.
 *
 * Places are given as they are in the window; pieces and holes then stay where they are on the page when it scrolls.
 */
import { clamp, mix, smooth } from '../crew/puppet.js';

const THINGS = 'main.home-sections [data-cfd-tool], #hero .search-trigger, #ladybug-h1-bite-target .ladybug-h1-word, #hero .cfd-lucky-btn, main .hs-label__open, main .hs-marquee__open, main .hs-fan a, main .hs-reel, main .hs-card, main .hs-post__media, main .hs-coffee';
const rnd = (a, b) => a + Math.random() * (b - a);

/** What one sees through a hole. */
const BEHIND = ['<div>', '<div class="card">', '  <div>', '    <div>', '      <div>', '        <!-- help -->', '      </div>', '  </div>', '.card { z-index: 9999; }', '/* do not touch */', 'if (works) { leave(); }', '<div style="color:red">', '// TODO: fix on Monday', '<div><div><div>', 'margin-top: -1px;', '</div>'];

/** Cuts a rectangle into pieces: every place in it belongs to the nearest of some points. */
function cut(w, h, points) {
  return points.map(([ax, ay], i) => {
    let shape = [[0, 0], [w, 0], [w, h], [0, h]];
    points.forEach(([bx, by], j) => {
      if (i === j) return;
      const nx = bx - ax;
      const ny = by - ay;
      const limit = (bx * bx + by * by - ax * ax - ay * ay) / 2;
      const side = ([x, y]) => x * nx + y * ny - limit;
      const next = [];
      shape.forEach((p, k) => {
        const q = shape[(k + 1) % shape.length];
        const a = side(p);
        const b = side(q);
        if (a <= 0) next.push(p);
        if (a < 0 !== b < 0) next.push([p[0] + ((q[0] - p[0]) * a) / (a - b), p[1] + ((q[1] - p[1]) * a) / (a - b)]);
      });
      shape = next;
    });
    return shape;
  });
}

export function createWreck(stage, world) {
  const broken = [];
  const holes = [];
  let back = -1; // ticks since undo() began

  /** Off the head of somebody in the seats. */
  function bounce(p) {
    const x = p.cx + p.x - stage.scroll.x;
    const y = p.cy + p.y - stage.scroll.y;
    stage.cast.forEach((who) => {
      if (!who.strapped || who.away || who.kind === 'robot') return;
      const r = 26 * who.size;
      const head = who.y - (who.kind === 'dog' ? 58 : 104) * who.size;
      const wide = Math.abs(Math.cos(p.a)) * p.hw + Math.abs(Math.sin(p.a)) * p.hh;
      if (Math.abs(x - who.x) > wide + r * 0.7 || y + p.hh < head - r || y - p.hh > head) return;
      if (!who.bump()) return;
      world.sound.piece('word', p.hw, p.vy, x);
      p.vy *= -0.38;
      p.vx += (x < who.x ? -1 : 1) * rnd(1.4, 3.2);
      p.va += rnd(-0.08, 0.08);
    });
  }

  const wreck = {
    /** What can be broken, and is in view. */
    things() {
      return [...document.querySelectorAll(THINGS)].filter((el) => {
        if (el.style.visibility === 'hidden') return false;
        const r = el.getBoundingClientRect();
        return r.width > 30 && r.height > 18 && r.left > -5 && r.right < stage.w + 5 && r.top > stage.sky + 4 && r.bottom < stage.floor.box.top;
      });
    },

    /** Cracks a thing where it was struck. It stays up until it is let go. */
    crack(el, x, y, whole = false) {
      let item = broken.find((b) => b.el === el);
      if (item) return item;
      const r = el.getBoundingClientRect();
      // Fanned Shorts posters sit inside a rotated <li>; keep their unrotated size and start at the same tilt angle.
      const isPoster = el.matches('.hs-fan a');
      const tilt = isPoster && el.parentElement ? getComputedStyle(el.parentElement).transform : 'none';
      const m = tilt && tilt !== 'none' ? tilt.match(/matrix\(([^)]+)\)/) : null;
      const baseAngle = m ? (() => { const [a, b] = m[1].split(',').map(Number); return Math.atan2(b, a); })() : 0;
      const w = baseAngle ? el.offsetWidth : r.width;
      const h = baseAngle ? el.offsetHeight : r.height;
      const boxLeft = baseAngle ? r.left + r.width / 2 - w / 2 : r.left;
      const boxTop = baseAngle ? r.top + r.height / 2 - h / 2 : r.top;
      const kind = el.classList.contains('ladybug-h1-word') ? 'word' : 'card';
      if (!whole) world.sound.crack(kind, x);
      const hx = clamp(x - boxLeft, 0, w);
      const hy = clamp(y - boxTop, 0, h);
      const word = el.classList.contains('ladybug-h1-word');
      const points = [];
      if (word || whole) points.push([w / 2, h / 2]);
      else {
        const cols = clamp(Math.round(w / 95), 2, 5);
        const rows = h > 90 ? 2 : 1;
        for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) points.push([((i + rnd(0.15, 0.85)) * w) / cols, ((j + rnd(0.15, 0.85)) * h) / rows]);
        // Smaller pieces where it was hit
        for (let i = 0; i < 4; i++) points.push([clamp(hx + rnd(-42, 42), 1, w - 1), clamp(hy + rnd(-30, 30), 1, h - 1)]);
      }
      const look = getComputedStyle(el);
      item = { el, kind, wide: w, whole, was: el.style.visibility, loose: false, floor: 0, roof: 0, pieces: [] };
      cut(w, h, points).forEach((shape) => {
        if (shape.length < 3) return;
        const cx = shape.reduce((sum, p) => sum + p[0], 0) / shape.length;
        const cy = shape.reduce((sum, p) => sum + p[1], 0) / shape.length;
        const box = document.createElement('div');
        // One moves, one has the shadow and one is cut to shape. With the shadow on the one that moves, it would be
        // worked out again in every frame.
        const edge = document.createElement('div');
        const skin = document.createElement('div');
        const copy = el.cloneNode(true);
        [copy, ...copy.querySelectorAll('*')].forEach((node) => {
          [...node.attributes].forEach(({ name }) => /^(id|data-|aria-|tabindex|href)/.test(name) && node.removeAttribute(name));
          if (node.tagName === 'IMG') {
            node.loading = 'eager';
            if (isPoster) Object.assign(node.style, { borderRadius: '0.9rem', display: 'block', width: '100%', height: '100%', objectFit: 'cover' });
          }
        });
        Object.assign(copy.style, { margin: 0, width: '100%', height: '100%', maxWidth: 'none', transition: 'none', visibility: 'visible' });
        if (isPoster) Object.assign(copy.style, { display: 'block', borderRadius: '0.9rem', overflow: 'hidden' });
        Object.assign(box.style, {
          position: 'absolute', left: `${boxLeft + stage.scroll.x}px`, top: `${boxTop + stage.scroll.y}px`, width: `${w}px`, height: `${h}px`,
          font: look.font, color: look.color, letterSpacing: look.letterSpacing, textShadow: look.textShadow, textAlign: look.textAlign,
          transformOrigin: `${cx}px ${cy}px`, willChange: 'transform', whiteSpace: look.whiteSpace,
        });
        edge.style.cssText = skin.style.cssText = 'width:100%;height:100%';
        if (!word && !whole) edge.style.filter = 'drop-shadow(0 0 1px rgba(30,41,70,.75))';
        if (!word && !whole) skin.style.clipPath = `polygon(${shape.map(([a, b]) => `${a.toFixed(1)}px ${b.toFixed(1)}px`).join(',')})`;
        skin.appendChild(copy);
        edge.appendChild(skin);
        box.appendChild(edge);
        const half = (k, c) => Math.max(...shape.map((p) => Math.abs(p[k] - c)));
        // When a poster starts tilted, shift each piece's centroid around the poster center so seams align at rest.
        const dx0 = cx - w / 2;
        const dy0 = cy - h / 2;
        const cos = Math.cos(baseAngle);
        const sin = Math.sin(baseAngle);
        const baseX = baseAngle ? dx0 * cos - dy0 * sin - dx0 : 0;
        const baseY = baseAngle ? dx0 * sin + dy0 * cos - dy0 : 0;
        stage.layer.page.prepend(box);
        item.pieces.push({ box, cx: boxLeft + stage.scroll.x + cx, cy: boxTop + stage.scroll.y + cy, hw: half(0, cx) * 0.92, hh: half(1, cy) * (word ? 0.8 : 0.86), x: baseX, y: baseY, a: baseAngle, baseX, baseY, base: baseAngle, vx: 0, vy: 0, va: 0, px: baseX, py: baseY, pa: baseAngle, gap: whole ? 1 : rnd(0.955, 0.985) });
      });
      el.style.visibility = 'hidden';
      broken.push(item);
      return item;
    },

    /** Lets it fall to pieces. x, y: where the blow came from. */
    shatter(el, x, y, force = 7) {
      let item = broken.find((b) => b.el === el);
      if (item && item.whole) {
        // It came loose in one piece before. Now it breaks, where it lies.
        const [p] = item.pieces;
        p.box.remove();
        broken.splice(broken.indexOf(item), 1);
        el.style.visibility = item.was;
        item = wreck.crack(el, x - p.x, y - p.y);
        item.pieces.forEach((q) => Object.assign(q, { x: p.x, y: p.y, px: p.x, py: p.y }));
      } else item = wreck.crack(el, x, y);
      if (item.loose) return;
      wreck.let(item);
      world.sound.shatter(item.kind, item.wide, force, x);
      item.pieces.forEach((p) => {
        const dx = p.cx + p.x - stage.scroll.x - x;
        const dy = p.cy + p.y - stage.scroll.y - y;
        const d = Math.hypot(dx, dy) + 30;
        p.vx = (dx / d) * force * rnd(0.6, 1.3);
        p.vy = (dy / d) * force * rnd(0.5, 1.1) - rnd(0.5, 3);
        p.va = rnd(-0.11, 0.11);
      });
    },

    /** The thing whose upper edge is at this place. */
    under(x, y) {
      const el = wreck.things().concat(broken.filter((b) => !b.loose).map((b) => b.el)).find((one) => {
        const r = one.getBoundingClientRect();
        return Math.abs(r.top - y) < 9 && x > r.left - 4 && x < r.right + 4;
      });
      const r = el && el.getBoundingClientRect();
      return el ? { el, left: r.left, top: r.top } : null;
    },

    let(item) {
      item.loose = true;
      stage.gone.add(item.el);
      item.floor = stage.floor.box.top + stage.scroll.y;
      item.roof = stage.sky + stage.scroll.y;
    },

    /** Takes it off the page in one piece. */
    loosen(el) {
      const item = wreck.crack(el, 0, 0, true);
      if (!item.loose) wreck.let(item);
      item.pieces.forEach((p) => (p.va = rnd(-0.012, 0.012)));
    },

    /** Where the middle of a loose thing is now. */
    where(el) {
      const item = broken.find((b) => b.el === el);
      const p = item && item.pieces[0];
      return p && { x: p.cx + p.x - stage.scroll.x, y: p.cy + p.y - stage.scroll.y };
    },

    /** Gravity has changed: whatever lies still moves again. */
    wake(push = 0) {
      broken.forEach((item) => item.pieces.forEach((p) => {
        p.still = false;
        p.vx += rnd(-1, 1) * push;
        p.vy += rnd(-1, 1) * push;
        p.va += rnd(-0.02, 0.02) * push;
      }));
    },

    /**
     * Opens a hole. shape: white SVG around 0,0 for a hole of that form; without it, a torn round one.
     * glow: the colour of its edge, for the kind that leads somewhere.
     */
    hole(x, y, r, shape, glow) {
      world.sound.hole(r, x, glow);
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      const id = `film-hole-${holes.length}-${stage.now}`;
      const edge = Array.from({ length: 23 }, (_, i) => {
        const a = ((i + rnd(-0.3, 0.3)) / 23) * Math.PI * 2;
        const far = r * (i % 3 === 1 ? rnd(0.72, 0.82) : rnd(0.86, 1.04));
        return `${(Math.cos(a) * far).toFixed(1)} ${(Math.sin(a) * far).toFixed(1)}`;
      });
      const torn = `M${edge.join('L')}Z`;
      const start = Math.floor(rnd(0, BEHIND.length));
      const rows = Math.ceil((r * 2) / 17) + 1;
      const code = Array.from({ length: rows }, (_, i) => {
        const words = Array.from({ length: Math.ceil(r / 90) }, (_2, k) => BEHIND[(start + i * 3 + k * 5) % BEHIND.length].trim().padEnd(24));
        const text = words.join('').replace(/&/g, '&amp;').replace(/</g, '&lt;');
        return `<text x="${(-r + 8 + (i % 3) * 12).toFixed(0)}" y="${(-r + 16 + i * 17).toFixed(0)}" xml:space="preserve" fill="${['#7dd3fc', '#86efac', '#fda4af', '#c4b5fd'][i % 4]}">${text}</text>`;
      }).join('');
      const cracks = shape ? '' : Array.from({ length: 7 }, () => {
        const a = rnd(0, Math.PI * 2);
        const at = (far, off) => `${(Math.cos(a + off) * r * far).toFixed(1)} ${(Math.sin(a + off) * r * far).toFixed(1)}`;
        return `M${at(0.9, 0)}L${at(1.15, rnd(-0.12, 0.12))}L${at(rnd(1.3, 1.6), rnd(-0.1, 0.1))}`;
      }).join('');
      svg.setAttribute('class', 'film-hole');
      svg.innerHTML = `<defs><mask id="${id}" maskUnits="userSpaceOnUse" x="${-r * 1.2}" y="${-r * 1.2}" width="${r * 2.4}" height="${r * 2.4}">${shape || `<path d="${torn}" fill="#fff"/>`}</mask></defs>
        <path d="${cracks}" fill="none" stroke="#7b87a6" stroke-width="1.6" stroke-linejoin="round"/>
        <g transform="translate(-2 -3)"><rect x="${-r * 1.2}" y="${-r * 1.2}" width="${r * 2.4}" height="${r * 2.4}" fill="#f8fafc" mask="url(#${id})"/></g>
        <g mask="url(#${id})"><rect x="${-r * 1.2}" y="${-r * 1.2}" width="${r * 2.4}" height="${r * 2.4}" fill="#0a0f1f"/><g font-family="ui-monospace, Menlo, monospace" font-size="12.5" opacity="${glow ? 0.35 : 0.9}">${code}</g></g>${glow ? `<path d="${torn}" fill="none" stroke="${glow}" stroke-width="11" stroke-opacity=".28" stroke-linejoin="round"/><path d="${torn}" fill="none" stroke="${glow}" stroke-width="4" stroke-linejoin="round"/>` : ''}`;
      Object.assign(svg.style, { position: 'absolute', left: `${x + stage.scroll.x}px`, top: `${y + stage.scroll.y}px`, width: '1px', height: '1px', overflow: 'visible' });
      stage.layer.page.prepend(svg);
      holes.push({ svg, size: 0.3 });
    },

    tick() {
      if (back >= 0) back += 1;
      holes.forEach((h) => (h.size = back >= 0 ? 1 - smooth(clamp(back / 60, 0, 1)) : h.size + (1 - h.size) * 0.34));
      broken.forEach((item) => {
        if (!item.loose || back >= 0) return;
        item.pieces.forEach((p) => {
          Object.assign(p, { px: p.x, py: p.y, pa: p.a });
          if (p.still) return;
          p.vy += 0.42 * world.pull;
          p.x += p.vx;
          p.y += p.vy;
          p.a += p.va;
          // How far it reaches down depends on how it is turned. On the floor it tips over until it lies flat.
          const reach = Math.abs(Math.sin(p.a)) * p.hw + Math.abs(Math.cos(p.a)) * p.hh;
          const low = item.floor - p.cy - reach;
          const high = item.roof + reach - p.cy;
          if (world.pull <= 0 && p.y < high) {
            p.y = high;
            p.vy *= world.pull ? -0.3 : -0.9;
            p.vx *= world.pull ? 0.72 : 1;
            if (world.pull) p.va = p.va * 0.7 - Math.sin(2 * p.a) * (p.hw > p.hh ? 0.022 : -0.022);
          }
          if (world.pull > 0 && p.vy > 4) bounce(p);
          if (p.y > low) {
            p.y = low;
            world.sound.piece(item.kind, p.hw, p.vy, p.cx + p.x - stage.scroll.x);
            p.vy *= -0.3;
            p.vx *= 0.72;
            const tilt = Math.sin(2 * p.a) * (p.hw > p.hh ? 1 : -1);
            p.va = p.va * 0.7 - tilt * 0.022;
            p.still = world.pull > 0 && Math.abs(p.vy) < 0.8 && Math.abs(p.vx) < 0.2 && Math.abs(p.va) < 0.006 && Math.abs(tilt) < 0.12;
          }
        });
      });
    },

    draw(part) {
      const left = back < 0 ? 1 : 1 - smooth(clamp(back / 80, 0, 1));
      broken.forEach((item) => {
        item.pieces.forEach((p) => {
          const bx = p.baseX || 0;
          const by = p.baseY || 0;
          const base = p.base || 0;
          const x = bx + (mix(p.px, p.x, part) - bx) * left;
          const y = by + (mix(p.py, p.y, part) - by) * left;
          const a = base + (mix(p.pa, p.a, part) - base) * left;
          p.box.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${a.toFixed(3)}rad) scale(${mix(1, p.gap, item.loose ? left : 1).toFixed(3)})`;
        });
      });
      holes.forEach((h) => (h.svg.style.transform = `scale(${h.size.toFixed(3)})`));
    },

    /** Everything back to where it was. It takes 80 ticks. */
    undo() {
      back = 0;
    },

    /** The page as it was, at once. */
    clear() {
      broken.forEach((item) => {
        item.el.style.visibility = item.was;
        stage.gone.delete(item.el);
        item.pieces.forEach((p) => p.box.remove());
      });
      holes.forEach((h) => h.svg.remove());
      broken.length = holes.length = 0;
      back = -1;
    },
  };
  return wreck;
}
