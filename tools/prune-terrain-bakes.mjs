import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const toolsDir = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(toolsDir, '..');
const webRoot = path.join(repoRoot, 'web');
const require = createRequire(path.join(toolsDir, 'package.json'));
const { chromium } = require('playwright');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.glb': 'model/gltf-binary',
  '.gz': 'application/octet-stream',
  '.ogg': 'audio/ogg',
};

const server = http.createServer((req, res) => {
  const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
  const full = path.join(webRoot, urlPath === '/' ? '/index.html' : urlPath);
  if (!full.startsWith(webRoot) || !fs.existsSync(full) || fs.statSync(full).isDirectory()) {
    res.writeHead(404);
    res.end();
    return;
  }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(full).toLowerCase()] || 'application/octet-stream' });
  fs.createReadStream(full).pipe(res);
});

await new Promise((r) => server.listen(0, '127.0.0.1', r));
const port = server.address().port;
const browser = await chromium.launch({ headless: true, args: ['--use-angle=d3d11', '--ignore-gpu-blocklist'] });

try {
  const page = await browser.newPage();
  await page.route('**/game.js*', (r) => r.fulfill({
    contentType: 'application/javascript',
    body: fs.readFileSync(path.join(webRoot, 'game.js'), 'utf8').replace(
      '  window.advanceTime = (milliseconds) => {',
      '  window.__pruneGame = { state, resetFirstHole, render, variants: RUN_VARIANTS };\n  window.advanceTime = (milliseconds) => {'
    ),
  }));
  await page.route('**/scene-3d.js*', (r) => r.fulfill({
    contentType: 'application/javascript',
    body: fs.readFileSync(path.join(webRoot, 'scene-3d.js'), 'utf8') + '\nwindow.__pruneScene = () => ({ currentData });',
  }));

  await page.goto(`http://127.0.0.1:${port}/`);
  await page.waitForFunction(() => window.__pruneGame);

  const activeKeys = new Set();
  const variantIds = await page.evaluate(() => window.__pruneGame.variants.map((v) => v.id));
  for (const id of variantIds) {
    await page.evaluate((vid) => {
      const t = window.__pruneGame;
      t.resetFirstHole(t.variants.find((v) => v.id === vid));
      t.state.mode = 'first_hole';
      t.state.manualTime = true;
      t.render();
    }, id);
    await page.waitForFunction(() => window.__pruneScene()?.currentData, null, { timeout: 60000 });
    const pair = await page.evaluate(async () => {
      const data = window.__pruneScene().currentData;
      const { terrainBakeKey } = await import('./baked-terrain.js');
      return [
        await terrainBakeKey(data, 0.16, 0.1152, false),
        await terrainBakeKey(data, 0.16, 0.1152, true),
      ];
    });
    for (const k of pair) activeKeys.add(k);
  }

  const bakedDir = path.join(webRoot, 'assets', 'baked');
  const manifestPath = path.join(bakedDir, 'terrain.json');
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  const nextManifest = {};
  const keptFiles = new Set();
  for (const [k, file] of Object.entries(manifest)) {
    if (activeKeys.has(k) && fs.existsSync(path.join(bakedDir, file))) {
      nextManifest[k] = file;
      keptFiles.add(file);
    }
  }
  fs.writeFileSync(manifestPath, JSON.stringify(nextManifest, null, 2) + '\n', 'utf8');

  let removedBytes = 0;
  const removedFiles = [];
  for (const entry of fs.readdirSync(bakedDir)) {
    if (/^terrain-[a-f0-9]{16}\.webp$/.test(entry) && !keptFiles.has(entry)) {
      const fp = path.join(bakedDir, entry);
      removedBytes += fs.statSync(fp).size;
      fs.unlinkSync(fp);
      removedFiles.push(entry);
    }
  }
  console.log(JSON.stringify({ variants: variantIds.length, activeKeys: activeKeys.size, keptFiles: keptFiles.size, removedFiles, savedMB: Number((removedBytes / 1048576).toFixed(2)) }));
} finally {
  await browser.close();
  server.close();
}
