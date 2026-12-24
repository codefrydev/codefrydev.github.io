/**
 * Pictures of the posts listed in data/shorts_posters.yaml, for the Shorts label on the homepage.
 * They are drawn by the /preview page of shorts.codefrydev.in, so they look exactly like the site.
 * Needs Google Chrome, which runs without a window. The pictures are in git: run it only after a change.
 *
 *   npm run build:posters
 */
import { spawn } from 'child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync } from 'fs';
import { tmpdir } from 'os';
import { join, resolve, dirname } from 'path';
import { fileURLToPath } from 'url';
import sharp from 'sharp';

const SITE = 'https://shorts.codefrydev.in';
const [WIDTH, HEIGHT, SCALE] = [240, 320, 2];
const CHROME = process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(root, 'static/images/shorts-posters');

const ids = [...readFileSync(join(root, 'data/shorts_posters.yaml'), 'utf8').matchAll(/^- id: *(\S+)/gm)].map(([, id]) => id);
const posts = new Map();
for (let page = 1; ids.some((id) => !posts.has(id)); page += 1) {
  const answer = await fetch(`${SITE}/feed/${page}.json`);
  const found = answer.ok ? await answer.json() : [];
  if (found.length === 0) throw new Error(`Not on ${SITE}: ${ids.filter((id) => !posts.has(id)).join(', ')}`);
  for (const post of found) posts.set(post.id, post);
}
if (!existsSync(CHROME)) throw new Error(`Chrome is not at ${CHROME}. Set CHROME to its path.`);

const wait = (ms) => new Promise((done) => setTimeout(done, ms));
async function until(what, ask) {
  for (let i = 0; i < 100; i += 1) {
    const answer = await ask().catch(() => null);
    if (answer) return answer;
    await wait(200);
  }
  throw new Error(`Waited too long for ${what}`);
}

const profile = mkdtempSync(join(tmpdir(), 'posters-'));
const port = 9341;
const chrome = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, '--no-first-run', '--hide-scrollbars', 'about:blank'], { stdio: 'ignore' });
try {
  const tab = await until('Chrome', async () => (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(({ type }) => type === 'page'));
  const socket = new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise((done) => (socket.onopen = done));
  const waiting = new Map();
  let count = 0;
  socket.onmessage = ({ data }) => {
    const { id, result } = JSON.parse(data);
    waiting.get(id)?.(result);
  };
  const send = (method, params = {}) => new Promise((done) => {
    count += 1;
    waiting.set(count, done);
    socket.send(JSON.stringify({ id: count, method, params }));
  });
  const run = async (expression) => (await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }))?.result?.value;

  await send('Emulation.setDeviceMetricsOverride', { width: WIDTH, height: HEIGHT, deviceScaleFactor: SCALE, mobile: false });
  await send('Page.navigate', { url: `${SITE}/preview` });
  await until('the preview page', () => run("typeof window.drawPost === 'function' && document.fonts.status === 'loaded'"));

  mkdirSync(out, { recursive: true });
  for (const file of readdirSync(out)) if (!ids.includes(file.replace(/\.webp$/, ''))) rmSync(join(out, file));
  for (const id of ids) {
    await run(`new Promise((done) => {
      window.app = { drawn: done, tapped() {}, ready() {} };
      window.drawPost(${JSON.stringify({ post: posts.get(id), mode: 'tile' })});
    })`);
    await wait(200);
    const { data } = await send('Page.captureScreenshot', { format: 'png' });
    await sharp(Buffer.from(data, 'base64')).webp({ quality: 88 }).toFile(join(out, `${id}.webp`));
  }
  console.log(`Drew ${ids.length} posters`);
} finally {
  chrome.kill();
  await wait(500);
  rmSync(profile, { recursive: true, force: true, maxRetries: 5 });
}
