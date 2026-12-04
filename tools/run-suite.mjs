import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const toolsDir = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(toolsDir, '..');
const webRoot = path.join(repoRoot, 'web');
const suites = JSON.parse(fs.readFileSync(path.join(toolsDir, 'suites.json'), 'utf8'));

const requested = process.argv[2] || 'fast';
const scripts = requested === 'all'
  ? [...suites.fast, ...suites.render, ...suites.audio, ...suites.ui]
  : suites[requested];

if (!scripts) {
  console.error(`Unknown suite "${requested}". Available: ${Object.keys(suites).join(', ')}, all`);
  process.exit(1);
}

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.glb': 'model/gltf-binary',
  '.gz': 'application/octet-stream',
  '.ogg': 'audio/ogg',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
  '.txt': 'text/plain; charset=utf-8',
  '.wasm': 'application/wasm',
};

function startStaticServerIfNeeded(port = 4187) {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
      const fullPath = path.join(webRoot, urlPath === '/' ? '/index.html' : urlPath);
      if (!fullPath.startsWith(webRoot) || !fs.existsSync(fullPath) || fs.statSync(fullPath).isDirectory()) {
        res.writeHead(404);
        res.end('Not found');
        return;
      }
      res.writeHead(200, { 'Content-Type': MIME[path.extname(fullPath).toLowerCase()] || 'application/octet-stream' });
      fs.createReadStream(fullPath).pipe(res);
    });
    server.on('error', () => resolve(null)); // Port 4187 already served externally
    server.listen(port, '127.0.0.1', () => resolve(server));
  });
}

for (const entry of scripts) {
  const [rel, ...extraArgs] = entry.split(/\s+/);
  for (const a of extraArgs) if (a.startsWith('output/')) fs.mkdirSync(path.join(repoRoot, a), { recursive: true });
  const src = fs.readFileSync(path.join(repoRoot, rel), 'utf8');
  for (const m of src.matchAll(/output\/[A-Za-z0-9_/-]+/g)) {
    const candidate = m[0].replace(/\/[^/]+\.[A-Za-z0-9]+$/, '');
    fs.mkdirSync(path.join(repoRoot, candidate), { recursive: true });
  }
}

const server = await startStaticServerIfNeeded(4187);
const env = { ...process.env, NODE_PATH: path.join(toolsDir, 'node_modules') };
const summary = [];

try {
  for (const script of scripts) {
    const [scriptFile, ...scriptArgs] = script.split(/\s+/);
    const started = Date.now();
    console.log(`\n▶ [${requested}] ${script}`);
    const res = spawnSync(process.execPath, [scriptFile, ...scriptArgs], { cwd: repoRoot, env, stdio: 'inherit' });
    const elapsedSec = ((Date.now() - started) / 1000).toFixed(1);
    summary.push({ script, ok: res.status === 0, elapsedSec });
    if (res.status !== 0) {
      console.error(`✖ FAILED: ${script} (exit ${res.status})`);
      process.exitCode = res.status || 1;
      break;
    }
  }
} finally {
  server?.close();
}

console.log('\n=== Suite Summary ===');
for (const row of summary) {
  console.log(`${row.ok ? 'PASS' : 'FAIL'}  ${row.elapsedSec.padStart(5)}s  ${row.script}`);
}
