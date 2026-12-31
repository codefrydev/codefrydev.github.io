/**
 * Bundles and minifies site JavaScript (same idea as bundle-site-css.mjs).
 *
 * Outputs:
 *   site.min.js           — theme, a11y, nav, cookie consent, analytics, footer
 *   home.min.js           — hero carousel, scroll, colour picker, tool picker (homepage only)
 *   measure.min.js        — analytics for the tools and games that are sites of their own (see measure.js)
 *   ladybug.min.js        — ladybug easter egg (homepage only, lazy-loaded)
 *   crew.min.js           — the seven from the hero picture (homepage only, fetched when Beta is clicked)
 *   film.min.js           — the stick-figure films they watch (homepage only, fetched when one is played)
 *   search-palette.min.js — search palette (after inline window.CFD_SEARCH)
 *   cfddc.min.js          — CFDDC year pages only
 *   history.min.js        — filters, search and chart labels on the history page
 *   blog.min.js           — blog, project and tag pages (consent, analytics, article helpers)
 *   demos.min.js          — interactive demos inside articles (only on posts that use one)
 *   demos-2048.min.js     — boards, bots and checkers for the 2048 articles
 *   shorts.min.js         — the feed on /shorts/ and the model behind it
 *   post-<name>.min.js    — one per file in static/js/posts/, for demos that belong to one article
 *
 * The English words in the blog's scripts come from i18n/en.yaml: the entries whose id starts with "js_".
 * See static/js/text.js.
 *
 * Run: npm run build:js
 */

import { existsSync, readdirSync, readFileSync, writeFileSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';
import { transformSync, buildSync } from 'esbuild';
import { parse } from 'yaml';

const __dir = dirname(fileURLToPath(import.meta.url));
const jsDir = resolve(__dir, '../static/js');

const BUNDLES = [
  {
    out: 'site.min.js',
    files: [
      'theme.js',
      'a11y.js',
      'home-nav.js',
      'cookie-consent.js',
      'speed.js',
      'analytics.js',
      'site-footer.js',
      'engagement.js',
    ],
  },
  {
    out: 'home.min.js',
    files: ['hero-carousel.js', 'home-scroll.js', 'home-sections.js'],
  },
  {
    out: 'measure.min.js',
    files: ['speed.js', 'measure.js'],
  },
  {
    out: 'hero-carousel.min.js',
    files: ['hero-carousel.js'],
  },
  {
    out: 'ladybug.min.js',
    files: ['ladybug.js'],
    modules: true,
  },
  {
    out: 'crew.min.js',
    files: ['crew/index.js'],
    modules: true,
  },
  {
    out: 'rogue.min.js',
    files: ['crew/rogue-mind.js'],
    modules: true,
  },
  {
    out: 'rogue-lab.min.js',
    files: ['rogue-lab.js'],
    modules: true,
  },
  {
    out: 'film.min.js',
    files: ['film/index.js'],
    modules: true,
  },
  {
    out: 'search-palette.min.js',
    files: ['search-palette.js'],
    modules: true,
  },
  {
    out: 'cfddc.min.js',
    files: ['cfddc.js'],
  },
  {
    out: 'history.min.js',
    files: ['history.js'],
  },
  {
    out: 'random-theme.min.js',
    files: ['random-theme.js'],
  },
  {
    out: 'blog.min.js',
    files: ['blog-bundle.js'],
    modules: true,
  },
  {
    out: 'demos.min.js',
    files: ['demos/index.js'],
    modules: true,
  },
  {
    out: 'demos-2048.min.js',
    files: ['demos/2048.js'],
    modules: true,
  },
  {
    out: 'shorts.min.js',
    files: ['shorts.js'],
    modules: true,
    post: 'shorts',
  },
];

const postDir = resolve(jsDir, 'posts');
const posts = existsSync(postDir) ? readdirSync(postDir).filter((f) => f.endsWith('.js')).map((f) => f.slice(0, -3)) : [];
for (const post of posts) {
  BUNDLES.push({ out: `post-${post}.min.js`, files: [`posts/${post}.js`], modules: true, post });
}

/** The English words for one bundle: the shared ones, plus its own if it has any ("js_quiz_...", "js_shorts_..."). */
const owners = [...posts, 'shorts'];
const english = parse(readFileSync(resolve(__dir, '../i18n/en.yaml'), 'utf8')).filter(({ id }) => id.startsWith('js_'));
const wordsFor = (own) =>
  Object.fromEntries(
    english
      .filter(({ id }) => !owners.some((owner) => owner !== own && id.startsWith(`js_${owner}_`)))
      .map(({ id, translation }) => [id.slice(3), translation])
  );

let totalIn = 0;
let totalOut = 0;

for (const bundle of BUNDLES) {
  const outPath = resolve(jsDir, bundle.out);

  if (bundle.modules) {
    const entryPath = resolve(jsDir, bundle.files[0]);
    const source = readFileSync(entryPath, 'utf8');
    const result = buildSync({
      entryPoints: [entryPath],
      bundle: true,
      format: 'iife',
      minify: true,
      target: 'es2018',
      define: { ENGLISH: JSON.stringify(wordsFor(bundle.post)) },
      write: false,
    });
    const code = result.outputFiles[0].text;
    writeFileSync(outPath, code);
    totalIn += source.length;
    totalOut += code.length;
    console.log(
      `${bundle.files.join(' + ')} (bundled) → ${bundle.out} (${source.length} → ${code.length} bytes)`
    );
    continue;
  }

  const combined = bundle.files
    .map((name) => readFileSync(resolve(jsDir, name), 'utf8'))
    .join('\n');

  const { code } = transformSync(combined, {
    loader: 'js',
    minify: true,
    target: 'es2018',
  });

  writeFileSync(outPath, code);
  totalIn += combined.length;
  totalOut += code.length;
  console.log(
    `${bundle.files.join(' + ')} → ${bundle.out} (${combined.length} → ${code.length} bytes)`
  );
}

console.log(`Wrote ${BUNDLES.length} bundles (${totalIn} → ${totalOut} bytes)`);
