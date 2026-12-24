/**
 * The camera's path between two slides, after van Wijk and Nuij (2003), with the timing ZUI Canvas uses.
 * x: where the camera is, y: likewise, w: how wide a piece of the canvas it shows.
 */

/** Two close-ups at opposite ends of one big slide, 1,600 units wide. */
export const STAGE = { w: 1600, h: 900 };
export const FROM = { x: -560, y: 215, w: 220 };
export const TO = { x: 560, y: -165, w: 220 };
const MARGIN = 1.12; // the app shows a slide with this much room around it
const view = (s) => ({ x: s.x, y: s.y, w: s.w * MARGIN });

/** arc: "Flight height" in the app, from 0.8 to 2.2. The paper calls it rho. */
export function flight(arc, a = view(FROM), b = view(TO)) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const d = Math.hypot(dx, dy);
  const r2 = arc * arc;
  const b0 = (b.w ** 2 - a.w ** 2 + r2 * r2 * d * d) / (2 * a.w * r2 * d);
  const b1 = (b.w ** 2 - a.w ** 2 - r2 * r2 * d * d) / (2 * b.w * r2 * d);
  const r0 = Math.log(-b0 + Math.sqrt(b0 * b0 + 1));
  const r1 = Math.log(-b1 + Math.sqrt(b1 * b1 + 1));
  const length = (r1 - r0) / arc;
  const at = (p) => {
    if (p <= 0) return { ...a };
    if (p >= 1) return { ...b };
    const z = r0 + arc * p * length;
    const gone = (a.w / r2) * (Math.cosh(r0) * Math.tanh(z) - Math.sinh(r0));
    return { x: a.x + (dx * gone) / d, y: a.y + (dy * gone) / d, w: (a.w * Math.cosh(r0)) / Math.cosh(z), gone };
  };
  return { length, d, at, seconds: Math.min(4.2, Math.max(0.5, 0.45 + length * 0.34)) };
}

const inside = (cam, s) => Math.abs(s.x - cam.x) + s.w / 2 <= cam.w / 2 && Math.abs(s.y - cam.y) + (s.w * 9) / 32 <= (cam.w * 9) / 32;

/** The widest view on the way, and whether both slides are whole on the screen at the same time. */
export function summary(arc) {
  const f = flight(arc);
  let widest = 0;
  let both = false;
  for (let i = 0; i <= 400; i++) {
    const c = f.at(i / 400);
    widest = Math.max(widest, c.w);
    both ||= inside(c, FROM) && inside(c, TO);
  }
  return { seconds: f.seconds, wider: widest / (FROM.w * MARGIN), both };
}

/** The app eases every flight: slow at both ends. */
export const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
export const heightName = (arc) => (arc < 1.2 ? 'Low' : arc < 1.7 ? 'Medium' : 'High');
