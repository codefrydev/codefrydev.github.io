/** Demos used across the blog. The 2048 articles have their own bundle: 2048.js. */
import { startDemos } from './start.js';
import { mountBoard, mountVersus, mountReplay } from './board.js';
import { mountTotp } from './totp.js';
import { mountFacets } from './facets.js';
import { mountSandpile } from './sandpile.js';
import { mountAdCode, mountAdQuiz } from './ads.js';
import { mountBricks, mountWages, mountCostKm, mountWater, mountRunner, mountRedact } from './calc.js';

startDemos({
  board: mountBoard, versus: mountVersus, replay: mountReplay, totp: mountTotp, facets: mountFacets, sandpile: mountSandpile,
  bricks: mountBricks, wages: mountWages, costkm: mountCostKm, water: mountWater, runner: mountRunner, redact: mountRedact,
  adcode: mountAdCode, adquiz: mountAdQuiz,
});
