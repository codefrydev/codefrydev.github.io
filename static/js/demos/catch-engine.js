/**
 * A rocket booster coming straight down towards a pair of arms, with one engine setting: on or off.
 * Round numbers, chosen so that a drop takes about as long as a real landing burn. Metres and seconds.
 */
export const G = 9.8;
export const START = 2000; // height above the arms when you take over
export const FALL = 150; // the speed at which air resistance balances gravity
export const THRUST = 25; // how hard the engines push, as an acceleration
export const TANK = 16; // seconds of burning
export const SOFT = 3; // a gentle catch
export const LIMIT = 8; // the most the arms can take

export const newFlight = () => ({ h: START, v: FALL, fuel: TANK, time: 0, on: false, litAt: null, done: null });

/** Moves a flight on by dt seconds. v is the speed downwards. */
export function step(f, dt) {
  if (f.done) return f;
  if (f.fuel <= 0) f.on = false;
  if (f.on && f.litAt === null) f.litAt = f.h;
  const drag = G * (f.v / FALL) * Math.abs(f.v / FALL);
  f.v += (G - drag - (f.on ? THRUST : 0)) * dt;
  if (f.on) f.fuel = Math.max(0, f.fuel - dt);
  f.h -= f.v * dt;
  f.time += dt;
  if (f.h <= 0) f.done = f.v <= SOFT ? 'soft' : f.v <= LIMIT ? 'hard' : 'fast';
  else if (f.h > START + 150) f.done = 'away';
  return f;
}

/** The distance needed to stop from a speed, engines on throughout. */
export const stopping = (v) => ((FALL * FALL) / (2 * G)) * Math.log((THRUST - G + G * (v / FALL) ** 2) / (THRUST - G));

/** The best landing: wait until the last moment that still works, then burn all the way down to a touch. */
const TOUCH = 1.5;
export const perfect = (f) => f.v > TOUCH && f.h <= stopping(f.v) - stopping(TOUCH);

/** A cautious landing: light at `height`, brake to a walking pace for a rocket, and creep down. */
export function cautious(height, creep = 15) {
  return (f) => {
    if (f.h > height) return false;
    return f.v > creep || perfect(f);
  };
}

/** Flies a whole landing with a rule that decides, moment by moment, whether the engines burn. */
export function fly(rule, { tank = TANK, dt = 1 / 240 } = {}) {
  const f = newFlight();
  f.fuel = tank;
  while (!f.done && f.time < 400) { f.on = rule(f); step(f, dt); }
  return { ...f, used: tank - f.fuel };
}
