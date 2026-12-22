import assert from 'node:assert/strict';
import * as THREE from '../web/vendor/three/three.module.js';
import { mergeGeometries } from '../web/vendor/three/addons/utils/BufferGeometryUtils.js';
import { shaderPermutationKey, collectUniqueShaderTargets, prepareScenePrograms } from '../web/shader-precompiler.js';
import { freezeStaticTransforms } from '../web/static-freeze.js';
import { pruneAnimationClips } from '../web/animation-clip-prune.js';
import {
  batchGroupByMaterial,
  buildSingleDrawGlovedReachGeometry,
  buildSingleDrawGlovedClubGeometry,
} from '../web/player-hand-craft.js';
import { createNoiseHazardScene } from '../web/noise-hazard-scene.js';
import { createCourseMowerCraft } from '../web/course-mower-craft.js';
import { createCourseExitMechanisms } from '../web/course-exit-mechanisms.js';
import { createFinalCutCourseContour } from '../web/final-cut-course-contour.js';
import { createCourseEntryGate } from '../web/course-entry-gate.js';
import { attachJoeDetails } from '../web/under-green-joe-craft.js';

const checks = [];

// 1. shader-precompiler.js: permutation deduplication, batching, state restoration & cancellation
{
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera();
  const box = new THREE.BoxGeometry(1, 1, 1);
  // 5 distinct MeshLambertMaterial UUIDs with different colors -> same shader permutation
  for (let i = 0; i < 5; i++) {
    const m = new THREE.Mesh(box, new THREE.MeshLambertMaterial({ color: 0x202020 + i * 0x111111 }));
    m.receiveShadow = true;
    if (i === 0) m.visible = false;
    scene.add(m);
  }
  // Distinct permutation: vertexColors + receiveShadow=false
  const vcMesh = new THREE.Mesh(box, new THREE.MeshLambertMaterial({ vertexColors: true }));
  vcMesh.receiveShadow = false;
  scene.add(vcMesh);
  // Distinct permutation: InstancedMesh with count=0
  const inst = new THREE.InstancedMesh(box, new THREE.MeshLambertMaterial({ color: 0xffffff }), 4);
  inst.count = 0;
  inst.receiveShadow = true;
  scene.add(inst);

  assert.equal(shaderPermutationKey(scene.children[0]), shaderPermutationKey(scene.children[1]));
  assert.notEqual(shaderPermutationKey(scene.children[0]), shaderPermutationKey(vcMesh));
  assert.notEqual(shaderPermutationKey(scene.children[0]), shaderPermutationKey(inst));

  const { targets, visited, skipped } = collectUniqueShaderTargets(scene);
  assert.equal(visited, 7);
  assert.equal(targets.length, 3);
  assert.equal(skipped, 4);

  const compileBatches = [];
  const fakeRenderer = {
    info: { programs: [] },
    getRenderTarget: () => null,
    setRenderTarget() {},
    async compileAsync(obj) {
      let visibleCount = 0;
      obj.traverse(o => { if (o.isMesh && o.visible) visibleCount++; });
      compileBatches.push(visibleCount);
    },
  };
  const report = await prepareScenePrograms(fakeRenderer, scene, camera, scene, { maxPerBatch: 2, maxInFlight: 2, reflect: false });
  assert.equal(report.uniqueTargets, 3);
  assert.equal(report.duplicatesSkipped, 4);
  assert.equal(report.batches, 2);
  assert.deepEqual(compileBatches, [2, 1]);
  // Visibility & instanced count must be restored identically
  assert.equal(scene.children[0].visible, false);
  assert.equal(scene.children[1].visible, true);
  assert.equal(inst.count, 0);

  // Cancellation safety
  const cancelledReport = await prepareScenePrograms(fakeRenderer, scene, camera, scene, {
    cancelled: () => true,
    reflect: false,
  });
  assert.equal(cancelledReport.cancelled, true);
  assert.equal(scene.children[0].visible, false);
  assert.equal(inst.count, 0);
  box.dispose();
  scene.traverse(o => o.material?.dispose?.());
  checks.push('shader-precompiler deduplicates by WebGL permutation, batches cleanly, and restores state');
}

// 2. static-freeze.js: freezes static meshes while preserving dynamic/excluded/lights/skinned
{
  const root = new THREE.Group();
  const staticMesh = new THREE.Mesh(new THREE.BoxGeometry(), new THREE.MeshBasicMaterial());
  staticMesh.position.set(3, 4, 5);
  const dynamicTagged = new THREE.Mesh(new THREE.BoxGeometry(), new THREE.MeshBasicMaterial());
  dynamicTagged.userData.dynamic = true;
  const excludedGroup = new THREE.Group();
  const excludedChild = new THREE.Mesh(new THREE.BoxGeometry(), new THREE.MeshBasicMaterial());
  excludedGroup.add(excludedChild);
  const light = new THREE.PointLight(0xffffff, 1, 10);
  const bone = new THREE.Bone();
  const boneChild = new THREE.Mesh(new THREE.BoxGeometry(), new THREE.MeshBasicMaterial());
  bone.add(boneChild);
  root.add(staticMesh, dynamicTagged, excludedGroup, light, bone);

  const res = freezeStaticTransforms(root, [excludedGroup]);
  assert.equal(res.frozen, 1);
  assert.equal(res.skipped, 3);
  assert.equal(staticMesh.matrixAutoUpdate, false);
  assert.deepEqual(staticMesh.matrix.elements.slice(12, 15), [3, 4, 5]);
  assert.equal(dynamicTagged.matrixAutoUpdate, true);
  assert.equal(excludedChild.matrixAutoUpdate, true);
  assert.equal(light.matrixAutoUpdate, true);
  assert.equal(boneChild.matrixAutoUpdate, true);
  root.traverse(o => { o.geometry?.dispose?.(); o.material?.dispose?.(); });
  checks.push('static-freeze freezes static meshes and skips dynamic, excluded, light, and bone subtrees');
}

// 3. animation-clip-prune.js: prunes rest-pose tracks, collapses constants, preserves exact blended poses
{
  function makeRigAndClips() {
    const root = new THREE.Group();
    const boneA = new THREE.Bone(); boneA.name = 'BoneA';
    boneA.position.set(0, 1, 0);
    boneA.quaternion.set(0, 0, 0, 1);
    boneA.scale.set(1, 1, 1);
    const boneB = new THREE.Bone(); boneB.name = 'BoneB';
    boneB.position.set(0, 0.5, 0);
    boneB.quaternion.setFromAxisAngle(new THREE.Vector3(0, 1, 0), 0.3);
    boneB.scale.set(1, 1, 1);
    boneA.add(boneB);
    root.add(boneA);

    const times = [0, 0.5, 1.0];
    const qB = boneB.quaternion;
    const clipWalk = new THREE.AnimationClip('PushWalk', 1.0, [
      // Rest-pose scale in both clips -> PRUNED
      new THREE.VectorKeyframeTrack('BoneA.scale', times, [1, 1, 1, 1, 1, 1, 1, 1, 1]),
      // Rest-pose position in both clips -> PRUNED
      new THREE.VectorKeyframeTrack('BoneA.position', times, [0, 1, 0, 0, 1, 0, 0, 1, 0]),
      // Rest-pose quaternion with sign flip (-q == q) in both clips -> PRUNED
      new THREE.QuaternionKeyframeTrack('BoneB.quaternion', times, [qB.x, qB.y, qB.z, qB.w, -qB.x, -qB.y, -qB.z, -qB.w, qB.x, qB.y, qB.z, qB.w]),
      // Animated in walk -> KEPT
      new THREE.QuaternionKeyframeTrack('BoneA.quaternion', times, [0, 0, 0, 1, 0, Math.sin(0.4), 0, Math.cos(0.4), 0, 0, 0, 1]),
      // Constant non-rest position -> COLLAPSED to 1 keyframe
      new THREE.VectorKeyframeTrack('BoneB.position', times, [0, 0.75, 0, 0, 0.75, 0, 0, 0.75, 0]),
    ]);
    const clipIdle = new THREE.AnimationClip('PlantedIdle', 1.0, [
      new THREE.VectorKeyframeTrack('BoneA.scale', times, [1, 1, 1, 1, 1, 1, 1, 1, 1]),
      new THREE.VectorKeyframeTrack('BoneA.position', times, [0, 1, 0, 0, 1, 0, 0, 1, 0]),
      new THREE.QuaternionKeyframeTrack('BoneB.quaternion', times, [qB.x, qB.y, qB.z, qB.w, qB.x, qB.y, qB.z, qB.w, qB.x, qB.y, qB.z, qB.w]),
      // Constant rest in idle, BUT animated in walk -> MUST NOT BE DROPPED, collapsed to 1 keyframe!
      new THREE.QuaternionKeyframeTrack('BoneA.quaternion', times, [0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1]),
      new THREE.VectorKeyframeTrack('BoneB.position', times, [0, 0.5, 0, 0, 0.5, 0, 0, 0.5, 0]),
    ]);
    return { root, boneA, boneB, clips: [clipWalk, clipIdle] };
  }

  const ref = makeRigAndClips();
  const opt = makeRigAndClips();
  const stats = pruneAnimationClips(opt.clips, opt.root);
  assert.equal(stats.tracksBefore, 10);
  assert.equal(stats.prunedTracks, 6);
  assert.equal(stats.tracksAfter, 4);
  assert.equal(stats.collapsedTracks, 3);
  // BoneA.quaternion in idle collapsed to 1 keyframe (kept for exact crossfade)
  const idleRot = opt.clips[1].tracks.find(t => t.name === 'BoneA.quaternion');
  assert.ok(idleRot);
  assert.equal(idleRot.times.length, 1);

  const mixRef = new THREE.AnimationMixer(ref.root);
  const mixOpt = new THREE.AnimationMixer(opt.root);
  const rW = mixRef.clipAction(ref.clips[0]); const rI = mixRef.clipAction(ref.clips[1]);
  const oW = mixOpt.clipAction(opt.clips[0]); const oI = mixOpt.clipAction(opt.clips[1]);
  rW.play(); rI.play(); oW.play(); oI.play();

  for (const weight of [0, 0.25, 0.5, 0.75, 1]) {
    for (const time of [0, 0.2, 0.5, 0.8]) {
      rW.setEffectiveWeight(weight); rI.setEffectiveWeight(1 - weight); rW.time = time; rI.time = time;
      oW.setEffectiveWeight(weight); oI.setEffectiveWeight(1 - weight); oW.time = time; oI.time = time;
      mixRef.update(0); mixOpt.update(0);
      assert(ref.boneA.position.distanceTo(opt.boneA.position) < 1e-6);
      assert(ref.boneA.quaternion.clone().normalize().angleTo(opt.boneA.quaternion.clone().normalize()) < 1e-6);
      assert(ref.boneB.position.distanceTo(opt.boneB.position) < 1e-6);
      assert(ref.boneB.quaternion.clone().normalize().angleTo(opt.boneB.quaternion.clone().normalize()) < 1e-6);
    }
  }
  checks.push('animation-clip-prune drops rest-pose tracks, collapses constants, and preserves exact blended poses');
}

// 4. Indexed geometry & winding preservation across Pass 2 builders
{
  const handGroup = new THREE.Group();
  const mat = new THREE.MeshLambertMaterial({ color: 0xffffff });
  const mirrored = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), mat);
  mirrored.scale.set(-1, 1, 1);
  handGroup.add(mirrored);
  const tracked = [];
  batchGroupByMaterial(THREE, mergeGeometries, handGroup, tracked);
  assert.equal(handGroup.children.length, 1);
  const batchedGeo = handGroup.children[0].geometry;
  assert.ok(batchedGeo.index, 'batchGroupByMaterial must stay indexed');
  assert.equal(batchedGeo.attributes.position.count, 24);
  assert.equal(batchedGeo.index.count, 36);
  // Check outward winding after mirror: signed volume of unit box must be +1 (not -1)
  const p = batchedGeo.attributes.position, idx = batchedGeo.index;
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), cross = new THREE.Vector3();
  let vol6 = 0;
  for (let i = 0; i < idx.count; i += 3) {
    a.fromBufferAttribute(p, idx.getX(i));
    b.fromBufferAttribute(p, idx.getX(i + 1));
    c.fromBufferAttribute(p, idx.getX(i + 2));
    vol6 += a.dot(cross.crossVectors(b, c));
  }
  assert(Math.abs(vol6 / 6 - 1) < 1e-5, `Expected positive outward volume +1, got ${vol6 / 6}`);
  tracked.forEach(g => g.dispose());
  mat.dispose();

  const reachGeo = buildSingleDrawGlovedReachGeometry(THREE, mergeGeometries);
  assert.ok(reachGeo.index, 'Reach hand geometry must be indexed');
  assert(reachGeo.attributes.position.count < reachGeo.index.count, 'Reach hand must avoid 3x non-indexed inflation');
  reachGeo.dispose();

  const clubGeo = buildSingleDrawGlovedClubGeometry(THREE, mergeGeometries);
  assert.ok(clubGeo.index, 'Club geometry must be indexed');
  assert(clubGeo.attributes.position.count < clubGeo.index.count, 'Club geometry must avoid 3x non-indexed inflation');
  clubGeo.dispose();

  const hazParent = new THREE.Group();
  createNoiseHazardScene(hazParent, [
    { id: 't1', kind: 'balls', x: 0, y: 10, radius: 5 },
    { id: 't2', kind: 'tools', x: 5, y: 10, radius: 5 },
    { id: 't3', kind: 'hose', x: 10, y: 10, radius: 5 },
  ], { scale: 0.16, xScale: 0.16 });
  hazParent.traverse(o => {
    if (!o.isMesh) return;
    assert.ok(o.geometry.index, `Hazard ${o.name} must be indexed`);
    o.geometry.dispose();
    o.material.dispose();
  });

  const mowerParent = new THREE.Group();
  const mowerCraft = createCourseMowerCraft(mowerParent);
  assert(mowerCraft.stats().triangles > 100);
  mowerParent.traverse(o => { if (o.isMesh) assert.ok(o.geometry.index, `Mower craft ${o.name} must be indexed`); });
  mowerCraft.dispose();

  const exitParent = new THREE.Group(), door = new THREE.Group(), gate = new THREE.Group();
  exitParent.add(door, gate);
  const exitMech = createCourseExitMechanisms(exitParent, door, gate);
  assert(exitMech.stats().triangles > 50);
  exitParent.traverse(o => { if (o.isMesh) assert.ok(o.geometry.index, 'Exit mechanism must be indexed'); });
  exitMech.dispose();

  const contourScene = new THREE.Scene();
  const grassMat = new THREE.MeshLambertMaterial({ color: 0xffffff });
  grassMat.onBeforeCompile = () => {};
  const contour = createFinalCutCourseContour(contourScene, grassMat);
  assert.ok(contour.mesh.geometry.index, 'ChampionshipCourseContour must be indexed');
  assert(contour.mesh.geometry.attributes.position.count < contour.mesh.geometry.index.count);
  assert.equal(contour.stats().triangles, contour.mesh.geometry.index.count / 3);
  contour.dispose();
  grassMat.dispose();
  checks.push('Pass 2 geometry builders remain indexed with correct winding and triangle stats');
}

// 5. course-entry-gate.js: zero MeshStandardMaterial, frozen static rails, clean dispose()
{
  const gateParent = new THREE.Group();
  const entryGate = createCourseEntryGate(gateParent, { halfWidth: 13.5, z: 2 });
  const ownedGeoms = new Set(), ownedMats = new Set();
  let standardMats = 0, frozenInstanced = 0;
  gateParent.traverse(o => {
    if (!o.isMesh) return;
    ownedGeoms.add(o.geometry);
    for (const m of Array.isArray(o.material) ? o.material : [o.material]) {
      ownedMats.add(m);
      if (m.isMeshStandardMaterial) standardMats++;
    }
    if (o.isInstancedMesh && !o.matrixAutoUpdate) frozenInstanced++;
  });
  assert.equal(standardMats, 0, 'Entry gate must not use MeshStandardMaterial');
  assert(frozenInstanced >= 2, 'Static entry gate rail instances must be frozen');
  let geomDisposed = 0, matDisposed = 0;
  ownedGeoms.forEach(g => g.addEventListener('dispose', () => geomDisposed++));
  ownedMats.forEach(m => m.addEventListener('dispose', () => matDisposed++));
  entryGate.dispose();
  entryGate.dispose(); // idempotent
  assert.equal(geomDisposed, ownedGeoms.size);
  assert.equal(matDisposed, ownedMats.size);
  assert.equal(gateParent.children.length, 0);
  checks.push('course-entry-gate avoids MeshStandardMaterial, freezes static instances, and disposes cleanly');
}

// 6. attachJoeDetails: skin-merged detail meshes share skeleton, match bone transforms at non-unit scale, and dispose cleanly
{
  const actor = new THREE.Group();
  const boneNames = ['Hips', 'Spine', 'Chest', 'Head', 'ThighL', 'ThighR', 'ShinL', 'ShinR', 'ForearmL', 'ForearmR', 'HandL', 'HandR', 'FootL', 'FootR'];
  const bones = new Map();
  const boneList = [];
  for (const name of boneNames) {
    const b = new THREE.Bone(); b.name = name;
    bones.set(name, b); boneList.push(b);
  }
  actor.add(bones.get('Hips'));
  bones.get('Hips').position.set(0, 0.96, 0.35);
  bones.get('Hips').add(bones.get('Spine'), bones.get('ThighL'), bones.get('ThighR'));
  bones.get('Spine').position.set(0, 0.15, -0.05);
  bones.get('Spine').add(bones.get('Chest'));
  bones.get('Chest').position.set(0, 0.20, -0.05);
  bones.get('Chest').add(bones.get('Head'), bones.get('ForearmL'), bones.get('ForearmR'));
  bones.get('Head').position.set(0, 0.30, -0.05);
  bones.get('ForearmL').position.set(-0.22, 0.0, 0); bones.get('ForearmL').add(bones.get('HandL'));
  bones.get('HandL').position.set(0, 0.26, 0);
  bones.get('ForearmR').position.set(0.22, 0.0, 0); bones.get('ForearmR').add(bones.get('HandR'));
  bones.get('HandR').position.set(0, 0.26, 0);
  bones.get('ThighL').position.set(-0.11, -0.25, 0); bones.get('ThighL').add(bones.get('ShinL'));
  bones.get('ShinL').position.set(0, -0.35, 0); bones.get('ShinL').add(bones.get('FootL'));
  bones.get('FootL').position.set(0, -0.30, 0);
  bones.get('ThighR').position.set(0.11, -0.25, 0); bones.get('ThighR').add(bones.get('ShinR'));
  bones.get('ShinR').position.set(0, -0.35, 0); bones.get('ShinR').add(bones.get('FootR'));
  bones.get('FootR').position.set(0, -0.30, 0);

  actor.updateMatrixWorld(true);
  const bodyGeo = new THREE.BoxGeometry(0.3, 1.7, 0.2);
  bodyGeo.translate(0, 0.85, 0.3);
  const vc = bodyGeo.attributes.position.count;
  bodyGeo.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(new Uint16Array(vc * 4), 4));
  const sw = new Float32Array(vc * 4); for (let i = 0; i < vc; i++) sw[i * 4] = 1;
  bodyGeo.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4));
  const bodyMat = new THREE.MeshLambertMaterial({ name: 'Trousers', color: 0x334433 });
  const bodyMesh = new THREE.SkinnedMesh(bodyGeo, bodyMat);
  const skeleton = new THREE.Skeleton(boneList);
  bodyMesh.bind(skeleton);
  actor.add(bodyMesh);

  // Match Under the Green's JOE_SCALE=1.155 applied BEFORE attachJoeDetails!
  actor.scale.setScalar(1.155);
  actor.updateMatrixWorld(true);

  const createdDetailMats = [];
  const details = attachJoeDetails(actor, bones, (name, hex) => {
    const m = new THREE.MeshLambertMaterial({ name, color: hex });
    createdDetailMats.push(m);
    return m;
  }, { gloves: true });

  // Merged across all 11 bones into 1 SkinnedMesh per material (<= 9 meshes instead of 41!)
  assert(details.meshes.length > 0 && details.meshes.length <= 9, `Expected <= 9 merged detail SkinnedMeshes, got ${details.meshes.length}`);
  for (const m of details.meshes) {
    assert.equal(m.isSkinnedMesh, true);
    assert.equal(m.skeleton, skeleton);
    assert.equal(m.userData.joeDetail, true);
    assert.ok(m.geometry.index, 'Merged Joe detail must remain indexed');
    if (m.material.name === 'BeltLeather' || m.material.name === 'GloveLeather') {
      assert.equal(m.userData.noShadow, false);
    } else {
      assert.equal(m.userData.noShadow, true);
    }
  }

  // Rotate Hips & ForearmL and verify skinned vertex position matches bone.matrixWorld * boneLocalPos
  bones.get('Hips').rotation.set(0.25, -0.4, 0.15);
  bones.get('ForearmL').rotation.set(-0.5, 0.3, 0.2);
  actor.updateMatrixWorld(true);
  const beltMesh = details.meshes.find(m => m.material.name === 'BeltLeather');
  assert.ok(beltMesh);
  const posAttr = beltMesh.geometry.attributes.position;
  const siAttr = beltMesh.geometry.attributes.skinIndex;
  const vSkinned = new THREE.Vector3(), vExpected = new THREE.Vector3();
  let testedBones = new Set();
  for (let i = 0; i < posAttr.count; i += Math.max(1, Math.floor(posAttr.count / 40))) {
    const bIdx = siAttr.getX(i);
    testedBones.add(skeleton.bones[bIdx].name);
    beltMesh.getVertexPosition(i, vSkinned).applyMatrix4(beltMesh.matrixWorld);
    vExpected.fromBufferAttribute(posAttr, i).applyMatrix4(beltMesh.bindMatrix).applyMatrix4(skeleton.boneInverses[bIdx]).applyMatrix4(skeleton.bones[bIdx].matrixWorld);
    assert(vSkinned.distanceTo(vExpected) < 1e-5, `Skinned detail vertex mismatch on ${skeleton.bones[bIdx].name}: ${vSkinned.distanceTo(vExpected)}`);
  }
  assert(testedBones.size >= 3, `Expected BeltLeather to span >= 3 bones, got ${testedBones.size}`);

  // Clean disposal does not dispose shared skeleton
  let detailGeomDisposed = 0;
  for (const m of details.meshes) m.geometry.addEventListener('dispose', () => detailGeomDisposed++);
  details.dispose();
  assert.equal(detailGeomDisposed, details.meshes.length);
  for (const m of details.meshes) assert.equal(m.parent, null);
  createdDetailMats.forEach(m => m.dispose());
  bodyGeo.dispose(); bodyMat.dispose(); skeleton.dispose();
  checks.push('attachJoeDetails merges bone details into shared-skeleton SkinnedMeshes with exact transforms at non-unit scale');
}

console.log(JSON.stringify({ passed: true, checks }, null, 2));
