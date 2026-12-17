import { mkdir, readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import YAML from 'yaml';

const projectsDir = path.join(process.cwd(), 'content/projects');
const outBaseDir = path.join(process.cwd(), 'static/images/projects');
const UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36';

function parseFrontMatter(md) {
  const match = md.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!match) return {};
  return YAML.parse(match[1]) || {};
}

async function fetchBuffer(url) {
  const res = await fetch(url, { headers: { 'User-Agent': UA } });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  return Buffer.from(await res.arrayBuffer());
}

function extractStoreImages(html, storeUrl) {
  const ogMatch =
    html.match(/<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/i) ||
    html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:image["']/i);
  const iconUrl = ogMatch?.[1] || null;

  let screenshots = [];
  if (storeUrl.includes('apps.microsoft.com')) {
    const allMs = [...new Set(html.match(/https:\/\/store-images\.s-microsoft\.com\/image\/apps\.[A-Za-z0-9.\-_]+/g) || [])];
    screenshots = allMs.filter((u) => u !== iconUrl).slice(0, 3);
  } else if (storeUrl.includes('play.google.com')) {
    const rawShots = [...new Set(html.match(/https:\/\/play-lh\.googleusercontent\.com\/[A-Za-z0-9_\-\/]+=[whs]\d+[^"'\s)]*/g) || [])]
      .filter((u) => u.includes('w526-h296') || u.includes('w1052-h592'))
      .map((u) => u.replace(/=w\d+-h\d+[^"'\s)]*/, '=w1280'));
    screenshots = [...new Set(rawShots)].slice(0, 3);
  }

  return { iconUrl, screenshots };
}

async function optimizeIcon(buf, outPath) {
  await sharp(buf)
    .resize(192, 192, { fit: 'cover' })
    .webp({ quality: 85, effort: 5 })
    .toFile(outPath);
  const meta = await sharp(outPath).metadata();
  return `${meta.width}x${meta.height}`;
}

async function optimizeScreenshot(buf, outPath) {
  await sharp(buf)
    .resize({ width: 1024, height: 768, fit: 'inside', withoutEnlargement: true })
    .webp({ quality: 80, effort: 5 })
    .toFile(outPath);
  const meta = await sharp(outPath).metadata();
  return `${meta.width}x${meta.height}`;
}

const filterSlug = process.argv[2] || null;
const entries = await readdir(projectsDir, { withFileTypes: true });
for (const entry of entries) {
  if (!entry.isDirectory()) continue;
  const slug = entry.name;
  if (filterSlug && slug !== filterSlug) continue;
  const mdPath = path.join(projectsDir, slug, 'index.md');
  let fm;
  try {
    fm = parseFrontMatter(await readFile(mdPath, 'utf8'));
  } catch {
    continue;
  }

  if (!fm.storeUrl || !/^https?:\/\//i.test(fm.storeUrl)) {
    console.log(`[skip] ${slug}: no external storeUrl`);
    continue;
  }

  const targetDir = path.join(outBaseDir, slug);
  await mkdir(targetDir, { recursive: true });

  console.log(`\n[${slug}] Fetching ${fm.storeUrl}`);
  const html = await (await fetch(fm.storeUrl, { headers: { 'User-Agent': UA } })).text();
  const { iconUrl, screenshots } = extractStoreImages(html, fm.storeUrl);

  if (iconUrl) {
    const iconBuf = await fetchBuffer(iconUrl);
    const dims = await optimizeIcon(iconBuf, path.join(targetDir, 'icon.webp'));
    console.log(`  icon.webp → ${dims}`);
  }

  for (let i = 0; i < screenshots.length; i++) {
    try {
      const shotBuf = await fetchBuffer(screenshots[i]);
      const outPath = path.join(targetDir, `screenshot-${i + 1}.webp`);
      const dims = await optimizeScreenshot(shotBuf, outPath);
      console.log(`  screenshot-${i + 1}.webp → ${dims}`);
    } catch (err) {
      console.warn(`  screenshot-${i + 1} failed: ${err.message}`);
    }
  }
}

console.log('\nDone syncing and optimizing project images.');
