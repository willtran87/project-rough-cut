const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const { unlockChapters, skipStories } = require('./lib/campaign-fixture.cjs');

const webRoot = path.resolve(__dirname, '..', 'web');
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.ogg': 'audio/ogg',
  '.glb': 'model/gltf-binary',
  '.gz': 'application/octet-stream',
  '.txt': 'text/plain; charset=utf-8',
};

function serveWeb() {
  const server = http.createServer((req, res) => {
    const cleanUrl = decodeURIComponent((req.url || '/').split('?')[0]);
    const rel = cleanUrl === '/' ? '/index.html' : cleanUrl;
    const filePath = path.resolve(webRoot, '.' + rel);
    if (!filePath.startsWith(webRoot) || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
      res.writeHead(404);
      res.end('Not found');
      return;
    }
    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
    fs.createReadStream(filePath).pipe(res);
  });
  return new Promise(resolve => server.listen(0, '127.0.0.1', () => resolve(server)));
}

(async () => {
  const server = await serveWeb();
  const { port } = server.address();
  const base = `http://127.0.0.1:${port}`;
  const browser = await chromium.launch({
    headless: true,
    args: ['--use-angle=d3d11', '--ignore-gpu-blocklist'],
  });

  try {
    const context = await browser.newContext({ viewport: { width: 1280, height: 720 } });
    await unlockChapters(context);
    await skipStories(context);

    const results = [];
    for (const [chapter, pagePath, dreadField] of [
      ['night-order', '/index.html?test', 'campaignDread'],
      ['back-nine', '/back-nine.html?test', 'dread'],
      ['under-green', '/under-green.html?test', 'dread'],
      ['final-cut', '/final-cut.html?test', 'dread'],
    ]) {
      const page = await context.newPage();
      const errors = [];
      page.on('pageerror', err => errors.push(err.message));
      await page.goto(base + pagePath, { waitUntil: 'domcontentloaded' });
      await page.waitForFunction(() => typeof window.render_game_to_text === 'function', null, { timeout: 60000 });
      if (chapter !== 'night-order') {
        await page.waitForFunction(() => JSON.parse(window.render_game_to_text()).ready === true, null, { timeout: 90000 });
      }
      await page.evaluate(async () => {
        if (typeof window.advanceTime === 'function') await window.advanceTime(120);
      });
      const state = await page.evaluate(() => JSON.parse(window.render_game_to_text()));
      assert.deepEqual(errors, [], `Unexpected page errors in ${chapter}: ${errors.join('; ')}`);
      assert(state[dreadField] && state[dreadField].chapter === chapter, `Missing ${dreadField} telemetry in ${chapter}`);
      results.push({ chapter, dreadChapter: state[dreadField].chapter, ok: true });
      await page.close();
    }

    console.log(JSON.stringify({ passed: true, results }, null, 2));
  } finally {
    await browser.close();
    server.close();
  }
})().catch(err => {
  console.error(err);
  process.exitCode = 1;
});
