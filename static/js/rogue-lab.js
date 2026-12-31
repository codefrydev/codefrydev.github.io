/**
 * Interactive preview playground for the 7 Rogue character sprite sheets.
 * Loaded only on /rogue/ (noindex unlisted test page).
 */
import { createRogueSprite, ROGUE_IDS, ROGUE_SHEETS } from './crew/rogue-sprite.js';

function init() {
  const stage = document.getElementById('rogue-stage');
  const stageWrap = document.getElementById('rogue-stage-wrap');
  const tabs = document.getElementById('rogue-tabs');
  const metaEl = document.getElementById('rogue-meta');
  const playBtn = document.getElementById('rogue-play');
  const prevBtn = document.getElementById('rogue-prev');
  const nextBtn = document.getElementById('rogue-next');
  const flipBtn = document.getElementById('rogue-flip');
  const cruiseBtn = document.getElementById('rogue-cruise');
  const bgBtn = document.getElementById('rogue-bg');
  const guidesBtn = document.getElementById('rogue-guides');
  const speedInput = document.getElementById('rogue-speed');
  const speedVal = document.getElementById('rogue-speed-val');
  const scrub = document.getElementById('rogue-scrub');
  const frameReadout = document.getElementById('rogue-frame-readout');
  const summonBtn = document.getElementById('rogue-summon');
  const impactBadge = document.getElementById('rogue-impact');

  if (!stage || !tabs) return;

  let currentId = ROGUE_IDS[0];
  let facing = 'right';
  let cruiseOnly = false;
  let playing = true;
  let impactTimer = 0;

  const sprite = createRogueSprite(stage, {
    sheetId: currentId,
    scale: 1,
    facing,
    speed: 1,
  });

  function updateReadout(frame) {
    const spec = sprite.getSheet();
    frameReadout.textContent = `${frame + 1} / ${spec.frames}`;
    scrub.max = String(spec.frames - 1);
    scrub.value = String(frame);
  }

  function flashImpact() {
    if (!impactBadge) return;
    impactBadge.classList.add('is-hit');
    clearTimeout(impactTimer);
    impactTimer = setTimeout(() => impactBadge.classList.remove('is-hit'), 260);
  }

  sprite.onFrame((frame) => updateReadout(frame));
  sprite.onImpact(() => flashImpact());

  function selectSheet(id) {
    currentId = id;
    const spec = ROGUE_SHEETS[id];
    const seq = id === 'biking' && cruiseOnly && spec.cruiseSequence ? spec.cruiseSequence : null;
    sprite.setSheet(id, { sequence: seq, loop: true, facing, scale: 1 });
    if (playing) sprite.play();
    else sprite.pause();

    tabs.querySelectorAll('button').forEach((btn) => {
      const active = btn.dataset.sheet === id;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });

    if (cruiseBtn) {
      cruiseBtn.hidden = !spec.cruiseSequence;
      cruiseBtn.setAttribute('aria-pressed', String(cruiseOnly));
    }

    metaEl.innerHTML =
      `<strong>${spec.label}</strong> · ${spec.frames} frames · ${spec.cellW}×${spec.cellH}px · ` +
      `${spec.fps} fps · native facing: <code>${spec.nativeFacing}</code> · ` +
      `${(spec.bytes / 1024).toFixed(1)} KB WebP` +
      (spec.impactFrames.length ? ` · impact frames: <code>[${spec.impactFrames.join(', ')}]</code>` : '') +
      `<br><span class="rogue-desc">${spec.description}</span>`;

    updateReadout(sprite.getFrame());
  }

  // Build sheet selector tabs
  ROGUE_IDS.forEach((id) => {
    const spec = ROGUE_SHEETS[id];
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'rogue-tab';
    btn.dataset.sheet = id;
    btn.textContent = spec.label;
    btn.addEventListener('click', () => selectSheet(id));
    tabs.appendChild(btn);
  });

  // Preload all sheets in background for instant tab switching
  ROGUE_IDS.forEach((id) => sprite.preload(id));

  playBtn.addEventListener('click', () => {
    playing = !playing;
    if (playing) sprite.play();
    else sprite.pause();
    playBtn.textContent = playing ? 'Pause' : 'Play';
    playBtn.setAttribute('aria-pressed', String(playing));
  });

  prevBtn.addEventListener('click', () => {
    playing = false;
    sprite.pause();
    playBtn.textContent = 'Play';
    sprite.setFrame(sprite.getSequenceIndex() - 1);
  });

  nextBtn.addEventListener('click', () => {
    playing = false;
    sprite.pause();
    playBtn.textContent = 'Play';
    sprite.setFrame(sprite.getSequenceIndex() + 1);
  });

  scrub.addEventListener('input', () => {
    playing = false;
    sprite.pause();
    playBtn.textContent = 'Play';
    sprite.setFrame(Number(scrub.value));
  });

  flipBtn.addEventListener('click', () => {
    facing = facing === 'right' ? 'left' : 'right';
    sprite.setFacing(facing);
    flipBtn.textContent = `Facing: ${facing === 'right' ? 'Right →' : '← Left'}`;
  });

  cruiseBtn.addEventListener('click', () => {
    cruiseOnly = !cruiseOnly;
    cruiseBtn.textContent = cruiseOnly ? 'Mode: Side Cruise (2f)' : 'Mode: All 8 Angles';
    selectSheet(currentId);
  });

  bgBtn.addEventListener('click', () => {
    const dark = stageWrap.classList.toggle('is-dark');
    bgBtn.textContent = dark ? 'Stage: Dark' : 'Stage: Light';
    bgBtn.setAttribute('aria-pressed', String(dark));
  });

  guidesBtn.addEventListener('click', () => {
    const on = stageWrap.classList.toggle('show-guides');
    guidesBtn.setAttribute('aria-pressed', String(on));
  });

  speedInput.addEventListener('input', () => {
    const s = Number(speedInput.value);
    sprite.setSpeed(s);
    speedVal.textContent = `${s.toFixed(2)}×`;
  });

  if (summonBtn) {
    summonBtn.addEventListener('click', () => {
      if (window.cfdRogue) {
        window.cfdRogue.play(currentId);
        return;
      }
      const src = summonBtn.dataset.rogue;
      if (!src) return;
      const script = document.createElement('script');
      script.src = src;
      script.onload = () => window.cfdRogue && window.cfdRogue.play(currentId);
      document.body.appendChild(script);
    });
  }

  selectSheet(currentId);

  let last = performance.now();
  function loop(ts) {
    const dt = Math.min(64, ts - last);
    last = ts;
    sprite.tick(dt);
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
