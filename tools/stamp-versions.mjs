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

// Pass 3: complete each page's import map. Many modules import each other without
// a stamp ('./run-records.js'), so a browser could pair a cached old copy with new
// code. Each page's map sends every first-party module its page can reach to the
// stamped URL, so unstamped and stamped imports load one copy, and it is current.
// (Under ?test three pages skip their map on purpose: checks intercept unstamped URLs.)
const releaseStamp = explicitStamp || [...canonical.values()].sort().at(-1);
// Any quoted relative .js path counts: an entry can be chosen at run time
// (under-green-boot.js), and mapping a module the page never loads costs nothing.
const specifiers = /(["'`])(\.\.?\/[^"'`?#\s]+\.js)(?:\?v=[A-Za-z0-9_.-]+)?\1/g;
const moduleFile = rel => !rel.startsWith('vendor/') && !rel.startsWith('..') && fs.existsSync(path.join(webRoot, rel));
function reachable(page) {
  const seen = new Set(), queue = [page];
  while (queue.length) {
    const rel = queue.pop(), text = fs.readFileSync(path.join(webRoot, rel), 'utf8');
    for (const m of text.matchAll(specifiers)) {
      const target = path.relative(webRoot, path.resolve(path.dirname(path.join(webRoot, rel)), m[2])).replaceAll('\\', '/');
      if (!moduleFile(target) || seen.has(target)) continue;
      seen.add(target); queue.push(target);
    }
    // Chapter entries named in data attributes (back-nine.html's data-chase-entry).
    if (rel.endsWith('.html')) for (const m of text.matchAll(/data-[a-z-]+=["'](\.\/[^"'?]+\.js)/g)) {
      const target = m[1].slice(2);
      if (moduleFile(target) && !seen.has(target)) { seen.add(target); queue.push(target); }
    }
  }
  return [...seen].sort();
}
let mappedPages = 0, mappedModules = 0;
for (const page of ['index.html', 'back-nine.html', 'under-green.html', 'final-cut.html']) {
  const file = path.join(webRoot, page), original = fs.readFileSync(file, 'utf8');
  const imports = Object.fromEntries(reachable(page).map(rel => [`./${rel}`, `./${rel}?v=${canonical.get(rel) || releaseStamp}`]));
  const json = JSON.stringify({ imports });
  const next = original
    .replace(/(<script type="importmap">)\{.*?\}(<\/script>)/s, (_, open, close) => open + json + close)
    .replace(/(s\.textContent=JSON\.stringify\()\{"?imports"?:\{.*?\}\}(\))/s, (_, open, close) => open + json + close);
  if (next === original && !original.includes(json)) throw new Error(`No import map found in ${page}`);
  if (next !== original) { fs.writeFileSync(file, next, 'utf8'); updatedFiles++; }
  mappedPages++; mappedModules += Object.keys(imports).length;
}

console.log(JSON.stringify({ updatedFiles, updatedRefs, trackedTargets: canonical.size, mappedPages, mappedModules }));
