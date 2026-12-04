import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// Normalizes all ?v= cache-busting query strings across web/ so every module
// or stylesheet resolves to one canonical version string (zero duplicate module instances).
const toolsDir = path.dirname(fileURLToPath(import.meta.url));
const webRoot = path.resolve(toolsDir, '..', 'web');
const explicitStamp = process.argv[2] || null;

const entries = fs.readdirSync(webRoot, { withFileTypes: true, recursive: true })
  .filter((e) => e.isFile() && /\.(?:js|html|css)$/.test(e.name) && !path.join(e.parentPath || e.path, e.name).includes(`${path.sep}vendor${path.sep}`))
  .map((e) => path.join(e.parentPath || e.path, e.name));

// Pass 1: pick the newest lexicographical version per target (or explicitStamp if provided).
const canonical = new Map();
for (const file of entries) {
  const dir = path.dirname(file);
  const text = fs.readFileSync(file, 'utf8');
  for (const m of text.matchAll(/["'`]((?:\.\.?\/)[^"'`?#]+\.(?:js|css))\?v=([A-Za-z0-9_.-]+)["'`]/g)) {
    const targetRel = path.relative(webRoot, path.resolve(dir, m[1])).replaceAll('\\', '/');
    const ver = explicitStamp || m[2];
    const prev = canonical.get(targetRel);
    if (!prev || ver > prev) canonical.set(targetRel, ver);
  }
}

// Pass 2: rewrite any drifted ?v= specifiers to the canonical version.
let updatedFiles = 0;
let updatedRefs = 0;
for (const file of entries) {
  const dir = path.dirname(file);
  const original = fs.readFileSync(file, 'utf8');
  const next = original.replace(/(["'`])((?:\.\.?\/)[^"'`?#]+\.(?:js|css))\?v=([A-Za-z0-9_.-]+)\1/g, (full, quote, relSpec, ver) => {
    const targetRel = path.relative(webRoot, path.resolve(dir, relSpec)).replaceAll('\\', '/');
    const targetVer = canonical.get(targetRel) || ver;
    if (targetVer !== ver) {
      updatedRefs++;
      return `${quote}${relSpec}?v=${targetVer}${quote}`;
    }
    return full;
  });
  if (next !== original) {
    fs.writeFileSync(file, next, 'utf8');
    updatedFiles++;
  }
}

console.log(JSON.stringify({ updatedFiles, updatedRefs, trackedTargets: canonical.size }));
