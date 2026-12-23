/** Starts each demo in an article as it scrolls near the screen. */
import { mountBoard, mountVersus, mountReplay } from './board.js';
import { mountTotp } from './totp.js';
import { mountFacets } from './facets.js';
import { mountSandpile } from './sandpile.js';
import { mountBricks, mountWages, mountCostKm, mountWater, mountRunner, mountRedact } from './calc.js';

const DEMOS = {
  board: mountBoard, versus: mountVersus, replay: mountReplay, totp: mountTotp, facets: mountFacets, sandpile: mountSandpile,
  bricks: mountBricks, wages: mountWages, costkm: mountCostKm, water: mountWater, runner: mountRunner, redact: mountRedact,
};

const seen = new IntersectionObserver((entries) => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue;
    seen.unobserve(entry.target);
    DEMOS[entry.target.dataset.demo](entry.target);
    entry.target.classList.add('is-ready');
    window.cfdTrack?.('demo_view', { demo_name: entry.target.dataset.demo, event_category: 'engagement' });
  }
}, { rootMargin: '300px' });

document.querySelectorAll('[data-demo]').forEach((el) => {
  seen.observe(el);
  el.addEventListener('pointerdown', () => window.cfdTrack?.('demo_use', { demo_name: el.dataset.demo, event_category: 'engagement' }), { once: true });
});
