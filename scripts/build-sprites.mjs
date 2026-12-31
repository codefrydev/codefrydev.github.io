/**
 * Converts raw solid-white sprite-sheet PNGs from assets-src/rogue/ into
 * transparent, foot-aligned, horizontal-strip WebP atlases in static/images/rogue/
 * plus a metadata manifest at static/js/crew/rogue-atlas.json.
 *
 * Uses:
 * - Border-seeded white background flood-fill + pure-white pocket removal
 * - 1px soft de-halo pass for crisp dark-mode edges
 * - Whitespace projection (row/col gap detection) so uneven grids never clip
 * - Per-sheet outfit/hair shade recoloring (natural skin tones & props preserved!)
 *
 * Run: npm run build:sprites
 */
import { mkdirSync, writeFileSync, existsSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';
import sharp from 'sharp';

const __dir = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dir, '..');
const srcDir = resolve(root, 'assets-src/rogue');
const outDir = resolve(root, 'static/images/rogue');
const atlasPath = resolve(root, 'static/js/crew/rogue-atlas.json');

/**
 * Recolor palettes keep skin shading & realistic props intact while giving
 * each action character a distinct bodysuit & hair shade aligned with the site crew.
 * suit: [r, g, b] target midtone (modulated by original pixel luminance)
 * hair: [r, g, b] target midtone (modulated by original pixel luminance)
 * suitMaxY: normalized max Y (0..1 of trimmed frame) to avoid recoloring ground props like tires
 * duo: optional split recolor for two-character sheets (left vs right of midpoint)
 */
const SHEETS = [
  {
    id: 'boxer',
    label: 'Bag Kick',
    file: 'boxer-bag.jpg',
    cols: 2,
    rows: 4,
    targetH: 256,
    fps: 3.8,
    loop: true,
    nativeFacing: 'right',
    mode: 'action',
    impactFrames: [3],
    accent: '#e11d48',
    palette: { suit: [175, 34, 72], hair: [72, 26, 42], suitMaxY: 0.72, maxSuitVal: 86, suitComponents: 'largest' },
    description: 'Stance, knee chamber, heavy side kick into punching bag, bag swing & reset.',
  },
  {
    id: 'ladder-climb',
    label: 'Ladder Climb',
    file: 'ladder-climb.jpg',
    cols: 4,
    rows: 2,
    targetH: 256,
    fps: 4.2,
    loop: true,
    nativeFacing: 'left',
    mode: 'transition',
    cruiseSequence: [0, 1, 2, 3],
    impactFrames: [],
    accent: '#64748b',
    palette: { suit: [56, 72, 98], hair: [58, 28, 46], suitMaxY: 0.68, maxSuitVal: 88 },
    description: 'Side and rear ladder climbing cycle used when moving between card rows.',
  },
  {
    id: 'biking',
    label: 'Bike Ride',
    file: '12-Biking.png',
    cols: 2,
    rows: 4,
    targetH: 256,
    fps: 3.4,
    loop: true,
    nativeFacing: 'right',
    mode: 'cycle',
    cruiseSequence: [0, 1],
    impactFrames: [],
    accent: '#0d9488',
    palette: { suit: [18, 134, 128], hair: [48, 32, 42], suitMaxY: 0.56 },
    description: 'Side-profile cruising plus 3/4, front, back, sprint, and isometric angles.',
  },
  {
    id: 'bike-dismount',
    label: 'Bike Dismount',
    file: '16-Bike-dismount.png',
    cols: 2,
    rows: 4,
    targetH: 256,
    fps: 3.2,
    loop: false,
    nativeFacing: 'right',
    mode: 'transition',
    impactFrames: [3],
    accent: '#0d9488',
    palette: { suit: [18, 134, 128], hair: [48, 32, 42], suitMaxY: 0.58 },
    description: 'Stopping, stepping off, standing beside, and walking the bicycle.',
  },
  {
    id: 'stone-throw',
    label: 'Boulder Throw',
    file: '41-Heavy-stone-throw.png',
    cols: 4,
    rows: 2,
    targetH: 256,
    fps: 3.6,
    loop: true,
    nativeFacing: 'right',
    mode: 'action',
    impactFrames: [5, 6],
    accent: '#2563eb',
    palette: { suit: [44, 102, 206], hair: [30, 34, 58], suitMaxY: 1.0, maxSuitVal: 86, maxBlueLead: 10 },
    description: 'Lift heavy boulder, wind up, launch it overhead, and recover.',
  },
  {
    id: 'rifle-fire',
    label: 'Rifle Fire',
    file: '42-Rifle-fire.png',
    cols: 4,
    rows: 2,
    targetH: 256,
    fps: 3.4,
    loop: true,
    nativeFacing: 'right',
    mode: 'action',
    impactFrames: [4],
    accent: '#16a34a',
    palette: { suit: [48, 134, 86], hair: [68, 42, 26], suitMaxY: 0.72, maxSuitVal: 84, suitComponents: 'largest' },
    description: 'Carry, kneel, aim, muzzle-flash shot, recoil smoke, and stand.',
  },
  {
    id: 'hammer-slam',
    label: 'Hammer Slam',
    file: '43-Hammer-slam.png',
    cols: 2,
    rows: 4,
    targetH: 256,
    fps: 3.8,
    loop: true,
    nativeFacing: 'right',
    mode: 'action',
    impactFrames: [4, 5],
    accent: '#ea580c',
    palette: { suit: [204, 72, 26], hair: [110, 34, 24], suitMaxY: 0.66, maxSuitVal: 88, suitComponents: 'largest' },
    description: 'Overhead sledgehammer slam onto a heavy tire with impact bounce.',
  },
  {
    id: 'fight-footwork',
    label: 'Sparring Duo',
    file: '51-Fight-footwork.png',
    cols: 2,
    rows: 4,
    targetH: 256,
    fps: 3.4,
    loop: true,
    nativeFacing: 'left',
    mode: 'duo',
    impactFrames: [2, 3, 6],
    accent: '#7c3aed',
    palette: {
      duo: {
        left: { suit: [122, 62, 208], hair: [58, 28, 92] },
        right: { suit: [18, 148, 140], hair: [32, 48, 62] },
      },
      suitMaxY: 1.0,
    },
    description: 'Two-character sparring footwork: guard, circle, duck, counter, block.',
  },
];

const clampByte = (v) => (v < 0 ? 0 : v > 255 ? 255 : Math.round(v));

function isExteriorWhite(r, g, b) {
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  return min >= 224 && max - min <= 18;
}

function isInteriorPureWhite(r, g, b) {
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  return min >= 244 && max - min <= 10;
}

function stripWhiteBackground(rgba, width, height) {
  const total = width * height;
  const visited = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  const push = (idx) => {
    if (visited[idx]) return;
    const o = idx * 4;
    if (!isExteriorWhite(rgba[o], rgba[o + 1], rgba[o + 2])) return;
    visited[idx] = 1;
    queue[tail++] = idx;
  };

  for (let x = 0; x < width; x++) {
    push(x);
    push((height - 1) * width + x);
  }
  for (let y = 0; y < height; y++) {
    push(y * width);
    push(y * width + (width - 1));
  }

  while (head < tail) {
    const idx = queue[head++];
    const o = idx * 4;
    rgba[o + 3] = 0;
    const x = idx % width;
    const y = (idx - x) / width;
    if (x > 0) push(idx - 1);
    if (x < width - 1) push(idx + 1);
    if (y > 0) push(idx - width);
    if (y < height - 1) push(idx + width);
  }

  for (let i = 0; i < total; i++) {
    const o = i * 4;
    if (rgba[o + 3] === 0) continue;
    if (isInteriorPureWhite(rgba[o], rgba[o + 1], rgba[o + 2])) {
      rgba[o + 3] = 0;
    }
  }

  const nextAlpha = new Uint8Array(total);
  for (let i = 0; i < total; i++) nextAlpha[i] = rgba[i * 4 + 3];

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = y * width + x;
      const o = idx * 4;
      if (rgba[o + 3] === 0) continue;

      let touchesBg = false;
      if (x > 0 && rgba[(idx - 1) * 4 + 3] === 0) touchesBg = true;
      else if (x < width - 1 && rgba[(idx + 1) * 4 + 3] === 0) touchesBg = true;
      else if (y > 0 && rgba[(idx - width) * 4 + 3] === 0) touchesBg = true;
      else if (y < height - 1 && rgba[(idx + width) * 4 + 3] === 0) touchesBg = true;

      if (!touchesBg) continue;

      const r = rgba[o];
      const g = rgba[o + 1];
      const b = rgba[o + 2];
      const max = Math.max(r, g, b);
      const min = Math.min(r, g, b);
      const lum = 0.299 * r + 0.587 * g + 0.114 * b;
      const sat = max - min;

      if (lum >= 200 && sat <= 32) {
        const t = Math.max(0, Math.min(1, (255 - lum) / 58));
        nextAlpha[idx] = clampByte(t * 215);
        const pull = 0.8 + t * 0.2;
        rgba[o] = clampByte(r * pull);
        rgba[o + 1] = clampByte(g * pull);
        rgba[o + 2] = clampByte(b * pull);
      }
    }
  }

  for (let i = 0; i < total; i++) {
    rgba[i * 4 + 3] = nextAlpha[i];
  }
}

/**
 * Applies a luminance-preserving tint to the bodysuit and hair pixels
 * of a single trimmed frame while leaving warm skin tones and props untouched.
 */
function recolorFrame(rgba, width, height, palette) {
  if (!palette) return;
  const maxSuitY = Math.floor(height * (palette.suitMaxY ?? 1.0));
  const maxSuitVal = palette.maxSuitVal ?? 94;
  const maxBlueLead = palette.maxBlueLead ?? 24;
  const total = width * height;

  // For duo sparring frames, find the lowest-density X column near the middle
  // to split the left and right fighters cleanly.
  let splitX = Math.floor(width / 2);
  if (palette.duo) {
    let bestCount = Infinity;
    const lo = Math.floor(width * 0.36);
    const hi = Math.floor(width * 0.64);
    for (let x = lo; x <= hi; x++) {
      let c = 0;
      for (let y = 0; y < height; y++) {
        if (rgba[(y * width + x) * 4 + 3] > 120) c++;
      }
      if (c < bestCount) {
        bestCount = c;
        splitX = x;
      }
    }
  }

  const hairMask = new Uint8Array(total);
  const suitMask = new Uint8Array(total);

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = y * width + x;
      const o = idx * 4;
      if (rgba[o + 3] < 40) continue;

      const r = rgba[o];
      const g = rgba[o + 1];
      const b = rgba[o + 2];
      const max = Math.max(r, g, b);
      const min = Math.min(r, g, b);
      const sat = max - min;
      const lum = 0.299 * r + 0.587 * g + 0.114 * b;

      if (lum > 118 || (r > 135 && r - b > 32)) continue;
      if (r > g + 22 && g > b + 10) continue;

      const isHair = lum < 102 && r - g >= 12 && r >= b + 4 && y < height * 0.62;
      if (isHair) {
        hairMask[idx] = 1;
        continue;
      }
      const isSuit =
        y <= maxSuitY &&
        max <= maxSuitVal &&
        sat <= 22 &&
        lum >= 16 &&
        lum <= 86 &&
        b - r <= maxBlueLead;
      if (isSuit) suitMask[idx] = 1;
    }
  }

  // Optional: keep only torso-zone suit components (or components >= 120px above the prop line)
  // so small disconnected props like hammer heads, rifle receivers, or barrels stay natural.
  let finalSuitMask = suitMask;
  if (palette.suitComponents === 'largest') {
    finalSuitMask = new Uint8Array(total);
    const seen = new Uint8Array(total);
    const queue = new Int32Array(total);
    const comps = [];
    for (let i = 0; i < total; i++) {
      if (!suitMask[i] || seen[i]) continue;
      let head = 0;
      let tail = 0;
      let sumX = 0;
      let sumY = 0;
      queue[tail++] = i;
      seen[i] = 1;
      const comp = [];
      while (head < tail) {
        const cur = queue[head++];
        comp.push(cur);
        const cx = cur % width;
        const cy = (cur - cx) / width;
        sumX += cx;
        sumY += cy;
        if (cx > 0 && suitMask[cur - 1] && !seen[cur - 1]) { seen[cur - 1] = 1; queue[tail++] = cur - 1; }
        if (cx < width - 1 && suitMask[cur + 1] && !seen[cur + 1]) { seen[cur + 1] = 1; queue[tail++] = cur + 1; }
        if (cy > 0 && suitMask[cur - width] && !seen[cur - width]) { seen[cur - width] = 1; queue[tail++] = cur - width; }
        if (cy < height - 1 && suitMask[cur + width] && !seen[cur + width]) { seen[cur + width] = 1; queue[tail++] = cur + width; }
      }
      comps.push({ comp, cx: sumX / comp.length, cy: sumY / comp.length });
    }
    if (comps.length) {
      comps.sort((a, b) => b.comp.length - a.comp.length);
      const anchor = comps[0];
      for (const item of comps) {
        const nearTorsoX = Math.abs(item.cx - anchor.cx) < width * 0.22;
        const nearTorsoY = Math.abs(item.cy - anchor.cy) < height * 0.24;
        if (item === anchor || (nearTorsoX && nearTorsoY && item.comp.length >= 28)) {
          for (const idx of item.comp) finalSuitMask[idx] = 1;
        }
      }
    }
  }

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = y * width + x;
      if (!hairMask[idx] && !finalSuitMask[idx]) continue;
      const o = idx * 4;
      const lum = 0.299 * rgba[o] + 0.587 * rgba[o + 1] + 0.114 * rgba[o + 2];
      const target = palette.duo
        ? x < splitX
          ? palette.duo.left
          : palette.duo.right
        : palette;

      if (hairMask[idx] && target.hair) {
        const shade = Math.max(0.55, Math.min(1.45, lum / 56));
        rgba[o] = clampByte(target.hair[0] * shade);
        rgba[o + 1] = clampByte(target.hair[1] * shade);
        rgba[o + 2] = clampByte(target.hair[2] * shade);
      } else if (finalSuitMask[idx] && target.suit) {
        const shade = Math.max(0.55, Math.min(1.5, lum / 54));
        rgba[o] = clampByte(target.suit[0] * shade);
        rgba[o + 1] = clampByte(target.suit[1] * shade);
        rgba[o + 2] = clampByte(target.suit[2] * shade);
      }
    }
  }
}

function findSplits(profile, parts, searchFrac = 0.22) {
  const len = profile.length;
  const cuts = [0];
  for (let p = 1; p < parts; p++) {
    const ideal = Math.round((len * p) / parts);
    const radius = Math.round((len / parts) * searchFrac);
    const start = Math.max(cuts[p - 1] + 10, ideal - radius);
    const end = Math.min(len - 10, ideal + radius);

    let bestScore = Infinity;
    let bestPos = ideal;
    let zeroStart = -1;
    let bestZeroLen = 0;
    let bestZeroMid = ideal;

    for (let i = start; i <= end; i++) {
      const v = profile[i];
      if (v === 0) {
        if (zeroStart === -1) zeroStart = i;
      } else {
        if (zeroStart !== -1) {
          const zLen = i - zeroStart;
          if (zLen > bestZeroLen) {
            bestZeroLen = zLen;
            bestZeroMid = Math.round((zeroStart + i - 1) / 2);
          }
          zeroStart = -1;
        }
      }
      const score = v + Math.abs(i - ideal) * 0.0001;
      if (score < bestScore) {
        bestScore = score;
        bestPos = i;
      }
    }
    if (zeroStart !== -1) {
      const zLen = end + 1 - zeroStart;
      if (zLen > bestZeroLen) {
        bestZeroLen = zLen;
        bestZeroMid = Math.round((zeroStart + end) / 2);
      }
    }

    cuts.push(bestZeroLen >= 1 ? bestZeroMid : bestPos);
  }
  cuts.push(len);
  return cuts;
}

function rowProfile(rgba, width, height, x0, x1) {
  const prof = new Uint32Array(height);
  for (let y = 0; y < height; y++) {
    let count = 0;
    const rowOff = y * width;
    for (let x = x0; x < x1; x++) {
      if (rgba[(rowOff + x) * 4 + 3] > 100) count++;
    }
    prof[y] = count;
  }
  return prof;
}

function colProfile(rgba, width, y0, y1) {
  const prof = new Uint32Array(width);
  for (let y = y0; y < y1; y++) {
    const rowOff = y * width;
    for (let x = 0; x < width; x++) {
      if (rgba[(rowOff + x) * 4 + 3] > 100) prof[x]++;
    }
  }
  return prof;
}

function extractTightBox(rgba, fullW, x0, y0, x1, y1) {
  let minX = x1;
  let minY = y1;
  let maxX = x0 - 1;
  let maxY = y0 - 1;
  for (let y = y0; y < y1; y++) {
    const rowOff = y * fullW;
    for (let x = x0; x < x1; x++) {
      if (rgba[(rowOff + x) * 4 + 3] > 120) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  if (maxX < minX) return null;
  const w = maxX - minX + 1;
  const h = maxY - minY + 1;
  const out = Buffer.alloc(w * h * 4);
  for (let y = 0; y < h; y++) {
    const srcStart = ((minY + y) * fullW + minX) * 4;
    const dstStart = y * w * 4;
    rgba.copy(out, dstStart, srcStart, srcStart + w * 4);
  }
  return { data: out, w, h };
}

async function processSheet(spec) {
  const inputPath = resolve(srcDir, spec.file);
  if (!existsSync(inputPath)) {
    throw new Error(`Missing source sprite sheet: ${inputPath}`);
  }

  const { data, info } = await sharp(inputPath)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  stripWhiteBackground(data, info.width, info.height);

  const rProf = rowProfile(data, info.width, info.height, 0, info.width);
  const rowCuts = findSplits(rProf, spec.rows, 0.25);

  const rawCells = [];
  let maxTrimW = 1;
  let maxTrimH = 1;

  for (let r = 0; r < spec.rows; r++) {
    const y0 = rowCuts[r];
    const y1 = rowCuts[r + 1];
    const cProf = colProfile(data, info.width, y0, y1);
    const colCuts = findSplits(cProf, spec.cols, 0.25);

    for (let c = 0; c < spec.cols; c++) {
      const x0 = colCuts[c];
      const x1 = colCuts[c + 1];
      const trimmed = extractTightBox(data, info.width, x0, y0, x1, y1);
      if (!trimmed) {
        throw new Error(`Empty cell detected in ${spec.file} at row ${r}, col ${c}`);
      }
      recolorFrame(trimmed.data, trimmed.w, trimmed.h, spec.palette);
      if (trimmed.w > maxTrimW) maxTrimW = trimmed.w;
      if (trimmed.h > maxTrimH) maxTrimH = trimmed.h;
      rawCells.push(trimmed);
    }
  }

  const pad = 6;
  const innerTargetH = spec.targetH - pad * 2;
  const scale = innerTargetH / maxTrimH;
  const outCellH = spec.targetH;
  const outCellW = Math.ceil(maxTrimW * scale + pad * 2);
  const finalCellW = outCellW % 2 === 0 ? outCellW : outCellW + 1;
  const count = rawCells.length;
  const stripW = finalCellW * count;

  const composites = [];
  for (let i = 0; i < count; i++) {
    const cell = rawCells[i];
    const rw = Math.max(1, Math.round(cell.w * scale));
    const rh = Math.max(1, Math.round(cell.h * scale));
    const resized = await sharp(cell.data, { raw: { width: cell.w, height: cell.h, channels: 4 } })
      .resize(rw, rh, { fit: 'fill', kernel: 'lanczos3' })
      .png()
      .toBuffer();

    const dstLeft = i * finalCellW + Math.round((finalCellW - rw) / 2);
    const dstTop = outCellH - pad - rh;
    composites.push({ input: resized, left: dstLeft, top: dstTop });
  }

  const outFile = `${spec.id}.webp`;
  const outPath = resolve(outDir, outFile);

  await sharp({
    create: {
      width: stripW,
      height: outCellH,
      channels: 4,
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    },
  })
    .composite(composites)
    .webp({ quality: 84, alphaQuality: 90, effort: 5 })
    .toFile(outPath);

  const outMeta = await sharp(outPath).metadata();
  const outStats = await sharp(outPath).toBuffer({ resolveWithObject: true });

  console.log(
    `✓ ${spec.id}: ${count} frames (${finalCellW}×${outCellH}) → ${outFile} (${(outStats.info.size / 1024).toFixed(1)} KB, alpha=${outMeta.hasAlpha}, accent=${spec.accent})`
  );

  return {
    id: spec.id,
    label: spec.label,
    src: `/images/rogue/${outFile}`,
    frames: count,
    cellW: finalCellW,
    cellH: outCellH,
    sheetW: stripW,
    sheetH: outCellH,
    fps: spec.fps,
    loop: spec.loop,
    nativeFacing: spec.nativeFacing,
    mode: spec.mode,
    cruiseSequence: spec.cruiseSequence || null,
    impactFrames: spec.impactFrames,
    accent: spec.accent,
    anchorY: Number(((outCellH - pad) / outCellH).toFixed(4)),
    description: spec.description,
    bytes: outStats.info.size,
  };
}

async function main() {
  mkdirSync(outDir, { recursive: true });
  mkdirSync(dirname(atlasPath), { recursive: true });

  const sheets = {};
  let totalBytes = 0;

  for (const spec of SHEETS) {
    const entry = await processSheet(spec);
    sheets[spec.id] = entry;
    totalBytes += entry.bytes;
  }

  const manifest = {
    version: 2,
    generated: new Date().toISOString().slice(0, 10),
    sheets,
  };

  writeFileSync(atlasPath, JSON.stringify(manifest, null, 2) + '\n');
  console.log(`Wrote ${Object.keys(sheets).length} WebP sheets (${(totalBytes / 1024).toFixed(1)} KB total) + rogue-atlas.json`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
