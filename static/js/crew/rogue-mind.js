/**
 * Rogue Action Squad — 6 distinct shaded action characters living alongside
 * the 7 SVG crew members on the homepage when Beta is clicked:
 *
 * 1. boxer          (Crimson)         — punching-bag side kick, nudges card on frame 3
 * 2. hammer-slam    (Rust Orange)     — slams & dents card, leaves crisp rim crack
 * 3. stone-throw    (Cobalt Blue)     — hurls boulder right ahead in its arc to crack UI
 * 4. rifle-fire     (Emerald Green)   — tracer shots leave bullet holes + little flames
 * 5. fight-footwork (Purple vs Teal)  — two-character sparring duo on wide card/floor
 * 6. cyclist        (Teal)            — unified lifecycle: ride → dismount → rest → mount → ride
 *
 * Moving between cards uses the ladder-climb sprite sheet along a temporary rail!
 * All damage marks (cracks, bullet holes, flames) are pointer-events:none, scroll
 * with cards, cap at 14 max, and clear completely when Beta closes.
 *
 * Exposes window.cfdRogue = { come(stage), go(), play(actionId), isActive(), sheets }
 */
import { createRogueSprite, ROGUE_SHEETS } from './rogue-sprite.js';

const TICK_MS = 1000 / 60;
const MAX_MARKS = 14;

const SQUAD = [
  { id: 'boxer', kind: 'card', halfW: 58 },
  { id: 'hammer-slam', kind: 'card', halfW: 54 },
  { id: 'stone-throw', kind: 'card', halfW: 56 },
  { id: 'rifle-fire', kind: 'card', halfW: 52 },
  { id: 'fight-footwork', kind: 'card-wide', halfW: 78 },
  { id: 'cyclist', kind: 'cyclist', halfW: 58 },
];

// Calm, weighty, readable hold beats (never rushed or frantic)
const HOLDS = {
  boxer: { 0: 1.8, 3: 1.6, 7: 2.4 },
  'hammer-slam': { 0: 1.8, 3: 2.0, 4: 1.5, 7: 2.6 },
  'stone-throw': { 0: 1.6, 3: 1.5, 5: 1.35, 6: 1.5, 7: 3.0 },
  'rifle-fire': { 0: 2.6, 3: 2.4, 4: 1.2, 5: 1.9, 7: 3.2 },
  'fight-footwork': { 0: 1.8, 3: 1.6, 6: 1.7, 7: 2.4 },
};

const CODE_SNIPPETS = ['<div>', '</div>', '/* oops */', 'z-index: 9', 'TODO: fix', 'border: 0'];

const STYLE = `
.rogue-actor {
  position: absolute;
  left: 0;
  top: 0;
  transform-origin: 50% 100%;
  pointer-events: auto;
  cursor: grab;
  touch-action: none;
  -webkit-tap-highlight-color: transparent;
  transition: opacity .26s ease;
  z-index: 30;
}
.rogue-actor.is-held { cursor: grabbing; z-index: 34; }
.rogue-actor.is-hidden { opacity: 0; pointer-events: none; }
.rogue-actor.is-climbing { z-index: 31; pointer-events: none; }
.rogue-ladder-rail {
  position: absolute;
  width: 24px;
  pointer-events: none;
  z-index: 25;
  opacity: 0.55;
  border-left: 2.5px solid #64748b;
  border-right: 2.5px solid #64748b;
  background-image: repeating-linear-gradient(
    to bottom,
    transparent 0px,
    transparent 16px,
    #64748b 16px,
    #64748b 18.5px
  );
  transition: opacity .25s ease;
}
.rogue-mark {
  position: absolute;
  pointer-events: none;
  z-index: 26;
  overflow: visible;
  transition: opacity .35s ease;
}
.rogue-mark.is-clearing { opacity: 0; }
.rogue-fire {
  position: absolute;
  left: 0;
  top: 0;
  width: 14px;
  height: 20px;
  transform: translate(-50%, -88%);
  pointer-events: none;
}
.rogue-fire::before,
.rogue-fire::after {
  content: '';
  position: absolute;
  left: 50%;
  bottom: 0;
  border-radius: 50% 50% 45% 45% / 65% 65% 35% 35%;
  transform-origin: 50% 100%;
  animation: rogue-flicker 0.3s ease-in-out infinite alternate;
}
.rogue-fire::before {
  width: 12px;
  height: 18px;
  margin-left: -6px;
  background: radial-gradient(circle at 50% 78%, #fef08a 0%, #f97316 52%, rgba(220, 38, 38, 0.85) 85%, transparent 100%);
  filter: drop-shadow(0 0 6px rgba(249, 115, 22, 0.75));
}
.rogue-fire::after {
  width: 7px;
  height: 11px;
  margin-left: -3.5px;
  bottom: 1px;
  background: radial-gradient(circle at 50% 80%, #fffbeb 0%, #fde047 58%, rgba(249, 115, 22, 0.3) 100%);
  animation-duration: 0.22s;
  animation-delay: -0.09s;
}
@keyframes rogue-flicker {
  from { transform: scale(0.92, 0.86) rotate(-4deg); opacity: 0.9; }
  to { transform: scale(1.06, 1.15) rotate(5deg); opacity: 1; }
}
.rogue-bit {
  position: fixed;
  pointer-events: none;
  z-index: 32;
  font: 800 12.5px/1 system-ui, sans-serif;
  will-change: transform, opacity;
  text-shadow: 0 1px 0 rgba(15, 23, 42, 0.55);
}
.rogue-rock {
  position: fixed;
  width: 13px;
  height: 11px;
  border-radius: 42% 58% 48% 52% / 55% 40% 60% 45%;
  background: linear-gradient(135deg, #94a3b8 0%, #475569 100%);
  box-shadow: inset -2px -2px 0 rgba(15, 23, 42, 0.42), 0 2px 5px rgba(15, 23, 42, 0.28);
  pointer-events: none;
  z-index: 32;
  will-change: transform, opacity;
}
.rogue-tracer {
  position: fixed;
  height: 2.5px;
  border-radius: 999px;
  background: linear-gradient(90deg, rgba(254, 240, 138, 0.05) 0%, #fde047 55%, #ffffff 100%);
  box-shadow: 0 0 8px rgba(251, 191, 36, 0.9);
  transform-origin: 0 50%;
  pointer-events: none;
  z-index: 32;
}
.rogue-flash {
  position: fixed;
  width: 17px;
  height: 17px;
  border-radius: 999px;
  background: radial-gradient(circle, #fff7cc 0%, #ffb703 45%, rgba(255, 110, 0, 0) 72%);
  pointer-events: none;
  z-index: 32;
  will-change: transform, opacity;
}
.rogue-layer {
  position: fixed;
  inset: 0;
  z-index: 30;
  pointer-events: none;
  overflow: hidden;
  overflow: clip;
}
@media (prefers-reduced-motion: reduce) {
  .rogue-fire::before, .rogue-fire::after { animation: none; }
}
`;

const rnd = (a, b) => a + Math.random() * (b - a);

function injectStyle() {
  if (document.getElementById('rogue-style')) return;
  const el = document.createElement('style');
  el.id = 'rogue-style';
  el.textContent = STYLE;
  document.head.appendChild(el);
}

function ensureFallbackLayer() {
  if (!fallbackLayer) {
    fallbackLayer = document.createElement('div');
    fallbackLayer.className = 'rogue-layer';
    fallbackLayer.setAttribute('aria-hidden', 'true');
    document.body.appendChild(fallbackLayer);
  }
  return fallbackLayer;
}

function getMarkHost() {
  if (stageRef && stageRef.layer && stageRef.layer.page) return stageRef.layer.page;
  return ensureFallbackLayer();
}

function trimMarks() {
  while (marks.length > MAX_MARKS) {
    const old = marks.shift();
    old.remove();
  }
}

function clearMarks() {
  for (const el of marks) {
    el.classList.add('is-clearing');
    setTimeout(() => el.remove(), 350);
  }
  marks = [];
}

function spawnParticle(x, y, text, colour, dx, dy, life = 560, scale = 1) {
  const el = document.createElement('span');
  el.className = 'rogue-bit';
  el.textContent = text;
  el.style.color = colour;
  el.style.left = `${x}px`;
  el.style.top = `${y}px`;
  document.body.appendChild(el);
  el.animate(
    [
      { transform: `translate(0, 0) scale(${scale * 0.55})`, opacity: 0 },
      { transform: `translate(${dx * 0.3}px, ${dy * 0.3}px) scale(${scale})`, opacity: 1, offset: 0.24 },
      { transform: `translate(${dx}px, ${dy}px) scale(${scale * 0.9})`, opacity: 0 },
    ],
    { duration: life, easing: 'ease-out', fill: 'both' }
  ).onfinish = () => el.remove();
}

function animateCardHit(el, kind = 'shake', dir = 1) {
  if (!el || !el.animate) return;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (kind === 'dent') {
    el.animate(
      [
        { transform: 'translateY(0) scaleY(1)' },
        { transform: 'translateY(6px) scaleY(0.98)' },
        { transform: 'translateY(-1.5px) scaleY(1.01)' },
        { transform: 'translateY(0) scaleY(1)' },
      ],
      { duration: 300, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
    );
  } else if (kind === 'recoil') {
    el.animate(
      [
        { transform: 'translateX(0) rotate(0deg)' },
        { transform: `translateX(${dir * 6}px) rotate(${dir * 0.7}deg)` },
        { transform: `translateX(${-dir * 2}px) rotate(${-dir * 0.3}deg)` },
        { transform: 'translateX(0) rotate(0deg)' },
      ],
      { duration: 280, easing: 'ease-out' }
    );
  } else {
    el.animate(
      [
        { transform: 'translate(0, 0) rotate(0deg)' },
        { transform: `translate(${dir * 3.5}px, 2.5px) rotate(${dir * 0.9}deg)` },
        { transform: `translate(${-dir * 2.5}px, -1px) rotate(${-dir * 0.55}deg)` },
        { transform: 'translate(0, 0) rotate(0deg)' },
      ],
      { duration: 340, easing: 'ease-out' }
    );
  }
}

/**
 * Stamps a crisp, subtle hairline fracture (no bulky dark blobs!) right at the
 * exact impact coordinates in page space.
 */
function stampCrack(vx, vy, size = 18, rimOnly = false) {
  const host = getMarkHost();
  const isPage = stageRef && host === stageRef.layer.page;
  const px = vx + (isPage ? stageRef.scroll.x : 0);
  const py = vy + (isPage ? stageRef.scroll.y : 0);
  const wrap = document.createElement('div');
  wrap.className = 'rogue-mark';
  wrap.style.left = `${px.toFixed(1)}px`;
  wrap.style.top = `${py.toFixed(1)}px`;

  const darkTheme = document.documentElement.getAttribute('data-theme') === 'dark';
  const strokeMain = darkTheme ? 'rgba(226, 232, 240, 0.72)' : 'rgba(30, 41, 59, 0.65)';
  const strokeHi = darkTheme ? 'rgba(15, 23, 42, 0.55)' : 'rgba(255, 255, 255, 0.7)';
  const branches = rimOnly ? 4 : 5;

  let paths = '';
  for (let i = 0; i < branches; i++) {
    const baseAngle = rimOnly
      ? Math.PI * 0.16 + (i / (branches - 1)) * Math.PI * 0.68
      : (i / branches) * Math.PI * 2 + rnd(-0.22, 0.22);
    let cx = 0;
    let cy = 0;
    let d = 'M0 0';
    for (let s = 0; s < 3; s++) {
      const len = size * (s === 0 ? 0.42 : s === 1 ? 0.36 : 0.28) * rnd(0.8, 1.15);
      const ang = baseAngle + rnd(-0.32, 0.32);
      cx += Math.cos(ang) * len;
      cy += Math.sin(ang) * len;
      d += `L${cx.toFixed(1)} ${cy.toFixed(1)}`;
    }
    paths += `<path d="${d}" fill="none" stroke="${strokeHi}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" transform="translate(0.6 0.6)"/>`;
    paths += `<path d="${d}" fill="none" stroke="${strokeMain}" stroke-width="1.15" stroke-linecap="round" stroke-linejoin="round"/>`;
  }

  const core = rimOnly
    ? `<ellipse cx="0" cy="0" rx="5.5" ry="2.2" fill="rgba(15,23,42,0.45)"/>`
    : `<path d="M-2.5 -2 L1.5 -3 L3.5 0.5 L0.5 3 L-3 1.2 Z" fill="rgba(15,23,42,0.52)"/>`;

  wrap.innerHTML = `<svg width="1" height="1" style="overflow:visible">${core}${paths}</svg>`;
  host.appendChild(wrap);
  marks.push(wrap);
  trimMarks();
}

/** Stamps a torn bullet hole (with code peeking behind!) + optional flickering flame. */
function stampBulletHole(vx, vy, withFire = true) {
  const host = getMarkHost();
  const isPage = stageRef && host === stageRef.layer.page;
  const px = vx + (isPage ? stageRef.scroll.x : 0);
  const py = vy + (isPage ? stageRef.scroll.y : 0);
  const wrap = document.createElement('div');
  wrap.className = 'rogue-mark';
  wrap.style.left = `${px.toFixed(1)}px`;
  wrap.style.top = `${py.toFixed(1)}px`;

  const r = 12;
  const id = `rhole-${Date.now()}-${Math.floor(Math.random() * 9999)}`;
  const pts = Array.from({ length: 14 }, (_, i) => {
    const a = ((i + rnd(-0.24, 0.24)) / 14) * Math.PI * 2;
    const far = r * (i % 2 === 0 ? rnd(0.9, 1.12) : rnd(0.68, 0.86));
    return `${(Math.cos(a) * far).toFixed(1)} ${(Math.sin(a) * far).toFixed(1)}`;
  }).join('L');
  const torn = `M${pts}Z`;

  let cracks = '';
  for (let i = 0; i < 5; i++) {
    const a = rnd(0, Math.PI * 2);
    const x1 = Math.cos(a) * r * 0.9;
    const y1 = Math.sin(a) * r * 0.9;
    const x2 = Math.cos(a + rnd(-0.15, 0.15)) * r * rnd(1.4, 1.85);
    const y2 = Math.sin(a + rnd(-0.15, 0.15)) * r * rnd(1.4, 1.85);
    cracks += `M${x1.toFixed(1)} ${y1.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}`;
  }

  const code = CODE_SNIPPETS[Math.floor(Math.random() * CODE_SNIPPETS.length)]
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;');

  wrap.innerHTML =
    `<svg width="1" height="1" style="overflow:visible">` +
    `<defs><mask id="${id}" maskUnits="userSpaceOnUse" x="-24" y="-24" width="48" height="48"><path d="${torn}" fill="#fff"/></mask></defs>` +
    `<circle cx="0" cy="0" r="${r + 6}" fill="rgba(15,23,42,0.22)"/>` +
    `<path d="${cracks}" fill="none" stroke="rgba(30,41,59,0.52)" stroke-width="1.05" stroke-linecap="round"/>` +
    `<g mask="url(#${id})"><rect x="-24" y="-24" width="48" height="48" fill="#090d1a"/>` +
    `<text x="-10" y="3.5" fill="#7dd3fc" font-family="ui-monospace,Menlo,monospace" font-size="8">${code}</text></g>` +
    `<path d="${torn}" fill="none" stroke="rgba(251,146,60,0.45)" stroke-width="1.3"/>` +
    `</svg>` +
    (withFire ? `<span class="rogue-fire" aria-hidden="true"></span>` : '');

  host.appendChild(wrap);
  marks.push(wrap);
  trimMarks();
}

function isNearCrew(vx, vy, pad = 42) {
  if (!stageRef || !stageRef.cast) return false;
  return stageRef.cast.some((who) => {
    if (who.away) return false;
    return Math.abs(who.x - vx) < pad && Math.abs(who.y - 40 - vy) < 62;
  });
}

/** Finds a card strictly ahead in the facing direction within the same row band. */
function findTargetInRow(fromEl, vx, vy, dir, maxDist = 480) {
  const cards = getCardLedges();
  const scored = [];
  for (const c of cards) {
    if (fromEl && c.el === fromEl) continue;
    const b = c.box;
    const cy = (b.top + b.bottom) * 0.5;
    if (Math.abs(cy - vy) > 95) continue; // strictly same horizontal row!
    const entryX = dir > 0 ? b.left + Math.min(44, (b.right - b.left) * 0.25) : b.right - Math.min(44, (b.right - b.left) * 0.25);
    const dx = (entryX - vx) * dir;
    if (dx < 24 || dx > maxDist) continue;
    const hitY = Math.max(b.top + 20, Math.min(b.bottom - 20, vy));
    if (isNearCrew(entryX, hitY, 38)) continue;
    scored.push({ card: c, dist: dx, hitX: entryX, hitY });
  }
  scored.sort((a, b) => a.dist - b.dist);
  return scored[0] || null;
}

/**
 * Boulder throw ALWAYS lands cleanly right along the thrower's actual trajectory:
 * either the nearest same-row card edge ahead, OR the front edge right on her own card/floor!
 */
function launchBoulderAt(fromX, fromY, feetY, dir, sourceEl) {
  const target = findTargetInRow(sourceEl, fromX, feetY - 12, dir, 360);
  let tx;
  let ty;
  let hitEl = null;

  if (target) {
    tx = target.hitX;
    ty = target.hitY;
    hitEl = target.card.el;
  } else {
    // Land directly in front of where she threw it (right on her own card top/body!)
    const rawX = Math.max(24, Math.min(window.innerWidth - 24, fromX + dir * rnd(95, 145)));
    tx = rawX;
    ty = feetY + (sourceEl ? 18 : -4);
    if (sourceEl) {
      const r = sourceEl.getBoundingClientRect();
      tx = Math.max(r.left + 20, Math.min(r.right - 20, rawX));
      ty = Math.max(r.top + 18, Math.min(r.bottom - 18, feetY + 14));
      hitEl = sourceEl;
    }
  }

  const el = document.createElement('span');
  el.className = 'rogue-rock';
  el.style.left = `${fromX}px`;
  el.style.top = `${fromY}px`;
  document.body.appendChild(el);

  const dx = tx - fromX;
  const dy = ty - fromY;
  const midY = Math.min(0, dy) - 44;

  el.animate(
    [
      { transform: 'translate(0, 0) rotate(0deg) scale(1)', opacity: 1 },
      { transform: `translate(${dx * 0.52}px, ${midY}px) rotate(${dir * 180}deg) scale(1.04)`, opacity: 1, offset: 0.48 },
      { transform: `translate(${dx}px, ${dy}px) rotate(${dir * 340}deg) scale(0.95)`, opacity: 1 },
    ],
    { duration: 540, easing: 'cubic-bezier(0.26, 0.56, 0.45, 1)', fill: 'both' }
  ).onfinish = () => {
    el.remove();
    if (hitEl) animateCardHit(hitEl, 'shake', dir);
    if (!isNearCrew(tx, ty, 36)) {
      stampCrack(tx, ty, 19, false);
    }
    spawnParticle(tx, ty - 6, 'CRACK!', '#e2e8f0', 0, -22, 540, 0.85);
    spawnParticle(tx - 6, ty, '●', '#64748b', -18, -16, 400, 0.72);
    spawnParticle(tx + 6, ty, '●', '#94a3b8', 18, -14, 400, 0.72);
  };
}

function fireTracerAt(fromX, fromY, dir, sourceEl) {
  const flash = document.createElement('span');
  flash.className = 'rogue-flash';
  flash.style.left = `${fromX - 8.5}px`;
  flash.style.top = `${fromY - 8.5}px`;
  document.body.appendChild(flash);
  flash.animate(
    [
      { transform: 'scale(0.6)', opacity: 1 },
      { transform: `translate(${dir * 10}px, 0) scale(2)`, opacity: 0.85, offset: 0.35 },
      { transform: `translate(${dir * 22}px, 0) scale(0.2)`, opacity: 0 },
    ],
    { duration: 200, easing: 'ease-out', fill: 'both' }
  ).onfinish = () => flash.remove();

  const target = findTargetInRow(sourceEl, fromX, fromY, dir, 560);
  const tx = target ? target.hitX : Math.max(24, Math.min(window.innerWidth - 24, fromX + dir * 195));
  const ty = target ? Math.max(target.card.box.top + 18, Math.min(target.card.box.bottom - 18, fromY)) : fromY;

  const dx = tx - fromX;
  const dy = ty - fromY;
  const dist = Math.max(20, Math.hypot(dx, dy));
  const angle = Math.atan2(dy, dx);

  const tracer = document.createElement('span');
  tracer.className = 'rogue-tracer';
  tracer.style.left = `${fromX}px`;
  tracer.style.top = `${fromY}px`;
  tracer.style.width = `${Math.min(dist, 84)}px`;
  tracer.style.transform = `rotate(${angle}rad)`;
  document.body.appendChild(tracer);

  const moveX = dx - Math.cos(angle) * Math.min(dist, 84) * 0.4;
  const moveY = dy - Math.sin(angle) * Math.min(dist, 84) * 0.4;

  tracer.animate(
    [
      { transform: `translate(0, 0) rotate(${angle}rad)`, opacity: 1 },
      { transform: `translate(${moveX}px, ${moveY}px) rotate(${angle}rad)`, opacity: 0.9 },
    ],
    { duration: Math.max(95, Math.min(180, dist * 0.36)), easing: 'linear', fill: 'both' }
  ).onfinish = () => {
    tracer.remove();
    if (target) animateCardHit(target.card.el, 'recoil', dir);
    if (!isNearCrew(tx, ty, 36)) {
      stampBulletHole(tx, ty, Math.random() < 0.8);
    }
    spawnParticle(tx + dir * 6, ty - 6, '✦', '#fbbf24', dir * 16, -18, 360, 0.95);
    spawnParticle(tx, ty - 10, '•', '#94a3b8', dir * 8, -28, 600, 1.2);
  };
}

let stageRef = null;
let fallbackLayer = null;
let members = [];
let marks = [];
let rafId = 0;
let lastTs = 0;
let active = false;
let leaving = false;
let smokeTick = 0;

function getScale(id) {
  const small = window.innerWidth < 640;
  if (id === 'fight-footwork') return small ? 0.27 : 0.37;
  if (id === 'boxer') return small ? 0.29 : 0.39;
  if (id === 'cyclist' || id === 'biking' || id === 'bike-dismount') return small ? 0.28 : 0.38;
  return small ? 0.3 : 0.4;
}

function getFloorTop() {
  if (stageRef && stageRef.floor && stageRef.floor.box && stageRef.floor.box.top) {
    return stageRef.floor.box.top;
  }
  const dock = document.getElementById('cfd-mobile-dock');
  if (dock) {
    const r = dock.getBoundingClientRect();
    if (r.height > 10 && r.width > window.innerWidth * 0.75) return r.top - 2;
  }
  return window.innerHeight - 6;
}

function syncStageRogues() {
  if (!stageRef) return;
  stageRef.rogues = members.map((m) => ({
    id: m.id,
    ledge: m.ledge,
    off: m.off,
    x: m.x,
    y: m.y,
    halfW: m.halfW,
    el: m.el,
  }));
}

function attachToLayer(member, nextLayer) {
  if (member.layer === nextLayer) return;
  if (stageRef && stageRef.layer && stageRef.layer[nextLayer]) {
    stageRef.layer[nextLayer].appendChild(member.el);
    member.layer = nextLayer;
  } else {
    ensureFallbackLayer().appendChild(member.el);
    member.layer = 'screen';
  }
}

function getCardLedges() {
  if (!stageRef || !stageRef.ledges) return [];
  return stageRef.ledges.filter((l) => l.card && stageRef.look(l) && l.box.right - l.box.left > 140);
}

function hasOverlap(self, ledge, off, halfW) {
  const box = stageRef && stageRef.look(ledge);
  if (!box) return true;
  const vx = box.left + off;

  if (stageRef && stageRef.cast) {
    for (const who of stageRef.cast) {
      if (who.away) continue;
      const at = who.goal || who;
      if (at.ledge === ledge) {
        const minGap = halfW + (who.wide || 40) * 0.5 + 24;
        if (Math.abs(at.off - off) < minGap) return true;
      } else if (who.ledge === ledge) {
        const minGap = halfW + (who.wide || 40) * 0.5 + 24;
        if (Math.abs(who.x - vx) < minGap) return true;
      }
    }
  }

  for (const other of members) {
    if (other === self) continue;
    const otherLedge = other.climb ? other.climb.targetLedge : other.ledge;
    const otherOff = other.climb ? other.climb.targetOff : other.off;
    if (otherLedge === ledge) {
      if (Math.abs(otherOff - off) < halfW + other.halfW + 26) return true;
    }
  }
  return false;
}

function findOpenCardSpot(self, preferWide = false, excludeLedge = null) {
  const cards = getCardLedges().filter((l) => l !== excludeLedge);
  if (!cards.length) return null;

  const scored = cards.map((card) => {
    const rogueCount = members.filter(
      (m) => m !== self && (m.ledge === card || (m.climb && m.climb.targetLedge === card))
    ).length;
    const crewCount = stageRef && stageRef.cast
      ? stageRef.cast.filter((w) => !w.away && (w.ledge === card || (w.goal && w.goal.ledge === card))).length
      : 0;
    const width = card.box.right - card.box.left;
    return { card, rogueCount, crewCount, width };
  });

  scored.sort((a, b) => {
    if (a.rogueCount !== b.rogueCount) return a.rogueCount - b.rogueCount;
    if (a.crewCount !== b.crewCount) return a.crewCount - b.crewCount;
    if (preferWide) return b.width - a.width;
    return Math.random() - 0.5;
  });

  for (const { card, width } of scored) {
    const pad = Math.min(width * 0.35, Math.max(42, self.halfW * 0.8));
    if (width < pad * 2 + 6) continue;
    const fracs = [0.5, 0.72, 0.28, 0.82, 0.18, 0.6, 0.4];
    for (const f of fracs) {
      const off = Math.max(pad, Math.min(width - pad, width * f));
      if (!hasOverlap(self, card, off, self.halfW)) {
        return { ledge: card, off };
      }
    }
  }

  const best = scored[0];
  return { ledge: best.card, off: best.width * 0.5 };
}

function isCardVisible(box) {
  if (!box) return false;
  return box.bottom > -40 && box.top < window.innerHeight + 60 && box.right > 0 && box.left < window.innerWidth;
}

function placeMember(m) {
  const { w, h } = m.sprite.getSize();
  const sx = m.layer === 'page' && stageRef ? stageRef.scroll.x : 0;
  const sy = m.layer === 'page' && stageRef ? stageRef.scroll.y : 0;
  const hopY = m.hop > 0 ? Math.sin(m.hop * Math.PI) * 18 : 0;
  m.el.style.transform = `translate3d(${(m.x + sx - w / 2).toFixed(1)}px, ${(m.y + sy - h + 4 - hopY).toFixed(1)}px, 0)`;
}

function removeClimbRail(m) {
  if (m.rail) {
    m.rail.style.opacity = '0';
    const r = m.rail;
    setTimeout(() => r.remove(), 260);
    m.rail = null;
  }
}

/** Transitions a card actor straight up/down onto a vertically aligned card using a ladder. */
function startLadderClimb(m, targetLedge, targetOff) {
  if (!stageRef) return false;
  const box = stageRef.look(targetLedge);
  if (!box) return false;
  const tx = box.left + targetOff;
  const ty = box.top;
  const distY = Math.abs(ty - m.y);
  if (distY < 30) return false;

  removeClimbRail(m);
  const rail = document.createElement('div');
  rail.className = 'rogue-ladder-rail';
  const topY = Math.min(m.y, ty);
  const botY = Math.max(m.y, ty);
  // Keep ladder strictly vertical on the destination column X
  rail.style.left = `${(tx + stageRef.scroll.x - 12).toFixed(1)}px`;
  rail.style.top = `${(topY + stageRef.scroll.y).toFixed(1)}px`;
  rail.style.height = `${Math.max(40, botY - topY).toFixed(1)}px`;
  getMarkHost().appendChild(rail);
  m.rail = rail;

  attachToLayer(m, 'screen');
  m.el.classList.add('is-climbing');
  m.ledge = null;
  m.climb = {
    mode: 'ladder',
    sx: tx,
    sy: m.y,
    tx,
    ty,
    targetLedge,
    targetOff,
    t: 0,
    dur: Math.max(900, Math.min(2000, distY * 3.8)),
  };

  m.facing = tx >= m.x ? 'right' : 'left';
  m.x = tx;
  m.sprite.setSheet('ladder-climb', {
    sequence: [0, 1, 2, 3],
    loop: true,
    facing: m.facing,
    scale: getScale(m.id) * 0.96,
    speed: 1,
  });
  return true;
}

/** Transitions a card actor horizontally across columns using a clean parabolic jump arc. */
function startJumpArc(m, targetLedge, targetOff) {
  if (!stageRef) return false;
  const box = stageRef.look(targetLedge);
  if (!box) return false;
  const tx = box.left + targetOff;
  const ty = box.top;
  const dist = Math.hypot(tx - m.x, ty - m.y);
  if (dist < 24) return false;

  removeClimbRail(m);
  attachToLayer(m, 'screen');
  m.el.classList.add('is-climbing');
  m.ledge = null;
  m.facing = tx >= m.x ? 'right' : 'left';
  m.sprite.setFacing(m.facing);
  m.sprite.pause(); // hold clean mid-leap frame without firing impact triggers mid-air
  m.climb = {
    mode: 'jump',
    sx: m.x,
    sy: m.y,
    tx,
    ty,
    arc: Math.min(110, 48 + Math.abs(tx - m.x) * 0.14),
    targetLedge,
    targetOff,
    t: 0,
    dur: Math.max(580, Math.min(1050, dist * 1.65)),
  };
  return true;
}

/** Same column (vertical row change) uses the ladder; different column jumps across. */
function startMoveToCard(m, targetLedge, targetOff) {
  if (!stageRef) return false;
  const box = stageRef.look(targetLedge);
  if (!box) return false;
  const tx = box.left + targetOff;
  const ty = box.top;
  const dx = Math.abs(tx - m.x);
  const dy = Math.abs(ty - m.y);
  if (Math.hypot(dx, dy) < 24) return false;

  if (dx <= 115 && dy > 45) {
    return startLadderClimb(m, targetLedge, targetOff);
  }
  return startJumpArc(m, targetLedge, targetOff);
}

function finishMove(m) {
  const wasJump = m.climb && m.climb.mode === 'jump';
  removeClimbRail(m);
  m.el.classList.remove('is-climbing');
  const { targetLedge, targetOff } = m.climb;
  m.climb = null;
  const box = stageRef && stageRef.look(targetLedge);
  if (box) {
    m.ledge = targetLedge;
    m.off = targetOff;
    m.x = box.left + m.off;
    m.y = box.top;
    attachToLayer(m, 'page');
    animateCardHit(targetLedge.el, 'dent', 1);
    if (wasJump) {
      spawnParticle(m.x - 10, m.y - 4, '●', 'rgba(148,163,184,0.65)', -16, -12, 360, 0.7);
      spawnParticle(m.x + 10, m.y - 4, '●', 'rgba(148,163,184,0.65)', 16, -12, 360, 0.7);
    }
  } else {
    m.y = getFloorTop();
    attachToLayer(m, 'screen');
  }

  m.sprite.play();
  m.sprite.setSheet(m.id, {
    loop: true,
    facing: m.facing,
    scale: getScale(m.id),
    frameHolds: HOLDS[m.id] || null,
  });
  m.roamTimer = rnd(9500, 15000);
}

function handleImpact(m, frame, spec) {
  if (stageRef && stageRef.show || m.climb) return;
  const rect = m.el.getBoundingClientRect();
  if (rect.bottom < 0 || rect.top > window.innerHeight || rect.right < 0 || rect.left > window.innerWidth) {
    return;
  }
  const dir = m.sprite.getFacing() === 'right' ? 1 : -1;
  const cx = rect.left + rect.width * 0.5;
  const bottom = rect.bottom;
  const srcEl = m.ledge && m.ledge.el ? m.ledge.el : null;

  if (spec.id === 'boxer' && frame === 3) {
    if (srcEl) animateCardHit(srcEl, 'recoil', dir);
    spawnParticle(cx + dir * rect.width * 0.25, bottom - rect.height * 0.55, 'WHAM!', '#e11d48', dir * 16, -24, 520, 0.9);
    spawnParticle(cx + dir * rect.width * 0.22, bottom - rect.height * 0.5, '✦', '#fbbf24', dir * 24, -12, 360, 0.95);
  } else if (spec.id === 'hammer-slam' && frame === 4) {
    if (srcEl) {
      animateCardHit(srcEl, 'dent', dir);
      if (m.hitCount % 2 === 0 && !isNearCrew(cx + dir * rect.width * 0.24, bottom - 3, 30)) {
        stampCrack(cx + dir * rect.width * 0.24, bottom - 3, 18, true);
      }
      m.hitCount += 1;
    }
    spawnParticle(cx + dir * rect.width * 0.26, bottom - 18, 'BAM!', '#fb923c', dir * 10, -30, 520, 0.88);
    spawnParticle(cx + dir * rect.width * 0.28, bottom - 8, '●', '#94a3b8', dir * 22, -20, 400, 0.75);
  } else if (spec.id === 'stone-throw' && frame === 5) {
    if (srcEl) animateCardHit(srcEl, 'recoil', -dir);
    launchBoulderAt(cx + dir * rect.width * 0.22, bottom - rect.height * 0.72, bottom, dir, srcEl);
  } else if (spec.id === 'rifle-fire' && frame === 4) {
    if (srcEl) animateCardHit(srcEl, 'recoil', -dir);
    fireTracerAt(cx + dir * rect.width * 0.45, bottom - rect.height * 0.62, dir, srcEl);
  } else if (spec.id === 'fight-footwork' && (frame === 3 || frame === 6)) {
    if (srcEl) animateCardHit(srcEl, 'shake', dir);
    spawnParticle(cx, bottom - rect.height * 0.62, frame === 6 ? 'KICK!' : '✦', '#a78bfa', dir * 12, -18, 460, 0.82);
  }
}

function setCyclistPhase(m, phase) {
  m.cyclePhase = phase;
  m.cycleTimer = 0;
  if (phase === 'ride') {
    m.sprite.setSheet('biking', {
      sequence: [0, 1],
      loop: true,
      facing: m.facing,
      scale: getScale('cyclist'),
      speed: 1,
    });
    m.rideDist = rnd(220, Math.max(260, window.innerWidth * 0.48));
  } else if (phase === 'dismount') {
    m.sprite.setSheet('bike-dismount', {
      sequence: [0, 1, 2, 3, 4, 5, 6, 7],
      loop: false,
      facing: m.facing,
      scale: getScale('cyclist'),
      frameHolds: { 0: 1.25, 7: 1.6 },
      onComplete: () => setCyclistPhase(m, 'rest'),
    });
  } else if (phase === 'rest') {
    m.sprite.pause();
    m.cycleTimer = rnd(2000, 3200);
  } else if (phase === 'mount') {
    m.sprite.play();
    m.sprite.setSheet('bike-dismount', {
      sequence: [7, 6, 5, 4, 3, 2, 1, 0],
      loop: false,
      facing: m.facing,
      scale: getScale('cyclist'),
      frameHolds: { 7: 1.2, 0: 1.3 },
      onComplete: () => {
        if (m.x < window.innerWidth * 0.25) m.facing = 'right';
        else if (m.x > window.innerWidth * 0.75) m.facing = 'left';
        else m.facing = Math.random() < 0.5 ? 'left' : 'right';
        setCyclistPhase(m, 'ride');
      },
    });
  }
}

function createMember(cfg, index) {
  const initialSheet = cfg.kind === 'cyclist' ? 'biking' : cfg.id;
  const spec = ROGUE_SHEETS[initialSheet];
  if (!spec) return null;

  const el = document.createElement('div');
  el.className = 'rogue-actor';
  el.dataset.rogueId = cfg.id;
  el.setAttribute('aria-hidden', 'true');
  el.style.filter = `drop-shadow(0 4px 10px ${spec.accent}3c)`;

  const startFacing = cfg.kind === 'cyclist'
    ? 'right'
    : index % 2 === 0
      ? 'right'
      : 'left';

  const sprite = createRogueSprite(el, {
    sheetId: initialSheet,
    scale: getScale(cfg.id),
    facing: startFacing,
    speed: 1,
  });

  const m = {
    id: cfg.id,
    kind: cfg.kind,
    halfW: cfg.halfW,
    spec,
    el,
    sprite,
    layer: '',
    ledge: null,
    off: 0,
    x: 100,
    y: getFloorTop(),
    facing: startFacing,
    hop: 0,
    lostMs: 0,
    roamTimer: rnd(10000, 18000) + index * 2500,
    hitCount: 0,
    cyclePhase: 'ride',
    cycleTimer: 0,
    rideDist: 0,
    climb: null,
    rail: null,
    drag: null,
  };

  sprite.onImpact((frame, s) => handleImpact(m, frame, s));
  sprite.preload('ladder-climb');

  if (cfg.kind === 'cyclist') {
    sprite.preload('bike-dismount');
    m.x = Math.max(80, window.innerWidth * 0.14);
    m.y = getFloorTop();
    attachToLayer(m, 'screen');
    setCyclistPhase(m, 'ride');
  } else {
    sprite.setSheet(cfg.id, {
      loop: true,
      facing: startFacing,
      scale: getScale(cfg.id),
      frameHolds: HOLDS[cfg.id] || null,
      startFrame: index % spec.frames,
    });
    const spot = findOpenCardSpot(m, cfg.kind === 'card-wide');
    if (spot) {
      m.ledge = spot.ledge;
      m.off = spot.off;
      m.x = spot.ledge.box.left + spot.off;
      m.y = spot.ledge.box.top;
      attachToLayer(m, 'page');
    } else {
      m.x = 90 + index * Math.max(100, (window.innerWidth - 180) / SQUAD.length);
      m.y = getFloorTop();
      attachToLayer(m, 'screen');
    }
  }

  el.addEventListener('pointerdown', (e) => {
    if (e.button && e.button !== 0 || m.climb) return;
    e.preventDefault();
    m.drag = { startX: e.clientX, startY: e.clientY, originX: m.x, originY: m.y, moved: false };
    el.classList.add('is-held');
    el.setPointerCapture(e.pointerId);
    attachToLayer(m, 'screen');
    m.ledge = null;
  });
  el.addEventListener('pointermove', (e) => {
    if (!m.drag) return;
    const dx = e.clientX - m.drag.startX;
    const dy = e.clientY - m.drag.startY;
    if (Math.hypot(dx, dy) > 5) m.drag.moved = true;
    m.x = Math.max(24, Math.min(window.innerWidth - 24, m.drag.originX + dx));
    m.y = Math.max(70, Math.min(getFloorTop(), m.drag.originY + dy));
    if (Math.abs(dx) > 6) {
      m.facing = dx > 0 ? 'right' : 'left';
      m.sprite.setFacing(m.facing);
    }
    placeMember(m);
  });
  el.addEventListener('pointerup', () => {
    if (!m.drag) return;
    const wasClick = !m.drag.moved;
    m.drag = null;
    el.classList.remove('is-held');
    if (wasClick) {
      m.hop = 0.02;
      const r = el.getBoundingClientRect();
      spawnParticle(r.left + r.width * 0.5, r.top + 8, '✦', m.spec.accent, (Math.random() - 0.5) * 26, -24, 460, 1.1);
    }
    if (stageRef && stageRef.below) {
      const under = stageRef.below(m.x, m.y - 10);
      if (under && under.el && m.kind !== 'cyclist') {
        m.ledge = under;
        const cw = under.box.right - under.box.left;
        m.off = Math.max(36, Math.min(cw - 36, m.x - under.box.left));
        m.y = under.box.top;
        attachToLayer(m, 'page');
        animateCardHit(under.el, 'dent', 1);
      } else {
        m.ledge = null;
        m.y = getFloorTop();
        attachToLayer(m, 'screen');
      }
    } else {
      m.y = getFloorTop();
      attachToLayer(m, 'screen');
    }
    syncStageRogues();
  });
  el.addEventListener('pointercancel', () => {
    m.drag = null;
    el.classList.remove('is-held');
  });

  placeMember(m);
  return m;
}

function enforceSeparation(m, dt) {
  if (!m.ledge || !m.ledge.el || !stageRef || m.drag || m.climb) return;
  const box = stageRef.look(m.ledge);
  if (!box) return;
  const cw = box.right - box.left;
  const minOff = Math.min(cw * 0.45, Math.max(36, m.halfW * 0.72));
  const maxOff = cw - minOff;
  let pushX = 0;

  if (stageRef.cast) {
    for (const who of stageRef.cast) {
      if (who.away || who.ledge !== m.ledge) continue;
      const dist = m.off - who.off;
      const minGap = m.halfW + (who.wide || 40) * 0.5 + 18;
      if (Math.abs(dist) < minGap) {
        const dir = dist === 0 ? (m.off > cw * 0.5 ? 1 : -1) : Math.sign(dist);
        pushX += dir * (minGap - Math.abs(dist)) * 0.1;
      }
    }
  }
  for (const other of members) {
    if (other === m || other.ledge !== m.ledge) continue;
    const dist = m.off - other.off;
    const minGap = m.halfW + other.halfW + 18;
    if (Math.abs(dist) < minGap) {
      const dir = dist === 0 ? 1 : Math.sign(dist);
      pushX += dir * (minGap - Math.abs(dist)) * 0.08;
    }
  }

  if (Math.abs(pushX) > 0.2) {
    const nextOff = Math.max(minOff, Math.min(maxOff, m.off + pushX * (dt / TICK_MS)));
    m.off = nextOff;
    m.x = box.left + m.off;
  }
}

function tickFrame(ts) {
  if (!active) {
    rafId = 0;
    return;
  }
  const dt = Math.min(64, lastTs ? ts - lastTs : TICK_MS);
  lastTs = ts;
  const filmOn = !!(stageRef && stageRef.show);
  const floorTop = getFloorTop();
  const minEdge = Math.max(58, window.innerWidth * 0.07);
  const maxEdge = window.innerWidth - Math.max(130, window.innerWidth * 0.14);

  smokeTick += dt;
  if (smokeTick > 560 && !filmOn && marks.length) {
    smokeTick = 0;
    const fires = document.querySelectorAll('.rogue-fire');
    if (fires.length) {
      const pick = fires[Math.floor(Math.random() * fires.length)];
      const r = pick.getBoundingClientRect();
      if (r.top > 0 && r.bottom < window.innerHeight && r.left > 0 && r.right < window.innerWidth) {
        spawnParticle(r.left + r.width * 0.5, r.top, '•', 'rgba(148,163,184,0.72)', rnd(-9, 9), -24, 720, 0.85);
      }
    }
  }

  for (const m of members) {
    m.el.classList.toggle('is-hidden', filmOn || leaving);

    if (m.hop > 0) {
      m.hop += dt / 320;
      if (m.hop >= 1) m.hop = 0;
    }

    if (m.climb) {
      m.climb.t += dt;
      const u = Math.min(1, m.climb.t / m.climb.dur);
      const tBox = stageRef && stageRef.look(m.climb.targetLedge);
      const tx = tBox ? tBox.left + m.climb.targetOff : m.climb.tx;
      const ty = tBox ? tBox.top : m.climb.ty;
      if (m.climb.mode === 'jump') {
        m.x = m.climb.sx + (tx - m.climb.sx) * u;
        m.y = m.climb.sy + (ty - m.climb.sy) * u - 4 * m.climb.arc * u * (1 - u);
      } else {
        m.x = tx;
        m.y = m.climb.sy + (ty - m.climb.sy) * u;
        if (m.rail && stageRef) {
          const topY = Math.min(m.climb.sy, ty);
          const botY = Math.max(m.climb.sy, ty);
          m.rail.style.left = `${(tx + stageRef.scroll.x - 12).toFixed(1)}px`;
          m.rail.style.top = `${(topY + stageRef.scroll.y).toFixed(1)}px`;
          m.rail.style.height = `${Math.max(40, botY - topY).toFixed(1)}px`;
        }
      }
      if (u >= 1) finishMove(m);
    } else if (!m.drag) {
      if (m.kind === 'cyclist') {
        m.y = floorTop;
        if (m.cyclePhase === 'ride') {
          const step = (window.innerWidth < 640 ? 0.78 : 1.05) * (dt / TICK_MS);
          m.x += (m.facing === 'right' ? 1 : -1) * step;
          m.rideDist -= step;
          if (m.x >= maxEdge) {
            m.x = maxEdge;
            m.facing = 'left';
            setCyclistPhase(m, 'dismount');
          } else if (m.x <= minEdge) {
            m.x = minEdge;
            m.facing = 'right';
            setCyclistPhase(m, 'dismount');
          } else if (m.rideDist <= 0) {
            setCyclistPhase(m, 'dismount');
          }
        } else if (m.cyclePhase === 'rest') {
          m.cycleTimer -= dt;
          if (m.cycleTimer <= 0) setCyclistPhase(m, 'mount');
        }
      } else if (m.ledge && m.ledge.el && stageRef) {
        const box = stageRef.look(m.ledge);
        if (!box) {
          m.ledge = null;
          m.y = floorTop;
          attachToLayer(m, 'screen');
        } else {
          enforceSeparation(m, dt);
          m.x = box.left + m.off;
          m.y = box.top;

          if (!isCardVisible(box)) {
            m.lostMs += dt;
            if (m.lostMs > 1800) {
              m.lostMs = 0;
              const nextSpot = findOpenCardSpot(m, m.kind === 'card-wide', m.ledge);
              if (nextSpot) startMoveToCard(m, nextSpot.ledge, nextSpot.off);
            }
          } else {
            m.lostMs = 0;
            m.roamTimer -= dt;
            if (m.roamTimer <= 0) {
              m.roamTimer = rnd(11000, 17000);
              const nextSpot = findOpenCardSpot(m, m.kind === 'card-wide', m.ledge);
              if (nextSpot) startMoveToCard(m, nextSpot.ledge, nextSpot.off);
            }
          }
        }
      } else {
        m.y = floorTop;
      }
    }

    if (!m.climb) m.sprite.setScale(getScale(m.id));
    m.sprite.tick(dt);
    placeMember(m);
  }

  syncStageRogues();
  rafId = requestAnimationFrame(tickFrame);
}

function cleanup() {
  active = false;
  leaving = false;
  if (rafId) cancelAnimationFrame(rafId);
  rafId = 0;
  for (const m of members) {
    removeClimbRail(m);
    m.sprite.destroy();
    m.el.remove();
  }
  members = [];
  if (stageRef) stageRef.rogues = [];
  clearMarks();
  if (fallbackLayer) {
    fallbackLayer.remove();
    fallbackLayer = null;
  }
  document.documentElement.classList.remove('rogue-out');
  document.dispatchEvent(new CustomEvent('cfd:rogue', { detail: { out: false } }));
}

function come(stage) {
  if (stage) stageRef = stage;
  if (active) {
    leaving = false;
    return;
  }
  injectStyle();
  active = true;
  leaving = false;
  document.documentElement.classList.add('rogue-out');

  members = [];
  for (let i = 0; i < SQUAD.length; i++) {
    const m = createMember(SQUAD[i], i);
    if (m) members.push(m);
  }
  syncStageRogues();

  lastTs = 0;
  document.dispatchEvent(new CustomEvent('cfd:rogue', { detail: { out: true } }));
  rafId = requestAnimationFrame(tickFrame);
}

function go() {
  if (!active || leaving) return;
  leaving = true;
  for (const m of members) {
    removeClimbRail(m);
    m.el.classList.add('is-hidden');
  }
  clearMarks();
  setTimeout(cleanup, 320);
}

function play(actionId) {
  const mapped =
    actionId === 'biking' || actionId === 'bike-dismount' ? 'cyclist' : actionId;
  if (!active) come(stageRef);
  const found = members.find((m) => m.id === mapped);
  if (found) {
    found.hop = 0.02;
    if (found.kind === 'cyclist' && actionId === 'bike-dismount') {
      setCyclistPhase(found, 'dismount');
    }
    found.el.scrollIntoView?.({ behavior: 'smooth', block: 'center' });
  }
}

const api = {
  come,
  go,
  play,
  toggle(stage) {
    if (active) go();
    else come(stage);
  },
  isActive: () => active,
  sheets: Object.keys(ROGUE_SHEETS),
};

if (typeof window !== 'undefined') {
  window.cfdRogue = api;
}

export default api;
