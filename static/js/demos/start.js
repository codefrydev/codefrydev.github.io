/** Starts each demo in an article as it scrolls near the screen. */
export function startDemos(kinds) {
  const own = [...document.querySelectorAll('[data-demo]')].filter((el) => kinds[el.dataset.demo]);
  const seen = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      seen.unobserve(entry.target);
      kinds[entry.target.dataset.demo](entry.target);
      entry.target.classList.add('is-ready');
      window.cfdTrack?.('demo_view', { demo_name: entry.target.dataset.demo, event_category: 'engagement' });
    }
  }, { rootMargin: '300px' });

  own.forEach((el) => {
    seen.observe(el);
    el.addEventListener('pointerdown', () => window.cfdTrack?.('demo_use', { demo_name: el.dataset.demo, event_category: 'engagement' }), { once: true });
  });
}
