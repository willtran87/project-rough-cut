// Freeze static world transforms once after construction so Three.js skips
// per-frame compose/updateMatrix traversal on geometry that never moves.
export function freezeStaticTransforms(root, exclude = null) {
  if (!root) return { frozen: 0, skipped: 0 };
  const excluded = exclude instanceof Set ? exclude : new Set(exclude || []);
  root.updateMatrixWorld(true);
  let frozen = 0;
  let skipped = 0;

  function isDynamicNode(node) {
    if (excluded.has(node)) return true;
    if (node.isLight || node.isCamera || node.isSkinnedMesh || node.isBone) return true;
    if (node.userData?.dynamic || node.userData?.keepDynamic) return true;
    return false;
  }

  function walk(node, ancestorDynamic) {
    const dynamic = ancestorDynamic || isDynamicNode(node);
    if (node.isMesh) {
      if (dynamic || !node.matrixAutoUpdate) {
        if (dynamic) skipped++;
      } else {
        node.updateMatrix();
        node.matrixAutoUpdate = false;
        frozen++;
      }
    }
    const children = node.children;
    for (let i = 0; i < children.length; i++) {
      walk(children[i], dynamic);
    }
  }

  walk(root, false);
  return { frozen, skipped };
}
