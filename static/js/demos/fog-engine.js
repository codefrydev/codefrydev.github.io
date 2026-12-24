/**
 * What may land, take off or run in fog. Distances in metres, speeds in kilometres an hour.
 *
 * Landing and take-off: DGCA, Civil Aviation Requirements, Section 8, Series C, Part I, revision 2 of 23 March 2026.
 * The display's steps and the airport's own stages: AIP India, Delhi (VIDP), in force from 26 November 2026.
 * Trains: Northern Railway, Delhi division, safety circular 08/2024.
 * Braking: RDSO figure for a locomotive and 24 coaches, printed in IRISET's S-1 notes.
 */
const range = (from, to, by) => Array.from({ length: (to - from) / by + 1 }, (_, i) => from + i * by);

/** Every reading Delhi's display can show. It shows 25 for anything under 50. */
export const READINGS = [...range(25, 400, 25), ...range(450, 800, 50), ...range(900, 2000, 100)];

/** `from` is the shortest runway visual range each one is allowed. */
export const LANDING = [
  { key: 'cat1', from: 550, name: 'Ordinary landing', about: 'Category I. Lights in sight by 60 m up.' },
  { key: 'cat2', from: 300, name: 'Category II', about: 'Lights in sight by 30 m up.' },
  { key: 'cat3', from: 175, name: 'Category III', about: 'The aircraft usually lands itself.' },
  { key: 'cat3b', from: 50, name: 'Category III with automatic steering', about: '75 m for some airlines.' },
];
export const TAKEOFF = [
  { key: 'to', from: 400, name: 'Ordinary take-off', about: 'No special approval.' },
  { key: 'lvto', from: 125, name: 'Low visibility take-off', about: 'A trained crew, bright lights every 15 m.' },
  { key: 'lvto75', from: 75, name: 'The same, with steering guidance', about: 'It has to be an approved system.' },
];
export const allowed = (rule, rvr) => rvr >= rule.from;

export const PREPARE = 1200; // the airport starts to clear vehicles and work away
export const PROCEDURES = 800; // low visibility procedures begin, and aircraft are spaced out

export const LIGHTS = 15; // metres between centre line lights
export const lightsSeen = (rvr) => Math.floor(rvr / LIGHTS);

export const TOUCHDOWN = 250; // a typical airliner's speed as it lands
export const secondsSeen = (rvr, kmh = TOUCHDOWN) => rvr / (kmh / 3.6);

export const FOG = 1000; // the weather office calls it fog below this
export const TRAIN = { withDevice: 75, without: 60, tested: 75, stops: 479 };
/** Distances grow with the square of the speed. The driver's reaction time isn't included. */
export const stopping = (kmh) => TRAIN.stops * (kmh / TRAIN.tested) ** 2;
export const speedToStopIn = (metres) => TRAIN.tested * Math.sqrt(metres / TRAIN.stops);

/** Share of a lamp's light that crosses `gap` metres. Visibility is the distance at which 5% is left. */
export const getsThrough = (visibility, gap = 30) => 0.05 ** (gap / visibility);

/** One line for what this reading does to the airport. */
export function verdict(rvr) {
  if (rvr < 50) return 'Nothing lands and nothing takes off. The trains are still running, slowly.';
  if (rvr < 75) return 'The best equipped can still land. Nothing may take off.';
  if (rvr < 125) return 'This is the odd one. Aircraft can still land, but without extra guidance they can’t leave.';
  if (rvr < 175) return 'To land now, an aircraft has to steer itself along the runway as well.';
  if (rvr < 300) return 'Only Category III aircraft and crews can land.';
  if (rvr < 400) return 'Without special approval, a flight can now neither land nor take off.';
  if (rvr < 550) return 'Flights that can only make an ordinary landing have to go somewhere else.';
  if (rvr < PROCEDURES) return 'Everyone can still land, but aircraft are now spaced further apart.';
  if (rvr < PREPARE) return 'No limits yet. The airport is getting ready: lights checked, vehicles cleared away.';
  return 'Nothing is held up. Now thicken the fog.';
}
