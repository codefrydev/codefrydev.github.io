/** Things in the films that are not alive: a lever, key caps, a dialog box, a boxing ring and the bars that show a fight. */
import { clamp, mix, ramp, TAU, toward } from '../crew/puppet.js';

export const FONT = 'ui-rounded, "SF Pro Rounded", system-ui, -apple-system, "Segoe UI", sans-serif';

export function box(g, x, y, w, h, r, fill, stroke, width = 2) {
  g.beginPath();
  g.roundRect(x, y, w, h, r);
  if (fill) {
    g.fillStyle = fill;
    g.fill();
  }
  if (stroke) {
    g.strokeStyle = stroke;
    g.lineWidth = width;
    g.stroke();
  }
}

export function text(g, words, x, y, font, colour, edge, wide, align = 'center') {
  g.font = font;
  g.textAlign = align;
  g.textBaseline = 'middle';
  if (edge) {
    g.lineJoin = 'round';
    g.strokeStyle = edge;
    g.lineWidth = wide;
    g.strokeText(words, x, y);
  }
  g.fillStyle = colour;
  g.fillText(words, x, y);
}

export function arrow(g, x, y, night) {
  g.save();
  g.translate(x, y);
  g.beginPath();
  [[0, 0], [0, 17], [4.4, 13], [7.4, 19.6], [10.4, 18.2], [7.4, 12], [13, 11.6]].forEach(([a, b], i) => (i ? g.lineTo(a, b) : g.moveTo(a, b)));
  g.closePath();
  g.fillStyle = night ? '#ffffff' : '#111827';
  g.strokeStyle = night ? '#111827' : '#ffffff';
  g.lineWidth = 1.6;
  g.fill();
  g.stroke();
  g.restore();
}

/** Behind the figures. */
export function drawBehind(g, film, night) {
  const { stage, scale: S, crew } = film;
  const floor = film.world.floor();
  if (film.ring) {
    film.ring.t = Math.min(1, film.ring.t + 0.03);
    const l = crew.wings[0] - 8;
    const r = crew.wings[1] + 8;
    const up = ramp(film.ring.t, 0, 1);
    [['#e2474b', 74], ['#ffffff', 52], ['#3c7be0', 30]].forEach(([colour, high]) => {
      const y = floor - high * S * up;
      [[night ? '#0f172a' : '#46506b', 5], [colour, 3]].forEach(([c, w]) => {
        g.strokeStyle = c;
        g.lineWidth = w;
        g.beginPath();
        g.moveTo(l, y);
        g.quadraticCurveTo((l + r) / 2, y + 5, r, y);
        g.stroke();
      });
    });
    [l, r].forEach((x) => box(g, x - 4, floor - 84 * S * up, 8, 84 * S * up, 3, '#39415a', night ? '#8f9cc8' : '#1b2036', 1.5));
  }
  if (film.lever) {
    const { lever } = film;
    lever.a = toward(lever.a, lever.goal * 0.8, 0.14);
    const x = lever.x;
    const wild = lever.broken ? Math.sin(film.world.now * 0.05) * 0.5 : 0;
    g.save();
    g.translate(x, floor);
    g.scale(S, S);
    g.save();
    g.translate(0, -14);
    g.rotate((lever.broken ? 1.5 : -lever.a) + wild);
    g.lineCap = 'round';
    [[night ? '#8f9cc8' : '#1b2036', 8], ['#c3cbdc', 4.5]].forEach(([c, w]) => {
      g.strokeStyle = c;
      g.lineWidth = w;
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(0, lever.broken ? -14 : -32);
      g.stroke();
    });
    if (!lever.broken) {
      g.fillStyle = '#e2474b';
      g.strokeStyle = night ? '#8f9cc8' : '#1b2036';
      g.lineWidth = 2;
      g.beginPath();
      g.arc(0, -35, 7, 0, TAU);
      g.fill();
      g.stroke();
    }
    g.restore();
    box(g, -31, -18, 62, 18, 5, '#ffc83d', night ? '#8f9cc8' : '#1b2036');
    text(g, lever.text, 0, -8.5, `800 10px ${FONT}`, '#1b2036');
    g.restore();
  }
}

/** In front of them. */
export function drawBefore(g, film, night) {
  const { stage, crew, world, scale: S } = film;
  const middle = (crew.wings[0] + crew.wings[1]) / 2;
  const high = mix(stage.sky, world.floor(), 0.4);

  if (film.box) {
    const { x, y, w, h } = film.box;
    g.fillStyle = 'rgba(47,139,255,.16)';
    g.strokeStyle = '#2f8bff';
    g.lineWidth = 1.6;
    g.setLineDash([6, 4]);
    g.fillRect(x, y, w, h);
    g.strokeRect(x, y, w, h);
    g.setLineDash([]);
  }

  if (film.keys) {
    const t = world.now - film.keys.t;
    const s = ramp(t, -2, 6) * (crew.small ? 0.8 : 1.1);
    const down = t > 10 && t < 22 ? 5 : 0;
    const caps = film.keys.text.split(' + ');
    const widths = caps.map((c) => 34 + c.length * 13);
    let x = -(widths.reduce((a, b) => a + b, 0) + (caps.length - 1) * 14) / 2;
    g.save();
    g.translate(middle, high);
    g.scale(s, s);
    caps.forEach((cap, i) => {
      box(g, x, -26, widths[i], 58, 11, night ? '#0b1020' : '#aab4ca', '#1b2036', 2);
      box(g, x, -30 + down, widths[i], 52, 11, '#ffffff', '#1b2036', 2);
      text(g, cap, x + widths[i] / 2, -4 + down, `800 22px ${FONT}`, '#1b2036');
      x += widths[i] + 14;
    });
    g.restore();
  }

  if (film.dialog) {
    const { dialog } = film;
    const w = Math.min(320, crew.wings[1] - crew.wings[0] + 60);
    const x = clamp(middle - w / 2, 10, stage.w - w - 10);
    const y = high - 70;
    g.save();
    g.shadowColor = 'rgba(0,0,0,.35)';
    g.shadowBlur = 24;
    g.shadowOffsetY = 8;
    box(g, x, y, w, 132, 14, '#ffffff');
    g.restore();
    box(g, x, y, w, 132, 14, null, '#1b2036', 2);
    text(g, dialog.text, x + w / 2, y + 40, `700 18px ${FONT}`, '#1b2036');
    const b = (w - 48) / 2;
    const over = dialog.at > 0.9;
    box(g, x + 16, y + 76, b, 38, 9, dialog.cancelled ? '#cfe3ff' : '#eef1f7', '#c3cbdc', 1.5);
    text(g, dialog.no, x + 16 + b / 2, y + 95, `700 15px ${FONT}`, '#1b2036');
    box(g, x + 32 + b, y + 76, b, 38, 9, over ? '#b91c1c' : '#e2474b');
    text(g, dialog.yes, x + 32 + b * 1.5, y + 95, `700 15px ${FONT}`, '#ffffff');
    arrow(g, mix(x + 16 + b / 2, x + 32 + b * 1.5, dialog.at), y + 98 - Math.sin(dialog.at * Math.PI) * 26, false);
  }

  if (film.hud) {
    const wide = Math.min(260, (crew.small ? stage.w : crew.wings[1] - crew.wings[0]) / 2 - 24);
    const y = stage.sky + 12;
    [[film.hud.left, -1], [film.hud.right, 1]].forEach(([one, side]) => {
      one.shown = toward(one.shown === undefined ? 100 : one.shown, one.life, 0.5);
      const c = crew.small ? stage.w / 2 : middle;
      const x = side < 0 ? c - 14 - wide : c + 14;
      box(g, x, y, wide, 13, 6, 'rgba(10,14,30,.75)', '#ffffff', 2);
      const w = Math.max(0, ((wide - 4) * one.shown) / 100);
      if (w > 3) box(g, side < 0 ? x + 2 + (wide - 4 - w) : x + 2, y + 2, w, 9, 4, one.shown > 55 ? '#42c77a' : one.shown > 25 ? '#ffc83d' : '#e2474b');
      text(g, one.who.look.name, side < 0 ? x + 2 : x + wide - 2, y + 26, `800 ${crew.small ? 13 : 15}px ${FONT}`, '#ffffff', '#1b2036', 4, side < 0 ? 'left' : 'right');
    });
  }

  if (film.fist) {
    const { fist } = film;
    fist.t = Math.min(1, (fist.t || 0) + 0.25);
    const x = fist.x + fist.t * 30 * S;
    g.lineCap = 'round';
    [[night ? '#0f172a' : '#ffffff', 11], ['#e0ae1a', 6]].forEach(([c, w]) => {
      g.strokeStyle = c;
      g.lineWidth = w * S;
      g.beginPath();
      g.moveTo(fist.x - 6 * S, fist.y);
      g.lineTo(x, fist.y);
      g.stroke();
    });
    g.fillStyle = '#d8453c';
    g.beginPath();
    g.arc(x, fist.y, 7 * S, 0, TAU);
    g.fill();
  }
}
