import * as THREE from './vendor/three/three.module.js';

const EXPRESSION_URLS = Object.freeze({
  search: './assets/optimized/joe-expressions-v1/search.webp',
  attack: './assets/optimized/joe-expressions-v1/attack.webp',
  frustrated: './assets/optimized/joe-expressions-v1/frustrated.webp',
  panic: './assets/optimized/joe-expressions-v1/panic.webp',
});

const clamp = (v, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));
const smooth = (a, b, v) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const pose = (from, to = from, blend = 1) => ({ from, to, blend });

export function preloadJoeExpressions() {
  const loader = new THREE.TextureLoader();
  const jobs = Object.entries(EXPRESSION_URLS).map(([name, url]) => {
    const promise = loader.loadAsync(url);
    promise.catch(() => {});
    return [name, promise];
  });
  return jobs;
}

export async function createJoeExpressionRig(baseFaceMap, preloadedJobs = null) {
  const jobs = preloadedJobs || preloadJoeExpressions();
  const owned = new Set();
  const maps = {
    scrutiny: baseFaceMap,
    search: baseFaceMap,
    attack: baseFaceMap,
    frustrated: baseFaceMap,
    panic: baseFaceMap,
  };
  const settled = await Promise.allSettled(
    jobs.map(async ([name, promise]) => {
      const map = await promise;
      if (baseFaceMap) {
        map.colorSpace = baseFaceMap.colorSpace;
        map.flipY = baseFaceMap.flipY;
        map.wrapS = baseFaceMap.wrapS;
        map.wrapT = baseFaceMap.wrapT;
        map.offset.copy(baseFaceMap.offset);
        map.repeat.copy(baseFaceMap.repeat);
        map.center.copy(baseFaceMap.center);
        map.rotation = baseFaceMap.rotation;
      } else {
        map.colorSpace = THREE.SRGBColorSpace;
      }
      map.magFilter = THREE.NearestFilter;
      map.minFilter = THREE.NearestMipmapLinearFilter;
      map.generateMipmaps = true;
      map.needsUpdate = true;
      maps[name] = map;
      owned.add(map);
    })
  );
  const loadedCount = 1 + settled.filter(s => s.status === 'fulfilled').length;
  const fromUniform = { value: maps.scrutiny };
  const toUniform = { value: maps.scrutiny };
  const blendUniform = { value: 1 };
  let current = pose('scrutiny');

  return {
    uniforms: {
      joeExpressionFrom: fromUniform,
      joeExpressionTo: toUniform,
      joeExpressionBlend: blendUniform,
    },
    textures() {
      return [...(baseFaceMap ? [baseFaceMap] : []), ...owned];
    },
    prepare(renderer) {
      if (baseFaceMap) renderer.initTexture(baseFaceMap);
      for (const tex of owned) renderer.initTexture(tex);
    },
    set(next) {
      if (!next) return current;
      current = next;
      fromUniform.value = maps[next.from] || baseFaceMap;
      toUniform.value = maps[next.to] || baseFaceMap;
      blendUniform.value = clamp(next.blend ?? 1);
      return current;
    },
    stats: () => ({ ...current, loadedCount }),
    dispose() {
      for (const tex of owned) tex.dispose();
      owned.clear();
    },
  };
}

// Deterministic facial intent per chapter (derived strictly from simulation state).
export function nightOrderJoeExpression(frame) {
  const closePhase = frame?.closeEscape?.phase;
  if (closePhase === 'push') return pose('attack');
  if (closePhase === 'warning') return pose('scrutiny', 'attack', .65);
  if (closePhase === 'recovery') return pose('frustrated');
  const mode = frame?.joe?.mode;
  if (mode === 'chase') return pose('attack');
  if (frame?.inspecting) return pose('scrutiny');
  if ((frame?.joe?.reactionTimer || 0) > 0) return pose('search', 'scrutiny', .75);
  if (mode === 'search') return pose('search');
  return pose('scrutiny');
}

export function backNineJoeExpression(run, { ram = {}, commit = {}, surge = 0 } = {}) {
  if (run?.death) return pose('scrutiny');
  if (run?.mode === 'sealing' || run?.mode === 'complete') return pose('frustrated');
  if (run?.joe?.ram?.phase === 'backoff') return pose('attack', 'frustrated', smooth(0, .25, run.joe.ram.age || .25));
  const aggression = Math.max(ram?.load || 0, (commit?.load || 0) * .9, surge * .85);
  if (aggression > .12) return pose('search', 'attack', smooth(.12, .55, aggression));
  return pose('search');
}

export function underGreenJoeExpression(run) {
  if (run?.caught) return pose('scrutiny');
  if (run?.finished) return pose('frustrated');
  const j = run?.joe;
  if (!j) return pose('search');
  if (j.phase === 'water-recovery') return pose('panic', 'frustrated', smooth(.55, 1.15, j.age || 0));
  if (j.phase === 'blocked') return pose('frustrated');
  if (j.phase === 'windup') return pose('search', 'attack', smooth(0, .22, j.age || 0));
  if (j.phase === 'sweep') return pose('attack');
  if (j.phase === 'recover') {
    return j.weaponBlocked || j.recoveryBlocked
      ? pose('attack', 'frustrated', smooth(0, .20, j.age || 0))
      : pose('attack');
  }
  if (j.seen) return pose('attack');
  if (j.phase === 'guard') return pose('scrutiny');
  return pose('search');
}
