import * as THREE from './vendor/three/three.module.js';

const reflectedPrograms = new WeakSet();

// Background-tab-safe turn yield so shader/texture warm-up never steals the
// GPU queue from other tabs or media playback, while respecting cancellation.
export async function waitForActiveTurn(cancelled = () => false) {
  while (typeof document !== 'undefined' && document.hidden && !cancelled()) {
    await new Promise(resolve => setTimeout(resolve, 50));
  }
  return !cancelled();
}

function yieldMacroTask() {
  return new Promise(resolve => setTimeout(resolve, 0));
}

function serializeDefines(defines) {
  if (!defines || typeof defines !== 'object') return '';
  const keys = Object.keys(defines).sort();
  if (!keys.length) return '';
  return keys.map(k => `${k}=${String(defines[k])}`).join(',');
}

function materialPermutationKey(m) {
  if (!m) return 'null';
  if (m.isShaderMaterial || m.isRawShaderMaterial) {
    return [
      m.type,
      m.customProgramCacheKey ? m.customProgramCacheKey() : '',
      m.vertexShader || '',
      m.fragmentShader || '',
      serializeDefines(m.defines),
      m.side,
      m.shadowSide ?? '',
      !!m.transparent,
      m.blending,
      !!m.depthWrite,
      !!m.depthTest,
      !!m.stencilWrite,
      !!m.fog,
      !!m.toneMapped,
      !!m.vertexColors,
      !!m.wireframe,
      !!m.clipping,
    ].join('|');
  }
  return [
    m.type,
    m.customProgramCacheKey ? m.customProgramCacheKey() : '',
    !!m.map,
    m.map?.colorSpace || '',
    m.map?.channel || 0,
    !!m.alphaMap,
    !!m.normalMap,
    !!m.bumpMap,
    !!m.specularMap,
    !!m.emissiveMap,
    !!m.roughnessMap,
    !!m.metalnessMap,
    !!m.aoMap,
    !!m.lightMap,
    !!m.envMap,
    !!m.displacementMap,
    m.side,
    m.shadowSide ?? '',
    m.alphaTest > 0,
    !!m.alphaToCoverage,
    !!m.vertexColors,
    !!m.flatShading,
    !!m.transparent,
    m.blending,
    !!m.depthWrite,
    !!m.stencilWrite,
    !!m.toneMapped,
    !!m.fog,
    !!m.wireframe,
    m.depthPacking ?? '',
    serializeDefines(m.defines),
  ].join('|');
}

// Compute a key representing the actual WebGL shader permutation rather than
// material.uuid so identical shader variants compile only once.
export function shaderPermutationKey(object) {
  if (!object || !(object.isMesh || object.isPoints || object.isLine || object.isSprite)) {
    return null;
  }
  const materials = Array.isArray(object.material) ? object.material : [object.material];
  if (!materials.length || materials.some(m => !m)) return null;
  const g = object.geometry;
  const attrs = g?.attributes
    ? Object.keys(g.attributes)
        .sort()
        .map(name => {
          const a = g.attributes[name];
          return `${name}:${a.itemSize}:${a.normalized ? 1 : 0}:${a.isInstancedBufferAttribute ? 1 : 0}:${a.meshPerAttribute || 0}`;
        })
        .join(',')
    : '';
  const morphs = g?.morphAttributes
    ? Object.keys(g.morphAttributes)
        .sort()
        .map(name => {
          const list = g.morphAttributes[name];
          return `${name}:${list.length}:${list[0]?.itemSize || 0}`;
        })
        .join(',')
    : '';
  return [
    object.type,
    materials.map(materialPermutationKey).join('||'),
    attrs,
    morphs,
    !!g?.morphTargetsRelative,
    !!g?.isInstancedBufferGeometry,
    !!object.receiveShadow,
    !!object.isInstancedMesh,
    !!object.instanceColor,
    !!object.isSkinnedMesh,
    object.skeleton?.bones?.length || 0,
    !!object.morphTexture,
    !!object.isBatchedMesh,
    !!object._colorsTexture,
  ].join('#');
}

export function collectUniqueShaderTargets(root) {
  const targets = [];
  const seen = new Set();
  let visited = 0;
  root?.traverse(o => {
    if (!(o.isMesh || o.isPoints || o.isLine || o.isSprite) || !o.material) return;
    visited++;
    const key = shaderPermutationKey(o);
    if (key !== null) {
      if (seen.has(key)) return;
      seen.add(key);
    }
    targets.push(o);
  });
  return { targets, visited, skipped: visited - targets.length };
}

export async function reflectProgramsSliced(renderer, cancelled = () => false, budgetMs = 5) {
  const programs = renderer?.info?.programs;
  if (!programs?.length) return;
  let sliceStart = performance.now();
  for (const program of [...programs]) {
    while (typeof program.isReady === 'function' && !program.isReady()) {
      if (cancelled()) return;
      await yieldMacroTask();
      if (!await waitForActiveTurn(cancelled)) return;
      sliceStart = performance.now();
    }
    if (cancelled()) return;
    if (!reflectedPrograms.has(program)) {
      program.getUniforms?.();
      program.getAttributes?.();
      reflectedPrograms.add(program);
      if (performance.now() - sliceStart > budgetMs) {
        await yieldMacroTask();
        if (!await waitForActiveTurn(cancelled)) return;
        sliceStart = performance.now();
      }
    }
  }
}

// Compile deduplicated shader permutations in small submission slices with a
// bounded sliding window of in-flight parallel compilations so ANGLE/driver
// worker threads stay saturated without blocking the main thread or starving
// compositor/video frames.
export async function prepareScenePrograms(
  renderer,
  root,
  camera,
  targetScene = root,
  {
    renderTarget = undefined,
    cancelled = () => false,
    maxPerBatch = 8,
    maxInFlight = 3,
    budgetMs = 8,
    reflect = true,
  } = {}
) {
  const { targets, visited, skipped } = collectUniqueShaderTargets(root);
  const report = {
    visited,
    uniqueTargets: targets.length,
    duplicatesSkipped: skipped,
    batches: 0,
    maxBatchMs: 0,
    totalMs: 0,
    cancelled: false,
  };
  if (!targets.length) return report;

  const started = performance.now();
  const inFlight = [];

  const submitSlice = slice => {
    const selection = new THREE.Group();
    // Selection-only traversal avoids mutating parent links or duplicating
    // skeleton/instance buffers while letting compileAsync target exact objects.
    selection.traverse = visit => {
      visit(selection);
      for (let k = 0; k < slice.length; k++) visit(slice[k]);
    };
    selection.traverseVisible = visit => {
      visit(selection);
      for (let k = 0; k < slice.length; k++) visit(slice[k]);
    };

    const savedRanges = new Map();
    const savedState = [];
    for (const o of slice) {
      const g = o.geometry;
      if (g?.groups?.length && !savedRanges.has(g) && (g.drawRange.start !== 0 || g.drawRange.count !== Infinity)) {
        savedRanges.set(g, { start: g.drawRange.start, count: g.drawRange.count });
        g.setDrawRange(0, Infinity);
      }
      const prevVis = o.visible;
      const prevCull = o.frustumCulled;
      const prevCount = o.isInstancedMesh ? o.count : 0;
      if (!prevVis || prevCull || (o.isInstancedMesh && prevCount === 0)) {
        savedState.push([o, prevVis, prevCull, prevCount]);
        o.visible = true;
        o.frustumCulled = false;
        if (o.isInstancedMesh && prevCount === 0) o.count = Math.max(1, o.instanceMatrix?.count || 1);
      }
    }

    const previousTarget = renderTarget !== undefined ? renderer.getRenderTarget() : undefined;
    const submitStart = performance.now();
    let promise;
    try {
      if (renderTarget !== undefined) renderer.setRenderTarget(renderTarget);
      promise = renderer.compileAsync(selection, camera, targetScene);
    } finally {
      if (renderTarget !== undefined) renderer.setRenderTarget(previousTarget);
      // compileAsync synchronously traverses selection and queues GL shader
      // compiles before returning its completion promise, so object flags can
      // be restored immediately.
      for (const [g, range] of savedRanges) g.setDrawRange(range.start, range.count);
      for (const [o, vis, cull, cnt] of savedState) {
        o.visible = vis;
        o.frustumCulled = cull;
        if (o.isInstancedMesh) o.count = cnt;
      }
    }
    const submitMs = performance.now() - submitStart;
    return { promise, submitMs, startedAt: submitStart };
  };

  try {
    let sliceAccumMs = 0;
    for (let i = 0; i < targets.length; ) {
      if (!await waitForActiveTurn(cancelled)) {
        report.cancelled = true;
        break;
      }
      const end = Math.min(targets.length, i + maxPerBatch);
      const slice = targets.slice(i, end);
      i = end;

      const job = submitSlice(slice);
      inFlight.push(job);
      report.batches++;
      sliceAccumMs += job.submitMs;

      if (inFlight.length >= maxInFlight) {
        const oldest = inFlight.shift();
        await oldest.promise;
        const elapsed = performance.now() - oldest.startedAt;
        if (elapsed > report.maxBatchMs) report.maxBatchMs = elapsed;
        if (reflect && !cancelled()) {
          await reflectProgramsSliced(renderer, cancelled, 5);
        }
        sliceAccumMs = 0;
        if (i < targets.length && !cancelled()) await yieldMacroTask();
      } else if (sliceAccumMs >= budgetMs) {
        sliceAccumMs = 0;
        await yieldMacroTask();
      }
    }

    while (inFlight.length) {
      const oldest = inFlight.shift();
      await oldest.promise;
      const elapsed = performance.now() - oldest.startedAt;
      if (elapsed > report.maxBatchMs) report.maxBatchMs = elapsed;
      if (reflect && !cancelled()) {
        await reflectProgramsSliced(renderer, cancelled, 5);
      }
    }
  } finally {
    // Never leave orphaned rejections if cancelled mid-flight.
    for (const job of inFlight) job.promise.catch(() => {});
  }

  report.totalMs = performance.now() - started;
  return report;
}
