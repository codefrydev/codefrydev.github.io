/**
 * Reusable horizontal-strip WebP sprite-sheet player for the Rogue character.
 *
 * Supports:
 * - Frame-accurate playback with speed multiplier & custom frame sequences (e.g. biking cruise)
 * - Automatic horizontal mirroring respecting each sheet's nativeFacing
 * - Impact-frame callbacks (onImpact) for card shakes, dust, rock throws, muzzle sparks
 * - Built-in prefers-reduced-motion fallback (holds on a clear key pose)
 */
import atlas from './rogue-atlas.json';

export const ROGUE_ATLAS = atlas;
export const ROGUE_SHEETS = atlas.sheets;
export const ROGUE_IDS = Object.keys(atlas.sheets);

const REDUCED_MOTION =
  typeof window !== 'undefined' && window.matchMedia
    ? window.matchMedia('(prefers-reduced-motion: reduce)')
    : { matches: false };

/**
 * Creates a sprite DOM element and controller inside `parent`.
 * Rendering uses CSS background-position on a crisp WebP horizontal strip.
 */
export function createRogueSprite(parent, { sheetId = 'boxer', scale = 0.55, facing = 'right', speed = 1 } = {}) {
  const root = document.createElement('div');
  root.className = 'rogue-sprite';
  root.setAttribute('aria-hidden', 'true');
  root.style.position = 'relative';
  root.style.transformOrigin = '50% 100%';
  root.style.willChange = 'transform, background-position';
  root.style.backgroundRepeat = 'no-repeat';
  root.style.pointerEvents = 'none';

  if (parent) parent.appendChild(root);

  let current = null;
  let frameIdx = 0; // position inside active sequence
  let sequence = null;
  let frameHolds = null; // optional map: actualFrameIndex -> duration multiplier
  let playing = true;
  let looping = true;
  let accMs = 0;
  let curScale = scale;
  let curFacing = facing;
  let curSpeed = speed;
  let onFrame = null;
  let onImpact = null;
  let onComplete = null;
  let lastEmittedFrame = -1;
  let finished = false;

  const preloaded = new Set();
  function preload(id) {
    const spec = ROGUE_SHEETS[id];
    if (!spec || preloaded.has(spec.src) || typeof Image === 'undefined') return;
    preloaded.add(spec.src);
    const img = new Image();
    img.src = spec.src;
  }

  function applyTransform() {
    if (!current) return;
    const flip = curFacing !== current.nativeFacing ? -1 : 1;
    root.style.transform = `scaleX(${flip})`;
  }

  function applyFrame() {
    if (!current) return;
    const actualFrame = sequence ? sequence[frameIdx % sequence.length] : frameIdx;
    const dispW = current.cellW * curScale;
    const dispH = current.cellH * curScale;
    root.style.width = `${dispW.toFixed(1)}px`;
    root.style.height = `${dispH.toFixed(1)}px`;
    root.style.backgroundSize = `${(current.sheetW * curScale).toFixed(1)}px ${(current.sheetH * curScale).toFixed(1)}px`;
    root.style.backgroundPosition = `${(-actualFrame * dispW).toFixed(1)}px 0px`;

    if (actualFrame !== lastEmittedFrame) {
      lastEmittedFrame = actualFrame;
      if (onFrame) onFrame(actualFrame, current);
      if (onImpact && current.impactFrames && current.impactFrames.includes(actualFrame)) {
        onImpact(actualFrame, current);
      }
    }
  }

  function setSheet(id, opts = {}) {
    const spec = ROGUE_SHEETS[id] || ROGUE_SHEETS.boxer;
    current = spec;
    sequence = opts.sequence || null;
    frameHolds = opts.frameHolds || null;
    looping = opts.loop !== undefined ? opts.loop : spec.loop;
    frameIdx = opts.startFrame || 0;
    accMs = 0;
    lastEmittedFrame = -1;
    finished = false;
    onComplete = opts.onComplete || null;
    if (opts.facing) curFacing = opts.facing;
    if (opts.scale !== undefined) curScale = opts.scale;
    if (opts.speed !== undefined) curSpeed = opts.speed;

    preload(spec.id);
    root.style.backgroundImage = `url("${spec.src}")`;
    applyTransform();
    applyFrame();
    return spec;
  }

  function tick(dtMs) {
    if (!current || !playing || finished || REDUCED_MOTION.matches) return;
    const baseDur = 1000 / Math.max(0.5, current.fps * curSpeed);
    const activeFrame = sequence ? sequence[frameIdx % sequence.length] : frameIdx;
    const holdMult = frameHolds && frameHolds[activeFrame] ? frameHolds[activeFrame] : 1;
    const frameDur = baseDur * holdMult;
    accMs += dtMs;
    if (accMs < frameDur) return;

    accMs -= frameDur;
    // Cap to 1 step per tick when holds are active so impact/hold beats never skip
    const total = sequence ? sequence.length : current.frames;
    if (frameIdx + 1 < total) {
      frameIdx += 1;
      applyFrame();
    } else if (looping) {
      frameIdx = 0;
      lastEmittedFrame = -1;
      applyFrame();
    } else {
      finished = true;
      if (onComplete) {
        const cb = onComplete;
        onComplete = null;
        cb(current);
      }
    }
  }

  function setFrame(idx) {
    if (!current) return;
    const total = sequence ? sequence.length : current.frames;
    frameIdx = ((idx % total) + total) % total;
    accMs = 0;
    lastEmittedFrame = -1;
    finished = false;
    applyFrame();
  }

  setSheet(sheetId, { scale, facing, speed });

  return {
    el: root,
    preload,
    setSheet,
    tick,
    setFrame,
    play() {
      playing = true;
      finished = false;
    },
    pause() {
      playing = false;
    },
    isPlaying: () => playing && !finished,
    getSheet: () => current,
    getFrame: () => (sequence ? sequence[frameIdx % sequence.length] : frameIdx),
    getSequenceIndex: () => frameIdx,
    getSize: () => ({
      w: current ? current.cellW * curScale : 0,
      h: current ? current.cellH * curScale : 0,
    }),
    setFacing(next) {
      curFacing = next === 'left' ? 'left' : 'right';
      applyTransform();
    },
    getFacing: () => curFacing,
    setScale(next) {
      curScale = next;
      applyFrame();
    },
    setSpeed(next) {
      curSpeed = next;
    },
    onFrame(fn) {
      onFrame = fn;
    },
    onImpact(fn) {
      onImpact = fn;
    },
    destroy() {
      root.remove();
    },
  };
}
